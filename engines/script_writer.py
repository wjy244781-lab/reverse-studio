"""Translate the supported Python AST subset to JavaScript or TypeScript."""

import ast
import json
import math

OPERATORS = {
    ast.Add: "+",
    ast.Sub: "-",
    ast.Mult: "*",
    ast.Div: "/",
    ast.Pow: "**",
    ast.BitAnd: "&",
    ast.BitOr: "|",
    ast.BitXor: "^",
    ast.LShift: "<<",
    ast.RShift: ">>",
    ast.Not: "!",
    ast.Invert: "~",
    ast.USub: "-",
    ast.UAdd: "+",
    ast.Eq: "===",
    ast.NotEq: "!==",
    ast.Is: "===",
    ast.IsNot: "!==",
    ast.Lt: "<",
    ast.LtE: "<=",
    ast.Gt: ">",
    ast.GtE: ">=",
}
TYPES = {
    "int": "number",
    "float": "number",
    "str": "string",
    "bool": "boolean",
    "None": "void",
    "list": "any[]",
    "dict": "Record<string, any>",
    "Any": "any",
}
RESERVED = set(
    """break case catch class const continue debugger default delete do else enum export extends
false finally for function if implements import in instanceof interface let new null package private
protected public return static super switch this throw true try typeof var void while with yield await
arguments eval undefined NaN Infinity""".split()
)
METHODS = {
    "append": "push",
    "lower": "toLowerCase",
    "upper": "toUpperCase",
    "strip": "trim",
    "lstrip": "trimStart",
    "rstrip": "trimEnd",
    "startswith": "startsWith",
    "endswith": "endsWith",
    "index": "indexOf",
    "find": "indexOf",
    "replace": "replaceAll",
    "split": "split",
    "copy": "slice",
    "reverse": "reverse",
    "pop": "pop",
}
MATH = {"sqrt", "ceil", "floor", "abs", "log", "log2", "log10", "sin", "cos", "tan", "exp", "pow", "trunc"}


def unsupported(node, detail=""):
    kind = type(node).__name__
    raise ValueError(f"第 {getattr(node, 'lineno', 1)} 行暂不支持 {detail or kind}，请简化该段代码。")


class Writer:
    def __init__(self, tree, typed):
        self.typed = typed
        self.warnings = []
        self.lines = []
        self.scopes = [set()]
        self.indent = 0
        self.classes = {n.name for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
        self.bound = {
            n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)
        }
        self.bound.update(n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef))
        self.math = {}
        self.helpers = {}
        self.in_method = False
        self.used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
        self.used.update(n.arg for n in ast.walk(tree) if isinstance(n, ast.arg))

    def warn(self, text):
        if text not in self.warnings:
            self.warnings.append(text)

    def helper(self, name):
        if name not in self.helpers:
            identifier = "_py" + name
            while identifier in self.used:
                identifier += "_"
            self.helpers[name] = identifier
        return self.helpers[name]

    def prelude(self):
        code = []
        for name, identifier in self.helpers.items():
            if name == "Range":
                num = ": number" if self.typed else ""
                stop = "stop?: number" if self.typed else "stop"
                code.append(f"""function {identifier}(start{num}, {stop}, step = 1) {{
                    if (stop === undefined) {{ stop = start; start = 0; }}
                    if (step === 0) throw new RangeError("range step cannot be zero");
                    const values{": number[]" if self.typed else ""} = [];
                    for (let i = start; step > 0 ? i < stop : i > stop; i += step) values.push(i);
                    return values;
                }}""")
            if name == "Truthy":
                arg = "value: any" if self.typed else "value"
                code.append(f"""function {identifier}({arg}) {{
                    if (Array.isArray(value) || typeof value === 'string') return value.length > 0;
                    if (value && value.constructor === Object) return Object.keys(value).length > 0;
                    return Boolean(value);
                }}""")
            if name == "Modulo":
                params = "a: number, b: number" if self.typed else "a, b"
                code.append(f"function {identifier}({params}) {{ return a - Math.floor(a / b) * b; }}")
        return code

    def name(self, node):
        value = node.id if isinstance(node, ast.Name) else node
        if value == "self" and self.in_method:
            return "this"
        return "$" + value if value in RESERVED else value

    def annotation(self, node):
        if isinstance(node, ast.Subscript):
            root = ast.unparse(node.value)
            if root in ("list", "List", "Sequence"):
                return f"Array<{self.annotation(node.slice)}>"
            if root in ("dict", "Dict") and isinstance(node.slice, ast.Tuple):
                return f"Record<string, {self.annotation(node.slice.elts[-1])}>"
            if root == "Optional":
                return self.annotation(node.slice) + " | null"
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.BitOr):
            return self.annotation(node.left) + " | " + self.annotation(node.right).replace("void", "null")
        value = ast.unparse(node)
        if value in self.classes:
            return self.name(value)
        if value not in TYPES:
            self.warn(f"类型 {value[:80]} 需人工推断，暂用 any。")
        return TYPES.get(value, "any")

    def hint(self, node, parameter=False):
        if not self.typed:
            return ""
        if node is not None:
            return ": " + self.annotation(node)
        if parameter:
            self.warn("无类型标注的参数使用 any，建议补充类型。")
            return ": any"
        return ""

    def condition(self, node):
        value = self.expr(node)
        if isinstance(node, (ast.Compare, ast.UnaryOp)) and not isinstance(
            getattr(node, "op", None), (ast.USub, ast.UAdd, ast.Invert)
        ):
            return value
        return f"{self.helper('Truthy')}({value})"

    def arithmetic(self, op, left, right, node):
        if isinstance(op, ast.FloorDiv):
            return f"Math.floor(({left}) / ({right}))"
        if isinstance(op, ast.Mod):
            return f"{self.helper('Modulo')}({left}, {right})"
        if type(op) not in OPERATORS:
            unsupported(node, type(op).__name__)
        return f"(({left}) {OPERATORS[type(op)]} ({right}))"

    def expr(self, n):
        if isinstance(n, ast.Name):
            return self.math.get(n.id, self.name(n))
        if isinstance(n, ast.Constant):
            if isinstance(n.value, (bytes, complex)) or n.value is Ellipsis:
                unsupported(n)
            if isinstance(n.value, float) and not math.isfinite(n.value):
                unsupported(n, "非有限数")
            if type(n.value) is int and abs(n.value) > 2**53 - 1:
                self.warn("大整数超出 JavaScript Number 的精确范围。")
            return json.dumps(n.value, ensure_ascii=False)
        if isinstance(n, ast.Attribute):
            base = self.expr(n.value)
            if base == "Math":
                if n.attr in ("pi", "e"):
                    return "Math." + n.attr.upper()
                if n.attr not in MATH:
                    unsupported(n, "math." + n.attr)
            return f"({base}).{n.attr}"
        if isinstance(n, (ast.Tuple, ast.List)):
            return "[" + ", ".join(self.expr(x) for x in n.elts) + "]"
        if isinstance(n, ast.Dict):
            if None in n.keys:
                unsupported(n, "字典解包")
            return (
                "({" + ", ".join(f"[{self.expr(k)}]: {self.expr(v)}" for k, v in zip(n.keys, n.values)) + "})"
            )
        if isinstance(n, ast.Subscript):
            base = self.expr(n.value)
            if isinstance(n.slice, ast.Slice):
                if n.slice.step:
                    unsupported(n, "带步长的切片")
                pos = self.expr(n.slice.lower) if n.slice.lower else "0"
                end = ", " + self.expr(n.slice.upper) if n.slice.upper else ""
                return f"({base}).slice({pos}{end})"
            key = self.expr(n.slice)
            if isinstance(n.slice, ast.UnaryOp) and isinstance(n.slice.op, ast.USub):
                if isinstance(n.ctx, ast.Store):
                    unsupported(n, "负下标赋值")
                return f"({base}).at({key})"
            return f"({base})[{key}]"
        if isinstance(n, ast.BinOp):
            if isinstance(n.op, ast.Add) and isinstance(n.left, ast.List):
                return f"{self.expr(n.left)}.concat({self.expr(n.right)})"
            if isinstance(n.op, ast.Mult):
                for left, right in [(n.left, n.right), (n.right, n.left)]:
                    if isinstance(left, ast.Constant) and isinstance(left.value, str):
                        return f"({self.expr(left)}).repeat(Math.max(0, {self.expr(right)}))"
                    if isinstance(left, ast.List) and len(left.elts) == 1:
                        return f"Array(Math.max(0, {self.expr(right)})).fill({self.expr(left.elts[0])})"
            return self.arithmetic(n.op, self.expr(n.left), self.expr(n.right), n)
        if isinstance(n, ast.UnaryOp):
            if isinstance(n.op, ast.Not):
                return f"!({self.condition(n.operand)})"
            return f"({OPERATORS[type(n.op)]}({self.expr(n.operand)}))"
        if isinstance(n, ast.BoolOp):
            op = " && " if isinstance(n.op, ast.And) else " || "
            self.warn("逻辑运算按 JavaScript 真值规则执行，需核对空容器。")
            return "(" + op.join(self.expr(x) for x in n.values) + ")"
        if isinstance(n, ast.Compare):
            terms = []
            left = self.expr(n.left)
            for i, (op, other) in enumerate(zip(n.ops, n.comparators)):
                if i + 1 < len(n.ops) and not isinstance(other, (ast.Name, ast.Constant)):
                    unsupported(n, "中间含表达式的链式比较")
                right = self.expr(other)
                if isinstance(op, (ast.In, ast.NotIn)):
                    self.warn("成员判断按字符串或数组处理。")
                    terms.append(("!" if isinstance(op, ast.NotIn) else "") + f"({right}).includes({left})")
                else:
                    terms.append(f"({left} {OPERATORS[type(op)]} {right})")
                left = right
            return "(" + " && ".join(terms) + ")"
        if isinstance(n, ast.IfExp):
            return f"({self.condition(n.test)} ? {self.expr(n.body)} : {self.expr(n.orelse)})"
        if isinstance(n, ast.JoinedStr):
            parts = ['""']
            for x in n.values:
                if isinstance(x, ast.FormattedValue):
                    if x.format_spec or x.conversion not in (-1, 115):
                        unsupported(n, "格式化选项")
                    parts.append(f"String({self.expr(x.value)})")
                else:
                    parts.append(self.expr(x))
            return "(" + " + ".join(parts) + ")"
        if isinstance(n, ast.Lambda):
            return f"(({self.arguments(n)}) => {self.expr(n.body)})"
        if isinstance(n, ast.ListComp) and len(n.generators) == 1:
            gen = n.generators[0]
            if gen.is_async or not isinstance(gen.target, ast.Name):
                unsupported(n)
            name = self.expr(gen.target)
            base = f"Array.from({self.expr(gen.iter)})"
            for predicate in gen.ifs:
                base += f".filter(({name})=>{self.condition(predicate)})"
            return base + f".map(({name})=>{self.expr(n.elt)})"
        if isinstance(n, ast.Call):
            return self.call(n)
        unsupported(n)

    def call(self, n):
        args = [self.expr(x) for x in n.args]
        joined = ", ".join(args)
        if n.keywords:
            if (
                not isinstance(n.func, ast.Name)
                or n.func.id != "print"
                or any(kw.arg not in ("sep", "end") for kw in n.keywords)
            ):
                unsupported(n, "关键字参数")
            values = {kw.arg: self.expr(kw.value) for kw in n.keywords}
            sep = values.get("sep", '" "')
            text = f"[{joined}].map(String).join({sep})"
            if "end" in values and values["end"] != '"\\n"':
                self.warn("不换行输出依赖 Node.js 的 process.stdout。")
                return f"process.stdout.write({text} + {values['end']})"
            return f"console.log({text})"
        if isinstance(n.func, ast.Name):
            name = n.func.id
            if name in self.classes:
                return f"new {self.name(name)}({joined})"
            if name not in self.bound:
                if name == "print":
                    return f"console.log({joined})"
                if name == "range" and 1 <= len(args) <= 3:
                    return f"{self.helper('Range')}({joined})"
                if name in ("min", "max"):
                    return f"Math.{name}(" + ("..." if len(args) == 1 else "") + joined + ")"
                if name in ("abs", "pow"):
                    return f"Math.{name}({joined})"
                if name == "sum" and len(args) in (1, 2):
                    params = "a: number, b: number" if self.typed else "a, b"
                    return f"({args[0]}).reduce(({params}) => a + b, {args[1] if len(args) > 1 else '0'})"
                if len(args) == 1:
                    value = args[0]
                    if name == "len":
                        return f"({value}).length"
                    if name == "str":
                        return f"String({value})"
                    if name == "bool":
                        return self.condition(n.args[0])
                    if name == "float":
                        return f"Number({value})"
                    if name == "int":
                        return f"Math.trunc(Number({value}))"
                    if name == "list":
                        return f"Array.from({value})"
                    if name == "enumerate":
                        return f"Array.from({value}).entries()"
                if name in ("list", "dict", "str", "int", "float", "bool") and not args:
                    return {
                        "list": "[]",
                        "dict": "({})",
                        "str": '""',
                        "int": "0",
                        "float": "0",
                        "bool": "false",
                    }[name]
                if name in (
                    "range",
                    "enumerate",
                    "len",
                    "sum",
                    "open",
                    "input",
                    "repr",
                    "sorted",
                    "map",
                    "filter",
                    "zip",
                    "set",
                    "any",
                    "all",
                    "round",
                    "isinstance",
                    "type",
                    "eval",
                    "exec",
                    "tuple",
                    "reversed",
                ):
                    unsupported(n, name + "()")
        if isinstance(n.func, ast.Attribute):
            method = n.func.attr
            base = self.expr(n.func.value)
            if method == "join" and len(args) == 1:
                return f"({args[0]}).join({base})"
            if method in ("items", "keys", "values") and not args:
                key = "entries" if method == "items" else method
                return f"Object.{key}({base})"
            if method == "extend" and len(args) == 1:
                return f"({base}).push(...{args[0]})"
            if method == "split" and not args:
                return f"({base}).trim().split(/\\s+/)"
            if method in ("sort", "remove", "insert", "get", "format", "count") or (
                method in ("strip", "lstrip", "rstrip", "pop") and args
            ):
                unsupported(n, method + "()")
            if method in METHODS:
                return f"({base}).{METHODS[method]}({joined})"
        return f"{self.expr(n.func)}({joined})"

    def arguments(self, n, method=False):
        a = n.args
        if a.kwonlyargs or a.kwarg or a.vararg:
            unsupported(n, "可变参数或仅限关键字的参数")
        args = a.posonlyargs + a.args
        defaults = [None] * (len(args) - len(a.defaults)) + a.defaults
        if method and (not args or args[0].arg != "self"):
            unsupported(n, "缺少 self 的方法")
        items = []
        for arg, default in list(zip(args, defaults))[int(method) :]:
            value = self.name(arg.arg) + self.hint(arg.annotation, default is None)
            if default is not None:
                if not isinstance(default, ast.Constant):
                    unsupported(default, "动态或可变默认值")
                value += " = " + self.expr(default)
            items.append(value)
        return ", ".join(items)

    def line(self, text):
        self.lines.append("  " * self.indent + text)

    def block(self, body):
        self.indent += 1
        for n in body:
            self.statement(n)
        self.indent -= 1
        self.line("}")

    def function(self, n, method=False):
        if n.decorator_list:
            unsupported(n, "装饰器")
        old = self.in_method
        self.in_method = method
        args = n.args.posonlyargs + n.args.args
        self.scopes.append({a.arg for a in args})
        init = method and n.name == "__init__"
        name = "constructor" if init else self.name(n.name)
        prefix = "" if method else "function "
        result = "" if init else self.hint(n.returns)
        self.line(f"{prefix}{name}({self.arguments(n, method)}){result} {{")
        self.block(n.body)
        self.scopes.pop()
        self.in_method = old

    def declare(self, target, annotation=None):
        if isinstance(target, ast.Name) and target.id not in self.scopes[-1]:
            self.scopes[-1].add(target.id)
            return "var " + self.name(target) + self.hint(annotation)
        if isinstance(target, (ast.Tuple, ast.List)):
            for item in target.elts:
                if not isinstance(item, ast.Name):
                    unsupported(target)
                decl = self.declare(item)
                if decl.startswith("var "):
                    self.line(decl + ";")
        return self.expr(target)

    def statement(self, n):
        if isinstance(n, ast.FunctionDef):
            self.function(n)
        elif isinstance(n, ast.ClassDef):
            if n.bases or n.keywords or n.decorator_list:
                unsupported(n, "类继承或装饰器")
            self.line("class " + self.name(n.name) + " {")
            self.indent += 1
            if self.typed:
                fields = sorted(
                    {
                        x.attr
                        for x in ast.walk(n)
                        if isinstance(x, ast.Attribute)
                        and isinstance(x.value, ast.Name)
                        and x.value.id == "self"
                        and isinstance(x.ctx, ast.Store)
                    }
                )
                for field in fields:
                    self.line(f"{field}: any;")
                if fields:
                    self.warn("类的实例属性使用 any，请复核类型。")
            for child in n.body:
                if isinstance(child, ast.FunctionDef):
                    self.function(child, True)
                elif isinstance(child, ast.Pass):
                    continue
                elif isinstance(child, ast.Expr) and isinstance(child.value, ast.Constant):
                    self.statement(child)
                else:
                    unsupported(child, "类变量或类内语句")
            self.indent -= 1
            self.line("}")
        elif isinstance(n, (ast.Assign, ast.AnnAssign)):
            if isinstance(n, ast.Assign) and len(n.targets) != 1:
                unsupported(n, "链式赋值")
            target = n.targets[0] if isinstance(n, ast.Assign) else n.target
            lhs = self.declare(target, getattr(n, "annotation", None))
            rhs = " = " + self.expr(n.value) if n.value else ""
            self.line(lhs + rhs + ";")
        elif isinstance(n, ast.AugAssign):
            lhs = self.expr(n.target)
            if type(n.op) in OPERATORS:
                self.line(f"{lhs} {OPERATORS[type(n.op)]}= {self.expr(n.value)};")
            elif isinstance(n.target, ast.Name):
                self.line(f"{lhs} = {self.arithmetic(n.op, lhs, self.expr(n.value), n)};")
            else:
                unsupported(n)
        elif isinstance(n, ast.Expr):
            if isinstance(n.value, ast.Constant) and isinstance(n.value.value, str):
                for line in n.value.value.splitlines():
                    self.line("// " + line)
            else:
                self.line(self.expr(n.value) + ";")
        elif isinstance(n, ast.Return):
            self.line("return" + (" " + self.expr(n.value) if n.value else "") + ";")
        elif isinstance(n, ast.If):
            if ast.unparse(n.test) == "__name__ == '__main__'" and not n.orelse:
                self.warn("入口保护条件已展开为脚本入口。")
                for child in n.body:
                    self.statement(child)
                return
            self.line(f"if ({self.condition(n.test)}) {{")
            self.block(n.body)
            if n.orelse:
                self.line("else {")
                self.block(n.orelse)
        elif isinstance(n, (ast.For, ast.While)):
            if n.orelse:
                unsupported(n, "循环 else")
            if isinstance(n, ast.For):
                self.line(f"for ({self.declare(n.target)} of {self.expr(n.iter)}) {{")
            else:
                self.line(f"while ({self.condition(n.test)}) {{")
            self.block(n.body)
        elif isinstance(n, (ast.Break, ast.Continue)):
            self.line("break;" if isinstance(n, ast.Break) else "continue;")
        elif isinstance(n, ast.Import):
            for item in n.names:
                if item.name != "math":
                    unsupported(n, "import " + item.name)
                self.math[item.asname or item.name] = "Math"
        elif isinstance(n, ast.ImportFrom):
            if n.module in ("typing", "__future__"):
                return
            for item in n.names:
                if n.module != "math" or item.name not in MATH | {"pi", "e"}:
                    unsupported(n, "from " + str(n.module))
                key = item.name.upper() if item.name in ("pi", "e") else item.name
                self.math[item.asname or item.name] = "Math." + key
        elif not isinstance(n, ast.Pass):
            unsupported(n)


def write_script(source, lang):
    tree = ast.parse(source)
    writer = Writer(tree, lang == "ts")
    for node in tree.body:
        writer.statement(node)
    code = "\n".join(writer.prelude() + writer.lines)
    return dict(code=code, warnings=writer.warnings)
