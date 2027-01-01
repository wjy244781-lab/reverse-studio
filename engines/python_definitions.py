"""Construct class and function syntax from CPython 3.13's explicit definition stack."""

import ast
from dataclasses import dataclass, field

BUILD_CLASS = object()


@dataclass
class Definition:
    code: object
    attributes: dict = field(default_factory=dict)
    decorators: list = field(default_factory=list)
    bases: list | None = None
    keywords: list = field(default_factory=list)

    def node(self, reader, make_function):
        if self.bases is None:
            node = make_function(self.code, self.attributes)
        else:
            node = ast.ClassDef(
                self.code.co_name,
                self.bases,
                self.keywords,
                class_body(reader(self.code)),
                [],
                type_params=[],
            )
            node.original_first_line = self.code.co_firstlineno
        node.decorator_list = self.decorators
        return node


def elements(value):
    if isinstance(value, ast.Tuple):
        return value.elts
    if isinstance(value, ast.Constant) and isinstance(value.value, tuple):
        return [ast.Constant(x) for x in value.value]
    raise ValueError("expected a tuple in definition setup")


def function_attributes(node, values, code):
    for key, value in values.items():
        if key == "closure":
            if tuple(part.id for part in elements(value)) != code.co_freevars:
                raise ValueError("closure variables do not match")
        elif key == "defaults":
            node.args.defaults = elements(value)
        elif key == "kwdefaults" and isinstance(value, ast.Dict):
            defaults = {key.value: val for key, val in zip(value.keys, value.values)}
            node.args.kw_defaults = [
                defaults.get(arg.arg) for arg in node.args.kwonlyargs
            ]
        elif key == "annotations":
            args = [*node.args.posonlyargs, *node.args.args, *node.args.kwonlyargs]
            args.extend(arg for arg in (node.args.vararg, node.args.kwarg) if arg)
            bindings = {arg.arg: arg for arg in args}
            parts = elements(value)
            for key_node, annotation in zip(parts[::2], parts[1::2], strict=True):
                if key_node.value == "return":
                    node.returns = annotation
                else:
                    bindings[key_node.value].annotation = annotation
        else:
            raise ValueError("unrecognized function attribute")


def class_body(reader):
    items = reader.items
    # CPython synthesizes this prefix, plus a static attribute table and (when
    # needed by super) a cell in the epilogue. Decode only user statements.
    i = 0
    while i < len(items) and items[i].opname in {
        "MAKE_CELL",
        "COPY_FREE_VARS",
        "RESUME",
    }:
        i += 1
    for name in ("__module__", "__qualname__", "__firstlineno__"):
        if items[i + 1].opname != "STORE_NAME" or items[i + 1].argval != name:
            raise ValueError("unrecognized class prologue")
        i += 2
    if items[i].opname == "SETUP_ANNOTATIONS":
        i += 1
    tail = next(
        (
            j
            for j in range(len(items) - 1, i - 1, -1)
            if items[j].opname == "STORE_NAME"
            and items[j].argval == "__static_attributes__"
        ),
        None,
    )
    if tail is None:
        raise ValueError("missing class epilogue")
    if items[tail - 1].opname != "LOAD_CONST":
        raise ValueError("unrecognized class epilogue")
    body = reader.block(i, tail - 1)
    result = []
    for statement in body:
        if isinstance(statement, ast.Assign) and len(statement.targets) == 1:
            target = statement.targets[0]
            if (
                isinstance(target, ast.Subscript)
                and isinstance(target.value, ast.Name)
                and target.value.id == "__annotations__"
                and isinstance(target.slice, ast.Constant)
                and isinstance(target.slice.value, str)
                and target.slice.value.isidentifier()
            ):
                name = target.slice.value
                value = None
                if (
                    result
                    and isinstance(result[-1], ast.Assign)
                    and len(result[-1].targets) == 1
                ):
                    previous = result[-1].targets[0]
                    if isinstance(previous, ast.Name) and previous.id == name:
                        value = result.pop().value
                result.append(
                    ast.AnnAssign(
                        ast.Name(name, ast.Store()), statement.value, value, simple=1
                    )
                )
                continue
        result.append(statement)
    return result or [ast.Pass()]


def align_class_lines(tree, text):
    """Class creation records its original source line in __firstlineno__."""
    expected = [
        getattr(node, "original_first_line", None)
        for node in ast.walk(tree)
        if isinstance(node, ast.ClassDef)
    ]
    if not expected:
        return text
    # ast.unparse inserts blank lines before classes and functions. Remove its
    # spacing at actual declaration boundaries before restoring recorded lines.
    lines = text.splitlines()
    gaps = set()
    for node in ast.walk(ast.parse(text)):
        if isinstance(node, (ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)):
            line = min([node.lineno, *(d.lineno for d in node.decorator_list)]) - 2
            while line >= 0 and not lines[line].strip():
                gaps.add(line)
                line -= 1
    text = "\n".join(s for i, s in enumerate(lines) if i not in gaps) + "\n"
    parsed = [
        node for node in ast.walk(ast.parse(text)) if isinstance(node, ast.ClassDef)
    ]
    targets = sorted(
        (min([node.lineno, *(d.lineno for d in node.decorator_list)]), expected_line)
        for node, expected_line in zip(parsed, expected, strict=True)
        if expected_line is not None
    )
    lines = text.splitlines()
    delta = 0
    for current, desired in targets:
        start = current - 1 + delta
        if desired > len(lines) + 100_000:
            raise ValueError("class line is outside the source budget")
        adjustment = desired - current - delta
        if adjustment < 0:
            count = -adjustment
            if start < count or any(
                line.strip() for line in lines[start - count : start]
            ):
                continue
            del lines[start - count : start]
        else:
            lines[start:start] = [""] * adjustment
        delta += adjustment
    return "\n".join(lines) + "\n"
