"""60 self-contained Java fixtures. python -B run.py [--jobs 3] [--fresh]"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

BASE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
sys.path.insert(0, str(next(p for p in BASE.parents if (p/"recovery.py").is_file() and (p/"studio.py").is_file())))
os.chdir(BASE)
TMP = BASE / "tmp"
TMP.mkdir(exist_ok=True)
tempfile.tempdir = os.environ["TMP"] = os.environ["TEMP"] = str(TMP)

# Import the real application only after redirecting temporary files and caches.
import recovery  # noqa: E402
from runtime.compiled import _jdk  # noqa: E402
from samples import examples  # noqa: E402

recovery.STORE = BASE / "cases"
recovery.STORE.mkdir(exist_ok=True)
JDK = next(
    p for p in _jdk(BASE) if (p / "javac.exe").is_file() and (p / "java.exe").is_file()
)
os.environ["JAVA_HOME"] = str(JDK.parent)
VECTORS = [
    dict(name=name, args=[str(n)])
    for name, n in [("零值", 0), ("普通值", 7), ("大值", 19)]
]


def save(path, data):
    tmp = path.with_suffix(".pending")
    tmp.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    os.replace(tmp, path)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def shell(root, filename, command, timeout=70):
    result = subprocess.run(command, cwd=root, capture_output=True, timeout=timeout)
    log = (result.stdout + result.stderr).decode("utf-8", "replace")
    (root / filename).write_text(log, encoding="utf-8")
    return result.returncode, log


def relative(path):
    return path.relative_to(BASE).as_posix()


def execute(number, sample, fresh):
    title, body, *more = sample
    key = f"JVM{number:03}"
    jar = number > 24
    home = recovery.STORE / key
    home.mkdir(exist_ok=True)
    code = """package fixtures;
import java.util.*;
import java.io.*;
import java.math.*;
import java.time.*;
import java.util.function.*;
import java.util.stream.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;

public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        %s
    }
    %s
}
""" % (body, more[0] if more else "")
    fingerprint = hashlib.sha256(code.encode()).hexdigest()
    marker = home / "score.json"
    if not fresh and marker.exists():
        previous = read(marker)
        if (
            previous["fixtureSHA256"] == fingerprint
            and (BASE / previous["input"]).is_file()
            and (BASE / previous["output"]).exists()
        ):
            return previous
    start = time.monotonic()
    root = home / "run"
    if root.exists():
        root = Path(tempfile.mkdtemp(prefix="run-", dir=home))
    root.mkdir(exist_ok=True)
    original = root / "original"
    original.mkdir()
    source = original / "Trial.java"
    source.write_text(code, encoding="utf-8")
    golden = original / "reference.jar"
    binary = golden if jar else original / "fixtures" / "Trial.class"
    label = "JAR" if jar else "CLASS"
    row = dict(
        id=key,
        group="java",
        kind=label,
        title=title,
        origin="自建",
        input=relative(binary),
        output=relative(root / "recovery" / "output"),
        recovered=False,
        build=None,
        match=None,
        vectors=0,
        passed=0,
        ms=0,
        reason="",
        detail="",
        fixtureSHA256=fingerprint,
    )
    step = "编译样本"
    try:
        release = "17" if number > 30 else "11"
        code, log = shell(
            original,
            "javac.log",
            [
                JDK / "javac.exe",
                "-J-Dfile.encoding=UTF-8",
                "--release",
                release,
                "-encoding",
                "UTF-8",
                "-g",
                "-proc:none",
                "-d",
                ".",
                source,
            ],
        )
        if code:
            raise RuntimeError(log[:500])
        classes = list(sorted(original.rglob("*.class")))
        if not classes or (not jar and len(classes) != 1):
            raise ValueError("独立 CLASS 样本的编译产物数量不正确。")
        # A launcher-only JAR provides the reference for single CLASS inputs. Its class bytes
        # are identical to those sent to recovery, and no extra classes are used.
        with ZipFile(golden, "w") as archive:

            def put(name, content):
                archive.writestr(ZipInfo(name), content, compress_type=ZIP_DEFLATED)

            put(
                "META-INF/MANIFEST.MF",
                b"Manifest-Version: 1.0\r\nMain-Class: fixtures.Trial\r\n\r\n",
            )
            for item in classes:
                put(item.relative_to(original).as_posix(), item.read_bytes())
            if "getResourceAsStream" in body:
                put("data/rates.txt", b"23\n")
        row["sha256"] = hashlib.sha256(binary.read_bytes()).hexdigest()
        row["detail"] = f"Java {release}，{len(classes)} 个类"
        step = "JADX 恢复"
        record = recovery.import_project(binary.name, binary.read_bytes())
        target = root / "recovery"
        (recovery.STORE / record["id"]).rename(target)
        out = target / "output"
        row["detail"] += "，产出 " + str(record["sources"]) + " 个源文件"
        row["warnings"] = record["warnings"]
        row["level"] = record["level"]
        row["recovered"] = bool(
            record["sources"]
            and any(
                p.endswith(".java") and (out / p).stat().st_size
                for p in record["files"]
            )
        )
        if not row["recovered"]:
            raise ValueError("没有生成 Java 源码。")
        step = "识别入口"
        if not record["launch"]["available"]:
            raise ValueError(record["launch"]["reason"])
        step = "重新编译"
        row["build"] = False
        status, log = shell(
            out,
            "prepare.log",
            [
                sys.executable,
                "-B",
                "-I",
                "-S",
                "-X",
                "utf8",
                ".studio/launch.py",
                "prepare",
            ],
        )
        if status:
            raise RuntimeError(log[:500])
        row["build"] = True
        step = "运行对比"
        save(root / "vectors.json", VECTORS)
        status, log = shell(
            out,
            "comparison.log",
            [
                sys.executable,
                "-B",
                "-I",
                "-X",
                "utf8",
                ".studio/compare.py",
                "--timeout",
                "6",
                "--cases",
                root / "vectors.json",
                golden,
            ],
        )
        report = out / ".runtime" / "comparison.json"
        comparison = read(report)
        if status not in [0, 1] or "cases" not in comparison:
            raise RuntimeError(log[:500])
        if any(c["original"]["exitCode"] != 0 for c in comparison["cases"]):
            raise ValueError("原始程序异常退出，无法作为有效基准。")
        row.update(
            vectors=comparison["total"],
            passed=comparison["passed"],
            match=comparison["matched"],
        )
        if not row["match"]:
            row["reason"] = "运行差异：" + "、".join(
                c["name"] + " / " + ",".join(c["different"])
                for c in comparison["cases"]
                if not c["matched"]
            )
    except Exception as exc:
        row["reason"] = step + "：" + str(exc).replace(str(root), ".")[:560]
    row["ms"] = round((time.monotonic() - start) * 1000)
    save(marker, row)
    return row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jobs", type=int, choices=[1, 2, 3], default=3)
    parser.add_argument(
        "--fresh",
        action="store_true",
        help="retain older attempts but re-run all cases",
    )
    parser.add_argument("--limit", type=int, default=60)
    args = parser.parse_args()
    data = examples()
    assert len(data) >= args.limit and len({s[0] for s in data}) == len(data)
    rows = []
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        tasks = [
            pool.submit(execute, index, item, args.fresh)
            for index, item in enumerate(data[: args.limit], 1)
        ]
        for task in as_completed(tasks):
            row = task.result()
            rows.append(row)
            print(
                row["id"],
                row["title"],
                row["build"],
                row["match"],
                row["reason"][:80],
                flush=True,
            )
            save(
                BASE / ("results.json" if args.limit == 60 else "partial.json"),
                sorted(rows, key=lambda x: x["id"]),
            )
    print(
        "total",
        len(rows),
        "sources",
        sum(r["recovered"] for r in rows),
        "build",
        sum(r["build"] is True for r in rows),
        "match",
        sum(r["match"] is True for r in rows),
    )


if __name__ == "__main__":
    main()
