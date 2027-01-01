"""Exercise Python recovery limits using frozen CPython bytecode, including one >100 MB function.

    python -B -X utf8 bench-1000/native-limits/python_limits.py

The function inputs are self-authored. The analysis worker gets only the .pyc.
The reporter reads the independently verified function snippets and tests their
actual code objects. The oversized function is inspected but never executed.
"""

from __future__ import annotations

import argparse
import datetime as dt
import dis
import gzip
import hashlib
import importlib.util
import json
import marshal
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from types import CodeType, FunctionType

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
LIMIT_COUNT = 10_000
LIMIT_BYTES = 100_000_000
ACTUAL_BIG_BYTES = LIMIT_BYTES + 2
CASE_NAMES = ("count", "size")
OUT = HERE / "python"
HDR = 16
ATTRS = (
    "co_argcount",
    "co_posonlyargcount",
    "co_kwonlyargcount",
    "co_nlocals",
    "co_flags",
    "co_code",
    "co_consts",
    "co_names",
    "co_varnames",
    "co_freevars",
    "co_cellvars",
    "co_exceptiontable",
)
sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"


def write(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf8")


def read(path):
    return json.loads(path.read_bytes())


def functions(code):
    return {c.co_name: c for c in code.co_consts if isinstance(c, CodeType)}


def make_code(case, padded_bytes=ACTUAL_BIG_BYTES):
    if case == "count":
        source = "".join(
            f"def calc{i:05d}(x):\n    return x + {i}\n" for i in range(LIMIT_COUNT + 1)
        )
        return compile(source, "count.py", "exec", dont_inherit=True)
    module = compile(
        "def oversized(): return 7\ndef small(x): return x + 3\n",
        "size.py",
        "exec",
        dont_inherit=True,
    )
    base = functions(module)["oversized"]
    # The compiled function has no branch or exception range; both original
    # instructions are kept. Every inserted pair is a valid NOP and argument.
    assert [i.opname for i in dis.get_instructions(base)] == ["RESUME", "RETURN_CONST"]
    count = (padded_bytes - len(base.co_code)) // 2
    padding = bytes((dis.opmap["NOP"], 0)) * count
    padded = base.replace(co_code=base.co_code[:-2] + padding + base.co_code[-2:])
    assert len(padded.co_code) == padded_bytes
    return module.replace(
        co_consts=tuple(padded if c is base else c for c in module.co_consts)
    )


def input_file(case):
    frozen = OUT / (case + ".pyc.gz")
    if not frozen.is_file():
        code = make_code(case)
        with frozen.with_suffix(".tmp").open("wb") as target:
            with gzip.GzipFile(
                filename="", mode="wb", fileobj=target, compresslevel=6, mtime=0
            ) as encoded:
                encoded.write(importlib.util.MAGIC_NUMBER + bytes(12))
                marshal.dump(code, encoded)
        frozen.with_suffix(".tmp").replace(frozen)
    return frozen


def threshold_plan():
    """Check inclusion at the exact threshold with a real code object."""
    sys.path.insert(0, str(PROJECT))
    from engines.python_limits import FunctionPlan

    module = make_code("size", LIMIT_BYTES)
    large = functions(module)["oversized"]
    plan = FunctionPlan(module)
    assert len(large.co_code) == LIMIT_BYTES and any(obj is large for obj in plan.selected)
    return dict(bytes=len(large.co_code), tested="planning", included=True)


def checksum(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def audit(source, fragments, case):
    with source.open("rb") as f:
        assert f.read(HDR)[:4] == importlib.util.MAGIC_NUMBER
        gold = functions(marshal.load(f))
    text = fragments.read_text(encoding="utf8")
    candidate = functions(compile(text, "<recovered>", "exec", dont_inherit=True))
    skipped = sorted(gold.keys() - candidate.keys())
    for name, actual in candidate.items():
        original = gold[name]
        assert all(getattr(actual, k) == getattr(original, k) for k in ATTRS), (
            f"重编译比较失败 {name}"
        )
        fn = FunctionType(actual, {})
        for n in (-11, 0, 17):
            expected = n + int(name[4:]) if case == "count" else n + 3
            assert fn(n) == expected, (name, n)
    if case == "count":
        assert len(candidate) == LIMIT_COUNT and len(skipped) == 1, (
            len(candidate),
            skipped[:5],
        )
    else:
        assert (
            len(candidate) == 1
            and skipped == ["oversized"]
            and len(gold["oversized"].co_code) == ACTUAL_BIG_BYTES
        )
    return dict(
        inputFunctions=len(gold),
        verifiedDefinitions=len(candidate),
        evaluatedCalls=len(candidate) * 3,
        skippedNames=skipped,
        oversizedBytes=len(gold["oversized"].co_code) if case == "size" else None,
    )


def run_case(case, folder):
    work = folder / case
    src = work / "input" / (case + ".pyc")
    src.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(input_file(case), "rb") as file, src.open("wb") as target:
        shutil.copyfileobj(file, target)
    size = src.stat().st_size
    sha = checksum(src)
    write(
        work / "report.json",
        dict(
            id=case,
            name=src.name,
            size=size,
            sha256=sha,
            edited=[],
            created=dt.datetime.now().isoformat(timespec="seconds"),
        ),
    )
    start = time.monotonic()
    run = subprocess.run(
        [sys.executable, "-B", "-X", "utf8", PROJECT / "studio.py", "--worker", work],
        cwd=PROJECT,
        timeout=180,
        capture_output=True,
    )
    (work / "worker.log").write_bytes(run.stdout + run.stderr)
    if run.returncode:
        err = work / "error.json"
        raise ValueError(
            read(err) if err.is_file() else f"Importer exit {run.returncode}"
        )
    sumfile = next((work / "output/analysis").rglob("*.limits.json"))
    verified = next((work / "output/analysis").rglob("*.functions.py.txt"))
    start_check = time.monotonic()
    record = audit(src, verified, case)
    summary = read(sumfile)
    for field, value in dict(
        found=10001 if case == "count" else 2,
        selected=10000 if case == "count" else 1,
        skippedSize=0 if case == "count" else 1,
        skippedCount=1 if case == "count" else 0,
        verifiedFunctions=10000 if case == "count" else 1,
    ).items():
        assert summary[field] == value, (field, summary[field], value)
    record.update(
        case=case,
        inputBytes=size,
        sha256=sha,
        studio=summary,
        importSeconds=round(start_check - start, 3),
        checkSeconds=round(time.monotonic() - start_check, 3),
        recoveryReport=str((work / "report.json").relative_to(HERE).as_posix()),
        snippets=verified.relative_to(HERE).as_posix(),
        limitsReport=sumfile.relative_to(HERE).as_posix(),
    )
    # Keep the original input in reproducible, gzip-compressed form.
    src.unlink()
    write(work / "result.json", record)
    return record


def main():
    if sys.version_info[:2] != (3, 13):
        raise SystemExit("请使用 CPython 3.13 运行该字节码格式的压测")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--prepare", action="store_true", help="仅生成两个真实的缓存输入"
    )
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True)
    if args.prepare:
        for case in CASE_NAMES:
            p = input_file(case)
            print(case, p.stat().st_size, "compressed bytes")
        return
    folder = OUT / dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    result = []
    for case in CASE_NAMES:
        row = run_case(case, folder)
        print(
            case,
            row["verifiedDefinitions"],
            row["evaluatedCalls"],
            row["oversizedBytes"],
            flush=True,
        )
        result.append(row)
    payload = dict(
        python=sys.version,
        maxFunctions=LIMIT_COUNT,
        maxFunctionBytes=LIMIT_BYTES,
        exactBoundary=threshold_plan(),
        cases=result,
    )
    write(folder / "results.json", payload)
    write(HERE / "python-limits.json", payload)


if __name__ == "__main__":
    main()
