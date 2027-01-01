"""Emit a conservative, statically typed subset of normalized Python.

Inference walks declarations and call sites, never evaluating source expressions.
Unsupported syntax raises an error before a partial file reaches the workspace.
"""

from __future__ import annotations

import ast
from dataclasses import dataclass, field
import json
import math
import re

BINARY = {
    ast.Add: "+",
    ast.Sub: "-",
    ast.Mult: "*",
    ast.Div: "/",
    ast.Mod: "%",
    ast.BitAnd: "&",
    ast.BitOr: "|",
    ast.BitXor: "^",
    ast.LShift: "<<",
    ast.RShift: ">>",
}
COMPARE = {ast.Eq: "==", ast.NotEq: "!=", ast.Lt: "<", ast.Gt: ">", ast.LtE: "<=", ast.GtE: ">="}
MATH = {"sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "log", "log10", "exp", "floor", "ceil", "pow"}
RESERVED = set(
    """
abstract as asm assert auto base bool boolean break byte case catch char checked class const continue
decimal default delegate do double else enum event explicit export extern false final finally fixed
float for foreach friend goto if implements import in inline instanceof interface internal is lock
long namespace native new null nullptr object operator out override package params private protected
public readonly ref register return sbyte sealed short signed sizeof stackalloc static strictfp string
struct super switch synchronized template this throw throws transient true try typedef typeof typename
uint ulong unchecked union unsafe unsigned ushort using var virtual void volatile while std String
System Math Console printf scanf puts malloc free strlen strcmp cout endl main Main
""".split()
)


def fail(node, message):
    raise ValueError(f"第 {getattr(node, 'lineno', 1)} 行，{message}")


def annotation(node):
    if node is None:
        return None
    if isinstance(node, ast.Constant) and node.value is None:
        return "void"
    if isinstance(node, ast.Name) and node.id in {"int", "float", "str", "bool"}:
        return node.id
    if (
        isinstance(node, ast.Subscript)
        and isinstance(node.value, ast.Name)
        and node.value.id in {"list", "List"}
    ):
        kind = annotation(node.slice)
        if kind and kind in {"int", "float", "bool", "str"}:
            return kind + "[]"
    fail(node, f"暂不支持类型标注 {ast.unparse(node)}")


def combine(left, right, node):
    if not left or left == right:
        return right
    if not right:
        return left
    if {left, right} == {"int", "float"}:
        return "float"
    fail(node, f"同一位置存在不兼容的类型 {left} 和 {right}")


def literal(value):
    if any(ord(c) < 32 and c not in "\n\r\t" for c in value):
        raise ValueError("暂不支持含特殊控制字符的字符串")
    return json.dumps(value, ensure_ascii=False)


def built_in(node):
    func = node.func
    if isinstance(func, ast.Name):
        return func.id
    if isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name) and func.value.id == "math":
        return "math." + func.attr
    return ""


def assignments(node):
    if len(node.targets) != 1:
        fail(node, "不支持链式赋值")
    target = node.targets[0]
    if not isinstance(target, (ast.Tuple, ast.List)):
        return [(target, node.value)]
    if (
        not isinstance(node.value, (ast.Tuple, ast.List))
        or len(node.value.elts) != len(target.elts)
        or not all(isinstance(item, ast.Name) for item in target.elts)
    ):
        fail(node, "仅支持等长的简单多变量赋值")
    return list(zip(target.elts, node.value.elts))


@dataclass
class Scope:
    node: ast.FunctionDef | None
    body: list
    result: str | None = None
    types: dict = field(default_factory=dict)
    fixed: set = field(default_factory=set)
    params: list = field(default_factory=list)
    defaults: dict = field(default_factory=dict)
    nodes: list = field(default_factory=list)
    result_fixed: bool = False

    def bind(self, name, kind, node):
        if not kind or name in self.fixed:
            return
        self.types[name] = combine(self.types.get(name), kind, node)


class Writer:
    def __init__(self, lang, class_name):
        self.lang = lang
        self.cls = class_name
        self.native = lang in {"c", "cpp"}
        self.c = lang == "c"
        self.cpp = lang == "cpp"
        self.java = lang == "java"
        self.functions = {}
        self.sums = {}
        self.main = Scope(None, [], "void")
        self.names = {}
        self.used = RESERVED | {class_name, "rsArgs"}
        self.warnings = []
        self.lines = []
        self.depth = 0

    def warn(self, message):
        if message not in self.warnings:
            self.warnings.append(message)

    def fresh(self, name):
        candidate = name
        n = 1
        while candidate in self.used:
            candidate = f"{name}_{n}"
            n += 1
        self.used.add(candidate)
        return candidate

    def name(self, key):
        if key not in self.names:
            self.names[key] = self.fresh(key.replace("#", "_"))
        return self.names[key]

    def declare(self, node):
        args = node.args
        if node.decorator_list or args.vararg or args.kwarg or args.kwonlyargs or node.type_params:
            fail(node, "暂不支持装饰器、泛型函数或可变参数")
        if node.name in self.functions:
            fail(node, "函数名重复，请先消除重载")
        fn = Scope(node, node.body, annotation(node.returns))
        for arg in args.posonlyargs + args.args:
            fn.params.append(arg.arg)
            kind = annotation(arg.annotation)
            fn.types[arg.arg] = kind
            if kind:
                fn.fixed.add(arg.arg)
        for param, expr in zip(reversed(fn.params), reversed(args.defaults)):
            if not isinstance(expr, ast.Constant):
                fail(expr, "仅支持常量默认参数")
            fn.defaults[param] = expr
            fn.bind(param, self.kind(expr), expr)
        if fn.defaults:
            self.warn("默认实参已在文件内的调用点补齐，外部调用需传入全部参数。")
        self.functions[node.name] = fn

    def prepare(self, tree):
        for node in tree.body:
            if isinstance(node, ast.FunctionDef):
                self.declare(node)
            elif (
                isinstance(node, ast.If)
                and ast.unparse(node.test) == "__name__ == '__main__'"
                and not node.orelse
            ):
                self.main.body.extend(node.body)
            elif isinstance(node, ast.Import) and all(
                m.name == "math" and m.asname is None for m in node.names
            ):
                continue
            elif isinstance(node, ast.ImportFrom) and node.module in {"typing", "__future__"}:
                if not all(m.name in {"List", "annotations"} for m in node.names):
                    fail(node, "仅支持 List 和 annotations 类型导入")
            else:
                self.main.body.append(node)
        scopes = [self.main, *self.functions.values()]
        for scope in scopes:
            scope.nodes = [n for stmt in scope.body for n in ast.walk(stmt)]
            scope.result_fixed = bool(scope.result)
            for node in scope.nodes:
                if isinstance(node, (ast.FunctionDef, ast.ClassDef, ast.AsyncFunctionDef)):
                    fail(node, "暂不支持嵌套定义或类")
                if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
                    scope.fixed.add(node.target.id)
                    scope.types[node.target.id] = annotation(node.annotation)
            if not scope.result_fixed and not any(
                isinstance(n, ast.Return) and n.value is not None for n in scope.nodes
            ):
                scope.result = "void"
        # Propagate known types before applying defaults to parameters with no evidence.
        for phase in range(2):
            for _ in range(5):
                for scope in scopes:
                    self.scope = scope
                    for node in scope.nodes:
                        self.infer(node)
            if not phase:
                for scope in scopes:
                    self.scope = scope
                    for node in scope.nodes:
                        if (
                            isinstance(node, ast.Call)
                            and built_in(node) in {"len", "sum"}
                            and len(node.args) == 1
                            and isinstance(node.args[0], ast.Name)
                        ):
                            self.guess(node.args[0], "int[]")
                        if isinstance(node, ast.For) and isinstance(node.iter, ast.Name):
                            self.guess(node.iter, "int[]")
                        if isinstance(node, ast.Subscript) and isinstance(node.value, ast.Name):
                            self.guess(node.value, "int[]")
                        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
                            for left, right in [(node.left, node.right), (node.right, node.left)]:
                                if isinstance(left, ast.Name) and self.kind(right) == "str":
                                    self.guess(left, "str")
                    for key in scope.params:
                        if not scope.types.get(key):
                            scope.types[key] = "int"
                            self.warn("缺少类型信息的参数按 int 转换，请核对数值范围和参数类型。")
        for scope in scopes:
            if not scope.result:
                fail(scope.node, "无法推断返回值类型，请补充函数标注")
            if "void" in scope.types.values():
                fail(scope.node, "空返回值不能作为变量使用")
        if any(
            fn.params and len(fn.fixed.intersection(fn.params)) != len(fn.params)
            for fn in self.functions.values()
        ):
            self.warn("已根据调用和表达式推断未标注的参数类型。")

    def guess(self, node, kind):
        if node.id in self.scope.params and not self.scope.types.get(node.id):
            self.scope.types[node.id] = kind

    def infer(self, node):
        scope = self.scope
        if isinstance(node, ast.Call) and built_in(node) in self.functions:
            fn = self.functions[built_in(node)]
            for param, arg in zip(fn.params, node.args):
                fn.bind(param, self.kind(arg), node)
        elif isinstance(node, ast.Assign):
            for target, value in assignments(node):
                if isinstance(target, ast.Name):
                    scope.bind(target.id, self.kind(value), node)
        elif isinstance(node, ast.AugAssign) and isinstance(node.target, ast.Name):
            kind = "float" if isinstance(node.op, ast.Div) else self.kind(node.value)
            scope.bind(node.target.id, kind, node)
        elif isinstance(node, ast.For) and isinstance(node.target, ast.Name):
            if isinstance(node.iter, ast.Call) and built_in(node.iter) == "range":
                scope.bind(node.target.id, "int", node)
            else:
                kind = self.kind(node.iter)
                if kind and kind.endswith("[]"):
                    scope.bind(node.target.id, kind[:-2], node)
        elif isinstance(node, ast.Return) and not scope.result_fixed:
            scope.result = combine(scope.result, self.kind(node.value) if node.value else "void", node)

    def kind(self, node):
        if isinstance(node, ast.Name):
            return self.scope.types.get(node.id)
        if isinstance(node, ast.Constant):
            return type(node.value).__name__ if node.value is not None else "void"
        if isinstance(node, ast.JoinedStr):
            return "str"
        if isinstance(node, (ast.Compare, ast.BoolOp)):
            return "bool"
        if isinstance(node, ast.UnaryOp):
            return "bool" if isinstance(node.op, ast.Not) else self.kind(node.operand)
        if isinstance(node, ast.BinOp):
            if isinstance(node.op, ast.Mult) and isinstance(node.left, ast.List):
                return self.kind(node.left)
            if isinstance(node.op, ast.Div):
                return "float"
            return combine(self.kind(node.left), self.kind(node.right), node)
        if isinstance(node, ast.IfExp):
            return combine(self.kind(node.body), self.kind(node.orelse), node)
        if isinstance(node, ast.List):
            kind = None
            for item in node.elts:
                kind = combine(kind, self.kind(item), item)
            return (kind or "int") + "[]"
        if isinstance(node, ast.Subscript):
            kind = self.kind(node.value)
            if kind and kind.endswith("[]"):
                return kind[:-2]
        if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id == "math":
            return "float"
        if isinstance(node, ast.Call):
            func = built_in(node)
            if func in self.functions:
                return self.functions[func].result
            if func in {"int", "float", "str", "bool"}:
                return func
            if func in {"len", "math.floor", "math.ceil"}:
                return "int"
            if func.startswith("math."):
                return "float"
            if func in {"min", "max", "abs", "pow"}:
                kind = None
                for item in node.args:
                    kind = combine(kind, self.kind(item), node)
                return kind
            if func == "sum" and len(node.args) == 1:
                kind = self.kind(node.args[0])
                return kind[:-2] if kind and kind.endswith("[]") else None
        return None

    def typename(self, kind):
        if not kind:
            raise ValueError("无法推断变量类型，请补充类型标注")
        if kind.endswith("[]"):
            base = self.typename(kind[:-2])
            return f"std::vector<{base}>" if self.cpp else base + "[]"
        types = {
            "int": "int",
            "float": "double",
            "bool": "boolean" if self.java else "bool",
            "void": "void",
            "str": {"java": "String", "cs": "string", "cpp": "std::string", "c": "const char *"}[self.lang],
        }
        if kind not in types:
            raise ValueError(f"暂不支持类型 {kind}")
        return types[kind]

    def length(self, node):
        kind = self.kind(node)
        if not kind or not (kind.endswith("[]") or kind == "str"):
            fail(node, "len 需要字符串或数组")
        text = self.expr(node)
        if self.java:
            return text + (".length()" if kind == "str" else ".length")
        if self.cpp:
            return f"((int){text}.size())"
        if self.c:
            if kind == "str":
                return f"((int)strlen({text}))"
            if isinstance(node, ast.List):
                return str(len(node.elts))
            if not isinstance(node, ast.Name):
                fail(node, "C 数组长度只支持具名变量")
            if node.id in self.scope.params:
                return self.name(node.id + "#length")
            return f"((int)(sizeof({text}) / sizeof({text}[0])))"
        return text + ".Length"

    def truth(self, node):
        kind = self.kind(node)
        if kind == "bool":
            return self.expr(node)
        if kind in {"int", "float"}:
            return f"({self.expr(node)} != 0)"
        return f"({self.length(node)} != 0)"

    def cast_string(self, text, kind, node):
        if kind == "str":
            return text
        if kind == "bool":
            return f'({text} ? "True" : "False")'
        if self.c:
            fail(node, "C 仅支持在 print 中拼接数值和文本")
        if kind not in {"int", "float"}:
            fail(node, "暂不支持将此类型转换成文本")
        if self.cpp:
            return f"std::to_string({text})"
        if self.java:
            return f"String.valueOf({text})"
        return f"({text}).ToString()"

    def math_func(self, func):
        if self.native:
            return ("std::" if self.cpp else "") + func
        if self.java:
            return "Math." + func
        return "Math." + ("Ceiling" if func == "ceil" else func.capitalize())

    def binary(self, node, left, op, right):
        a, b = self.expr(left), self.expr(right)
        first, second = self.kind(left), self.kind(right)
        if first == "str" or second == "str":
            if first == second == "str" and isinstance(op, ast.Add) and not self.c:
                return f"({a} + {b})"
            fail(node, "此字符串运算需要手工转换")
        if first not in {"int", "float"} or second not in {"int", "float"}:
            fail(node, "算术运算仅支持数字")
        if isinstance(op, (ast.Div, ast.FloorDiv)):
            value = f"((double)({a}) / {b})"
            if isinstance(op, ast.Div):
                return value
            value = f"{self.math_func('floor')}({value})"
            return f"((int){value})" if first == second == "int" else value
        if isinstance(op, ast.Pow):
            value = f"{self.math_func('pow')}({a}, {b})"
            if first == second == "int":
                self.warn("整数幂经过浮点求值并转回 int，请检查精度和负指数。")
                return f"((int){value})"
            return value
        if isinstance(op, ast.Mod):
            self.warn("负数取余遵循目标语言规则，请复核负操作数。")
            if self.native and "float" in {first, second}:
                return f"{self.math_func('fmod')}({a}, {b})"
        operator = BINARY.get(type(op))
        if not operator:
            fail(node, "暂不支持该算术运算")
        return f"({a} {operator} {b})"

    def comparison(self, node):
        if len(node.ops) != 1:
            fail(node, "请将链式比较改为多个条件")
        op = COMPARE.get(type(node.ops[0]))
        if not op:
            fail(node, "暂不支持成员或身份比较")
        a, b = self.expr(node.left), self.expr(node.comparators[0])
        kind = self.kind(node.left)
        other = self.kind(node.comparators[0])
        combine(kind, other, node)
        if kind == "str":
            if self.java:
                return f"({a}.compareTo({b}) {op} 0)"
            if self.c:
                return f"(strcmp({a}, {b}) {op} 0)"
            if not self.cpp:
                return f"(string.CompareOrdinal({a}, {b}) {op} 0)"
        if kind and kind.endswith("[]"):
            fail(node, "暂不支持数组整体比较")
        return f"({a} {op} {b})"

    def expr(self, node):
        if isinstance(node, ast.Name):
            if not self.scope.types.get(node.id):
                fail(node, f"变量 {node.id} 缺少本地定义或类型")
            return self.name(node.id)
        if isinstance(node, ast.Constant):
            value = node.value
            if isinstance(value, str):
                s = literal(value)
                return f"std::string({s})" if self.cpp else s
            if isinstance(value, bool):
                return "true" if value else "false"
            if isinstance(value, int):
                if not -(2**31) <= value < 2**31:
                    fail(node, "整数常量超出 32 位范围")
                return str(value)
            if isinstance(value, float) and math.isfinite(value):
                return repr(value)
        if isinstance(node, ast.BinOp):
            return self.binary(node, node.left, node.op, node.right)
        if isinstance(node, ast.Call):
            return self.call(node)
        if isinstance(node, ast.UnaryOp):
            if isinstance(node.op, ast.Not):
                return f"(!{self.truth(node.operand)})"
            op = {ast.UAdd: "+", ast.USub: "-", ast.Invert: "~"}.get(type(node.op))
            if op:
                return f"({op}{self.expr(node.operand)})"
        if isinstance(node, ast.Compare):
            return self.comparison(node)
        if isinstance(node, ast.BoolOp):
            op = " && " if isinstance(node.op, ast.And) else " || "
            return "(" + op.join(self.truth(x) for x in node.values) + ")"
        if isinstance(node, ast.IfExp):
            return f"({self.truth(node.test)} ? {self.expr(node.body)} : {self.expr(node.orelse)})"
        if isinstance(node, ast.Subscript):
            kind = self.kind(node.value)
            if not kind or not kind.endswith("[]") or self.kind(node.slice) != "int":
                fail(node, "下标仅支持一维数组和整数索引")
            idx = self.expr(node.slice)
            if isinstance(node.slice, ast.UnaryOp) and isinstance(node.slice.op, ast.USub):
                idx = self.length(node.value) + " + " + idx
            return f"{self.expr(node.value)}[{idx}]"
        if (
            isinstance(node, ast.Attribute)
            and isinstance(node.value, ast.Name)
            and node.value.id == "math"
            and node.attr in {"pi", "e"}
        ):
            return str(getattr(math, node.attr))
        if isinstance(node, ast.List):
            return self.array(node, self.kind(node))
        if isinstance(node, ast.JoinedStr) and not self.c:
            parts = [self.cast_string(self.expr(n), self.kind(n), n) for n in self.print_parts(node)]
            prefix = 'std::string("")' if self.cpp else '""'
            return "(" + " + ".join([prefix, *parts]) + ")"
        fail(node, f"暂不支持表达式 {type(node).__name__}")

    def array(self, node, kind):
        if not kind or not kind.endswith("[]") or kind.count("[]") != 1:
            fail(node, "仅支持一维数组")
        items = ", ".join(self.expr(n) for n in node.elts)
        if self.c:
            if not items:
                fail(node, "C 暂不支持空数组")
            return f"({self.typename(kind)}){{{items}}}"
        prefix = "" if self.cpp else "new "
        return f"{prefix}{self.typename(kind)}{{{items}}}"

    def call(self, node):
        func = built_in(node)
        if node.keywords:
            fail(node, "请将关键字参数改为位置参数")
        args = node.args
        if func in self.functions:
            fn = self.functions[func]
            if len(args) > len(fn.params):
                fail(node, "实参数量过多")
            text = []
            for index, param in enumerate(fn.params):
                arg = args[index] if index < len(args) else fn.defaults.get(param)
                if arg is None:
                    fail(node, "缺少必填参数 " + param)
                text.append(self.expr(arg))
                if self.c and fn.types[param].endswith("[]"):
                    text.append(self.length(arg))
            return self.name(func) + "(" + ", ".join(text) + ")"
        if len(args) == 1:
            arg = args[0]
            kind = self.kind(arg)
            if func == "len":
                return self.length(arg)
            if func == "bool":
                return self.truth(arg)
            value = self.expr(arg)
            if func == "sum" and kind in {"int[]", "float[]"}:
                if kind not in self.sums:
                    self.sums[kind] = self.fresh("sumInt" if kind == "int[]" else "sumDouble")
                params = f"{value}, {self.length(arg)}" if self.c else value
                return f"{self.sums[kind]}({params})"
            if func == "str":
                return self.cast_string(value, kind, node)
            if func in {"int", "float"} and kind in {"int", "float"}:
                return f"(({self.typename(func)})({value}))"
            if func == "abs":
                if self.c and kind == "float":
                    return f"fabs({value})"
                return f"{self.math_func('abs')}({value})"
        if func in {"min", "max"} and len(args) == 2:
            a, b = map(self.expr, args)
            if self.native:
                if self.kind(node) == "float":
                    return f"f{func}({a}, {b})"
                op = "<" if func == "min" else ">"
                if any(isinstance(n, ast.Call) for n in ast.walk(node) if n is not node):
                    fail(node, "请先用临时变量保存 min/max 的调用参数")
                return f"({a} {op} {b} ? {a} : {b})"
            return f"{self.math_func(func)}({a}, {b})"
        if func == "pow" and len(args) == 2:
            return self.binary(node, args[0], ast.Pow(), args[1])
        if func.startswith("math.") and func[5:] in MATH:
            name = func[5:]
            if len(args) != (2 if name == "pow" else 1):
                fail(node, "数学函数参数数量不匹配")
            text = f"{self.math_func(name)}(" + ", ".join(map(self.expr, args)) + ")"
            return f"((int){text})" if name in {"floor", "ceil"} else text
        fail(node, f"暂不支持调用 {ast.unparse(node.func)}")

    def print_parts(self, node):
        if isinstance(node, ast.JoinedStr):
            for item in node.values:
                if isinstance(item, ast.FormattedValue):
                    if item.format_spec or item.conversion not in {-1, 115}:
                        fail(item, "暂不支持自定义格式")
                    yield item.value
                else:
                    yield item
        elif isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add) and self.kind(node) == "str":
            yield from self.print_parts(node.left)
            yield from self.print_parts(node.right)
        elif isinstance(node, ast.Call) and built_in(node) == "str" and len(node.args) == 1:
            yield node.args[0]
        else:
            yield node

    def printing(self, node):
        options = {"sep": " ", "end": "\n"}
        for kw in node.keywords:
            if (
                kw.arg not in options
                or not isinstance(kw.value, ast.Constant)
                or not isinstance(kw.value.value, str)
            ):
                fail(node, "print 仅支持常量 sep 和 end")
            options[kw.arg] = kw.value.value
        parts = []
        for i, arg in enumerate(node.args):
            if i:
                parts.append(ast.Constant(options["sep"]))
            parts.extend(self.print_parts(arg))
        newline = options["end"] == "\n"
        if not newline and options["end"]:
            parts.append(ast.Constant(options["end"]))
        values = []
        fmt = ""
        for item in parts:
            kind = self.kind(item)
            text = self.expr(item)
            if kind == "bool":
                text = self.cast_string(text, kind, item)
                kind = "str"
            if kind not in {"int", "float", "str"}:
                fail(item, "暂不支持输出整个数组或空值")
            fmt += {"int": "%d", "float": "%g", "str": "%s"}[kind]
            values.append(text)
        if self.c:
            fmt += "\n" if newline else ""
            return "printf(" + ", ".join([literal(fmt)] + values) + ");"
        if self.cpp:
            values.append(literal("\n" if newline else ""))
            return "std::cout << " + " << ".join(values) + ";"
        func = "System.out.print" if self.java else "Console.Write"
        if newline:
            func += "ln" if self.java else "Line"
        text = " + ".join(['""', *values]) if len(values) > 1 else (values or ['""'])[0]
        return f"{func}({text});"

    def put(self, line):
        self.lines.append("    " * self.depth + line if line else "")

    def block(self, header, body, setup=None):
        self.put(header + " {")
        self.depth += 1
        if setup:
            self.put(setup)
        for node in body:
            self.statement(node)
        self.depth -= 1
        self.put("}")

    def loop(self, node):
        if not isinstance(node.target, ast.Name):
            fail(node, "循环变量需要是单个名称")
        item = self.name(node.target.id)
        value = node.iter
        idx = self.fresh("index")
        if isinstance(value, ast.Call) and built_in(value) == "range":
            args = value.args
            if not 1 <= len(args) <= 3 or value.keywords or any(self.kind(n) != "int" for n in args):
                fail(node, "range 需要 1 至 3 个整数参数")
            start = self.expr(args[0]) if len(args) > 1 else "0"
            stop = self.expr(args[1] if len(args) > 1 else args[0])
            step = self.expr(args[2]) if len(args) > 2 else "1"
            end = self.fresh("end")
            init = f"int {idx} = {start}, {end} = {stop}"
            test = f"{idx} < {end}"
            update = f"++{idx}"
            if len(args) == 3:
                if step == "0":
                    fail(node, "range 步长不能为零")
                inc = self.fresh("step")
                init += f", {inc} = {step}"
                test = f"{inc} > 0 ? {idx} < {end} : {inc} < 0 && {idx} > {end}"
                update = f"{idx} += {inc}"
            self.block(f"for ({init}; {test}; {update})", node.body, f"{item} = {idx};")
        elif isinstance(value, ast.Name) and (self.kind(value) or "").endswith("[]"):
            self.block(
                f"for (int {idx} = 0; {idx} < {self.length(value)}; ++{idx})",
                node.body,
                f"{item} = {self.expr(value)}[{idx}];",
            )
        else:
            fail(node, "循环仅支持 range 和具名数组")

    def assign(self, target, value):
        if not isinstance(target, (ast.Name, ast.Subscript)):
            fail(target, "仅支持赋值给变量或数组元素")
        lhs = self.expr(target)
        kind = self.kind(target)
        if isinstance(value, ast.List):
            if self.c:
                if self.depth != self.start_depth or lhs in self.arrays or not value.elts:
                    fail(value, "C 数组需要在函数首层一次性初始化")
                self.arrays.add(lhs)
                items = ", ".join(map(self.expr, value.elts))
                self.put(f"{self.typename(kind[:-2])} {lhs}[] = {{{items}}};")
                return
            text = self.array(value, kind)
        elif (
            isinstance(value, ast.BinOp)
            and isinstance(value.op, ast.Mult)
            and isinstance(value.left, ast.List)
        ):
            items = value.left.elts
            if len(items) != 1 or not isinstance(items[0], ast.Constant) or items[0].value != 0:
                fail(value, "仅支持用零值重复初始化数组")
            length = self.expr(value.right)
            if self.c:
                if (
                    self.depth != self.start_depth
                    or lhs in self.arrays
                    or not length.isdigit()
                    or int(length) <= 0
                ):
                    fail(value, "C 数组长度需为正常量，且需在函数首层初始化")
                self.arrays.add(lhs)
                self.put(f"{self.typename(kind[:-2])} {lhs}[{length}] = {{0}};")
                return
            text = (
                f"{self.typename(kind)}({length})"
                if self.cpp
                else f"new {self.typename(kind[:-2])}[{length}]"
            )
        else:
            if self.c and kind.endswith("[]"):
                fail(value, "C 暂不支持整体数组赋值")
            text = self.expr(value)
        self.put(f"{lhs} = {text};")

    def statement(self, node):
        if isinstance(node, ast.Expr):
            if isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                return
            if not isinstance(node.value, ast.Call):
                fail(node, "仅支持独立的函数调用")
            if built_in(node.value) == "print":
                self.put(self.printing(node.value))
            elif (
                self.native
                and self.scope is self.main
                and built_in(node.value) == "main"
                and self.kind(node.value) == "int"
                and node is self.main.body[-1]
            ):
                self.put("return " + self.expr(node.value) + ";")
            else:
                self.put(self.expr(node.value) + ";")
        elif isinstance(node, ast.Return):
            if not node.value or isinstance(node.value, ast.Constant) and node.value.value is None:
                self.put("return;")
            else:
                self.put("return " + self.expr(node.value) + ";")
        elif isinstance(node, ast.AnnAssign):
            if node.value:
                self.assign(node.target, node.value)
        elif isinstance(node, ast.Assign):
            pairs = assignments(node)
            if len(pairs) == 1:
                self.assign(*pairs[0])
            else:
                # All right-hand values must be computed before any variable changes.
                pending = []
                for target, value in pairs:
                    kind = self.kind(value)
                    if kind not in {"int", "float", "str", "bool"}:
                        fail(value, "多变量赋值仅支持基本类型")
                    temp = self.fresh("nextValue")
                    self.put(f"{self.typename(kind)} {temp} = {self.expr(value)};")
                    pending.append((target, temp))
                for target, temp in pending:
                    self.put(f"{self.expr(target)} = {temp};")
        elif isinstance(node, ast.AugAssign):
            if not isinstance(node.target, ast.Name):
                fail(node, "增量赋值仅支持具名变量")
            target = self.expr(node.target)
            self.put(f"{target} = {self.binary(node, node.target, node.op, node.value)};")
        elif isinstance(node, ast.If):
            self.block(f"if ({self.truth(node.test)})", node.body)
            if node.orelse:
                self.block("else", node.orelse)
        elif isinstance(node, (ast.While, ast.For)):
            if node.orelse:
                fail(node, "暂不支持循环的 else 分支")
            if isinstance(node, ast.For):
                self.loop(node)
            else:
                self.block(f"while ({self.truth(node.test)})", node.body)
        elif isinstance(node, (ast.Break, ast.Continue)):
            self.put("break;" if isinstance(node, ast.Break) else "continue;")
        elif not isinstance(node, ast.Pass):
            fail(node, f"暂不支持语句 {type(node).__name__}")

    def signature(self, scope):
        if scope is self.main:
            return {
                "c": "int main(void)",
                "cpp": "int main()",
                "java": "public static void main(String[] rsArgs)",
                "cs": "public static void Main()",
            }[self.lang]
        if self.c and scope.result.endswith("[]"):
            fail(scope.node, "C 暂不支持返回数组")
        args = []
        for key in scope.params:
            kind = scope.types[key]
            name = self.name(key)
            if self.c and kind.endswith("[]"):
                args.extend([f"{self.typename(kind[:-2])} {name}[]", f"int {self.name(key + '#length')}"])
            else:
                args.append(f"{self.typename(kind)} {name}")
        prefix = "" if self.native else "public static "
        params = ", ".join(args) or ("void" if self.c else "")
        return f"{prefix}{self.typename(scope.result)} {self.name(scope.node.name)}({params})"

    def emit(self, scope):
        self.scope = scope
        self.arrays = set()
        self.put(self.signature(scope) + " {")
        self.depth += 1
        self.start_depth = self.depth
        for key, kind in scope.types.items():
            if key not in scope.params and not (self.c and kind.endswith("[]")):
                self.put(f"{self.typename(kind)} {self.name(key)};")
        for node in scope.body:
            self.statement(node)
        if self.native and scope is self.main and not self.lines[-1].strip().startswith("return "):
            self.put("return 0;")
        self.depth -= 1
        self.put("}")
        self.put("")

    def render(self):
        if self.native:
            includes = (
                ["stdio.h", "stdlib.h", "stdbool.h", "math.h", "string.h"]
                if self.c
                else ["iostream", "string", "vector", "cmath"]
            )
            for include in includes:
                self.put(f"#include <{include}>")
            self.put("")
            for scope in self.functions.values():
                self.put(self.signature(scope) + ";")
            if self.functions:
                self.put("")
        else:
            if not self.java:
                self.put("using System;")
                self.put("")
            self.put(f"public class {self.cls} {{")
            self.depth += 1
        start = len(self.lines)
        for scope in self.functions.values():
            self.emit(scope)
        if self.main.body:
            self.emit(self.main)
        # Helpers precede their call sites in C and C++.
        if self.sums:
            body = self.lines[start:]
            del self.lines[start:]
            for kind, name in self.sums.items():
                base = self.typename(kind[:-2])
                arg = f"{base} items[], int count" if self.c else f"{self.typename(kind)} items"
                count = {
                    "c": "count",
                    "cpp": "(int)items.size()",
                    "java": "items.length",
                    "cs": "items.Length",
                }[self.lang]
                self.put(f"static {base} {name}({arg}) {{")
                self.put(f"    {base} total = 0;")
                self.put(f"    for (int i = 0; i < {count}; ++i) {{")
                self.put("        total += items[i];")
                self.put("    }")
                self.put("    return total;")
                self.put("}")
                self.put("")
            self.lines.extend(body)
        if not self.native:
            if self.lines[-1] == "":
                self.lines.pop()
            self.depth -= 1
            self.put("}")
        return "\n".join(self.lines).rstrip() + "\n"


def write_typed(source: str, lang: str, class_name: str) -> dict:
    if lang not in {"java", "cs", "c", "cpp"}:
        raise ValueError("不支持该目标语言")
    if not re.fullmatch(r"[A-Za-z_][A-Za-z_0-9]*", class_name):
        raise ValueError("无效的目标类名")
    tree = ast.parse(source)
    compile(tree, "<conversion>", "exec", dont_inherit=True)
    writer = Writer(lang, class_name)
    writer.prepare(tree)
    return {"code": writer.render(), "warnings": writer.warnings}
