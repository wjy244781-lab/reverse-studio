"""Build portable launch files beside recovered sources, separately from editor documents."""

from __future__ import annotations

import json
import os
from pathlib import Path
import tempfile

from . import clr, compiled, scripts

HERE = Path(__file__).resolve().parent
VERSION = 3


def _plan(root, meta):
    graph = meta.get("folderGraph")
    kind = meta["format"]
    if graph:
        if graph["scope"] == "graph":
            raise ValueError("当前只有依赖报告。可在模块关系中点「恢复源码」，选择入口及依赖。")
        entry = next(m for m in graph["modules"] if m["path"] == graph["entry"])
        kind = entry["format"]
        if any(edge["from"] == entry["path"] and edge["kind"] == "host" for edge in graph["edges"]):
            kind = ".NET 程序集"
        elif not entry.get("primary"):
            raise ValueError("所选入口未恢复出源码。请查看该模块的诊断信息。")
    if (meta.get("check") or {}).get("passed") is False and meta.get("operation") == "convert":
        raise ValueError("转换结果未通过检查，请修复诊断中的问题后重新保存。")
    if kind.startswith(".NET") or kind == "C#":
        config = clr.plan(root, meta)
    elif kind in compiled.JAVA | {"C", "C++"}:
        config = compiled.plan(root, meta)
    elif kind in {"JavaScript", "TypeScript", "Source Map", "PyInstaller"} or kind.startswith("Python"):
        config = scripts.plan(root, meta)
    elif kind in {"Windows PE", "ELF", "Mach-O"}:
        build = (entry["root"] + "/" if graph else "") + "native-project/build.cmd"
        if build in meta["files"]:
            raise ValueError(f"已生成 x64 DLL 源码工程。在 Windows 安装 Python 3.10+、MSVC C++ 工具和 Windows SDK 后，导出并执行 {build}，再由调用程序加载重建的 DLL。")
        raise ValueError("当前恢复出的是原生伪代码和汇编。需要先重建可编译的函数、类型与入口。")
    elif kind.startswith("Android"):
        raise ValueError("Android 工程需要 Android SDK、依赖和设备或模拟器。请在 Android Studio 中完成构建。")
    else:
        raise ValueError(f"{kind} 尚未识别到受支持的启动入口。")
    if not config["requires"].startswith("Python"):
        config["requires"] = "Python 3.10+ 和 " + config["requires"]
    resources = list((graph or {}).get("resources", []))
    if config["engine"] == "clr":
        # The recovered code gets its own runtime manifest from the installed runtime.
        resources = [
            p
            for p in resources
            if not p.lower().endswith((".deps.json", ".runtimeconfig.json", ".runtimeconfig.dev.json"))
        ]
    config.update(available=True, resources=resources, version=VERSION)
    config.setdefault("notes", [])
    if meta.get("skipped"):
        config["notes"].append("部分源文件未完成转换，运行前请核对相关引用。")
    return config


def describe(root, meta):
    try:
        plan = _plan(root, meta)
    except (ValueError, OSError, StopIteration, KeyError, RecursionError, SyntaxError) as exc:
        plan = {"available": False, "reason": str(exc)[:600] or "无法确定启动入口。", "version": VERSION}
    keys = ("version", "available", "engine", "entry", "requires", "notes", "reason")
    meta["launch"] = {k: plan[k] for k in keys if k in plan}
    return plan


def _guide(plan):
    if not plan["available"]:
        return "# 工程运行条件\n\n" + plan["reason"] + "\n"
    notes = "\n".join(plan["notes"])
    if plan["engine"] in {"clr", "compiled"}:
        notes += "\n再次启动会校验构建输入和编译结果，未变时复用上次构建。外部头文件和系统库可能未被跟踪。退出程序后删除 `.runtime/build.json` 即可在下次启动时强制重建。"
    return f"""# 从源码启动

入口为 `{plan["entry"]}`。需要 {plan["requires"]}。

确认源码和依赖可信后，完整解压本目录。Windows 双击 `run.cmd`，或在终端运行 `.\\run.cmd`。使用 Linux、macOS 或 Git Bash 时，运行 `sh run.sh`。参数可直接跟在脚本名后。

启动器读取 `.studio/plan.json`，在 `.runtime/app` 中准备资源和编译结果。修改源码后重新启动即可。运行产生的相对路径文件也在此目录中。仅准备环境与构建时可运行 `python -I -B -S -X utf8 .studio/launch.py prepare`。

{notes}

## 对照原程序

对可信的命令行程序，可运行 `python -I -B -X utf8 .studio/compare.py "原程序路径" 参数`。这会实际运行原程序和恢复版，分别使用原程序所在目录和 `.runtime/app` 作为工作目录。可在原程序路径前添加 `--stdin input.txt` 指定输入，添加 `--file result.txt` 比较指定输出文件。

多组输入可以保存为 UTF-8 的 `cases.json`，按实际程序调整参数。

```json
[
  {{"name":"正常输入","args":["order","5"]}},
  {{"name":"零数量","args":["order","0"]}}
]
```

运行 `python -I -B -X utf8 .studio/compare.py --cases cases.json "原程序路径"`。每组可选填 `stdin` 文本或 `stdinFile` 输入文件，以及 `files` 输出文件列表。输入路径以清单所在目录为准，输出路径以各自的工作目录为准。默认每次限时 60 秒。各组按顺序运行并保留前一组数据，建议使用原程序的测试副本。

在工作台「运行说明」中点「查看对比报告」，选择 `.runtime/comparison.json`。报告比较退出码及标准输出、标准错误和指定文件的字节内容。差异会标出首个不一致的位置，缺失或未检测到写入的文件会单独标明。对比命令退出码 0 表示一致，1 表示有差异，2 表示未完成。结果仅覆盖本次输入，界面交互需要单独验证。
"""


def artifacts(root, meta):
    plan = describe(root, meta)
    reserved = {"run.sh", "run.cmd", "run.md", ".studio", ".runtime"}
    if any(p.split("/")[0].casefold() in reserved for p in meta["files"]):
        meta["launch"] = dict(
            version=VERSION, available=False, reason="启动文件与恢复文件重名，请调整根目录文件名。"
        )
        return {}
    result = {"RUN.md": _guide(plan).encode()}
    if plan["available"]:
        result["run.sh"] = (HERE / "run.sh").read_text("utf-8").encode()
        result["run.cmd"] = (HERE / "run.cmd").read_text("utf-8").replace("\n", "\r\n").encode()
        helpers = ["launch.py", "compare.py", plan["engine"] + ".py"]
        if plan["engine"] in {"clr", "compiled"}:
            helpers.append("build_cache.py")
        if plan["engine"] == "compiled":
            helpers.append("msvc.py")
        if plan["engine"] == "scripts" and not plan["python"]:
            helpers.append("resolve.cjs")
        for name in helpers:
            result[".studio/" + name] = (HERE / name).read_bytes()
    if plan["available"] or (root / ".studio/plan.json").is_file():
        result[".studio/plan.json"] = json.dumps(plan, ensure_ascii=False, indent=2).encode()
    return result


def install(folder, meta):
    root = (folder / "output").resolve()
    for name, data in artifacts(root, meta).items():
        target = root / name
        if target.resolve() != target:
            raise ValueError("运行文件目录包含外部链接。")
        if target.is_file() and target.stat().st_size == len(data) and target.read_bytes() == data:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as stream:
            stream.write(data)
            tmp = Path(stream.name)
        try:
            if name == "run.sh":
                tmp.chmod(0o755)
            os.replace(tmp, target)
        finally:
            tmp.unlink(missing_ok=True)
