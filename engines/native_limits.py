"""Select and account for native function decompilation work."""

import json
import os
from pathlib import Path

if __package__:
    from .function_limits import MAX_FUNCTION_BYTES, MAX_FUNCTIONS
else:
    from function_limits import MAX_FUNCTION_BYTES, MAX_FUNCTIONS
LOG = "decompilation.jsonl"


def timeout_seconds():
    try:
        seconds = int(os.environ.get("REVERSE_NATIVE_SECONDS", "1800"))
    except ValueError as exc:
        raise ValueError("REVERSE_NATIVE_SECONDS 应为正整数秒数。") from exc
    if not 1 <= seconds <= 86400:
        raise ValueError("REVERSE_NATIVE_SECONDS 应在 1 至 86400 秒之间。")
    return seconds


def select_functions(functions):
    selected = []
    oversized = []
    for function in functions:
        if function.size > MAX_FUNCTION_BYTES:
            oversized.append(function)
        elif len(selected) < MAX_FUNCTIONS:
            selected.append(function)
    return selected, oversized


def finalise(out: Path, interruption=None):
    """Read the flushed journal even when the operating system stopped the worker."""
    directory = out / "analysis"
    journal = directory / LOG
    stats = dict(
        maxFunctions=MAX_FUNCTIONS,
        maxFunctionBytes=MAX_FUNCTION_BYTES,
        found=None,
        selected=0,
        oversized=0,
        overLimit=0,
        attempted=0,
        generated=0,
        failed=0,
        complete=False,
    )
    committed = 0
    if journal.is_file():
        with journal.open("rb") as stream:
            for line in stream:
                if not line.endswith(b"\n"):
                    break
                event = json.loads(line)
                action = event["action"]
                if action == "plan":
                    stats.update({k: event[k] for k in ("found", "selected", "oversized", "overLimit")})
                elif action == "start":
                    stats["attempted"] += 1
                elif action == "written":
                    stats["generated"] += 1
                    committed = event["end"]
                elif action == "failed":
                    stats["failed"] += 1
                elif action == "finished":
                    stats["complete"] = True
    code = out / "src/recovered.c"
    if interruption:
        stats["interruption"] = interruption
        if code.exists() and journal.exists():
            # The worker may have stopped in the middle of writing a function.
            with code.open("r+b") as stream:
                stream.truncate(committed)
    if not stats["generated"] and code.is_file() and not code.stat().st_size:
        code.unlink()
    (directory / "decompilation.json").write_text(json.dumps(stats, indent=2), encoding="utf8")
    return stats
