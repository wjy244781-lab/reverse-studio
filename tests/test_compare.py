"""Comparison regressions using only temporary, self-authored command-line programs."""

import json
from pathlib import Path
from subprocess import run
import sys
import tempfile
import unittest
from unittest.mock import patch

import recovery


class ComparisonTests(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.enterContext(patch.object(recovery, "STORE", root / "projects"))
        self.reference = root / "original" / "example.py"
        self.reference.parent.mkdir()
        self.project = root / "恢复工程"
        self.report = self.project / ".runtime/comparison.json"

    def prepare(self, source, original=None):
        self.reference.write_text(original or source, encoding="utf-8")
        meta = recovery.import_project("example.py", source.encode())
        recovery.export_directory(recovery.STORE / meta["id"], meta, self.project)
        self.assertFalse(self.report.exists())

    def compare(self, *options, code=0):
        process = run(
            [sys.executable, "-I", "-B", "-X", "utf8", ".studio/compare.py", *options, self.reference],
            cwd=self.project,
            input=b"",
            capture_output=True,
            timeout=30,
        )
        self.assertEqual(process.returncode, code, (process.stdout, process.stderr))
        return json.loads(self.report.read_bytes())

    def test_freeze_inputs_and_stale_outputs(self):
        source = "import sys\nprint(sys.stdin.read())\n"
        self.prepare(source, source + "open('input.txt', 'w').write('changed')\n")
        data = self.reference.with_name("input.txt")
        data.write_text("initial")
        self.assertTrue(self.compare("--stdin", data)["matched"])
        self.assertEqual(data.read_text(), "changed")
        for directory in (self.reference.parent, self.project / ".runtime/app"):
            (directory / "out").write_text("old")
        report = self.compare("--file", "out", code=1)
        self.assertFalse(report["matched"])
        self.assertEqual(report["different"], ["file:out"])
        self.assertEqual(
            report["differences"]["file:out"], {"original": "unchanged", "recovered": "unchanged"}
        )

    def test_batch_differences_and_privacy(self):
        source = (
            "import sys\nfrom pathlib import Path\n"
            "x = sys.stdin.buffer.read()\n"
            "if sys.argv[1] == 'late':\n"
            "    x += b'A'\n"
            "sys.stdout.buffer.write(x)\n"
            "Path('out').write_bytes(x)\n"
        )
        self.prepare(source, source.replace("b'A'", "b'B'"))
        cases = self.project / "cases"
        cases.mkdir()
        (cases / "input.bin").write_bytes(b"\x00" * 65535 + b"\n")
        rows = [
            {"name": "记录一", "args": ["start"], "stdin": "private text", "files": ["out"]},
            {"name": "记录二", "args": ["late"], "stdinFile": "input.bin", "files": ["out"]},
        ]
        suite = cases / "cases.json"
        suite.write_text(json.dumps(rows))
        report = self.compare("--cases", suite, code=1)
        self.assertEqual([report[k] for k in ("total", "passed", "failed", "errors")], [2, 1, 1, 0])
        self.assertNotIn("private text", self.report.read_text(encoding="utf-8"))
        self.assertEqual(report["cases"][0]["status"], "matched")
        self.assertEqual(report["cases"][1]["status"], "different")
        for field in ("stdout", "file:out"):
            self.assertEqual(report["cases"][1]["differences"][field], {"byteOffset": 65536, "line": 2})

    def test_timeout_and_validation_replace_success_report(self):
        self.prepare("import sys, time\nif 'wait' in sys.argv:\n    time.sleep(10)\nprint('ok')\n")
        self.assertTrue(self.compare()["matched"])
        suite = self.project / "cases.json"
        suite.write_text(json.dumps([{"args": ["wait"]}, {}]))
        report = self.compare("--timeout", "1", "--cases", suite, code=2)
        self.assertEqual(report["status"], "error")
        self.assertEqual(report["cases"][0]["error"], "TimeoutExpired")
        self.assertTrue(report["cases"][1]["matched"])
        suite.write_text('[{"stdinFile": "../outside"}]')
        report = self.compare("--cases", suite, code=2)
        self.assertEqual(report["status"], "error")
        self.assertFalse(report["matched"])
        self.assertTrue(self.compare()["matched"])
        self.reference.unlink()
        self.assertEqual(self.compare(code=2)["status"], "error")

    def test_exit_code_and_shorter_stderr(self):
        body = "import sys\nsys.stderr.buffer.write(b'line\\n')\nsys.exit(4)\n"
        self.prepare(body, body.replace(r"line\n", r"line\nmore").replace("exit(4)", "exit(5)"))
        report = self.compare(code=1)
        self.assertEqual(report["different"], ["exitCode", "stderr"])
        self.assertEqual(report["differences"]["stderr"], {"byteOffset": 5, "line": 2})
        self.assertEqual(report["differences"]["exitCode"], {"original": 5, "recovered": 4})
