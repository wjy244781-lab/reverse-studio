"""Read and compare one bytecode module in a short-lived subprocess."""

import ast
import dis
import importlib.util
import io
import json
import marshal
from pathlib import Path
import sys
from types import CodeType


TOOLS = Path(__file__).resolve().parents[1] / ".tools/python"
sys.path.insert(0, str(TOOLS))
# The standalone worker runs with -I, which omits its source directory.
if __package__:
    from . import python_limits, python_stack
else:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import python_limits
    import python_stack

pycdecompiler = None
if "--stdlib" not in sys.argv:
    try:
        import pycdecompiler

        pycdecompiler.backend_version()
    except (ImportError, OSError):
        pycdecompiler = None


class _Assembly(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 4 << 20:
            raise OverflowError
        return super().write(text)


def _straight_line(code, indent=""):
    """Small stdlib fallback. Discard the candidate on any unsupported instruction."""
    stack = []
    lines = []
    for instruction in dis.get_instructions(code):
        op = instruction.opname
        value = instruction.argval
        if op in {"RESUME", "NOP", "PRECALL", "PUSH_NULL", "EXTENDED_ARG"}:
            continue
        if op in {"LOAD_CONST", "LOAD_SMALL_INT"}:
            stack.append(value if isinstance(value, CodeType) else repr(value))
        elif op in {"LOAD_NAME", "LOAD_GLOBAL", "LOAD_FAST", "LOAD_FAST_BORROW"}:
            stack.append(value)
        elif op in {"LOAD_FAST_LOAD_FAST", "LOAD_FAST_BORROW_LOAD_FAST_BORROW"}:
            stack.extend(value)
        elif op == "BINARY_OP":
            right, left = stack.pop(), stack.pop()
            stack.append(f"({left} {instruction.argrepr} {right})")
        elif op == "CALL":
            if not 0 <= value < len(stack):
                raise ValueError
            args = [stack.pop() for _ in range(value)]
            stack.append(f"{stack.pop()}({', '.join(reversed(args))})")
        elif op == "POP_TOP":
            lines.append(indent + stack.pop())
        elif op == "MAKE_FUNCTION" and not instruction.arg:
            if not isinstance(stack[-1], CodeType):
                raise ValueError
        elif op in {"STORE_NAME", "STORE_FAST"}:
            expr = stack.pop()
            if isinstance(expr, CodeType):
                params = ", ".join(expr.co_varnames[: expr.co_argcount])
                lines.append(f"{indent}def {value}({params}):")
                lines.extend(_straight_line(expr, indent + "    "))
            else:
                lines.append(f"{indent}{value} = {expr}")
        elif op in {"RETURN_VALUE", "RETURN_CONST"}:
            expr = stack.pop() if op == "RETURN_VALUE" else repr(value)
            if indent and (expr != "None" or not lines):
                lines.append(f"{indent}return {expr}")
        else:
            raise ValueError
    return lines


def _matches(original, rebuilt):
    # Generated source loses file names and exact line numbers. Compare instructions,
    # exception ranges, bindings, constants and nested functions instead.
    attributes = (
        "co_code",
        "co_names",
        "co_varnames",
        "co_freevars",
        "co_cellvars",
        "co_argcount",
        "co_posonlyargcount",
        "co_kwonlyargcount",
        "co_flags",
        "co_name",
        "co_qualname",
        "co_exceptiontable",
    )
    if any(
        getattr(original, key, None) != getattr(rebuilt, key, None)
        for key in attributes
    ):
        return False
    if len(original.co_consts) != len(rebuilt.co_consts):
        return False
    for left, right in zip(original.co_consts, rebuilt.co_consts):
        if type(left) is not type(right):
            return False
        if isinstance(left, CodeType):
            if not _matches(left, right):
                return False
        elif marshal.dumps(left, 4) != marshal.dumps(right, 4):
            return False
    return True


_UNSUPPORTED = (
    ValueError,
    TypeError,
    IndexError,
    KeyError,
    SyntaxError,
    RecursionError,
    AttributeError,
)


def _stack_candidate(code):
    try:
        candidate = python_stack.source(python_stack.Reader(code).statements())
        if _matches(code, compile(candidate, "<recovered>", "exec", dont_inherit=True)):
            return candidate
    except _UNSUPPORTED:
        pass
    return ""


def _verified_functions(code, plan):
    """A failed module may still contain independently recoverable top-level def bodies."""
    result = []
    if id(code) in plan.blocked or sys.version_info[:2] != (3, 13):
        return result
    from itertools import tee, islice

    ops = (ins for ins in dis.get_instructions(code) if ins.opname != "EXTENDED_ARG")
    first, second, third = tee(ops, 3)
    recovered = set()
    for begin, make, store in zip(
        first, islice(second, 1, None), islice(third, 2, None)
    ):
        fn = begin.argval
        if not (
            begin.opname == "LOAD_CONST"
            and isinstance(fn, CodeType)
            and make.opname == "MAKE_FUNCTION"
            and store.opname == "STORE_NAME"
            and store.argval == fn.co_name
            and fn.co_qualname == fn.co_name
            and id(fn) not in plan.unsafe_trees
            and id(fn) not in recovered
        ):
            continue
        try:
            text = python_stack.source([python_stack.function_node(fn)])
            replay = compile(text, "<recovered>", "exec", dont_inherit=True)
            nested = next(
                (c for c in replay.co_consts if isinstance(c, CodeType)), None
            )
            if nested and _matches(fn, nested):
                recovered.add(id(fn))
                result.append(
                    {"name": fn.co_name, "line": fn.co_firstlineno, "source": text}
                )
        except _UNSUPPORTED:
            continue
    return result


def _repair_return(tree):
    # Some CPython 3.13 branches render as "if condition: pass" followed by
    # an unconditional return. Only accept the changed form after recompilation.
    changed = False
    for node in ast.walk(tree):
        body = getattr(node, "body", None)
        if not isinstance(body, list):
            continue
        for index in range(len(body) - 2, -1, -1):
            branch = body[index]
            if (
                isinstance(branch, ast.If)
                and not branch.orelse
                and len(branch.body) == 1
                and isinstance(branch.body[0], ast.Pass)
                and isinstance(body[index + 1], ast.Return)
            ):
                branch.body[0] = body.pop(index + 1)
                changed = True
    return changed


def _check_source(text, code):
    try:
        compiled = compile(text, "<recovered>", "exec", dont_inherit=True)
    except (SyntaxError, ValueError, TypeError):
        return text, False, False, "语法检查失败，已保存反编译片段"
    if code is None:
        return text, True, False, "已通过本机语法检查，需同版本 Python 比对字节码"
    if _matches(code, compiled):
        return text, True, True, ""
    tree = ast.parse(text)
    if _repair_return(tree):
        repaired = ast.unparse(tree) + "\n"
        if _matches(code, compile(repaired, "<recovered>", "exec", dont_inherit=True)):
            return repaired, True, True, ""
    return text, True, False, "重新编译的字节码有差异，请核对控制流及常量"


def _read(data, packed):
    if packed:
        version = divmod(packed, 100 if packed >= 100 else 10)
        payload = data
    else:
        if len(data) < 9 or data[2:4] != b"\r\n":
            raise ValueError("无效的 .pyc 文件头")
        if data[:4] == importlib.util.MAGIC_NUMBER:
            version = sys.version_info[:2]
        elif pycdecompiler:
            version = pycdecompiler.get_magic_version(
                int.from_bytes(data[:4], "little")
            )
        else:
            raise ValueError("跨版本反编译需要安装 Decompyle++")
        header = 16 if version >= (3, 7) else 12 if version >= (3, 3) else 8
        payload = data[header:]
    if not payload or payload[0] & 0x7F != ord("c"):
        raise ValueError("缺少 Python 代码对象")
    code = None
    if version == sys.version_info[:2]:
        code = marshal.loads(payload)
        if not isinstance(code, CodeType):
            raise ValueError("字节码格式异常")
    return version, payload, code


def _recover(data, packed):
    version, payload, code = _read(data, packed)
    source = assembly = note = ""
    engine = "CPython dis"
    verified = syntax = False
    plan = python_limits.FunctionPlan(code) if code is not None else None
    if plan is None:
        # A CPython 3.x marshal stream uses 'c' for each distinct code object;
        # 0xe3 is the same tag with FLAG_REF. Data bytes can overcount these
        # tags, while references to earlier objects do not add new bodies.
        count_bound = (
            payload.count(b"c") + payload.count(b"\xe3")
            if version[0] == 3
            else len(payload)
        )
        bounds = dict(
            measured=False,
            maxFunctions=python_limits.MAX_FUNCTIONS,
            maxFunctionBytes=python_limits.MAX_FUNCTION_BYTES,
            functionCountUpperBound=count_bound,
            functionSizeUpperBound=len(payload),
        )
    if plan is None and (
        count_bound > python_limits.MAX_FUNCTIONS
        or len(payload) > python_limits.MAX_FUNCTION_BYTES
    ):
        version_name = ".".join(map(str, version))
        message = f"需要 CPython {version_name} 测量各函数的字节码长度和数量。"
        return dict(
            engine="CPython 版本识别",
            version=version_name,
            source="",
            functions=[],
            assembly="",
            verified=False,
            syntax=False,
            note=message,
            limits={**bounds, "reason": message},
        )
    if code is not None:
        stream = _Assembly()
        try:
            if plan.blocked:
                for body in (*plan.selected, *plan.containers):
                    stream.write(f"\n# {getattr(body, 'co_qualname', body.co_name)}\n")
                    dis.dis(body, file=stream, depth=0)
            else:
                dis.dis(code, file=stream)
            assembly = stream.getvalue()
        except OverflowError:
            assembly = stream.getvalue() + "\n… 反汇编内容已截断\n"
    elif pycdecompiler and not packed:
        engine = "Decompyle++"
        assembly = pycdecompiler.disassemble(data)
    functions = []
    if plan is not None and plan.blocked:
        functions = _verified_functions(code, plan)
        plan.stats["verifiedFunctions"] = len(functions)
        note = (
            "部分代码体超出函数数量或字节长度上限。保留限额内的反汇编与独立验证函数。"
        )
        return dict(
            engine=engine,
            version=".".join(map(str, version)),
            source="",
            assembly=assembly,
            functions=functions,
            verified=False,
            syntax=False,
            note=note,
            limits=plan.report(),
        )
    stack_first = code is not None and version == (3, 13) and plan.stats["found"] >= 512
    if stack_first:
        candidate = _stack_candidate(code)
        if candidate:
            source, syntax, verified, note = candidate, True, True, ""
            engine = "CPython dis · 栈与控制流恢复"
    if pycdecompiler and not verified:
        try:
            source = pycdecompiler.decompile_marshalled(
                payload, *version, include_header=False
            ).strip()
            if source:
                engine = "Decompyle++"
                source += "\n"
                source, syntax, verified, note = _check_source(source, code)
            if not verified and pycdecompiler.last_report():
                note = f"{note} {pycdecompiler.last_report()[:130]}".strip()
        except pycdecompiler.PycDecompileError as error:
            note = str(error)[:180]
    if not verified and code is not None and version == (3, 13):
        candidate = "" if stack_first else _stack_candidate(code)
        if candidate:
            source, syntax, verified, note = candidate, True, True, ""
            engine = "CPython dis · 栈与控制流恢复"
        else:
            functions = _verified_functions(code, plan)
    if not verified and code is not None and len(payload) < 128 << 10:
        try:
            candidate = "\n".join(_straight_line(code)) + "\n"
            if candidate.strip() and _matches(
                code, compile(candidate, "<recovered>", "exec")
            ):
                source, syntax, verified, note = candidate, True, True, ""
                engine = "CPython dis"
        except _UNSUPPORTED:
            pass
    if not source.strip():
        note = note or "仅生成反汇编，源码恢复需要支持该文件的 Decompyle++ 引擎"
        source = ""
    if not source and not assembly:
        return {"error": note}
    if len(assembly) > 4 << 20:
        assembly = assembly[: 4 << 20] + "\n… 反汇编内容已截断\n"
    if len(source) > 8 << 20:
        functions = _verified_functions(code, plan) if plan is not None else []
        source, syntax, verified, note = (
            "",
            False,
            False,
            "整模块文本超过输出上限，保留独立验证函数。",
        )
    if plan is not None:
        plan.stats["verifiedFunctions"] = (
            plan.stats["selected"] if verified else len(functions)
        )
    return dict(
        engine=engine,
        version=".".join(map(str, version)),
        source=source,
        assembly=assembly,
        functions=[] if verified else functions,
        syntax=syntax,
        verified=verified,
        note=note,
        limits=plan.report()
        if plan is not None
        else {
            **bounds,
            "reason": "序列化数据的保守上界满足筛选要求。精确测量需匹配的 CPython。",
        },
    )


if __name__ == "__main__":
    try:
        result = _recover(sys.stdin.buffer.read(), int(sys.argv[1]))
    except Exception as exc:
        result = {"error": f"读取 Python 模块失败。{str(exc)[:180]}"}
    sys.stdout.write(json.dumps(result))
