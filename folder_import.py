"""Stream a local folder into one staged recovery project."""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import uuid

import recovery as core
import rebuild

MODULES = {
    "exe",
    "dll",
    "pyd",
    "node",
    "so",
    "dylib",
    "elf",
    "macho",
    "bin",
    "jar",
    "class",
    "apk",
    "dex",
    "pyc",
    "wasm",
}
SCRIPT = {"js", "cjs", "mjs", "ts", "cts", "mts", "tsx", "jsx", "py"}
RESOURCES = {
    "json",
    "config",
    "ini",
    "xml",
    "toml",
    "yaml",
    "yml",
    "properties",
    "manifest",
    "resources",
    "resx",
    "xaml",
    "css",
    "html",
    "txt",
    "csv",
    "svg",
    "ico",
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "bmp",
    "ttf",
    "woff",
    "woff2",
    "qrc",
    "dat",
    "pak",
    "mo",
    "qm",
    "wav",
    "ogg",
    "mp3",
}
SKIP = {".git", ".hg", ".svn", ".venv", "node_modules", "__macosx", ".runtime", ".studio", "__pycache__"}
MAX_TOTAL = 1024**3
MAX_FILES = 10000
MAX_MODULES = 256
HEADER_LIMIT = 4 << 20


def settings():
    return dict(
        modules=sorted(MODULES),
        scripts=sorted(SCRIPT),
        resources=sorted(RESOURCES),
        ignore=sorted(SKIP),
        maxTotal=MAX_TOTAL,
        maxFile=core.LIMIT,
        maxFiles=MAX_FILES,
        maxModules=MAX_MODULES,
    )


def category(name):
    ext = Path(name).suffix[1:].lower()
    if ext in MODULES or re.search(r"\.so(?:\.\d+)+$", name, re.I):
        return "module"
    if ext in SCRIPT:
        return "script"
    if ext in ("pdb", "map"):
        return "sidecar"
    if ext in RESOURCES:
        return "resource"
    return ""


def relative(name):
    if not isinstance(name, str) or len(name) > 640 or "\\" in name:
        raise ValueError("文件夹内的相对路径无效")
    parts = name.split("/")
    for part in parts:
        if core.safe_name(part) != part or part.casefold() in SKIP or part in (".", ".."):
            raise ValueError(f"文件路径无效，{name[:180]}")
    return "/".join(parts)


def job_path(job):
    if not re.fullmatch("[a-f0-9]{32}", job):
        raise ValueError("无效的联合恢复任务")
    return core.STORE / (".joint-" + job)


def progress(job):
    folder = job_path(job)
    try:
        return core.read_json(folder / "progress.json")
    except FileNotFoundError:
        return dict(message="正在接收文件", done=0, total=0)


def validate(manifest):
    root = core.safe_name(manifest["name"])
    scope = manifest.get("scope", "all")
    if scope not in {"all", "linked", "graph"}:
        raise ValueError("无效的恢复范围")
    files = manifest["files"]
    if not 0 < len(files) <= MAX_FILES:
        raise ValueError("请最多导入 10,000 个文件")
    paths = set()
    modules = []
    total = 0
    for name, size in files:
        path = relative(name)
        kind = category(path)
        if path.casefold() in paths or not kind:
            raise ValueError(f"路径重复或类型不受支持，{path}")
        paths.add(path.casefold())
        if type(size) is not int or not 0 <= size <= core.LIMIT:
            raise ValueError(f"单文件须在 256 MiB 以内，{path}")
        total += size
        if kind in ("module", "script"):
            modules.append(path)
    if total > MAX_TOTAL:
        raise ValueError("所选文件合计超过 1 GiB")
    if not 0 < len(modules) <= MAX_MODULES:
        raise ValueError("请选择含有 1 至 256 个程序模块的目录")

    def priority(name):
        path = Path(name)
        preferred = path.stem.lower() in {"main", "__main__", "app", "index", "program"}
        return (path.suffix.lower() != ".exe", not preferred, name.count("/"), name.casefold())

    default = min(modules, key=priority)
    entry = manifest.get("entry") or default
    if entry not in modules:
        raise ValueError("指定的主程序不在所选模块中")
    return dict(
        name=root,
        scope=scope,
        entry=entry,
        size=total,
        operation="folder",
        edited=[],
        copyResources=bool(manifest.get("resources", True)),
        created=dt.datetime.now().isoformat(timespec="seconds"),
    )


def stage(manifest, job, reader, *, retained=None):
    meta = validate(manifest)
    folder = job_path(job)
    core.STORE.mkdir(exist_ok=True)
    if (core.STORE / job).exists():
        raise ValueError("任务已完成，请从记录中打开")
    folder.mkdir()
    try:
        inputs = folder / "input"
        inputs.mkdir()
        digest = hashlib.sha256()
        for path, size in manifest["files"]:
            target = inputs / path
            target.parent.mkdir(parents=True, exist_ok=True)
            digest.update(path.encode("utf8") + b"\0" + size.to_bytes(8, "little"))
            with target.open("xb") as dest:
                count = 0
                for chunk in reader(path, size):
                    count += len(chunk)
                    if count > size:
                        raise ValueError(f"文件大小有变化，{path}")
                    digest.update(chunk)
                    dest.write(chunk)
                if count != size:
                    raise ValueError(f"文件传输不完整，{path}")
        meta.update(id=job, sha256=digest.hexdigest())
        if retained is not None:
            staged = rebuild.prepare_edits(folder, meta, manifest["baseId"], retained)
        core.write_json(folder / "report.json", meta)
        core.run_import_worker(folder)
        meta = core.read_json(folder / "report.json")
        if retained is not None:
            rebuild.carry_edits(folder, meta, manifest["baseId"], retained, staged)
        folder.rename(core.STORE / job)
        return meta
    finally:
        if folder.exists():
            shutil.rmtree(folder, ignore_errors=True)


def upload(stream, header_size, length, job):
    if not 0 < header_size <= HEADER_LIMIT or not header_size <= length <= MAX_TOTAL + header_size:
        raise ValueError("文件清单长度无效")
    manifest = json.loads(stream.read(header_size))
    validate(manifest)
    retained = rebuild.reuse(manifest)
    upload_size = sum(size for path, size in manifest["files"] if path not in retained)
    if upload_size + header_size != length:
        raise ValueError("文件清单与上传大小不符")

    def read(path, size):
        if path in retained:
            with retained[path].open("rb") as source:
                yield from iter(lambda: source.read(1024**2), b"")
            return
        while size:
            chunk = stream.read(min(size, 1024**2))
            if not chunk:
                break
            size -= len(chunk)
            yield chunk

    return stage(manifest, job, read, retained=retained if manifest.get("baseId") else None)


def import_directory(root, entry=None, scope="all", resources=True, scripts=False):
    root = Path(root).resolve(strict=True)
    if not root.is_dir():
        raise ValueError("请选择程序所在目录")
    files = []
    for base, dirs, names in os.walk(root):
        parent = Path(base)
        dirs[:] = sorted(
            d
            for d in dirs
            if d.casefold() not in SKIP
            and not (parent / d).is_symlink()
            and not (parent / d).is_junction()
            and (parent / d).resolve() != core.STORE.resolve()
        )
        for name in sorted(names):
            path = parent / name
            kind = category(name)
            if not kind or path.is_symlink() or not path.is_file():
                continue
            if (
                kind == "resource"
                and not resources
                and not name.lower().endswith((".deps.json", ".runtimeconfig.json"))
            ):
                continue
            files.append((path.relative_to(root).as_posix(), path.stat().st_size))

    if not scripts and any(category(name) == "module" for name, _ in files):
        files = [(name, size) for name, size in files if category(name) != "script"]

    def read(name, size):
        path = (root / name).resolve(strict=True)
        if not path.is_relative_to(root):
            raise ValueError("检测到目录外部文件")
        with path.open("rb") as source:
            yield from iter(lambda: source.read(1024**2), b"")

    manifest = dict(
        name=root.name or "Project",
        entry=entry.replace("\\", "/") if entry else None,
        scope=scope,
        resources=resources,
        files=files,
    )
    return stage(manifest, uuid.uuid4().hex, read)
