"""Recheck the locally generated fixtures and retain printable output.

Use only with trusted files freshly produced by run.py. Run as:
    python -B -X utf8 audit.py
"""

import concurrent.futures
import hashlib
import json
from pathlib import Path
import re
import subprocess

BASE = Path(__file__).resolve().parent


def observe(path, args, expected):
    proc = subprocess.run(
        [path, *args],
        cwd=path.parent,
        capture_output=True,
        stdin=subprocess.DEVNULL,
        timeout=10,
    )
    if proc.returncode != expected["exitCode"]:
        raise ValueError(f"{path} exit changed")
    row = {"exitCode": proc.returncode}
    for field in ("stdout", "stderr"):
        data = getattr(proc, field)
        if (
            len(data) != expected[field]["bytes"]
            or hashlib.sha256(data).hexdigest() != expected[field]["sha256"]
        ):
            raise ValueError(f"{path} {field} changed")
        row[field] = data.decode("utf8", "replace")
    return row


def audit(record):
    key = record["id"]
    if not re.fullmatch(r"CLR\d{3}", key):
        raise ValueError(key)
    output = BASE / record["output"]
    if not re.fullmatch(r"projects/[a-f0-9]{32}/output", record["output"]):
        raise ValueError(output)
    binary = BASE / key / "original"
    digest = hashlib.sha256()
    for path in sorted(binary.iterdir()):
        digest.update(path.read_bytes())
    row = dict(
        id=key, title=record["title"], fingerprint=digest.hexdigest(), observations=[]
    )
    if record["match"] is None:
        return row
    runtime = output / ".runtime"
    previous = json.loads((runtime / "comparison.json").read_bytes())
    vectors = json.loads((BASE / key / "cases.json").read_bytes())
    for vector, expected in zip(vectors, previous["cases"], strict=True):
        args = vector["args"]
        left = observe(binary / "App.exe", args, expected["original"])
        right = observe(runtime / "app/App.exe", args, expected["recovered"])
        row["observations"].append(
            {
                "args": args,
                "original": left,
                "recovered": right,
                "match": expected["matched"],
            }
        )
    return row


def main():
    records = json.loads((BASE / "results.json").read_bytes())
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        rows = list(pool.map(audit, records))
    n = sum(len(row["observations"]) for row in rows)
    distinct = len({row["fingerprint"] for row in rows})
    print(
        len(rows),
        "programs,",
        distinct,
        "distinct groups,",
        n,
        "vectors verified against saved digests",
    )
    if len(rows) != 100 or distinct != len(rows):
        raise ValueError("Incomplete corpus")
    (BASE / "observed.json").write_text(
        json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf8"
    )


if __name__ == "__main__":
    main()
