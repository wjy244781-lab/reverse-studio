"""Exercise Win64 prototype rules on small direct-call and memory-access fixtures."""

from pathlib import Path
import sys
import unittest


PACKAGES = Path(__file__).resolve().parents[1] / ".tools/native/python"


@unittest.skipUnless((PACKAGES / "capstone").is_dir(), "requires native recovery tools")
class Win64ABITests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        sys.path.insert(0, str(PACKAGES))
        try:
            from engines import native_abi
            import capstone
            from pycparser import CParser, c_generator
        finally:
            sys.path.remove(str(PACKAGES))
        cls.abi = native_abi
        cls.decoder = capstone.Cs(capstone.CS_ARCH_X86, capstone.CS_MODE_64)
        cls.decoder.detail = True
        cls.parser = CParser()
        cls.generate = c_generator.CGenerator().visit

    def decode(self, hex_bytes):
        return {i.address: i for i in self.decoder.disasm(bytes.fromhex(hex_bytes), 0x1000)}

    def test_stack_arguments_and_escaping_frame(self):
        ignores = self.abi.ignores_tail_arguments
        # sub rsp, 24; read original home slot +32; add rsp, 24; ret
        self.assertTrue(ignores(self.decode("48 83 ec 18 8b 44 24 38 48 83 c4 18 c3"), 0x1000, 4))
        self.assertFalse(ignores(self.decode("8b 44 24 28 c3"), 0x1000, 4))  # fifth argument
        self.assertFalse(ignores(self.decode("48 01 e0 c3"), 0x1000, 4))  # add rax,rsp
        self.assertFalse(ignores(self.decode("75 04 c3"), 0x1000, 4))  # missing branch target

    def test_store_width_and_pointer_reassignment(self):
        stores = self.abi.argument_stores
        self.assertEqual(stores(self.decode("89 41 04 c3"), 0x1000, 0), {(4, 4)})
        self.assertEqual(stores(self.decode("89 d1 89 41 04 c3"), 0x1000, 0), set())

    def test_conflicting_forwarded_types(self):
        tree = self.parser.parse(
            "void read_i(int *p) {} void read_s(short *p) {}"
            "void forward(long long p) {read_i(p); read_s(p);}"
        )
        self.abi.repair_calls(tree.ext, None, {})
        self.assertIn("long long p", self.generate(tree.ext[-1].decl))

    def test_forwarded_pointer_through_multiple_wrappers(self):
        tree = self.parser.parse(
            "void outer(long long p) {middle(p);} void middle(long long q) {inner(q);}"
            "void inner(short *s) {}"
        )
        self.abi.repair_calls(tree.ext, None, {})
        self.assertIn("short *p", self.generate(tree.ext[0].decl))
        self.assertIn("short *q", self.generate(tree.ext[1].decl))

    def test_partial_stack_slot(self):
        tree = self.parser.parse(
            "int f(void) {long long slot; *(unsigned int *)&slot = 7; return (unsigned int)slot;}"
            "int g(void) {long long slot; *(unsigned int *)&slot = 7; return slot >> 40;}"
        )
        for fn in tree.ext:
            self.abi.narrow_stack_slots(fn)
        self.assertIn("unsigned int slot", self.generate(tree.ext[0]))
        self.assertIn("long long slot", self.generate(tree.ext[1]))
