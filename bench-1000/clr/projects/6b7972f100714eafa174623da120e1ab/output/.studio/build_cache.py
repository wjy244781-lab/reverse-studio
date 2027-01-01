"""Local build fingerprints. Only the caller chooses executable and output paths."""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import sysconfig
import tempfile

# Compiler and SDK search paths, language options and build-time overrides.
ENV_KEYS = (
    "PATH",
    "INCLUDE",
    "LIB",
    "LIBPATH",
    "CL",
    "_CL_",
    "LINK",
    "_LINK_",
    "CPATH",
    "C_INCLUDE_PATH",
    "CPLUS_INCLUDE_PATH",
    "LIBRARY_PATH",
    "COMPILER_PATH",
    "GCC_EXEC_PREFIX",
    "SDKROOT",
    "MACOSX_DEPLOYMENT_TARGET",
    "JAVA_HOME",
    "JAVA_TOOL_OPTIONS",
    "JDK_JAVAC_OPTIONS",
    "_JAVA_OPTIONS",
    "DOTNET_ROOT",
    "DOTNET_ROLL_FORWARD",
    "SOURCE_DATE_EPOCH",
)


def _digest(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def _tool_stamp(path):
    """Identify the installed toolchain without reading entire system SDKs each launch."""
    resolved = Path(path).resolve(strict=True)
    stat = resolved.stat()
    return str(resolved), stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns


class BuildCache:
    def __init__(self, work, plan, engine, inputs, targets, tools, env=None):
        self.index = work.parent / "build.json"
        self.targets = list(targets)
        if any(path.parent != work for path in self.targets):
            raise ValueError("编译产物必须位于运行目录内。")
        for path in [self.index, *self.targets]:
            if path.resolve() != path or path.is_symlink() or (path.exists() and not path.is_file()):
                raise ValueError(f"编译路径无效或含有链接，{path.name}")
        self.inputs = [Path(__file__), Path(engine), *inputs]
        env = os.environ if env is None else env
        self.options = {
            "platform": sysconfig.get_platform(),
            "plan": plan,
            "environment": {key: env[key] for key in ENV_KEYS if key in env},
            "tools": [_tool_stamp(path) for path in tools],
        }
        self.key = self._key()

    def _key(self):
        sources = [(str(path), _digest(path)) for path in self.inputs]
        data = json.dumps([self.options, sources], sort_keys=True).encode()
        return hashlib.sha256(data).hexdigest()

    def _outputs(self):
        return {path.name: [_digest(path), path.stat().st_mode] for path in self.targets}

    def matches(self):
        try:
            if self.index.stat().st_size > 1 << 20:
                return False
            record = json.loads(self.index.read_bytes())
            if not isinstance(record, dict) or record.get("key") != self.key:
                return False
            return record == {"key": self.key, "outputs": self._outputs()}
        except (OSError, ValueError, RecursionError):
            return False

    def save(self):
        # An editor may have saved a new source file while the compiler was running.
        if self._key() != self.key:
            raise ValueError("构建期间源码或资源发生变化，请重新启动。")
        record = json.dumps({"key": self.key, "outputs": self._outputs()})
        with tempfile.NamedTemporaryFile(dir=self.index.parent, delete=False) as file:
            pending = Path(file.name)
            file.write(record.encode())
        try:
            os.replace(pending, self.index)
        finally:
            pending.unlink(missing_ok=True)
