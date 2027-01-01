"""Capture human-readable evidence for authored programs, cross-checking the actual Studio report."""

import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from corpus import BASE, CASES, digest, load, save

sys.dont_write_bytecode = True


def text(data):
    try:
        return data.decode("utf8")
    except UnicodeError:
        return data.decode("gb18030", "replace")


def measure(argv, args, wd, env, expected):
    proc = subprocess.run(
        argv + args, capture_output=True, timeout=7, cwd=wd, env=env, input=b""
    )
    values = dict(exitCode=proc.returncode)
    match = proc.returncode == expected["exitCode"]
    for stream in ("stdout", "stderr"):
        data = getattr(proc, stream)
        values[stream] = text(data)
        match = (
            match
            and len(data) == expected[stream]["bytes"]
            and digest(data) == expected[stream]["sha256"]
        )
    return values, match


def replay(r):
    code = r["id"]
    assert (
        code.startswith(("PYA", "JSA")) and code[3:].isdigit() and r["origin"] == "自建"
    )
    case = CASES / code
    src = case / "original" / r["entry"]
    assert (
        src.resolve().parent == case / "original"
        and digest(src.read_bytes()) == r["sourceSha256"]
    )
    out = case / "output"
    folder = out / ".runtime"
    inputs = load(case / "cases.json")
    plan = load(out / ".studio/plan.json")
    assert not plan["manifest"] and not plan.get("package")
    target = folder / "app" / plan["scripts"][plan["entry"]]
    assert (
        target.resolve().parent == folder / "app"
        and digest(target.read_bytes()) == r["sourceOutputSha256"]
    )
    previous = load(folder / "comparison.json")["cases"]
    env = os.environ.copy()
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    original_env = env.copy()
    if plan["python"]:
        venv = next(folder.glob("venv-*"))
        exe = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
        env.update(
            VIRTUAL_ENV=str(venv),
            PYTHONPATH=str(folder / "app"),
            PATH=str(exe.parent) + os.pathsep + env["PATH"],
        )
        env.pop("PYTHONHOME", None)
        original = [sys.executable, src]
        recovered = [exe, "-B", target]
    else:
        node = shutil.which("node")
        original = [node, src]
        recovered = [node]
        if plan["typescript"]:
            recovered += [
                "--disable-warning=ExperimentalWarning",
                "--experimental-transform-types",
            ]
        recovered += ["--require", out / ".studio/resolve.cjs", target]
    observed = []
    for v, j in zip(inputs, previous, strict=True):
        a, x = measure(original, v["args"], src.parent, original_env, j["original"])
        b, y = measure(recovered, v["args"], target.parent, env, j["recovered"])
        observed.append(
            dict(
                args=v["args"],
                original=a,
                recovered=b,
                match=j["matched"],
                verified=x and y,
            )
        )
    evidence = dict(id=code, title=r["title"], observations=observed)
    save(case / "observed.json", evidence)
    return evidence


if __name__ == "__main__":
    rows = [r for r in load(BASE / "results.json") if r["match"] is not None]
    with ThreadPoolExecutor(5) as pool:
        records = list(pool.map(replay, rows))
    save(BASE / "observed.json", records)
    print(
        len(records),
        "programs,",
        sum(len(r["observations"]) for r in records),
        "input pairs",
    )
    print(
        "Variations in replay",
        [
            (r["id"], s["args"])
            for r in records
            for s in r["observations"]
            if not s["verified"]
        ],
    )
