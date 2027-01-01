"""End-to-end joint recovery tests using only disposable inputs."""

import io
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET
from zipfile import ZipFile

from engines import dotnet
import folder_import
import joint
import recovery
import verify


class JointRecoveryTests(unittest.TestCase):
    def setUp(self):
        self.work = Path(self.enterContext(TemporaryDirectory()))
        self.enterContext(patch.object(recovery, "STORE", self.work / "projects"))
        self.inputs = self.work / "demo"
        self.inputs.mkdir()

    def write(self, name, data):
        path = self.inputs / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(data, encoding="utf-8")

    def recover(self, entry, scope="linked"):
        result = folder_import.import_directory(self.inputs, entry=entry, scope=scope, scripts=True)
        return recovery.project(result["id"])

    def test_linked_python(self):
        self.write("main.py", "import billing\nraise RuntimeError('must never execute')\n")
        self.write("billing.py", "from terms import RATE\n")
        self.write("terms.py", "RATE = 7\n")
        self.write("unused.py", "pass\n")
        self.write("assets/settings.json", '{"label":"金额"}')
        folder, meta = self.recover("main.py")
        graph = meta["folderGraph"]
        self.assertEqual((graph["linked"], graph["recovered"]), (2, 3))
        modules = {m["path"]: m for m in graph["modules"]}
        self.assertEqual(modules["terms.py"]["distance"], 2)
        self.assertEqual(modules["unused.py"]["status"], "skipped")
        self.assertNotIn("scripts/unused.py", meta["files"])
        self.assertEqual(meta["primary"], "scripts/main.py")
        self.assertEqual(meta["inputMap"]["scripts/terms.py"], "terms.py")
        asset = "assets/settings.json"
        self.assertEqual(
            (folder / "output/Resources" / asset).read_bytes(), (self.inputs / asset).read_bytes()
        )
        result = joint.check(folder, meta)
        self.assertTrue(result["passed"], result)
        self.assertEqual(result["count"], 3)

    def test_graph_only_reports_missing_import(self):
        self.write("pkg/main.py", "from .missing import RATE\n")
        self.write("config.json", "{}")
        folder, meta = self.recover("pkg/main.py", "graph")
        self.assertEqual(set(meta["files"]), {joint.GRAPH, joint.MISSING})
        self.assertEqual(meta["primary"], joint.GRAPH)
        self.assertEqual(meta["folderGraph"]["recovered"], 0)
        problems = json.loads((folder / "output" / joint.MISSING).read_text(encoding="utf-8"))
        self.assertEqual([(e["name"], e["status"]) for e in problems], [(".missing", "missing")])

    def test_invalid_paths(self):
        for name in ("../outside.py", "/outside.py", r"..\outside.py", "C:/outside.py", "MAIN.py"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                folder_import.validate(dict(name="demo", files=[("main.py", 1), (name, 1)]))

    @unittest.skipUnless(os.name == "nt", "Requires Windows Roslyn")
    def test_managed_solution_and_export(self):
        try:
            compiler = verify._csc()
        except FileNotFoundError as error:
            self.skipTest(str(error))
        if (
            "Roslyn" not in compiler.parts
            or not dotnet.command()
            or not next(dotnet.BASE.rglob("Mono.Cecil.dll"), None)
        ):
            self.skipTest("Requires Roslyn and local ILSpy with Mono.Cecil")

        (self.inputs / "Lib").mkdir()
        chain = {
            "Lib/Terms.dll": "public static class Terms { public static int Rate => 7; }",
            "Lib/Billing.dll": "public static class Billing { public static int Price(int n) => Terms.Rate * n; }",
            "App.exe": "class App { static void Main() { System.Console.WriteLine(Billing.Price(2)); } }",
        }
        references = []
        for name, code in chain.items():
            source = self.work / (Path(name).stem + ".cs")
            source.write_text(code, encoding="utf-8")
            target = self.inputs / name
            kind = "exe" if target.suffix == ".exe" else "library"
            subprocess.run(
                [compiler, "/nologo", "/target:" + kind, f"/out:{target}", *references, source],
                cwd=self.work,
                timeout=20,
                check=True,
            )
            references = [f"/reference:{target}"]

        folder, meta = self.recover("App.exe")
        graph = meta["folderGraph"]
        self.assertEqual((graph["linked"], graph["recovered"]), (2, 3), meta["warnings"])
        projects = {m["path"]: m["project"] for m in graph["modules"]}
        output = folder / "output"
        solution = (output / graph["solution"]).read_text(encoding="utf-8-sig")
        for path in projects.values():
            self.assertIn(path.replace("/", "\\"), solution)
        for dependency, owner in zip(chain, list(chain)[1:]):
            project = output / projects[owner]
            refs = ET.parse(project).findall(".//{*}ProjectReference")
            self.assertEqual(len(refs), 1)
            relative = Path(refs[0].attrib["Include"])
            self.assertFalse(relative.is_absolute())
            self.assertEqual((project.parent / relative).resolve(), output / projects[dependency])

        result = joint.check(folder, meta)
        self.assertTrue(result["passed"], result)
        self.assertGreaterEqual(result["count"], 3)
        archive = io.BytesIO()
        recovery.export_zip(folder, meta, archive)
        with ZipFile(archive) as exported:
            self.assertTrue({graph["solution"], joint.GRAPH, *projects.values()} <= set(exported.namelist()))
            self.assertFalse(any(name.endswith((".exe", ".dll")) for name in exported.namelist()))
            self.assertEqual(json.loads(exported.read(joint.GRAPH)), graph)
            extracted = self.work / "重建项目"
            exported.extractall(extracted)
        self.assertTrue(meta["launch"]["available"], meta["launch"])
        run = subprocess.run(
            [sys.executable, "-I", "-B", "-S", ".studio/launch.py", "run"],
            cwd=extracted,
            timeout=40,
            capture_output=True,
        )
        self.assertEqual((run.returncode, run.stdout.strip(), run.stderr), (0, b"14", b""))
