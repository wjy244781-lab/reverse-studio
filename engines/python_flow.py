"""Structured branch regions for the CPython stack reader."""

import ast


def test_value(value, jump):
    if jump.opname == "POP_JUMP_IF_TRUE":
        return ast.UnaryOp(ast.Not(), value)
    if jump.opname != "POP_JUMP_IF_FALSE":
        raise ValueError("unsupported truth test")
    return value


def choice(reader, yes_start, else_start, bound, append_expression):
    jump = reader.items[else_start - 1]
    if jump.opname != "JUMP_FORWARD":
        raise ValueError("no expression join")
    join = reader.labels[jump.argval]
    if not yes_start < else_start <= join <= bound:
        raise ValueError("jump outside expression")
    yes = single_value(reader, yes_start, else_start - 1, append_expression)
    no = single_value(reader, else_start, join, append_expression)
    return yes, no, join


def single_value(reader, start, end, append_expression):
    values = []
    i = start
    while i < end:
        ins = reader.items[i]
        i += 1
        if ins.opname in {"TO_BOOL", "EXTENDED_ARG", "NOP"}:
            continue
        if ins.opname in {"POP_JUMP_IF_FALSE", "POP_JUMP_IF_TRUE"}:
            condition = test_value(values.pop(), ins)
            yes, no, i = choice(
                reader, i, reader.labels[ins.argval], end, append_expression
            )
            values.append(ast.IfExp(condition, yes, no))
        else:
            append_expression(ins, values)
    if len(values) != 1 or not isinstance(values[0], ast.expr):
        raise ValueError("region does not produce one expression")
    return values[0]


def compound_test(reader, jump_index, condition, end, append_expression):
    """Successive fallthrough tests sharing a false edge correspond to 'and'."""
    first = reader.items[jump_index]
    terms = [test_value(condition, first)]
    cursor = jump_index + 1
    for i in range(cursor, end):
        ins = reader.items[i]
        if (
            ins.opname.startswith(("STORE_", "JUMP_", "RETURN_", "FOR_ITER"))
            or ins.opname == "POP_TOP"
        ):
            break
        if ins.opname.startswith("POP_JUMP"):
            if ins.argval != first.argval or ins.opname not in {
                "POP_JUMP_IF_TRUE",
                "POP_JUMP_IF_FALSE",
            }:
                break
            try:
                term = single_value(reader, cursor, i, append_expression)
            except (ValueError, IndexError, TypeError, KeyError):
                break
            terms.append(test_value(term, ins))
            cursor = i + 1
    return (ast.BoolOp(ast.And(), terms) if len(terms) > 1 else terms[0]), cursor


def while_end(reader, body_start, branch):
    """CPython emits the same test at entry and immediately before the backedge."""
    if branch <= body_start or reader.items[branch - 1].opname != "JUMP_BACKWARD":
        return None
    if reader.labels[reader.items[branch - 1].argval] != body_start:
        return None
    head = body_start - 1
    tail = branch - 2
    while head >= 0 and tail >= body_start:
        x, y = reader.items[head], reader.items[tail]
        if (
            x.opname != y.opname
            or x.argval != y.argval
            or x.positions != y.positions
            or x.opname.startswith(("STORE_", "DELETE_", "IMPORT_"))
        ):
            break
        head -= 1
        tail -= 1
    if tail >= branch - 3:
        return None
    return tail + 1


def duplicated_loop_exit(items, start, finish, end):
    """A compiler-inlined return may replace the forward jump after BREAK."""
    for cleanup in range(finish - 2, start - 1, -1):
        if items[cleanup].opname != "POP_TOP":
            continue
        tail = items[cleanup + 1 : finish]
        for joined in range(finish + 2, end - len(tail) + 1):
            if all(
                x.opname == y.opname
                and x.argval == y.argval
                and x.positions == y.positions
                for x, y in zip(tail, items[joined : joined + len(tail)])
            ):
                return cleanup, joined
        break
    raise ValueError("unrecognized return at loop exit")
