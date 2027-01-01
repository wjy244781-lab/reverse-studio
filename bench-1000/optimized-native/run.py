"""Recover and compare the ten frozen, authored native DLLs from the first benchmark.

    python -B -X utf8 bench-1000/optimized-native/run.py

Each run retains its own recovery reports, independent build and paired observations.
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
FROZEN = HERE.parent / "low"
PROJECT = HERE.parents[1]
sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
sys.path.insert(0, str(PROJECT))

import recovery
from runtime.compiled import _msvc


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def save(path, value):
    raw = json.dumps(value, ensure_ascii=False, indent=2).encode("utf8")
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(raw)
        temporary = stream.name
    os.replace(temporary, path)


def read(path):
    return json.loads(path.read_bytes())


def observe(key, dll, dst, oracle=False):
    runner = [sys.executable, "-I", "-B", "-X", "utf8", HERE / "calls.py", key, dll]
    if oracle:
        runner.append("--oracle")
    run = subprocess.run(runner, cwd=dst.parent, timeout=18, capture_output=True)
    records = [json.loads(line) for line in run.stdout.splitlines()]
    result = {
        "exitCode": run.returncode,
        "stderr": run.stderr.decode("utf8", "replace")[:2000],
        "calls": records,
    }
    save(dst, result)
    return result


def isolated_build(srcdir, work, tools):
    work.mkdir()
    inputs = ["recovered.c", "recovered.h", "exports.def"]
    for name in inputs:
        file = srcdir / name
        if not file.is_file() or file.resolve().parent != srcdir.resolve():
            raise RuntimeError(f"缺少恢复工程文件 {name}")
        shutil.copyfile(file, work / name)
    compiler, env = tools
    target = work / "rebuilt.dll"
    flags = [
        "/nologo",
        "/utf-8",
        "/W3",
        "/WX",
        "/TC",
        "/std:c17",
        "/Od",
        "/LD",
        "recovered.c",
        "/link",
        "/NOENTRY",
        "/NODEFAULTLIB",
        "/INCREMENTAL:NO",
        "/DEF:exports.def",
        "/OUT:rebuilt.dll",
    ]
    run = subprocess.run(
        [compiler, *flags], cwd=work, env=env, capture_output=True, timeout=40
    )
    save(
        work / "inputs.json",
        {
            "sourceHashes": {n: digest(work / n) for n in inputs},
            "command": [str(compiler), *flags],
        },
    )
    log = run.stdout + run.stderr
    (work / "build.log").write_bytes(log)
    if run.returncode or not target.is_file():
        raise RuntimeError("独立编译失败，" + log.decode("utf8", "replace")[-700:])
    return target


def exports(dll, tools):
    compiler, env = tools
    dump = Path(compiler).with_name("dumpbin.exe")
    proc = subprocess.run(
        [dump, "/nologo", "/exports", dll],
        cwd=dll.parent,
        env=env,
        capture_output=True,
        check=True,
        timeout=15,
    )
    # dumpbin emits ordinal, hint, RVA and the C export name.
    entries = re.findall(
        rb"(?m)^\s*(\d+)\s+[\dA-F]+\s+[\dA-F]{8}\s+([A-Za-z_]\w*)\b", proc.stdout
    )
    if not entries:
        raise ValueError("无法读取编译产物的导出表")
    return {name.decode("ascii"): int(ordinal) for ordinal, name in entries}


def test_build_script(project, case, key, reference):
    copied = case / "导出 工程"
    shutil.copytree(project, copied)
    process = subprocess.run(
        [os.environ["COMSPEC"], "/d", "/c", "build.cmd"],
        cwd=copied,
        input=b"",
        capture_output=True,
        timeout=100,
    )
    (copied / "build.log").write_bytes(process.stdout + process.stderr)
    dll = copied / "bin/recovered.dll"
    result = dict(
        build=process.returncode == 0 and dll.is_file(),
        exitCode=process.returncode,
        match=None,
    )
    if result["build"]:
        obs = observe(key, dll, copied / "observed.json")
        result.update(
            compared=len(obs["calls"]),
            match=not obs["exitCode"] and obs["calls"] == reference,
        )
    return result


def test(case, directory, tools):
    key = case["id"]
    assert key in {f"NAT{i:03}" for i in range(1, 11)}
    started = time.monotonic()
    original = (FROZEN / case["input"]).resolve(strict=True)
    assert original.is_relative_to(FROZEN / "cases" / key) and original.suffix == ".dll"
    assert digest(original) == case["sha256"]
    work = directory / key
    work.mkdir()
    row = dict(
        id=key,
        title=case["title"],
        inputSha256=case["sha256"],
        originalInput=case["input"],
        status="准备参考调用",
        generated=False,
        build=None,
        match=None,
        planned=0,
        compared=0,
        passed=0,
    )
    try:
        before = observe(key, original, work / "original.json", oracle=True)
        if before["exitCode"] or not before["calls"]:
            raise RuntimeError("参考程序调用失败，" + before["stderr"])
        row["planned"] = len(before["calls"])
        folder = work / "recovery"
        inp = folder / "input"
        inp.mkdir(parents=True)
        shutil.copyfile(original, inp / "sample.dll")
        row["status"] = "静态恢复"
        recovery.write_json(
            folder / "report.json",
            dict(
                id=key,
                name="sample.dll",
                sha256=case["sha256"],
                edited=[],
                size=original.stat().st_size,
                created=datetime.datetime.now().isoformat(timespec="seconds"),
            ),
        )
        recovery.run_import_worker(folder, timeout=240)
        output = folder / "output"
        report = read(folder / "report.json")
        row.update(
            engine=report["engine"],
            warnings=report["warnings"],
            details=report["details"],
        )
        native = output / "native-project"
        diagnostic = output / "analysis" / "native-project.json"
        if diagnostic.is_file():
            row["projectReport"] = read(diagnostic)
        row["generated"] = (native / "recovered.c").is_file()
        if not row["generated"]:
            row["status"] = "仅静态分析"
            row["diagnostic"] = row.get("projectReport", {}).get("reason", "")
        else:
            row["status"] = "独立编译"
            row["build"] = False
            dll = isolated_build(native, work / "build", tools)
            row["build"] = True
            row["rebuiltSha256"] = digest(dll)
            row["exports"] = {
                "original": exports(original, tools),
                "rebuilt": exports(dll, tools),
            }
            row["exportsMatch"] = (
                row["exports"]["original"] == row["exports"]["rebuilt"]
            )
            row["status"] = "调用对比"
            after = observe(key, dll, work / "rebuilt.json")
            left = before["calls"]
            right = after["calls"]
            count = min(len(left), len(right))
            passed = sum(a == b for a, b in zip(left, right))
            differences = [
                {"step": i + 1, "reference": a, "rebuilt": b}
                for i, (a, b) in enumerate(zip(left, right))
                if a != b
            ]
            matched = (
                not after["exitCode"]
                and count == len(left) == len(right)
                and passed == len(left)
                and row["exportsMatch"]
            )
            row.update(
                status="调用全部一致" if matched else "运行差异",
                match=matched,
                compared=count,
                passed=passed,
                recoveredExit=after["exitCode"],
                firstDifference=next(iter(differences), None),
            )
            if after["exitCode"]:
                row["diagnostic"] = (
                    after["stderr"] or f"重建库调用器退出 {after['exitCode']}"
                )
            save(
                work / "comparison.json",
                dict(
                    planned=len(left),
                    completed=len(right),
                    passed=passed,
                    matched=matched,
                    exitCode=after["exitCode"],
                    differences=differences,
                ),
            )
            row["package"] = test_build_script(native, work, key, left)
    except Exception as exc:
        row["diagnostic"] = f"{type(exc).__name__} · {exc}"
    row["ms"] = round((time.monotonic() - started) * 1000)
    save(work / "result.json", row)
    print(
        key,
        row["status"],
        f"{row['passed']}/{row['planned']}",
        row.get("diagnostic", ""),
        flush=True,
    )
    return row


def publish(folder, rows):
    completed = [r for r in rows if r["match"] is not None]
    summary = {
        "cases": len(rows),
        "plannedCalls": sum(r["planned"] for r in rows),
        "generatedProjects": sum(r["generated"] for r in rows),
        "built": sum(r["build"] is True for r in rows),
        "compared": sum(r["compared"] for r in rows),
        "passedCalls": sum(r["passed"] for r in rows),
        "passedDLLs": sum(r["match"] is True for r in rows),
        "behaviorDifferences": sum(r["match"] is False for r in completed),
        "packagedBuilds": sum(r.get("package", {}).get("build") is True for r in rows),
        "packagedMatches": sum(r.get("package", {}).get("match") is True for r in rows),
    }
    save(folder / "results.json", dict(summary=summary, results=rows))
    top = folder.relative_to(HERE).as_posix()
    lines = [
        "# 自建 Windows x64 DLL 恢复复测",
        "",
        f"恢复了 {summary['generatedProjects']} 份可构建工程，实际独立编译通过 {summary['built']} 份。"
        f"{summary['passedDLLs']}/{len(rows)} 个库通过全部调用。原库共执行 {summary['plannedCalls']} 次调用，"
        f"其中 {summary['compared']} 次得到双边结果，{summary['passedCalls']} 次逐项一致。",
        f"另将生成的工程复制到含中文及空格的目录运行 build.cmd，{summary['packagedBuilds']} 个工程构建成功，"
        f"{summary['packagedMatches']} 个重建库完成相同的行为复核。",
        "",
        f"[完整数据]({top}/results.json) · [运行脚本](run.py) · [调用接口和边界用例](calls.py)",
        "",
        "| 编号 | 功能 | 实测结论 | 相同 / 比较 / 计划调用 |",
        "| --- | --- | --- | ---: |",
    ]
    for r in rows:
        k = r["id"]
        lines.append(
            f"| [{k}]({top}/{k}/result.json) | {r['title']} | {r['status']} | {r['passed']} / {r['compared']} / {r['planned']} |"
        )
    lines.extend(
        [
            "",
            "所有输入来自原测试集的 10 个自建 DLL，执行前重新核对 SHA-256。恢复器仅接收 DLL。"
            "测试调用器具有已知接口签名，运行时分别加载原库和由恢复文本独立编译的库。"
            "每个进程只加载一个待测库，使用相同的参数、输入缓冲区和输出参数初值。",
            "",
            "NAT008 用 100 次连续入队、出队检查队列。参考库另用 FIFO 模型核对可容纳 31 项、满队列拒绝写入、空队列保留输出值、回绕后的出队顺序。"
            "每一步都记录返回值、输出值、32 个数据槽和头尾索引。",
            "",
            "调用百分比只针对本轮给定的 Windows x64 测试接口和输入。各行结论及不支持项诊断可在编号链接中查看。",
            "",
        ]
    )
    md = "\n".join(lines)
    local = md.replace("(" + top + "/", "(./")
    local = local.replace("](run.py)", "](../../run.py)").replace(
        "](calls.py)", "](../../calls.py)"
    )
    (folder / "summary.md").write_text(local, encoding="utf8")
    if len(rows) == 10:
        (HERE / "恢复复测.md").write_text("\n".join(lines), encoding="utf8")
        save(HERE / "latest.json", dict(report=top + "/results.json", **summary))
    print(json.dumps(summary, ensure_ascii=False), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--ids", nargs="+", choices=[f"NAT{i:03}" for i in range(1, 11)]
    )
    parser.add_argument("--jobs", type=int, choices=[1, 2, 3], default=2)
    args = parser.parse_args()
    rows = [
        r
        for r in read(FROZEN / "results.json")
        if r["id"].startswith("NAT") and (not args.ids or r["id"] in args.ids)
    ]
    folder = HERE / "runs" / datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    folder.mkdir(parents=True)
    temp = folder / "tmp"
    temp.mkdir()
    os.environ.update(TMP=str(temp), TEMP=str(temp), TMPDIR=str(temp))
    tempfile.tempdir = str(temp)
    tools = _msvc()
    if not tools:
        raise SystemExit("需要本机 Windows x64 MSVC 编译器")
    print("结果目录", folder, flush=True)
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        results = list(pool.map(lambda r: test(r, folder, tools), rows))
    publish(folder, results)


if __name__ == "__main__":
    main()
