"""Conservative stack-to-AST recovery for CPython 3.13. Callers recompile every candidate."""

import ast
import dis
import inspect
from types import CodeType

if __package__:
    from . import python_definitions as definitions
    from . import python_flow as flow
    from . import python_exceptions, python_iterators, python_patterns
else:
    import python_definitions as definitions
    import python_flow as flow
    import python_exceptions
    import python_iterators
    import python_patterns


class Unsupported(ValueError):
    """A region cannot be represented by this reader's structured statements."""


def require(condition):
    if not condition:
        raise Unsupported()


BINARY = dict(
    zip(
        ("+", "-", "*", "/", "//", "%", "**", "<<", ">>", "|", "&", "^", "@"),
        (
            ast.Add,
            ast.Sub,
            ast.Mult,
            ast.Div,
            ast.FloorDiv,
            ast.Mod,
            ast.Pow,
            ast.LShift,
            ast.RShift,
            ast.BitOr,
            ast.BitAnd,
            ast.BitXor,
            ast.MatMult,
        ),
    )
)
COMPARE = {
    "==": ast.Eq,
    "!=": ast.NotEq,
    ">=": ast.GtE,
    "<=": ast.LtE,
    ">": ast.Gt,
    "<": ast.Lt,
}
UNARY = {"UNARY_NEGATIVE": ast.USub, "UNARY_INVERT": ast.Invert, "UNARY_NOT": ast.Not}
STORES = {"STORE_NAME", "STORE_FAST", "STORE_DEREF", "STORE_GLOBAL"}
NULL = object()


def ops(code):
    # Superinstructions carry two local indexes. Keep the original offset for incoming jumps.
    double = {
        "LOAD_FAST_LOAD_FAST": ("LOAD_FAST", "LOAD_FAST"),
        "STORE_FAST_STORE_FAST": ("STORE_FAST", "STORE_FAST"),
        "STORE_FAST_LOAD_FAST": ("STORE_FAST", "LOAD_FAST"),
    }
    for item in dis.get_instructions(code):
        if item.opname in double:
            for opname, name in zip(double[item.opname], item.argval, strict=True):
                yield item._replace(opname=opname, argval=name)
        else:
            yield item


def pop_values(stack, n):
    require(0 <= n <= len(stack))
    if n == 0:
        return []
    values = stack[-n:]
    del stack[-n:]
    return values


def const(expr):
    require(isinstance(expr, ast.Constant))
    return expr.value


def fstring(parts):
    body = []
    for part in parts:
        if isinstance(part, ast.JoinedStr):
            body.extend(part.values)
        else:
            require(isinstance(const(part), str))
            body.append(part)
    return ast.JoinedStr(body)


def expression(item, stack):
    op, value = item.opname, item.argval
    if op in {"LOAD_NAME", "LOAD_FAST", "LOAD_GLOBAL", "LOAD_FAST_CHECK", "LOAD_DEREF"}:
        stack.append(ast.Name(value, ast.Load()))
        if op == "LOAD_GLOBAL" and item.arg & 1:
            stack.append(NULL)
    elif op == "LOAD_CONST":
        stack.append(value if isinstance(value, CodeType) else ast.Constant(value))
    elif op == "LOAD_ATTR":
        stack.append(ast.Attribute(stack.pop(), value, ast.Load()))
        if item.arg & 1:
            stack.append(NULL)
    elif op == "PUSH_NULL":
        stack.append(NULL)
    elif op == "COPY":
        stack.append(stack[-item.arg])
    elif op == "LOAD_BUILD_CLASS":
        stack.append(definitions.BUILD_CLASS)
    elif op == "LOAD_SUPER_ATTR":
        func, cls, obj = pop_values(stack, 3)
        call = ast.Call(func, [cls, obj] if item.arg & 2 else [], [])
        stack.append(ast.Attribute(call, value, ast.Load()))
        if item.arg & 1:
            stack.append(NULL)
    elif op == "SET_FUNCTION_ATTRIBUTE":
        definition = stack.pop()
        require(isinstance(definition, definitions.Definition))
        definition.attributes[item.argrepr] = stack.pop()
        stack.append(definition)
    elif op in {"CALL", "CALL_KW"}:
        if op == "CALL" and item.arg == 0 and isinstance(stack[-1], definitions.Definition):
            definition = stack.pop()
            definition.decorators.insert(0, stack.pop())
            stack.append(definition)
            return
        keys = const(stack.pop()) if op == "CALL_KW" else ()
        require(
            isinstance(keys, tuple)
            and all(isinstance(k, str) for k in keys)
            and len(keys) <= item.arg
        )
        values = pop_values(stack, item.arg)
        require(stack.pop() is NULL)
        function = stack.pop()
        positional = len(values) - len(keys)
        keywords = [ast.keyword(k, v) for k, v in zip(keys, values[positional:])]
        if function is definitions.BUILD_CLASS:
            definition, cls_name, *bases = values[:positional]
            require(isinstance(definition, definitions.Definition) and const(cls_name) == definition.code.co_name)
            definition.bases = bases
            definition.keywords = keywords
            stack.append(definition)
            return
        stack.append(
            ast.Call(
                function,
                values[:positional],
                keywords,
            )
        )
    elif op == "BINARY_OP":
        left, right = pop_values(stack, 2)
        symbol = item.argrepr
        operator = BINARY[symbol.rstrip("=")]()
        if symbol.endswith("="):
            require(isinstance(left, (ast.Name, ast.Subscript, ast.Attribute)))
            stack.append(ast.AugAssign(left, operator, right))
        else:
            stack.append(ast.BinOp(left, operator, right))
    elif op in UNARY:
        stack.append(ast.UnaryOp(UNARY[op](), stack.pop()))
    elif op in {"COMPARE_OP", "IS_OP", "CONTAINS_OP"}:
        left, right = pop_values(stack, 2)
        if op == "IS_OP":
            typ = ast.IsNot if value else ast.Is
        elif op == "CONTAINS_OP":
            typ = ast.NotIn if value else ast.In
        else:
            typ = COMPARE[value]
        stack.append(ast.Compare(left, [typ()], [right]))
    elif op in {"BUILD_LIST", "BUILD_TUPLE", "BUILD_SET"}:
        values = pop_values(stack, item.arg)
        maker = {
            "BUILD_LIST": ast.List,
            "BUILD_TUPLE": ast.Tuple,
            "BUILD_SET": ast.Set,
        }[op]
        stack.append(maker(values) if maker is ast.Set else maker(values, ast.Load()))
    elif op == "BUILD_CONST_KEY_MAP":
        keys = const(stack.pop())
        require(isinstance(keys, tuple) and len(keys) == item.arg)
        stack.append(
            ast.Dict([ast.Constant(k) for k in keys], pop_values(stack, item.arg))
        )
    elif op == "BUILD_MAP":
        pairs = pop_values(stack, item.arg * 2)
        stack.append(ast.Dict(pairs[::2], pairs[1::2]))
    elif op in {"DICT_MERGE", "DICT_UPDATE"} and item.arg == 1:
        mapping = stack.pop()
        require(isinstance(stack[-1], ast.Dict))
        stack[-1].keys.append(None)
        stack[-1].values.append(mapping)
    elif op == "CALL_FUNCTION_EX":
        keywords = []
        if item.arg & 1:
            mapping = stack.pop()
            if isinstance(mapping, ast.Dict):
                for key, val in zip(mapping.keys, mapping.values):
                    keywords.append(ast.keyword(None if key is None else const(key), val))
            else:
                keywords.append(ast.keyword(None, mapping))
        args = stack.pop()
        if isinstance(args, ast.Tuple):
            positional = args.elts
        elif isinstance(args, ast.Constant) and args.value == ():
            positional = []
        else:
            positional = [ast.Starred(args, ast.Load())]
        require(stack.pop() is NULL)
        stack.append(ast.Call(stack.pop(), positional, keywords))
    elif op == "LIST_EXTEND" and item.arg == 1:
        values = stack.pop()
        require(isinstance(stack[-1], ast.List))
        if isinstance(values, ast.Constant) and isinstance(values.value, tuple):
            stack[-1].elts.extend(ast.Constant(x) for x in values.value)
        else:
            stack[-1].elts.append(ast.Starred(values, ast.Load()))
    elif op in {"BINARY_SLICE", "BINARY_SUBSCR"}:
        if op == "BINARY_SLICE":
            lo, hi = pop_values(stack, 2)
            subscript = ast.Slice(lo, hi, None)
        else:
            subscript = stack.pop()
        stack.append(ast.Subscript(stack.pop(), subscript, ast.Load()))
    elif op == "BUILD_SLICE":
        require(item.arg in (2, 3))
        stack.append(ast.Slice(*pop_values(stack, item.arg)))
    elif op == "CONVERT_VALUE":
        # Keep conversion attached to the operand until FORMAT_* consumes it.
        conversion = {"str": "s", "repr": "r", "ascii": "a"}[item.argrepr]
        stack.append(ast.FormattedValue(stack.pop(), ord(conversion), None))
    elif op in {"FORMAT_SIMPLE", "FORMAT_WITH_SPEC"}:
        spec = fstring([stack.pop()]) if op == "FORMAT_WITH_SPEC" else None
        field = stack.pop()
        field = (
            field
            if isinstance(field, ast.FormattedValue)
            else ast.FormattedValue(field, -1, None)
        )
        field.format_spec = spec
        stack.append(ast.JoinedStr([field]))
    elif op == "BUILD_STRING":
        stack.append(fstring(pop_values(stack, item.arg)))
    else:
        raise Unsupported(op)


class Reader:
    def __init__(self, code):
        self.break_cleanups = set()
        self.code = code
        self.items = []
        for instruction in ops(code):
            self.items.append(instruction)
            if len(self.items) > 160_000:
                raise Unsupported("栈分析所需的中间表示超过内存预算")
        self.labels = {
            item.offset: i for i, item in reversed(list(enumerate(self.items)))
        }
        self.protected = python_exceptions.ProtectedSuites(self)

    def stores(self, i, count, end):
        require(0 < count <= end - i)
        targets = []
        while len(targets) < count:
            require(i < end)
            item = self.items[i]
            i += 1
            if item.opname == "EXTENDED_ARG":
                continue
            require(item.opname in STORES)
            targets.append(ast.Name(item.argval, ast.Store()))
        return targets, i

    def target(self, i, end):
        require(i < end)
        if self.items[i].opname == "UNPACK_SEQUENCE":
            targets, i = self.stores(i + 1, self.items[i].arg, end)
            return ast.Tuple(targets, ast.Store()), i
        targets, i = self.stores(i, 1, end)
        return targets[0], i

    def assign(self, i, stack, end):
        # First evaluate all RHS expressions in their original order. Stack permutations
        # before the stores determine which name receives each of those values.
        require(stack and all(isinstance(x, (ast.expr, ast.AugAssign)) for x in stack))
        order = list(range(len(stack)))
        targets = [None] * len(stack)
        while order:
            require(i < end)
            item = self.items[i]
            i += 1
            if item.opname == "EXTENDED_ARG":
                continue
            if item.opname == "SWAP":
                require(1 <= item.arg <= len(order))
                order[-1], order[-item.arg] = order[-item.arg], order[-1]
            else:
                require(item.opname in STORES)
                targets[order.pop()] = ast.Name(item.argval, ast.Store())
        values = pop_values(stack, len(stack))
        if len(values) == 1:
            value = values[0]
            if isinstance(value, ast.AugAssign):
                require(value.target.id == targets[0].id)
                value.target = targets[0]
                return value, i
            return ast.Assign([targets[0]], value), i
        return ast.Assign(
            [ast.Tuple(targets, ast.Store())], ast.Tuple(values, ast.Load())
        ), i

    def chained_names(self, i, end):
        # Intermediate stores consume copies. The final store consumes the
        # original, so an expression with side effects must run exactly once.
        targets = []
        while i + 1 < end and self.items[i].opname == "COPY" and self.items[i].arg == 1:
            name = self.items[i + 1]
            if name.opname not in STORES:
                return None
            targets.append(ast.Name(name.argval, ast.Store()))
            i += 2
        if targets and i < end and self.items[i].opname in STORES:
            targets.append(ast.Name(self.items[i].argval, ast.Store()))
            return targets, i + 1
        return None

    def import_statement(self, i, end, stack):
        module = self.items[i].argval
        require(len(stack) == 2)
        imports, level = const(stack.pop()), const(stack.pop())
        if imports is None:
            targets, i = self.stores(i + 1, 1, end)
            name = targets[0].id
            alias = None if name == module.partition(".")[0] else name
            return ast.Import([ast.alias(module, alias)]), i
        names = []
        i += 1
        for expected in imports:
            require(
                i < end
                and self.items[i].opname == "IMPORT_FROM"
                and self.items[i].argval == expected
            )
            targets, i = self.stores(i + 1, 1, end)
            names.append(
                ast.alias(
                    expected, targets[0].id if targets[0].id != expected else None
                )
            )
        require(i < end and self.items[i].opname == "POP_TOP")
        return ast.ImportFrom(module or None, names, level), i + 1

    def block(self, i, end, loop=None):
        body = []
        stack = []
        while i < end:
            item = self.items[i]
            op = item.opname
            if self.code.co_exceptiontable and (entry := self.protected.at(i)):
                require(not stack)
                stmt, i = self.protected.suite(i, entry, loop)
                body.append(stmt)
                continue
            i += 1
            if op in {"RESUME", "NOP", "EXTENDED_ARG", "TO_BOOL", "MAKE_CELL", "COPY_FREE_VARS"}:
                continue
            if op == "RETURN_GENERATOR":
                require(i < end and self.items[i].opname == "POP_TOP")
                i += 1
                continue
            after = python_iterators.iteration_expr(self, i - 1, stack, end)
            if after is not None:
                i = after
                continue
            if python_patterns.starts(self.items, i - 1, end):
                require(len(stack) == 1)
                stmt, i = python_patterns.match_statement(self, i - 1, end, loop, stack.pop())
            elif (op == "COPY" and len(stack) == 1 and isinstance(stack[0], ast.expr)
                  and (chain := self.chained_names(i - 1, end))):
                targets, i = chain
                stmt = ast.Assign(targets, stack.pop())
            elif op in STORES and stack and isinstance(stack[-1], definitions.Definition):
                definition = stack.pop()
                require(definition.code.co_name == item.argval)
                stmt = definition.node(Reader, function_node)
            elif op == "SWAP" and any(isinstance(v, ast.AugAssign) for v in stack):
                stack[-1], stack[-item.arg] = stack[-item.arg], stack[-1]
                continue
            elif op in STORES or op == "SWAP":
                stmt, i = self.assign(i - 1, stack, end)
            elif op == "BEFORE_WITH":
                stmt, i = self.protected.with_statement(i, stack.pop(), loop)
            elif op == "RAISE_VARARGS":
                values = pop_values(stack, item.arg)
                stmt = ast.Raise(values[0] if values else None, values[1] if len(values) == 2 else None)
            elif op == "IMPORT_NAME":
                stmt, i = self.import_statement(i - 1, end, stack)
            elif op == "UNPACK_SEQUENCE":
                target, i = self.target(i - 1, end)
                stmt = ast.Assign([target], stack.pop())
            elif op == "STORE_SUBSCR":
                rhs, collection, key = pop_values(stack, 3)
                if isinstance(rhs, ast.AugAssign):
                    require(isinstance(rhs.target, ast.Subscript) and rhs.target.value is collection
                            and rhs.target.slice is key)
                    rhs.target.ctx = ast.Store()
                    stmt = rhs
                else:
                    stmt = ast.Assign([ast.Subscript(collection, key, ast.Store())], rhs)
            elif op == "STORE_ATTR":
                rhs, obj = pop_values(stack, 2)
                stmt = ast.Assign([ast.Attribute(obj, item.argval, ast.Store())], rhs)
            elif op == "POP_TOP":
                if not stack and i - 1 in self.break_cleanups:
                    stmt = ast.Break()
                elif not stack and loop is not None and i < end and self.items[i].opname == "JUMP_FORWARD":
                    stmt = ast.Break()
                    i += 1
                else:
                    stmt = ast.Expr(stack.pop())
            elif op == "JUMP_BACKWARD" and item.argval == loop:
                stmt = ast.Continue()
            elif op in {"RETURN_CONST", "RETURN_VALUE"}:
                value = (
                    ast.Constant(item.argval) if op == "RETURN_CONST" else stack.pop()
                )
                if self.code.co_name == "<module>":
                    require(
                        isinstance(value, ast.Constant)
                        and value.value is None
                        and not stack
                        and i == end
                    )
                    continue
                stmt = ast.Return(value)
                if self.code.co_flags & inspect.CO_ASYNC_GENERATOR and isinstance(value, ast.Constant) and value.value is None:
                    stmt = ast.Return(None)
            elif op == "GET_ITER":
                require(i < end and self.items[i].opname == "FOR_ITER")
                finish = self.labels[self.items[i].argval]
                require(
                    i + 2 < finish < end - 1
                    and self.items[finish].opname == "END_FOR"
                    and self.items[finish + 1].opname == "POP_TOP"
                )
                back = self.items[finish - 1]
                if back.opname == "JUMP_FORWARD":
                    after = self.labels[back.argval]
                    require(finish + 2 <= after <= end)
                    loop_end = finish
                elif back.opname in {"RETURN_VALUE", "RETURN_CONST"}:
                    cleanup, after = flow.duplicated_loop_exit(self.items, i + 1, finish, end)
                    self.break_cleanups.add(cleanup)
                    loop_end = cleanup + 1
                else:
                    require(back.opname == "JUMP_BACKWARD" and back.argval == self.items[i].offset)
                    after, loop_end = finish + 2, finish - 1
                target, start = self.target(i + 1, finish)
                loop_body = self.block(start, loop_end, self.items[i].offset) or [
                    ast.Pass()
                ]
                stmt = ast.For(target, stack.pop(), loop_body, self.block(finish + 2, after, loop))
                i = after
            elif op in {"POP_JUMP_IF_FALSE", "POP_JUMP_IF_TRUE"}:
                branch = self.labels[item.argval]
                require(i < branch <= end)
                condition, i = flow.compound_test(self, i-1, stack.pop(), branch, expression)
                if (tail := flow.while_end(self, i, branch)) is not None:
                    stmt = ast.While(condition, self.block(i, tail, loop) or [ast.Pass()], [])
                    require(not stack)
                    body.append(stmt)
                    i = branch
                    continue
                last = self.items[branch - 1]
                if last.opname == "JUMP_FORWARD":
                    try:
                        yes_value, no_value, after = flow.choice(self, i, branch, end, expression)
                    except (ValueError, IndexError, TypeError, KeyError):
                        pass
                    else:
                        stack.append(ast.IfExp(condition, yes_value, no_value))
                        i = after
                        continue
                    join = self.labels[last.argval]
                    require(branch < join <= end)
                    yes, no = (
                        self.block(i, branch - 1, loop),
                        self.block(branch, join, loop),
                    )
                    i = join
                elif last.opname == "JUMP_BACKWARD" and last.argval == loop:
                    yes, no = (
                        self.block(i, branch - 1, loop),
                        self.block(branch, end, loop),
                    )
                    if not yes:
                        # CPython can duplicate the loop backedge into the empty arm.
                        condition = (
                            condition.operand
                            if isinstance(condition, ast.UnaryOp)
                            and isinstance(condition.op, ast.Not)
                            else ast.UnaryOp(ast.Not(), condition)
                        )
                        yes, no = no, []
                    i = end
                else:
                    yes, no = self.block(i, branch, loop), []
                    i = branch
                    # A ternary return can compile to LOAD_CONST / RETURN_VALUE
                    # on one arm, while an explicit return would use RETURN_CONST.
                    if (last.opname == "RETURN_VALUE" and len(yes) == 1 and isinstance(yes[0], ast.Return)
                            and branch >= 2 and self.items[branch-2].opname == "LOAD_CONST"):
                        other = self.block(branch, end, loop)
                        if len(other) == 1 and isinstance(other[0], ast.Return):
                            body.append(ast.Return(ast.IfExp(condition, yes[0].value, other[0].value)))
                            require(not stack)
                            return body
                stmt = ast.If(condition, yes or [ast.Pass()], no)
            elif op == "MAKE_FUNCTION":
                code = stack.pop()
                require(isinstance(code, CodeType))
                stack.append(definitions.Definition(code))
                continue
            else:
                expression(item, stack)
                continue
            require(not stack)
            body.append(stmt)
        require(not stack)
        return body

    def statements(self):
        return self.block(0, python_iterators.body_end(self.items, self.code))


def function_node(code, attributes=None):
    require(code.co_name.isidentifier())
    names = iter(code.co_varnames)

    def take(n):
        return [ast.arg(next(names)) for _ in range(n)]

    posonly = take(code.co_posonlyargcount)
    positional = take(code.co_argcount - code.co_posonlyargcount)
    keyword = take(code.co_kwonlyargcount)
    vararg = next(names) if code.co_flags & inspect.CO_VARARGS else None
    kwarg = next(names) if code.co_flags & inspect.CO_VARKEYWORDS else None
    args = ast.arguments(
        posonly,
        positional,
        ast.arg(vararg) if vararg else None,
        keyword,
        [None] * len(keyword),
        ast.arg(kwarg) if kwarg else None,
        [],
    )
    reader = Reader(code)
    body = reader.statements()
    writes = {ins.argval for ins in reader.items if ins.opname in {"STORE_DEREF", "DELETE_DEREF"}}
    nonlocal_names = [name for name in code.co_freevars if name in writes]
    if nonlocal_names:
        body.insert(0, ast.Nonlocal(nonlocal_names))
    writes_global = sorted({ins.argval for ins in reader.items if ins.opname in {"STORE_GLOBAL", "DELETE_GLOBAL"}})
    if writes_global:
        body.insert(0, ast.Global(writes_global))
    kind = ast.AsyncFunctionDef if code.co_flags & (inspect.CO_COROUTINE | inspect.CO_ASYNC_GENERATOR) else ast.FunctionDef
    node = kind(
        name=code.co_name,
        args=args,
        body=body,
        decorator_list=[],
        returns=None,
        type_comment=None,
        type_params=[],
    )
    definitions.function_attributes(node, attributes or {}, code)
    return node


def source(statements):
    module = ast.Module(body=statements, type_ignores=[])
    text = ast.unparse(ast.fix_missing_locations(module)) + "\n"
    return definitions.align_class_lines(module, text)
