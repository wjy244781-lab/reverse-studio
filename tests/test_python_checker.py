from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import verify


class PythonCheckTests(unittest.TestCase):
    def test_syntax_warning_is_diagnostic(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp).resolve()
            (folder / "output").mkdir()
            file = folder / "output/test.py"
            file.write_text("result = None(1)\n", encoding="utf8")
            meta = {"format": "Python", "files": ["test.py"]}
            result = verify.check(folder, meta)
            self.assertIs(result["passed"], True)
            self.assertTrue(any("SyntaxWarning" in text for text in result["messages"]))
            file.write_text("if True\n", encoding="utf8")
            self.assertIs(verify.check(folder, meta)["passed"], False)
