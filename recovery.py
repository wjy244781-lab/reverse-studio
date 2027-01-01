"""Local project store and engine dispatch. Each import runs in a fresh interpreter."""

from __future__ import annotations

import ast
import datetime as dt
import hashlib
import importlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile

from engines import dotnet, scripts
import runtime

ROOT = Path(__file__).resolve().parent
STORE = ROOT / "projects"
LIMIT = 256 << 20
PREVIEW_LIMIT = 2 << 20
SOURCE = scripts.EXTENSIONS | {".py", ".java", ".kt", ".cs", ".c", ".cpp", ".h", ".wat", ".go", ".rs"}
ENGINES = ("scripts", "dotnet", "java", "python_code", "native")


def engine(key):
    return importlib.import_module("engines." + key)


def status():
    items = []
    for key in ENGINES:
        try:
            items.extend(engine(key).status())
        except Exception as error:
            items.append(dict(name=key, ready=False, info=str(error)))
    return items


def identify(path):
    with path.open("rb") as source:
        head = source.read(16)
    ext = path.suffix.lower()
    if head.startswith(b"\0asm"):
        return "native", "WebAssembly"
    if head.startswith(b"\xca\xfe\xba\xbe") and int.from_bytes(head[6:8], "big") >= 45:
        return "java", "Java Class"
    if head.startswith(b"dex\n"):
        return "java", "Android DEX"
    if head.startswith(b"PK") and zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as archive:
            names = archive.namelist()
            if "AndroidManifest.xml" in names or "classes.dex" in names:
                return "java", "Android APK"
            if ext == ".jar" or any(name.endswith(".class") for name in names):
                return "java", "Java JAR"
    if head[1:4] == b"\r\r\n" or ext == ".pyc":
        return "python_code", "Python 字节码"
    if head.startswith(
        (
            b"MZ",
            b"\x7fELF",
            b"\xcf\xfa\xed\xfe",
            b"\xce\xfa\xed\xfe",
            b"\xfe\xed\xfa",
            b"\xca\xfe\xba\xbe",
            b"\xca\xfe\xba\xbf",
        )
    ):
        if head.startswith(b"MZ") and dotnet.managed(path):
            return "dotnet", ".NET 程序集"
        if engine("python_code").is_pyinstaller(path):
            return "python_code", "PyInstaller"
        if head.startswith(b"MZ"):
            return "native", "Windows PE"
        return "native", "ELF" if head.startswith(b"\x7f") else "Mach-O"
    if ext in scripts.EXTENSIONS:
        return "scripts", "TypeScript" if "ts" in ext else "JavaScript"
    if ext == ".map":
        return "scripts", "Source Map"
    from conversion import LANGUAGES, ALIASES

    source_lang = ALIASES.get(ext[1:], ext[1:])
    if source_lang in LANGUAGES:
        return "source", LANGUAGES[source_lang]
    if ext in (".pkg", ".bin") and engine("python_code").is_pyinstaller(path):
        return "python_code", "PyInstaller"
    raise ValueError("无法识别文件。请导入支持的编译产物、JavaScript 或 Source Map。")


def write_json(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temp, path)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def file_list(folder):
    files = []
    size = 0
    root = folder.resolve()
    for path in folder.rglob("*"):
        if path.is_symlink() or path.is_junction() or not path.resolve().is_relative_to(root):
            raise ValueError("输出目录中包含外部链接")
        if path.is_file():
            size += path.stat().st_size
            files.append(path.relative_to(root).as_posix())
            if len(files) > 20000 or size > 512 << 20:
                raise ValueError("结果超过 20,000 个文件或 512 MiB")
    if not files:
        raise ValueError("引擎没有找到可导出的内容")
    return sorted(files, key=str.casefold)


def run_worker(folder):
    start = time.monotonic()
    events = []

    def log(message):
        events.append(dict(time=dt.datetime.now().strftime("%H:%M:%S"), message=message))

    meta = read_json(folder / "report.json")
    if meta.get("operation") == "folder":
        from joint import recover

        recover(folder, meta)
        return
    src = folder / "input" / meta["name"]
    out = folder / "output"
    out.mkdir()
    log(f"已载入 {src.name}")
    key, kind = identify(src)
    log(f"识别文件格式为 {kind}")
    if key == "source":
        data = src.read_bytes()
        if b"\x00" in data:
            raise ValueError("请选择 UTF-8 源码文件。")
        data.decode("utf-8-sig")
        if kind == "Python":
            ast.parse(data)
        (out / "src").mkdir()
        shutil.copyfile(src, out / "src" / src.name)
        result = dict(
            engine="Python AST" if kind == "Python" else "源码导入", level="source", warnings=[], details={}
        )
    else:
        result = engine(key).recover(src, out)
    files = file_list(out)
    result.setdefault("level", "partial")
    log(f"{result['engine']} 处理完成，生成 {len(files)} 个文件")
    sources = [name for name in files if Path(name).suffix.lower() in SOURCE]
    primary = next(
        (name for name in sources if Path(name).stem.lower() == src.stem.removesuffix(".min").lower()), None
    )
    if kind == "PyInstaller" and result["details"].get("入口脚本") in sources:
        primary = result["details"]["入口脚本"]
    if kind == "WebAssembly" and "src/module.wat" in sources:
        primary = "src/module.wat"
    if key == "native" and "native-project/recovered.c" in files:
        primary = "native-project/recovered.c"
    if key == "python_code" and not sources:
        primary = next((name for name in files if name.endswith(".functions.py.txt")), None)
    if not primary:
        primary = next(
            (
                name
                for name in sources
                if Path(name).name not in {"AssemblyInfo.cs", "wasm-rt.h", "BuildConfig.java"}
            ),
            (sources or files)[0],
        )
    meta.update(
        result,
        format=kind,
        files=files,
        primary=primary,
        events=events,
        duration=round(time.monotonic() - start, 2),
        sources=len(sources),
    )
    finish_import(folder, meta)


def finish_import(folder, meta):
    runtime.install(folder, meta)
    write_json(folder / "report.json", meta)


def safe_name(name):
    name = name.replace("\\", "/").split("/")[-1].strip().rstrip(". ")
    if not name or len(name) > 180 or re.search(r'[\x00-\x1f<>:"|?*]', name):
        raise ValueError("输入文件名无效或过长")
    if re.match(r"(?i)^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", name):
        name = "_" + name
    return name


def _has_native_input(scratch, meta):
    if meta.get("scope") == "graph":
        return False
    inputs = scratch / "input"
    if meta.get("operation") == "folder":
        from folder_import import category
        paths = (p for p in inputs.rglob("*") if category(p.name) == "module" and p.is_file())
    else:
        paths = [inputs / meta["name"]]
    for path in paths:
        with path.open("rb") as stream:
            head = stream.read(8)
        if head.startswith(b"MZ"):
            if not dotnet.managed(path):
                return True
        elif head.startswith((b"\x7fELF", b"\xfe\xed\xfa", b"\xcf\xfa\xed", b"\xce\xfa\xed",
                              b"\xca\xfe\xba\xbf")):
            return True
        elif head.startswith(b"\xca\xfe\xba\xbe") and int.from_bytes(head[6:8], "big") < 45:
            return True
    return False


def run_import_worker(scratch, timeout=None):
    meta = read_json(scratch / "report.json")
    joint = meta.get("operation") == "folder"
    reserve = 180 if joint else 45
    if timeout is None:
        from engines.native_limits import timeout_seconds
        timeout = 1200 if joint else 180
        if _has_native_input(scratch, meta):
            timeout += timeout_seconds()
    deadline = time.monotonic() + max(1, timeout - reserve)
    env = dict(os.environ, REVERSE_NATIVE_DEADLINE=str(deadline))
    with (scratch / "worker.log").open("wb") as log:
        try:
            result = subprocess.run(
                [sys.executable, "-X", "utf8", ROOT / "studio.py", "--worker", scratch],
                cwd=ROOT,
                env=env,
                stdout=log,
                stderr=log,
                timeout=timeout,
            )
        except subprocess.TimeoutExpired:
            raise ValueError(f"处理超时，本次恢复最多 {timeout} 秒") from None
    if result.returncode:
        problem = scratch / "error.json"
        if problem.exists():
            raise ValueError(read_json(problem)["message"])
        raise ValueError(f"引擎退出，状态码 {result.returncode}。请检查文件完整性和引擎状态。")


def import_project(name, data, mapping=None, sample=False):
    name = safe_name(name)
    if not data or len(data) + len(mapping or b"") > LIMIT:
        raise ValueError("请输入 1 字节到 256 MiB 的文件")
    STORE.mkdir(exist_ok=True)
    project_id = "sample" if sample else uuid.uuid4().hex
    dest = STORE / project_id
    if sample and dest.is_dir():
        return project(project_id)[1]
    scratch = Path(tempfile.mkdtemp(prefix=".import-", dir=STORE))
    try:
        inputs = scratch / "input"
        inputs.mkdir()
        (inputs / name).write_bytes(data)
        if mapping is not None:
            (inputs / (name + ".map")).write_bytes(mapping)
        meta = dict(
            id=project_id,
            name=name,
            size=len(data),
            created=dt.datetime.now().isoformat(timespec="seconds"),
            sha256=hashlib.sha256(data).hexdigest(),
            edited=[],
        )
        write_json(scratch / "report.json", meta)
        run_import_worker(scratch)
        meta = read_json(scratch / "report.json")
        scratch.rename(dest)
        return meta
    finally:
        if scratch.exists():
            shutil.rmtree(scratch, ignore_errors=True)


def projects():
    result = []
    for path in STORE.glob("*/report.json"):
        if path.parent.name.startswith("."):
            continue
        try:
            meta = read_json(path)
            info = {key: meta[key] for key in ("name", "id", "created", "format", "engine", "level", "size")}
            info["count"] = len(meta["files"])
            if meta.get("operation") == "convert":
                info.update(operation="convert", sourceLanguage=meta["sourceLanguage"])
            elif meta.get("operation") == "folder":
                info.update(operation="folder", modules=len(meta["folderGraph"]["modules"]))
            result.append(info)
        except (OSError, ValueError, KeyError):
            continue
    return sorted(result, key=lambda item: item["created"], reverse=True)


def project(project_id, *, describe=True):
    if not re.fullmatch(r"[0-9a-f]{32}|sample", project_id):
        raise ValueError("无效记录")
    folder = STORE / project_id
    meta = read_json(folder / "report.json")
    if describe and meta.get("launch", {}).get("version") != runtime.VERSION:
        runtime.describe(folder / "output", meta)
    return folder, meta


def output_file(folder, meta, name):
    root = (folder / "output").resolve()
    path = (root / name).resolve()
    if name not in meta["files"] or not path.is_relative_to(root):
        raise ValueError("文件不在工程内")
    return path


def preview(path):
    size = path.stat().st_size
    with path.open("rb") as file:
        data = file.read(PREVIEW_LIMIT + 1)
    binary = b"\0" in data[:8192]
    limit = 8192 if binary else PREVIEW_LIMIT
    if binary:
        lines = []
        for pos in range(0, min(size, limit), 16):
            chunk = data[pos : pos + 16]
            chars = "".join(chr(c) if 32 <= c <= 126 else "." for c in chunk)
            lines.append(f"{pos:08X}   {chunk.hex(' '):47}   {chars}")
        content = "\n".join(lines)
    else:
        content = data[:limit].decode("utf-8", "replace")
    return dict(
        text=content,
        binary=binary,
        truncated=size > limit,
        size=size,
        rev=hashlib.sha256(data).hexdigest(),
        readonly=binary or size > limit or "\ufffd" in content,
    )


def save(folder, meta, name, rev, data):
    path = output_file(folder, meta, name)
    before = preview(path)
    if before["readonly"] or len(data) > PREVIEW_LIMIT or b"\0" in data:
        raise ValueError("仅支持编辑不超过 2 MiB 的 UTF-8 文本")
    if before["rev"] != rev:
        raise ValueError("此文件已有更新，请重新载入后再修改")
    data.decode("utf-8")
    backup = folder / "baseline" / name
    if not backup.exists():
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, backup)
    with tempfile.NamedTemporaryFile(dir=folder, delete=False) as file:
        file.write(data)
    os.replace(file.name, path)
    if data == backup.read_bytes():
        if name in meta["edited"]:
            meta["edited"].remove(name)
    elif name not in meta["edited"]:
        meta["edited"].append(name)
    meta.pop("check", None)
    finish_import(folder, meta)
    return dict(rev=hashlib.sha256(data).hexdigest(), edited=meta["edited"], launch=meta["launch"])


def export_zip(folder, meta, stream):
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
        for name in meta["files"]:
            archive.write(output_file(folder, meta, name), name)
        for name, data in runtime.artifacts(folder / "output", meta).items():
            entry = zipfile.ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = (0o100755 if name == "run.sh" else 0o100644) << 16
            archive.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED)
        report = "conversion-report.json" if meta.get("operation") == "convert" else "recovery-report.json"
        while report in meta["files"]:
            report = "_" + report
        archive.writestr(report, json.dumps(meta, ensure_ascii=False, indent=2).encode())


def export_directory(folder, meta, dest):
    dest = dest.resolve()
    if dest.exists():
        raise ValueError("输出目录已存在，请使用新的目录名。")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".export-", dir=dest.parent) as tmp:
        staged = Path(tmp) / "project"
        staged.mkdir()
        for name in meta["files"]:
            target = staged / name
            if not target.resolve().is_relative_to(staged):
                raise ValueError("无效的输出文件路径。")
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(output_file(folder, meta, name), target)
        for name, data in runtime.artifacts(folder / "output", meta).items():
            target = staged / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            if name == "run.sh":
                target.chmod(0o755)
        report = "conversion-report.json" if meta.get("operation") == "convert" else "recovery-report.json"
        while (staged / report).exists():
            report = "_" + report
        (staged / report).write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        staged.rename(dest)


def symbols(folder, meta, module=None):
    paths = []
    total = 0
    limited = False
    prefix = ""
    if module:
        item = next((m for m in meta.get("folderGraph", {}).get("modules", []) if m["path"] == module), None)
        if not item or not item.get("root"):
            raise ValueError("未找到该模块的源码")
        prefix = item["root"] + "/"
    for name in meta["files"]:
        if not name.startswith(prefix) or Path(name).suffix.lower() not in SOURCE:
            continue
        if module and meta["inputMap"].get(name) != module:
            continue
        path = output_file(folder, meta, name)
        size = path.stat().st_size
        if size > PREVIEW_LIMIT or len(paths) >= 256 or total + size > 24 << 20:
            limited = True
            continue
        paths.append((name, str(path)))
        total += size
    result = subprocess.run(
        ["node", ROOT / "engines" / "index.mjs"],
        input=json.dumps(paths).encode(),
        capture_output=True,
        timeout=30,
        cwd=ROOT,
    )
    if result.returncode:
        raise ValueError("本地语法解析失败，请检查 npm 依赖。")
    entries = json.loads(result.stdout)
    return dict(entries=entries, limited=limited or len(entries) == 4000)
