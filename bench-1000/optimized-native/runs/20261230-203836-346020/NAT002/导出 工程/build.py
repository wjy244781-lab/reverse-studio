"""Discover a local x64 MSVC toolchain and build standalone recovered DLLs."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile


def _msvc():
    """Resolve tools and system libraries directly, without starting a command shell."""
    roots = [
        Path(os.environ[key])
        for key in ("ProgramFiles", "ProgramFiles(x86)")
        if key in os.environ
    ]
    for base in roots:
        for studio in sorted(
            (base / "Microsoft Visual Studio").glob("*/*/VC/Tools/MSVC/*"), reverse=True
        ):
            binary = studio / "bin/Hostx64/x64"
            if not (binary / "cl.exe").is_file():
                continue
            for kits in roots:
                sdk = kits / "Windows Kits/10"
                for version in sorted((sdk / "Include").glob("10.*"), reverse=True):
                    lib = sdk / "Lib" / version.name
                    includes = [
                        studio / "include",
                        version / "ucrt",
                        version / "shared",
                        version / "um",
                    ]
                    libraries = [studio / "lib/x64", lib / "ucrt/x64", lib / "um/x64"]
                    if all(p.is_dir() for p in includes + libraries):
                        env = dict(os.environ)
                        env["PATH"] = str(binary) + os.pathsep + env.get("PATH", "")
                        env["INCLUDE"] = os.pathsep.join(map(str, includes))
                        env["LIB"] = os.pathsep.join(map(str, libraries))
                        return binary / "cl.exe", env


DIRECTIVES = {
    '#include "recovered.h"',
    "#include <stdint.h>",
    "#include <stddef.h>",
    "#ifndef RECOVERED_LIBRARY_H",
    "#define RECOVERED_LIBRARY_H",
    "#ifdef __cplusplus",
    "#define RECOVERED_ASSERT static_assert",
    "#define RECOVERED_ASSERT _Static_assert",
    "#undef RECOVERED_ASSERT",
    "#else",
    "#endif",
}


def project_text(project, name):
    path = project / name
    if path.resolve() != path.absolute() or not path.is_file():
        raise ValueError(f"构建文件缺失或指向外部路径。{name}")
    return path.read_text(encoding="utf-8-sig")


def inputs(project, work):
    for name in ("recovered.c", "recovered.h"):
        source = project_text(project, name)
        text = re.sub(r"/\*[\s\S]*?\*/|//[^\n]*", " ", source)
        if re.search(r"\\[\r\n]|%:|\?\?|__pragma|_Pragma|\x00", text):
            raise ValueError(f"{name} 使用了不支持的预处理语法。")
        if any(
            line.strip() not in DIRECTIVES for line in text.splitlines() if "#" in line
        ):
            raise ValueError(f"{name} 含有固定构建之外的预处理指令。")
        (work / name).write_text(source, encoding="utf8")
    definitions = project_text(project, "exports.def")
    lines = definitions.strip().splitlines()
    if not lines or lines[0].strip() != "EXPORTS":
        raise ValueError("缺少导出清单。")
    expected = {}
    for line in lines[1:]:
        match = re.fullmatch(r"\s*([A-Za-z][A-Za-z0-9_]{0,180})\s+@(\d{1,5})\s*", line)
        if not match:
            raise ValueError("导出清单中包含无效条目。")
        name, ordinal = match[1], int(match[2])
        if not 0 < ordinal <= 65535 or name in expected:
            raise ValueError("导出名或序号无效。")
        expected[name] = ordinal
    if not expected or len(set(expected.values())) != len(expected):
        raise ValueError("导出清单为空或序号重复。")
    (work / "exports.def").write_text(definitions, encoding="ascii")
    return expected


def tool(command, work, env):
    proc = subprocess.run(
        command,
        cwd=work,
        env=env,
        capture_output=True,
        timeout=75,
        stdin=subprocess.DEVNULL,
    )
    message = (proc.stdout + proc.stderr).decode("utf8", errors="replace")
    if proc.returncode:
        lines = [line.strip() for line in message.splitlines() if line.strip()]
        raise ValueError(" ".join(lines[-12:])[:1000] or f"工具退出 {proc.returncode}")
    return message


def check(project_dir, publish=False):
    """Build from the three editor documents, without running project-supplied scripts."""
    result = dict(label="原生 DLL 编译与导出表检查", count=0, passed=None, messages=[])
    tools = _msvc()
    if not tools:
        result["messages"].append(
            "需要包含 Windows SDK 的 x64 Visual Studio C++ 编译器。"
        )
        return result
    compiler, env = tools
    env = {
        k: v
        for k, v in env.items()
        if k.upper() not in {"CL", "_CL_", "LINK", "_LINK_"}
    }
    env["VSLANG"] = "1033"
    try:
        with tempfile.TemporaryDirectory(prefix="native-verify-") as tmp:
            work = Path(tmp)
            expected = inputs(Path(project_dir), work)
            result["count"] = len(expected)
            flags = [
                "/nologo",
                "/TC",
                "/std:c17",
                "/utf-8",
                "/W3",
                "/WX",
                "/Od",
                "/GS-",
                "/LD",
                "recovered.c",
                "/link",
                "/INCREMENTAL:NO",
                "/NOENTRY",
                "/NODEFAULTLIB",
                "/DEF:exports.def",
                "/OUT:recovered.dll",
            ]
            tool([compiler, *flags], work, env)
            listing = tool(
                [
                    compiler.with_name("dumpbin.exe"),
                    "/nologo",
                    "/exports",
                    "recovered.dll",
                ],
                work,
                env,
            )
            actual = {
                name: int(ordinal)
                for ordinal, name in re.findall(
                    r"^\s*(\d+)\s+[0-9a-fA-F]+\s+[0-9a-fA-F]{8,16}\s+([A-Za-z][A-Za-z0-9_]*)\s*$",
                    listing,
                    re.M,
                )
            }
            if actual != expected:
                raise ValueError("重新编译的 DLL 导出表与声明的名称、序号不符。")
            if publish:
                destination = project_dir / "bin"
                destination.mkdir(exist_ok=True)
                if destination.resolve() != destination:
                    raise ValueError("构建输出目录指向外部位置。")
                with tempfile.NamedTemporaryFile(
                    dir=destination, delete=False
                ) as handle:
                    temp = Path(handle.name)
                try:
                    shutil.copyfile(work / "recovered.dll", temp)
                    temp.replace(destination / "recovered.dll")
                finally:
                    temp.unlink(missing_ok=True)
            result.update(
                passed=True,
                messages=[f"MSVC 重新编译成功，{len(expected)} 个导出名与序号一致。"],
            )
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        result.update(passed=False, messages=[str(error)[:1200]])
    return result


if __name__ == "__main__":
    result = check(Path(__file__).resolve().parent, publish=True)
    print(*result["messages"], sep="\n")
    if result["passed"]:
        print("bin/recovered.dll")
    sys.exit(0 if result["passed"] else 1)
