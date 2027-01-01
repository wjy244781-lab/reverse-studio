import asyncio
import sys
import unittest

from engines import python_bytecode


@unittest.skipUnless(sys.version_info[:2] == (3, 13), "CPython 3.13 bytecode")
class IteratorAndCleanupTests(unittest.TestCase):
    def recover(self, program):
        original = compile(program, "fixture.py", "exec", dont_inherit=True)
        source = python_bytecode._stack_candidate(original)
        self.assertTrue(source)
        recovered = {}
        exec(compile(source, "restored.py", "exec"), recovered)
        return recovered

    def test_nested_and_filtered_comprehensions(self):
        recovered = self.recover(
            "def totals(rows):\n    return [sum(x * y for x, y in row if x > 0) for row in rows]\n"
        )
        self.assertEqual(recovered["totals"]([[], [(2, 3), (-2, 5)], [(4, -1)]]), [0, 6, -4])

    def test_yield_from_and_async_iteration(self):
        recovered = self.recover(
            "def values(items):\n"
            "    yield from items\n"
            "    yield 9\n"
            "async def feed(items):\n"
            "    for item in items:\n"
            "        yield item\n"
            "async def collect(items):\n"
            "    return [item async for item in feed(items)]\n"
        )
        self.assertEqual(list(recovered["values"]((1, 2))), [1, 2, 9])
        self.assertEqual(asyncio.run(recovered["collect"]([3, -4])), [3, -4])

    def test_except_else_finally_on_normal_and_exceptional_paths(self):
        recovered = self.recover(
            "from io import StringIO\n"
            "def parse(text):\n"
            "    events = []\n"
            "    with StringIO(text) as stream:\n"
            "        raw = stream.read()\n"
            "    try:\n"
            "        value = int(raw)\n"
            "    except ValueError as error:\n"
            "        value = len(error.args)\n"
            "    else:\n"
            "        events.append('number')\n"
            "    finally:\n"
            "        events.append('done')\n"
            "    return value, events, stream.closed\n"
        )
        self.assertEqual(recovered["parse"]("27"), (27, ["number", "done"], True))
        self.assertEqual(recovered["parse"]("bad"), (1, ["done"], True))
