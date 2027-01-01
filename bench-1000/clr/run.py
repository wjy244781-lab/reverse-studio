"""Self-contained .NET recovery benchmark. Run python -B run.py from here.

All inputs are compiled from the bundled fixture definitions. Only those builds
and their recovered counterparts are executed. Reuse results by default.
"""

import argparse
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import traceback

sys.dont_write_bytecode = True
BASE = Path(__file__).resolve().parent
os.chdir(BASE)
SCRATCH = BASE / "tmp"
SCRATCH.mkdir(exist_ok=True)
os.environ.update(
    PYTHONDONTWRITEBYTECODE="1",
    DOTNET_CLI_TELEMETRY_OPTOUT="1",
    TMP=str(SCRATCH),
    TEMP=str(SCRATCH),
    TMPDIR=str(SCRATCH),
)
tempfile.tempdir = str(SCRATCH)
sys.path.insert(0, str(next(p for p in BASE.parents if (p/"recovery.py").is_file() and (p/"studio.py").is_file())))

# Engine imports must follow isolation of Python caches and temporary files.
import recovery as core  # noqa: E402
import folder_import  # noqa: E402
from verify import _csc  # noqa: E402

core.STORE = BASE / "projects"
core.STORE.mkdir(exist_ok=True)
CSC = _csc()
CASES = [
    {"name": "正数与重复字符", "args": ["6", "ABba-5baB"]},
    {"name": "零与空字符串", "args": ["0", ""]},
    {"name": "负数与空格", "args": ["-3", "tea rush 29"]},
]
PREAMBLE = """
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Diagnostics;
using System.Linq.Expressions;
using System.Xml;
"""
ENTRY = """
public static class App {
    public static int Main(string[] args){
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        int n = int.Parse(args[0]);
        Console.WriteLine(Work.Evaluate(n, args[1]));
        return n < 0 ? 3 : 0;
    }
}
"""


def write(path, data):
    pending = path.with_suffix(".pending")
    pending.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")
    os.replace(pending, path)


def rel(path):
    return path.relative_to(BASE).as_posix()


def execute(cmd, cwd, log, timeout=60, checked=True):
    proc = subprocess.run(
        cmd,
        cwd=cwd,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        timeout=timeout,
    )
    text = proc.stdout.decode("utf8", errors="replace")
    log.write_text(text, encoding="utf8")
    if checked and proc.returncode:
        raise RuntimeError(text[:600] or f"exit {proc.returncode}")
    return proc


def compile_original(number, case, workspace, binary):
    title, body, members, leaf = case
    source = workspace / "src"
    source.mkdir(exist_ok=True)
    work = (
        "public static class Work {\n"
        + members
        + "\npublic static object Evaluate(int n, string s){\n"
        + body
        + "\n}\n}\n"
    )
    units = []
    if number <= 70:
        units.append(("App.exe", work + ENTRY))
    else:
        if leaf:
            units.append(("Data.dll", leaf))
        units.append(("Domain.dll", work))
        units.append(("App.exe", ENTRY))
    references = []
    for target, code in units:
        src = source / (target.split(".")[0] + ".cs")
        src.write_text(PREAMBLE + code, encoding="utf8")
        cmd = [
            CSC,
            "/nologo",
            "/utf8output",
            "/codepage:65001",
            "/langversion:latest",
            "/deterministic+",
            "/optimize+",
            "/target:" + ("exe" if target.endswith("exe") else "library"),
            "/out:" + str(binary / target),
            *references,
            str(src),
        ]
        execute(cmd, workspace, workspace / (target + ".log"))
        references = ["/reference:" + str(binary / target)]
    return len(units)


def test(task):
    number, case, force = task
    key = f"CLR{number:03}"
    old = BASE / key / "result.json"
    fingerprint = hashlib.sha256(
        repr((case, CASES, PREAMBLE, ENTRY)).encode()
    ).hexdigest()
    if not force and old.exists():
        existing = json.loads(old.read_bytes())
        if (
            existing.get("signature") == fingerprint
            and existing.get("stage") != "fixture"
        ):
            return existing
    started = time.perf_counter()
    folder = BASE / key
    folder.mkdir(exist_ok=True)
    binary = folder / "original"
    binary.mkdir(exist_ok=True)
    original = binary / "App.exe"
    joint = number > 70
    row = dict(
        id=key,
        group="clr",
        title=case[0],
        origin="自建",
        kind=".NET EXE + 2 DLL"
        if case[3]
        else ".NET EXE + DLL"
        if joint
        else ".NET EXE",
        input=rel(binary if joint else original),
        output="",
        recovered=False,
        build=None,
        match=None,
        vectors=0,
        passed=0,
        reason="",
        detail="",
        signature=fingerprint,
        stage="fixture",
    )
    try:
        count = compile_original(number, case, folder, binary)
        row["modules"] = count
        write(folder / "cases.json", CASES)
        row["stage"] = "recovery"
        if joint:
            meta = folder_import.import_directory(
                binary, entry=original.name, scope="linked"
            )
        else:
            meta = core.import_project(original.name, original.read_bytes())
        record = core.STORE / meta["id"]
        output = record / "output"
        row["output"] = rel(output)
        row["report"] = rel(record / "report.json")
        row["warnings"] = meta["warnings"]
        row["sources"] = meta["sources"]
        row["recovered"] = meta["sources"] > 0 and (
            not joint or meta["folderGraph"]["recovered"] == count
        )
        row["detail"] = f"ILSpy · {count} 个程序集 · {meta['sources']} 个源码文件"
        if not row["recovered"]:
            raise ValueError("模块恢复不完整")
        row["stage"] = "prepare"
        if not meta["launch"].get("available"):
            raise ValueError(meta["launch"].get("reason", "无启动入口"))
        row["build"] = False
        proc = execute(
            [
                sys.executable,
                "-I",
                "-B",
                "-X",
                "utf8",
                ".studio/compare.py",
                "--timeout",
                "10",
                "--cases",
                folder / "cases.json",
                original,
            ],
            output,
            folder / "compare.log",
            120,
            False,
        )
        report_path = output / ".runtime/comparison.json"
        row["comparison"] = rel(report_path)
        if not report_path.exists():
            raise RuntimeError("未生成本次比较报告")
        report = json.loads(report_path.read_bytes())
        if not report.get("cases"):
            raise RuntimeError(proc.stdout.decode("utf8", "replace")[:850])
        row["build"] = True
        row["stage"] = "compare"
        rows = report["cases"]
        row["vectors"] = sum(c["status"] != "error" for c in rows)
        row["passed"] = report["passed"]
        for c, v in zip(rows, CASES, strict=True):
            if c.get("original") and c["original"]["exitCode"] != (
                3 if int(v["args"][0]) < 0 else 0
            ):
                row["stage"] = "fixture"
                raise RuntimeError("原件意外退出 " + str(c["original"]["exitCode"]))
        row["match"] = report["matched"] if not report["errors"] else None
        if not row["match"]:
            row["reason"] = "、".join(
                c["name"] + " " + str(c.get("different", c.get("error")))
                for c in rows
                if not c["matched"]
            )
        else:
            row["stage"] = "ok"
    except Exception as exc:
        row["reason"] = row["stage"] + " · " + str(exc)[:900]
        (folder / "error.log").write_text(traceback.format_exc(), encoding="utf8")
    row["ms"] = round((time.perf_counter() - started) * 1000)
    write(old, row)
    print(key, row["stage"], row["ms"], row["reason"][:190], flush=True)
    return row


def read_cases():
    cases = {}
    for path in sorted(BASE.glob("fixtures*.txt")):
        for line in path.read_text(encoding="utf8").splitlines():
            if not line.strip() or line.startswith("#"):
                continue
            number, *parts = line.split(" :: ")
            i = int(number)
            assert i not in cases and 2 <= len(parts) <= 4
            cases[i] = tuple(parts + [""] * (4 - len(parts)))
    return cases


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=100)
    parser.add_argument("--jobs", type=int, choices=range(1, 5), default=4)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    cases = read_cases()
    keys = range(args.start, args.end + 1)
    assert all(i in cases for i in keys)
    tasks = [(i, cases[i], args.force) for i in keys]
    with concurrent.futures.ThreadPoolExecutor(args.jobs) as pool:
        results = list(pool.map(test, tasks))
    write(
        BASE / ("results.json" if len(keys) == 100 else f"part{args.start}.json"),
        results,
    )
    print(
        len(results), "cases", sum(c["match"] is True for c in results), "fully matched"
    )
    if any(c["stage"] == "fixture" for c in results):
        raise SystemExit("原件编译或运行异常，请核对每例日志。")


if __name__ == "__main__":
    main()
