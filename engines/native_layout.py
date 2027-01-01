"""Normalize integer and opaque-pointer record layouts from angr's structured C."""

from collections import defaultdict
from dataclasses import dataclass
import re

from pycparser import c_ast as ast, c_generator


@dataclass(frozen=True)
class Field:
    offset: int
    size: int
    count: int
    kind: str
    spelling: str


def member(decl):
    if (
        not re.fullmatch(r"(?:field|padding)_[a-fA-F0-9]+", decl.name or "")
        or decl.bitsize
    ):
        raise ValueError("结构体含有未识别字段或位域。")
    offset = int(decl.name.split("_")[1], 16)
    typ, count = decl.type, 1
    if isinstance(typ, ast.ArrayDecl) and isinstance(typ.dim, ast.Constant):
        count = int(typ.dim.value, 0)
        typ = typ.type
    if count <= 0:
        raise ValueError("结构体数组长度不明确。")
    if (
        isinstance(typ, ast.PtrDecl)
        and isinstance(typ.type, ast.TypeDecl)
        and isinstance(typ.type.type, ast.IdentifierType)
        and typ.type.type.names == ["void"]
    ):
        size, kind, spelling = 8, "ptr", "void *"
    elif isinstance(typ, ast.TypeDecl) and isinstance(typ.type, ast.IdentifierType):
        names = typ.type.names
        base = [x for x in names if x not in {"unsigned", "signed"}]
        sizes = {
            ("char",): 1,
            ("short",): 2,
            ("int",): 4,
            ("long",): 8,
            ("long", "long"): 8,
        }
        size = sizes.get(tuple(base), 0)
        if not size:
            raise ValueError("结构体字段宽度无法确定。")
        kind = "pad" if decl.name.startswith("padding_") else "int"
        spelling = ("uint" if "unsigned" in names else "int") + str(size * 8) + "_t"
    else:
        raise ValueError("结构体字段类型需要人工确认。")
    return Field(offset, size, count, kind, spelling)


def record_fields(typedef):
    if not (
        isinstance(typedef.type, ast.TypeDecl)
        and isinstance(typedef.type.type, ast.Struct)
        and typedef.type.type.decls
        and re.fullmatch(r"st_[a-fA-F0-9]+_\d+", typedef.name)
    ):
        raise ValueError("遇到暂不支持的类型声明。")
    fields = [member(d) for d in typedef.type.type.decls]
    end = 0
    for field in fields:
        if field.offset != end or field.offset % field.size:
            raise ValueError("结构体字段重叠、不连续或未自然对齐。")
        end += field.size * field.count
    return fields


def indexed_field(node):
    addr = node.name
    if not isinstance(addr, ast.UnaryOp) or addr.op != "&":
        return None
    ref = addr.expr
    if (
        isinstance(ref, ast.StructRef)
        and ref.type == "->"
        and isinstance(ref.name, ast.ID)
    ):
        return ref
    return None


class Indexed(ast.NodeVisitor):
    def __init__(self):
        self.accesses = set()

    def visit_ArrayRef(self, node):
        ref = indexed_field(node)
        if ref is not None:
            self.accesses.add((ref.name.name, ref.field.name))
        self.generic_visit(node)


def parameter_types(fn):
    result = {}
    for param in fn.decl.type.args.params if fn.decl.type.args else ():
        typ = param.type
        if (
            isinstance(typ, ast.PtrDecl)
            and isinstance(typ.type, ast.TypeDecl)
            and isinstance(typ.type.type, ast.IdentifierType)
        ):
            result[param.name] = " ".join(typ.type.type.names)
    return result


class Layouts:
    def __init__(self, declarations, functions):
        self.records = {d.name: record_fields(d) for d in declarations}
        self.names = {}
        self.members = {}
        self.arrays = set()
        self.lines = []
        self.checks = []
        self.inferred = []
        groups = defaultdict(list)
        indexed = set()
        for fn in functions:
            visitor = Indexed()
            visitor.visit(fn)
            params = parameter_types(fn)
            indexed.update((params.get(var), field) for var, field in visitor.accesses)
        for name, fields in self.records.items():
            key = tuple((f.offset, f.size, f.count, f.kind) for f in fields)
            groups[key].append(name)
        for names in groups.values():
            self._group(names, indexed)

    def _group(self, names, indexed):
        alias = f"RecoveredLayout{1 + len(self.inferred)}"
        self.names.update({n: alias for n in names})
        rows = self.records[names[0]]
        body = []
        i = 0
        while i < len(rows):
            field = rows[i]
            raw = f"{'padding' if field.kind == 'pad' else 'field'}_{field.offset:x}"
            visible = f"member_{field.offset:x}" if field.kind != "pad" else raw
            count = field.count
            # Indexed scalar plus a padding run ending at a known next field
            # gives an element width and a candidate bounded array.
            make_array = (
                field.kind == "int"
                and count == 1
                and i + 2 < len(rows)
                and rows[i + 1].kind == "pad"
                and rows[i + 1].size == 1
                and (rows[i + 2].offset - field.offset) % field.size == 0
                and any((name, raw) in indexed for name in names)
            )
            if make_array:
                count = (rows[i + 2].offset - field.offset) // field.size
            variants = {self.records[n][i].spelling for n in names}
            union = len(variants) > 1
            if union:
                body.append("    union {")
            for spelling in sorted(variants):
                n = (
                    visible + ("_signed" if spelling.startswith("int") else "_unsigned")
                    if union
                    else visible
                )
                body.append(
                    ("        " if union else "    ")
                    + f"{spelling} {n}"
                    + (f"[{count}]" if count > 1 else "")
                    + ";"
                )
                self.checks.append(
                    f'RECOVERED_ASSERT(offsetof({alias}, {n}) == {field.offset}, "member {n}");'
                )
                for owner in names:
                    if self.records[owner][i].spelling == spelling:
                        self.members[(owner, raw)] = n
                        if make_array:
                            self.arrays.add((owner, raw))
            if union:
                body.append("    };")
            i += 2 if make_array else 1
        self.lines += [f"typedef struct {alias} {{", *body, f"}} {alias};", ""]
        self.inferred.append(dict(name=alias, sourceTypes=names))


class SourceGenerator(c_generator.CGenerator):
    def __init__(self, layouts):
        super().__init__()
        self.layouts = layouts
        self.parameters = {}

    def visit_IdentifierType(self, node):
        if len(node.names) == 1 and node.names[0] in self.layouts.names:
            return self.layouts.names[node.names[0]]
        # angr's AMD64 type model uses 64-bit long. Windows C uses 32-bit long.
        if node.names.count("long") == 1 and "double" not in node.names:
            return "uint64_t" if "unsigned" in node.names else "int64_t"
        return super().visit_IdentifierType(node)

    def visit_FuncDef(self, node):
        self.parameters = parameter_types(node)
        return super().visit_FuncDef(node)

    def visit_StructRef(self, node):
        key = self.parameters.get(getattr(node.name, "name", None)), node.field.name
        if key not in self.layouts.members:
            raise ValueError("结构体访问无法关联到已知的参数类型。")
        text = f"{self.visit(node.name)}{node.type}{self.layouts.members[key]}"
        return text + "[0]" if key in self.layouts.arrays else text

    def visit_ArrayRef(self, node):
        ref = indexed_field(node)
        if ref is not None:
            key = self.parameters.get(ref.name.name), ref.field.name
            if key in self.layouts.arrays:
                return f"{ref.name.name}->{self.layouts.members[key]}[{self.visit(node.subscript)}]"
            if key in self.layouts.members:
                raise ValueError("索引字段缺少足够信息来确定数组范围。")
        return super().visit_ArrayRef(node)
