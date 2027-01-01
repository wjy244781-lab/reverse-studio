"""Reconcile structured C with local prototypes and decoded Windows x64 instructions."""

from collections import defaultdict, deque
from copy import deepcopy
from functools import lru_cache

import capstone as cs
from capstone import x86_const as x86
from pycparser import c_ast as ast, c_generator


def decode_blocks(binary, blocks):
    decoder = cs.Cs(cs.CS_ARCH_X86, cs.CS_MODE_64)
    decoder.detail = True
    instructions = {}
    for address, size in blocks:
        if not size:
            return {}
        blob = bytes(binary.get_content_from_virtual_address(address - binary.imagebase, size))
        items = list(decoder.disasm(blob, address))
        if sum(item.size for item in items) != size:
            return {}
        instructions.update((item.address, item) for item in items)
    return instructions


def adjusts_stack(ins):
    ops = ins.operands
    return (
        ins.mnemonic in {"sub", "add"}
        and len(ops) == 2
        and ops[0].type == x86.X86_OP_REG
        and ops[0].reg == x86.X86_REG_RSP
        and ops[1].type == x86.X86_OP_IMM
    )


def closed_leaf(instructions, entry):
    """Propagate rsp from function entry along every reachable edge of a direct-call-free body."""
    frames = {}
    todo = [(entry, 0)]
    returned = False
    while todo:
        address, offset = todo.pop()
        if address in frames:
            if frames[address] != offset:
                return {}
            continue
        ins = instructions.get(address)
        if ins is None:
            return {}
        frames[address] = offset
        if ins.mnemonic == "ret":
            if ins.operands or offset:
                return {}
            returned = True
            continue
        if any(
            group in ins.groups
            for group in (cs.CS_GRP_CALL, cs.CS_GRP_INT, cs.CS_GRP_IRET, cs.CS_GRP_PRIVILEGE)
        ):
            return {}
        ops = ins.operands
        if adjusts_stack(ins):
            offset += ops[1].imm * (-1 if ins.mnemonic == "sub" else 1)
        else:
            _, writes = ins.regs_access()
            if any(ins.reg_name(reg) in {"spl", "sp", "esp", "rsp"} for reg in writes):
                return {}
        if ins.group(cs.CS_GRP_JUMP):
            if len(ops) != 1 or ops[0].type != x86.X86_OP_IMM:
                return {}
            todo.append((ops[0].imm, offset))
            if ins.mnemonic == "jmp":
                continue
        todo.append((address + ins.size, offset))
    return frames if returned else {}


def ignores_tail_arguments(instructions, entry, arity):
    # The fifth and following Win64 arguments live above the four home slots.
    if arity < 4:
        return False
    frames = closed_leaf(instructions, entry)
    for address, offset in frames.items():
        ins = instructions[address]
        if ins.mnemonic == "ret":
            continue
        for op in ins.operands:
            if op.type == x86.X86_OP_REG and ins.reg_name(op.reg) in {"rsp", "esp", "sp", "spl"}:
                if not adjusts_stack(ins):
                    return False
            if op.type != x86.X86_OP_MEM:
                continue
            if ins.reg_name(op.mem.index) in {"rsp", "esp", "sp"} or op.mem.base == x86.X86_REG_ESP:
                return False
            if op.mem.base == x86.X86_REG_RSP:
                if (
                    ins.mnemonic == "lea"
                    or op.mem.index
                    or offset + op.mem.disp + op.size > 8 * (arity + 1)
                ):
                    return False
    return bool(frames)


REGISTER_ALIASES = (
    {"rcx", "ecx", "cx", "cl", "ch"},
    {"rdx", "edx", "dx", "dl", "dh"},
    {"r8", "r8d", "r8w", "r8b"},
    {"r9", "r9d", "r9w", "r9b"},
)
ARGUMENT_REGISTERS = ("rcx", "rdx", "r8", "r9")


def argument_stores(instructions, entry, index):
    if index >= len(ARGUMENT_REGISTERS):
        return set()
    stores = set()
    for address in closed_leaf(instructions, entry):
        ins = instructions[address]
        if any(ins.reg_name(reg) in REGISTER_ALIASES[index] for reg in ins.regs_access()[1]):
            return set()
        ops = ins.operands
        if ins.mnemonic == "mov" and ops and ops[0].type == x86.X86_OP_MEM:
            mem = ops[0].mem
            if ins.reg_name(mem.base) == ARGUMENT_REGISTERS[index] and not mem.index:
                stores.add((mem.disp, ops[0].size))
    return stores


def nodes(root, kind):
    if isinstance(root, kind):
        yield root
    for _, child in root.children():
        yield from nodes(child, kind)


def named_type(typ, name):
    typ = deepcopy(typ)
    inner = typ
    while not isinstance(inner, ast.TypeDecl):
        inner = inner.type
    inner.declname = name
    return typ


def scalar_names(typ):
    if isinstance(typ, ast.TypeDecl) and isinstance(typ.type, ast.IdentifierType):
        return tuple(typ.type.names)
    return ()


def discarded_argument(expr, variables):
    if isinstance(expr, ast.Constant):
        return True
    decl = variables.get(expr.name) if isinstance(expr, ast.ID) else None
    return bool(decl and scalar_names(decl.type) and "volatile" not in decl.quals)


def repair_calls(functions, machine, addresses):
    by_name = {fn.decl.name: fn for fn in functions}
    dependencies = {}
    callers = defaultdict(set)
    for fn in functions:
        sites = defaultdict(list)
        params = fn.decl.type.args.params if fn.decl.type.args else ()
        variables = {d.name: d for d in (*params, *nodes(fn.body, ast.Decl)) if isinstance(d, ast.Decl)}
        for call in nodes(fn.body, ast.FuncCall):
            if not isinstance(call.name, ast.ID) or call.name.name not in by_name or not call.args:
                continue
            target = by_name[call.name.name]
            formal = target.decl.type.args
            if not formal or any(isinstance(p, ast.EllipsisParam) for p in formal.params):
                continue
            count = len(formal.params)
            actual = call.args.exprs
            if len(actual) > count and all(discarded_argument(e, variables) for e in actual[count:]):
                key = target.decl.name
                if ignores_tail_arguments(machine(key), addresses[key], count):
                    del actual[count:]
            for expr, param in zip(actual, formal.params):
                if isinstance(expr, ast.ID):
                    sites[expr.name].append((expr, param))
        # Propagate a known pointee type only for parameters used exclusively as
        # unmodified arguments to matching local prototypes.
        for param in params:
            if not isinstance(param, ast.Decl):
                continue
            names = scalar_names(param.type)
            forwards = sites[param.name]
            if not forwards or "long" not in names or "double" in names:
                continue
            uses = {id(node) for node in nodes(fn.body, ast.ID) if node.name == param.name}
            if uses != {id(node) for node, _ in forwards}:
                continue
            dependencies[param] = [dest for _, dest in forwards]
            for dest in dependencies[param]:
                callers[dest].add(param)
    generator = c_generator.CGenerator()
    pending = deque(dependencies)
    while pending:
        param = pending.popleft()
        if isinstance(param.type, ast.PtrDecl):
            continue
        targets = dependencies[param]
        if all(isinstance(target.type, ast.PtrDecl) for target in targets):
            types = [named_type(target.type, param.name) for target in targets]
            if len({generator.visit(typ) for typ in types}) == 1:
                param.type = types[0]
                pending.extend(callers[param])


def repair_stores(fn, machine, address):
    params = fn.decl.type.args.params if fn.decl.type.args else ()
    void_pointers = {
        p.name: index
        for index, p in enumerate(params)
        if isinstance(p, ast.Decl) and isinstance(p.type, ast.PtrDecl) and scalar_names(p.type.type) == ("void",)
    }
    if not void_pointers:
        return
    stores = {}
    sizes = {"char": 1, "short": 2, "int": 4, "long": 8}
    for assign in nodes(fn.body, ast.Assignment):
        target = assign.lvalue
        if assign.op != "=" or not isinstance(target, ast.UnaryOp) or target.op != "*":
            continue
        cast = target.expr
        if not isinstance(cast, ast.Cast) or not isinstance(cast.to_type.type, ast.PtrDecl):
            continue
        typ = cast.to_type.type.type
        width = sizes.get(next((n for n in scalar_names(typ) if n in sizes), ""))
        addr = cast.expr
        index = None
        if isinstance(addr, ast.UnaryOp) and addr.op == "&" and isinstance(addr.expr, ast.ArrayRef):
            index = addr.expr.subscript
            if not isinstance(index, ast.Constant) or index.type != "int":
                continue
            addr = addr.expr.name
        if not isinstance(addr, ast.ID) or addr.name not in void_pointers:
            continue
        if addr.name not in stores:
            stores[addr.name] = argument_stores(machine(fn.decl.name), address, void_pointers[addr.name])
        try:
            offset = int(index.value, 0) if index else 0
        except ValueError:
            continue
        if (offset, width) not in stores[addr.name]:
            continue
        if index:
            byte = ast.TypeDecl(None, [], None, ast.IdentifierType(["unsigned", "char"]))
            pointer = ast.Typename(None, [], None, ast.PtrDecl([], byte))
            cast.expr = ast.BinaryOp("+", ast.Cast(pointer, addr), index)
        # An x86 store explicitly retains the low bits of its source operand.
        if not isinstance(assign.rvalue, ast.Constant):
            assign.rvalue = ast.Cast(ast.Typename(None, [], None, named_type(typ, None)), assign.rvalue)


def narrow_stack_slots(fn):
    """Keep the width actually stored and read when angr coalesces a partial local."""
    locals_by_name = {d.name: d for d in nodes(fn.body, ast.Decl) if not d.init}
    writes = defaultdict(list)
    for assign in nodes(fn.body, ast.Assignment):
        store = assign.lvalue
        if assign.op != "=" or not isinstance(store, ast.UnaryOp) or store.op != "*":
            continue
        cast = store.expr
        if not isinstance(cast, ast.Cast) or not isinstance(cast.to_type.type, ast.PtrDecl):
            continue
        addr = cast.expr
        if isinstance(addr, ast.UnaryOp) and addr.op == "&" and isinstance(addr.expr, ast.ID):
            writes[addr.expr.name].append((assign, addr.expr, cast.to_type.type.type))
    for name, items in writes.items():
        decl = locals_by_name.get(name)
        if not decl or "long" not in scalar_names(decl.type) or "double" in scalar_names(decl.type):
            continue
        typ = items[0][2]
        names = scalar_names(typ)
        if "int" not in names or any(scalar_names(t) != names for _, _, t in items):
            continue
        uses = {id(node) for node in nodes(fn.body, ast.ID) if node.name == name}
        low_bits = {
            id(cast.expr)
            for cast in nodes(fn.body, ast.Cast)
            if isinstance(cast.expr, ast.ID)
            and cast.expr.name == name
            and scalar_names(cast.to_type.type) == names
        }
        if not low_bits or uses != low_bits | {id(node) for _, node, _ in items}:
            continue
        decl.type = named_type(typ, name)
        for assign, node, _ in items:
            assign.lvalue = node


def refine(binary, records, addresses, functions):
    by_addr = {int(record["address"], 16): record.get("blocks", []) for record in records}

    @lru_cache(maxsize=16)
    def machine(name):
        return decode_blocks(binary, by_addr.get(addresses[name], []))

    repair_calls(functions, machine, addresses)
    for fn in functions:
        repair_stores(fn, machine, addresses[fn.decl.name])
        narrow_stack_slots(fn)
