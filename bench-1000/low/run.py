"""Run the isolated native/WASM benchmark. python -B run.py [--only native|wasm] [--fresh]"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
import traceback
from types import SimpleNamespace

sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
ROOT = Path(__file__).resolve().parent
PROJECT = next(p for p in ROOT.parents if (p/"recovery.py").is_file() and (p/"studio.py").is_file())
sys.path.insert(0, str(PROJECT))
SCRATCH = ROOT / "tmp"
SCRATCH.mkdir(exist_ok=True)
tempfile.tempdir = str(SCRATCH)
os.environ["TEMP"] = os.environ["TMP"] = str(SCRATCH)

import recovery  # noqa: E402
from engines import native  # noqa: E402
from runtime.compiled import _msvc  # noqa: E402

recovery.STORE = ROOT / "cases"


# The production native parser runs in an isolated Python (-I ignores PYTHONDONTWRITEBYTECODE).
# Supply -B only in this benchmark process. Do not modify the actual engine files.
def run_read_only(command, *args, **kwargs):
    if (
        isinstance(command, list)
        and len(command) > 2
        and command[1] == "-I"
        and str(command[2]) == str(native.WORKER)
    ):
        command = [command[0], "-IB", *command[2:]]
    return subprocess.run(command, *args, **kwargs)


native.subprocess = SimpleNamespace(
    run=run_read_only, TimeoutExpired=subprocess.TimeoutExpired
)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def invoke(args, cwd, timeout=24, env=None):
    p = subprocess.run(
        args,
        cwd=cwd,
        env=env,
        capture_output=True,
        stdin=subprocess.DEVNULL,
        timeout=timeout,
    )
    if p.returncode:
        raise RuntimeError((p.stderr + p.stdout).decode("utf-8", "replace")[:1400])
    return p.stdout


def rel(path):
    return path.relative_to(ROOT).as_posix()


def assemble(wat, wasm, cwd):
    invoke(["node", native.WABT / "wat2wasm", wat, "--enable-all", "-o", wasm], cwd)


def build_input(source, binary, cwd, optimize):
    if source.suffix == ".wat":
        assemble(source, binary, cwd)
        return
    tools = _msvc()
    if not tools:
        raise RuntimeError("MSVC is required")
    compiler, env = tools
    mode = "/std:c++17" if source.suffix == ".cpp" else "/std:c17"
    # Pure computation libraries: no DllMain, no calls to the operating system.
    flags = [
        "/nologo",
        "/utf-8",
        mode,
        optimize,
        "/MD",
        "/LD",
        str(source),
        "/link",
        "/NOENTRY",
        "/INCREMENTAL:NO",
        "/OUT:" + str(binary),
    ]
    invoke([compiler, *flags], cwd, env=env)


def native_report(row, work, meta):
    out = work / "output"
    read = recovery.read_json
    desc = meta["details"]
    file = out / "src/recovered.c"
    symbols = read(out / "analysis/binary.json")["exports"]
    functions = out / "analysis/functions.json"
    generated = int(desc.get("生成伪代码", 0))
    found = int(desc.get("发现函数", 0))
    code = file.read_text(encoding="utf-8") if file.is_file() else ""
    addresses = {int(n, 16) for n in re.findall(r"/\* (0x[0-9a-fA-F]+) \*/", code)}
    by_name = (
        {s["name"]: int(s["address"], 16) for s in read(functions)}
        if functions.exists()
        else {}
    )
    exports = [s["name"] for s in symbols]
    covered = [name for name in exports if by_name.get(name) in addresses]
    row.update(
        pseudo=bool(code.strip() and generated),
        found=found,
        decompiled=generated,
        exports=exports,
        mappedExports=covered,
        instructions=int(desc.get("反汇编指令数", 0)),
    )
    row["detail"] = (
        f"反汇编 {row['instructions']} 条，函数伪代码 {generated}/{found}，导出函数地址对应 {len(covered)}/{len(exports)}"
    )
    row["reason"] = (
        "只验证静态分析，伪代码不计可编译源码" if row["pseudo"] else "未生成伪代码"
    )
    recovery.write_json(
        work / "comparison.json",
        dict(
            mode="static",
            details=desc,
            exports=exports,
            mappedExports=covered,
            execution=False,
        ),
    )


def wasm_report(row, work, binary):
    wat = work / "output/src/module.wat"
    row.update(recovered=wat.is_file() and wat.stat().st_size > 0)
    if not row["recovered"]:
        row["reason"] = "无 WAT 文件"
        return
    rebuilt = work / "rebuilt.wasm"
    row["build"] = False
    assemble(wat, rebuilt, work)
    exact = binary.read_bytes() == rebuilt.read_bytes()
    row.update(build=True, exact=exact, rebuiltSha256=sha(rebuilt.read_bytes()))
    result = json.loads(
        invoke(["node", ROOT / "compare.cjs", binary, rebuilt], work, timeout=12)
    )
    recovery.write_json(work / "comparison.json", result)
    assert result["vectors"] > 0 and result["valid"] > 0
    row.update(
        match=result["matched"],
        vectors=result["vectors"],
        passed=result["passed"],
        detail=("重组字节一致" if exact else "重组字节不同")
        + f"，有效返回 {result['valid']} 组，结果种类 {result['distinct']}",
    )
    if not result["matched"]:
        row["reason"] = "有返回值、内存状态或异常差异"


def measure(spec, fresh):
    identity, title, source, ext, optimize = spec
    is_wasm = ext == ".wat"
    digest = sha(json.dumps(spec).encode())
    path = recovery.STORE / identity
    final = path / "result.json"
    if not fresh and final.exists():
        saved = recovery.read_json(final)
        if (
            saved.get("spec") == digest
            and all(
                saved.get(k) and (ROOT / saved[k]).is_file()
                for k in ("input", "source", "report", "comparison")
            )
            and (ROOT / saved["output"]).is_dir()
            and sha((ROOT / saved["input"]).read_bytes()) == saved.get("sha256")
        ):
            return saved
    started = time.perf_counter()
    path.mkdir(exist_ok=True, parents=True)
    work = Path(tempfile.mkdtemp(dir=path, prefix="run-"))
    src = work / ("fixture" + ext)
    src.write_text(source + "\n", encoding="utf-8")
    binary = work / "input" / ("sample.wasm" if is_wasm else "sample.dll")
    binary.parent.mkdir()
    row = dict(
        id=identity,
        group="low",
        kind="WASM" if is_wasm else "原生 PE",
        title=title,
        origin="自建",
        input=rel(binary),
        output=rel(work / "output"),
        recovered=False,
        build=None,
        match=None,
        vectors=0,
        passed=0,
        ms=0,
        reason="",
        detail="",
        spec=digest,
        source=rel(src),
        report=rel(work / "report.json"),
    )
    phase = "样本编译"
    try:
        build_input(src, binary, work, optimize)
        row["sha256"] = sha(binary.read_bytes())
        phase = "原生恢复接口"
        meta = dict(
            name=binary.name,
            size=binary.stat().st_size,
            id=identity,
            sha256=row["sha256"],
            created=datetime.now().isoformat(timespec="seconds"),
            edited=[],
        )
        recovery.write_json(work / "report.json", meta)
        recovery.run_worker(work)
        meta = recovery.read_json(work / "report.json")
        row.update(
            engine=meta["engine"],
            warnings=meta["warnings"],
            recoveryMs=round(meta["duration"] * 1000),
        )
        if is_wasm:
            phase = "WAT 重组或行为对比"
            wasm_report(row, work, binary)
        else:
            phase = "伪代码覆盖核对"
            native_report(row, work, meta)
        row["comparison"] = rel(work / "comparison.json")
    except Exception as e:
        row["reason"] = phase + "失败，" + str(e)[:600]
        (work / "error.txt").write_text(traceback.format_exc(), encoding="utf-8")
    row["ms"] = round((time.perf_counter() - started) * 1000)
    recovery.write_json(final, row)
    return row


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--only", choices=["native", "wasm"])
    args.add_argument(
        "--fresh",
        action="store_true",
        help="rerun without overwriting previous raw runs",
    )
    options = args.parse_args()
    start = time.perf_counter()
    if options.only != "wasm":
        from native_cases import examples

        cases = [(f"NAT{i:03d}", *item) for i, item in enumerate(examples, 1)]
        assert len(cases) == 10
        execute(cases, 2, options.fresh)
    if options.only != "native":
        from wasm_cases import examples

        cases = [
            (f"WAT{i:03d}", *item, ".wat", "") for i, item in enumerate(examples, 1)
        ]
        assert len(cases) == 60
        execute(cases, 3, options.fresh)
    print("Finished", round(time.perf_counter() - start, 2), flush=True)


def execute(cases, jobs, fresh):
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        jobs_ = [pool.submit(measure, case, fresh) for case in cases]
        for future in as_completed(jobs_):
            row = future.result()
            print(row["id"], row["ms"], row["detail"], row["reason"][:160], flush=True)
    files = sorted(recovery.STORE.glob("*/result.json"))
    results = [recovery.read_json(f) for f in files]
    recovery.write_json(ROOT / "results.json", results)


if __name__ == "__main__":
    main()
