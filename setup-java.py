"""Install the verified official JADX distribution in this checkout."""

import hashlib
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
import urllib.request
import zipfile

from engines.java import JAR, VERSION


SHA256 = "1755e4242ade71a077438723689f404079592ec7764a3a0572f98fef94ebcbf3"
URL = f"https://github.com/skylot/jadx/releases/download/v{VERSION}/jadx-{VERSION}.zip"


def main():
    install = JAR.parent.parent
    install.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=install) as work:
        cache = Path(work)
        if len(sys.argv) > 1:
            archive = Path(sys.argv[1])
        else:
            archive = cache / "jadx.zip"
            print(f"Downloading {URL}", flush=True)
            with urllib.request.urlopen(URL, timeout=120) as response, archive.open("wb") as target:
                shutil.copyfileobj(response, target)
        with archive.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != SHA256:
                raise SystemExit("JADX archive hash mismatch")
        with zipfile.ZipFile(archive) as dist:
            for entry in ("LICENSE", "NOTICE", "README.md", f"lib/{JAR.name}"):
                dest = install / entry
                dest.parent.mkdir(parents=True, exist_ok=True)
                Path(dist.extract(entry, cache)).replace(dest)
    print(f"Installed {JAR}")


if __name__ == "__main__":
    main()
