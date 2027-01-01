"""Build a recovered C# entry point from source, using an installed Roslyn compiler."""

from __future__ import annotations

from collections import defaultdict
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

if __package__:
    from .build_cache import BuildCache
else:
    # Standalone exports run with Python isolated mode and no project import path.
    from runpy import run_path

    BuildCache = run_path(str(Path(__file__).with_name("build_cache.py")))["BuildCache"]


def _file(root: Path, name: str, suffix: str = "") -> Path:
    path = Path(name)
    if (
        path.anchor
        or ".." in path.parts
        or (suffix and path.suffix.lower() != suffix)
        or re.search(r'[\x00-\x1f"*?]', name)
        or ":" in name
    ):
        raise ValueError("无效的 C# 工程文件路径")
    resolved = (root / path).resolve()
    if not resolved.is_relative_to(root.resolve()) or not resolved.is_file():
        raise ValueError(f"找不到工程内的文件 {name}")
    return resolved


def _assembly(name: str) -> str:
    if (
        not re.fullmatch(r"[\w][\w. -]{0,159}", name)
        or name.endswith((".", " "))
        or re.match(r"(?i)^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", name)
    ):
        raise ValueError("请检查程序集名称是否适合作为输出文件名")
    return name


def _managed_chain(graph):
    by_path = {m["path"]: m for m in graph["modules"]}
    links = defaultdict(list)
    for edge in graph["edges"]:
        if edge["status"] != "system":
            links[edge["from"]].append(edge)
    start = graph["entry"]
    hosts = [edge["to"] for edge in links[start] if edge["kind"] == "host"]
    if hosts:
        if len(hosts) != 1 or not hosts[0]:
            raise ValueError("应用宿主没有唯一的 .NET 主程序集")
        start = hosts[0]

    # Only references reachable from the selected entry should affect launch.
    dependencies = {}
    visiting = set()

    def visit(path):
        if path in visiting:
            raise ValueError(f"{path} 存在循环程序集引用，无法按依赖顺序构建")
        if path in dependencies:
            return
        module = by_path.get(path)
        if not module or not module.get("project"):
            raise ValueError(f"{path} 缺少可编译的 C# 工程")
        visiting.add(path)
        refs = []
        for edge in links[path]:
            if edge["kind"] == "pinvoke":
                raise ValueError(f"{path} 需要额外的原生运行库 {edge['name']}")
            if edge["kind"] != "managed":
                continue
            if edge["status"] != "resolved" or edge.get("versionMismatch"):
                raise ValueError(f"{path} 缺少唯一且版本匹配的引用 {edge['name']}，请补齐依赖后重新导入")
            visit(edge["to"])
            refs.append(by_path[edge["to"]]["name"])
        visiting.remove(path)
        dependencies[path] = refs

    visit(start)
    return [(by_path[path], refs) for path, refs in dependencies.items()]


_TRIVIA = re.compile(r'//[^\n]*|/\*[\s\S]*?(?:\*/|\Z)|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|^[ \t]*#[^\n]*', re.M)
_MAIN = re.compile(
    r"\bstatic\s+(?:(?:public|private|internal|protected|unsafe|async|new|extern)\s+)*"
    r"(?:void|int|(?:System\.)?Int32|(?:System\.Threading\.Tasks\.)?Task(?:\s*<\s*int\s*>)?)\s+Main\s*\("
)
_DIRECTIVE = re.compile(r"\s*(?:(?:global\s+)?using\s+(?!var\b)[\w.=: \t]+;|\[[^\]]*\])")
_DECLARATION = re.compile(r"(?:\w+\s+)*(?:class|delegate|enum|interface|namespace|record|struct)\b")


def _entry_source(root, sources, fallback, project):
    statements = None
    for name in sources:
        with _file(root, name, ".cs").open(encoding="utf-8-sig", errors="replace") as file:
            text = _TRIVIA.sub(" ", file.read(2 << 20))
        if _MAIN.search(text):
            return name
        start = 0
        while directive := _DIRECTIVE.match(text, start):
            start = directive.end()
        body = text[start:].lstrip()
        if body and not _DECLARATION.match(body):
            statements = name
    if statements:
        return statements
    if project:
        return fallback if fallback in sources else sources[0]
    raise ValueError("C# 源码只有类型声明，请补充 Main 入口或顶级语句")


def _framework_reference(name):
    return name.startswith(("System.", "Microsoft.Win32.")) or name in {
        "System",
        "mscorlib",
        "netstandard",
        "Microsoft.CSharp",
        "Microsoft.VisualBasic",
        "Microsoft.VisualBasic.Core",
        "PresentationCore",
        "PresentationFramework",
        "WindowsBase",
        "Accessibility",
    }


def _embedded(xml, project, files):
    items = {}
    for resource in xml.findall("./ItemGroup/EmbeddedResource"):
        include = resource.get("Include", "").replace("\\", "/")
        source = (Path(project).parent / include).as_posix()
        if source not in files or source.lower().endswith(".resx"):
            raise ValueError(f"内嵌资源 {source} 尚需还原，请先使用原工程的资源工具生成资源文件")
        logical = resource.get("LogicalName") or resource.findtext("LogicalName") or include.replace("/", ".")
        if logical in items:
            raise ValueError(f"工程存在重复的内嵌资源名 {logical}")
        items[logical] = source
    return items


def _project(root, module, refs, paths, files):
    project = module["project"]
    path = _file(root, project, ".csproj")
    if path.stat().st_size > 4 << 20:
        raise ValueError(f"{project} 过大")
    try:
        xml = ET.parse(path)
    except ET.ParseError as error:
        raise ValueError(f"{project} 无法解析") from error
    sources = [p for p in paths if Path(project).parent in Path(p).parents]
    if not sources:
        raise ValueError(f"{project} 缺少 C# 源码")
    name = module.get("name") or xml.findtext("./PropertyGroup/AssemblyName") or path.stem
    framework = xml.findtext("./PropertyGroup/TargetFramework", "")
    system = [ref.get("Include", "").split(",")[0] for ref in xml.findall("./ItemGroup/Reference")]
    unresolved = [ref for ref in system if ref not in refs and not _framework_reference(ref)]
    if unresolved:
        raise ValueError(f"缺少程序集 {'、'.join(unresolved[:4])}，请联合恢复主程序与依赖 DLL")
    if "System.Private.CoreLib" in system and not re.match(r"net(?:coreapp|\d+\.)", framework):
        framework = "netcoreapp"
    return {
        "name": _assembly(name),
        "project": project,
        "sources": sources,
        "refs": refs,
        "framework": framework,
        "resources": _embedded(xml, project, files),
        "type": xml.findtext("./PropertyGroup/OutputType", "Library").lower(),
        "desktop": any(p in system for p in ("PresentationFramework", "System.Windows.Forms"))
        or any(
            xml.findtext(f"./PropertyGroup/{p}", "").lower() == "true" for p in ("UseWPF", "UseWindowsForms")
        ),
    }


def plan(root: Path, meta: dict) -> dict:
    """Resolve source groups without evaluating imported project files as build scripts."""
    paths = [p for p in meta["files"] if p.lower().endswith(".cs")]
    if not paths:
        raise ValueError("未找到 C# 源码")
    projects = [p for p in meta["files"] if p.lower().endswith(".csproj")]
    files = set(meta["files"])
    if graph := meta.get("folderGraph"):
        chain = _managed_chain(graph)
        modules = [_project(root, item, refs, paths, files) for item, refs in chain]
        primary = chain[-1][0]["primary"]
    else:
        primary = meta["primary"]
        if len(projects) > 1:
            raise ValueError("存在多个 C# 工程，请联合恢复并指定入口")
        if projects:
            modules = [_project(root, {"project": projects[0]}, [], paths, files)]
        else:
            stem = Path(primary).stem
            name = _assembly(stem) if re.fullmatch(r"\w+", stem) else "Program"
            modules = [dict(name=name, sources=paths, refs=[], framework="", type="exe", desktop=False)]
    if len({m["name"].casefold() for m in modules}) != len(modules):
        raise ValueError("依赖链包含同名程序集，请核对模块版本")
    entry = modules[-1]
    if entry["type"] not in ("exe", "winexe"):
        raise ValueError("选中的 .NET 程序集是类库，请选择包含 Main 的主程序")
    return {
        "engine": "clr",
        "entry": _entry_source(root, entry["sources"], primary, bool(projects or graph)),
        "requires": "Windows Visual Studio Build Tools（Roslyn）或 .NET SDK，另需相应的 .NET 运行时",
        "assemblies": modules,
    }


def _installed(dotnet, kind):
    result = subprocess.run(
        [dotnet, "--list-" + kind], capture_output=True, encoding="utf-8", errors="replace", timeout=15
    )
    items = []
    for line in result.stdout.splitlines():
        match = re.fullmatch(r"(?:Microsoft\.NETCore\.App )?(\d+\.\d+\.\d+) \[(.+)\]", line.strip())
        if match:
            version, base = match.groups()
            items.append((tuple(map(int, version.split("."))), Path(base) / version))
    return sorted(items, reverse=True)


def _toolchain(root, work, framework):
    compiler = []
    if os.name == "nt":
        for key in ("ProgramFiles", "ProgramFiles(x86)"):
            if key in os.environ:
                vs = Path(os.environ[key]) / "Microsoft Visual Studio"
                builds = list(vs.glob("*/*/MSBuild/Current/Bin/Roslyn/csc.exe"))
                if builds:
                    compiler = [str(max(builds))]
                    break
    modern = re.match(r"net(?:coreapp|standard|\d+\.)", framework)
    if compiler and not modern:
        return compiler, None, None
    dotnet = shutil.which("dotnet")
    if not dotnet or any(Path(dotnet).resolve().is_relative_to(p) for p in (root, work)):
        raise ValueError("需要安装 .NET SDK 或在 Windows 安装 Visual Studio C# 编译工具及目标运行时")
    host = str(Path(dotnet).resolve())
    if not compiler:
        for _, sdk in _installed(host, "sdks"):
            csc = sdk / "Roslyn/bincore/csc.dll"
            if csc.is_file():
                compiler = [host, str(csc)]
                break
    if not compiler:
        raise ValueError("没有找到 Roslyn 编译器，请安装 .NET SDK 或 Visual Studio Build Tools")
    versions = _installed(host, "runtimes")
    if not versions:
        raise ValueError("未找到 Microsoft.NETCore.App 运行时")
    for version, path in versions:
        if framework.startswith((f"net{version[0]}.{version[1]}", f"netcoreapp{version[0]}.{version[1]}")):
            return compiler, host, path
    return compiler, host, versions[0][1]


def _runtime_refs(runtime, desktop):
    """Only pass managed metadata from the installed runtime to Roslyn."""
    bases = [runtime]
    if desktop:
        bases.append(runtime.parent.parent / "Microsoft.WindowsDesktop.App" / runtime.name)
    refs = {}
    for base in bases:
        manifest = base / (base.parent.name + ".deps.json")
        if not manifest.is_file():
            raise ValueError(f"缺少本机运行时 {base.parent.name} {base.name}")
        data = json.loads(manifest.read_text(encoding="utf-8-sig"))
        for target in data["targets"].values():
            for description in target.values():
                for name in description.get("runtime", {}):
                    if name.endswith(".dll") and Path(name).name == name and (base / name).is_file():
                        refs[name] = base / name
    return list(refs.values())


def _source(root, name, temp):
    source = _file(root, name, ".cs")
    # ILSpy may emit a compiler-synthesized marker with no matching attribute type.
    if source.name.casefold() == "assemblyinfo.cs" and source.stat().st_size <= 1 << 20:
        text = source.read_text(encoding="utf-8-sig")
        cleaned = re.sub(
            r"(?m)^\[module: (?:System\.Runtime\.CompilerServices\.)?RefSafetyRules(?:Attribute)?\(\d+\)\]\n?",
            "",
            text,
        )
        if text != cleaned:
            path = temp / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(cleaned, encoding="utf-8")
            return path
    return source


def _compile(compiler, runtime_refs, module, refs, sources, output, temp, root):
    kind = module["type"]
    if kind not in ("exe", "winexe", "library") or not sources:
        raise ValueError("无效的程序集类型或空源码清单")
    args = [*compiler, "/nologo", "/utf8output", "/codepage:65001", "/unsafe+", "/target:" + kind]
    if runtime_refs:
        args.extend(["/noconfig", "/nostdlib+"])
    elif module["desktop"]:
        args.extend(["/reference:System.Windows.Forms.dll", "/reference:System.Drawing.dll"])
    fields = [f'/out:"{output}"']
    fields.extend(f'/reference:"{p}"' for p in [*runtime_refs, *refs])
    fields.extend(f'"{p}"' for p in sources)
    for logical, relative in module.get("resources", {}).items():
        path = _file(root, relative)
        if re.search(r'[\x00-\x1f",]', str(path)) or not re.fullmatch(r"[\w.\- /]+", logical):
            raise ValueError(f"内嵌资源名称或路径无效，{relative}")
        fields.append(f'/resource:"{path}","{logical}"')
    if any(re.search(r'[\x00-\x1f"]', str(p)) for p in [output, *runtime_refs, *refs, *sources]):
        raise ValueError("路径中含有编译器不支持的字符")
    (temp / "build.rsp").write_text("\n".join(fields), encoding="utf-8-sig")
    result = subprocess.run(
        [*args, "@build.rsp"], cwd=temp, capture_output=True, encoding="utf-8", errors="replace", timeout=120
    )
    if result.returncode or not output.is_file():
        errors = (result.stdout + result.stderr).strip()
        raise ValueError(f"{module['name']} 编译失败\n{errors[:4000]}")


def _build_inputs(root, modules):
    for module in modules:
        if module.get("project"):
            yield _file(root, module["project"], ".csproj")
        for path in module["sources"]:
            yield _file(root, path, ".cs")
        for path in module.get("resources", {}).values():
            yield _file(root, path)


def build(root: Path, plan: dict, work: Path) -> list[str]:
    """Build dependencies first and return the command for the newly compiled program."""
    root = root.resolve()
    work = work.resolve()
    modules = plan["assemblies"]
    if not modules or modules[-1]["type"] not in ("exe", "winexe"):
        raise ValueError("缺少可启动的程序集")
    compiler, host, runtime = _toolchain(root, work, modules[-1]["framework"])
    desktop = any(m["desktop"] for m in modules)
    system = _runtime_refs(runtime, desktop) if runtime else []
    targets = [
        work / (_assembly(module["name"]) + (".dll" if host or module["type"] == "library" else ".exe"))
        for module in modules
    ]
    entry = targets[-1]
    command = [host, str(entry)] if host else [str(entry)]
    artifacts = [*targets, entry.with_suffix(".runtimeconfig.json")] if host else targets
    tools = [*compiler, *system]
    if host:
        tools.append(host)
    for sibling in ("csc.rsp", "Microsoft.CodeAnalysis.dll", "Microsoft.CodeAnalysis.CSharp.dll"):
        path = Path(compiler[-1]).with_name(sibling)
        if path.is_file():
            tools.append(path)
    cache = BuildCache(work, plan, __file__, _build_inputs(root, modules), artifacts, tools)
    if cache.matches():
        return command
    built = {}
    # Build the entire dependency chain off to the side. A failed compile leaves
    # the previously built application and its settings intact.
    with TemporaryDirectory(prefix="studio-build-", dir=work.parent) as temporary:
        temp = Path(temporary)
        for module, target in zip(modules, targets):
            name = module["name"]
            output = temp / target.name
            if name.casefold() in built:
                raise ValueError(f"程序集输出路径冲突，{name}")
            sources = [_source(root, p, temp) for p in module["sources"]]
            refs = []
            for ref in module["refs"]:
                if ref.casefold() not in built:
                    raise ValueError(f"引用的程序集尚未编译，{ref}")
                refs.append(built[ref.casefold()])
            _compile(compiler, system, module, refs, sources, output, temp, root)
            built[name.casefold()] = output
        files = list(built.values())
        if host:
            framework = "Microsoft.WindowsDesktop.App" if desktop else "Microsoft.NETCore.App"
            config = {"runtimeOptions": {"framework": {"name": framework, "version": runtime.name}}}
            manifest = output.with_suffix(".runtimeconfig.json")
            manifest.write_text(json.dumps(config), encoding="utf-8")
            files.append(manifest)
        for path in files:
            path.replace(work / path.name)
    cache.save()
    return command
