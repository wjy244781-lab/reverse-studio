"""Compare explicit, trusted programs with a single fresh build of recovered sources."""

from __future__ import annotations

import argparse
from contextlib import ExitStack
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from typing import NamedTuple

BLOCK = 64 * 1024


class Case(NamedTuple):
    name: str
    arguments: list[str]
    files: list[str]
    snapshot: Path


class Program(NamedTuple):
    command: list[str]
    folder: Path
    env: dict[str, str]


def runner():
    script = Path(__file__).with_name("launch.py")
    spec = importlib.util.spec_from_file_location("launch", script)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def original_command(path, rebuilt):
    suffix = path.suffix.lower()
    if suffix == ".py":
        return [sys.executable, str(path)]
    if suffix in {".js", ".cjs", ".mjs", ".ts", ".mts", ".cts"}:
        return ["node", str(path)]
    if suffix == ".dll":
        return ["dotnet", str(path)]
    if suffix == ".jar":
        java = rebuilt[0] if Path(rebuilt[0]).stem == "java" else shutil.which("java")
        return [java or "java", "-jar", str(path)]
    return [str(path)]


def write_report(target, report):
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as file:
        tmp = Path(file.name)
    try:
        tmp.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, target)
    finally:
        tmp.unlink(missing_ok=True)


def cases(args, launch, temp):
    """Validate the whole suite and freeze every input before any program runs."""
    if args.timeout <= 0:
        raise ValueError("超时秒数必须为正整数。")
    if args.cases:
        if args.stdin or args.arguments or args.file:
            raise ValueError("使用 --cases 时请在清单内指定参数、输入和输出文件。")
        rows = json.loads(args.cases.read_text(encoding="utf-8-sig"))
        if not isinstance(rows, list) or not rows:
            raise ValueError("用例清单应为非空 JSON 数组。")
    else:
        rows = [{"args": args.arguments, "files": args.file}]
    result = []
    names = set()
    for index, row in enumerate(rows, 1):
        if not isinstance(row, dict) or row.keys() - {"name", "args", "stdin", "stdinFile", "files"}:
            raise ValueError(f"用例 {index} 的字段无效。")
        name = row.get("name", f"用例 {index}")
        if not isinstance(name, str) or not name.strip() or name in names:
            raise ValueError(f"用例 {index} 需要唯一的非空名称。")
        names.add(name)
        for field in ("args", "files"):
            items = row.get(field, [])
            if not isinstance(items, list) or any(not isinstance(s, str) or "\0" in s for s in items):
                raise ValueError(f"用例 {index} 的 {field} 必须是字符串数组。")
        for item in row.get("files", []):
            launch.inside(temp, item)
        if "stdin" in row and "stdinFile" in row:
            raise ValueError(f"用例 {index} 只可指定一种标准输入。")
        source = args.stdin
        if "stdinFile" in row:
            if not isinstance(row["stdinFile"], str):
                raise ValueError(f"用例 {index} 的 stdinFile 必须是相对路径。")
            source = launch.inside(args.cases.resolve().parent, row["stdinFile"])
        snapshot = temp / str(index)
        if source:
            if not source.is_file():
                raise ValueError(f"用例 {index} 的标准输入文件无效。")
            shutil.copyfile(source, snapshot)
        else:
            if not isinstance(row.get("stdin", ""), str):
                raise ValueError(f"用例 {index} 的 stdin 必须是文本。")
            snapshot.write_bytes(row.get("stdin", "").encode("utf-8"))
        result.append(Case(name, row.get("args", []), row.get("files", []), snapshot))
    return result


def digest(stream):
    stream.seek(0)
    checksum = hashlib.sha256()
    size = 0
    for data in iter(lambda: stream.read(BLOCK), b""):
        checksum.update(data)
        size += len(data)
    return {"bytes": size, "sha256": checksum.hexdigest()}


def first_difference(a, b):
    a.seek(0)
    b.seek(0)
    offset = 0
    line = 1
    while True:
        left, right = a.read(BLOCK), b.read(BLOCK)
        if left != right:
            shared = min(len(left), len(right))
            index = next((i for i in range(shared) if left[i] != right[i]), shared)
            return {"byteOffset": offset + index, "line": line + left[:index].count(b"\n")}
        if not left:
            return {}
        offset += len(left)
        line += left.count(b"\n")


def stamp(path):
    if not path.is_file() or path.resolve() != path:
        return None
    info = path.stat()
    return info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns


def capture(program, case, timeout, stack, launch):
    paths = {name: launch.inside(program.folder, name) for name in case.files}
    previous = {name: stamp(path) for name, path in paths.items()}
    streams = {key: stack.enter_context(tempfile.TemporaryFile()) for key in ("stdout", "stderr")}
    with case.snapshot.open("rb") as stdin:
        process = subprocess.run(
            [*program.command, *case.arguments],
            cwd=program.folder,
            env=program.env,
            timeout=timeout,
            stdin=stdin,
            **streams,
        )
    result = {"exitCode": process.returncode}
    issues = {}
    for name, path in paths.items():
        key = "file:" + name
        current = stamp(path)
        if current is None or current == previous[name]:
            issues[key] = "missing" if current is None else "unchanged"
            result[key] = None
            continue
        # Snapshot before the other program can change a shared output.
        streams[key] = stack.enter_context(tempfile.TemporaryFile())
        with path.open("rb") as source:
            shutil.copyfileobj(source, streams[key])
    result.update({key: digest(stream) for key, stream in streams.items()})
    return result, streams, issues


def run_case(launch, original, recovered, case, timeout):
    with ExitStack() as stack:
        before, left, old = capture(original, case, timeout, stack, launch)
        after, right, new = capture(recovered, case, timeout, stack, launch)
        details = {}
        for key in ("exitCode", "stdout", "stderr", *("file:" + path for path in case.files)):
            if key in old or key in new:
                details[key] = {"original": old.get(key, "written"), "recovered": new.get(key, "written")}
            elif before[key] != after[key]:
                if key == "exitCode":
                    details[key] = {"original": before[key], "recovered": after[key]}
                else:
                    details[key] = first_difference(left[key], right[key])
        return {
            "name": case.name,
            "status": "different" if details else "matched",
            "matched": not details,
            "different": list(details),
            "differences": details,
            "original": before,
            "recovered": after,
        }


def compare(args, launch, runtime):
    path = args.reference.resolve(strict=True)
    if not path.is_file() or path.is_relative_to(runtime / "app"):
        raise ValueError("请提供运行目录以外的原程序文件。")
    original_env = os.environ.copy()
    results = []
    with tempfile.TemporaryDirectory() as temp:
        suite = cases(args, launch, Path(temp).resolve())
        with launch.program() as (command, work):
            original = Program(original_command(path, command), path.parent, original_env)
            recovered = Program(command, work, os.environ.copy())
            for case in suite:
                try:
                    result = run_case(launch, original, recovered, case, args.timeout)
                except (OSError, ValueError, subprocess.SubprocessError) as exc:
                    reason = (
                        "执行超时" if isinstance(exc, subprocess.TimeoutExpired) else "程序运行或输出读取失败"
                    )
                    print(f"{case.name} · {reason}（{type(exc).__name__}）", file=sys.stderr)
                    result = {
                        "name": case.name,
                        "status": "error",
                        "matched": False,
                        "error": type(exc).__name__,
                    }
                results.append(result)
    errors = sum(case["status"] == "error" for case in results)
    passed = sum(case["matched"] for case in results)
    failed = len(results) - passed - errors
    code = 2 if errors else 1 if failed else 0
    if args.cases:
        print(f"共 {len(results)} 个用例，一致 {passed}，差异 {failed}，未完成 {errors}。")
        return code, {
            "status": ("matched", "different", "error")[code],
            "matched": code == 0,
            "total": len(results),
            "passed": passed,
            "failed": failed,
            "errors": errors,
            "cases": results,
        }
    result = results[0]
    if not errors:
        print("本次结果一致" if result["matched"] else "差异或缺失项 " + "、".join(result["different"]))
        print("原程序退出码", result["original"]["exitCode"], "恢复版退出码", result["recovered"]["exitCode"])
    return code, result


def main():
    parser = argparse.ArgumentParser(
        description="以相同参数和输入运行指定的可信原程序和恢复版，逐字节比较结果。"
    )
    parser.add_argument("--stdin", type=Path, help="将文件作为两次运行的标准输入")
    parser.add_argument("--file", action="append", default=[], help="相对于运行目录的输出文件，可多次指定")
    parser.add_argument("--timeout", type=int, default=60, help="每个程序最多运行的秒数")
    parser.add_argument(
        "--cases", type=Path, help="批量测试 JSON 数组，字段为 name、args、stdin 或 stdinFile、files"
    )
    parser.add_argument("reference", type=Path, help="可信原程序路径")
    parser.add_argument("arguments", nargs=argparse.REMAINDER, help="传递给两个程序的参数")
    launch = runner()
    runtime = launch.inside(launch.ROOT, ".runtime")
    runtime.mkdir(exist_ok=True)
    lock = launch.inside(runtime, "comparison")
    lock.mkdir(exist_ok=True)
    target = runtime / "comparison.json"
    with launch.exclusive(lock):
        try:
            args = parser.parse_args()
        except SystemExit as exc:
            if exc.code:
                write_report(target, {"matched": False, "status": "error", "error": "arguments"})
            raise
        write_report(target, {"matched": False, "status": "running"})
        try:
            code, report = compare(args, launch, runtime)
        except (Exception, KeyboardInterrupt) as exc:
            write_report(target, {"matched": False, "status": "error", "error": type(exc).__name__})
            raise
        write_report(target, report)
        print("报告", target)
        return code


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, RuntimeError, KeyError, OSError, subprocess.SubprocessError) as error:
        print(f"对比未完成，{error}", file=sys.stderr)
        sys.exit(2)
