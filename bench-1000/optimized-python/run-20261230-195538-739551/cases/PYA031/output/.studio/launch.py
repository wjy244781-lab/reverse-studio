"""Standalone launcher distributed with recovered source projects."""

from __future__ import annotations

from contextlib import contextmanager
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def inside(base, relative):
    path = base / relative
    if Path(relative).is_absolute() or ".." in Path(relative).parts or path.resolve() != path.absolute():
        raise ValueError(f"目录中出现无效路径或链接，{relative}")
    if not path.is_relative_to(base) or path == base:
        raise ValueError(f"文件位于工程目录之外，{relative}")
    return path


@contextmanager
def exclusive(runtime):
    """OS file locks release even after a crashed build."""
    with inside(runtime, "active.lock").open("a+b") as lock:
        try:
            if os.name == "nt":
                import msvcrt

                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            raise ValueError("此目录已有正在构建或运行的实例，请在其退出后重试。") from exc
        yield


def copy_atomic(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as temp:
        name = Path(temp.name)
    try:
        shutil.copyfile(src, name)
        os.replace(name, dest)
    finally:
        name.unlink(missing_ok=True)


def fingerprint(path):
    digest = hashlib.sha256()
    with path.open("rb") as src:
        for block in iter(lambda: src.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def stage_files(plan, runtime, work):
    # Preserve application-written settings and data between launches.
    state = inside(runtime, "assets.json")
    previous = json.loads(state.read_bytes()) if state.is_file() else {}
    current = {}
    for name in plan["resources"]:
        src = inside(ROOT / "Resources", name)
        dest = inside(work, name)
        revision = fingerprint(src)
        if not dest.exists() or previous.get(name) != revision:
            if dest.exists() and fingerprint(dest) not in (previous.get(name), revision):
                raise ValueError(f"配置在源码和运行目录中均有修改，请先合并两个版本。文件 {name}")
            copy_atomic(src, dest)
        current[name] = revision
    temp = inside(runtime, "assets.tmp")
    temp.write_text(json.dumps(current), encoding="utf-8")
    os.replace(temp, state)
    for source, name in plan.get("scripts", {}).items():
        if name in current:
            raise ValueError(f"脚本与资源同名，{name}")
        copy_atomic(inside(ROOT, source), inside(work, name))


@contextmanager
def program():
    plan = json.loads((HERE / "plan.json").read_bytes())
    if not plan.get("available"):
        raise ValueError(plan["reason"])
    if plan["engine"] not in {"clr", "compiled", "scripts"}:
        raise ValueError("未知的启动类型。")
    spec = importlib.util.spec_from_file_location("engine", HERE / (plan["engine"] + ".py"))
    engine = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(engine)
    runtime = inside(ROOT, ".runtime")
    runtime.mkdir(exist_ok=True)
    with exclusive(runtime):
        work = inside(runtime, "app")
        work.mkdir(exist_ok=True)
        stage_files(plan, runtime, work)
        yield engine.build(ROOT, plan, work), work


def run(args):
    with program() as (command, work):
        if args[0] == "prepare":
            print("运行环境已准备好", work)
            return 0
        if args[0] != "run":
            raise ValueError("使用 run.sh 或 run.cmd 启动。")
        result = subprocess.run([*command, *args[1:]], cwd=work)
        return 128 - result.returncode if result.returncode < 0 else result.returncode


if __name__ == "__main__":
    parent = os.environ.pop("STUDIO_LAUNCH_PARENT", "").casefold()
    try:
        code = run(sys.argv[1:] or ["run"])
    except KeyboardInterrupt:
        code = 130
    except (OSError, ValueError, RuntimeError, KeyError, subprocess.SubprocessError) as error:
        print(f"启动失败，{error}", file=sys.stderr)
        code = 1
    if " /c " in parent and "run.cmd" in parent and sys.stdin.isatty() and sys.stdout.isatty():
        try:
            input("\n按 Enter 键关闭窗口…")
        except (EOFError, KeyboardInterrupt):
            pass
    sys.exit(code)
