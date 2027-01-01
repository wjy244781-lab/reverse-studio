import React, { useRef, useState } from "react";
import { FileSearch, ChevronRight } from "lucide-react";

const pageSize = 6;
const statusText = {
  matched: "一致",
  different: "有差异",
  error: "未完成",
  running: "运行中",
};
const labels = { stdout: "标准输出", stderr: "标准错误", exitCode: "退出码" };
const fileState = { missing: "缺失", unchanged: "未更新", written: "已写入" };
const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) =>
  typeof value === "string" && value.length > 0 && value.length <= 1024;

function validate(ok) {
  if (!ok) throw new Error("请选择有效的 .runtime/comparison.json 对比报告。");
}

function difference(key, detail) {
  validate(isText(key) && (Object.hasOwn(labels, key) || /^file:.+/.test(key)));
  const field = labels[key] || key.slice(5);
  // Early reports recorded only the field names.
  if (detail === undefined || key === "exitCode") return field;
  validate(isObject(detail));
  if (key.startsWith("file:") && detail.original !== undefined) {
    const { original, recovered } = detail;
    validate(
      isText(original) &&
        isText(recovered) &&
        Object.hasOwn(fileState, original) &&
        Object.hasOwn(fileState, recovered),
    );
    return (
      field +
      " · 原版" +
      fileState[original] +
      "，恢复版" +
      fileState[recovered]
    );
  }
  const { byteOffset, line } = detail;
  validate(
    Number.isSafeInteger(byteOffset) &&
      byteOffset >= 0 &&
      Number.isSafeInteger(line) &&
      line >= 1,
  );
  return field + " · 第 " + line + " 行，字节偏移 " + byteOffset;
}

function parseCase(item, index) {
  validate(isObject(item) && typeof item.matched === "boolean");
  const name = item.name ?? "用例 " + (index + 1);
  validate(isText(name));
  const status = item.status ?? (item.matched ? "matched" : "different");
  if (status === "error" || status === "running") {
    validate(!item.matched && (status === "running" || isText(item.error)));
    return {
      name,
      status,
      detail:
        status === "running"
          ? "对比尚在进行，请完成后重新选择报告。"
          : "未完成 · " + item.error,
      changes: [],
    };
  }
  const { original, recovered, different, differences = {} } = item;
  validate(
    status === (item.matched ? "matched" : "different") &&
      Array.isArray(different) &&
      different.length <= 512 &&
      (different.length === 0) === item.matched &&
      isObject(differences) &&
      Number.isSafeInteger(original?.exitCode) &&
      Number.isSafeInteger(recovered?.exitCode) &&
      (original.exitCode !== recovered.exitCode) ===
        different.includes("exitCode"),
  );
  const changes = different
    .filter((key) => key !== "exitCode")
    .map((key) => difference(key, differences[key]));
  return {
    name,
    status,
    changes,
    detail:
      "退出码 · 原版 " + original.exitCode + "，恢复版 " + recovered.exitCode,
  };
}

function parseReport(data) {
  validate(isObject(data));
  const batch = Object.hasOwn(data, "cases");
  const rows = batch ? data.cases : [data];
  validate(Array.isArray(rows) && rows.length > 0 && rows.length <= 5000);
  const cases = rows.map(parseCase);
  const passed = cases.filter((c) => c.status === "matched").length;
  const failed = cases.filter((c) => c.status === "different").length;
  const errors = cases.length - passed - failed;
  if (batch) {
    validate(
      data.total === cases.length &&
        data.passed === passed &&
        data.failed === failed &&
        data.errors === errors &&
        data.matched === (passed === cases.length),
    );
  }
  return { cases, passed, failed, errors };
}

export function Comparison() {
  const input = useRef(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  async function choose(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setReport(null);
    setError("");
    setPage(0);
    if (file.size > 2 * 1024 * 1024) {
      setError("报告超过 2 MiB，请缩小用例集后重新生成。");
      return;
    }
    setLoading(true);
    try {
      const data = JSON.parse(await file.text());
      setReport({ name: file.name, ...parseReport(data) });
    } catch {
      setError(
        "无法读取对比报告，请选择 .runtime/comparison.json 并检查报告内容。",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="comparison">
      <div className="comparison-picker">
        <input
          type="file"
          hidden
          aria-label="选择本地对比报告"
          ref={input}
          accept=".json,application/json"
          onChange={choose}
        />
        <button
          className="btn"
          disabled={loading}
          onClick={() => input.current.click()}
        >
          <FileSearch />
          查看对比报告
        </button>
        <span className="quiet">按 RUN.md 生成报告后，在本机查看</span>
      </div>
      {error && (
        <div className="comparison-report">
          <span role="alert" className="warn">
            {error}
          </span>
        </div>
      )}
      {report && (
        <section className="comparison-report" aria-label="所选对比报告">
          <div className="comparison-name" title={report.name}>
            所选报告 · {report.name}
          </div>
          <div className="comparison-counts" role="status">
            <span className="ok">一致 {report.passed}</span>
            <span className={report.failed ? "warn" : ""}>
              差异 {report.failed}
            </span>
            <span className={report.errors ? "warn" : ""}>
              未完成 {report.errors}
            </span>
          </div>
          {report.cases
            .slice(page * pageSize, (page + 1) * pageSize)
            .map((item, i) => (
              <details key={page * pageSize + i}>
                <summary>
                  <ChevronRight size={14} />
                  <span title={item.name}>{item.name}</span>
                  <span className={item.status === "matched" ? "ok" : "warn"}>
                    {statusText[item.status]}
                  </span>
                </summary>
                <div className="comparison-detail">
                  <div>{item.detail}</div>
                  {item.changes.map((line, index) => (
                    <div key={index}>{line}</div>
                  ))}
                </div>
              </details>
            ))}
          {report.cases.length > pageSize && (
            <div className="comparison-pages">
              <button disabled={page === 0} onClick={() => setPage(page - 1)}>
                上一页
              </button>
              <span>
                {page + 1} / {Math.ceil(report.cases.length / pageSize)}
              </span>
              <button
                disabled={(page + 1) * pageSize >= report.cases.length}
                onClick={() => setPage(page + 1)}
              >
                下一页
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
