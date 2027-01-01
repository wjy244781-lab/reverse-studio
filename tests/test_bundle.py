"""End-to-end checks for the optional C# static class conversion mode."""

from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

import conversion
import recovery


@unittest.skipUnless(shutil.which("node"), "Node.js required")
class StaticClassConversion(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.store = Path(tmp.name)
        self.enterContext(patch.object(recovery, "STORE", self.store))
        self.inputs = [
            (
                "App/Program.cs",
                b"using System; namespace Demo; public static class Program { "
                b"public static void Main() { Console.WriteLine(Pricing.Total(2)); } }",
            ),
            (
                "Lib/Pricing.cs",
                b"namespace Demo; public static class Pricing { "
                b"public static int Total(int items) => Terms.Price * items; }",
            ),
            ("Lib/Terms.cs", b"namespace Demo; public static class Terms { public static int Price => 7; }"),
            (
                "Properties/AssemblyInfo.cs",
                b'using System.Reflection;\n[assembly: AssemblyVersion("1.0.0.0")]',
            ),
        ]
        self.request = dict(
            source="cs", target="py", name="Program.cs", code=self.inputs[0][1].decode(), bundle=True
        )

    def test_linked_methods_and_property(self):
        meta = conversion.convert(self.request, batch=self.inputs)
        self.assertTrue(meta["check"]["passed"])
        self.assertEqual(len(meta["bundle"]["used"]), 3)
        self.assertEqual(meta["bundle"]["ignored"], ["Properties/AssemblyInfo.cs"])
        self.assertEqual(meta["files"], ["src/Combined.py"])
        project = self.store / meta["id"]
        code = (project / "output" / meta["primary"]).read_text("utf-8")
        self.assertIn("Pricing_Total(2)", code)
        self.assertIn("Terms_Price()", code)
        self.assertIn("return 7", code)
        original = (project / "input" / meta["inputMap"][meta["primary"]]).read_text("utf-8")
        for name, data in self.inputs:
            self.assertIn(name, original)
            self.assertIn(data.decode(), original)

    def test_rejects_ambiguous_or_unsupported_types(self):
        for text in [
            "namespace Demo; public static class Terms { public static int Price => 8; }",
            "namespace Other; public static class Utils { public static int X() => 0; }",
            "namespace Demo; public class Item { public int Value() => 2; }",
            "namespace Demo; public static class Over { public static int X() => 1; public static int X(int i) => i; }",
        ]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                conversion.convert(self.request, batch=[*self.inputs, ("Other.cs", text.encode())])
        self.assertEqual(list(self.store.iterdir()), [])

    def test_requires_batch(self):
        with self.assertRaises(ValueError):
            conversion.convert(self.request)


if __name__ == "__main__":
    unittest.main()
