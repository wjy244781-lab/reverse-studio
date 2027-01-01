"""Re-evaluate saved source, independently of the original import graph."""

from pathlib import Path
import shutil
import tempfile
import unittest

from runtime import scripts


class EntryTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.source = self.root / "scripts"
        self.source.mkdir()

    def plan(self, name, code, old_edges=()):
        (self.source / name).write_text(code, encoding="utf-8")
        entry = "scripts/" + name
        graph = {
            "entry": name,
            "modules": [
                {
                    "path": name,
                    "root": "scripts",
                    "format": "Python" if name.endswith(".py") else "JavaScript",
                    "primary": entry,
                    "distance": 0,
                }
            ],
            "edges": list(old_edges),
        }
        files = [f.relative_to(self.root).as_posix() for f in self.root.rglob("*") if f.is_file()]
        return scripts.plan(self.root, {"folderGraph": graph, "files": files, "primary": entry})

    def test_python_saved_imports_and_syntax(self):
        stale = [{"kind": "script", "from": "main.py", "status": "missing", "name": "old"}]
        plan = self.plan("main.py", "import json, imaginary_pkg\nprint(1)", stale)
        self.assertIn("imaginary_pkg", plan["notes"][0])
        self.assertNotIn("json", plan["notes"][0])
        with self.assertRaisesRegex(ValueError, "只有定义"):
            self.plan("main.py", "CONST = 7\nclass Invoice: pass")
        (self.source / "lib.py").write_text("return 3")
        with self.assertRaisesRegex(ValueError, "lib.py"):
            self.plan("main.py", "import lib\nprint(lib)")
        (self.source / "app").mkdir()
        with self.assertRaisesRegex(ValueError, "missing"):
            self.plan("app/main.py", "from .missing import fn\nfn()")

    @unittest.skipUnless(shutil.which("node"), "Requires Node.js")
    def test_node_browser_and_library_entries(self):
        for source in (
            "export const sum = (a,b)=>a+b",
            "module.exports = { sum(a,b){ return a+b } }",
            "exports.add = x => x + 1",
        ):
            with self.subTest(source=source), self.assertRaisesRegex(ValueError, "只有定义"):
                self.plan("entry.js", source)
        for source in ("document.body.innerText='test'", "function main(){window.alert('test')} main()"):
            with self.subTest(source=source), self.assertRaisesRegex(ValueError, "浏览器"):
                self.plan("entry.js", source)
        self.plan("entry.js", "const window = { x: 1 }; console.log(window.x);")
        self.plan("entry.js", "if(typeof window !== 'undefined') window.alert(1);else console.log(2)")

    @unittest.skipUnless(shutil.which("node"), "Requires Node.js")
    def test_node_saved_dependencies_and_syntax(self):
        stale = [{"kind": "script", "from": "entry.ts", "status": "missing", "name": "./old"}]
        code = "import {sum} from './util.js'; import type {T} from './types'; console.log(sum(2))"
        with self.assertRaisesRegex(ValueError, "util.js"):
            self.plan("entry.ts", code)
        helper = self.source / "util.ts"
        helper.write_text("export const sum = ;")
        with self.assertRaisesRegex(ValueError, "util.ts"):
            self.plan("entry.ts", code)
        helper.write_text(
            "import path from 'node:path';import dep from '@scope/dep/client';export const sum = x => dep(x)"
        )
        plan = self.plan("entry.ts", code, stale)
        self.assertIn("@scope/dep", plan["notes"][0])
        self.assertNotIn("path", plan["notes"][0])
        self.assertTrue(plan["typescript"])
