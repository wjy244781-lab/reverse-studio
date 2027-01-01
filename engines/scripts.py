import base64
import json
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import unquote, unquote_to_bytes

TOOL = Path(__file__).with_name("script.mjs")
EXTENSIONS = {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".mts", ".cts"}


def status():
    ready = bool(shutil.which("node") and (TOOL.parents[1] / "node_modules/prettier").exists())
    return [
        dict(name="Source Map", ready=True, info="内嵌或独立的 .map 文件 · sourcesContent"),
        dict(name="Babel + Prettier", ready=ready, info="JavaScript、TypeScript · 语法树还原与格式化"),
    ]


def clean_name(name):
    name = re.sub(r"^[a-zA-Z0-9+.-]+://", "", unquote(name)).split("?")[0]
    parts = []
    for raw in name.replace("\\", "/").split("/"):
        if raw in ("", ".", ".."):
            continue
        part = re.sub(r'[\x00-\x1f<>:"|?*]', "_", raw).strip(" .")[:100].rstrip(". ")
        if re.match(r"(?i)^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", part):
            part = "_" + part
        if part:
            parts.append(part)
    if "src" in parts:
        parts = parts[parts.index("src") + 1 :]
    return Path(*parts[-12:]) if parts else Path("unknown.js")


def restore_map(data, out):
    if data.get("version") != 3:
        raise ValueError("需要版本 3 的 Source Map")
    mappings = [section["map"] for section in data["sections"]] if "sections" in data else [data]
    count = missing = total = 0
    for mapping in mappings:
        sources = mapping.get("sources") or []
        contents = mapping.get("sourcesContent") or []
        for i, name in enumerate(sources):
            if i >= len(contents) or not isinstance(contents[i], str):
                missing += 1
                continue
            raw = contents[i].encode("utf-8")
            total += len(raw)
            if count >= 19990 or total > 480 << 20:
                raise ValueError("Source Map 超出文件数量或大小限制")
            target = out / "src" / clean_name(str(name))
            if target.exists():
                target = target.with_name(f"{count}-{target.name}")
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as file:
                file.write(raw)
            count += 1
    if not count:
        raise ValueError("映射中缺少 sourcesContent 源码内容")
    return dict(
        engine="Source Map",
        level="partial" if missing else "source",
        details={"映射版本": "v3", "内嵌源码": f"{count} 个文件"},
        warnings=[f"有 {missing} 个源文件缺少内容"] if missing else [],
    )


def recover(src, out):
    if src.suffix.lower() == ".map":
        return restore_map(json.loads(src.read_text("utf-8-sig")), out)

    notes = []
    sibling = src.with_name(src.name + ".map")
    match = re.search(rb"sourceMappingURL=(data:[^\s*]+)", src.read_bytes())
    if sibling.exists() or match:
        try:
            if sibling.exists():
                raw = sibling.read_bytes()
            else:
                meta, data = match[1].split(b",", 1)
                raw = base64.b64decode(data) if b";base64" in meta else unquote_to_bytes(data)
            return restore_map(json.loads(raw), out)
        except (ValueError, AttributeError, TypeError, KeyError) as error:
            shutil.rmtree(out / "src", ignore_errors=True)
            notes.append(f"映射读取失败，已改用语法树恢复。{error}")

    if not shutil.which("node"):
        raise ValueError("请安装 Node.js 并运行 npm ci")
    target = out / "src" / re.sub(r"\.min(?=\.[^.]+$)", "", src.name)
    target.parent.mkdir(exist_ok=True)
    result = subprocess.run(
        ["node", TOOL, "recover", src, target],
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=90,
    )
    if result.returncode:
        raise ValueError("脚本解析失败。 " + result.stderr[:450])
    return dict(
        engine="Babel + Prettier",
        level="partial",
        warnings=notes,
        details={"静态化简": f"{result.stdout.strip()} 处", "恢复方式": "语法树重建"},
    )
