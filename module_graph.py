"""Resolve binary references against uploaded modules, without searching the host system."""

from __future__ import annotations

from collections import defaultdict, deque
import json
from pathlib import Path
import re

import recovery as core

WINDOWS = set(
    """
kernel32 kernelbase ntdll user32 gdi32 gdi32full advapi32 comctl32 comdlg32
ole32 oleaut32 shlwapi shell32 shcore ws2_32 wininet winhttp winmm winspool
rpcrt4 sechost crypt32 cryptbase secur32 bcrypt bcryptprimitives ncrypt normaliz
imm32 version msvcrt ucrtbase vcruntime140 vcruntime140_1 msvcp140 msvcp140_1
dwmapi dwrite dxgi d3d9 d3d11 d3d12 dwmapi setupapi dbghelp psapi iphlpapi
userenv dnsapi wintrust netapi32 cfgmgr32 propsys powrprof wtsapi32 imagehlp
mscoree win32u uxtheme clbcatq combase windowscodecs opengl32 glu32 hid kernel
ntdll winhttp winmm winspool winsta sspicli msimg32 urlmon mpr winusb wldap32
""".split()
)
FRAMEWORK = set(
    """
mscorlib netstandard microsoft.csharp microsoft.visualbasic windowsbase
presentationcore presentationframework reachframework microsoft.win32.registry
accessibility microsoft.visualbasic.core microsoft.win32.primitives
""".split()
)


def system_ref(name, kind):
    name = name.casefold()
    if kind == "managed":
        return name == "system" or name.startswith("system.") or name in FRAMEWORK
    file = Path(name).name
    return (
        file.removesuffix(".dll") in WINDOWS
        or file.startswith(("api-ms-win-", "ext-ms-win-"))
        or name.startswith(("/usr/lib/", "/system/library/"))
        or bool(
            re.fullmatch(r"(?:lib(?:c|m|dl|pthread|rt|gcc_s|stdc\+\+)|ld-linux[^/]*)\.so(?:\.\d+)*", file)
        )
    )


def packages(directory, paths):
    """Use actual .NET dependency manifest package entries, not just filename prefixes."""
    found = defaultdict(set)
    for name in paths:
        path = directory / name
        if not name.lower().endswith(".deps.json") or path.stat().st_size > 8 << 20:
            continue
        try:
            data = json.loads(path.read_bytes())
            libraries = data["libraries"]
            for group in data["targets"].values():
                for package, desc in group.items():
                    if libraries.get(package, {}).get("type") != "package":
                        continue
                    for field in ("runtime", "native", "runtimeTargets"):
                        for asset in desc.get(field, {}):
                            found[Path(asset).name.casefold()].add(package[:150])
        except (OSError, TypeError, AttributeError, KeyError, ValueError, RecursionError):
            continue
    return found


def inspect_one(path, src, entry, package_map):
    module = dict(
        path=path,
        kind="unknown",
        name=src.name,
        format="未知模块",
        architecture="",
        size=src.stat().st_size,
        role="library",
        root="",
        primary="",
        status="inspected",
        warnings=[],
    )
    refs = []
    try:
        key, kind = core.identify(src)
        module.update(kind=key, format=kind)
        details = {}
        if key == "dotnet":
            from engines.clr_links import inspect

            details = inspect(src)
        elif (key == "native" and kind != "WebAssembly") or kind == "PyInstaller":
            from engines.binary_links import inspect

            details = inspect(src)
        for field in ("name", "architecture", "version", "entry", "exports", "pdb"):
            if details.get(field):
                module[field] = details[field]
        module["warnings"].extend(details.get("warnings", []))
        refs = details.get("references", [])
    except Exception as error:
        module["warnings"].append("依赖读取失败，" + str(error)[:260])
        if module["kind"] == "unknown":
            module["status"] = "failed"
    if path == entry:
        module["role"] = "entry"
    elif src.name.casefold() in package_map:
        module.update(role="package", packages=sorted(package_map[src.name.casefold()])[:8])
    elif any(
        folder.lower() in ("plugin", "plugins", "extensions", "addins") for folder in Path(path).parts[:-1]
    ):
        module["role"] = "plugin"
    elif src.suffix.lower() == ".exe":
        module["role"] = "executable"
    return module, refs


def host_reference(module, inputs, paths, managed):
    path = Path(module["path"])
    if module["kind"] != "native" or path.suffix.lower() != ".exe":
        return None
    sibling = path.with_suffix(".dll").as_posix().casefold()
    if sibling not in managed:
        return None
    manifest = any(
        path.with_suffix(ext).as_posix().casefold() in paths for ext in (".runtimeconfig.json", ".deps.json")
    )
    with (inputs / path).open("rb") as reader:
        embedded = path.with_suffix(".dll").name.lower().encode() + b"\0" in reader.read(4 << 20).lower()
    if manifest or embedded:
        return dict(
            name=managed[sibling], kind="host", evidence="应用宿主内嵌路径" if embedded else "同名运行时清单"
        )
    return None


def module_index(modules):
    index = defaultdict(list)
    for module in modules:
        path = Path(module["path"])
        if module["kind"] == "dotnet":
            keys = {("managed", module["name"].casefold()), ("host", module["path"].casefold())}
            if not module.get("version"):
                keys.add(("managed", path.stem.casefold()))
        elif module["kind"] == "native" and module["format"] != "WebAssembly":
            keys = {("native", path.name.casefold()), ("native", Path(module["name"]).name.casefold())}
        else:
            continue
        for key in keys:
            index[key].append(module)
    return index


def match(owner, ref, index):
    kind, name = ref["kind"], ref["name"]
    key = kind if kind in ("managed", "host") else "native"
    normalized = name.casefold()
    if key == "native":
        normalized = Path(normalized).name
    candidates = index.get((key, normalized), [])
    if not candidates and kind == "pinvoke":
        for alias in (normalized + ".dll", "lib" + normalized + ".so", "lib" + normalized + ".dylib"):
            candidates = index.get(("native", alias), [])
            if candidates:
                break
    result = {"from": owner["path"], "to": "", "kind": kind, "name": name}
    if ref.get("version"):
        result["version"] = ref["version"]
        exact = [m for m in candidates if m.get("version") == ref["version"]]
        if exact:
            candidates = exact
        elif candidates and any(m.get("version") for m in candidates):
            result["versionMismatch"] = True
    here = Path(owner["path"]).parent
    nearby = [m for m in candidates if Path(m["path"]).parent == here]
    candidates = nearby or candidates
    if len(candidates) == 1:
        target = candidates[0]
        result.update(status="resolved", to=target["path"])
        if key == "native" and owner["kind"] == "native" and owner["architecture"] and target["architecture"]:
            if owner["architecture"] != target["architecture"]:
                result["architectureMismatch"] = True
    elif candidates:
        result.update(status="ambiguous", candidates=[m["path"] for m in candidates])
    else:
        result.update(status="system" if system_ref(name, kind) else "missing")
    return result


def inspect_modules(inputs, names, entry, paths, progress, script_edits=None):
    modules = []
    references = {}
    package_map = packages(inputs, paths)
    for pos, name in enumerate(names):
        progress("读取模块依赖", name, pos, len(names))
        module, refs = inspect_one(name, inputs / name, entry, package_map)
        modules.append(module)
        references[name] = refs
    index = module_index(modules)
    paths = {p.casefold() for p in paths}
    managed = {m["path"].casefold(): m["path"] for m in modules if m["kind"] == "dotnet"}
    edges = []
    budget = 30000
    for module in modules:
        refs = references.pop(module["path"])
        host = host_reference(module, inputs, paths, managed)
        if host:
            refs.insert(0, host)
        for ref in refs:
            if len(edges) >= 24000:
                module["warnings"].append("依赖数量超出分析上限，已截断。")
                break
            edge = match(module, ref, index)
            if ref.get("evidence"):
                edge["evidence"] = ref["evidence"]
            symbols = ref.get("symbols", [])
            calls = ref.get("calls", [])
            limit = 40 if edge["status"] == "system" else 600
            sample_calls = calls[: min(budget, limit)]
            budget -= len(sample_calls)
            sample_symbols = symbols[: min(budget, limit)]
            budget -= len(sample_symbols)
            edge.update(
                symbols=sample_symbols, calls=sample_calls, callCount=len(calls), symbolCount=len(symbols)
            )
            edges.append(edge)
    for plugin, applicable in (
        ("java_links", any(m["format"] in {"Java JAR", "Java Class"} for m in modules)),
        ("script_links", any(m["kind"] in {"source", "scripts"} for m in modules)),
    ):
        if not applicable:
            continue
        try:
            options = {"edits": script_edits} if plugin == "script_links" else {}
            extra = core.engine(plugin).edges(inputs, modules, **options)
        except Exception as error:
            modules[0]["warnings"].append(f"{plugin} 依赖读取失败，{str(error)[:200]}")
            continue
        for edge in extra:
            if len(edges) >= 24000:
                modules[0]["warnings"].append("依赖数量超出分析上限，已截断。")
                break
            edge["symbols"] = edge["symbols"][: min(budget, 600)]
            budget -= len(edge["symbols"])
            edges.append(edge)
    graph = dict(entry=entry, modules=modules, edges=edges)
    mark_reachable(graph)
    return graph


def mark_reachable(graph):
    outgoing = defaultdict(list)
    for edge in graph["edges"]:
        if edge["status"] == "resolved":
            outgoing[edge["from"]].append(edge["to"])
    queue = deque([graph["entry"]])
    distances = {graph["entry"]: 0}
    while queue:
        path = queue.popleft()
        for dep in outgoing[path]:
            if dep not in distances:
                distances[dep] = distances[path] + 1
                queue.append(dep)
    for module in graph["modules"]:
        module["distance"] = distances.get(module["path"])
    graph["modules"].sort(key=lambda m: (distances.get(m["path"], 10000), m["path"].casefold()))
