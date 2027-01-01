"""Install the local ILSpy command-line tool from the NuGet archive."""

import io
import urllib.request
import zipfile
from pathlib import Path

VERSION = "8.2.0.7535"
URL = f"https://api.nuget.org/v3-flatcontainer/ilspycmd/{VERSION}/ilspycmd.{VERSION}.nupkg"
DEST = Path(__file__).resolve().parent / ".tools" / "ilspy"


def install():
    with urllib.request.urlopen(URL, timeout=70) as response:
        package = response.read()
    with zipfile.ZipFile(io.BytesIO(package)) as archive:
        archive.extractall(DEST)
    print(next(DEST.rglob("ilspycmd.dll")))


if __name__ == "__main__":
    install()
