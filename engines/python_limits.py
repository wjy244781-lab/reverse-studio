"""Plan bytecode work from metadata before any recursive disassembly or decompilation."""

from collections import defaultdict
import inspect
from types import CodeType

if __package__:
    from .function_limits import MAX_FUNCTION_BYTES, MAX_FUNCTIONS
else:
    from function_limits import MAX_FUNCTION_BYTES, MAX_FUNCTIONS


class FunctionPlan:
    def __init__(
        self, module, max_functions=MAX_FUNCTIONS, max_bytes=MAX_FUNCTION_BYTES
    ):
        self.selected = []
        self.containers = []
        self.blocked = set()
        self.skipped = []
        self.stats = dict(
            maxFunctions=max_functions,
            maxFunctionBytes=max_bytes,
            measured=True,
            found=0,
            selected=0,
            skippedSize=0,
            skippedCount=0,
            skippedContainers=0,
            verifiedFunctions=0,
        )
        parents = defaultdict(set)
        seen = set()
        pending = [module]
        while pending:
            code = pending.pop()
            ident = id(code)
            if ident in seen:
                continue
            seen.add(ident)
            is_function = code is not module and bool(
                code.co_flags & inspect.CO_NEWLOCALS
            )
            size = len(code.co_code)
            key = ""
            if is_function:
                self.stats["found"] += 1
                if size > max_bytes:
                    key = "skippedSize"
                elif len(self.selected) >= max_functions:
                    key = "skippedCount"
                else:
                    self.selected.append(code)
            elif size > max_bytes:
                key = "skippedContainers"
            else:
                self.containers.append(code)
            if key:
                self.stats[key] += 1
                self.blocked.add(ident)
                if len(self.skipped) < 100:
                    self.skipped.append(
                        dict(
                            name=getattr(code, "co_qualname", code.co_name),
                            line=code.co_firstlineno,
                            bytes=size,
                            reason=key,
                        )
                    )
            children = [obj for obj in code.co_consts if isinstance(obj, CodeType)]
            for child in children:
                parents[id(child)].add(ident)
            pending.extend(reversed(children))

        self.stats["selected"] = len(self.selected)
        # A backend called on a parent could recurse into a skipped descendant.
        self.unsafe_trees = self.blocked.copy()
        pending = list(self.blocked)
        while pending:
            for parent in parents[pending.pop()]:
                if parent not in self.unsafe_trees:
                    self.unsafe_trees.add(parent)
                    pending.append(parent)

    def report(self):
        return {**self.stats, "skippedExamples": self.skipped}
