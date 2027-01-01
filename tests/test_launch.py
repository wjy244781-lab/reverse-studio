"""Standalone launcher regressions. Run only the small fixtures created here."""

import io
import json
import os
from pathlib import Path
import subprocess
import sys
import unittest
from tempfile import TemporaryDirectory
from unittest.mock import patch
from zipfile import ZipFile

import folder_import
import recovery


class LaunchTests(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(TemporaryDirectory()))
        self.enterContext(patch.object(recovery, "STORE", root / "projects"))
        self.source = root / "input"
        self.source.mkdir()
        self.target = root / "移动后的项目 With Spaces"

    def invoke(self, *command, code=0):
        result = subprocess.run(command, cwd=self.target, input=b"", capture_output=True, timeout=60)
        self.assertEqual(result.returncode, code, (result.stdout, result.stderr))
        return result.stdout

    def test_archive_and_comparison(self):
        script = self.source / "main.py"
        script.write_text(
            "import sys\nfrom util import rate\nfrom pathlib import Path\n"
            "x = sys.argv[1] + str(rate() * int(input()))\n"
            "Path('result.txt').write_text(x)\nprint(x)\nsys.exit(4)\n",
            encoding="utf-8",
        )
        (self.source / "util.py").write_text("def rate():\n    return 3\n")
        (self.source / "stdin.txt").write_text("5\n")
        meta = folder_import.import_directory(self.source, scope="linked")
        self.assertEqual(meta["entry"], "main.py")
        folder = recovery.STORE / meta["id"]
        self.assertEqual(meta["launch"]["entry"], "scripts/main.py")
        self.assertFalse((folder / "output/.runtime").exists())
        archive = io.BytesIO()
        recovery.export_zip(folder, meta, archive)
        with ZipFile(archive) as package:
            self.assertTrue(package.getinfo("run.sh").external_attr >> 16 & 0o111)
            self.assertNotIn(b"\r", package.read("run.sh"))
            self.assertIn("run.cmd", package.namelist())
            package.extractall(self.target)

        compare = [
            sys.executable,
            "-I",
            "-B",
            ".studio/compare.py",
            "--stdin",
            "Resources/stdin.txt",
            "--file",
            "result.txt",
            script,
            "order total ",
        ]
        self.invoke(*compare)
        report = self.target / ".runtime/comparison.json"
        first = json.loads(report.read_bytes())
        self.assertTrue(first["matched"])
        self.assertEqual(first["recovered"]["exitCode"], 4)
        self.assertEqual((self.target / ".runtime/app/result.txt").read_text(), "order total 15")
        (self.target / "scripts/util.py").write_text("def rate():\n    return 10\n")
        self.invoke(*compare, code=1)
        self.assertEqual(json.loads(report.read_bytes())["different"], ["stdout", "file:result.txt"])

    def test_saved_entry_and_config(self):
        script = self.source / "main.py"
        script.write_text("def value():\n    return 3\n")
        (self.source / "settings.txt").write_text("10")
        meta = folder_import.import_directory(self.source)
        folder = recovery.STORE / meta["id"]
        self.assertFalse(meta["launch"]["available"])
        name = meta["primary"]
        rev = recovery.preview(folder / "output" / name)["rev"]
        data = (
            b"from pathlib import Path\np = Path('settings.txt')\nprint(p.read_text())\np.write_text('11')\n"
        )
        response = recovery.save(folder, meta, name, rev, data)
        self.assertTrue(response["launch"]["available"])
        recovery.export_directory(folder, meta, self.target)
        command = [self.target / "run.cmd"] if os.name == "nt" else ["sh", "run.sh"]
        self.assertEqual(self.invoke(*command).strip(), b"10")
        self.assertEqual(self.invoke(*command).strip(), b"11")
        self.assertEqual((self.target / "Resources/settings.txt").read_text(), "10")
        self.assertEqual((self.source / "settings.txt").read_text(), "10")
        with self.assertRaises(ValueError):
            recovery.export_directory(folder, meta, self.target)
