"""Reproducible script benchmark. Only authored CLI fixtures have an execution phase."""

from __future__ import annotations

import os
import sys

sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"

import argparse
import concurrent.futures as cf
import datetime
import subprocess
import tempfile
import time
import traceback

from corpus import BASE, CASES, PROJECT, digest, load, node, prepare, rel, save

sys.path.insert(0, str(PROJECT))
import recovery as core
import verify

core.STORE = BASE / "local-store"
tmp = BASE / "tmp"
tmp.mkdir(exist_ok=True)
tempfile.tempdir = str(tmp)
os.environ.update(TMP=str(tmp), TEMP=str(tmp), TMPDIR=str(tmp))


def compare(case, row):
    out = case / "output"
    source = case / "original" / row["entry"]
    tests = case / "cases.json"
    if not (source.is_file() and source.resolve().is_relative_to(case / "original")):
        raise ValueError("缺少测试程序")
    script = out / ".studio/compare.py"
    process = subprocess.run(
        [
            sys.executable,
            "-I",
            "-B",
            "-X",
            "utf8",
            script,
            "--timeout",
            "5",
            "--cases",
            tests,
            source,
        ],
        cwd=out,
        capture_output=True,
        timeout=58,
    )
    (case / "compare.log").write_bytes(process.stdout + process.stderr)
    report = out / ".runtime/comparison.json"
    rec = load(report) if report.exists() else {}
    if not rec.get("cases"):
        row["reason"] = "验证未完成 · " + (
            process.stderr.decode("utf8", "replace")[-280:]
            or rec.get("error", "缺少报告")
        )
        return
    results = rec["cases"]
    # Only normally completed originals are usable as reference vectors.
    if any(c.get("original", {}).get("exitCode", 0) != 0 for c in results):
        row["reason"] = "原始夹具非预期退出，请检查对比报告"
        return
    n = sum(c["status"] != "error" for c in results)
    row.update(vectors=n, passed=rec["passed"])
    if rec["errors"]:
        row["reason"] = "执行未完成 · " + str(
            next(c["error"] for c in results if c["status"] == "error")
        )
    elif len(results) == len(load(tests)):
        row["match"] = rec["matched"]
        if not rec["matched"]:
            diff = sorted(set(k for c in results for k in c["different"]))
            row["reason"] = "行为差异 · " + ", ".join(diff)


def syntax_recheck(case, row):
    """Keep the product's unknown result separate from the independent compiler result."""
    names = [str(case / "output" / row["primary"])]
    import json

    process = subprocess.run(
        [sys.executable, "-I", "-B", "-X", "utf8", "-c", verify.PYTHON_CHECK],
        input=json.dumps(names).encode(),
        cwd=case,
        capture_output=True,
        timeout=30,
    )
    notes = process.stderr.decode("utf8", "replace")
    (case / "warnings.log").write_text(notes, encoding="utf8")
    messages = json.loads(process.stdout) if not process.returncode else [notes[:350]]
    save(
        case / "independent-check.json",
        dict(
            passed=not messages,
            messages=messages,
            stderr=notes,
            studio=load(case / "check.json"),
        ),
    )
    row.update(
        rechecked=True,
        syntax=not messages,
        recovered=not messages,
        syntaxWarning=notes[:500],
    )


def one(spec):
    case = CASES / spec["id"]
    file = case / "result.json"
    if file.exists():
        prior = load(file)
        if (
            prior.get("rechecked")
            or prior.get("syntax") is not None
            or not prior.get("primary", "").endswith(".py")
        ):
            return prior
    row = dict(
        spec,
        group="scripts",
        output=rel(case / "output"),
        recovered=False,
        build=None,
        match=None,
        vectors=0,
        passed=0,
        reason="",
        detail="",
        syntax=None,
        attempted=False,
    )
    src = BASE / spec["input"]
    mark = time.perf_counter()
    try:
        assert (
            src.resolve().parent == case / "input"
            and digest(src.read_bytes()) == row["inputSha256"]
        )
        if not (case / "report.json").exists() or not (case / "output").is_dir():
            meta = dict(
                id=spec["id"],
                name=src.name,
                size=src.stat().st_size,
                created=datetime.datetime.now().isoformat(timespec="seconds"),
                sha256=spec["inputSha256"],
                edited=[],
            )
            core.write_json(case / "report.json", meta)
            core.run_import_worker(case, timeout=50)
        meta = core.read_json(case / "report.json")
        row["engine"] = meta["engine"]
        row["detail"] = " · ".join(f"{k} {v}" for k, v in meta["details"].items())[:420]
        row["launch"] = meta["launch"]["available"]
        row["level"] = meta["level"]
        row["warnings"] = meta["warnings"][:3]
        row["primary"] = meta["primary"]
        check = verify.check(case, meta)
        save(case / "check.json", check)
        row["studioSyntax"] = row["syntax"] = check["passed"]
        row["recovered"] = bool(meta["sources"] and check["passed"])
        if check["passed"] is None and meta["primary"].endswith(".py"):
            syntax_recheck(case, row)
        if src.suffix == ".pyc":
            row["bytecode"] = meta["details"].get("字节码一致") == "1 个模块"
            row["disassembly"] = any(x.endswith(".dis.txt") for x in meta["files"])
            row["fragment"] = any(x.endswith(".partial.py.txt") for x in meta["files"])
        if not row["recovered"]:
            row["reason"] = (
                "仅反汇编或片段 · " if not meta["sources"] else "语法检查未通过 · "
            ) + (" ".join(meta["warnings"] + check["messages"]))[:280]
        else:
            generated = core.output_file(case, meta, meta["primary"])
            row["sourceOutputSha256"] = digest(generated.read_bytes())
            row["linesRecovered"] = len(generated.read_bytes().splitlines())
            if row.get("mapped"):
                row["exact"] = row["sourceOutputSha256"] == row["sourceSha256"]
                if not row["exact"]:
                    row["reason"] = "映射文件内容与原文件字节不一致"
            if row.get("bytecode") == False:
                row["reason"] = "重新编译的字节码不一致"
            if spec["origin"] == "自建" and spec["id"].startswith(("PYA", "JSA")):
                if row["launch"]:
                    row["attempted"] = True
                    if row["reason"]:
                        row["note"] = row["reason"]
                        row["reason"] = ""
                    compare(case, row)
                else:
                    row["reason"] = "无法启动 · " + meta["launch"].get("reason", "")
    except Exception as exc:
        row["reason"] = f"{type(exc).__name__} · {str(exc)[:380]}"
        (case / "failure.log").write_text(traceback.format_exc(), encoding="utf8")
    row["ms"] = round(1000 * (time.perf_counter() - mark))
    save(file, row)
    return row


def run(group, workers):
    specs = prepare(group)
    print(f"{group} selected {len(specs)}, workers={workers}", flush=True)
    out = []
    with cf.ThreadPoolExecutor(max_workers=workers) as pool:
        for i, task in enumerate(
            cf.as_completed([pool.submit(one, s) for s in specs]), 1
        ):
            out.append(task.result())
            if i % 25 == 0 or i == len(specs):
                print(
                    group,
                    i,
                    "parsed",
                    sum(x["recovered"] for x in out),
                    "matched",
                    sum(x["match"] is True for x in out),
                    flush=True,
                )
    out.sort(key=lambda x: x["id"])
    if group == "js":
        pairs = [
            dict(
                id=x["id"],
                before=str(BASE / x["input"]),
                after=str(BASE / x["output"] / x["primary"]),
            )
            for x in out
            if x["recovered"] and not x["mapped"]
        ]
        metrics = {m["id"]: m for m in node(pairs)}
        for x in out:
            if x["id"] in metrics:
                x["astEqual"] = metrics[x["id"]]["equal"]
                save(CASES / x["id"] / "result.json", x)
    save(BASE / f"{group}-results.json", out)
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--groups",
        nargs="+",
        default=["py", "js", "pyapp", "jsapp"],
        choices=["py", "js", "pyapp", "jsapp"],
    )
    parser.add_argument("--workers", type=int, default=5)
    args = parser.parse_args()
    for group in args.groups:
        run(group, min(10, max(1, args.workers)))
    parts = [BASE / f"{g}-results.json" for g in ["py", "js", "pyapp", "jsapp"]]
    if all(p.exists() for p in parts):
        data = [r for p in parts for r in load(p)]
        if len(data) == 770:
            save(BASE / "results.json", data)


if __name__ == "__main__":
    main()
