"""Offline Java and C/C++ compilation for standalone exports."""

from __future__ import annotations

import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zipfile

if __package__:
    from .build_cache import BuildCache
else:
    from runpy import run_path

    BuildCache = run_path(str(Path(__file__).with_name("build_cache.py")))["BuildCache"]

JAVA = {"Java", "Java JAR", "Java Class"}
NATIVE = {".c", ".cpp", ".cc", ".cxx"}
NOISE = re.compile(r'''//[^\n]*|/\*.*?\*/|""".*?"""|"(?:\\.|[^"\\])*"|''' r"'(?:\\.|[^'\\])*'", re.S)
JAVA_CLASS = re.compile(r"(?:[^\W\d]|\$)[\w$]*(?:\.(?:[^\W\d]|\$)[\w$]*)*")
JAVA_MAIN = re.compile(
    r"\b(?:public\s+static|static\s+public)(?:\s+(?:final|synchronized|strictfp))*\s+void\s+main\s*"
    r"\(\s*(?:final\s+)?(?:java\.lang\.)?String\s*"
    r"(?:(?:\[\s*\]|\.\.\.)\s*[\w$]+|[\w$]+\s*\[\s*\])\s*\)"
)
NATIVE_MAIN = re.compile(r"\b(?:int|signed|auto)\s+main\s*\([^;{}]*\)\s*(?:noexcept\s*)?(?:->\s*int\s*)?\{")


def _inside(root, name):
    if not isinstance(name, str) or not name or re.search(r'[\x00-\x1f"\\:*?]', name):
        raise ValueError("源码路径无效")
    if Path(name).is_absolute() or ".." in Path(name).parts:
        raise ValueError("源码路径超出导出目录")
    path = (root / name).resolve()
    if not path.is_relative_to(root.resolve()):
        raise ValueError("源码路径超出导出目录")
    return path


def _read(path):
    if path.stat().st_size > 8 << 20:
        raise ValueError(f"请拆分超过 8 MiB 的源文件 {path.name}")
    return NOISE.sub(" ", path.read_text(encoding="utf-8-sig", errors="replace"))


def _java_main(path):
    text = _read(path)
    main = JAVA_MAIN.search(text)
    if not main:
        return None
    package = re.search(r"\bpackage\s+([\w.$]+)\s*;", text)
    depth = 0
    owner = None
    for item in re.finditer(r"\b(?:class|enum|interface|record)\s+([\w$]+)|[{}]", text[: main.start()]):
        if item.group(1) and depth == 0:
            owner = item.group(1)
        elif item.group() == "{":
            depth += 1
        elif item.group() == "}":
            depth -= 1
    if depth != 1 or not owner:
        return None
    return (package.group(1) + "." if package else "") + owner


def _java_plan(root, meta, graph, entry):
    files = meta["files"]
    mapping = meta.get("inputMap", {})
    if graph:
        owners = {
            m["path"]
            for m in graph["modules"]
            if m["format"] in JAVA and m.get("root") and m.get("distance") is not None
        }
        for edge in graph.get("edges", []):
            if edge["kind"] == "java" and edge["from"] in owners and edge.get("to") not in owners:
                raise ValueError(f"请补齐或确认 Java 引用 {edge['name']} 后重新导入。")
        files = [f for f in files if mapping.get(f) in owners]
    sources = [f for f in files if f.endswith(".java") and Path(f).name != "module-info.java"]
    candidates = {}
    resources = set()
    main_class = None
    for name in files:
        match = re.match(r"^(.*?src/main/resources)/(.+)$", name)
        if not match:
            continue
        resources.add(match[1])
        if match[2].upper() != "META-INF/MANIFEST.MF" or (graph and mapping.get(name) != entry):
            continue
        with _inside(root, name).open("rb") as stream:
            manifest = stream.read(65536).decode("utf-8", "replace")
        header = re.search(r"(?im)^main-class:\s*([\w.$]+)\s*$", re.sub(r"\r?\n ", "", manifest))
        if header:
            main_class = header.group(1)
    for name in sources:
        if graph and mapping.get(name) != entry:
            continue
        owner = _java_main(_inside(root, name))
        if owner and (not main_class or main_class == owner):
            candidates[name] = owner
    if not candidates:
        raise ValueError("入口模块中未识别到 Java 的 public static void main(String[] args)。")
    if len(candidates) > 1:
        raise ValueError("检测到多个 Java 入口，请选择含唯一 main 的模块。")
    name, owner = next(iter(candidates.items()))
    return dict(
        engine="compiled",
        language="Java",
        entry=name,
        requires="JDK 17 或更高版本",
        sources=sources,
        resourceRoots=sorted(resources),
        mainClass=owner,
    )


def plan(root: Path, meta: dict) -> dict:
    graph = meta.get("folderGraph")
    kind = meta["format"]
    entry = meta["primary"]
    if graph:
        entry = graph["entry"]
        module = next(m for m in graph["modules"] if m["path"] == entry)
        kind = module["format"]
        if not module.get("root"):
            raise ValueError("入口模块缺少可用源码。")
    if kind in JAVA:
        return _java_plan(root, meta, graph, entry)
    if kind not in ("C", "C++"):
        raise ValueError("需要带 main 入口的源代码，原生伪代码和 Android 工程需另行构建。")
    sources = [f for f in meta["files"] if Path(f).suffix.lower() in NATIVE]
    mains = [n for n in sources if NATIVE_MAIN.search(_read(_inside(root, n)))]
    if len(mains) != 1:
        raise ValueError("C/C++ 工程需包含唯一的 main 函数定义。")
    return dict(
        engine="compiled",
        language=kind,
        entry=mains[0],
        requires="GCC、Clang 或 Visual Studio C++ 工具",
        sources=sources,
    )


def _tool(name):
    binary = name + (".exe" if os.name == "nt" else "")
    for directory in os.get_exec_path():
        path = Path(directory) / binary
        if path.is_absolute() and path.is_file() and os.access(path, os.X_OK):
            return path


def _jdk(root):
    if os.getenv("JAVA_HOME"):
        yield Path(os.environ["JAVA_HOME"]) / "bin"
    if compiler := _tool("javac"):
        yield compiler.resolve().parent
    if os.name == "nt":
        programs = Path(os.environ.get("ProgramFiles", r"C:\Program Files"))
        for base in (programs / "Java", programs / "Eclipse Adoptium", programs / "Microsoft"):
            yield from base.glob("jdk*/bin")
        drives = {root.anchor, Path(sys.executable).anchor}
        for base in [
            programs / "Android",
            programs / "JetBrains",
            *(Path(d) / "application" for d in drives),
        ]:
            yield from base.glob("*/jbr/bin")


def _compile(command, directory, env=None):
    with tempfile.TemporaryFile() as log:
        result = subprocess.run(
            command,
            cwd=directory,
            env=env,
            stdin=subprocess.DEVNULL,
            stdout=log,
            stderr=subprocess.STDOUT,
            timeout=180,
        )
        if result.returncode:
            log.seek(0)
            raw = log.read(6000)
            try:
                detail = raw.decode("utf-8").strip()
            except UnicodeDecodeError:
                detail = raw.decode("mbcs" if os.name == "nt" else "utf-8", "replace").strip()
            raise ValueError(f"编译失败，退出码 {result.returncode}。\n{detail}")


def _local_inputs(root, directory):
    """Include local resources and headers added since the original export."""
    if not directory.is_dir():
        raise ValueError(f"缺少目录 {directory.name}")
    for parent, directories, names in os.walk(directory):
        base = Path(parent)
        directories[:] = sorted(
            folder
            for folder in directories
            if folder not in (".runtime", ".studio") and (base / folder).resolve() == base / folder
        )
        for name in sorted(names):
            path = base / name
            if path.is_file() and path.resolve() == path and path.is_relative_to(root):
                yield path


def _java(root, plan, sources, directory, work):
    suffix = ".exe" if os.name == "nt" else ""
    for binary in _jdk(root):
        compiler = binary / ("javac" + suffix)
        java = binary / ("java" + suffix)
        if binary.is_absolute() and compiler.is_file() and java.is_file():
            break
    else:
        raise ValueError("找不到 javac 和 java，请设置 JAVA_HOME 指向 JDK。")
    main = plan["mainClass"]
    if not JAVA_CLASS.fullmatch(main):
        raise ValueError("Java 入口类名无效。")
    target = work / "recovered.jar"
    classpath = [target, *(_inside(root, name) for name in plan["resourceRoots"])]
    if any(os.pathsep in str(path) for path in classpath):
        raise ValueError("Java 类路径包含路径分隔符，请移动到其他目录。")
    if any(re.search(r'[\x00-\x1f"\\]', path.as_posix()) for path in sources):
        raise ValueError("源码路径中含 javac 参数文件不支持的字符。")
    command = [str(java), "-cp", os.pathsep.join(map(str, classpath)), main]
    tools = [compiler, java]
    for file in ("release", "lib/modules"):
        path = binary.parent / file
        if path.is_file():
            tools.append(path)
    resources = [file for folder in classpath[1:] for file in _local_inputs(root, folder)]
    cache = BuildCache(work, plan, __file__, [*sources, *resources], [target], tools)
    if cache.matches():
        return command
    (directory / "sources.txt").write_text("\n".join(f'"{p.as_posix()}"' for p in sources), encoding="utf-8")
    _compile(
        [
            compiler,
            "-J-Dfile.encoding=UTF-8",
            "-J-Dstderr.encoding=UTF-8",
            "-encoding",
            "UTF-8",
            "-proc:none",
            "-classpath",
            ".",
            "-d",
            ".",
            "@sources.txt",
        ],
        directory,
    )
    if not (directory / (main.replace(".", "/") + ".class")).is_file():
        raise ValueError("未生成所选 Java 入口类，请检查包名和类名。")
    # Publish one complete class set so an old .class cannot shadow a newly renamed class.
    artifact = directory / "app.jar"
    with zipfile.ZipFile(artifact, "w") as archive:
        for file in directory.rglob("*.class"):
            archive.write(file, file.relative_to(directory).as_posix())
    artifact.replace(target)
    cache.save()
    return command


def _msvc():
    """Resolve tools and system libraries directly, without starting a command shell."""
    roots = [Path(os.environ[key]) for key in ("ProgramFiles", "ProgramFiles(x86)") if key in os.environ]
    for base in roots:
        for studio in sorted((base / "Microsoft Visual Studio").glob("*/*/VC/Tools/MSVC/*"), reverse=True):
            binary = studio / "bin/Hostx64/x64"
            if not (binary / "cl.exe").is_file():
                continue
            for kits in roots:
                sdk = kits / "Windows Kits/10"
                for version in sorted((sdk / "Include").glob("10.*"), reverse=True):
                    lib = sdk / "Lib" / version.name
                    includes = [studio / "include", version / "ucrt", version / "shared", version / "um"]
                    libraries = [studio / "lib/x64", lib / "ucrt/x64", lib / "um/x64"]
                    if all(p.is_dir() for p in includes + libraries):
                        env = dict(os.environ)
                        env["PATH"] = str(binary) + os.pathsep + env.get("PATH", "")
                        env["INCLUDE"] = os.pathsep.join(map(str, includes))
                        env["LIB"] = os.pathsep.join(map(str, libraries))
                        return binary / "cl.exe", env


def _native(root, plan, sources, directory, work):
    cpp = plan["language"] == "C++"
    exe = directory / ("app.exe" if os.name == "nt" else "app")
    target = work / ("recovered" + exe.suffix)
    env = None
    names = ("c++", "g++", "clang++") if cpp else ("cc", "gcc", "clang")
    compiler = next((tool for n in names if (tool := _tool(n))), None)
    if compiler:
        tools = [compiler]
        command = [compiler, "-std=c++17" if cpp else "-std=c17", *sources, "-o", exe, "-lm"]
    elif os.name == "nt" and (msvc := _msvc()):
        compiler, env = msvc
        flags = ["/EHsc", "/std:c++17"] if cpp else ["/std:c17"]
        tools = [
            compiler,
            compiler.with_name("link.exe"),
            compiler.with_name("c1xx.dll" if cpp else "c1.dll"),
        ]
        command = [compiler, "/nologo", "/utf-8", *flags, "/Fe:app.exe", *sources]
    else:
        raise ValueError("请安装 GCC、Clang 或包含 Windows SDK 的 Visual Studio C++ 工具。")
    headers = [
        file
        for file in _local_inputs(root, root)
        if file.suffix.lower() in {".h", ".hh", ".hpp", ".hxx", ".inc", ".ipp", ".inl", ".tpp"}
    ]
    cache = BuildCache(work, plan, __file__, [*sources, *headers], [target], tools, env)
    if cache.matches():
        return [str(target)]
    _compile(command, directory, env)
    exe.replace(target)
    cache.save()
    return [str(target)]


def build(root: Path, plan: dict, work: Path) -> list[str]:
    language = plan["language"]
    if language not in ("Java", "C", "C++"):
        raise ValueError("未知编译目标。")
    allowed = {".java"} if language == "Java" else NATIVE
    sources = [_inside(root, name) for name in plan["sources"]]
    if not sources or any(p.suffix.lower() not in allowed or not p.is_file() for p in sources):
        raise ValueError("编译清单包含无效或缺失的源文件。")
    work = work.resolve()
    with tempfile.TemporaryDirectory(prefix=".build-", dir=work) as tmp:
        if language == "Java":
            return _java(root.resolve(), plan, sources, Path(tmp), work)
        return _native(root.resolve(), plan, sources, Path(tmp), work)
