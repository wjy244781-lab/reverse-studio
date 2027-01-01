"""Check repeated launches of standalone exports using only self-authored fixtures."""

import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from runtime import clr, compiled
from runtime.build_cache import BuildCache


class BuildCacheTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(TemporaryDirectory())).resolve() / "运行 示例"
        self.root.mkdir()
        self.work = self.root / ".runtime/app"
        self.work.mkdir(parents=True)
        self.index = self.work.parent / "build.json"

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        return path

    def launch(self, output):
        result = subprocess.run(
            [sys.executable, "-I", "-B", "-S", ".studio/launch.py", "run"],
            cwd=self.root,
            capture_output=True,
            timeout=60,
        )
        self.assertEqual((result.returncode, result.stdout.strip(), result.stderr), (0, output, b""))

    def test_invalid_cache_and_dependency_changes(self):
        source = self.write("input", "before")
        target = self.write(".runtime/app/tool.exe", "compiled")
        compiler = self.write("compiler", "version 1")

        def cache(flag=1, env="sdk"):
            return BuildCache(
                self.work, {"flag": flag}, __file__, [source], [target], [compiler], {"INCLUDE": env}
            )

        cache().save()
        self.assertTrue(cache().matches())
        self.assertFalse(cache(2).matches())
        self.assertFalse(cache(env="other").matches())
        self.index.write_bytes(b"{")
        self.assertFalse(cache().matches())
        cache().save()
        compiler.write_text("version 2.1")
        self.assertFalse(cache().matches())
        pending = cache()
        source.write_text("after")
        with self.assertRaises(ValueError):
            pending.save()
        with self.assertRaises(ValueError):
            BuildCache(self.work, {}, __file__, [], [source], [])

    def test_standalone_clr(self):
        try:
            clr._toolchain(self.root, self.work, "net40")
        except ValueError as exc:
            self.skipTest(str(exc))
        rate = self.write("rate.txt", "7")
        self.write(
            "Terms.cs",
            "using System.IO; public static class Terms { public static int Rate => int.Parse("
            'new StreamReader(typeof(Terms).Assembly.GetManifestResourceStream("rate.txt")).ReadToEnd()); }',
        )
        billing = self.write(
            "Billing.cs", "public static class Billing { public static int Price => Terms.Rate * 2; }"
        )
        self.write("App.cs", "class App { static void Main() { System.Console.WriteLine(Billing.Price); } }")
        assemblies = [
            dict(
                name="Terms",
                sources=["Terms.cs"],
                refs=[],
                type="library",
                resources={"rate.txt": "rate.txt"},
            ),
            dict(name="Billing", sources=["Billing.cs"], refs=["Terms"], type="library"),
            dict(name="App", sources=["App.cs"], refs=["Billing"], type="exe", framework="net40"),
        ]
        for module in assemblies:
            module["desktop"] = False
        plan = dict(available=True, engine="clr", resources=[], assemblies=assemblies)
        self.write(".studio/plan.json", json.dumps(plan))
        for name in ("launch.py", "clr.py", "build_cache.py"):
            shutil.copyfile(Path(clr.__file__).with_name(name), self.root / ".studio" / name)
        self.launch(b"14")
        os.utime(self.index, (1000000000, 1000000000))
        self.launch(b"14")
        self.assertEqual(self.index.stat().st_mtime, 1000000000)
        old = billing.stat()
        billing.write_text(billing.read_text().replace("* 2", "* 3"))
        os.utime(billing, ns=(old.st_atime_ns, old.st_mtime_ns))
        self.launch(b"21")
        rate.write_text("8")
        self.launch(b"24")
        (self.work / "Terms.dll").write_bytes(b"damaged")
        self.launch(b"24")
        (self.work / "Billing.dll").unlink()
        self.launch(b"24")

    def test_native_headers(self):
        if not any(compiled._tool(name) for name in ("cc", "gcc", "clang")) and not (
            os.name == "nt" and compiled._msvc()
        ):
            self.skipTest("Requires a C compiler")
        self.write("src/app.c", '#include "price.h"\nint main(void){return PRICE;}\n')
        price = self.write("src/price.h", "#define PRICE 14\n")
        plan = {"language": "C", "sources": ["src/app.c"]}
        command = compiled.build(self.root, plan, self.work)
        self.assertEqual(subprocess.run(command, cwd=self.work, timeout=15).returncode, 14)
        os.utime(self.index, (1000000000, 1000000000))
        self.assertEqual(compiled.build(self.root, plan, self.work), command)
        self.assertEqual(self.index.stat().st_mtime, 1000000000)
        price.write_text("#define PRICE 15\n")
        command = compiled.build(self.root, plan, self.work)
        self.assertEqual(subprocess.run(command, cwd=self.work, timeout=15).returncode, 15)

    def test_java_resource(self):
        javac = "javac.exe" if os.name == "nt" else "javac"
        if not any((folder / javac).is_file() for folder in compiled._jdk(self.root)):
            self.skipTest("Requires JDK")
        self.write("src/App.java", "public class App { public static void main(String[] args) {} }")
        rate = self.write("src/main/resources/rate", "7")
        plan = dict(
            language="Java", sources=["src/App.java"], resourceRoots=["src/main/resources"], mainClass="App"
        )
        command = compiled.build(self.root, plan, self.work)
        os.utime(self.index, (1000000000, 1000000000))
        self.assertEqual(compiled.build(self.root, plan, self.work), command)
        self.assertEqual(self.index.stat().st_mtime, 1000000000)
        rate.write_text("8")
        compiled.build(self.root, plan, self.work)
        self.assertNotEqual(self.index.stat().st_mtime, 1000000000)
