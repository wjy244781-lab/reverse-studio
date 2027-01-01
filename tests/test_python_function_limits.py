"""Exercise selection before either native disassembly or recursive source recovery."""

import json
import marshal
from pathlib import Path
import struct
from unittest.mock import Mock, patch
import sys
import unittest

from engines import python_bytecode, python_code, python_limits


class FunctionLimitsTests(unittest.TestCase):
    def test_size_boundary_and_skipping_independent_of_count(self):
        module = compile(
            "def big(a): return a+a+a+a\ndef at(): return 1\ndef extra(): return 0",
            "<test>",
            "exec",
        )
        big, at, _ = module.co_consts[:3]
        plan = python_limits.FunctionPlan(
            module, max_functions=1, max_bytes=len(at.co_code)
        )
        self.assertEqual([x.co_name for x in plan.selected], ["at"])
        self.assertEqual(plan.stats["skippedSize"], 1)
        self.assertEqual(plan.stats["skippedCount"], 1)
        self.assertIn(id(big), plan.blocked)

    @unittest.skipUnless(sys.version_info[:2] == (3, 13), "3.13 partial verification")
    def test_recursive_backend_cannot_reach_excluded_child(self):
        src = "def plain(a): return a\ndef outer():\n def nested(): return 1\n return nested()"
        code = compile(src, "<test>", "exec")
        plan = python_limits.FunctionPlan(code, max_functions=2)
        self.assertEqual([b.co_name for b in plan.selected], ["plain", "outer"])
        decompiler = Mock()
        with (
            patch.object(python_bytecode, "_read", return_value=((3, 13), b"", code)),
            patch.object(python_limits, "FunctionPlan", return_value=plan),
            patch.object(python_bytecode, "pycdecompiler", decompiler),
            patch.object(
                python_bytecode.dis, "dis", wraps=python_bytecode.dis.dis
            ) as disassemble,
        ):
            report = python_bytecode._recover(b"", 0)
        self.assertTrue(
            all(call.kwargs["depth"] == 0 for call in disassemble.call_args_list)
        )
        self.assertTrue(
            all(
                id(call.args[0]) not in plan.blocked
                for call in disassemble.call_args_list
            )
        )
        decompiler.decompile_marshalled.assert_not_called()
        self.assertFalse(report["source"])
        self.assertEqual([f["name"] for f in report["functions"]], ["plain"])

    def test_foreign_large_module_retains_diagnostic_and_skips_unmeasured_decode(self):
        payload = b"c" + b"\xe3" * python_limits.MAX_FUNCTIONS
        with (
            patch.object(
                python_bytecode, "_read", return_value=((3, 11), payload, None)
            ),
            patch.object(python_bytecode, "pycdecompiler") as backend,
        ):
            report = python_bytecode._recover(payload, 311)
        self.assertEqual(report["version"], "3.11")
        self.assertFalse(report["limits"]["measured"])
        self.assertIn("需要 CPython 3.11", report["note"])
        backend.disassemble.assert_not_called()
        backend.decompile_marshalled.assert_not_called()

    @unittest.skipUnless(
        python_bytecode.pycdecompiler and sys.version_info[:2] != (3, 11),
        "requires an installed cross-version decoder",
    )
    def test_foreign_module_with_large_data_and_few_possible_code_tags(self):
        # CPython 3.11: RESUME; LOAD_CONST; STORE_NAME; LOAD_CONST None; RETURN_VALUE.
        fields = [
            bytes([151, 0, 100, 0, 90, 0, 100, 1, 83, 0]),
            ("a" * 16000, None),
            ("value",),
            (),
            b"",
            "example.py",
            "<module>",
            "<module>",
        ]
        payload = (
            b"c"
            + struct.pack("<5i", 0, 0, 0, 1, 0)
            + b"".join(marshal.dumps(v, 2) for v in fields)
            + struct.pack("<i", 1)
            + marshal.dumps(b"", 2) * 2
        )
        report = python_bytecode._recover(payload, 311)
        self.assertTrue(report["syntax"])
        self.assertIn("a" * 16000, report["source"])
        self.assertFalse(report["verified"])
        self.assertFalse(report["limits"]["measured"])
        self.assertEqual(report["limits"]["functionCountUpperBound"], 1)

    def test_failed_matching_interpreter_preserves_both_diagnostics(self):
        record = dict(
            version="2.7", note="需要匹配的 CPython", limits=dict(measured=False)
        )

        def response(value):
            return Mock(stdout=json.dumps(value).encode())

        with (
            patch.object(python_code, "_interpreter", return_value=Path("matching")),
            patch.object(
                python_code.subprocess,
                "run",
                side_effect=[response(record), response({"error": "模拟子进程错误"})],
            ),
        ):
            result = python_code._decode(b"", 0)
        self.assertFalse(result["limits"]["measured"])
        self.assertIn("模拟子进程错误", result["note"])
