"""Reconstruct signed and unsigned high-word multiplication from a known x64 fixture."""

import ctypes
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest

from engines import native
from runtime import msvc


ASSEMBLY = """
.code
signed_high PROC
    mov eax, ecx
    imul edx
    mov eax, edx
    ret
signed_high ENDP
unsigned_high PROC
    mov eax, ecx
    mul edx
    mov eax, edx
    ret
unsigned_high ENDP
END
"""


@unittest.skipUnless(os.name == "nt", "Windows x64 fixture")
class WideningMultiplyTests(unittest.TestCase):
    def test_rebuild_high_half_with_original_signedness(self):
        tools = msvc._msvc()
        if not tools or not native.status()[0]["ready"]:
            self.skipTest("Requires the native engines and MSVC x64")
        compiler, env = tools
        assembler = compiler.with_name("ml64.exe")
        if not assembler.is_file():
            self.skipTest("Requires the x64 assembler")
        root = Path(self.enterContext(TemporaryDirectory()))
        (root / "product.asm").write_text(ASSEMBLY, encoding="ascii")
        (root / "exports.def").write_text("EXPORTS\nsigned_high\nunsigned_high\n", encoding="ascii")
        commands = [
            [assembler, "/nologo", "/c", "product.asm"],
            [
                compiler.with_name("link.exe"),
                "/nologo",
                "/dll",
                "/noentry",
                "/nodefaultlib",
                "/machine:x64",
                "/out:product.dll",
                "/def:exports.def",
                "product.obj",
            ],
        ]
        for command in commands:
            subprocess.run(command, cwd=root, env=env, capture_output=True, check=True, timeout=30)
        output = root / "output"
        output.mkdir()
        native.recover(root / "product.dll", output)
        project = output / "native-project"
        self.assertTrue(project.is_dir(), (output / "analysis/native-project.json").read_text("utf8"))
        result = msvc.check(project, publish=True)
        self.assertTrue(result["passed"], result)

        import _ctypes

        library = ctypes.CDLL(str(project / "bin/recovered.dll"))
        self.addCleanup(_ctypes.FreeLibrary, library._handle)
        inputs = (0, 1, 0x7FFFFFFF, 0x80000000, 0xFFFFFFFF)
        for name, number in [("signed_high", ctypes.c_int32), ("unsigned_high", ctypes.c_uint32)]:
            function = getattr(library, name)
            function.argtypes = [number, number]
            function.restype = number
            for left in inputs:
                for right in inputs:
                    expected = (number(left).value * number(right).value) >> 32
                    with self.subTest(name=name, left=left, right=right):
                        self.assertEqual(function(left, right), expected)
