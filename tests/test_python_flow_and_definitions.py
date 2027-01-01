"""Round-trip independently compiled CPython 3.13 control-flow and definition shapes."""

import sys
from textwrap import dedent
import unittest

from engines import python_bytecode as bytecode


@unittest.skipUnless(sys.version_info[:2] == (3, 13), "requires CPython 3.13 bytecode")
class DefinitionsAndFlow(unittest.TestCase):
    def round_trip(self, source):
        code = compile(
            dedent(source).strip() + "\n", "<fixture>", "exec", dont_inherit=True
        )
        restored = bytecode._stack_candidate(code)
        self.assertTrue(restored, "strictly equivalent source was not recovered")
        original_globals = {}
        recovered_globals = {}
        exec(code, original_globals)
        exec(
            compile(restored, "<recovered>", "exec", dont_inherit=True),
            recovered_globals,
        )
        self.assertEqual(original_globals["result"], recovered_globals["result"])
        return original_globals["result"]

    def test_method_decorators_super_and_class_first_line(self):
        value = self.round_trip("""
            class Base:
                @staticmethod
                def number():
                    return 6
            class Derived(Base):
                @property
                def number(self):
                    return super().number() + 3
            result = (Derived().number, Derived.__firstlineno__)
        """)
        self.assertEqual(value, (9, 5))

    def test_closure_nonlocal_defaults_and_dictionary_call(self):
        value = self.round_trip("""
            def accumulator(seed):
                def step(increment=1, *, weight=2):
                    nonlocal seed
                    seed += increment * weight
                    return seed
                return step
            advance = accumulator(4)
            result = (advance(), advance(increment=2, **{'weight': 3}))
        """)
        self.assertEqual(value, (6, 12))

    def test_while_and_for_else_with_augmented_subscription(self):
        value = self.round_trip("""
            def search(limit):
                counts = [0, 0]
                pos = 0
                while pos < limit and pos < 9:
                    counts[0 if pos % 2 else 1] += 1
                    pos += 1
                for seen in counts:
                    if seen == 1:
                        break
                else:
                    seen = -1
                return seen
            result = search(1), search(5)
        """)
        self.assertEqual(value, (1, -1))

    def test_chained_assignment_evaluates_once(self):
        self.assertEqual(
            self.round_trip("""
            values = [2, 7]
            a = b = c = values.pop()
            result = a, b, c, len(values)
            """),
            (7, 7, 7, 1),
        )

    def test_conditional_return_uses_a_single_expression(self):
        self.assertEqual(
            self.round_trip("""
            def sign(value):
                return 0 if value == 0 else value // abs(value)
            result = (sign(-4), sign(0), sign(5))
        """),
            (-1, 0, 1),
        )
