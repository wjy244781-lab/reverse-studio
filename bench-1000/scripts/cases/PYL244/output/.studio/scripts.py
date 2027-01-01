"""Prepare recovered Python and Node sources without importing them into Studio."""

from __future__ import annotations

import ast
from collections import defaultdict
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import venv

NODE = {".js", ".mjs", ".cjs", ".ts", ".mts", ".cts"}
TYPESCRIPT = {".ts", ".mts", ".cts"}


def _read(path):
    if path.stat().st_size > 2 << 20:
        raise ValueError(f"{path.name} 超过入口或依赖清单的分析上限 2 MiB。")
    return path.read_text(encoding="utf-8-sig")


def _python_action(node):
    if isinstance(
        node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Import, ast.ImportFrom, ast.Pass)
    ):
        return False
    if isinstance(node, (ast.Assign, ast.AnnAssign, ast.Expr)):
        value = node.value
        if value is None or isinstance(value, ast.Lambda):
            return False
        return any(
            isinstance(part, (ast.Call, ast.Await, ast.Yield, ast.YieldFrom)) for part in ast.walk(value)
        )
    if isinstance(node, ast.If):
        return any(_python_action(child) for child in node.body + node.orelse)
    return True


def _python_package(module, dest):
    if not any(_python_action(node) for node in module.body):
        raise ValueError("此 Python 文件只有定义或导入，请选择包含启动逻辑的脚本。")
    stem = Path(dest).with_suffix("")
    if any(isinstance(node, ast.ImportFrom) and node.level for node in ast.walk(module)):
        if len(stem.parts) < 2 or not all(p.isidentifier() for p in stem.parts):
            raise ValueError("入口含相对导入，请从 Python 包的上级目录联合恢复。")
        return ".".join(stem.parts)
    return ""


def _inspect_python(sources, entry, deps):
    # The editor can change imports without changing the original recovery graph.
    from engines.script_links import _python

    index = {name for name in sources if name.lower().endswith(".py")}
    root_names = {Path(p).parts[0].removesuffix(".py") for p in index}
    siblings = defaultdict(set)
    for name in index:
        path = Path(name)
        siblings[path.parent].add(path.stem)
    pending = [entry]
    checked = set()
    external = set()
    declared = {re.split(r"[\s\[<>=!~]", item)[0].lower().replace("-", "_") for item in deps}
    size = 0
    while pending:
        name = pending.pop()
        if name in checked:
            continue
        checked.add(name)
        path = sources[name]
        size += path.stat().st_size
        if size > 16 << 20 or len(checked) > 256:
            raise ValueError("可达脚本超出启动分析上限（共 16 MiB 或 256 个文件）。")
        code = _read(path)
        try:
            module = ast.parse(code)
            # Parsing alone accepts e.g. 'return' outside a function.
            compile(module, name, "exec", dont_inherit=True)
            if name == entry:
                package = _python_package(module, entry)
            for edge in _python(name, code, index):
                if not edge:
                    continue
                if not edge["to"]:
                    raise ValueError(f"{name} 的本地引用 {edge['name']} 缺失或有多个候选，请检查导入路径。")
                pending.append(edge["to"])
        except SyntaxError as exc:
            raise ValueError(f"{name} 第 {exc.lineno} 行需要修复，{exc.msg}") from exc
        imports = set()
        for node in module.body:
            if isinstance(node, ast.Import):
                imports.update(item.name.partition(".")[0] for item in node.names)
            elif isinstance(node, ast.ImportFrom) and not node.level and node.module:
                imports.add(node.module.partition(".")[0])
        external.update(imports - siblings[Path(name).parent] - root_names - sys.stdlib_module_names)
    return package, sorted(item for item in external if item.lower() not in declared)[:12]


def _inspect_node(sources, entry, deps):
    payload = dict(
        entry=entry, sources=[(name, str(path)) for name, path in sources.items()], dependencies=deps
    )
    try:
        result = subprocess.run(
            ["node", Path(__file__).with_name("inspect_script.mjs")],
            input=json.dumps(payload).encode(),
            capture_output=True,
            timeout=15,
            check=True,
        )
    except (OSError, subprocess.SubprocessError) as exc:
        raise ValueError("无法分析脚本入口，请检查工作台的 Node.js 与 Babel 依赖。") from exc
    report = json.loads(result.stdout)
    if report.get("error"):
        raise ValueError(report["error"])
    return report["unknown"]


def _dependencies(path, python):
    if python:
        requirements = []
        for line in _read(path).splitlines():
            line = line.partition("#")[0].strip()
            if not line:
                continue
            if not re.fullmatch(
                r"[A-Za-z0-9][\w.-]*(?:\[[\w,.-]+\])?(?:\s*(?:==|>=|<=|~=|!=|>|<)\s*[\w.*+!-]+(?:\s*,\s*(?:==|>=|<=|~=|!=|>|<)\s*[\w.*+!-]+)*)?",
                line,
            ):
                raise ValueError("requirements.txt 含特殊安装选项或直接链接，请先改用普通包名和版本约束。")
            requirements.append(line)
        return requirements
    package = json.loads(_read(path))
    deps = package.get("dependencies", {}) if isinstance(package, dict) else None
    if not isinstance(deps, dict):
        raise ValueError("请修正 package.json 中的 dependencies。")
    for name, version in deps.items():
        if (
            not re.fullmatch(r"(?:@[\w.-]+/)?[A-Za-z0-9_][\w.-]*", name)
            or not isinstance(version, str)
            or not re.fullmatch(r"[\w.+*~^<>=| -]+", version)
        ):
            raise ValueError(f"依赖 {name} 需要手动检查，请使用 npm 仓库包名和版本范围。")
    return deps


def plan(root: Path, meta: dict) -> dict:
    graph = meta.get("folderGraph")
    entry = meta["primary"]
    if graph:
        owner = next(m for m in graph["modules"] if m["path"] == graph["entry"])
        entry = owner["primary"]
        if not entry:
            raise ValueError("所选入口未恢复出可运行的脚本。")
        prefix = owner["root"] + "/" + ("" if owner["root"] == "scripts" else "src/")
    else:
        prefix = "src/" if entry.startswith("src/") else ""
    info = owner if graph else meta
    if info["format"] == "PyInstaller":
        extracted = info["details"].get("入口脚本")
        if extracted is not None and (not extracted or not entry.endswith("/" + Path(extracted).name)):
            raise ValueError("未能恢复 PyInstaller 的入口脚本，请检查字节码分析结果。")
    suffix = Path(entry).suffix.lower()
    python = suffix == ".py"
    if not python and suffix not in NODE:
        raise ValueError("所选模块需要专用的运行环境，请检查恢复出的入口文件。")
    if not entry.startswith(prefix):
        raise ValueError("入口不在脚本源码目录中。")
    scripts = {
        p: p[len(prefix) :]
        for p in meta["files"]
        if p.startswith(prefix) and Path(p).suffix.lower() in NODE | {".py", ".json"}
    }
    dest = scripts[entry]
    ts = any(Path(path).suffix.lower() in TYPESCRIPT for path in scripts)
    manifest = "requirements.txt" if python else "package.json"
    source = "Resources/" + manifest
    if source not in meta["files"]:
        source = prefix + manifest if prefix + manifest in meta["files"] else ""
    notes = []
    deps = _dependencies(root / source, python) if source else {}
    if deps:
        notes.append(f"首次启动会按 {source} 联网安装运行依赖到 .runtime，请先核对依赖清单。")
    sources = {name: root / path for path, name in scripts.items()}
    for resource in (graph or {}).get("resources", []):
        if resource.lower().endswith(".json"):
            sources.setdefault(resource, root / "Resources" / resource)
    package = ""
    if python:
        package, unknown = _inspect_python(sources, dest, deps)
    else:
        unknown = _inspect_node(sources, dest, deps)
    if unknown:
        notes.append(f"以下导入与 {manifest} 中的包名未直接匹配，请核对运行依赖。{'、'.join(unknown)}")
    requirements = "Python 3.10+（含 venv）" if python else "Node.js 24+（含 npm）"
    if not python and meta.get("engine") == "Source Map":
        notes.append("按映射中的源码入口启动。浏览器 API 和前端框架需在相应宿主中运行。")
    return dict(
        engine="scripts",
        entry=entry,
        scripts=scripts,
        python=python,
        package=package,
        typescript=ts,
        manifest=source,
        requires=requirements,
        notes=notes,
    )


def _install(command, directory):
    result = subprocess.run(command, cwd=directory, capture_output=True, timeout=300)
    if result.returncode:
        reason = (result.stderr or result.stdout).decode("utf-8", "replace")[-1600:]
        raise ValueError("安装运行依赖失败。\n" + reason)


def _python(runtime, deps):
    key = hashlib.sha256(json.dumps([sys.executable, sys.version, deps]).encode()).hexdigest()[:16]
    folder = runtime / ("venv-" + key)
    interpreter = folder / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    marker = folder / ".ready"
    if not marker.is_file() or not interpreter.is_file():
        venv.EnvBuilder(with_pip=False).create(folder)
        if deps:
            _install([interpreter, "-I", "-m", "ensurepip"], runtime)
            _install(
                [
                    interpreter,
                    "-I",
                    "-m",
                    "pip",
                    "--isolated",
                    "install",
                    "--disable-pip-version-check",
                    "--no-input",
                    "--only-binary=:all:",
                    *deps,
                ],
                runtime,
            )
        marker.touch()
    os.environ["VIRTUAL_ENV"] = str(folder)
    os.environ["PATH"] = str(interpreter.parent) + os.pathsep + os.environ.get("PATH", "")
    os.environ.pop("PYTHONHOME", None)
    os.environ["PYTHONPATH"] = str(runtime / "app")
    return str(interpreter)


def _node(runtime, deps):
    node = shutil.which("node")
    if not node:
        raise ValueError("缺少 Node.js，请安装 Node.js 24 或更高版本。")
    if deps:
        stamp = runtime / "node-dependencies.json"
        expected = json.dumps(deps, sort_keys=True)
        if (
            not stamp.is_file()
            or stamp.read_text("utf-8") != expected
            or not (runtime / "node_modules").is_dir()
        ):
            npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
            if not npm:
                raise ValueError("缺少 npm，请安装完整的 Node.js 环境。")
            package = runtime / "package.json"
            package.write_text(json.dumps({"private": True, "dependencies": deps}), encoding="utf-8")
            _install([npm, "install", "--ignore-scripts", "--omit=dev", "--no-audit", "--no-fund"], runtime)
            stamp.write_text(expected, encoding="utf-8")
    return node


def build(root: Path, plan: dict, work: Path) -> list[str]:
    target = (work / plan["scripts"][plan["entry"]]).resolve()
    if not target.is_relative_to(work) or not target.is_file():
        raise ValueError("请检查运行目录中的入口文件。")
    deps = None
    if plan.get("manifest"):
        manifest = (root / plan["manifest"]).resolve()
        if not manifest.is_relative_to(root):
            raise ValueError("依赖清单位于工程外。")
        deps = _dependencies(manifest, plan["python"])
    if plan["python"]:
        interpreter = _python(work.parent, deps)
        if plan["package"]:
            return [interpreter, "-B", "-m", plan["package"]]
        return [interpreter, "-B", str(target)]
    command = [_node(work.parent, deps)]
    if plan["typescript"]:
        command.extend(["--disable-warning=ExperimentalWarning", "--experimental-transform-types"])
    command.extend(["--require", str(root / ".studio" / "resolve.cjs"), str(target)])
    return command
