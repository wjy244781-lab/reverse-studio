"""Round-trip CPython 3.13 fixtures through the same isolated reader used by imports."""

import py_compile
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from engines import python_code


@unittest.skipUnless(sys.version_info[:2] == (3, 13), "uses CPython 3.13 instructions")
class StackRecoveryTests(unittest.TestCase):
    def setUp(self):
        self.folder = Path(self.enterContext(TemporaryDirectory()))
        self.original = self.folder / "input.py"
        self.pyc = self.folder / "input.pyc"

    def compile_source(self, text):
        self.original.write_text(text, encoding="utf8")
        py_compile.compile(str(self.original), str(self.pyc), doraise=True)
        return self.pyc.read_bytes()

    def round_trip(self, text, arguments):
        data = self.compile_source(text)
        report = python_code._decode(data, 0, stdlib=True)
        self.assertTrue(report.get("verified"), report.get("note", report.get("error")))
        restored = self.folder / "recovered.py"
        restored.write_text(report["source"], encoding="utf8")
        for arg in arguments:
            outcomes = []
            for path in (self.original, restored):
                proc = subprocess.run(
                    [sys.executable, "-I", "-B", path, str(arg)],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    timeout=5,
                )
                self.assertEqual(proc.returncode, 0, proc.stderr)
                outcomes.append(proc.stdout)
            self.assertEqual(*outcomes)

    def test_parallel_stores_at_module_and_function_scope(self):
        self.round_trip(
            "import sys\n"
            "def sequence(n):\n"
            "    a, b, c = 1, 2, 4\n"
            "    for step in range(n):\n"
            "        a, b, c = b, c, a + b\n"
            "    return a, b, c\n"
            "x, y = 2, 5\n"
            "for step in range(int(sys.argv[1])):\n"
            "    x, y = y, x + y\n"
            "print(sequence(x), x, y)\n",
            (-1, 0, 5),
        )

    def test_keywords_nested_calls_and_format_specs(self):
        self.round_trip(
            "import sys\n"
            "from itertools import accumulate as scan\n"
            "x = int(sys.argv[1])\n"
            "years = list(scan([2, x], initial=2))\n"
            "print(f'{years[1]:03d}/{years[2]:+07d}/{x!r:>4}')\n",
            (-7, 0, 11),
        )

    def test_supported_function_exported_when_module_has_exception_handlers(self):
        self.compile_source(
            "def invoice(value):\n"
            "    return f'{value:04d}'\n"
            "try:\n"
            "    raise ValueError('test')\n"
            "except ValueError:\n"
            "    pass\n"
        )
        isolated_decode = python_code._decode
        with patch.object(
            python_code,
            "_decode",
            side_effect=lambda data, version: isolated_decode(
                data, version, stdlib=True
            ),
        ):
            out = self.folder / "out"
            report = python_code.recover(self.pyc, out)
        self.assertIn("1 个", report["details"]["独立验证函数"])
        partial = next((out / "analysis").glob("*.functions.py.txt")).read_text("utf8")
        self.assertIn("def invoice(value)", partial)
        self.assertNotIn("raise ValueError", partial)
        self.assertFalse((out / "src").exists())
