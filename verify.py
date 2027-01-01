"""Check recovered sources with fixed compiler commands in a temporary directory."""

from __future__ import annotations

import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from engines import java, scripts


PYTHON_CHECK = """
import json
from pathlib import Path
import sys

errors = []
for name in json.load(sys.stdin):
    try:
        compile(Path(name).read_bytes(), name, "exec", dont_inherit=True)
    except SyntaxError as error:
        errors.append(f"{name}:{error.lineno}:{error.offset}  {error.msg}")
    except (OSError, ValueError, OverflowError, RecursionError) as error:
        errors.append(f"{name}  {error}")
print(json.dumps(errors))
"""


def _language(kind: str):
    if kind in {"Python", "PyInstaller"} or kind.startswith("Python "):
        return "py", {".py"}
    if kind in {"JavaScript", "TypeScript", "Source Map"}:
        return "js", scripts.EXTENSIONS
    if kind in {"Java", "Java JAR", "Java Class", "Android DEX", "Android APK"}:
        return "java", {".java"}
    if kind.startswith(".NET") or kind == "C#":
        return "cs", {".cs"}
    if kind in ("C", "C++"):
        return "cpp", {".c", ".cpp", ".cc", ".cxx", ".h", ".hpp"}
    if kind == "WebAssembly":
        return "wat", {".wat"}
    return None, set()


def _csc():
    # ILSpy emits modern syntax such as file-scoped namespaces.
    for location in ("ProgramFiles", "ProgramFiles(x86)"):
        if location not in os.environ:
            continue
        studio = Path(os.environ[location]) / "Microsoft Visual Studio"
        builds = studio.glob("*/*/MSBuild/Current/Bin/Roslyn/csc.exe")
        if compiler := next(builds, None):
            return compiler
    framework = Path(os.getenv("WINDIR", r"C:\Windows")) / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"
    if framework.is_file():
        return framework
    raise FileNotFoundError("缺少 Visual Studio 或 .NET Framework 的 C# 编译器。")


def _compiler(language: str, paths: list[Path], work: Path) -> list:
    if language == "py":
        return [sys.executable, "-I", "-X", "utf8", "-c", PYTHON_CHECK]
    if language == "js":
        if not scripts.status()[-1]["ready"]:
            raise FileNotFoundError("需要安装 Node.js 并在项目目录运行 npm ci。")
        return [shutil.which("node"), scripts.TOOL, "check"]
    if language == "wat":
        from engines.native import WABT

        tool = WABT / "wat2wasm"
        if not tool.is_file() or not shutil.which("node"):
            raise FileNotFoundError("需要安装 Node.js 和 WABT。")
        return [shutil.which("node"), tool, "--enable-all", paths[0], "-o", "check.wasm"]

    # Compiler response files avoid the Windows command length limit.
    if any(any(char in str(path) for char in '"\r\n') for path in paths):
        raise ValueError("源码路径包含无效字符。")
    if language == "java":
        runtime = java.java_runtime()
        javac = Path(runtime).with_name("javac.exe" if os.name == "nt" else "javac") if runtime else None
        if not javac or not javac.is_file():
            raise FileNotFoundError("需要包含 javac 的 JDK，请配置 JAVA_HOME。")
        lines = [f'"{path.as_posix()}"' for path in paths]
        (work / "sources.txt").write_text("\n".join(lines), encoding="utf-8")
        return [
            javac,
            "-J-Xmx768m",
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
        ]
    lines = [f'"{path}"' for path in paths]
    (work / "sources.rsp").write_text("\n".join(lines), encoding="utf-8-sig")
    return [
        _csc(),
        "/nologo",
        "/utf8output",
        "/codepage:65001",
        "/target:library",
        "/out:check.dll",
        "/unsafe+",
        "@sources.rsp",
    ]


def check(folder: Path, meta: dict) -> dict:
    from recovery import output_file

    if meta.get("operation") == "folder":
        from joint import check as joint_check

        return joint_check(folder, meta)
    if meta["format"] == "Windows PE":
        for name in meta["files"]:
            if Path(name).parts[-2:] == ("native-project", "recovered.c"):
                from engines.native_project import check as check_native

                return check_native(output_file(folder, meta, name).parent)
    language, extensions = _language(meta["format"])
    syntax = language in {"py", "js", "cpp"}
    label = "语法检查" if syntax else "编译检查"
    if language == "wat":
        label = "WAT 编译检查"
    if language == "cs":
        label = "C# 编译检查"
    if language == "cpp":
        label = "结构检查"

    def skip(message):
        return dict(label=label, passed=None, count=0, messages=[message])

    if not language and meta.get("operation") == "convert":
        return skip(f"当前没有可用的 {meta['format']} 检查工具，请在目标环境中验证。")
    names = [name for name in meta["files"] if Path(name).suffix.lower() in extensions]
    if not names:
        return skip("当前恢复结果没有可自动检查的源码。")
    if len(names) > 256:
        return skip("工程超过 256 个源码文件，请导出后在开发环境中检查。")
    if language == "wat" and len(names) != 1:
        return skip("仅支持检查单个 WAT 模块。")
    try:
        paths = [output_file(folder, meta, name) for name in names]
        if sum(path.stat().st_size for path in paths) > 24 << 20:
            return skip("源码超过 24 MiB，请导出后在开发环境中检查。")
        if language == "cpp":
            from conversion import invoke, SCRIPT

            messages = []
            for path in paths:
                errors = invoke(["node", SCRIPT], {"action": "check", "code": path.read_text("utf-8")})
                messages.extend(f"{path.name} · {error}" for error in errors)
            return dict(label=label, passed=not messages, count=len(paths), messages=messages[:12])
        with TemporaryDirectory(prefix="verify-") as temp:
            work = Path(temp)
            command = _compiler(language, paths, work)
            stdin = json.dumps(list(map(str, paths))).encode() if syntax else b""
            with (work / "check.log").open("w+b") as log, (work / "warnings.log").open("w+b") as diagnostics:
                result = subprocess.run(
                    command, input=stdin, cwd=work, timeout=45, stdout=log,
                    stderr=diagnostics if syntax else subprocess.STDOUT,
                )
                log.seek(0)
                output = log.read(1 << 20).decode("utf-8", errors="replace")
                diagnostics.seek(0)
                warning_text = diagnostics.read(1 << 20).decode("utf-8", errors="replace")
        if syntax and result.returncode == 0:
            errors = json.loads(output)
        elif result.returncode:
            errors = (output + warning_text).splitlines() or [f"检查工具退出，状态码 {result.returncode}。"]
        else:
            errors = []
    except subprocess.TimeoutExpired:
        return skip("检查超过 45 秒，已停止。")
    except (OSError, ValueError) as exc:
        return skip(f"无法完成检查。{exc}")

    root = (folder / "output").resolve()
    prefix = re.compile(re.escape(str(root) + os.sep) + "|" + re.escape(root.as_posix() + "/"), re.I)
    messages = [re.sub(r"\x1b\[[0-9;]*m", "", prefix.sub("", error))[:500] for error in errors[:12]]
    if errors and language == "java":
        messages.insert(0, "本次使用 JDK 基础库编译。缺失 Android SDK 或第三方依赖可能导致失败。")
    if errors and language == "cs":
        messages.insert(0, "本次使用 .NET Framework 基础库编译。较新的 C# 语法或缺少依赖可能导致失败。")
    if not errors and warning_text.strip():
        messages.extend(re.sub(prefix, "", line)[:500] for line in warning_text.splitlines()[:12])
    return dict(label=label, passed=not errors, count=len(paths), messages=messages)
