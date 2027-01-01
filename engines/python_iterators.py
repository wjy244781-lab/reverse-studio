"""Reconstruct CPython 3.13 comprehensions, generator suspension and await expressions."""

import ast
import dis
from types import CodeType

if __package__:
    from . import python_stack as s
else:
    import python_stack as s


def names(items, start, *expected):
    return tuple(op.opname for op in items[start : start + len(expected)]) == expected


def body_end(items, code):
    """Compiler-generated restore/throw handlers follow the last source-level return."""
    if code.co_exceptiontable:
        for i in range(len(items) - 1, -1, -1):
            if items[i].opname in {"RETURN_VALUE", "RETURN_CONST"}:
                return i + 1
    return len(items)


def send_end(reader, i):
    items = reader.items
    s.require(
        names(
            items,
            i,
            "LOAD_CONST",
            "SEND",
            "YIELD_VALUE",
            "RESUME",
            "JUMP_BACKWARD_NO_INTERRUPT",
            "END_SEND",
        )
    )
    s.require(
        items[i].argval is None
        and items[i + 1].argval == items[i + 5].offset
        and items[i + 4].argval == items[i + 1].offset
    )
    return i + 6


def iteration_expr(reader, i, stack, end):
    """Handle expressions spanning instructions. Return the next index or None."""
    items = reader.items
    item = items[i]
    op = item.opname
    if (
        op == "MAKE_FUNCTION"
        and stack
        and isinstance(stack[-1], CodeType)
        and stack[-1].co_name == "<genexpr>"
    ):
        stack[-1] = GeneratorFactory(stack[-1])
        return i + 1
    if op in {"GET_AWAITABLE", "GET_YIELD_FROM_ITER"}:
        after = send_end(reader, i + 1)
        stack.append((ast.Await if op == "GET_AWAITABLE" else ast.YieldFrom)(stack.pop()))
        return after
    if op == "YIELD_VALUE":
        stack.append(ast.Yield(stack.pop()))
        return i + 1
    if op == "CALL_INTRINSIC_1" and item.argrepr == "INTRINSIC_ASYNC_GEN_WRAP":
        return i + 1
    if op not in {"GET_ITER", "GET_AITER"} or i + 1 >= end:
        return None
    if items[i + 1].opname == "LOAD_FAST_AND_CLEAR":
        result, after = inline_comprehension(reader, i + 1, stack.pop(), end)
        stack.append(result)
        return after
    if (
        len(stack) >= 2
        and isinstance(stack[-2], GeneratorFactory)
        and items[i + 1].opname == "CALL"
        and items[i + 1].arg == 0
    ):
        iterable = stack.pop()
        factory = stack.pop()
        stack.append(factory.apply(iterable))
        return i + 2
    return None


class GeneratorFactory:
    def __init__(self, code):
        self.code = code

    def apply(self, iterable):
        reader = s.Reader(self.code)
        items = reader.items
        resume = next((i for i, item in enumerate(items) if item.opname == "RESUME"), None)
        s.require(resume is not None)
        start = resume + 1
        s.require(
            names(items, start, "LOAD_FAST", "GET_ITER", "FOR_ITER") and items[start].argval == ".0"
        )
        clauses = []
        expr, _ = comprehension_loop(reader, start + 2, iterable, "YIELD_VALUE", clauses)
        return ast.GeneratorExp(expr, clauses)


def inline_comprehension(reader, i, iterable, end):
    items = reader.items
    saved = []
    while i < end and items[i].opname == "LOAD_FAST_AND_CLEAR":
        saved.append(items[i].argval)
        i += 1
    s.require(
        i + 4 < end
        and items[i].opname == "SWAP"
        and items[i + 1].arg == 0
        and items[i + 2].opname == "SWAP"
    )
    emit = {"BUILD_LIST": "LIST_APPEND", "BUILD_SET": "SET_ADD", "BUILD_MAP": "MAP_ADD"}[
        items[i + 1].opname
    ]
    i += 3
    if items[i].opname == "GET_ITER":
        i += 1
    clauses = []
    value, i = comprehension_loop(reader, i, iterable, emit, clauses)
    s.require(i < end and items[i].opname == "SWAP")
    i += 1
    restored = []
    while i < end and len(restored) < len(saved) and items[i].opname == "STORE_FAST":
        restored.append(items[i].argval)
        i += 1
    s.require(sorted(restored) == sorted(saved))
    if emit == "MAP_ADD":
        expr = ast.DictComp(value[0], value[1], clauses)
    else:
        expr = (ast.ListComp if emit == "LIST_APPEND" else ast.SetComp)(value, clauses)
    return expr, i


def comprehension_loop(reader, index, iterable, emit, clauses):
    items = reader.items
    head = items[index]
    is_async = head.opname == "GET_ANEXT"
    if is_async:
        entry = next(
            (e for e in dis.Bytecode(reader.code).exception_entries if e.start == head.offset), None
        )
        s.require(entry is not None)
        finish = reader.labels[entry.target]
        s.require(items[finish].opname == "END_ASYNC_FOR")
        start = send_end(reader, index + 1)
        after = finish + 1
    else:
        s.require(head.opname == "FOR_ITER")
        finish = reader.labels[head.argval]
        s.require(names(items, finish, "END_FOR", "POP_TOP"))
        start = index + 1
        after = finish + 2
    target, i = reader.target(start, finish)
    clause = ast.comprehension(target, iterable, [], int(is_async))
    clauses.append(clause)
    stack = []
    alternatives = []
    success_target = None
    while i < finish:
        item = items[i]
        op = item.opname
        if op == emit:
            s.require(not alternatives and len(stack) == (2 if emit == "MAP_ADD" else 1))
            return (stack if emit == "MAP_ADD" else stack[0]), after
        if op in {"TO_BOOL", "EXTENDED_ARG", "NOP"}:
            i += 1
        elif op in {"POP_JUMP_IF_TRUE", "POP_JUMP_IF_FALSE"}:
            term = stack.pop()
            s.require(not stack and (success_target is None or success_target == item.argval))
            success_target = item.argval
            alternatives.append(term if op == "POP_JUMP_IF_TRUE" else ast.UnaryOp(ast.Not(), term))
            i += 1
            if items[i].opname == "JUMP_BACKWARD":
                s.require(items[i].argval == head.offset and items[i + 1].offset == success_target)
                clause.ifs.append(
                    alternatives[0] if len(alternatives) == 1 else ast.BoolOp(ast.Or(), alternatives)
                )
                alternatives = []
                success_target = None
                i += 1
        elif (
            op == "COPY"
            and item.arg == 1
            and items[i + 1].opname in {"STORE_FAST", "STORE_GLOBAL", "STORE_DEREF"}
        ):
            stack.append(ast.NamedExpr(ast.Name(items[i + 1].argval, ast.Store()), stack.pop()))
            i += 2
        elif names(items, i, "GET_ITER", "GET_ITER", "FOR_ITER"):
            s.require(len(stack) == 1 and not alternatives)
            value, _ = comprehension_loop(reader, i + 2, stack.pop(), emit, clauses)
            return value, after
        else:
            handled = iteration_expr(reader, i, stack, finish)
            if handled is None:
                s.expression(item, stack)
                i += 1
            else:
                i = handled
    raise s.Unsupported("未定位到推导式的结果表达式")
