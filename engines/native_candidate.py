"""Generate C candidates from the structured decompiler AST in an isolated process."""

from pathlib import Path
import json
import re
import sys

if __name__ == "__main__":
    sys.path.insert(
        0, str(Path(__file__).resolve().parents[1] / ".tools/native/python")
    )
    sys.path.insert(0, str(Path(__file__).resolve().parent))

import lief
from pycparser import CParser, c_ast as ast
from native_layout import Layouts, SourceGenerator
from function_limits import MAX_FUNCTIONS
import native_abi


def exports(binary):
    if (
        not binary
        or binary.header.machine.name != "AMD64"
        or not binary.header.has_characteristic(binary.header.CHARACTERISTICS.DLL)
    ):
        raise ValueError("目前可构建目标为 Windows x64 原生 DLL。")
    if binary.optional_header.addressof_entrypoint or binary.has_tls:
        raise ValueError("DLL 含入口初始化或线程局部状态，尚需恢复初始化过程。")
    if (
        binary.has_imports
        or binary.has_delay_imports
        or any(
            s.virtual_size and s.has_characteristic(s.CHARACTERISTICS.MEM_WRITE)
            for s in binary.sections
        )
    ):
        raise ValueError("DLL 含导入依赖或模块级可写状态。")
    if not binary.has_exports:
        raise ValueError("DLL 未提供可用的导出函数。")
    result = {}
    table = binary.get_export()
    if table.names_addr_table_cnt > MAX_FUNCTIONS:
        raise ValueError(f"导出函数数量超过候选工程的 {MAX_FUNCTIONS} 函数上限。")
    for entry in table.entries:
        addr = entry.address
        section = binary.section_from_rva(addr)
        if (
            entry.is_forwarded
            or not section
            or not section.has_characteristic(section.CHARACTERISTICS.MEM_EXECUTE)
            or not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{0,180}", entry.name or "")
            or entry.name in result
            or not 0 < entry.ordinal <= 65535
        ):
            raise ValueError("导出表含数据、转发、序号导出或需要专用 ABI 的名称。")
        result[entry.name] = {
            "name": entry.name,
            "ordinal": entry.ordinal,
            "address": binary.imagebase + addr,
        }
    if not result:
        raise ValueError("DLL 的具名代码导出为空。")
    return result


def source_functions(code, by_name):
    sections = re.split(r"^/\* (0x[0-9a-fA-F]+) \*/[ \t]*\r?$", code, flags=re.M)
    positions = {
        int(sections[i], 16): sections[i + 1] for i in range(1, len(sections), 2)
    }
    functions = []
    types = []
    parser = CParser()
    for name, addr in by_name.items():
        if addr not in positions:
            raise ValueError(f"依赖函数 {name} 未恢复。")
        source = re.sub(r"/\*[\s\S]*?\*/|//[^\n]*", " ", positions[addr])
        if re.search(r"[#\\\"']|__\w|_Pragma|\basm\b|%:|\?\?", source):
            raise ValueError(f"{name} 使用了尚不支持的指令、字符串或编译器扩展。")
        tree = parser.parse(source)
        definitions = [n for n in tree.ext if isinstance(n, ast.FuncDef)]
        if len(definitions) != 1 or definitions[0].decl.name != name:
            raise ValueError(f"函数 {name} 的原型与符号不一致。")
        functions.extend(definitions)
        for d in tree.ext:
            if isinstance(d, ast.Typedef):
                types.append(d)
            elif not isinstance(d, ast.FuncDef):
                raise ValueError("函数外的数据或声明需要重建。")
    if len({d.name for d in types}) != len(types):
        raise ValueError("重复的候选类型名称。")
    return types, functions


def closure(records, wanted):
    index = {int(x["address"], 16): x for x in records}
    functions = {}
    pending = [item["address"] for item in wanted.values()]
    while pending:
        addr = pending.pop()
        record = index.get(addr)
        if not record:
            raise ValueError(f"调用目标 {addr:#x} 缺少目录内函数定义。")
        name = record["name"]
        if name in functions:
            if functions[name] != addr:
                raise ValueError("存在同名不同地址的调用目标。")
            continue
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{0,180}", name):
            raise ValueError("存在非 C 标识符的依赖函数。")
        functions[name] = addr
        pending.extend(int(c, 16) for c in record["calls"])
    if any(functions.get(name) != item["address"] for name, item in wanted.items()):
        raise ValueError("导出符号与反编译函数地址不一致。")
    return functions


class Calls(ast.NodeVisitor):
    def __init__(self, functions):
        self.functions = functions

    def visit_FuncCall(self, node):
        if not isinstance(node.name, ast.ID) or node.name.name not in self.functions:
            raise ValueError("存在未解析的间接调用或外部调用。")
        self.generic_visit(node)

    def visit_Cast(self, node):
        if (
            isinstance(node.to_type.type, ast.PtrDecl)
            and isinstance(node.expr, ast.Constant)
            and node.expr.value not in {"0", "0U", "0L"}
        ):
            raise ValueError("函数中包含需要重定位或外部资源的指针常量。")
        self.generic_visit(node)


def generate(src, out, directory):
    lief.logging.disable()
    with src.open("rb") as stream:
        binary = lief.PE.parse(stream)
    wanted = exports(binary)
    records = out / "analysis/functions.json"
    code = out / "src/recovered.c"
    if not records.is_file() or not code.is_file():
        raise ValueError("分析尚未生成函数清单及代码。")
    catalog = json.loads(records.read_bytes())
    functions_by_name = closure(catalog, wanted)
    types, functions = source_functions(code.read_text("utf8"), functions_by_name)
    native_abi.refine(binary, catalog, functions_by_name, functions)
    layouts = Layouts(types, functions)
    generator = SourceGenerator(layouts)
    header = [
        "/* Inferred Windows x64 C ABI. Check types against a known caller. */",
        "#ifndef RECOVERED_LIBRARY_H",
        "#define RECOVERED_LIBRARY_H",
        "#include <stdint.h>",
        "#include <stddef.h>",
        "#ifdef __cplusplus",
        'extern "C" {',
        "#define RECOVERED_ASSERT static_assert",
        "#else",
        "#define RECOVERED_ASSERT _Static_assert",
        "#endif",
        "",
        *layouts.lines,
        *layouts.checks,
        "",
    ]
    private = []
    bodies = []
    calls = Calls(functions_by_name)
    for fn in functions:
        calls.visit(fn)
        decl = generator.visit(fn.decl)
        if fn.decl.name in wanted:
            header.append(decl + ";")
        else:
            private.append("static " + decl + ";")
        bodies.append(
            ("" if fn.decl.name in wanted else "static ") + generator.visit(fn)
        )
    header += [
        "",
        "#undef RECOVERED_ASSERT",
        "#ifdef __cplusplus",
        "}",
        "#endif",
        "#endif",
        "",
    ]
    (directory / "recovered.h").write_text("\n".join(header), encoding="utf8")
    (directory / "recovered.c").write_text(
        "\n".join(['#include "recovered.h"', *private, "", *bodies]), encoding="utf8"
    )
    definitions = ["EXPORTS", *[f"  {n} @{r['ordinal']}" for n, r in wanted.items()]]
    (directory / "exports.def").write_text(
        "\n".join(definitions) + "\n", encoding="ascii"
    )
    return {
        "exports": list(wanted.values()),
        "layouts": layouts.inferred,
        "functions": len(functions),
    }


if __name__ == "__main__":
    try:
        report = generate(*(Path(p) for p in sys.argv[1:]))
    except Exception as exc:
        report = {"reason": f"{exc!s}"[:450] or type(exc).__name__}
    print(json.dumps(report, ensure_ascii=True))
