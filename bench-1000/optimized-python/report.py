"""Build the per-program recovery report using the frozen inputs and paired-run evidence."""

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def read(path):
    return json.loads(path.read_bytes())


def rows(folder):
    return {row["id"]: row for row in read(folder / "pyapp-results.json")}


def main():
    summary = read(HERE / "comparison.json")
    current = HERE / summary["run"]
    previous = HERE / summary["baseline"]
    before, after = rows(previous), rows(current)
    diagnostics = read(HERE / "failed-diagnostics.json")
    cases = diagnostics["cases"] if isinstance(diagnostics, dict) else diagnostics
    causes = {row["id"]: row["cause"] for row in cases}
    failed = [key for key in before if before[key]["match"] is not True]
    fixed = sum(after[key]["match"] is True for key in failed)
    lines = [
        "# Python 命令行程序逐例复测",
        "",
        f"上轮有 {len(failed)} 个程序未通过全部输入，本轮其中 {fixed} 个通过全部输入。"
        "两轮使用相同的字节码、参考程序和输入清单。表中计数为一致的输入组数 / 实际对比组数。",
        "",
        "| 程序 | 上轮结果 | 定位到的原因 | 本轮运行 | 整模块重编译 |",
        "| --- | --- | --- | --- | --- |",
    ]
    for key in failed:
        old, new = before[key], after[key]
        if old["inputSha256"] != new["inputSha256"]:
            raise ValueError(f"{key} 的字节码指纹已改变")
        prev = f"{summary['baseline']}/cases/{key}"
        now = f"{current.name}/cases/{key}"
        old_path = "output/.runtime/comparison.json" if old["vectors"] else "report.json"
        new_path = "output/.runtime/comparison.json" if new["vectors"] else "report.json"
        outcome = f"{old['passed']}/{old['vectors']}" if old["vectors"] else "未生成可运行源码"
        label = causes[key].replace("|", " / ").replace("\n", " ")
        verified = "一致" if new["bytecode"] else "有差异或未验证"
        lines.append(
            f"| {key} {new['title']} | [{outcome}]({prev}/{old_path}) | {label} | "
            f"[{new['passed']}/{new['vectors']}]({now}/{new_path}) | [{verified}]({now}/report.json) |"
        )
    lines.extend(
        [
            "",
            f"[全部 100 个程序的结果]({current.name}/pyapp-results.json) · "
            "[原失败诊断明细](failed-diagnostics.json) · [独立复测脚本](run.py)",
            "",
        ]
    )
    (HERE / "逐例复测.md").write_text("\n".join(lines), encoding="utf8")


if __name__ == "__main__":
    main()
