"""Independent ctypes callers for the ten authored Windows x64 fixture interfaces."""

from __future__ import annotations

import ctypes as ct
import json
from collections import deque
from pathlib import Path

I32 = ct.c_int32
I64 = ct.c_int64
I16 = ct.c_int16
PTR = ct.POINTER
REF = ct.byref


def bind(lib, name, result, *args):
    fn = getattr(lib, name)
    fn.restype = result
    fn.argtypes = list(args)
    return fn


def record(function, args, returned, **outputs):
    return {"function": function, "args": args, "return": returned, **outputs}


def ints(values):
    # Reserve a valid address even when the logical input is empty.
    return (I32 * max(len(values), 1))(*values)


def price(lib):
    call = bind(lib, "price", I32, I32, I32, I32)
    for age in (-1, 0, 5, 6, 17, 18, 59, 60):
        for count in (-1, 0, 1, 9, 10, 19, 20, 80, 81):
            for weekend in (0, 1):
                args = [age, count, weekend]
                yield record("price", args, call(*args))


def occurrences(lib):
    call = bind(lib, "occurrences", I32, PTR(I32), I32, I32)
    for values in ([], [7], [-5, -1, 0, 3, 15], [-2, 0, 0, 7, 7, 7, 20]):
        for target in (-6, -2, 0, 3, 7, 20, 21):
            arr = ints(values)
            result = call(arr, len(values), target)
            yield record("occurrences", [values, target], result, data=list(arr))


def peak(lib):
    call = bind(lib, "peak", I32, PTR(I32), I32, PTR(I32), PTR(I32))
    for values in (
        [],
        [0],
        [-5],
        [-7, -4, -6],
        [-2, 3, -1, 5, -8, 4],
        [2, -2, 2],
        [0, 3, 0],
        [1, 2, 3, 4],
        [9, -2, -4, 20],
    ):
        arr = ints(values)
        first, last = I32(-111), I32(-222)
        result = call(arr, len(values), REF(first), REF(last))
        yield record(
            "peak", [values], result, first=first.value, last=last.value, data=list(arr)
        )


class Task(ct.Structure):
    pass


Task._fields_ = [
    ("hours", I32),
    ("workers", I32),
    ("left", PTR(Task)),
    ("right", PTR(Task)),
]


def workload(lib):
    call = bind(lib, "workload", I32, PTR(Task))
    one, two, three = Task(2, 3), Task(5, 2), Task(-1, 4)
    branch = Task(4, 5, ct.pointer(one), ct.pointer(two))
    top = Task(1, 1, ct.pointer(branch), ct.pointer(three))
    shared = Task(0, 1, ct.pointer(branch), ct.pointer(branch))
    for name, root in [
        ("empty", None),
        ("leaf A", one),
        ("leaf B", two),
        ("negative leaf", three),
        ("two children", branch),
        ("nested children", top),
        ("shared subtree", shared),
    ]:
        yield record("workload", [name], call(None if root is None else REF(root)))


def interpolate(lib):
    call = bind(lib, "interpolate", I32, PTR(I32), I32, I32)
    for values in ([], [5], [80, -13, 0, 45], [-15, 5, 37]):
        for x in (-21, 0, 1, 25, 99, 100, 101, 250, 300, 701):
            arr = ints(values)
            value = call(arr, len(values), x)
            yield record("interpolate", [values, x], value, data=list(arr))


def calendar(lib):
    call = bind(lib, "monthDays", I32, I32, I32)
    for year in (1899, 1900, 2000, 2001, 2004, 2100, 2400):
        for month in range(0, 14):
            yield record("monthDays", [year, month], call(year, month))


def insert(lib):
    for name, ty, limit in (("small", I16, 32767), ("large", I64, (1 << 49) - 1)):
        call = bind(lib, name, None, PTR(ty), I32, ty)
        for values in ([], [0], [-5, 0, 0, 9], [-limit, 5, limit]):
            for value in (-limit, -7, 0, 7, limit):
                # One spare slot for the insertion; guard outside the specified array.
                data = (ty * (len(values) + 2))(*values, -12, 29)
                call(data, len(values), value)
                yield record(name, [values, value], None, data=list(data))


class Ring(ct.Structure):
    _fields_ = [("values", I32 * 32), ("head", I32), ("tail", I32)]


def ring_plan():
    return (
        [("dequeue", None)]
        + [("enqueue", i - 15) for i in range(31)]
        + [("enqueue", 9999)]
        + [("dequeue", None)] * 16
        + [("enqueue", -571 - i) for i in range(16)]
        + [("enqueue", 9999)]
        + [("dequeue", None)] * 32
        + [("enqueue", 0), ("dequeue", None)]
    )


def ring(lib, oracle=False):
    push = bind(lib, "enqueue", I32, PTR(Ring), I32)
    pop = bind(lib, "dequeue", I32, PTR(Ring), PTR(I32))
    state = Ring()
    expected = deque()
    for name, arg in ring_plan():
        previous = bytes(state)
        if name == "enqueue":
            ret = push(REF(state), arg)
            if oracle:
                assert ret == int(len(expected) < 31), (name, arg)
                if ret:
                    expected.append(arg)
            args = [arg]
            outputs = {}
        else:
            sentinel = -190013
            out = I32(sentinel)
            ret = pop(REF(state), REF(out))
            if oracle:
                assert ret == int(bool(expected)), name
                assert out.value == (expected.popleft() if ret else sentinel)
            args = []
            outputs = {"out": out.value}
        if oracle:
            if not ret:
                assert bytes(state) == previous
            assert 0 <= state.head < 32 and 0 <= state.tail < 32
            assert [
                state.values[(state.head + i) % 32] for i in range(len(expected))
            ] == list(expected)
            assert (state.tail - state.head) % 32 == len(expected)
        yield record(
            name,
            args,
            ret,
            **outputs,
            head=state.head,
            tail=state.tail,
            values=list(state.values),
        )


class Pair(ct.Structure):
    _fields_ = [("value", I32), ("derivative", I32)]


def polynomial(lib):
    call = bind(lib, "evaluate", None, PTR(Pair), PTR(I32), I32, I32)
    for coeff in ([], [4], [0, 3, -2], [-7, 0, 1, 5]):
        for x in (-3, -1, 0, 1, 2, 7):
            out = Pair(-111, -222)
            arr = ints(coeff)
            call(REF(out), arr, len(coeff), x)
            yield record(
                "evaluate",
                [coeff, x],
                None,
                value=out.value,
                derivative=out.derivative,
                data=list(arr),
            )


def columns(lib):
    call = bind(lib, "columns", I32, ct.c_char_p)
    for line in (
        "",
        "a",
        "a,b,c",
        ",",
        ",a,",
        '"a,b",c',
        '""',
        '"a""b",c',
        '"open',
        '"abc"x',
        '"a","b","c"',
        '桃子,"红,绿",🍐',
        "X" * 65 + ",end",
    ):
        yield record("columns", [line], call(line.encode("utf8")))


CALLS = [
    price,
    occurrences,
    peak,
    workload,
    interpolate,
    calendar,
    insert,
    ring,
    polynomial,
    columns,
]


def main():
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", choices=[f"NAT{i:03}" for i in range(1, 11)])
    parser.add_argument("dll", type=Path)
    parser.add_argument("--oracle", action="store_true")
    args = parser.parse_args()
    # Prevent an interactive Windows error dialog from blocking the coordinator.
    ct.windll.kernel32.SetErrorMode(0x0001 | 0x0002)
    library = ct.CDLL(str(args.dll.resolve(strict=True)))
    task = CALLS[int(args.id[3:]) - 1]
    rows = ring(library, args.oracle) if task is ring else task(library)
    for row in rows:
        print(json.dumps(row, ensure_ascii=True), flush=True)


if __name__ == "__main__":
    main()
