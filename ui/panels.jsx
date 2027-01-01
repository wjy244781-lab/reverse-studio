import React, { useEffect, useMemo, useState } from "react";
import { Comparison } from "./comparison.jsx";
import {
  FileText,
  Search,
  ChevronRight,
  Folder,
  FolderOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  X,
  UploadCloud,
  Download,
  SquareTerminal,
  Network,
  Check,
  CircleCheck,
  TriangleAlert,
  Sparkles,
  CodeXml,
  WandSparkles,
  ClipboardCheck,
  LoaderCircle,
  MessageSquareText,
  SendHorizontal,
  RefreshCw,
} from "lucide-react";

export const basename = (path) => path?.split("/").at(-1) || "";
export const extension = (path) =>
  basename(path).split(".").at(-1).toLowerCase();
const kinds = {
  js: ["JS", "#f1ca52", "JavaScript"],
  ts: ["TS", "#65a8ff", "TypeScript"],
  py: ["PY", "#f0c771", "Python"],
  java: ["J", "#ef9864", "Java"],
  cs: ["C#", "#bd92ff", "C#"],
  c: ["C", "#6daaf9", "C"],
  rs: ["RS", "#fb9366", "Rust"],
  go: ["GO", "#69d0e0", "Go"],
  rb: ["RB", "#ed8985", "Ruby"],
  php: ["P", "#a8aaf5", "PHP"],
  swift: ["S", "#ffab75", "Swift"],
  lua: ["L", "#94b9ff", "Lua"],
  cpp: ["C+", "#6daaf9", "C++"],
  h: ["H", "#bb94fc", "C Header"],
  asm: ["A", "#f1869e", "Assembly"],
  kt: ["K", "#c18cfc", "Kotlin"],
  kts: ["K", "#c18cfc", "Kotlin"],
  wat: ["W", "#ac93ff", "WebAssembly"],
  xml: ["<>", "#f1a673", "XML"],
  json: ["{}", "#f7cc65", "JSON"],
};
for (let ext of ["mjs", "cjs", "jsx"]) kinds[ext] = kinds.js;
for (let ext of ["mts", "cts", "tsx"]) kinds[ext] = kinds.ts;
export const language = (name) =>
  kinds[extension(name)]?.[2] || extension(name).toUpperCase();
export function FileIcon({ name }) {
  const kind = kinds[extension(name)];
  if (!kind) return <FileText size={15} color="#8992aa" />;
  return (
    <b className="file-icon" style={{ color: kind[1] }}>
      {kind[0]}
    </b>
  );
}
export function size(bytes) {
  return bytes < 1024
    ? bytes + " B"
    : bytes < 1048576
      ? (bytes / 1024).toFixed(1) + " KB"
      : (bytes / 1048576).toFixed(1) + " MB";
}

function buildTree(files) {
  const root = new Map();
  for (const file of files) {
    const parts = file.split("/");
    let tree = root;
    parts.forEach((name, index) => {
      if (!tree.has(name))
        tree.set(name, index === parts.length - 1 ? null : new Map());
      tree = tree.get(name);
    });
  }
  return root;
}

function Branch({
  nodes,
  prefix = "",
  depth = 0,
  expanded,
  toggle,
  file,
  open,
  filtering,
}) {
  const ordered = [...nodes.entries()].sort(
    (a, b) => Number(!!b[1]) - Number(!!a[1]),
  );
  return ordered.map(([name, children]) => {
    const path = prefix + name;
    const unfolded = filtering || expanded.has(path);
    const Directory = unfolded ? FolderOpen : Folder;
    return (
      <React.Fragment key={path}>
        <button
          className={"tree-row " + (file === path ? "selected" : "")}
          title={path}
          style={{ paddingLeft: 15 + depth * 16 }}
          onClick={() => (children ? toggle(path) : open(path))}
        >
          {children ? (
            <>
              <ChevronRight size={13} className={unfolded ? "turn" : ""} />
              <Directory className="folder" size={16} />
            </>
          ) : (
            <>
              <i className="space" />
              <FileIcon name={name} />
            </>
          )}
          <span>{name}</span>
        </button>
        {children && unfolded && (
          <Branch
            {...{
              nodes: children,
              prefix: path + "/",
              depth: depth + 1,
              expanded,
              toggle,
              file,
              open,
              filtering,
            }}
          />
        )}
      </React.Fragment>
    );
  });
}

export function Explorer({ meta, file, open, choose, mode, showInput }) {
  const [search, setSearch] = useState(false);
  const [filter, setFilter] = useState("");
  const [expanded, setExpanded] = useState(new Set());
  const [showFiles, setShowFiles] = useState(true);
  const [showOriginal, setShowOriginal] = useState(true);
  useEffect(() => {
    const list = file.split("/");
    const folders = list
      .slice(0, -1)
      .map((_, i) => list.slice(0, i + 1).join("/"));
    setExpanded((current) => new Set([...current, ...folders]));
    setShowFiles(true);
  }, [file]);
  const tree = useMemo(
    () =>
      buildTree(
        meta.files.filter((p) =>
          p.toLowerCase().includes(filter.toLowerCase()),
        ),
      ),
    [meta.files, filter],
  );
  function toggle(path) {
    const updated = new Set(expanded);
    if (!updated.delete(path)) updated.add(path);
    setExpanded(updated);
  }
  return (
    <aside className="explorer">
      <div className="side-head">
        <strong>资源管理器</strong>
        <div className="grow" />
        <button
          className="icon"
          title="搜索文件"
          onClick={() => {
            setSearch(!search);
            setFilter("");
          }}
        >
          <Search />
        </button>
        <button
          className="icon"
          title={expanded.size ? "折叠全部文件夹" : "展开全部文件夹"}
          onClick={() => {
            setShowFiles(true);
            setExpanded(
              new Set(
                expanded.size
                  ? []
                  : meta.files.flatMap((f) =>
                      f
                        .split("/")
                        .slice(0, -1)
                        .map((_, i) =>
                          f
                            .split("/")
                            .slice(0, i + 1)
                            .join("/"),
                        ),
                    ),
              ),
            );
          }}
        >
          {expanded.size ? <ChevronsDownUp /> : <ChevronsUpDown />}
        </button>
      </div>
      {search && (
        <input
          autoFocus
          placeholder="按文件名筛选"
          className="filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      )}
      <section className="tree">
        <button
          className="group-title"
          onClick={() => setShowOriginal(!showOriginal)}
        >
          <ChevronRight className={showOriginal ? "turn" : ""} size={14} />
          原始文件
        </button>
        {showOriginal && (
          <button
            onClick={showInput}
            className={
              "tree-row original " + (mode === "input" ? "selected" : "")
            }
          >
            <FileIcon name={meta.inputMap?.[file] || meta.name} />
            <span title={meta.inputMap?.[file] || meta.name}>
              {basename(meta.inputMap?.[file] || meta.name)}
            </span>
          </button>
        )}
        <div className="rule" />
        <button
          className="group-title"
          onClick={() => setShowFiles(!showFiles)}
        >
          <ChevronRight className={showFiles ? "turn" : ""} size={14} />
          {meta.operation === "convert" ? "转换结果" : "恢复结果"}{" "}
          <small>{meta.files.length}</small>
        </button>
        {showFiles && (
          <Branch
            nodes={tree}
            {...{
              expanded,
              toggle,
              file: mode === "input" ? "" : file,
              open,
              filtering: !!filter,
            }}
          />
        )}
        {!tree.size && <p className="quiet">无匹配文件</p>}
      </section>
      <button className="drop-card" onClick={choose}>
        <UploadCloud size={23} />
        <b>拖放文件到此处</b>
        <span>或点击选择文件</span>
      </button>
    </aside>
  );
}

export const levels = {
  source: "恢复完成",
  partial: "部分恢复",
  analysis: "分析完成",
};
export function resultLabel(meta) {
  if (meta.operation === "folder" && meta.level === "source")
    return "联合恢复完成";
  if (meta.operation === "convert")
    return meta.level === "source" ? "转换完成" : "转换待复核";
  return levels[meta.level];
}
export function Summary({
  meta,
  checking,
  verify,
  ask,
  viewLog,
  showDetails,
  downloadSource,
  showGraph,
  showLaunch,
}) {
  const converted = meta.operation === "convert";
  const result = meta.check;
  const Note = meta.level === "source" ? CircleCheck : TriangleAlert;
  const label =
    result?.passed === true
      ? "检查通过"
      : result?.passed === false
        ? "检查失败"
        : "检查结果";
  return (
    <aside className="inspector">
      <div className="side-head">
        <strong>{converted ? "转换概览" : "恢复概览"}</strong>
        <div className="grow" />
        <button className="icon" title="查看详细报告" onClick={showDetails}>
          <FileText />
        </button>
      </div>
      <div className="summary-body">
        <section className="summary">
          <div className="recovered">
            <div className="grid-art" />
            <div className="stack" aria-hidden>
              <i />
              <i />
              <i />
              <span>
                <CodeXml size={25} />
              </span>
            </div>
            <div className="summary-label">
              <b className={meta.level === "source" ? "ok" : "warn"}>
                <Note size={17} />
                {resultLabel(meta)}
              </b>
              <span>
                {meta.folderGraph
                  ? meta.folderGraph.modules.length +
                    " 个模块 · " +
                    meta.folderGraph.linked +
                    " 条依赖"
                  : converted
                    ? meta.sourceLanguage + " → " + meta.format
                    : "共 " + meta.files.length + " 个文件"}
              </span>
            </div>
          </div>
          <dl>
            <dt>文件类型</dt>
            <dd>{meta.format}</dd>
            <dt>{converted ? "生成文件" : "原始大小"}</dt>
            <dd>{converted ? meta.files.length + " 个" : size(meta.size)}</dd>
            <dt>{converted ? "转换引擎" : "恢复引擎"}</dt>
            <dd title={meta.engine}>{meta.engine}</dd>
            <dt>处理耗时</dt>
            <dd>
              {meta.duration < 0.01 ? "< 0.01" : meta.duration.toFixed(2)} s
            </dd>
          </dl>
          {meta.folderGraph && (
            <button className="btn wide graph-open" onClick={showGraph}>
              <Network />
              查看模块关系
            </button>
          )}
          {meta.warnings.length > 0 && (
            <button className="inline-hint warn" onClick={viewLog}>
              <TriangleAlert size={14} />
              {meta.warnings.length} 条{converted ? "转换" : "恢复"}提示{" "}
              <ChevronRight size={14} />
            </button>
          )}
          {result && (
            <button
              className={
                "inline-hint " + (result.passed === true ? "ok" : "warn")
              }
              onClick={viewLog}
            >
              <ClipboardCheck size={14} />
              {result.label} · {label}
              <ChevronRight size={14} />
            </button>
          )}
          <div className="project-actions">
            <button className="btn wide" disabled={checking} onClick={verify}>
              {checking ? (
                <LoaderCircle className="spin" />
              ) : (
                <ClipboardCheck />
              )}
              {checking ? "正在检查…" : "验证工程"}
            </button>
            {meta.launch && (
              <button
                className="btn wide"
                disabled={checking}
                title={
                  meta.launch.available
                    ? "查看启动步骤并导出工程"
                    : meta.launch.reason
                }
                onClick={showLaunch}
              >
                {meta.launch.available ? (
                  <SquareTerminal />
                ) : (
                  <TriangleAlert className="warn" />
                )}
                运行说明
              </button>
            )}
          </div>
          {converted && (
            <button
              className="btn wide direct-download"
              onClick={downloadSource}
            >
              <Download />
              下载源码文件
            </button>
          )}
        </section>
        <section className="assistant-block">
          <h3>
            <Sparkles size={17} /> AI 助手
          </h3>
          <button onClick={() => ask("explain")}>
            <CodeXml />
            解释当前代码
            <ChevronRight />
          </button>
          <button onClick={() => ask("rename")}>
            <WandSparkles />
            优化变量命名
            <ChevronRight />
          </button>
          <button onClick={() => ask("repair")}>
            <MessageSquareText />
            分析并修复问题
            <ChevronRight />
          </button>
        </section>
      </div>
    </aside>
  );
}

export function LaunchGuide({ launch, check, download, close, rebuild }) {
  const { available, entry, requires, reason, notes = [] } = launch;
  return (
    <Dialog title="运行说明" close={close}>
      <div className="launch-guide">
        {available ? (
          <>
            <dl className="report">
              <dt>入口文件</dt>
              <dd>
                <code>{entry}</code>
              </dd>
              <dt>运行环境</dt>
              <dd>{requires}</dd>
            </dl>
            <p>
              完整解压工程 ZIP，确认代码可信后，在解压目录中启动。首次启动会在{" "}
              <code>.runtime</code> 中准备环境。
            </p>
            <dl className="launch-commands">
              <dt>Windows</dt>
              <dd>
                双击 <code>run.cmd</code>
              </dd>
              <dt>Shell</dt>
              <dd>
                <code>sh run.sh</code>
              </dd>
            </dl>
            <p className="quiet">
              需要传参时，在终端里将参数追加到脚本名后，例如{" "}
              <code>sh run.sh "示例 文件.txt"</code>。
            </p>
            {check?.passed === false && (
              <p className="warn">
                {check.label}未通过，请在「问题」中查看诊断。
              </p>
            )}
          </>
        ) : (
          <div className="launch-reason warn">
            <TriangleAlert size={17} />
            <span>{reason || "当前工程缺少可用的启动入口。"}</span>
          </div>
        )}
        {notes.length > 0 && (
          <ul className="launch-notes">
            {notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        )}
        <Comparison />
        <div className="launch-export">
          {rebuild && (
            <button className="btn" onClick={rebuild}>
              <Network />
              补充依赖
            </button>
          )}
          <button className="btn primary" onClick={download}>
            <Download />
            {available ? "导出带启动脚本的工程" : "导出当前工程"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}

const prompts = {
  explain: "解释当前文件的主要功能、关键函数与调用关系。",
  rename: "优化命名，保留外部接口与现有行为。",
  repair: "分析并修复当前代码中的问题，保持原有业务逻辑。",
};
export function Assistant({
  file,
  record,
  close,
  task,
  api,
  apply,
  graph,
  modulePath,
}) {
  const [models, setModels] = useState([]);
  const [model, setModel] = useState(localStorage.getItem("model") || "");
  const [error, setError] = useState("");
  const [query, setQuery] = useState(prompts[task]);
  const [answer, setAnswer] = useState("");
  const [active, setActive] = useState(false);
  const [rewrite, setRewrite] = useState(task !== "explain");
  const [responseMode, setResponseMode] = useState(false);
  async function load() {
    setError("");
    try {
      const items = await api("/api/models");
      setModels(items);
      if (!items.length) setError("本机 Ollama 暂无可用模型。");
      if (!items.includes(model)) setModel(items[0] || "");
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function send() {
    setActive(true);
    setError("");
    setAnswer("");
    try {
      localStorage.setItem("model", model);
      const links = graph?.edges
        .filter(
          (e) =>
            e.status !== "system" &&
            (e.from === modulePath || e.to === modulePath),
        )
        .slice(0, 24)
        .map((e) => ({
          from: e.from,
          to: e.to || e.name,
          kind: e.kind,
          status: e.status,
          symbols: e.symbols.slice(0, 12),
          calls: e.calls.slice(0, 4),
        }));
      const result = await api(
        "/api/ask",
        JSON.stringify({
          model,
          question: query,
          code: record.text,
          rewrite,
          name: file,
          moduleContext: graph
            ? JSON.stringify({
                entry: graph.entry,
                module: modulePath,
                links,
              }).slice(0, 8000)
            : undefined,
        }),
      );
      setResponseMode(rewrite);
      setAnswer(
        rewrite
          ? result.answer
              .replace(/^\s*\x60{3}[^\n]*\n/, "")
              .replace(/\n\x60{3}\s*$/, "")
          : result.answer,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setActive(false);
    }
  }
  return (
    <div className="assistant-form">
      <div className="row">
        <select
          disabled={active || !models.length}
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          {!models.length && <option>本机 Ollama</option>}
          {models.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <button className="icon" title="重新检测模型" onClick={load}>
          <RefreshCw />
        </button>
      </div>
      <p className="quiet">
        将当前文件 {basename(file)}
        {graph ? " 和相关模块的静态引用" : ""} 发送至本机 127.0.0.1:11434。
      </p>
      <textarea
        disabled={active}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        rows={3}
      />
      <label>
        <input
          type="checkbox"
          checked={rewrite}
          disabled={active}
          onChange={() => setRewrite(!rewrite)}
        />{" "}
        生成可替换的完整代码
      </label>
      <button
        className="btn primary"
        disabled={
          !models.length ||
          active ||
          !query.trim() ||
          !record ||
          record.readonly
        }
        onClick={send}
      >
        {active ? <LoaderCircle className="spin" /> : <SendHorizontal />}
        开始分析
      </button>
      {error && <p className="warn">{error}</p>}
      {answer && (
        <>
          <pre>{answer}</pre>
          {responseMode && (
            <button
              className="btn"
              onClick={() => {
                apply(answer);
                close();
              }}
            >
              <Check />
              替换编辑器内容
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function Dialog({ title, close, children, wide = false }) {
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [close]);
  return (
    <div
      className="backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        className={"dialog" + (wide ? " wide-dialog" : "")}
      >
        <div className="side-head">
          <strong>{title}</strong>
          <div className="grow" />
          <button className="icon" onClick={close} title="关闭">
            <X />
          </button>
        </div>
        <div className="dialog-body">{children}</div>
      </section>
    </div>
  );
}
