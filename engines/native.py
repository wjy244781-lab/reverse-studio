"""Static recovery of native binaries and WebAssembly modules."""

import filecmp
from importlib.machinery import EXTENSION_SUFFIXES
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import time

from engines import native_limits

TOOLS = Path(__file__).resolve().parents[1] / ".tools" / "native"
WABT = TOOLS / "node_modules" / "wabt" / "bin"
WORKER = Path(__file__).with_name("native_worker.py")
WASM_TOOLS = ("wasm2wat", "wasm-decompile", "wasm2c", "wat2wasm")


def status() -> list[dict]:
    wasm = bool(shutil.which("node")) and all((WABT / name).is_file() for name in WASM_TOOLS)
    packages = TOOLS / "python"
    compatible = any((packages / ("_cffi_backend" + ext)).is_file() for ext in EXTENSION_SUFFIXES)
    native = compatible and all((packages / name).is_dir() for name in ("angr", "lief", "capstone"))
    install = "运行 python setup-native.py 安装"
    return [
        {
            "name": "angr · LIEF · Capstone",
            "ready": native,
            "info": "PE、ELF、Mach-O 的 C 伪代码与反汇编，部分 Windows x64 DLL 可重建" if native else install,
        },
        {"name": "WABT", "ready": wasm, "info": "WebAssembly 转 WAT、伪代码和 C" if wasm else install},
    ]


def _verify_wat(src: Path, wat: Path) -> tuple[bool, str]:
    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["node", str(WABT / "wat2wasm"), str(wat), "--enable-all", "-o", "verify.wasm"]
        try:
            run = subprocess.run(cmd, cwd=tmp, capture_output=True, timeout=20)
        except subprocess.TimeoutExpired:
            return False, "超时"
        rebuilt = Path(tmp) / "verify.wasm"
        if run.returncode or not rebuilt.is_file():
            return False, "失败"
        if filecmp.cmp(src, rebuilt, shallow=False):
            return True, "通过，二进制逐字节一致"
        return True, "通过，二进制有差异"


def _wasm(src: Path, out: Path) -> dict:
    if not status()[1]["ready"]:
        raise RuntimeError("缺少 Node.js 或 WABT，请安装 Node.js 后运行 python setup-native.py。")
    targets = [
        ("wasm2wat", "module.wat", ["--generate-names", "--enable-all"]),
        ("wasm-decompile", "module.dcmp", ["--enable-all"]),
        ("wasm2c", "module.c", ["-n", "module"]),
    ]
    generated = []
    warnings = []
    dest = out / "src"
    dest.mkdir(exist_ok=True)
    for tool, filename, options in targets:
        with tempfile.TemporaryDirectory() as tmp:
            cmd = ["node", str(WABT / tool), str(src), *options, "-o", filename]
            try:
                run = subprocess.run(cmd, cwd=tmp, capture_output=True, timeout=30)
            except subprocess.TimeoutExpired:
                warnings.append(f"{tool} 运行超过 30 秒。")
                continue
            files = [Path(tmp) / filename]
            if tool == "wasm2c":
                files.append(Path(tmp) / "module.h")
            if run.returncode or not all(path.is_file() for path in files):
                reason = re.sub(rb"\x1b\[[0-9;]*m", b"", run.stderr[:300]).decode("utf-8", "replace").strip()
                warnings.append(f"{tool} 转换失败。{reason}")
                continue
            if sum(path.stat().st_size for path in files) > 96 * 1024**2:
                warnings.append(f"{tool} 输出超过 96 MiB，已跳过。")
                continue
            for path in files:
                shutil.copyfile(path, dest / path.name)
                generated.append(path.suffix)
    if not generated:
        raise ValueError("无法解析 WebAssembly 模块。" + warnings[0])
    details = {"格式": "WebAssembly", "生成文件": " / ".join(generated)}
    verified = False
    if ".wat" in generated:
        verified, check = _verify_wat(src, dest / "module.wat")
        details["WAT 重组"] = check
        if not verified:
            warnings.append(f"WAT 重组验证{check}。")
    if ".c" in generated:
        warnings.append("生成的 C 代码需要配套的 WABT wasm-rt 运行库。")
    return {
        "engine": "WABT",
        "level": "source" if verified else "partial",
        "details": details,
        "warnings": warnings,
    }


def _worker(mode: str, src: Path, out: Path, seconds: int) -> dict:
    # Run native parsers in a separate interpreter. Their packages (e.g. lief)
    # can differ from those used by the host application.
    command = [sys.executable, "-I", str(WORKER), mode, str(src), str(out)]
    try:
        result = subprocess.run(command, cwd=TOOLS, capture_output=True, timeout=seconds)
    except subprocess.TimeoutExpired:
        return {"warning": f"分析达到 {seconds} 秒时限，已保留完成的结果。"}
    if result.returncode:
        reason = result.stderr.decode("utf-8", "replace").strip().splitlines()
        return {"warning": reason[-1][:300] if reason else f"分析进程退出 ({result.returncode})。"}
    try:
        return json.loads(result.stdout.splitlines()[-1])
    except (IndexError, ValueError):
        return {"warning": "分析进程返回的结果不完整。"}


def _native(src: Path, out: Path) -> dict:
    if not TOOLS.is_dir():
        raise RuntimeError("请先运行 python setup-native.py 安装原生分析组件。")
    (out / "analysis").mkdir(exist_ok=True)
    result = _worker("inspect", src, out, 30)
    if "warning" in result:
        raise ValueError("原生文件解析失败。" + result["warning"])
    seconds = native_limits.timeout_seconds()
    if deadline := os.environ.get("REVERSE_NATIVE_DEADLINE"):
        seconds = min(seconds, int(float(deadline) - time.monotonic()))
    report = (_worker("decompile", src, out, seconds) if seconds > 0
              else {"warning": "本次任务的原生分析时间预算已用完。"})
    if "warning" in report:
        result["warnings"].append("angr " + report["warning"])
    stats = native_limits.finalise(out, report.get("warning"))
    result["details"].update({
        "发现函数": str(stats["found"]) if stats["found"] is not None else "未知",
        "尝试函数": str(stats["attempted"]), "生成伪代码": str(stats["generated"]),
        "超出函数大小": str(stats["oversized"]), "超出数量上限": str(stats["overLimit"]),
        "函数反编译失败": str(stats["failed"]),
    })
    if stats["oversized"] or stats["overLimit"] or stats["failed"]:
        result["warnings"].append("部分函数已跳过或反编译失败，详见 analysis/decompilation.json 和同目录的函数处理日志。")
    code = out / "src" / "recovered.c"
    if code.is_file() and code.stat().st_size:
        result.update(engine="angr · " + result["engine"], level="partial")
        result["warnings"].append("C 伪代码来自静态推断，类型、名称和控制流需人工复核。")
    from . import native_project

    native_project.attach(src, out, result)
    return result


def _universal_macho(src: Path, out: Path, wide: bool) -> dict:
    # A fat binary stores section offsets relative to each slice. Give the
    # parsers one consistent image so instruction and function addresses match.
    record = struct.Struct(">IIQQII" if wide else ">IIIII")
    with tempfile.TemporaryDirectory() as tmp, src.open("rb") as stream:
        header = stream.read(8 + record.size)
        if len(header) < 8 + record.size:
            raise ValueError("Mach-O 通用二进制文件头不完整。")
        count = int.from_bytes(header[4:8], "big")
        _, _, offset, size, *_ = record.unpack_from(header, 8)
        if not count or offset < 8 + count * record.size or size < 28 or offset + size > src.stat().st_size:
            raise ValueError("Mach-O 架构记录无效。")
        stream.seek(offset)
        image = Path(tmp) / "slice.macho"
        with image.open("wb") as dest:
            remaining = size
            while remaining:
                data = stream.read(min(remaining, 1024**2))
                if not data:
                    raise ValueError("Mach-O 架构数据不完整。")
                dest.write(data)
                remaining -= len(data)
        result = _native(image, out)
        result["details"]["通用二进制"] = f"第 1 个架构，共 {count} 个"
        if count > 1:
            result["warnings"].append("本次只恢复通用 Mach-O 文件中的第一个架构。")
        return result


def recover(src: Path, out: Path) -> dict:
    src = src.resolve()
    out = out.resolve()
    out.mkdir(exist_ok=True, parents=True)
    with src.open("rb") as stream:
        head = stream.read(4)
    if head == b"\0asm":
        return _wasm(src, out)
    if head in (b"\xca\xfe\xba\xbe", b"\xca\xfe\xba\xbf"):
        return _universal_macho(src, out, wide=head[-1] == 0xBF)
    return _native(src, out)
