"""Recover Java bytecode and Android packages using the standalone JADX CLI."""

import os
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET
import zipfile


VERSION = "1.5.7"
ROOT = Path(__file__).resolve().parents[1]
JAR = ROOT / ".tools" / "java" / "lib" / f"jadx-{VERSION}-all.jar"
MAX_BYTES = 512 * 1024**2
MAX_FILES = 20_000
ANDROID = "{http://schemas.android.com/apk/res/android}"


def java_runtime() -> str | None:
    binary = "java.exe" if os.name == "nt" else "java"
    home = os.getenv("JAVA_HOME")
    if home and (Path(home) / "bin" / binary).is_file():
        return str(Path(home) / "bin" / binary)
    if java := shutil.which(binary):
        return java
    if os.name == "nt":
        programs = Path(os.getenv("ProgramFiles", r"C:\Program Files"))
        for base in (programs / "Android", Path(ROOT.anchor) / "application", programs / "JetBrains"):
            for bundled in base.glob("*/jbr/bin/java.exe"):
                if bundled.is_file():
                    return str(bundled)
    return None


def status() -> list[dict]:
    java = java_runtime()
    needs = []
    if not JAR.is_file():
        needs.append("执行 python setup-java.py")
    if not java:
        needs.append("设置 JAVA_HOME 指向 JDK 17 或 21")
    return [
        {
            "name": "JADX",
            "ready": not needs,
            "info": "，".join(needs) or f"{VERSION} · CLASS / JAR / APK / DEX",
        }
    ]


def _inspect(src: Path) -> tuple[str, dict[str, str]]:
    with src.open("rb") as stream:
        head = stream.read(112)
    if head.startswith(b"\xca\xfe\xba\xbe") and len(head) >= 10:
        version = int.from_bytes(head[6:8], "big")
        return "class", {"Class 版本": str(version)}
    if head.startswith(b"dex\n") and len(head) == 112:
        return "dex", {"DEX 版本": head[4:7].decode("ascii", "replace")}
    try:
        with zipfile.ZipFile(src) as archive:
            entries = archive.infolist()
            if len(entries) > 100_000 or sum(e.file_size for e in entries) > MAX_BYTES:
                raise ValueError("压缩包展开后超过 512 MiB 或 10 万个条目。")
            for item in entries:
                parts = item.orig_filename.replace("\\", "/").rstrip("/").split("/")
                if any(
                    p in ("", ".", "..")
                    or ":" in p
                    or p.endswith((".", " "))
                    or re.search(r"[\x00-\x1f]", p)
                    or re.match(r"(?i)^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", p)
                    for p in parts
                ):
                    raise ValueError("压缩包包含不安全的路径。")
                if item.flag_bits & 1:
                    raise ValueError("压缩包中有加密的文件。")
            names = archive.namelist()
            dex_count = sum(bool(re.fullmatch(r"classes\d*\.dex", n)) for n in names)
            if "AndroidManifest.xml" in names or dex_count:
                return "apk", {"DEX 文件": str(dex_count)}
            return "jar", {"Class 文件": str(sum(n.endswith(".class") for n in names))}
    except zipfile.BadZipFile as exc:
        raise ValueError("无法读取 Java 或 Android 文件头。") from exc


def _decompile(java: str, src: Path, kind: str, work: Path) -> tuple[Path, str | None]:
    # Use a stable input name so untrusted file names never enter project scripts.
    staged = work / f"input.{kind}"
    shutil.copyfile(src, staged)
    project = work / "project"
    main = project / "app" / "src" / "main"
    args = [
        java,
        "-Xmx1536m",
        "-Dfile.encoding=UTF-8",
        f"-Djava.io.tmpdir={work}",
        "-cp",
        JAR,
        "jadx.cli.JadxCLI",
        "--log-level",
        "error",
        "-j",
        "4",
        "-d",
        project,
    ]
    if kind == "apk":
        args.extend(["--export-gradle-type", "android-app"])
    else:
        args.extend(["-ds", main / "java", "-dr", main / "resources"])
    env = os.environ.copy()
    for setting in ("CONFIG", "CACHE", "TMP"):
        env[f"JADX_{setting}_DIR"] = str(work / setting)
    env["JADX_DISABLE_XML_SECURITY"] = env["JADX_DISABLE_ZIP_SECURITY"] = "false"
    log = work / "jadx.log"
    with log.open("wb") as stream:
        try:
            result = subprocess.run(
                [*args, staged],
                cwd=work,
                env=env,
                timeout=145,
                stdin=subprocess.DEVNULL,
                stdout=stream,
                stderr=subprocess.STDOUT,
                check=False,
            )
        except subprocess.TimeoutExpired:
            return main, "JADX 运行超过 145 秒，已保留生成的部分文件。"
    if result.returncode:
        with log.open("rb") as stream:
            message = stream.read(500).decode("utf-8", errors="replace").strip()
        return main, f"JADX 报错（退出码 {result.returncode}）{message}"
    return main, None


def _collect(main: Path, dest: Path) -> tuple[int, int, int]:
    sources = resources = incomplete = total = 0
    for item in main.rglob("*"):
        if item.is_symlink() or item.is_junction():
            raise ValueError("JADX 输出目录中含有链接。")
        if not item.is_file() or item.suffix.lower() in {".class", ".dex"}:
            continue
        total += item.stat().st_size
        if total > MAX_BYTES - 8192 or sources + resources >= MAX_FILES - 3:
            raise ValueError("JADX 导出的文件总量超过限制。")
        relative = item.relative_to(main)
        if relative.parts[0] == "java" and item.suffix == ".java":
            with item.open("rb") as stream:
                # APK resources already supply these identifiers via public.xml.
                if item.name == "R.java" and b"This class is generated by JADX" in stream.read(512):
                    continue
                stream.seek(0)
                sources += 1
                if any(b"JADX ERROR:" in line or b"Method not decompiled:" in line for line in stream):
                    incomplete += 1
        else:
            resources += 1
        target = dest / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        item.replace(target)
    return sources, resources, incomplete


def _android_project(out: Path, manifest: Path, warnings: list[str], details: dict[str, str]):
    try:
        root = ET.parse(manifest).getroot()
    except (OSError, ET.ParseError):
        warnings.append("清单文件缺失或无法解码，需手动配置 Android 工程。")
        return
    package = root.get("package", "")
    if not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+", package):
        warnings.append("清单缺少有效的包名，工程使用 recovered.app 作为占位名称。")
        package = "recovered.app"
    else:
        # Recent Android Gradle plugins use namespace rather than a manifest package.
        xml = manifest.read_text("utf-8")
        xml = re.sub(r'\s+package="' + re.escape(package) + '"', "", xml, count=1)
        manifest.write_text(xml, encoding="utf-8")
    details["应用包名"] = package
    sdk = root.find("uses-sdk")

    def sdk_number(element, name: str, fallback: int):
        raw = element.get(ANDROID + name, "") if element is not None else ""
        return int(raw) if re.fullmatch(r"[1-9][0-9]{0,2}", raw) else fallback

    minimum = sdk_number(sdk, "minSdkVersion", 21)
    target = max(minimum, sdk_number(sdk, "targetSdkVersion", 35))
    compile_sdk = max(target, sdk_number(root, "compileSdkVersion", 35))
    # Generate scripts from validated values only. All other fields remain in the manifest.
    (out / "settings.gradle.kts").write_text(
        "pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }\n"
        "dependencyResolutionManagement { repositories { google(); mavenCentral() } }\n"
        'rootProject.name = "Recovered"\ninclude(":app")\n',
        encoding="utf-8",
    )
    (out / "app" / "build.gradle.kts").write_text(
        'plugins { id("com.android.application") version "8.10.1" }\n\n'
        "android {\n"
        f'    namespace = "{package}"\n'
        f"    compileSdk = {compile_sdk}\n"
        "    defaultConfig {\n"
        f'        applicationId = "{package}"\n'
        f"        minSdk = {minimum}\n"
        f"        targetSdk = {target}\n"
        "    }\n}\n",
        encoding="utf-8",
    )


def recover(src: Path, out: Path) -> dict:
    kind, details = _inspect(src)
    java = java_runtime()
    if not java or not JAR.is_file():
        raise ValueError(status()[0]["info"])
    out.mkdir(parents=True, exist_ok=True)
    main = (out / "app" if kind == "apk" else out) / "src" / "main"
    with TemporaryDirectory(dir=out.parent, prefix="jadx-") as folder:
        exported, failure = _decompile(java, src, kind, Path(folder).resolve())
        sources, resources, incomplete = _collect(exported, main)
    if not sources and not resources:
        raise ValueError(failure or "JADX 没有解析到可恢复的类或资源。")
    warnings = [failure] if failure else []
    if incomplete:
        warnings.append(f"{incomplete} 个 Java 文件含有反编译错误，请查看代码内的 JADX 注释。")
    if not sources:
        warnings.append("仅提取到资源，未找到可恢复的 Java 类。")
    if kind == "apk":
        _android_project(out, main / "AndroidManifest.xml", warnings, details)
        warnings.append("已导出 Android 工程框架，包名写入 Gradle。第三方依赖及资源需复核。")
    elif sources:
        (out / "build.gradle.kts").write_text("plugins { java }\n", encoding="utf-8")
        (out / "settings.gradle.kts").write_text('rootProject.name = "Recovered"\n', encoding="utf-8")
        if kind == "dex":
            warnings.append("独立 DEX 缺少 Android 清单及资源。涉及 Android API 的类需要补充 SDK 依赖。")
    details.update({"Java 源文件": str(sources), "资源文件": str(resources)})
    level = "partial" if failure or incomplete else "source"
    return {
        "engine": f"JADX {VERSION}",
        "warnings": warnings,
        "details": details,
        "level": level if sources else "analysis",
    }
