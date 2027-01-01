"""Resolve Java dependencies from class-file constant pools and JAR manifests."""

from collections import defaultdict
from pathlib import Path
import posixpath
import struct
from urllib.parse import unquote
import zipfile
import zlib

# Fixed-size constant-pool entries, excluding UTF-8, Class, NameAndType and MethodType.
WIDTHS = {3: 4, 4: 4, 5: 8, 6: 8, 8: 2, 9: 4, 10: 4, 11: 4, 15: 3, 17: 4, 18: 4, 19: 2, 20: 2}
MAX_CLASS = 4 << 20
MAX_MANIFEST = 256 << 10


def _class(data):
    if data[:4] != b"\xca\xfe\xba\xbe":
        raise ValueError("CLASS 文件头有误")
    start = 10

    def u2():
        nonlocal start
        value = struct.unpack_from(">H", data, start)[0]
        start += 2
        return value

    count = struct.unpack_from(">H", data, 8)[0]
    strings = {}
    classes = {}
    descriptors = set()
    index = 1
    while index < count:
        tag = data[start]
        start += 1
        if tag == 1:
            n = u2()
            if n <= 4096:
                strings[index] = data[start : start + n].decode("utf-8", "replace")
            start += n
        elif tag == 7:
            classes[index] = u2()
        elif tag in (12, 16):
            if tag == 12:
                start += 2
            descriptors.add(u2())
        elif tag in WIDTHS:
            start += WIDTHS[tag]
            if tag in (5, 6):
                index += 1
        else:
            raise ValueError("无法识别 CLASS 常量项")
        index += 1
    start += 2
    owner = strings[classes[u2()]]
    start += 2
    interfaces = u2()
    start += interfaces * 2
    # Fields and methods can refer to classes only in their descriptors.
    for _ in range(2):
        for _ in range(u2()):
            start += 4
            descriptors.add(u2())
            for _ in range(u2()):
                start += 2
                length = struct.unpack_from(">I", data, start)[0]
                start += 4 + length
    refs = set()
    for i in classes.values():
        value = strings.get(i, "")
        if value.startswith("["):
            descriptors.add(i)
        elif value:
            refs.add(value)
    for i in descriptors:
        for segment in strings.get(i, "").split(";")[:-1]:
            _, marker, name = segment.partition("L")
            if marker and name:
                refs.add(name)
    return owner, refs


def _manifest(data):
    main = data.decode("utf8", "replace").replace("\r\n", "\n").replace("\n ", "").split("\n\n", 1)[0]
    for line in main.splitlines():
        field, _, value = line.partition(":")
        if field.lower() == "class-path":
            for token in value.split()[:256]:
                name = unquote(token)
                if (
                    name.lower().endswith(".jar")
                    and len(name) <= 640
                    and ":" not in name
                    and not name.startswith("/")
                ):
                    yield name


def _entries(path, is_jar):
    if not is_jar:
        if path.stat().st_size > MAX_CLASS:
            raise ValueError("单个 CLASS 超出 4 MiB")
        yield False, path.read_bytes()
        return
    with zipfile.ZipFile(path) as jar:
        if len(jar.infolist()) > 100000:
            raise ValueError("JAR 文件条目超过 10 万个")
        for info in jar.infolist():
            is_manifest = info.filename.upper() == "META-INF/MANIFEST.MF"
            if not is_manifest and not info.filename.endswith(".class"):
                continue
            limit = MAX_MANIFEST if is_manifest else MAX_CLASS
            if info.file_size > limit:
                raise ValueError("CLASS 或清单文件过大")
            if info.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                raise ValueError("JAR 使用了非标准压缩算法")
            with jar.open(info) as stream:
                yield is_manifest, stream.read(limit)


def edges(inputs: Path, modules: list[dict]) -> list[dict]:
    owners = defaultdict(set)
    symbols = defaultdict(set)
    manifests = defaultdict(set)
    java = {
        m["path"]: m
        for m in modules
        if m.get("kind") == "java"
        and (m.get("format") in ("Java JAR", "Java Class") or m["path"].lower().endswith((".jar", ".class")))
    }
    paths = {p.casefold(): p for p in java}
    total = files = references = 0
    for name, module in java.items():
        try:
            if total > 128 << 20 or files > 12000 or references > 200000:
                raise ValueError("已达到目录内 Java 依赖扫描上限")
            path = (inputs / name).resolve()
            if not path.is_relative_to(inputs.resolve()):
                raise ValueError("模块路径超出输入目录")
            jar = module.get("format") == "Java JAR" or name.lower().endswith(".jar")
            for manifest, data in _entries(path, jar):
                total += len(data)
                files += 1
                if total > 128 << 20 or files > 12000 or references > 200000:
                    raise ValueError("已达到目录内 Java 依赖扫描上限")
                if manifest:
                    manifests[name].update(_manifest(data))
                    continue
                owner, refs = _class(data)
                if owner != "module-info":
                    owners[owner].add(name)
                refs = {
                    ref
                    for ref in refs
                    if len(ref) <= 512 and not ref.startswith(("java/", "javax/", "sun/", "jdk/", "com/sun/"))
                }
                symbols[name].update(refs)
                references += len(refs)
        except (
            ValueError,
            KeyError,
            IndexError,
            struct.error,
            RuntimeError,
            OSError,
            EOFError,
            zipfile.BadZipFile,
            zlib.error,
        ) as error:
            module.setdefault("warnings", []).append("Java 依赖解析不完整。" + str(error)[:170])

    result = []
    remaining = 12000
    for name, module in java.items():
        grouped = defaultdict(list)
        explicit = set()
        for reference in sorted(manifests[name]):
            rel = posixpath.normpath(posixpath.join(posixpath.dirname(name), reference))
            target = paths.get(rel.casefold())
            if target == name:
                continue
            if target:
                grouped.setdefault(((target,), ""), [])
                explicit.add(target)
            else:
                grouped.setdefault(((), reference), [])
        for ref in sorted(symbols[name]):
            choices = owners.get(ref)
            if not choices or name in choices:
                continue
            choices = choices.intersection(explicit) or choices
            grouped[(tuple(sorted(choices)), "")].append(ref.replace("/", "."))
        for (targets, missing_name), refs in grouped.items():
            if len(result) >= 8000:
                module.setdefault("warnings", []).append("Java 模块关系超过 8,000 条，已截断。")
                return result
            target = targets[0] if len(targets) == 1 else ""
            status = "missing" if missing_name else "resolved" if target else "ambiguous"
            title = missing_name or target or refs[0]
            evidence = []
            if missing_name or target in explicit:
                evidence.append("JAR 清单 Class-Path")
            if refs:
                evidence.append("Java 类常量池")
            sample = refs[: min(remaining, 600)]
            remaining -= len(sample)
            edge = {
                "from": name,
                "to": target,
                "kind": "java",
                "status": status,
                "name": title,
                "calls": [],
                "symbols": sample,
                "symbolCount": len(refs),
                "callCount": 0,
                "evidence": "、".join(evidence),
            }
            if status == "ambiguous":
                edge["candidates"] = list(targets)
            result.append(edge)
    return result
