"""Reconstruct ILSpy project references and verify C# modules without loading the imported assemblies."""

from __future__ import annotations

from collections import defaultdict
from graphlib import CycleError, TopologicalSorter
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import time
import uuid
import xml.etree.ElementTree as ET

CSHARP = "{9A19103F-16F7-4668-BE54-9A1E7A4F7556}"
SOLUTION = "Recovered.sln"


def _inside(root: Path, name: str) -> Path:
    path = root / name
    if (
        Path(name).is_absolute()
        or ".." in Path(name).parts
        or not path.resolve().is_relative_to(root.resolve())
    ):
        raise ValueError("工程目录超出输出范围")
    return path


def _project(out, module):
    directory = _inside(out, module["root"]) / "src"
    candidates = list(directory.glob("*.csproj"))
    if len(candidates) > 1:
        stem = Path(module["path"]).stem.casefold()
        candidates = [p for p in candidates if p.stem.casefold() == stem]
    if len(candidates) != 1:
        raise ValueError("未找到唯一的 C# 工程文件")
    rel = candidates[0].relative_to(out).as_posix()
    if re.search(r'[\x00-\x1f";$%*?<>|]', rel):
        raise ValueError("工程路径包含不受支持的字符")
    path = _inside(out, rel)
    if path.is_symlink() or path.stat().st_size > 4 << 20:
        raise ValueError("工程文件无效或超过 4 MiB")
    xml = ET.parse(path)
    root = xml.getroot()
    if root.tag != "Project" or any(node.tag not in {"PropertyGroup", "ItemGroup"} for node in root):
        raise ValueError("工程文件不是标准 ILSpy 输出")
    module["project"] = rel
    module["outputType"] = root.findtext("./PropertyGroup/OutputType", "Library")
    target = root.find("./PropertyGroup/TargetFramework")
    if target is not None and target.text:
        # ILSpy can emit legacy netcoreapp names for .NET 5 and later.
        target.text = re.sub(r"^netcoreapp(?=(?:[5-9]|\d{2,})\.)", "net", target.text)
    module["framework"] = root.findtext("./PropertyGroup/TargetFramework", "")
    return xml


def _link(out, module, xml, targets):
    """Replace local binary references and drop paths that only exist on the import machine."""
    path = out / module["project"]
    root = xml.getroot()
    for group in root.findall("ItemGroup"):
        for reference in list(group):
            if reference.tag == "ProjectReference":
                group.remove(reference)
            elif reference.tag == "Reference":
                simple = reference.get("Include", "").split(",")[0].strip().casefold()
                if simple in targets:
                    group.remove(reference)
                else:
                    for hint in reference.findall("HintPath"):
                        reference.remove(hint)
        if not len(group):
            root.remove(group)
    if targets:
        group = ET.SubElement(root, "ItemGroup")
        for relative in sorted(set(targets.values()), key=str.casefold):
            link = os.path.relpath(out / relative, path.parent).replace("/", "\\")
            ET.SubElement(group, "ProjectReference", Include=link)
    ET.indent(xml, space="  ")
    xml.write(path, encoding="utf-8", xml_declaration=True)
    # Roslyn synthesizes this module marker itself. ILSpy may emit it without
    # the compiler-generated attribute class, which breaks recompilation.
    metadata = path.parent / "Properties/AssemblyInfo.cs"
    if metadata.is_file() and metadata.stat().st_size <= 1024**2:
        _inside(out, metadata.relative_to(out).as_posix())
        try:
            original = metadata.read_text("utf-8-sig")
        except UnicodeDecodeError:
            return
        cleaned = re.sub(
            r"(?m)^\[module: (?:System\.Runtime\.CompilerServices\.)?RefSafetyRules(?:Attribute)?\(\d+\)\]\n?",
            "",
            original,
        )
        if original != cleaned:
            metadata.write_text(cleaned, encoding="utf-8")
            module["normalization"] = "由 C# 编译器重新生成 RefSafetyRules 模块标记"


def _solution(out, projects):
    lines = [
        "Microsoft Visual Studio Solution File, Format Version 12.00",
        "# Visual Studio Version 17",
        "VisualStudioVersion = 17.0.31903.59",
        "MinimumVisualStudioVersion = 10.0.40219.1",
    ]
    keys = []
    labels = set()
    for module in projects:
        identity = uuid.uuid5(uuid.NAMESPACE_URL, "reverse-studio/" + module["path"].casefold())
        key = "{" + str(identity).upper() + "}"
        keys.append(key)
        path = module["project"].replace("/", "\\")
        base = Path(module["project"]).stem
        label = base
        suffix = 2
        while label.casefold() in labels:
            label = f"{base}.{suffix}"
            suffix += 1
        labels.add(label.casefold())
        lines.extend([f'Project("{CSHARP}") = "{label}", "{path}", "{key}"', "EndProject"])
    lines.extend(["Global", "\tGlobalSection(SolutionConfigurationPlatforms) = preSolution"])
    configs = ("Debug|Any CPU", "Release|Any CPU")
    for config in configs:
        lines.append(f"\t\t{config} = {config}")
    lines.extend(["\tEndGlobalSection", "\tGlobalSection(ProjectConfigurationPlatforms) = postSolution"])
    for key in keys:
        for config in configs:
            lines.append(f"\t\t{key}.{config}.ActiveCfg = {config}")
            lines.append(f"\t\t{key}.{config}.Build.0 = {config}")
    lines.extend(["\tEndGlobalSection", "EndGlobal"])
    (out / SOLUTION).write_text("\n".join(lines) + "\n", encoding="utf-8-sig", newline="\r\n")


def build(out: Path, modules: list[dict], edges: list[dict]) -> dict:
    out = out.resolve()
    projects = {}
    trees = {}
    warnings = []
    for module in modules:
        if module["kind"] != "dotnet" or not module.get("root"):
            continue
        try:
            trees[module["path"]] = _project(out, module)
            projects[module["path"]] = module
        except (ET.ParseError, OSError, ValueError) as error:
            warnings.append(f"{module['path']} 无法加入解决方案。{error}")
    if not projects:
        return dict(solution="", warnings=warnings)

    links = defaultdict(dict)
    for edge in edges:
        origin = edge["from"]
        if origin not in projects or edge["kind"] != "managed" or edge["status"] != "resolved":
            continue
        target = projects.get(edge["to"])
        if not target or edge["to"] == origin:
            warnings.append(f"{origin} 的引用 {edge['name']} 缺少可用的 C# 工程。")
            continue
        links[origin][edge["name"].casefold()] = target["project"]
    for name, module in projects.items():
        _link(out, module, trees[name], links[name])
    ordered = sorted(
        projects.values(),
        key=lambda m: (m.get("role") != "entry", m["outputType"] == "Library", m["path"].casefold()),
    )
    _solution(out, ordered)
    return dict(solution=SOLUTION, warnings=warnings)


def _runtime_refs():
    """Select trusted locally installed .NET runtime metadata for modern C# targets."""
    from engines.dotnet import managed

    root = (
        Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
        / "dotnet"
        / "shared"
        / "Microsoft.NETCore.App"
    )
    if not root.is_dir():
        return [], ""
    versions = [p for p in root.iterdir() if re.fullmatch(r"\d+\.\d+\.\d+", p.name)]
    if not versions:
        return [], ""
    runtime = max(versions, key=lambda p: tuple(map(int, p.name.split("."))))
    return [p for p in runtime.glob("*.dll") if managed(p)], runtime.name


def _compile(compiler, module, sources, refs, runtime, workspace, root, timeout):
    # Every reference path is either a trusted runtime file or a dependency compiled below this workspace.
    exe = module.get("outputType") in {"Exe", "WinExe"}
    name = module["name"]
    if not re.fullmatch(r"[\w][\w. -]{0,159}", name) or name.endswith((".", " ")):
        name = "Recovered"
    output = workspace / (name + (".exe" if exe else ".dll"))
    if os.name == "nt" and os.path.isreserved(output.name):
        output = output.with_stem("Recovered")
    options = [
        "/nologo",
        "/utf8output",
        "/codepage:65001",
        "/unsafe+",
        "/target:" + ("exe" if exe else "library"),
    ]
    if runtime:
        options.extend(["/noconfig", "/nostdlib+"])
    args = [f'/out:"{output}"']
    args.extend(f'/reference:"{p}"' for p in [*runtime, *refs])
    for path in sources:
        if re.search(r'[\x00-\x1f"]', str(path)):
            raise ValueError("无效源码路径")
        args.append(f'"{path}"')
    (workspace / "sources.rsp").write_text("\n".join(args), encoding="utf-8-sig")
    with (workspace / "check.log").open("w+b") as stream:
        result = subprocess.run(
            [compiler, *options, "@sources.rsp"],
            cwd=workspace,
            stdin=subprocess.DEVNULL,
            stdout=stream,
            stderr=subprocess.STDOUT,
            timeout=timeout,
        )
        if result.returncode or not output.is_file():
            stream.seek(0)
            text = stream.read(16384).decode("utf-8", "replace").replace(str(root) + os.sep, "")
            lines = text.splitlines()
            errors = [line for line in lines if "error CS" in line] or lines
            raise ValueError("\n".join(errors[:3])[:750] or f"编译器退出码 {result.returncode}")
    return output


def check(folder: Path, meta: dict) -> dict:
    from verify import _csc

    graph = meta["folderGraph"]
    selected = [m for m in graph["modules"] if m.get("status") != "skipped"]
    modules = {m["path"]: m for m in selected if m["kind"] == "dotnet"}
    root = (folder / "output").resolve()
    messages = []
    count = 0

    def report(passed, summary):
        diagnostics = messages if passed else [summary, *messages]
        return dict(
            label="C# 联合编译", passed=passed, count=count, summary=summary, messages=diagnostics[:16]
        )

    if not modules:
        return report(None, "没有可检查的 .NET 模块，原生伪代码与动态加载关系需要人工复核。")
    if any(m["kind"] == "native" and m.get("format") != "WebAssembly" for m in selected):
        messages.append("原生代码与运行时加载的库需另外验证。")
    dependencies = {key: set() for key in modules}
    unavailable = defaultdict(set)
    for edge in graph["edges"]:
        origin = edge["from"]
        if edge["kind"] != "managed" or origin not in modules or edge["status"] == "system":
            continue
        if edge["status"] == "resolved" and edge["to"] in modules:
            dependencies[origin].add(edge["to"])
        else:
            unavailable[origin].add(edge["name"])

    sorter = TopologicalSorter(dependencies)
    try:
        sorter.prepare()
    except CycleError as cycle:
        messages.append("存在循环引用，无法按序编译。" + " → ".join(cycle.args[1]))
    try:
        compiler = _csc()
        sources = defaultdict(list)
        directories = {Path(m["project"]).parent: key for key, m in modules.items() if m.get("project")}
        files = size = 0
        for name in meta["files"]:
            if not name.lower().endswith(".cs"):
                continue
            group = next((directories[p] for p in Path(name).parents if p in directories), None)
            if group is None:
                continue
            path = _inside(root, name)
            files += 1
            size += path.stat().st_size
            if files > 256 or size > 24 << 20:
                return report(None, "C# 源码超过 256 份或 24 MiB，请导出后编译。")
            sources[group].append(path)

        runtime = None
        assemblies = {}
        deadline = time.monotonic() + 60
        with TemporaryDirectory(prefix="rs-check-") as tmp:
            while sorter.is_active():
                for key in sorter.get_ready():
                    sorter.done(key)
                    module = modules[key]
                    missing = unavailable[key] | (dependencies[key] - assemblies.keys())
                    if missing:
                        messages.append(f"{key} 缺少已编译的依赖 {'、'.join(sorted(missing))[:320]}。")
                        continue
                    if not sources[key]:
                        messages.append(f"{key} 没有可编译的项目或源码。")
                        continue
                    if time.monotonic() >= deadline:
                        return report(None, "联合编译超过 60 秒，已停止。")
                    refs = [assemblies[dep] for dep in sorted(dependencies[key])]
                    modern = re.match(r"net(?:coreapp|standard|\d+\.)", module.get("framework", ""))
                    if modern and runtime is None:
                        runtime, version = _runtime_refs()
                        if not runtime:
                            return report(None, "本机缺少现代 .NET 运行时的基础程序集。")
                        messages.append(f"现代 .NET 模块使用本机 .NET {version} 基础库作编译检查。")
                    workspace = Path(tmp) / str(count)
                    workspace.mkdir()
                    count += len(sources[key])
                    try:
                        assemblies[key] = _compile(
                            compiler,
                            module,
                            sources[key],
                            refs,
                            runtime if modern else [],
                            workspace,
                            root,
                            max(0.1, deadline - time.monotonic()),
                        )
                    except ValueError as error:
                        messages.append(f"{key} · {error}")
    except subprocess.TimeoutExpired:
        return report(None, "联合编译超时，已停止。")
    except (OSError, ValueError) as error:
        return report(None, f"无法检查 C# 工程。{error}")
    return report(
        len(assemblies) == len(modules), f"按依赖顺序编译通过 {len(assemblies)} / {len(modules)} 个托管模块。"
    )
