"""Reconstruct CPython 3.13 sequence and mapping patterns from their success and failure paths."""

import ast
from dataclasses import dataclass

if __package__:
    from . import python_stack as s
else:
    import python_stack as s


KINDS = {"MATCH_SEQUENCE", "MATCH_MAPPING"}
SUBJECT = object()
VALUES = object()
REMAINDER = object()


@dataclass
class Slot:
    index: int


def starts(items, i, end):
    if i < end and items[i].opname == "COPY" and items[i].arg == 1:
        i += 1
    return i < end and items[i].opname in KINDS


class CasePattern:
    def __init__(self, reader, start, end):
        self.reader = reader
        self.i = start
        self.end = end
        self.copied = reader.items[start].opname == "COPY"
        if self.copied:
            self.take("COPY")
        self.kind = self.take(*KINDS).opname
        self.failures = set()
        self.failed_if("POP_JUMP_IF_FALSE")
        self.length = 0
        if self.i < end and reader.items[self.i].opname == "GET_LEN":
            self.take("GET_LEN")
            self.length = self.take("LOAD_CONST").argval
            s.require(isinstance(self.length, int) and self.length >= 0)
            s.require(self.take("COMPARE_OP").argval in {"==", ">="})
            self.failed_if("POP_JUMP_IF_FALSE")
        self.patterns = []
        self.keys = ()
        self.rest = None
        self.star = None

    def take(self, *names):
        s.require(self.i < self.end)
        item = self.reader.items[self.i]
        s.require(not names or item.opname in names)
        self.i += 1
        return item

    def failed_if(self, opname):
        self.failures.add(self.reader.labels[self.take(opname).argval])

    def unpack(self, source, item):
        if isinstance(source, tuple):
            s.require(item.opname == "UNPACK_SEQUENCE" and item.arg == len(source))
            return reversed(source)
        s.require(source is (SUBJECT if self.kind == "MATCH_SEQUENCE" else VALUES))
        if item.opname == "UNPACK_EX":
            self.star = item.arg & 255
            count = self.star + (item.arg >> 8) + 1
            s.require(count == self.length + 1)
        else:
            count = item.arg
            s.require(count == self.length)
        # Each unpacked slot must subsequently be consumed. Bound allocation
        # by the instruction stream, including for malformed EXTENDED_ARGs.
        s.require(0 <= count <= self.end - self.i)
        self.patterns = [ast.MatchAs() for _ in range(count)]
        if self.star is not None:
            self.patterns[self.star] = ast.MatchStar()
        return (Slot(i) for i in reversed(range(count)))

    def read(self):
        # Slots follow the unpacked elements through the compiler's COPY/SWAP
        # choreography so each capture is assigned to the correct key or index.
        stack = [SUBJECT]
        while stack:
            item = self.take()
            op = item.opname
            if op == "LOAD_CONST":
                stack.append(item.argval)
            elif op in {"EXTENDED_ARG", "NOP"}:
                continue
            elif op == "MATCH_KEYS":
                self.keys = stack[-1]
                s.require(isinstance(self.keys, tuple) and len(self.keys) == self.length)
                stack.append(VALUES)
                s.require(self.take("COPY").arg == 1)
                self.failed_if("POP_JUMP_IF_NONE")
            elif op in {"UNPACK_EX", "UNPACK_SEQUENCE"}:
                stack.extend(self.unpack(stack.pop(), item))
            elif op == "SWAP":
                s.require(1 <= item.arg <= len(stack))
                stack[-1], stack[-item.arg] = stack[-item.arg], stack[-1]
            elif op == "COPY":
                s.require(1 <= item.arg <= len(stack))
                stack.append(stack[-item.arg])
            elif op == "POP_TOP":
                stack.pop()
            elif op in s.STORES:
                value = stack.pop()
                if value is REMAINDER:
                    self.rest = item.argval
                else:
                    s.require(isinstance(value, Slot))
                    self.patterns[value.index] = (
                        ast.MatchStar(item.argval)
                        if value.index == self.star
                        else ast.MatchAs(None, item.argval)
                    )
            elif op in {"COMPARE_OP", "IS_OP"}:
                value, slot = stack.pop(), stack.pop()
                s.require(isinstance(slot, Slot))
                if op == "IS_OP":
                    s.require(not item.arg and (value is None or type(value) is bool))
                    pattern = ast.MatchSingleton(value)
                else:
                    s.require(
                        item.argval == "==" and isinstance(value, (int, str, float, complex, bytes))
                    )
                    pattern = ast.MatchValue(ast.Constant(value))
                self.patterns[slot.index] = pattern
                self.failed_if("POP_JUMP_IF_FALSE")
            elif op == "BUILD_MAP":
                s.require(self.kind == "MATCH_MAPPING" and item.arg == 0)
                stack.append(REMAINDER)
            elif op == "DICT_UPDATE":
                s.require(stack.pop() is SUBJECT and stack[-item.arg] is REMAINDER)
            elif op == "DELETE_SUBSCR":
                key, mapping = stack.pop(), stack.pop()
                s.require(mapping is REMAINDER and key in self.keys)
            else:
                raise s.Unsupported()
        if self.kind == "MATCH_SEQUENCE":
            return ast.MatchSequence(self.patterns)
        s.require(len(self.keys) == len(self.patterns))
        return ast.MatchMapping([ast.Constant(key) for key in self.keys], self.patterns, self.rest)

    def body_range(self):
        # Failed tests can leave different numbers of operands behind. They must
        # all reach the next case through a single cleanup sequence.
        start = min(self.failures)
        next_case = start
        while next_case < self.end and self.reader.items[next_case].opname == "POP_TOP":
            next_case += 1
        s.require(self.i <= start and max(self.failures) <= next_case)
        return start, next_case

    def guard(self, body_end, next_case):
        items = self.reader.items
        guard_end = next(
            (
                n
                for n in range(self.i, body_end)
                if items[n].opname == "POP_JUMP_IF_FALSE"
                and self.reader.labels[items[n].argval] == next_case
            ),
            None,
        )
        guard = None
        if guard_end is not None:
            values = []
            while self.i < guard_end:
                item = self.take()
                if item.opname not in {"TO_BOOL", "EXTENDED_ARG"}:
                    s.expression(item, values)
            s.require(len(values) == 1)
            guard = values[0]
            self.take("POP_JUMP_IF_FALSE")
        if self.copied:
            self.take("POP_TOP")
        return guard


def match_statement(reader, i, end, loop, subject):
    cases = []
    join = None
    while starts(reader.items, i, end):
        parser = CasePattern(reader, i, end)
        pattern = parser.read()
        body_end, next_case = parser.body_range()
        guard = parser.guard(body_end, next_case)
        last = reader.items[body_end - 1]
        if last.opname == "JUMP_FORWARD":
            dest = reader.labels[last.argval]
            s.require(next_case <= dest <= end and (join is None or join == dest))
            join = dest
            body_end -= 1
        else:
            s.require(last.opname in {"RETURN_CONST", "RETURN_VALUE"})
        body = reader.block(parser.i, body_end, loop)
        cases.append(ast.match_case(pattern, guard, body or [ast.Pass()]))
        i = next_case
        if not parser.copied:
            break
    if join is None:
        join = end if i < end and reader.items[i].opname == "NOP" else i
    if i < join:
        body = reader.block(i, join, loop)
        cases.append(ast.match_case(ast.MatchAs(), None, body or [ast.Pass()]))
    return ast.Match(subject, cases), join
