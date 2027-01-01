"""Install the static binary and WebAssembly backends into this checkout."""

from pathlib import Path
import shutil
import subprocess
import sys


def main() -> None:
    directory = Path(__file__).resolve().parent / ".tools" / "native"
    directory.mkdir(parents=True, exist_ok=True)
    npm = shutil.which("npm.cmd") or shutil.which("npm")
    if not npm:
        raise SystemExit("请先安装 Node.js 和 npm。")
    subprocess.run(
        [
            npm,
            "install",
            "--prefix",
            str(directory),
            "--no-fund",
            "--no-audit",
            "--ignore-scripts",
            "--save-exact",
            "wabt@1.0.39",
        ],
        check=True,
    )
    subprocess.run(
        [
            sys.executable,
            "-m",
            "pip",
            "install",
            "--target",
            str(directory / "python"),
            "--index-url",
            "https://pypi.org/simple",
            "--upgrade",
            "--prefer-binary",
            "angr==10.0.10",
            "capstone==5.0.9",
            "lief==1.0.0",
        ],
        check=True,
    )


if __name__ == "__main__":
    main()
