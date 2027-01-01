"""Batch entry point. Never write into Reverse Studio's own project store."""

import argparse
import datetime
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
GROUPS = ["scripts", "clr", "java", "low"]


def isolated_copy():
    # Keep the same library input bytes when changing engine versions.
    dest = ROOT / "reruns" / datetime.datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    dest.mkdir(parents=True)
    for group in ["", *GROUPS]:
        (dest / group).mkdir(exist_ok=True)
        for file in (ROOT / group).iterdir():
            if (
                file.is_file()
                and file.suffix in (".py", ".cjs", ".txt", ".html", ".md")
                and not file.is_symlink()
            ):
                shutil.copyfile(file, dest / group / file.name)
    for family in ("py", "js"):
        manifest = ROOT / "scripts" / (family + ".json")
        if not manifest.exists():
            continue
        for row in json.loads(manifest.read_bytes()):
            src = ROOT / "scripts" / row["input"]
            if (
                not src.resolve().is_relative_to(ROOT / "scripts" / "cases")
                or hashlib.sha256(src.read_bytes()).hexdigest() != row["inputSha256"]
            ):
                raise ValueError(f"样本被改动 {row['id']}")
            target = dest / "scripts" / row["input"]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, target)
            if row.get("mapped"):
                shutil.copyfile(str(src) + ".map", str(target) + ".map")
        shutil.copyfile(manifest, dest / "scripts" / manifest.name)
    return dest


def execute(folder, task, *params):
    print("▶", folder.name, task, *params, flush=True)
    subprocess.run(
        [sys.executable, "-B", "-X", "utf8", folder / task, *params],
        cwd=folder,
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(
        description="1000 例独立恢复基准。默认复用已有结果并完成缺失步骤。"
    )
    opts = parser.add_mutually_exclusive_group()
    opts.add_argument(
        "--fresh",
        action="store_true",
        help="在全新的 reruns 子目录使用原库样本重测，不覆盖本轮。",
    )
    opts.add_argument(
        "--report-only", action="store_true", help="仅检查证据并重新生成报告。"
    )
    args = parser.parse_args()
    if args.fresh:
        target = isolated_copy()
        print("独立复测目录", target, flush=True)
        execute(target, "run.py")
        return
    temp = ROOT / "tmp"
    temp.mkdir(exist_ok=True)
    os.environ.update(TEMP=str(temp), TMP=str(temp), TMPDIR=str(temp))
    tempfile.tempdir = str(temp)
    if not args.report_only:
        for group in GROUPS:
            directory = ROOT / group
            if group == "scripts" and not (directory / "results.json").exists():
                execute(directory, "fixtures.py", "pyapp", "jsapp")
            execute(directory, "run.py")
            audit = directory / "audit.py"
            observed = directory / "observed.json"
            if audit.exists() and (
                not observed.exists()
                or len(json.loads(observed.read_bytes()))
                != sum(
                    r["match"] is not None
                    for r in json.loads((directory / "results.json").read_bytes())
                )
            ):
                execute(directory, "audit.py")
            if group == "scripts":
                subprocess.run(["node", "differences.cjs"], cwd=directory, check=True)
    execute(ROOT, "report.py")
    print("完成", ROOT / "report" / "index.html")


if __name__ == "__main__":
    main()
