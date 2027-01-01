"""Recognize CPython 3.13 protected suites from their exception table and normal exits."""

import ast
import dis

if __package__:
    from . import python_stack as s
else:
    import python_stack as s


class ProtectedSuites:
    def __init__(self, reader):
        self.reader = reader
        self.entries = {e.start: e for e in dis.Bytecode(reader.code).exception_entries}
        self.active = set()

    def with_statement(self, start, context, loop):
        reader = self.reader
        items = reader.items
        entry = self.entries[items[start].offset]
        finish = reader.labels[entry.end]
        handler = reader.labels[entry.target]
        s.require(items[handler + 1].opname == "WITH_EXCEPT_START")
        if items[start].opname == "POP_TOP":
            target, start = None, start + 1
        else:
            target, start = reader.target(start, finish)
        suite = reader.block(start, finish, loop)
        cleanup = items[finish : finish + 5]
        s.require(
            len(cleanup) == 5
            and all(op.opname == "LOAD_CONST" and op.argval is None for op in cleanup[:3])
            and cleanup[3].opname == "CALL"
            and cleanup[3].arg == 2
            and cleanup[4].opname == "POP_TOP"
        )
        return ast.With([ast.withitem(context, target)], suite or [ast.Pass()]), finish + 5

    def at(self, index):
        items = self.reader.items
        entry = self.entries.get(items[index].offset)
        if entry and not entry.lasti and index not in self.active:
            target = self.reader.labels[entry.target]
            if items[target].opname == "PUSH_EXC_INFO":
                return entry
        return None

    def suite(self, index, entry, loop):
        self.active.add(index)
        try:
            return self._suite(index, entry, loop)
        finally:
            self.active.remove(index)

    def _suite(self, index, entry, loop):
        reader = self.reader
        items = reader.items
        handler = reader.labels[entry.target]
        finish = reader.labels[entry.end]
        body = reader.block(index, finish, loop)
        cleanup = self.entries[entry.target]
        cleanup_end = reader.labels[cleanup.end]
        first_check = next(
            (n for n in range(handler + 1, cleanup_end) if items[n].opname == "CHECK_EXC_MATCH"), None
        )
        if first_check is None:
            final, after = self.final_suite(handler, finish, loop)
            return ast.Try(body, [], [], final), after

        handlers = []
        joins = set()
        current = handler + 1
        while items[current].opname != "RERAISE":
            stack = []
            while current < len(items) and items[current].opname != "CHECK_EXC_MATCH":
                s.expression(items[current], stack)
                current += 1
            s.require(len(stack) == 1 and items[current + 1].opname == "POP_JUMP_IF_FALSE")
            next_case = reader.labels[items[current + 1].argval]
            binding = items[current + 2]
            s.require(binding.opname == "POP_TOP" or binding.opname in s.STORES)
            name = None if binding.opname == "POP_TOP" else binding.argval
            begin = current + 3
            pop = next((n for n in range(begin, next_case) if items[n].opname == "POP_EXCEPT"), None)
            s.require(pop is not None)
            suite = reader.block(begin, pop, loop)
            exit_index = pop + 1
            if name is not None:
                clear = items[exit_index : exit_index + 3]
                s.require(
                    len(clear) == 3
                    and clear[0].opname == "LOAD_CONST"
                    and clear[0].argval is None
                    and clear[1].argval == name
                    and clear[2].argval == name
                )
                exit_index += 3
            jump = items[exit_index]
            s.require(jump.opname in {"JUMP_BACKWARD_NO_INTERRUPT", "JUMP_FORWARD"})
            join = reader.labels[jump.argval]
            s.require(finish <= join < handler)
            joins.add(join)
            handlers.append(ast.ExceptHandler(stack[0], name, suite or [ast.Pass()]))
            current = next_case
        s.require(handlers and len(joins) == 1)
        join = joins.pop()
        final = []
        after = join
        # The handler's normal exit is also covered when an outer finally is present.
        outer = next(
            (
                e
                for e in self.entries.values()
                if not e.lasti and e.start <= jump.offset < e.end and e.target != entry.target
            ),
            None,
        )
        if outer:
            final, after = self.final_suite(reader.labels[outer.target], join, loop)
        self.active.add(finish)
        try:
            orelse = reader.block(finish, join, loop)
        finally:
            self.active.discard(finish)
        return ast.Try(body or [ast.Pass()], handlers, orelse, final), after

    def final_suite(self, handler, normal, loop):
        reader = self.reader
        items = reader.items
        s.require(items[handler].opname == "PUSH_EXC_INFO")
        entry = self.entries[items[handler].offset]
        end_handler = reader.labels[entry.end] - 1
        s.require(items[end_handler].opname == "RERAISE")
        count = end_handler - handler - 1
        s.require(count > 0 and normal + count <= handler)
        # Only consume the normal exit when it contains the same cleanup instructions.
        for a, b in zip(items[normal : normal + count], items[handler + 1 : end_handler], strict=True):
            s.require((a.opname, a.arg) == (b.opname, b.arg))
        return reader.block(normal, normal + count, loop), normal + count
