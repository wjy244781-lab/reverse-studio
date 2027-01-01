"""Compile only small libraries authored by this test; never call their exports."""

import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from engines import native_project
from runtime import msvc


class DllCandidateTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(TemporaryDirectory())).resolve()
        self.out = self.root / "output"
        (self.out / "analysis").mkdir(parents=True)
        (self.out / "src").mkdir()
        (self.root / "file.c").write_text(
            "__declspec(dllexport) int gain(int x){return x + 1;}", encoding="ascii"
        )

    def library(self):
        if not (tools := msvc._msvc()):
            self.skipTest("Requires MSVC x64")
        compiler, env = tools
        proc = subprocess.run(
            [
                compiler,
                "/nologo",
                "/TC",
                "/LD",
                "/Od",
                "/GS-",
                "file.c",
                "/link",
                "/NOENTRY",
                "/NODEFAULTLIB",
                "/OUT:sample.dll",
            ],
            cwd=self.root,
            env=env,
            capture_output=True,
            timeout=35,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        return self.root / "sample.dll"

    def test_exported_build_command_and_absent_body(self):
        packages = native_project.CANDIDATE.parents[1] / ".tools/native/python"
        if not (packages / "lief").is_dir():
            self.skipTest("Requires installed native tools")
        dll = self.library()
        # The test obtains the real export address from LIEF (no fixed image base).
        cmd = "import sys;sys.path.insert(0,sys.argv[1]);import lief;d=lief.PE.parse(sys.argv[2]);print(hex(d.imagebase+d.get_export().entries[0].address))"
        address = subprocess.check_output(
            [sys.executable, "-IB", "-c", cmd, packages, dll], text=True, timeout=20
        ).strip()
        (self.out / "analysis/functions.json").write_text(
            json.dumps([dict(name="gain", address=address, calls=[])])
        )
        code = self.out / "src/recovered.c"
        code.write_text("", encoding="utf8")
        self.assertEqual(
            native_project.generate(dll, self.out)["status"], "unsupported"
        )
        self.assertFalse((self.out / "native-project").exists())

        code.write_text(
            f"/* {address} */\nint gain(int a0) {{ return a0 + 1; }}\n", encoding="utf8"
        )
        result = native_project.generate(dll, self.out)
        self.assertEqual(result["status"], "compiled", result)
        project = self.out / "native-project"
        self.assertTrue((project / "build.cmd").is_file())
        run = subprocess.run(
            [sys.executable, "-IB", project / "build.py"],
            capture_output=True,
            timeout=45,
        )
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertTrue((project / "bin/recovered.dll").is_file())

    def test_compiler_uses_only_staged_documents(self):
        project = self.root / "project"
        project.mkdir()
        (project / "recovered.c").write_text('#include "../external.h"\n')
        with self.assertRaisesRegex(ValueError, "固定构建"):
            msvc.inputs(project, self.out)
