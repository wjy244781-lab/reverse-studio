"""Read inter-assembly calls without loading user binaries into the CLR."""

from functools import lru_cache
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory, TemporaryFile
import xml.etree.ElementTree as ET

from engines import dotnet
from verify import _csc

HELPER = Path(__file__).with_name("ClrLinks.cs").resolve()
MAX_INPUT = 256 << 20


@lru_cache(maxsize=1)
def _build_reader():
    """Compile the trusted helper once per importer process, away from all input files."""
    cecil = next(dotnet.BASE.rglob("Mono.Cecil.dll"), None)
    if not cecil or not cecil.with_name("Mono.Cecil.Pdb.dll").is_file():
        raise ValueError("缺少 Mono.Cecil 组件，请执行 python setup-dotnet.py。")
    folder = TemporaryDirectory(prefix="studio-cecil-")
    directory = Path(folder.name).resolve()
    try:
        for name in ("Mono.Cecil.dll", "Mono.Cecil.Pdb.dll"):
            shutil.copyfile(cecil.with_name(name), directory / name)
        result = subprocess.run(
            [
                _csc(),
                "/nologo",
                "/utf8output",
                "/codepage:65001",
                "/target:exe",
                "/r:System.Web.Extensions.dll",
                "/r:netstandard.dll",
                "/r:Mono.Cecil.dll",
                "/r:Mono.Cecil.Pdb.dll",
                "/out:ClrLinks.exe",
                HELPER,
            ],
            cwd=directory,
            timeout=25,
            capture_output=True,
            encoding="utf-8",
            errors="replace",
        )
        if result.returncode:
            raise ValueError("无法构建程序集元数据读取器。" + (result.stderr or result.stdout)[:300])
    except Exception:
        folder.cleanup()
        raise
    return folder


def _metadata(src, symbols=None):
    if src.is_symlink() or not src.is_file() or src.stat().st_size > MAX_INPUT:
        raise ValueError("程序集路径无效或超过 256 MiB。")
    reader = _build_reader()
    directory = Path(reader.name).resolve()
    args = [directory / "ClrLinks.exe", src.resolve()]
    if symbols:
        args.append(symbols.resolve())
    with TemporaryFile() as output, TemporaryFile() as errors:
        result = subprocess.run(
            args, cwd=directory, stdin=subprocess.DEVNULL, stdout=output, stderr=errors, timeout=25
        )
        if result.returncode:
            errors.seek(0)
            message = errors.read(500).decode("utf-8", "replace").strip()
            raise ValueError("无法解析程序集元数据。" + message)
        if output.tell() > 32 << 20:
            raise ValueError("程序集元数据输出过大。")
        output.seek(0)
        return json.load(output)


def inspect(src: Path) -> dict:
    """Return CLR assembly references, native imports, referenced methods and direct calls."""
    metadata = _metadata(src)
    for reference in metadata["references"]:
        reference["evidence"] = "CLR AssemblyRef" if reference["kind"] == "managed" else "CLR P/Invoke"
    symbols = _symbols(src, [])
    if symbols:
        metadata["pdb"] = symbols.name
    return metadata


def _symbols(src, warnings):
    pdb = src.with_suffix(".pdb")
    if not pdb.exists():
        return None
    if pdb.is_symlink() or not pdb.is_file() or pdb.stat().st_size > 64 << 20:
        warnings.append("未读取 PDB，文件无效或超过 64 MiB。")
        return None
    try:
        if _metadata(src, pdb):
            return pdb
        warnings.append("同名 PDB 与程序集不匹配，已跳过符号文件。")
    except (OSError, ValueError, subprocess.TimeoutExpired):
        warnings.append("PDB 读取失败，已继续常规反编译。")
    return None


def _strip_hints(project):
    # References are rewritten as ProjectReference by the solution generator.
    # Temporary ILSpy search paths must not end up in exported projects.
    for path in project.glob("*.csproj"):
        doc = ET.parse(path)
        for reference in doc.iter():
            for child in list(reference):
                if child.tag.rsplit("}", 1)[-1] == "HintPath":
                    reference.remove(child)
                    if len(reference) == 0:
                        reference.text = None
        ET.indent(doc)
        doc.write(path, encoding="utf-8", xml_declaration=False)


def _stage_references(refs, folder, warnings):
    folder.mkdir()
    total = 0
    count = 0
    for source in refs:
        target = folder / source.name
        if target.exists():
            continue
        if source.is_symlink() or not source.is_file() or not dotnet.managed(source):
            continue
        total += source.stat().st_size
        if count >= 256 or total > MAX_INPUT:
            warnings.append("本模块的程序集引用超过数量或大小上限，已保留部分引用。")
            break
        shutil.copyfile(source, target)
        count += 1
    return count


def recover(src: Path, out: Path, refs: list[Path]) -> dict:
    """Decompile one module using only the resolved local managed dependencies."""
    cli = dotnet.command()
    if not cli:
        raise ValueError("请安装 .NET 运行时并执行 python setup-dotnet.py。")
    if src.is_symlink() or not src.is_file() or src.stat().st_size > MAX_INPUT:
        raise ValueError("程序集路径无效或超过 256 MiB。")
    warnings = []
    pdb = _symbols(src, warnings)
    out.mkdir(parents=True, exist_ok=True)
    project = out / "src"
    project.mkdir()
    with TemporaryDirectory(prefix="studio-ilspy-") as temp:
        work = Path(temp).resolve()
        # Avoid implicit resolution via adjacent, unrelated runtime manifests.
        source = work / "input" / src.name
        source.parent.mkdir()
        shutil.copyfile(src, source)
        count = _stage_references(refs, work / "refs", warnings)
        command = [*cli, "--disable-updatecheck", "-p", "--nested-directories", "-o", project.resolve()]
        if count:
            command.extend(["-r", work / "refs"])
        if pdb:
            command.append("--use-varnames-from-pdb=" + str(pdb.resolve()))
        with TemporaryFile() as log:
            result = subprocess.run(
                [*command, source], stdin=subprocess.DEVNULL, stdout=log, stderr=log, cwd=work, timeout=135
            )
            log.seek(0)
            message = log.read(600).decode("utf-8", "replace").strip()
    files = list(project.rglob("*.cs"))
    if not files:
        raise ValueError("ILSpy 没有生成 C# 源码。" + message)
    if result.returncode:
        warnings.append(message or "ILSpy 部分恢复失败。")
    _strip_hints(project)
    return dict(
        engine="ILSpy",
        warnings=warnings,
        level="partial" if result.returncode else "source",
        details={
            "C# 源文件": str(len(files)),
            "工程文件": str(len(list(project.glob("*.csproj")))),
            "本地引用": str(count),
            "调试符号": pdb.name if pdb else "未使用",
        },
    )
