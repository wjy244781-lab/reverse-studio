"""Rebuild from the original files without losing edits or changing old records."""

import io
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import uuid

import folder_import
import rebuild
import recovery as core


class RebuildTests(unittest.TestCase):
    main = b'print("original")\n'
    edited = b"from helper import value\nprint(value)\n"
    helper = b"value = 7\n"

    def setUp(self):
        self.work = Path(self.enterContext(TemporaryDirectory())).resolve()
        self.enterContext(patch.object(core, "STORE", self.work / "projects"))

    def save(self, record, name, content):
        folder, meta = record
        rev = core.preview(core.output_file(folder, meta, name))["rev"]
        core.save(folder, meta, name, rev, content)

    def combine(self, record, files, reuse, entry="main.py", scope="all"):
        header = json.dumps(
            dict(
                name="demo",
                baseId=record[1]["id"],
                entry=entry,
                scope=scope,
                reuse=reuse,
                files=[[name, len(content)] for name, content in files.items()],
            )
        ).encode()
        body = header + b"".join(
            data for name, data in files.items() if name not in reuse
        )
        result = folder_import.upload(
            io.BytesIO(body), len(header), len(body), uuid.uuid4().hex
        )
        return core.project(result["id"])

    def test_add_then_change_entry_with_no_upload(self):
        single = core.project(core.import_project("main.py", self.main)["id"])
        before = single[1]["primary"]
        original = core.output_file(*single, before).read_bytes()
        self.save(single, before, self.edited)
        self.assertEqual(rebuild.catalog(*single)["edits"], 1)
        files = {
            "helper.py": self.helper,
            "main.py": self.main,
            "conf/data.txt": b"abc",
        }
        added = self.combine(single, files, ["main.py"])
        folder, meta = added
        name = "scripts/main.py"
        self.assertEqual(meta["rebuild"]["applied"], [name])
        self.assertEqual(meta["rebuild"]["conflicts"], [])
        self.assertEqual((folder / "input/main.py").read_bytes(), self.main)
        self.assertEqual((folder / "baseline" / name).read_bytes(), original)
        self.assertEqual(core.output_file(*added, name).read_bytes(), self.edited)
        self.assertTrue(meta["launch"]["available"], meta["launch"])
        resource = "Resources/conf/data.txt"
        self.save(added, resource, b"edited")
        changed = self.combine(added, files, list(files), entry="helper.py")
        self.assertEqual(changed[1]["entry"], "helper.py")
        self.assertCountEqual(changed[1]["edited"], [name, resource])
        self.assertEqual(core.output_file(*changed, resource).read_bytes(), b"edited")
        self.save(changed, name, original)
        self.assertEqual(changed[1]["edited"], [resource])
        self.assertEqual(core.output_file(*added, name).read_bytes(), self.edited)
        self.assertEqual(core.output_file(*single, before).read_bytes(), self.edited)

    def test_replacement_or_exclusion_keeps_edit_only_in_original(self):
        old = core.project(core.import_project("main.py", self.main)["id"])
        path = old[1]["primary"]
        self.save(old, path, self.edited)
        for replacement, reuse, scope in [
            (b'print("replaced")\n', [], "all"),
            (self.main, ["main.py"], "graph"),
        ]:
            current = self.combine(old, {"main.py": replacement}, reuse, scope=scope)
            self.assertEqual(current[1]["edited"], [])
            self.assertEqual(current[1]["rebuild"]["conflicts"], [path])
            self.assertIn(path, current[1]["warnings"][0])
        self.assertEqual(core.output_file(*old, path).read_bytes(), self.edited)

    def test_reuploaded_entry_with_new_local_import(self):
        old = core.project(core.import_project("main.py", self.main)["id"])
        self.save(
            old, old[1]["primary"], b"from lib.helper import value\nprint(value)\n"
        )
        files = {
            "main.py": self.main,
            "lib/helper.py": self.helper,
            "unused.py": b"pass\n",
        }
        folder, meta = self.combine(old, files, [], scope="linked")
        self.assertEqual(meta["edited"], ["scripts/main.py"])
        self.assertEqual(meta["rebuild"]["reused"], 0)
        self.assertIn("scripts/lib/helper.py", meta["files"])
        self.assertNotIn("scripts/unused.py", meta["files"])
        self.assertTrue(meta["launch"]["available"], meta["launch"])
        self.assertFalse((folder / "pending").exists())
        self.assertEqual((folder / "input/main.py").read_bytes(), self.main)

    def test_minified_script_preserves_edits_across_rename(self):
        original = b"console.log(1);"
        old = core.project(core.import_project("main.min.js", original)["id"])
        self.save(old, old[1]["primary"], b"console.log(require('./lib/value'));\n")
        files = {"main.min.js": original, "lib/value.js": b"module.exports = 2;"}
        folder, meta = self.combine(
            old, files, ["main.min.js"], entry="main.min.js", scope="linked"
        )
        self.assertEqual(meta["edited"], ["scripts/main.min.js"])
        self.assertIn("scripts/lib/value.js", meta["files"])
        self.assertTrue(meta["launch"]["available"], meta["launch"])

    def test_invalid_reuse_is_rejected(self):
        old = core.project(core.import_project("main.py", self.main)["id"])
        for name, size in [
            ("missing.py", 1),
            ("main.py", 0),
            ("../main.py", len(self.main)),
        ]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.combine(old, {name: b"x" * size}, [name], entry=name)
        self.assertEqual(len(core.projects()), 1)
