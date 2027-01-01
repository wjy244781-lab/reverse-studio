"""Compile inferred Windows x64 DLLs and check exported names and ordinals."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from runtime import msvc
from runtime.msvc import check

CANDIDATE = Path(__file__).with_name("native_candidate.py")
CMAKE = """cmake_minimum_required(VERSION 3.16)
project(RecoveredDLL LANGUAGES C)
if(NOT MSVC OR NOT CMAKE_SIZEOF_VOID_P EQUAL 8)
  message(FATAL_ERROR "Use an x64 Visual Studio C compiler.")
endif()
add_library(recovered SHARED recovered.c exports.def)
target_compile_options(recovered PRIVATE /std:c17 /utf-8 /W3 /WX /Od /GS-)
target_link_options(recovered PRIVATE /NOENTRY /NODEFAULTLIB /INCREMENTAL:NO)
set_target_properties(recovered PROPERTIES RUNTIME_OUTPUT_DIRECTORY_RELEASE "${CMAKE_CURRENT_SOURCE_DIR}/bin")
"""
CMD = """@echo off
setlocal
python -I -B -X utf8 "%~dp0build.py"
exit /b %errorlevel%
"""


def generate(src, out):
    with tempfile.TemporaryDirectory(dir=out.parent, prefix=".native-c-") as temp:
        project = Path(temp) / "native-project"
        project.mkdir()
        run = subprocess.run(
            [sys.executable, "-IB", "-X", "utf8", CANDIDATE, src, out, project],
            cwd=project,
            capture_output=True,
            timeout=80,
        )
        if run.returncode:
            return dict(status="failed", reason="候选源码生成进程退出。")
        report = json.loads(run.stdout)
        if "reason" in report:
            return dict(status="unsupported", **report)
        test = check(project)
        report["check"] = test
        if test["passed"] is False:
            report.update(status="failed", reason=test["messages"][0])
            return report
        report.update(
            status="compiled" if test["passed"] else "unverified",
            reason="已编译，函数签名及行为需用实际调用验证。"
            if test["passed"]
            else test["messages"][0],
        )
        (project / "CMakeLists.txt").write_text(CMAKE, encoding="utf8")
        (project / "build.cmd").write_text(CMD, encoding="ascii")
        shutil.copyfile(msvc.__file__, project / "build.py")
        (project / "BUILD.md").write_text(
            "# 从恢复源码构建 DLL\n\n在 Windows x64 安装 Python 3.10+、Visual Studio C++ 工具与 Windows SDK，运行 build.cmd。"
            "生成文件位于 bin/recovered.dll。recovered.h 给出推断的函数声明与字段布局，exports.def 保留原导出序号。"
            "请用已知调用方的签名、输入、输出参数和状态核对行为。\n",
            encoding="utf8",
        )
        shutil.move(str(project), str(out / "native-project"))
        return report


def attach(src, out, result):
    if (
        result["details"].get("格式") != "PE"
        or result["details"].get("架构") != "X86_64"
    ):
        return
    try:
        report = generate(src, out)
    except (OSError, ValueError, subprocess.TimeoutExpired, KeyError, TypeError) as exc:
        report = dict(status="failed", reason=str(exc)[:700])
    report.setdefault("exports", [])
    report.setdefault("layouts", [])
    report["behaviorVerified"] = False
    (out / "analysis/native-project.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False), encoding="utf8"
    )
    if report["status"] in {"compiled", "unverified"}:
        result["details"]["原生 DLL 工程"] = "native-project/build.cmd"
        result["details"]["DLL 构建验证"] = report["reason"]
    elif src.suffix.lower() == ".dll":
        result["warnings"].append("原生 DLL 工程未生成。" + report["reason"][:300])
