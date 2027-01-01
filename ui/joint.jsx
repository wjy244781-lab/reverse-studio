import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FolderOpen,
  FilePlus2,
  Network,
  Box,
  AppWindow,
  ArrowRight,
  FileCode2,
  FileText,
  ChevronRight,
  X,
  Search,
  TriangleAlert,
  Layers3,
  LoaderCircle,
  FolderTree,
  Package,
} from "lucide-react";
import { basename, extension, size } from "./panels.jsx";
import "./joint.css";

export function localFiles(list) {
  const files = Array.from(list);
  const prefix = files[0]?.webkitRelativePath?.split("/")[0] || "";
  return {
    name:
      prefix ||
      basename(
        files.find((f) => /\.exe$/i.test(f.name))?.name || files[0]?.name,
      ).replace(/\.[^.]+$/, ""),
    items: files.map((file) => ({
      file,
      path: prefix
        ? file.webkitRelativePath.slice(prefix.length + 1)
        : file.name,
    })),
  };
}

export function droppedFolder(transfer) {
  const entries = Array.from(transfer.items || [], (item) =>
    item.webkitGetAsEntry?.(),
  ).filter(Boolean);
  if (!entries.some((item) => item.isDirectory)) return null;
  async function scan() {
    const items = [];
    const single = entries.length === 1;
    async function visit(entry, prefix) {
      if (entry.isFile) {
        const file = await new Promise((resolve, reject) =>
          entry.file(resolve, reject),
        );
        items.push({ path: prefix + entry.name, file });
        return;
      }
      if (
        ["node_modules", ".git", ".hg", ".svn", ".venv"].includes(
          entry.name.toLowerCase(),
        )
      )
        return;
      const reader = entry.createReader();
      while (true) {
        const children = await new Promise((resolve, reject) =>
          reader.readEntries(resolve, reject),
        );
        if (!children.length) break;
        for (const child of children)
          await visit(
            child,
            single && entry === entries[0] ? "" : prefix + entry.name + "/",
          );
      }
    }
    for (const entry of entries) await visit(entry, "");
    return { name: single ? entries[0].name : "Project", items };
  }
  return scan();
}

function Modal({
  title,
  children,
  onClose,
  large = false,
  locked = false,
  extra,
}) {
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape" && !locked) onClose();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [onClose, locked]);
  return (
    <div
      className="backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !locked && !large) onClose();
      }}
    >
      <section
        role="dialog"
        aria-label={title}
        aria-modal="true"
        className={"dialog joint " + (large ? "graph-dialog" : "")}
      >
        <div className="side-head">
          {large ? <Network size={18} /> : <FolderTree size={19} />}
          <strong>{title}</strong>
          {extra}
          <div className="grow" />
          <button
            disabled={locked}
            title="关闭"
            className="icon"
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function classify(folder, config) {
  if (!folder) return [];
  const files = [];
  for (const item of folder.items) {
    if (
      item.path
        .toLowerCase()
        .split("/")
        .some((part) => config.ignore.includes(part))
    )
      continue;
    const ext = extension(item.path);
    let kind;
    if (config.modules.includes(ext) || /\.so(\.\d+)+$/i.test(item.path))
      kind = "module";
    else if (config.scripts.includes(ext)) kind = "script";
    else if (["map", "pdb"].includes(ext)) kind = "sidecar";
    else if (/\.(deps|runtimeconfig)\.json$/i.test(item.path))
      kind = "manifest";
    else if (config.resources.includes(ext)) kind = "resource";
    if (kind) files.push({ ...item, kind });
  }
  return files;
}

export function FolderImport({ input, config, api, done, close }) {
  const base = input?.base;
  const [folder, setFolder] = useState(input);
  const [entry, setEntry] = useState(base?.entry || "");
  const [scope, setScope] = useState(
    base?.scope === "graph" ? "linked" : base?.scope || "all",
  );
  const [scripts, setScripts] = useState(!!base);
  const [resources, setResources] = useState(base?.resources ?? true);
  const [excluded, setExcluded] = useState(new Set());
  const [filter, setFilter] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const directory = useRef(null);
  const selection = useRef(null);
  const all = useMemo(() => classify(folder, config), [folder, config]);
  const withScripts = scripts || !all.some((f) => f.kind === "module");
  const enabled = (f) =>
    (f.kind !== "script" || withScripts) &&
    (f.kind !== "resource" || (resources && scope !== "graph"));
  const files = all.filter((f) => !excluded.has(f.path) && enabled(f));
  const modules = files.filter((f) => ["module", "script"].includes(f.kind));
  const reused = files.filter((f) => f.reuse).map((f) => f.path);
  const visible = all.filter((f) =>
    f.path.toLowerCase().includes(filter.toLowerCase()),
  );
  const replaceCount = files.filter((f) => f.replaces).length;
  const priority = (f) =>
    /\.exe$/i.test(f.path)
      ? 0
      : /(^|\/)(main|__main__|app|index|program)\.[^.]+$/i.test(f.path)
        ? 1
        : /\.dll$/i.test(f.path)
          ? 2
          : 3;
  modules.sort(
    (a, b) =>
      priority(a) - priority(b) ||
      a.path.split("/").length - b.path.split("/").length ||
      a.path.localeCompare(b.path),
  );
  const chosen = modules.some((f) => f.path === entry)
    ? entry
    : base
      ? ""
      : modules[0]?.path;
  const bytes = files.reduce((sum, item) => sum + item.file.size, 0);
  let invalid = "";
  if (folder) {
    if (!modules.length) invalid = "未找到支持的程序模块。";
    else if (!chosen) invalid = "入口已被移除，请重新选择入口模块。";
    else if (modules.length > config.maxModules)
      invalid = "模块超过 256 个，请选取主程序和需要分析的依赖。";
    else if (files.length > config.maxFiles || bytes > config.maxTotal)
      invalid = "最多 10,000 个文件、合计 1 GiB。可关闭资源导入后重试。";
    else if (files.some((item) => item.file.size > config.maxFile))
      invalid = "单文件超过 256 MiB，请缩小导入范围。";
  }
  async function change(value) {
    if (!value || progress) return;
    setError("");
    setProgress({ message: "扫描文件…" });
    try {
      const data = await value;
      if (data.items.length) {
        if (base) {
          const prefix = destination
            .trim()
            .replaceAll("\\", "/")
            .replace(/\/+$/, "");
          if (
            (destination.trim() && !prefix) ||
            (prefix &&
              prefix
                .split("/")
                .some(
                  (part) =>
                    !part ||
                    part === "." ||
                    part === ".." ||
                    /[<>:"|?*]/.test(part) ||
                    config.ignore.includes(part.toLowerCase()),
                ))
          )
            throw new Error("请填写工程内的相对目录，例如 lib 或 src/vendor。");
          const incoming = classify(data, config).map((item) => ({
            ...item,
            path: prefix ? prefix + "/" + item.path : item.path,
          }));
          if (!incoming.length)
            throw new Error("所选文件没有可补充的模块或资源。");
          const merged = new Map(
            folder.items.map((f) => [f.path.toLowerCase(), f]),
          );
          const nextExcluded = new Set(excluded);
          for (const item of incoming) {
            const key = item.path.toLowerCase();
            const previous = merged.get(key);
            const path = previous?.path || item.path;
            nextExcluded.delete(path);
            merged.set(key, {
              ...item,
              path,
              replaces: previous?.reuse ? previous : previous?.replaces,
            });
          }
          setExcluded(nextExcluded);
          setFolder({ ...folder, items: [...merged.values()] });
          if (incoming.some((f) => f.kind === "script")) setScripts(true);
          if (incoming.some((f) => f.kind === "resource")) setResources(true);
          setFilter("");
        } else {
          setFolder(data);
          setEntry("");
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setProgress(null);
    }
  }
  async function run() {
    const manifest = {
      ...(base ? { baseId: base.id, reuse: reused } : {}),
      name: folder.name,
      scope,
      entry: chosen,
      resources,
      files: files.map((f) => [f.path, f.file.size]),
    };
    const header = new TextEncoder().encode(JSON.stringify(manifest));
    const job = crypto.randomUUID().replaceAll("-", "");
    const body = new Blob([
      header,
      ...files.filter((f) => !f.reuse).map((f) => f.file),
    ]);
    setError("");
    setProgress({ message: "正在接收文件" });
    let alive = true;
    const update = setInterval(async () => {
      try {
        const value = await api("/api/folder?job=" + job);
        if (alive) setProgress(value);
      } catch {
        /* The upload request reports terminal errors. */
      }
    }, 750);
    try {
      const data = await api(
        "/api/folder?job=" + job + "&header=" + header.length,
        body,
      );
      await done(data);
    } catch (e) {
      setError(e.message);
    } finally {
      alive = false;
      clearInterval(update);
      setProgress(null);
    }
  }
  return (
    <Modal
      title={base ? "补充依赖与调整入口" : "联合恢复"}
      onClose={close}
      locked={!!progress}
    >
      <div
        className="dialog-body joint-body"
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!progress)
            change(
              droppedFolder(e.dataTransfer) || localFiles(e.dataTransfer.files),
            );
        }}
      >
        <input
          type="file"
          webkitdirectory=""
          multiple
          hidden
          ref={directory}
          onChange={(e) => {
            change(localFiles(e.target.files));
            e.target.value = "";
          }}
        />
        <input
          type="file"
          multiple
          hidden
          ref={selection}
          onChange={(e) => {
            change(localFiles(e.target.files));
            e.target.value = "";
          }}
        />
        <fieldset disabled={!!progress}>
          <div className={"joint-drop" + (base ? " rebuild-drop" : "")}>
            <FolderOpen size={30} />
            <b>{folder?.name || "拖入一个程序文件夹"}</b>
            <span>
              {folder
                ? modules.length +
                  " 个模块 · " +
                  files.length +
                  " 个文件 · " +
                  size(bytes)
                : "自动关联 EXE、DLL、调试符号与配置文件"}
            </span>
            <div className="row">
              <button className="btn" onClick={() => directory.current.click()}>
                <FolderTree />
                {base ? "添加文件夹" : folder ? "重选文件夹" : "选择文件夹"}
              </button>
              <button className="btn" onClick={() => selection.current.click()}>
                <FilePlus2 />
                {base ? "添加文件" : "选择多个文件"}
              </button>
            </div>
            {base && (
              <label className="add-destination">
                添加到
                <input
                  type="text"
                  value={destination}
                  placeholder="根目录，可填 lib 等子目录"
                  onChange={(e) => setDestination(e.target.value)}
                  title="仅影响下次添加。选文件夹时将其内容放入此目录。"
                />
              </label>
            )}
          </div>
          {folder && (
            <>
              {base && !!input.issues.length && (
                <div className="rebuild-issues">
                  <span>待复核依赖</span>
                  {[...new Set(input.issues.map((e) => e.name))]
                    .slice(0, 8)
                    .map((name) => (
                      <button
                        type="button"
                        key={name}
                        title="在清单中查找候选文件"
                        onClick={() => setFilter(filter === name ? "" : name)}
                      >
                        {name}
                      </button>
                    ))}
                </div>
              )}
              <label>
                入口模块
                <select
                  value={chosen || ""}
                  onChange={(e) => setEntry(e.target.value)}
                >
                  {!chosen && <option value="">选择入口</option>}
                  {modules.map((m) => (
                    <option value={m.path} key={m.path}>
                      {m.path}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                恢复范围
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                >
                  <option value="all">全部模块（含插件）</option>
                  <option value="linked">仅入口及其直接、间接依赖</option>
                  <option value="graph">仅分析依赖关系</option>
                </select>
              </label>
              <div className="joint-options">
                {scope !== "graph" && (
                  <label>
                    <input
                      type="checkbox"
                      checked={resources}
                      onChange={(e) => setResources(e.target.checked)}
                    />
                    合并配置与资源
                  </label>
                )}
                {all.some((f) => f.kind === "script") && (
                  <label>
                    <input
                      type="checkbox"
                      disabled={!all.some((f) => f.kind === "module")}
                      checked={withScripts}
                      onChange={(e) => setScripts(e.target.checked)}
                    />
                    包含 JS、TS、Python 脚本
                  </label>
                )}
              </div>
              {base ? (
                <div className="reuse-files">
                  <div className="row">
                    <span>
                      沿用 {reused.length} · 新增{" "}
                      {files.length - reused.length - replaceCount} · 替换{" "}
                      {replaceCount}
                    </span>
                    <input
                      type="search"
                      placeholder="筛选文件"
                      aria-label="筛选文件"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                  </div>
                  <div className="reuse-list">
                    {visible.map((item) => (
                      <div key={item.path}>
                        <label>
                          <input
                            type="checkbox"
                            checked={enabled(item) && !excluded.has(item.path)}
                            disabled={!enabled(item)}
                            onChange={(e) => {
                              const next = new Set(excluded);
                              if (e.target.checked) next.delete(item.path);
                              else next.add(item.path);
                              setExcluded(next);
                            }}
                          />
                          <span title={item.path}>{item.path}</span>
                        </label>
                        {!enabled(item) ? (
                          <small>已排除</small>
                        ) : item.replaces ? (
                          <button
                            type="button"
                            title="改用原文件"
                            onClick={() =>
                              setFolder({
                                ...folder,
                                items: folder.items.map((f) =>
                                  f.path === item.path ? item.replaces : f,
                                ),
                              })
                            }
                          >
                            撤销替换
                          </button>
                        ) : (
                          <small>
                            {item.reuse ? size(item.file.size) : "新增"}
                          </small>
                        )}
                      </div>
                    ))}
                    {!visible.length && (
                      <p>清单中没有匹配文件，可从上方添加。</p>
                    )}
                  </div>
                  {!!base.edits && (
                    <p>将迁移恢复内容一致的修改。冲突文件保留在原记录中。</p>
                  )}
                </div>
              ) : (
                <details className="selected-files">
                  <summary>
                    查看导入清单 · 已略过 {folder.items.length - files.length}{" "}
                    个文件
                  </summary>
                  <div>
                    {files.map((f) => (
                      <div key={f.path}>
                        <span>{f.path}</span>
                        <small>{size(f.file.size)}</small>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </>
          )}
        </fieldset>
        {progress && (
          <div className="joint-progress">
            <progress
              value={progress.total ? progress.done : undefined}
              max={progress.total || 1}
            />
            <span>
              {progress.message}{" "}
              {progress.total ? progress.done + " / " + progress.total : ""}　
              {progress.file}
            </span>
          </div>
        )}
        {(error || invalid) && (
          <p className="warn" role="alert">
            {error || invalid}
          </p>
        )}
        <div className="row joint-actions">
          <span>{base ? "新建记录，保留原工程" : "在本机创建独立工程"}</span>
          <div className="grow" />
          <button
            className="btn primary"
            disabled={!chosen || !!progress || !!invalid}
            onClick={run}
          >
            {progress ? <LoaderCircle className="spin" /> : <Network />}
            {progress
              ? "正在处理…"
              : scope === "graph"
                ? "分析依赖"
                : base
                  ? "重新恢复"
                  : "开始联合恢复"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

const roles = {
  entry: "入口",
  library: "库",
  package: "第三方包",
  plugin: "插件目录",
  executable: "程序",
};
const statuses = {
  resolved: "已关联",
  missing: "未找到",
  system: "系统 / 框架",
  ambiguous: "多个候选",
  source: "已恢复",
  analysis: "分析结果",
  partial: "部分恢复",
  failed: "失败",
  skipped: "范围外",
  inspected: "已分析",
};
const kinds = {
  native: "原生导入",
  managed: ".NET 引用",
  pinvoke: "P/Invoke",
  delay: "延迟导入",
  host: "应用宿主",
  script: "脚本引用",
  java: "Java 引用",
};
const issue = (edge) =>
  ["missing", "ambiguous"].includes(edge.status) ||
  edge.versionMismatch ||
  edge.architectureMismatch;
function NodeIcon({ item }) {
  const Icon = item.issue
    ? TriangleAlert
    : item.role === "entry"
      ? AppWindow
      : item.role === "package"
        ? Package
        : Box;
  return <Icon size={17} />;
}

function Diagram({ graph, current, choose, seeIssues }) {
  const viewport = useRef(null);
  const compact = graph.modules.length > 24 || graph.edges.length > 160;
  const groups = new Map();
  const shown = new Set([current.path]);
  const links = graph.edges.filter(
    (e) =>
      e.status !== "system" &&
      (!compact || e.from === current.path || e.to === current.path),
  );
  for (const e of links) {
    shown.add(e.from);
    if (e.to) shown.add(e.to);
  }
  const add = (level, node) => {
    if (!groups.has(level)) groups.set(level, []);
    groups.get(level).push(node);
  };
  for (const m of graph.modules) {
    if (compact && !shown.has(m.path)) continue;
    const depth = compact
      ? m.path === current.path
        ? 1
        : links.some((e) => e.from === m.path && e.to === current.path)
          ? 0
          : 2
      : (m.distance ?? 0);
    add(depth, m);
  }
  const missing = new Set();
  const targets = new Map();
  for (const edge of links) {
    if (edge.to) {
      targets.set(edge, edge.to);
      continue;
    }
    const path = "?" + edge.status + "/" + edge.name;
    targets.set(edge, path);
    if (missing.has(path) || missing.size >= 30) continue;
    missing.add(path);
    const parent = graph.modules.find((m) => m.path === edge.from);
    add(compact ? 2 : (parent.distance ?? 0) + 1, {
      path,
      name: edge.name,
      issue: true,
      format: statuses[edge.status],
    });
  }
  const columns = [...groups.keys()].sort((a, b) => a - b);
  const width = columns.length * 205 + 6;
  const height = Math.max(
    174,
    ...Array.from(groups.values(), (column) => column.length * 82 + 28),
  );
  const points = new Map();
  columns.forEach((level, x) => {
    const list = groups.get(level);
    list.forEach((m, y) =>
      points.set(m.path, {
        m,
        x: x * 205 + 24,
        y: (height - list.length * 82) / 2 + 82 * y + 13,
      }),
    );
  });
  useEffect(() => {
    const root = viewport.current;
    function center() {
      const selected = root.querySelector(".graph-node.active");
      if (!selected) return;
      const a = root.getBoundingClientRect(),
        b = selected.getBoundingClientRect();
      root.scrollLeft += b.left - a.left + (b.width - a.width) / 2;
      root.scrollTop += b.top - a.top + (b.height - a.height) / 2;
    }
    const watcher = new ResizeObserver(center);
    watcher.observe(root);
    center();
    return () => watcher.disconnect();
  }, [current.path]);
  return (
    <div className="diagram" ref={viewport}>
      <div className="graph-stage" style={{ width, height }}>
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <marker
              id="link-tip"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0 0 L6 3 L0 6 Z" fill="#9d90df" />
            </marker>
          </defs>
          {links.map((e, i) => {
            const a = points.get(e.from),
              b = points.get(targets.get(e));
            if (!a || !b) return null;
            const y = a.y + 28,
              z = b.y + 28;
            let d;
            if (a.x < b.x)
              d =
                "M " +
                (a.x + 158) +
                " " +
                y +
                " C " +
                (a.x + 184) +
                " " +
                y +
                " " +
                (b.x - 30) +
                " " +
                z +
                " " +
                (b.x - 3) +
                " " +
                z;
            else if (a.x === b.x)
              d =
                "M " +
                (a.x + 158) +
                " " +
                (y + 7) +
                " C " +
                (a.x + 187) +
                " " +
                (y + 7) +
                " " +
                (b.x + 187) +
                " " +
                (z - 8) +
                " " +
                (b.x + 161) +
                " " +
                (z - 8);
            else
              d =
                "M " +
                (a.x + 79) +
                " " +
                a.y +
                " C " +
                (a.x + 79) +
                " 1 " +
                (b.x + 79) +
                " 1 " +
                (b.x + 79) +
                " " +
                (b.y - 3);
            return (
              <path
                d={d}
                key={i}
                fill="none"
                stroke={issue(e) ? "#db9e61" : "#9186c8"}
                opacity={
                  e.from === current.path || e.to === current.path ? 1 : 0.54
                }
                strokeWidth="1.6"
                strokeDasharray={issue(e) ? "4 4" : ""}
                markerEnd="url(#link-tip)"
              />
            );
          })}
        </svg>
        {[...points.values()].map(({ m, x, y }) => (
          <button
            key={m.path}
            style={{ left: x, top: y }}
            title={m.issue ? m.name : m.path}
            className={
              "graph-node " +
              (current.path === m.path ? "active" : "") +
              (m.issue ? " problem" : "")
            }
            onClick={() => (m.issue ? seeIssues() : choose(m.path))}
          >
            <NodeIcon item={m} />
            <span>
              <b>{m.issue ? m.name : basename(m.path)}</b>
              <em>{m.format}</em>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Reference({ edge, choose, expanded, follow }) {
  return (
    <details open={expanded} className="relation">
      <summary>
        <ChevronRight size={14} />
        <span title={edge.from}>{basename(edge.from)}</span>
        <ArrowRight size={13} />
        <b title={edge.to || edge.name}>{edge.to || edge.name}</b>
        <span className="grow" />
        <small>{kinds[edge.kind] || edge.kind}</small>
        <span
          className={
            issue(edge) ? "warn" : edge.status === "resolved" ? "ok" : ""
          }
        >
          {edge.versionMismatch
            ? "版本不符"
            : edge.architectureMismatch
              ? "架构不符"
              : statuses[edge.status]}
        </span>
      </summary>
      <div className="relation-content">
        <div className="row">
          <button onClick={() => choose(edge.from)}>{edge.from}</button>
          <ArrowRight size={14} />
          {edge.to ? (
            <button onClick={() => choose(edge.to)}>{edge.to}</button>
          ) : (
            <span>{edge.name}</span>
          )}
          {edge.version && <small>v{edge.version}</small>}
        </div>
        {edge.evidence && <p>{edge.evidence}</p>}
        {edge.candidates?.map((path) => (
          <button key={path} onClick={() => choose(path)}>
            候选 · {path}
          </button>
        ))}
        {!!edge.calls.length && (
          <div className="calls">
            {edge.calls.map((call, i) => (
              <div key={i}>
                <button
                  title="定位调用方"
                  onClick={() => follow(edge.from, call.caller)}
                >
                  {call.caller}
                </button>
                <ArrowRight size={13} />
                <button
                  title="定位被调用方"
                  disabled={!edge.to}
                  onClick={() => follow(edge.to, call.callee)}
                >
                  {call.callee}
                </button>
              </div>
            ))}
          </div>
        )}
        {edge.symbols.length > 0 && (
          <p className="imported">引用符号 · {edge.symbols.join("、")}</p>
        )}
        {(edge.symbolCount > edge.symbols.length ||
          edge.callCount > edge.calls.length) && (
          <p>
            部分展示，共 {edge.symbolCount} 个符号，{edge.callCount} 个调用点。
          </p>
        )}
      </div>
    </details>
  );
}

export function ModuleGraph({
  meta,
  activePath,
  open,
  follow,
  close,
  rebuild,
}) {
  const graph = meta.folderGraph;
  const [path, setPath] = useState(
    graph.modules.some((m) => m.path === activePath) ? activePath : graph.entry,
  );
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("out");
  const current = graph.modules.find((m) => m.path === path);
  const options = graph.modules.filter((m) =>
    m.path.toLowerCase().includes(query.toLowerCase()),
  );
  const tabs = {
    out: "依赖",
    in: "被引用",
    issues: "待处理",
    details: "模块详情",
  };
  const groups = {
    out: graph.edges
      .filter((e) => e.from === path)
      .sort((a, b) => (a.status === "system") - (b.status === "system")),
    in: graph.edges.filter((e) => e.to === path),
    issues: graph.edges.filter(issue),
  };
  const choose = (value) => {
    setPath(value);
    setTab("out");
  };
  const showFile = (file) => {
    close();
    open(file);
  };
  return (
    <Modal
      title="模块关系"
      onClose={close}
      large
      extra={
        <>
          <span className="graph-label">
            {graph.modules.length} 个模块 · {graph.linked} 条内部依赖
          </span>
          <button
            className="btn graph-rebuild"
            onClick={rebuild}
            title="补充文件、调整入口或恢复范围"
          >
            <FilePlus2 />
            {graph.scope === "graph" ? "恢复源码" : "补充依赖"}
          </button>
        </>
      }
    >
      <div className="graph-layout">
        <div className="module-list">
          <label>
            <Search size={15} />
            <input
              placeholder="搜索模块"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div>
            {options.map((m) => (
              <button
                key={m.path}
                className={m.path === path ? "current-module" : ""}
                title={m.path}
                onClick={() => choose(m.path)}
              >
                <NodeIcon item={m} />
                <span>
                  <b>{basename(m.path)}</b>
                  <em>
                    {roles[m.role]} · {m.format}
                  </em>
                </span>
              </button>
            ))}
            {!options.length && <p>没有匹配的模块</p>}
          </div>
          {graph.solution && (
            <button className="btn" onClick={() => showFile(graph.solution)}>
              <FileText />
              查看解决方案
            </button>
          )}
          {graph.javaBuild && (
            <button className="btn" onClick={() => showFile(graph.javaBuild)}>
              <FileText />
              查看 Gradle 工程
            </button>
          )}
        </div>
        <div className="module-focus">
          <div className="row module-head">
            <div>
              <b>{path}</b>
              <em>
                {[
                  current.format,
                  current.architecture,
                  current.version,
                  statuses[current.status],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </em>
            </div>
            <div className="grow" />
            {current.project && (
              <button
                className="btn project-btn"
                onClick={() => showFile(current.project)}
              >
                <Layers3 />
                工程文件
              </button>
            )}
            <button
              disabled={!current.primary}
              className="btn primary"
              onClick={() => showFile(current.primary)}
            >
              <FileCode2 />
              打开源码
            </button>
          </div>
          <Diagram
            {...{ graph, current, choose }}
            seeIssues={() => setTab("issues")}
          />
          <div className="edge-tabs">
            {Object.entries(tabs).map(([id, name]) => (
              <button
                key={id}
                className={id === tab ? "selected" : ""}
                onClick={() => setTab(id)}
              >
                {name}
                {groups[id] && (
                  <small
                    className={id === "issues" && graph.issues ? "warn" : ""}
                  >
                    {groups[id].length}
                  </small>
                )}
              </button>
            ))}
          </div>
          <div className="edges" key={path + tab}>
            {tab === "details" ? (
              <>
                <dl>
                  {Object.entries({
                    模块: path,
                    程序集或文件: current.name,
                    类型: roles[current.role],
                    大小: size(current.size),
                    目录层级: current.distance ?? "无静态路径",
                    ...current.details,
                  }).map(([key, value]) => (
                    <React.Fragment key={key}>
                      <dt>{key}</dt>
                      <dd>{String(value)}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                {current.packages && (
                  <p>包来源 · {current.packages.join("、")}</p>
                )}
                {!!current.exports?.length && (
                  <p>导出符号 · {current.exports.join("、")}</p>
                )}
                {current.warnings.map((w, i) => (
                  <p key={i} className="warn">
                    {w}
                  </p>
                ))}
              </>
            ) : (
              <>
                {!groups[tab].length && (
                  <p>
                    {tab === "issues"
                      ? "未发现缺失或冲突的依赖"
                      : "未发现相关静态引用"}
                  </p>
                )}
                {groups[tab].map((edge, i) => (
                  <Reference
                    key={i}
                    edge={edge}
                    choose={choose}
                    expanded={i === 0 && edge.status !== "system"}
                    follow={follow}
                  />
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
