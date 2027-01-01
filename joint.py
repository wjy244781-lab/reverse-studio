"""Assemble many related modules into one recovery record."""

from __future__ import annotations

import datetime as dt
import os
from pathlib import Path
import re
import shutil
import time

import recovery as core
from engines import solution
from folder_import import category
from module_graph import inspect_modules

GRAPH = "Reports/dependency-graph.json"
MISSING = "Reports/missing-dependencies.json"
JAVA_FORMATS = {"Java Class", "Java JAR"}


def preferred(paths, module):
    if module["kind"] == "native" and "native-project/recovered.c" in paths:
        return "native-project/recovered.c"
    sources = [p for p in paths if Path(p).suffix.lower() in core.SOURCE]
    if module["kind"] == "python_code" and not sources:
        return next((p for p in paths if p.endswith(".functions.py.txt")), paths[0])
    stem = Path(module["path"]).stem.casefold()
    entry = module.get("entry", "").split("::")[0].split(".")

    def priority(path):
        name = Path(path).stem.casefold()
        if name in {"assemblyinfo", "buildconfig", "resources", "r"}:
            return 6
        if name in {"program", "main", "app"} or (entry and name and name in [e.casefold() for e in entry]):
            return 0
        if name == stem or name == "recovered" or path.endswith(".wat"):
            return 1
        return 2

    return min(sources, key=priority) if sources else paths[0]


def decompile(inputs, out, module, edges, number):
    name = module["path"]
    src = inputs / name
    stem = re.sub(r"[^\w.-]", "_", src.stem)[:64].rstrip(".") or "Module"
    root = out / "modules" / f"{number:03d}-{stem}"
    root.mkdir(parents=True)
    key = module["kind"]
    try:
        if key == "dotnet":
            from engines.clr_links import recover

            refs = [
                inputs / e["to"] for e in edges if e["from"] == name and e["kind"] == "managed" and e["to"]
            ]
            result = recover(src, root, refs)
        elif key == "source":
            (root / "src").mkdir()
            shutil.copyfile(src, root / "src" / src.name)
            result = dict(engine="源码导入", level="source", warnings=[], details={})
        else:
            result = core.engine(key).recover(src, root)
        paths = core.file_list(root)
    except Exception:
        shutil.rmtree(root, ignore_errors=True)
        raise
    if key == "source" or result["engine"] == "Babel + Prettier":
        # Keep imported scripts at their original relative paths for local imports.
        final = out / "scripts" / name
        final.parent.mkdir(parents=True, exist_ok=True)
        (root / paths[0]).replace(final)
        shutil.rmtree(root, ignore_errors=True)
        root = out / "scripts"
        paths = [name]
    rel = root.relative_to(out).as_posix()
    script = result["details"].get("入口脚本")
    module.update(
        root=rel,
        primary=rel + "/" + (script if script in paths else preferred(paths, module)),
        engine=result["engine"],
        status=result["level"],
        details=result["details"],
        fileCount=len(paths),
    )
    module["warnings"].extend(result["warnings"])
    return {rel + "/" + path: name for path in paths}


def java_build(out, modules):
    """Compile related classes together, including package-private and cyclic references."""
    roots = [m["root"] for m in modules if m["format"] in JAVA_FORMATS and m["root"]]
    if not roots:
        return ""
    script = ["plugins { java }", "", "sourceSets {", '    named("main") {']
    for root in roots:
        for kind in ("java", "resources"):
            path = f"{root}/src/main/{kind}"
            if (out / path).is_dir():
                script.append(f'        {kind}.srcDir("{path}")')
    script.extend(["    }", "}", ""])
    (out / "build.gradle.kts").write_text("\n".join(script), encoding="utf-8")
    (out / "settings.gradle.kts").write_text('rootProject.name = "Recovered"\n', encoding="utf-8")
    return "build.gradle.kts"


def is_issue(edge):
    return (
        edge["status"] in ("missing", "ambiguous")
        or edge.get("versionMismatch")
        or edge.get("architectureMismatch")
    )


def recover(folder, meta):
    inputs = folder / "input"
    out = folder / "output"
    out.mkdir()
    started = time.monotonic()
    deadline = float(os.environ.get("REVERSE_NATIVE_DEADLINE", started + 1020))
    entry = meta["entry"]
    scope = meta["scope"]
    events = []
    warnings = []

    def log(message):
        events.append(dict(time=dt.datetime.now().strftime("%H:%M:%S"), message=message))

    def progress(phase, name, done, total):
        try:
            core.write_json(folder / "progress.json", dict(message=phase, file=name, done=done, total=total))
        except PermissionError:
            pass

    paths = sorted(
        (p.relative_to(inputs).as_posix() for p in inputs.rglob("*") if p.is_file()), key=str.casefold
    )
    names = [path for path in paths if category(path) in ("module", "script")]
    log(f"载入 {meta['name']}，共 {len(names)} 个模块，入口为 {entry}")
    overrides = folder / "pending" / "scripts"
    graph = inspect_modules(inputs, names, entry, paths, progress, overrides if overrides.is_dir() else None)
    modules = graph["modules"]
    edges = graph["edges"]
    unresolved = [edge for edge in edges if is_issue(edge)]
    links = sum(edge["status"] == "resolved" for edge in edges)
    log(f"解析出 {links} 条目录内依赖，{len(unresolved)} 条依赖待复核")
    mapping = {}
    pending = []
    for module in modules:
        if module["status"] == "failed" or scope == "graph":
            continue
        if scope == "linked" and module["distance"] is None:
            module["status"] = "skipped"
            continue
        pending.append(module)
    used_bytes = 0
    for i, module in enumerate(pending):
        if time.monotonic() >= deadline:
            for remaining in pending[i:]:
                remaining["status"] = "skipped"
                remaining["warnings"].append("本次联合恢复的时间预算已用完。")
            break
        progress("正在恢复模块", module["path"], i, len(pending))
        try:
            files = decompile(inputs, out, module, edges, i + 1)
            mapping.update(files)
            used_bytes += sum((out / path).stat().st_size for path in files)
        except Exception as error:
            module["status"] = "failed"
            module["warnings"].append("模块恢复失败，" + str(error)[:350])
        if used_bytes > 512 << 20 or len(mapping) > 19996:
            raise ValueError("恢复结果超过 512 MiB 或文件数限制，请选择仅入口及依赖。")
    for module in modules:
        warnings.extend(module["path"] + " · " + str(w)[:400] for w in module["warnings"])
    if unresolved:
        warnings.insert(0, f"{len(unresolved)} 条依赖缺失、冲突或版本不匹配，请打开模块关系查看。")

    progress("重建工程与整理资源", "", len(pending), len(pending))
    rebuilt = solution.build(out, modules, edges)
    graph["solution"] = rebuilt["solution"]
    graph["javaBuild"] = java_build(out, modules)
    if graph["javaBuild"]:
        log("已生成联合编译 Java 模块的 Gradle 工程")
    warnings.extend(rebuilt["warnings"])
    if graph["solution"]:
        log(f"已生成 {graph['solution']} 和 {sum(bool(m.get('project')) for m in modules)} 个 C# 工程")
    resources = [p for p in paths if category(p) == "resource"]
    graph["resources"] = []
    if meta["copyResources"] and scope != "graph":
        for name in resources:
            path = inputs / name
            if used_bytes + path.stat().st_size > 500 << 20 or len(mapping) >= 19996:
                warnings.append("导出超过大小或文件数限制，部分附属资源已跳过。")
                break
            dest = out / "Resources" / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(path, dest)
            used_bytes += path.stat().st_size
            mapping[dest.relative_to(out).as_posix()] = name
            graph["resources"].append(name)
    graph["linked"] = links
    graph["issues"] = len(unresolved)
    graph["recovered"] = sum(bool(m["root"]) for m in modules)
    graph["scope"] = scope
    graph["entry"] = entry
    (out / "Reports").mkdir()
    core.write_json(out / GRAPH, graph)
    core.write_json(
        out / MISSING, [{k: v for k, v in e.items() if k not in ("calls", "symbols")} for e in unresolved]
    )
    files = core.file_list(out)
    sources = [
        p for p in files if Path(p).suffix.lower() in core.SOURCE and p.startswith(("modules/", "scripts/"))
    ]
    start = next((m for m in modules if m["path"] == entry), None)
    hosted = next((e["to"] for e in edges if e["from"] == entry and e["kind"] == "host" and e["to"]), None)
    hosted_source = next((m["primary"] for m in modules if m["path"] == hosted), None)
    primary = (
        hosted_source or start["primary"] or next((m["primary"] for m in modules if m["primary"]), GRAPH)
    )
    kinds = set(m["kind"] for m in modules)
    level = "source"
    if not sources:
        level = "analysis"
    elif unresolved or any(m["status"] not in ("source", "skipped") for m in modules) or rebuilt["warnings"]:
        level = "partial"
    log(
        f"完成 {graph['recovered']} 个模块的恢复，导出 {len(sources)} 份源码与 {len(graph['resources'])} 个资源"
    )
    if scope == "graph":
        log("仅分析依赖，已生成关系图与依赖报告")
    details = {
        "主程序": entry,
        "模块": f"{len(modules)} 个",
        "目录内引用": str(links),
        "待复核依赖": str(len(unresolved)),
        "附属资源": str(len(graph["resources"])),
    }
    if graph["solution"]:
        details["解决方案"] = graph["solution"]
    if graph["javaBuild"]:
        details["Java 工程"] = graph["javaBuild"]
    engine_names = list(dict.fromkeys(m["engine"] for m in modules if m.get("engine")))
    meta.update(
        engine=" + ".join(engine_names) or "静态依赖分析",
        format="多模块工程" if len(kinds) == 1 else "混合语言工程",
        folderGraph=graph,
        level=level,
        details=details,
        warnings=warnings,
        events=events,
        files=files,
        sources=len(sources),
        primary=primary,
        inputMap={p: mapping.get(p, entry) for p in files},
        duration=round(time.monotonic() - started, 2),
    )
    core.finish_import(folder, meta)


def check(folder, meta):
    from verify import check as verify

    graph = meta["folderGraph"]
    checks = []
    if graph["scope"] == "graph":
        return dict(
            label="联合检查",
            count=0,
            passed=None,
            messages=["当前仅有依赖报告，请选择源码恢复范围后再检查。"],
        )
    if any(m["kind"] == "dotnet" and m["status"] != "skipped" for m in graph["modules"]):
        checks.append(solution.check(folder, meta))
    # Shared source trees must be checked once, retaining the original module mapping.
    grouped = set()
    for kind, formats in (
        ("Java JAR", JAVA_FORMATS),
        ("JavaScript", {"TypeScript", "JavaScript"}),
        ("Python", {"Python"}),
    ):
        owners = {m["path"] for m in graph["modules"] if m["root"] and m["format"] in formats}
        if owners:
            grouped.update(owners)
            paths = [name for name in meta["files"] if meta["inputMap"].get(name) in owners]
            result = verify(folder, dict(format=kind, files=paths))
            checks.append(result)
    started = time.monotonic()
    for module in graph["modules"]:
        if not module["root"] or module["kind"] == "dotnet" or module["path"] in grouped:
            continue
        if (module["kind"] == "native" and module["format"] != "WebAssembly"
                and module["root"] + "/native-project/recovered.c" not in meta["files"]):
            continue
        if time.monotonic() - started > 55:
            checks.append(dict(passed=None, count=0, messages=["其余模块超过联合检查时限。"]))
            break
        paths = [name for name in meta["files"] if name.startswith(module["root"] + "/")]
        result = verify(folder, dict(format=module["format"], files=paths))
        result["messages"] = [module["path"] + " · " + s for s in result["messages"]]
        checks.append(result)
    if not checks:
        return dict(
            label="联合检查", passed=None, count=0, messages=["没有可自动编译的源码，原生伪代码需人工复核。"]
        )
    if len(checks) == 1:
        return checks[0]
    states = {item["passed"] for item in checks}
    return dict(
        label="联合检查",
        passed=False if False in states else None if None in states else True,
        count=sum(item["count"] for item in checks),
        messages=[s for item in checks for s in item["messages"]][:30],
    )
