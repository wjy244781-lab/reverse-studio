import shutil
import struct
import subprocess
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / ".tools/ilspy"


def managed(path):
    """Check the PE optional header for a non-empty CLR data directory."""
    with path.open("rb") as binary:
        try:
            binary.seek(60)
            (position,) = struct.unpack("<I", binary.read(4))
            binary.seek(position)
            if binary.read(4) != b"PE\0\0":
                return False
            binary.seek(position + 20)
            (length,) = struct.unpack("<H", binary.read(2))
            binary.seek(position + 24)
            (magic,) = struct.unpack("<H", binary.read(2))
            clr = {0x10B: 96, 0x20B: 112}.get(magic, length) + 14 * 8
            if length < clr + 8:
                return False
            binary.seek(position + 24 + clr)
            address, size = struct.unpack("<II", binary.read(8))
            return address > 0 and size >= 72
        except (struct.error, OSError):
            return False


def command():
    installed = shutil.which("ilspycmd")
    if installed:
        return [installed]
    library = next(BASE.rglob("ilspycmd.dll"), None)
    if library and shutil.which("dotnet"):
        return ["dotnet", "--roll-forward", "Major", library]
    return []


def status():
    return [dict(name="ILSpy", ready=bool(command()), info=".NET · C# 文件和项目配置")]


def recover(src, out):
    cli = command()
    if not cli:
        raise ValueError("请安装 .NET 运行时并执行 python setup-dotnet.py")
    project = out / "src"
    project.mkdir()
    result = subprocess.run(
        [*cli, "--disable-updatecheck", "-p", "--nested-directories", "-o", project, src],
        cwd=out.parent,
        capture_output=True,
        timeout=135,
        encoding="utf-8",
        errors="replace",
    )
    files = list(project.rglob("*.cs"))
    warning = (result.stderr or result.stdout)[:500].strip()
    if not files:
        raise ValueError("ILSpy 没有生成 C# 文件。" + warning)
    return dict(
        engine="ILSpy",
        warnings=[warning or "ILSpy 部分恢复失败"] if result.returncode else [],
        level="partial" if result.returncode else "source",
        details={"C# 源文件": str(len(files)), "工程文件": str(len(list(project.rglob("*.csproj"))))},
    )
