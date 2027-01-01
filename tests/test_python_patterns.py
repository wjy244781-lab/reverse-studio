"""Strict 3.13 bytecode round trips for captures, guards and mapping remainders."""

import importlib.util
import marshal
import sys
import unittest

from engines import python_code


@unittest.skipUnless(sys.version_info[:2] == (3, 13), "requires CPython 3.13")
class PythonPatternsTests(unittest.TestCase):
    def round_trip(self, source, values, expected):
        code = compile(source, "<fixture>", "exec", dont_inherit=True)
        pyc = importlib.util.MAGIC_NUMBER + bytes(12) + marshal.dumps(code)
        result = python_code._decode(pyc, 0, stdlib=True)
        self.assertTrue(result.get("verified"), result.get("note", result.get("error")))
        namespace = {}
        exec(compile(result["source"], "<rebuilt>", "exec"), namespace)
        self.assertEqual([namespace["select"](value) for value in values], expected)

    def test_sequence_guard_literal_and_named_star(self):
        self.round_trip(
            "def select(value):\n"
            "    match value:\n"
            "        case ['x', *tail]:\n"
            "            answer = tail\n"
            "        case [first, last] if first > last:\n"
            "            answer = first - last\n"
            "        case _:\n"
            "            answer = None\n"
            "    return answer\n",
            [("x", 3, 5), (9, 4), (4, 9), [], "xy"],
            [[3, 5], 5, None, None, None],
        )

    def test_mapping_reorders_captures_and_removes_only_matched_keys(self):
        self.round_trip(
            "def select(value):\n"
            "    match value:\n"
            "        case {'left': a, 'right': b, **extra}:\n"
            "            answer = (b, a, extra)\n"
            "        case _:\n"
            "            answer = None\n"
            "    return answer\n",
            [{"left": -1, "right": 5, "x": 2}, {"right": 5}, []],
            [(5, -1, {"x": 2}), None, None],
        )
