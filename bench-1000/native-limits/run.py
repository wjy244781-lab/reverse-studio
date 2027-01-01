"""MSVC / Windows integration check for the complete-file and function-count boundaries."""

import json
import argparse
from pathlib import Path
import subprocess
import sys
import tempfile
import time

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))
from runtime.compiled import _msvc  # noqa: E402
import recovery  # noqa: E402


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--exports", type=int, choices=(128, 10001), default=128)
    functions = parser.parse_args().exports
    compiler, env = _msvc()
    start = time.monotonic()
    with tempfile.TemporaryDirectory(dir=HERE) as temp:
        cwd = Path(temp).resolve()
        (cwd / "input").mkdir()
        path = cwd / "input/many.dll"
        program = cwd / "many.c"
        program.write_text(
            "".join(
                f"__declspec(dllexport) unsigned calc{i}(unsigned v) {{return v + {i}u;}}\n"
                for i in range(functions)
            )
        )
        subprocess.run(
            [
                compiler,
                "/nologo",
                "/O2",
                "/LD",
                program,
                "/link",
                "/NOENTRY",
                "/NODEFAULTLIB",
                "/OUT:" + str(path),
            ],
            env=env,
            cwd=cwd,
            check=True,
        )
        # Inert file overlay makes the input exceed the old whole-file limit.
        with path.open("r+b") as stream:
            stream.truncate(33 * 1024**2)
        report = dict(name=path.name, id="limits", size=path.stat().st_size, edited=[])
        recovery.write_json(cwd / "report.json", report)
        recovery.run_import_worker(cwd)
        summary = recovery.read_json(cwd / "output/analysis/decompilation.json")
        eligible = min(functions, 10000)
        assert (
            summary["complete"] and summary["attempted"] == eligible and summary["generated"] == eligible
        ), summary
        assert summary["overLimit"] == functions - eligible, summary
        summary.update(
            inputBytes=path.stat().st_size, exports=functions, seconds=round(time.monotonic() - start, 3)
        )
        name = "result.json" if functions == 128 else "limit-10000.json"
        (HERE / name).write_text(json.dumps(summary, indent=2), encoding="utf8")
        print(summary)


if __name__ == "__main__":
    main()
