"""Repeat the already verified Java pairs and preserve their human-readable output."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import os
import subprocess
import sys
from zipfile import ZipFile

sys.dont_write_bytecode = True
from run import BASE, JDK, VECTORS, read, save  # noqa: E402


def check(condition, message):
    if not condition:
        raise RuntimeError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def observe(command, cwd, reference):
    run = subprocess.run(command, cwd=cwd, input=b"", timeout=10, capture_output=True)
    data = {"exitCode": run.returncode}
    matched = reference["exitCode"] == run.returncode
    for key in ("stdout", "stderr"):
        raw = getattr(run, key)
        data[key] = raw.decode("utf-8")
        matched &= reference[key] == {"bytes": len(raw), "sha256": sha(raw)}
    return data, matched


def audit(row):
    key = row["id"]
    home = BASE / "cases" / key
    out = (BASE / row["output"]).resolve()
    check(
        out.is_relative_to(home)
        and out.name == "output"
        and out.parent.name == "recovery",
        key,
    )
    case = out.parents[1]
    source = case / "original"
    original = source / "reference.jar"
    if row["kind"] == "CLASS":
        with ZipFile(original) as archive:
            check(
                set(archive.namelist())
                == {"META-INF/MANIFEST.MF", "fixtures/Trial.class"},
                key,
            )
            check(sha(archive.read("fixtures/Trial.class")) == row["sha256"], key)
            check(
                archive.read("META-INF/MANIFEST.MF")
                == b"Manifest-Version: 1.0\r\nMain-Class: fixtures.Trial\r\n\r\n",
                key,
            )
    else:
        check(sha(original.read_bytes()) == row["sha256"], key)
    work = out / ".runtime" / "app"
    rebuilt = work / "recovered.jar"
    cache = read(out / ".runtime" / "build.json")
    check(sha(rebuilt.read_bytes()) == cache["outputs"]["recovered.jar"][0], key)
    plan = read(out / ".studio" / "plan.json")
    check(
        plan["mainClass"] == "fixtures.Trial"
        and plan["resourceRoots"] in ([], ["src/main/resources"]),
        key,
    )
    java = JDK / "java.exe"
    cp = os.pathsep.join(
        [str(rebuilt), *(str(out / name) for name in plan["resourceRoots"])]
    )
    old = [java, "-jar", original]
    new = [java, "-cp", cp, "fixtures.Trial"]
    report = read(out / ".runtime" / "comparison.json")
    check(report["matched"] and read(case / "vectors.json") == VECTORS, key)
    records = []
    for vector, expected in zip(VECTORS, report["cases"], strict=True):
        check(vector["name"] == expected["name"], key)
        before, exact_a = observe([*old, *vector["args"]], source, expected["original"])
        after, exact_b = observe([*new, *vector["args"]], work, expected["recovered"])
        records.append(
            {
                **vector,
                "original": before,
                "recovered": after,
                "matched": before == after,
                "verified": exact_a and exact_b,
            }
        )
    return {
        "id": key,
        "title": row["title"],
        "cases": records,
        "verified": all(v["matched"] and v["verified"] for v in records),
    }


if __name__ == "__main__":
    rows = [
        r
        for r in read(BASE / "results.json")
        if r["build"] is True and r["match"] is True
    ]
    check(
        len(rows) == 55 and len({r["id"] for r in rows}) == 55,
        "Expected the original 55 matched pairs",
    )
    with ThreadPoolExecutor(max_workers=4) as pool:
        result = list(pool.map(audit, rows))
    save(BASE / "observed.json", result)
    print(
        len(result),
        "pairs,",
        sum(len(r["cases"]) for r in result),
        "vectors,",
        sum(r["verified"] for r in result),
        "verified pairs",
    )
    check(
        all(r["verified"] for r in result),
        "The prior captured results and this replay differ",
    )
