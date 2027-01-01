import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

from engines import native_limits


class NativeFunctionLimits(unittest.TestCase):
    def test_size_and_count_boundaries(self):
        small = SimpleNamespace(size=1)
        exact = SimpleNamespace(size=100_000_000)
        large = SimpleNamespace(size=100_000_001)
        selected, oversized = native_limits.select_functions(
            [large, small, exact, *([small] * 10_000), large]
        )
        self.assertEqual(len(selected), 10_000)
        self.assertIs(selected[1], exact)
        self.assertEqual(oversized, [large, large])

    def test_empty_output_is_not_advertised_as_recovered_source(self):
        with TemporaryDirectory() as tmp:
            out = Path(tmp)
            (out / "analysis").mkdir()
            (out / "src").mkdir()
            code = out / "src/recovered.c"
            code.touch()
            (out / "analysis" / native_limits.LOG).write_text(
                '{"action":"plan","found":1,"selected":0,"oversized":1,"overLimit":0}\n'
                '{"action":"finished"}\n',
                encoding="utf8",
            )
            stats = native_limits.finalise(out)
            self.assertEqual((stats["generated"], stats["oversized"]), (0, 1))
            self.assertFalse(code.exists())

    def test_interruption_recovers_only_completed_functions(self):
        with TemporaryDirectory() as tmp:
            out = Path(tmp)
            (out / "analysis").mkdir()
            (out / "src").mkdir()
            code = out / "src/recovered.c"
            code.write_bytes(b"good\nunfinished")
            events = [
                dict(action="plan", found=4, selected=3, oversized=1, overLimit=0),
                dict(action="start"),
                dict(action="written", end=5),
                dict(action="start"),
                dict(action="failed"),
                dict(action="start"),
            ]
            (out / "analysis" / native_limits.LOG).write_bytes(
                b"".join(json.dumps(e).encode() + b"\n" for e in events) + b'{"action"'
            )
            stats = native_limits.finalise(out, "time limit")
            self.assertEqual(code.read_bytes(), b"good\n")
            self.assertEqual((stats["attempted"], stats["generated"], stats["failed"]), (3, 1, 1))
            self.assertFalse(stats["complete"])
