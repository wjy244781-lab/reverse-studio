"""Offline, deterministic corpus selection. Third-party modules are never imported or run."""

from __future__ import annotations

import ast
import collections
import hashlib
import json
import py_compile
import subprocess
import sysconfig
import warnings
from pathlib import Path

BASE = Path(__file__).resolve().parent
PROJECT = next(
    p
    for p in BASE.parents
    if (p / "recovery.py").is_file() and (p / "studio.py").is_file()
)
CASES = BASE / "cases"
STDLIB = Path(sysconfig.get_path("stdlib"))
LIB = Path(sysconfig.get_path("purelib"))
PACKAGES = "pandas pygments matplotlib numpy scipy sympy packaging jinja2 click babel dateutil pytest pydantic pytz rich IPython setuptools jupyter_core sqlalchemy PIL networkx openpyxl yaml tqdm markdown_it traitlets toml joblib seaborn attrs fontTools".split()
AVOID = set(
    "test tests examples demos demo dist-info vendored vendor _vendor __pycache__ site-packages idlelib turtledemo unittest tkinter ensurepip encodings ctypes http socketserver urllib email ftplib ssl crypt hashlib hmac hashlib secrets smtplib telnetlib webbrowser imaplib poplib asyncore xmlrpc multiprocessing subprocess socket asyncio paramiko getpass getpasspass venv pdb pty pip distutils lib2to3".split()
)


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf8")
    tmp.replace(path)


def load(path):
    return json.loads(path.read_bytes())


def digest(data):
    return hashlib.sha256(data).hexdigest()


def rel(path):
    return Path(path).relative_to(BASE).as_posix()


def traverse(root):
    if not root.is_dir():
        return
    for folder, dirs, names in root.walk():
        dirs[:] = sorted(
            d
            for d in dirs
            if d not in AVOID
            and not d.startswith((".", "test"))
            and not (folder / d).is_junction()
        )
        for item in sorted(names):
            p = folder / item
            if (
                not item.startswith(("test_", ".", "__init__."))
                and not p.is_symlink()
                and p.suffix in (".py", ".js", ".mjs", ".cjs")
                and p.stem not in AVOID
                and 1150 <= p.stat().st_size <= 98000
            ):
                yield p


def interleave(groups):
    active = [iter(x) for k, x in sorted(groups.items())]
    while active:
        for it in list(active):
            item = next(it, None)
            if item is None:
                active.remove(it)
            else:
                yield item


def python_inputs():
    rows = []
    seen = set()
    for tag, n, roots in [
        ("CPython", 180, [STDLIB]),
        ("Python 包", 220, [LIB / p for p in PACKAGES]),
    ]:
        groups = collections.defaultdict(list)
        for root in roots:
            for p in traverse(root):
                if p.suffix != ".py":
                    continue
                size = p.stat().st_size
                if size > 62000:
                    continue
                package = (
                    p.relative_to(root).parts[0]
                    if root == STDLIB and len(p.relative_to(root).parts) > 1
                    else ("stdlib" if root == STDLIB else root.name)
                )
                tier = 0 if size < 5000 else 1 if size < 16000 else 2
                groups[package, tier].append(p)
        for g in groups.values():
            g.sort(key=lambda p: digest(p.as_posix().encode()))
        pos = 0
        for p in interleave(groups):
            source = p.read_bytes()
            key = digest(source)
            if key in seen:
                continue
            origin = p.relative_to(STDLIB if tag == "CPython" else LIB).as_posix()
            try:
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore")
                    tree = ast.parse(source)
                    nodes = list(ast.walk(tree))
                    if len(nodes) < 115 or not any(
                        isinstance(x, (ast.FunctionDef, ast.AsyncFunctionDef))
                        for x in nodes
                    ):
                        continue
                    compile(source, origin, "exec", dont_inherit=True)
                    astkey = digest(ast.dump(tree, include_attributes=False).encode())
                    if astkey in seen:
                        continue
                    ident = f"PYL{len(rows) + 1:03}"
                    file = CASES / ident / "input" / "module.pyc"
                    file.parent.mkdir(exist_ok=True, parents=True)
                    py_compile.compile(
                        str(p),
                        str(file),
                        dfile=origin,
                        doraise=True,
                        invalidation_mode=py_compile.PycInvalidationMode.CHECKED_HASH,
                    )
            except (ValueError, SyntaxError, UnicodeError, py_compile.PyCompileError):
                continue
            seen.update((key, astkey))
            rows.append(
                dict(
                    id=ident,
                    kind="Python 标准库" if tag == "CPython" else "Python 第三方库",
                    origin=tag,
                    title=origin,
                    package="CPython" if tag == "CPython" else origin.split("/")[0],
                    input=rel(file),
                    sourceSha256=key,
                    bytes=len(source),
                    lines=len(source.splitlines()),
                    nodes=len(nodes),
                    functions=sum(
                        isinstance(t, (ast.FunctionDef, ast.AsyncFunctionDef))
                        for t in nodes
                    ),
                    branches=sum(
                        isinstance(
                            t,
                            (
                                ast.If,
                                ast.For,
                                ast.While,
                                ast.Try,
                                ast.Match,
                                ast.comprehension,
                            ),
                        )
                        for t in nodes
                    ),
                )
            )
            pos += 1
            if pos == n:
                break
        if pos != n:
            raise RuntimeError(f"{tag} corpus too small: {pos}")
    return rows


def node(data):
    run = subprocess.run(
        ["node", BASE / "transform.cjs"],
        input=json.dumps(data).encode(),
        cwd=BASE,
        capture_output=True,
        timeout=180,
    )
    if run.returncode:
        raise RuntimeError(run.stderr.decode(errors="replace")[:1000])
    return json.loads(run.stdout)


def javascript_inputs():
    groups = collections.defaultdict(list)
    root = PROJECT / "node_modules"
    for p in traverse(root):
        if p.suffix not in {".js", ".mjs", ".cjs"} or "playwright-core" in p.parts:
            continue
        key = p.relative_to(root).parts
        package = "/".join(key[:2]) if key[0].startswith("@") else key[0]
        groups[package].append(p)
    for g in groups.values():
        g.sort(key=lambda p: digest(p.as_posix().encode()))
    raw = [
        dict(source=str(p), root=str(CASES), limit=210, min=350)
        for p in interleave(groups)
    ]
    # Choose distinct modules first. Assign source maps throughout the selection.
    candidates = node(raw)
    if len(candidates) != 210:
        raise RuntimeError(f"JS corpus too small: {len(candidates)}")
    rows = []
    maps = []
    for i, item in enumerate(candidates):
        path = Path(item["source"])
        origin = path.relative_to(root).as_posix()
        package = (
            "/".join(origin.split("/")[:2])
            if origin.startswith("@")
            else origin.split("/")[0]
        )
        data = path.read_bytes()
        mapped = i % 7 in (1, 5)
        if mapped:
            maps.append(
                dict(source=str(path), dest=item["dest"], map=True, name="source.js")
            )
        rows.append(
            dict(
                id=f"LIB{i + 1:03}",
                kind="JS 映射提取" if mapped else "JS 压缩恢复",
                origin="npm",
                package=package,
                title=origin,
                input=rel(item["dest"]),
                sourceSha256=digest(data),
                bytes=len(data),
                lines=len(data.splitlines()),
                mapped=mapped,
            )
        )
    if len(node(maps)) != 60:
        raise RuntimeError("Source Map count mismatch")
    return rows


def prepare(group):
    name = BASE / (group + ".json")
    if name.is_file():
        return load(name)
    if group == "py":
        rows = python_inputs()
    elif group == "js":
        rows = javascript_inputs()
    else:
        from fixtures import build

        rows = build(group)
    for row in rows:
        row["inputSha256"] = digest((BASE / row["input"]).read_bytes())
    save(name, rows)
    return rows


if __name__ == "__main__":
    for group in ("py", "js"):
        rows = prepare(group)
        print(
            group,
            len(rows),
            len(set(r["inputSha256"] for r in rows)),
            collections.Counter(r["kind"] for r in rows),
            flush=True,
        )
