"""Aggregate verified artifacts into an offline, linked HTML report, Markdown, CSV and JSON."""

import csv
import hashlib
import json
import platform
import subprocess
from collections import Counter
from datetime import datetime
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent
REPORT = ROOT / "report"
REPORT.mkdir(exist_ok=True)
PROJECT = next(
    p
    for p in ROOT.parents
    if (p / "recovery.py").is_file() and (p / "studio.py").is_file()
)


def read(path):
    return json.loads(path.read_bytes())


def write(file, data):
    (REPORT / file).write_text(
        json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8"
    )


def pathstr(path):
    if not path.resolve().is_relative_to(ROOT) or not path.exists():
        raise ValueError(path)
    return path.relative_to(ROOT).as_posix()


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def table(name, header, rows):
    with (REPORT / name).open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        for record in rows:
            w.writerow(
                [
                    "'" + s
                    if isinstance(s, str) and s.startswith(("=", "+", "-", "@"))
                    else s
                    for s in record
                ]
            )


def input_set(folder, row):
    src = folder / row["input"]
    if src.is_dir():
        paths = sorted(p for p in src.rglob("*") if p.is_file())
    else:
        paths = [src]
        if row.get("mapped"):
            paths.append(Path(str(src) + ".map"))
    entries = [
        dict(path=pathstr(p), sha256=sha(p), size=p.stat().st_size) for p in paths
    ]
    # Studio stores the .NET entry and all its component libraries together.
    assert entries
    value = row.get("inputSha256", row.get("sha256"))
    if value:
        assert value == entries[0]["sha256"], row["id"]
    return dict(
        id=row["id"],
        files=entries,
        hash=hashlib.sha256(
            "\n".join(sorted(e["sha256"] for e in entries)).encode()
        ).hexdigest(),
    )


def result(r):
    if r["match"] is True:
        return "行为一致"
    if r["match"] is False:
        return "行为差异"
    if r["build"] is False:
        return "构建失败"
    if r.get("pseudo"):
        return "仅伪代码"
    if not r["recovered"]:
        return (
            "仅片段"
            if r.get("fragment")
            else "仅反汇编"
            if r.get("disassembly")
            else "未恢复"
        )
    if r.get("bytecode") is not None:
        return "字节码一致" if r["bytecode"] else "字节码差异"
    if r.get("exact") is True:
        return "原文一致"
    if r.get("astEqual") is not None:
        return "语法树一致" if r["astEqual"] else "语法树变化"
    return "待核对"


def summarise(data):
    def count(k, val=True):
        return sum(r.get(k) is val for r in data)

    return dict(
        n=len(data),
        generated=count("recovered"),
        compiled=count("build"),
        buildTotal=count("build") + count("build", False),
        planned=sum(r["scope"] == "行为测试" for r in data),
        compared=count("match") + count("match", False),
        matched=count("match"),
        diff=count("match", False),
        passed=sum(r["passed"] for r in data),
        vectors=sum(r["vectors"] for r in data),
        recheck=count("rechecked"),
        ms=round(median(r["ms"] for r in data)),
    )


def gather():
    records = []
    hashes = []
    events = {}
    diff = read(ROOT / "scripts/ast-diff.json")
    for g, n in [("clr", 100), ("java", 60), ("scripts", 770), ("low", 70)]:
        base = ROOT / g
        items = read(base / "results.json")
        assert len(items) == n, (g, len(items))
        if g != "low":
            for item in read(base / "observed.json"):
                events[item["id"]] = item.get("observations", item.get("cases"))
        for row in items:
            ident = row["id"]
            out = base / row["output"]
            meta_file = out.parent / "report.json"
            meta = read(meta_file)
            assert (out / meta["primary"]).is_file(), ident
            src = base / row["input"]
            hashset = input_set(base, row)
            hashes.append(hashset)
            row.update(
                input=pathstr(src),
                inputDir=pathstr(src if src.is_dir() else src.parent),
                dataHash=hashset["hash"],
                output=pathstr(out),
                report=pathstr(meta_file),
                engine=meta["engine"],
                fileCount=len(meta["files"]),
                primary=pathstr(out / meta["primary"]),
                recoveryMs=round(meta["duration"] * 1000),
            )
            row["scope"] = (
                "库模块静态检查"
                if row["origin"] != "自建"
                else "原生静态分析"
                if ident.startswith("NAT")
                else "行为测试"
            )
            if ident.startswith("NAT"):
                row["primary"] = pathstr(out / "src/recovered.c")
            if row.get("sourceOutputSha256"):
                assert sha(ROOT / row["primary"]) == row["sourceOutputSha256"], ident
            if row["scope"] == "行为测试" and row["match"] is None:
                assert not row["recovered"] or row["build"] is False or row["reason"], (
                    ident
                )
            if row.get("rechecked"):
                row["recheckFile"] = pathstr(out.parent / "independent-check.json")
            if (out / "prepare.log").is_file():
                row["buildLog"] = pathstr(out / "prepare.log")
            if ident in diff:
                row["astChange"] = diff[ident]
            if g == "scripts" and row["origin"] == "自建":
                row["source"] = pathstr(out.parent / "original" / row["entry"])
            if g == "low":
                row["source"] = pathstr(base / row["source"])
            if g == "clr":
                row["source"] = pathstr(base / ident / "src")
            if g == "java":
                files = list(out.parents[1].rglob("Trial.java"))
                original = next((p for p in files if not p.is_relative_to(out)), None)
                if original:
                    row["source"] = pathstr(original)
            if row["match"] is not None or g == "low":
                path = (
                    base / row["comparison"]
                    if g == "low"
                    else out / ".runtime/comparison.json"
                )
                row["comparison"] = pathstr(path)
                check = read(path)
                if row["match"] is not None:
                    assert (
                        row["passed"] == check["passed"]
                        and row["vectors"] == len(check["cases"])
                        and row["match"] == check["matched"]
                    ), ident
                    if g == "low":
                        events[ident] = [
                            dict(
                                args=v["input"],
                                original={
                                    "stdout": json.dumps(
                                        v["original"], ensure_ascii=False
                                    )
                                },
                                recovered={
                                    "stdout": json.dumps(
                                        v["recovered"], ensure_ascii=False
                                    )
                                },
                                match=v["matched"],
                            )
                            for v in check["cases"]
                        ]
                    else:
                        assert len(events[ident]) == row["vectors"], ident
                        for obs, reported in zip(
                            events[ident], check["cases"], strict=True
                        ):
                            assert (
                                obs.get("verified", True)
                                and obs.get("match", obs.get("matched"))
                                == reported["matched"]
                            ), ident
                            obs["match"] = reported["matched"]
                            for version in ("original", "recovered"):
                                assert (
                                    obs[version]["exitCode"]
                                    == reported[version]["exitCode"]
                                ), ident
                    if row["match"] is False:
                        row["reason"] = (
                            "运行异常或退出码不同"
                            if any(
                                v["original"].get("exitCode")
                                != v["recovered"].get("exitCode")
                                for v in events[ident]
                            )
                            else "输出内容不同"
                        )
            row["status"] = result(row)
            records.append(row)
    assert len(set(x["id"] for x in records)) == len(records) == 1000
    assert len(set(x["hash"] for x in hashes)) == 1000
    assert len(events) == sum(r["match"] is not None for r in records)
    write("inputs.json", hashes)
    return records, events


def yn(b):
    return "通过" if b else "未通过" if b is False else "—"


def summary(records, events):
    data = summarise(records)
    counts = Counter(r["status"] for r in records)
    bykind = {
        k: summarise([r for r in records if r["kind"] == k])
        for k in dict.fromkeys(r["kind"] for r in records)
    }
    corpus = [r for r in records if r["scope"] == "库模块静态检查"]
    programs = [r for r in records if r["scope"] == "行为测试"]
    natives = [r for r in records if r.get("pseudo")]
    stamp = max((ROOT / r["report"]).stat().st_mtime for r in records)
    env = dict(
        time=datetime.fromtimestamp(stamp).isoformat(timespec="seconds"),
        python=platform.python_version(),
        system=platform.system() + " " + platform.release() + " " + platform.machine(),
        node=subprocess.check_output(["node", "-v"], text=True).strip(),
    )
    s = dict(
        overall=data,
        byKind=bykind,
        status=dict(counts),
        env=env,
        library=summarise(corpus),
        executable=summarise(programs),
        native=summarise(natives) if natives else {},
        sourceLines=sum(r["lines"] for r in corpus),
        packages=len({r["package"] for r in corpus}),
    )
    write("summary.json", s)
    write("results.json", records)
    write("observations.json", events)
    table(
        "cases.csv",
        [
            "编号",
            "组别",
            "类型",
            "案例",
            "来源",
            "结论",
            "有效产物",
            "构建或重组",
            "全部输入一致",
            "通过输入",
            "已比较输入",
            "恢复耗时毫秒",
            "使用独立复核",
            "字节码一致",
            "映射或重组字节一致",
            "语法树一致",
            "详细说明",
            "诊断",
            "输入",
            "恢复目录",
            "恢复报告",
            "比较报告",
            "组合指纹",
        ],
        (
            [
                r["id"],
                r["scope"],
                r["kind"],
                r["title"],
                r["origin"],
                r["status"],
                yn(r["recovered"]),
                yn(r["build"]),
                yn(r["match"]),
                r["passed"],
                r["vectors"],
                r["recoveryMs"],
                "是" if r.get("rechecked") else "否",
                yn(r.get("bytecode")),
                yn(r.get("exact")),
                yn(r.get("astEqual")),
                r["detail"],
                r["reason"],
                r["input"],
                r["output"],
                r["report"],
                r.get("comparison", ""),
                r["dataHash"],
            ]
            for r in records
        ),
    )
    table(
        "vectors.csv",
        [
            "编号",
            "参数",
            "结果",
            "原版输出或状态",
            "恢复输出或状态",
            "原版退出码",
            "恢复退出码",
            "原版错误",
            "恢复错误",
        ],
        (
            [
                key,
                json.dumps(v["args"], ensure_ascii=False),
                yn(v["match"]),
                v["original"]["stdout"],
                v["recovered"]["stdout"],
                v["original"].get("exitCode"),
                v["recovered"].get("exitCode"),
                v["original"].get("stderr"),
                v["recovered"].get("stderr"),
            ]
            for key, obs in events.items()
            for v in obs
        ),
    )
    return s


def narrative(records, events, s):
    def count(prefix, key, value=True):
        return sum(x["id"].startswith(prefix) and x.get(key) == value for x in records)

    def fraction(a, b):
        return f"{a}/{b}（{100 * a / b:.1f}%）" if b else "—"

    a = s["overall"]
    m = a["matched"]
    n = a["planned"]
    c = a["compared"]
    v = a["vectors"]
    py = count("PYL", "recovered")
    scripts = count("PYA", "recovered")
    status = Counter(r["reason"] for r in records if r["match"] is False)
    byid = {r["id"]: r for r in records}

    def link(key, field="report", label=None):
        return f"[{label or key}](../{byid[key][field]})"

    summary = f"""# Reverse Studio 恢复实测报告

本次使用 {a["n"]:,} 个不同输入集。610 个来自本机标准库和已安装的开源包，390 个是为验证指定逻辑编写的程序。样例按文件或工程计数，多输入、联合程序集和重复验证均不额外计数。

**预定运行的 {n} 个案例中，{m} 个恢复后通过所有输入，端到端通过率为 {100 * m / n:.1f}%。** 另有 {a["diff"]} 个运行结果不同，{n - c} 个未进入行为对比。真正完成双边运行的是 {c} 个，其中 {fraction(m, c)} 通过。所有输入组合中 {fraction(a["passed"], v)} 一致。WASM 每例有 16 次调用，其他程序每例 3 次，输入层面的比例会受样本权重影响。

[交互总表](index.html) · [逐例 CSV](cases.csv) · [输入输出 CSV](vectors.csv) · [完整数据](results.json) · [指纹清单](inputs.json)

## 分组结果

| 输入 | 案例 | 源码或 WAT | 构建通过 / 尝试 | 行为通过 / 计划 | 一致输入 / 已跑 |
| --- | ---: | ---: | ---: | ---: | ---: |
"""
    for kind, x in s["byKind"].items():
        ratio = lambda a, b: f"{a}/{b}" if b else "—"
        summary += f"| {kind} | {x['n']} | {x['generated']} | {ratio(x['compiled'], x['buildTotal'])} | {ratio(x['matched'], x['planned'])} | {ratio(x['passed'], x['vectors'])} |\n"
    summary += f"""
共 {a["generated"] - count("WAT", "recovered")} 例产出高级语言源码，另有 {count("WAT", "recovered")} 例产出 WAT。脚本需语法通过，Java 与 C# 按源文件产出计数，编译成败另列。共 {a["compiled"]}/{a["buildTotal"]} 例完成编译或重组。脚本无单独构建要求，表中记为「—」。仅有伪代码、反汇编、无法通过语法检查的片段均不计入源码。

## 运行结果与差异

- **.NET** 测试 70 个独立 EXE、18 个带一个 DLL 的工程、12 个带两个 DLL 的工程，涉及 142 个程序集。{count("CLR", "match")}/100 个全部输入一致。程序包含泛型、迭代器、事件和多层模块调用。正数、零和负数配合文本参数测试。某些原程序刻意返回非零退出码，按实际结果比较。
- **Java** 24 个 CLASS 和 36 个 JAR 共 {count("JVM", "build")} 个通过编译。失败样例的构建日志见下表。
- **Python CLI** 共 {scripts}/100 个产出可解析文件，{count("PYA", "bytecode")} 个重编译后字节码一致，{count("PYA", "match")} 个行为通过。{status["运行异常或退出码不同"]} 个案例出现退出码差异，另有 {status["输出内容不同"]} 个只出现输出差异。负数、零、正数分别取 -4、0、7。
- **JavaScript 和 TypeScript CLI** 45 个压缩 JS 和 15 个带映射的 TS，{count("JSA", "match")}/60 个通过。TS 的源码由映射提供，请勿外推到没有映射的 TypeScript。
- **WASM** {count("WAT", "exact")}/60 个 WAT 重组后与输入逐字节一致。使用 Node 实例化原模块与重组模块，顺序比较返回值、异常、导出全局状态和完整导出内存。内存明细仅保留前 96 字节。
- **原生 DLL** 单独分析 6 个 C 和 4 个 C++ 样例，{count("NAT", "pseudo")}/10 个产生 C 伪代码。在发现的 {sum(x.get("found", 0) for x in records)} 个函数中生成 {sum(x.get("decompiled", 0) for x in records)} 份伪代码，按地址匹配 {sum(len(x.get("mappedExports", [])) for x in records)} 个导出函数。该结果未验证可编译性或功能等价性。

### 可复查的程序输出

| 案例 | 参数 | 原版 | 恢复版 |
| --- | --- | --- | --- |
"""
    for key, i in [
        ("CLR100", 0),
        ("PYA005", 0),
        ("PYA010", 2),
        ("PYA012", 0),
        ("PYA081", 0),
        ("JSA046", 1),
    ]:
        if key in events:
            e = events[key][i]

            def val(x):
                return (x["stdout"].strip() or f"退出码 {x['exitCode']}").replace(
                    "|", "\\|"
                )

            summary += f"| {link(key, 'comparison')} {byid[key]['title']} | {' '.join(e['args'])} | §{val(e['original'])}§ | §{val(e['recovered'])}§ |\n"
    summary += "\n"
    if byid["PYA010"]["match"] is False:
        summary += f"以 {link('PYA010', 'source', '斐波那契原件')} 为例，原函数同时更新两个变量，{link('PYA010', 'primary', '恢复版')} 拆成了顺序赋值，第二次计算读取了刚更新的变量。另一个案例 {link('PYA005', 'primary')} 丢掉了时间格式的补零规则。两份代码都能解析，运行对比才揭示差异。\n"
    summary += """
### 未通过编译的工程

| 编号 | 场景 | 日志 |
| --- | --- | --- |
"""
    for r in records:
        if r["build"] is False:
            q = r["id"]
            summary += f"| {q} | {r['title']} | {link(q, 'buildLog', '打开编译日志') if 'buildLog' in r else link(q)} |\n"
    summary += f"""
## 真实库模块的静态恢复

610 个模块合计 {s["sourceLines"]:,} 行原文，来自 CPython、29 个 Python 包及 73 个 npm 包。按包与大小分层选择，去除重复内容。不同发行格式可能包含相关实现。测试读取安装文件并在本地编译或压缩，没有加载这些库来运行业务逻辑。

- 180 个 CPython 标准库、220 个第三方 Python 模块先以 CPython 3.13 编译，恢复仅传入 PYC。{py} 个产出可解析源码，{count("PYL", "fragment")} 个保留片段，{400 - py - count("PYL", "fragment")} 个只保留反汇编。重编译后 {count("PYL", "bytecode")}/400 个字节码一致。对比涵盖指令、常量、绑定和嵌套代码，忽略源路径和精确行号。异常处理、推导式、复杂跳转是下一轮值得单独检查的构造。
- 150 个无映射 JS 包模块由 esbuild 压缩。{count("LIB", "astEqual")}/150 个恢复后与压缩输入的 Babel 语法树一致，比较忽略源码位置、注释和排版信息。另有 {count("LIB", "astEqual", False)} 个首处结构变化，见 [语法树差异](../scripts/ast-diff.json)。增加块语句可能造成结构差异，单凭这一点无法判断功能是否变化。
- 60 个 JS 模块带含原文的 Source Map，{count("LIB", "exact")}/60 个从映射提取后与原文件字节完全一致。

## 核对方法和局限

1. 每个案例的恢复报告在原始目录中保留，使用 [输入指纹清单](inputs.json) 核对 1000 个输入集合的唯一性。多模块按文件内容摘要组合。脚本恢复工作进程仅读取输入文件，标准答案保存在其他位置。
2. 工作台验证器有 {a["recheck"]} 例未给出语法结论。原检查会将 Python 警告与 JSON 合并。测试脚本复用同一段编译检查代码，分离标准输出和标准错误，保留内置检查、独立检查和警告日志。补检通过的样例只计入语法，仍须通过单独行为验证。
3. CLI 比较标准输出、标准错误的原始字节与退出码。另行重复运行并核对摘要，详见 [实际输出](observations.json)。测试中没有运行第三方库的恢复结果。未覆盖 GUI、联网服务、外部数据库、混淆保护、大型插件系统、Android 与 PyInstaller。有限输入通过只对本轮用例有效。
4. 本轮环境为 {s["env"]["system"]}，Python {s["env"]["python"]}，Node {s["env"]["node"]}。单例恢复用时来自工作台报告，存在并行运行和取整影响。样本分布由测试设计决定，无法据此估算任意软件的成功概率。
5. 建议按优先级检查 Python 3.13 控制流和调用参数、语法检查的警告分流、Java 记录类与泛型推断。所有问题仅记录在独立测试目录中。
"""
    (REPORT / "恢复报告.md").write_text(summary.replace("§", chr(96)), encoding="utf8")


def main():
    rows, events = gather()
    s = summary(rows, events)
    narrative(rows, events, s)
    payload = json.dumps(
        dict(items=rows, events=events, stats=s),
        ensure_ascii=False,
        separators=(",", ":"),
    ).replace("<", "\\u003c")
    template = (ROOT / "template.html").read_text(encoding="utf8")
    (REPORT / "index.html").write_text(
        template.replace("%%DATA%%", payload), encoding="utf8"
    )
    print(json.dumps(s["overall"], ensure_ascii=False))


if __name__ == "__main__":
    main()
