"""Standalone, authored tasks. Each block contains a different computation, not a different input."""

import ast
import py_compile
import subprocess
import sys

from corpus import BASE, CASES, digest, node, rel, save


def build(group):
    py = group == "pyapp"
    cases = (BASE / ("python.txt" if py else "javascript.txt")).read_text(
        encoding="utf8"
    )
    blocks = cases.strip().split("\n%% ")
    if len(blocks) != (100 if py else 60):
        raise ValueError((group, len(blocks)))
    rows = []
    transforms = []
    seen = set()
    for i, block in enumerate(blocks, 1):
        header, body = block.strip().split("\n", 1)
        family, title = header.split(" ", 1)
        ident = ("PYA" if py else "JSA") + str(i).zfill(3)
        d = CASES / ident
        original = d / "original"
        original.mkdir(parents=True, exist_ok=True)
        (d / "input").mkdir(exist_ok=True)
        ts = family == "TS"
        code = body + "\n"
        app = original / ("main.py" if py else "main.cts" if ts else "main.cjs")
        dest = d / "input" / ("module.pyc" if py else "app.min.cjs")
        if py:
            names = {n.id for n in ast.walk(ast.parse(body)) if isinstance(n, ast.Name)}
            code = "import sys\nn = int(sys.argv[1])\n"
            if "k" in names:
                code += "k = abs(n) + 1\n"
            if "a" in names:
                code += "a = [n, 3, -2, 0, 7, n - 1, 3]\n"
            if "s" in names:
                code += 's = "Banana,桃子," + str(n) + ",apple,PEAR"\n'
            code += body + "\nprint(result)\n"
            kind = "Python 进阶语法" if i > 65 else "Python 算法"
        else:
            code = (
                "const n=Number(process.argv[2]);\n"
                + body
                + "\nconsole.log(JSON.stringify(result));\n"
            )
            kind = "TS 映射与启动" if ts else "JS 压缩与启动"
        assert digest(code.encode()) not in seen
        seen.add(digest(code.encode()))
        app.write_bytes(code.encode())
        if py:
            py_compile.compile(
                str(app),
                str(dest),
                dfile=app.name,
                doraise=True,
                invalidation_mode=py_compile.PycInvalidationMode.CHECKED_HASH,
            )
        else:
            transforms.append(
                dict(
                    source=str(app),
                    dest=str(dest),
                    map=ts,
                    loader="ts" if ts else "js",
                    name=app.name,
                )
            )
        vectors = [
            {"name": "负数", "args": ["-4"]},
            {"name": "零值", "args": ["0"]},
            {"name": "正数", "args": ["7"]},
        ]
        save(d / "cases.json", vectors)
        rows.append(
            dict(
                id=ident,
                kind=kind,
                origin="自建",
                title=title,
                family=family,
                input=rel(dest),
                entry=app.name,
                sourceSha256=digest(app.read_bytes()),
                mapped=ts,
                lines=len(code.splitlines()),
                bytes=len(app.read_bytes()),
            )
        )
    if not py:
        assert len(node(transforms)) == len(rows)
    return rows


def preflight(group):
    # Only execute the self-authored reference fixtures, never any copied library.
    from concurrent.futures import ThreadPoolExecutor

    def check(spec):
        directory = CASES / spec["id"]
        app = directory / "original" / spec["entry"]
        run = [sys.executable, "-I", "-B", app] if group == "pyapp" else ["node", app]
        outputs = []
        for arg in ["-4", "0", "7"]:
            p = subprocess.run(
                [*run, arg], cwd=directory, capture_output=True, timeout=10
            )
            if p.returncode or not p.stdout.strip():
                raise ValueError(
                    (
                        spec["id"],
                        spec["title"],
                        p.stderr.decode("utf8", "replace")[-800:],
                    )
                )
            outputs.append(p.stdout.decode("utf8", "replace").strip())
        save(directory / "expected.json", outputs)
        return len(set(outputs))

    from corpus import prepare

    with ThreadPoolExecutor(5) as pool:
        records = list(pool.map(check, prepare(group)))
    print(
        group,
        len(records),
        "reference fixtures. Distinct responses to all three inputs:",
        records.count(3),
    )


if __name__ == "__main__":
    for key in sys.argv[1:]:
        preflight(key)
