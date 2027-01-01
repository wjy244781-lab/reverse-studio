"""Replay the frozen Python corpus against the current Studio worker, retaining original evidence."""

import argparse
import concurrent.futures
import datetime
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
OLD = BASE.parent / "scripts"


def read(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", type=Path, default=OLD, help="Previous run with per-case results")
    baseline_dir = parser.parse_args().baseline.resolve()
    for key in ("pyapp", "py"):
        if not (baseline_dir / (key + "-results.json")).is_file():
            parser.error(f"缺少基线结果 {baseline_dir / (key + '-results.json')}")
    directory = BASE / ("run-" + datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f"))
    directory.mkdir()
    for name in ("run.py", "corpus.py"):
        shutil.copyfile(OLD / name, directory / name)

    def group(key):
        manifest = key + ".json"
        shutil.copyfile(OLD / manifest, directory / manifest)
        for item in read(OLD / manifest):
            old = OLD / "cases" / item["id"]
            dest = directory / "cases" / item["id"]
            shutil.copytree(old / "input", dest / "input")
            if key == "pyapp":
                shutil.copytree(old / "original", dest / "original")
                shutil.copyfile(old / "cases.json", dest / "cases.json")
                prior = baseline_dir / "cases" / item["id"]
                for source in (Path("cases.json"), Path("original") / item["entry"]):
                    if (dest / source).read_bytes() != (prior / source).read_bytes():
                        raise ValueError(f"{item['id']} 的参考程序或输入用例已改变")
        with (directory / (key + ".log")).open("wb") as log:
            subprocess.run(
                [
                    sys.executable,
                    "-B",
                    "-X",
                    "utf8",
                    directory / "run.py",
                    "--groups",
                    key,
                    "--workers",
                    "5",
                ],
                env=dict(os.environ, PYTHONDONTWRITEBYTECODE="1"),
                cwd=directory,
                stdout=log,
                stderr=subprocess.STDOUT,
                check=True,
            )
        baseline = {r["id"]: r for r in read(baseline_dir / (key + "-results.json"))}
        new = read(directory / (key + "-results.json"))
        assert len(new) == len(baseline) and {r["id"] for r in new} == baseline.keys()
        counts = {}
        for field in ("recovered", "bytecode", "match"):
            counts[field] = dict(
                before=sum(x[field] is True for x in baseline.values()),
                after=sum(x[field] is True for x in new),
                gained=[
                    x["id"] for x in new if x[field] is True and baseline[x["id"]][field] is not True
                ],
                lost=[x["id"] for x in new if x[field] is not True and baseline[x["id"]][field] is True],
            )
        extracted = []
        for r in new:
            assert r["inputSha256"] == baseline[r["id"]]["inputSha256"]
            report = read(directory / "cases" / r["id"] / "report.json")
            if report["details"].get("独立验证函数"):
                extracted.append((r["id"], int(report["details"]["独立验证函数"].split()[0])))
        return key, dict(
            cases=len(new),
            metrics=counts,
            warningFallback=sum(bool(x.get("rechecked")) for x in new),
            functionCount=sum(x[1] for x in extracted),
            modulesWithFunctions=len(extracted),
            vectors=sum(x["vectors"] for x in new),
            passed=sum(x["passed"] for x in new),
        )

    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        groups = dict(pool.map(group, ("pyapp", "py")))
    output = dict(
        run=directory.name,
        baseline=os.path.relpath(baseline_dir, BASE).replace(os.sep, "/"),
        groups=groups,
    )
    (directory / "comparison.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2), encoding="utf8"
    )
    (BASE / "comparison.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2), encoding="utf8"
    )
    for key, g in groups.items():
        print(
            key,
            {f: (x["before"], x["after"], len(x["lost"])) for f, x in g["metrics"].items()},
            "functionCount",
            g["functionCount"],
            flush=True,
        )


if __name__ == "__main__":
    main()
