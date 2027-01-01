"""Recover loose .pyc files and Python code embedded in PyInstaller archives."""

from functools import lru_cache
import json
import marshal
from pathlib import Path
import re
import struct
import subprocess
import sys
import time
import zlib


ROOT = Path(__file__).resolve().parents[1]
WORKER = Path(__file__).with_name("python_bytecode.py")
SIGNATURE = b"MEI\x0c\x0b\x0a\x0b\x0e"
COOKIE = struct.Struct("!8sIIII64s")
ENTRY = struct.Struct("!IIIIBc")
# Container/file cap. The isolated reader measures each code object's co_code
# separately, so the metadata and the other functions can exceed 100 MB combined.
MAX_MODULE = 256 << 20
MAX_ARCHIVE = 128 << 20
MAX_TOC = 4 << 20
MAX_MODULES = 512
RUNTIME = f"{sys.version_info.major}.{sys.version_info.minor}"


def status() -> list[dict]:
    ready = (ROOT / ".tools/python/pycdecompiler/_lib/pycdecompile.dll").is_file()
    return [
        dict(
            name="Decompyle++",
            ready=ready,
            info="Python 字节码 · PyInstaller"
            if ready
            else "执行 python -m pip install --target .tools/python -r engines/requirements-python.txt",
        ),
        dict(
            name="CPython",
            ready=True,
            info=f"{sys.version.split()[0]} · 函数恢复、重编译字节码比对与反汇编",
        ),
    ]


def _cookie(src):
    size = src.stat().st_size
    start = max(0, size - MAX_TOC)
    with src.open("rb") as stream:
        stream.seek(start)
        tail = stream.read()
    offset = tail.rfind(SIGNATURE)
    if offset < 0 or offset + COOKIE.size > len(tail):
        return None
    _, length, toc, nbytes, version, _ = COOKIE.unpack_from(tail, offset)
    base = start + offset + COOKIE.size - length
    if base < 0 or toc + nbytes > length - COOKIE.size or nbytes < ENTRY.size:
        return None
    return base, toc, nbytes, version


def is_pyinstaller(src: Path) -> bool:
    return _cookie(src) is not None


def _inflate(data, limit):
    decoder = zlib.decompressobj()
    result = decoder.decompress(data, limit + 1)
    if len(result) > limit or not decoder.eof:
        raise ValueError("压缩内容不完整或超过解压限制")
    return result


def _entries(stream, base, offset, size):
    if size > MAX_TOC:
        raise ValueError("PyInstaller 文件目录超过 4 MiB")
    stream.seek(base + offset)
    table = stream.read(size)
    pos = 0
    expanded = 0
    while pos < len(table):
        if pos + ENTRY.size > len(table):
            raise ValueError("PyInstaller 目录记录不完整")
        length, at, count, raw, compressed, kind = ENTRY.unpack_from(table, pos)
        if (
            length <= ENTRY.size
            or length > 4096
            or pos + length > len(table)
            or at + count > offset
        ):
            raise ValueError("PyInstaller 目录偏移或长度异常")
        name = (
            table[pos + ENTRY.size : pos + length]
            .split(b"\0", 1)[0]
            .decode("utf-8", "replace")
        )
        pos += length
        if kind not in (b"s", b"z") or name.startswith(("pyiboot", "pyi_rth_")):
            continue
        limit = MAX_ARCHIVE if kind == b"z" else MAX_MODULE
        expanded += max(count, raw)
        if count > limit or raw > limit or expanded > 256 << 20:
            raise ValueError(f"打包条目过大。{name[:100]}")
        stream.seek(base + at)
        data = stream.read(count)
        if compressed:
            data = _inflate(data, raw)
        if len(data) != raw:
            raise ValueError("打包条目长度与记录不符")
        yield kind, name, data


def _pyz_modules(data, warnings):
    if len(data) < 12 or data[:4] != b"PYZ\0":
        raise ValueError("PYZ 文件头无效")
    toc = int.from_bytes(data[8:12], "big")
    if not 12 <= toc < len(data) or len(data) - toc > MAX_TOC:
        raise ValueError("PYZ 目录偏移或大小异常")
    options = {"allow_code": False} if sys.version_info >= (3, 13) else {}
    entries = dict(marshal.loads(data[toc:], **options))
    for name, (kind, at, count) in entries.items():
        if kind not in (0, 1) or name.split(".", 1)[0] in sys.stdlib_module_names:
            continue
        if not 12 <= at < at + count <= toc or len(name.encode("utf-8")) > 512:
            raise ValueError("PYZ 模块记录异常")
        try:
            raw = _inflate(data[at : at + count], MAX_MODULE)
        except (ValueError, zlib.error):
            warnings.append(f"无法解压模块 {name[:100]}")
            continue
        if kind == 1:
            name += ".__init__"
        yield name, raw


def _modules(src, cookie, warnings):
    if not cookie:
        if src.stat().st_size > MAX_MODULE:
            raise ValueError("单个 Python 字节码文件上限为 256 MiB")
        name = re.sub(r"\.cpython-\d+(?:\.opt-\d+)?$", "", src.stem)
        yield name, src.read_bytes(), None, True
        return

    base, toc, nbytes, version = cookie
    # Decode entry scripts before third-party modules to keep them even for partial packages.
    archives = []
    with src.open("rb") as stream:
        for kind, name, data in _entries(stream, base, toc, nbytes):
            if kind == b"s":
                yield name, data, version, True
            elif not archives:
                archives.append(data)
            else:
                warnings.append("该应用有多个 PYZ 归档，仅展开首个归档。")
    for data in archives:
        try:
            for name, code in _pyz_modules(data, warnings):
                yield name, code, version, False
        except (
            ValueError,
            TypeError,
            AttributeError,
            EOFError,
            OverflowError,
            RecursionError,
        ):
            warnings.append("PYZ 模块目录读取失败，已保留可提取的脚本。")


def _module_path(name, packaged):
    parts = name.split(".") if packaged else [name]
    safe = []
    for part in parts[-10:]:
        piece = re.sub(r"[^\w-]", "_", part)[:80] or "_"
        if re.fullmatch(r"(?i)con|prn|aux|nul|com\d|lpt\d", piece):
            piece = "_" + piece
        safe.append(piece)
    if sum(map(len, safe)) > 140:
        safe = safe[-1:]
    return Path(*safe)


@lru_cache(maxsize=8)
def _interpreter(version):
    """Prefer an installed matching CPython so comparisons use the correct opcodes."""
    if sys.platform != "win32" or not re.fullmatch(r"3\.1[0-5]", version):
        return None
    import winreg

    key = rf"Software\Python\PythonCore\{version}\InstallPath"
    for hive in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
        try:
            executable = Path(winreg.QueryValue(hive, key)) / "python.exe"
            if executable.is_absolute() and executable.is_file():
                return executable
        except OSError:
            continue
    return None


def _decode(data, version, executable=sys.executable, stdlib=False):
    # Keep native code and CPython marshal readers out of the server process.
    command = [executable, "-ISB", WORKER, str(version or 0)]
    if stdlib:
        command.append("--stdlib")
    try:
        result = subprocess.run(
            command,
            input=data,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=100 if len(data) >= 256 << 10 else 12,
        )
        result.check_returncode()
        decoded = json.loads(result.stdout)
    except subprocess.TimeoutExpired:
        return {"error": "字节码解析超时"}
    except OSError as exc:
        return {"error": f"无法启动 Python 子进程。{exc}"}
    except (ValueError, subprocess.CalledProcessError):
        if not stdlib:
            return _decode(data, version, executable, stdlib=True)
        return {"error": "字节码损坏或反编译器异常退出"}
    target = decoded.get("version")
    if executable == sys.executable and target and target != RUNTIME:
        matching = _interpreter(target)
        if matching:
            other = _decode(data, version, matching)
            if "error" not in other:
                return other
            decoded["note"] = (
                f"CPython {target} 子进程失败：{other['error']}。{decoded.get('note', '')}"
            )
            if decoded.get("limits") is not None:
                decoded["limits"]["interpreterError"] = other["error"]
    return decoded


def _write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    content = data.encode("utf-8", "replace")
    with path.open("xb") as file:
        file.write(content)
    return len(content)


def recover(src: Path, out: Path) -> dict:
    warnings = []
    cookie = _cookie(src)
    total = sources = verified = files = function_count = 0
    found = selected = skip_count = skip_size = unmeasured = 0
    deadline = time.monotonic() + 135
    version = "未知"
    used = set()
    engines = set()
    entry = None
    modules = _modules(src, cookie, warnings)
    for index, (name, data, packed_version, is_entry) in enumerate(modules):
        if index >= MAX_MODULES or total >= 360 << 20 or time.monotonic() > deadline:
            warnings.append("已达模块数量、大小或耗时上限，仅保留已处理模块。")
            break
        path = _module_path(name, bool(cookie))
        if is_entry:
            entry = "src/" + path.with_suffix(".py").as_posix()
        if path in used:
            warnings.append(f"跳过重复模块 {name[:100]}")
            continue
        used.add(path)
        result = _decode(data, packed_version)
        if "error" in result:
            warnings.append(f"{path} · {result['error']}")
            continue
        files += 1
        engines.add(result["engine"])
        version = result["version"]
        if result["note"]:
            warnings.append(f"{path} · {result['note']}")
        limits = result.get("limits")
        if limits:
            total += _write(
                out / "analysis" / path.with_suffix(".limits.json"),
                json.dumps(limits, ensure_ascii=False, indent=2),
            )
            if limits["measured"]:
                found += limits["found"]
                selected += limits["selected"]
                skip_count += limits["skippedCount"]
                skip_size += limits["skippedSize"]
            else:
                unmeasured += 1
        if result["assembly"]:
            total += _write(
                out / "analysis" / path.with_suffix(".dis.txt"), result["assembly"]
            )
        recovered_functions = result.get("functions", [])
        if recovered_functions:
            text = "# 以下为单独重编译验证通过的函数。运行时仍可能需要模块的导入、全局变量和初始化。\n\n"
            text += "\n".join(
                f"# 原文件第 {f['line']} 行\n{f['source']}" for f in recovered_functions
            )
            total += _write(
                out / "analysis" / path.with_suffix(".functions.py.txt"), text
            )
            function_count += len(recovered_functions)
        if result["source"]:
            if result["syntax"]:
                target = out / "src" / path.with_suffix(".py")
                sources += 1
                verified += result["verified"]
            else:
                target = out / "analysis" / path.with_suffix(".partial.py.txt")
            total += _write(target, result["source"])
    if not files:
        raise ValueError(warnings[0] if warnings else "未找到可读的 Python 模块")
    if len(warnings) > 16:
        warnings = warnings[:16] + [f"另有 {len(warnings) - 16} 条模块提示"]
    details = {
        "Python": version,
        "可解析源码": f"{sources} / {files}",
        "字节码一致": f"{verified} 个模块",
        "函数筛选": f"共发现 {found} 个，选中 {selected} 个，超数量 {skip_count} 个，超大小 {skip_size} 个",
    }
    if unmeasured:
        details["待测模块"] = f"{unmeasured} 个模块需要匹配的 CPython 精确测量"
    if function_count:
        details["独立验证函数"] = (
            f"{function_count} 个，见 analysis 下的 .functions.py.txt"
        )
    if cookie:
        details["打包格式"] = "PyInstaller · 入口脚本与非标准库模块"
        details["入口脚本"] = entry or ""
    backend = " + ".join(sorted(engines))
    level = "partial" if sources else "analysis"
    if verified == files and not warnings:
        level = "source"
    return dict(
        engine=("PyInstaller + " if cookie else "") + backend,
        level=level,
        details=details,
        warnings=warnings,
    )
