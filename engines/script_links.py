"""Resolve static script imports against the selected folder only."""

import ast
import json
from pathlib import Path
import posixpath
import subprocess

from engines.scripts import EXTENSIONS

PARSER = Path(__file__).with_suffix(".mjs")
FILE_LIMIT = 1 << 20
TOTAL_LIMIT = 16 << 20
EDGE_LIMIT = 4096


def _edge(owner, name, candidates, symbols, evidence):
    links = sorted(set(candidates) - {owner})
    if candidates and not links:
        return None
    state = "resolved" if len(links) == 1 else "ambiguous" if links else "missing"
    item = {
        "from": owner,
        "to": links[0] if state == "resolved" else "",
        "kind": "script",
        "status": state,
        "name": name[:512],
        "calls": [],
        "symbols": [s[:100] for s in symbols[:32]],
        "symbolCount": len(symbols),
        "callCount": 0,
        "evidence": evidence,
    }
    if state == "ambiguous":
        item["candidates"] = links
    return item


def _python(owner, source, index):
    parent = posixpath.dirname(owner)
    initializers = set()

    def locate(name, level):
        roots = {parent, ""} if not level else {parent}
        for _ in range(level - 1):
            current = next(iter(roots))
            if not current:
                return []
            roots = {posixpath.dirname(current)}
        files = []
        for root in roots:
            stem = posixpath.join(root, name.replace(".", "/")) if name else root
            for path in (stem + ".py", posixpath.join(stem, "__init__.py")):
                if path in index:
                    files.append(path)
        return files

    def package_edges(found, evidence):
        if len(found) != 1:
            return
        # Importing a Python submodule also initializes its parent packages.
        directory = posixpath.dirname(found[0])
        while directory:
            init = posixpath.join(directory, "__init__.py")
            if init in index and init not in initializers and init != found[0]:
                initializers.add(init)
                yield _edge(owner, directory.replace("/", "."), [init], [], evidence + " · 包初始化")
            directory = posixpath.dirname(directory)

    for node in ast.walk(ast.parse(source)):
        if not isinstance(node, (ast.Import, ast.ImportFrom)):
            continue
        evidence = f"Python import · 第 {node.lineno} 行"
        if isinstance(node, ast.Import):
            for alias in node.names:
                found = locate(alias.name, 0)
                if found:
                    yield from package_edges(found, evidence)
                    yield _edge(owner, alias.name, found, [], evidence)
            continue
        package = node.module or ""
        prefix = "." * node.level + package
        base = locate(package, node.level)
        yield from package_edges(base, evidence)
        other = []
        for alias in node.names:
            sub = package + "." + alias.name if package else alias.name
            child = locate(sub, node.level)
            if child or (not package and not base and alias.name != "*"):
                yield _edge(owner, "." * node.level + sub, child, [alias.name], evidence)
            else:
                other.append(alias.name)
        if base or (node.level and package and other):
            yield _edge(owner, prefix, base, other, evidence)


def _js(owner, links, index):
    for link in links:
        name = link["name"]
        relative = name.split("?", 1)[0].split("#", 1)[0]
        path = posixpath.normpath(posixpath.join(posixpath.dirname(owner), relative))
        if path.lower().endswith(
            (
                ".css",
                ".scss",
                ".less",
                ".json",
                ".py",
                ".svg",
                ".png",
                ".jpg",
                ".webp",
                ".woff",
                ".woff2",
                ".html",
            )
        ):
            continue
        candidates = []
        if path in index:
            candidates = [path]
        elif path != ".." and not path.startswith("../"):
            base, ext = posixpath.splitext(path)
            options = {path + ending for ending in EXTENSIONS}
            options.update(
                posixpath.normpath(posixpath.join(path, "index" + ending)) for ending in EXTENSIONS
            )
            if owner.lower().endswith((".ts", ".tsx", ".cts", ".mts")):
                aliases = {".js": (".ts", ".tsx"), ".jsx": (".tsx",), ".cjs": (".cts",), ".mjs": (".mts",)}
                options.update(base + ending for ending in aliases.get(ext, ()))
            candidates = options.intersection(index)
        yield _edge(owner, name, candidates, link["symbols"], f"模块导入 · 第 {link['line']} 行")


def edges(inputs: Path, modules: list[dict], *, edits: Path | None = None) -> list[dict]:
    index = {m["path"] for m in modules if Path(m["path"]).suffix.lower() in EXTENSIONS | {".py"}}
    result = []
    js = []
    budget = TOTAL_LIMIT
    root = inputs.resolve()

    def collect(module, links):
        seen = set()
        for item in links:
            if item is None:
                continue
            if len(result) >= EDGE_LIMIT or len(seen) >= 96:
                module["warnings"].append("脚本依赖数量超过上限，已截断。")
                return
            key = (item["name"], tuple(item["symbols"]))
            if key not in seen:
                seen.add(key)
                result.append(item)

    for module in modules:
        name = module["path"]
        if name not in index:
            continue
        module.setdefault("warnings", [])
        try:
            base = edits.resolve() if edits and (edits / name).is_file() else root
            src = (base / name).resolve()
            if not src.is_relative_to(base) or src.stat().st_size > min(FILE_LIMIT, budget):
                raise ValueError("文件超出目录或脚本分析大小限制")
            data = src.read_bytes()
            budget -= len(data)
            if name.lower().endswith(".py"):
                collect(module, _python(name, data, index))
            else:
                js.append((module, data.decode("utf-8-sig")))
        except (OSError, SyntaxError, ValueError, RecursionError, LookupError) as error:
            module["warnings"].append("脚本依赖读取失败，" + str(error)[:180])
    if js:
        try:
            request = json.dumps([(m["path"], data) for m, data in js], ensure_ascii=False).encode()
            run = subprocess.run(["node", PARSER], input=request, capture_output=True, timeout=20, check=True)
            reports = json.loads(run.stdout)
            for (module, _), report in zip(js, reports, strict=True):
                if "error" in report:
                    module["warnings"].append("脚本依赖解析失败，" + report["error"])
                    continue
                if report["limited"]:
                    module["warnings"].append("脚本导入信息超过上限，已截断。")
                collect(module, _js(module["path"], report["links"], index))
        except (OSError, subprocess.SubprocessError, ValueError):
            for module, _ in js:
                module["warnings"].append("无法完成脚本依赖分析，请检查 Node.js 与项目依赖。")
    return result
