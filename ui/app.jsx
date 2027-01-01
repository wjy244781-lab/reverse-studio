import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  PanelTop,
  History,
  Cpu,
  Settings,
  Download,
  Upload,
  X,
  ChevronRight,
  Copy,
  Save,
  ListTree,
  PanelLeft,
  PanelRight,
  Expand,
  Shrink,
  ChevronDown,
  ChevronUp,
  LoaderCircle,
  Terminal,
  CircleCheck,
  CircleAlert,
  Check,
  Braces,
  RefreshCw,
  FileUp,
  WrapText,
  ArrowRight,
  ArrowRightLeft,
  FolderTree,
  Network,
} from "lucide-react";
import { FolderImport, ModuleGraph, droppedFolder } from "./joint.jsx";
import { Convert } from "./convert.jsx";
import { Editor } from "./editor.jsx";
import {
  Explorer,
  Summary,
  LaunchGuide,
  Assistant,
  Dialog,
  basename,
  language,
  size,
  resultLabel,
  FileIcon,
} from "./panels.jsx";
import "./style.css";

async function api(url, body) {
  const response = await fetch(
    url,
    body === undefined
      ? {}
      : { method: "POST", headers: { "X-Studio": "local" }, body },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}
const endpoint = (id, action = "info", params = {}) =>
  "/api/project/" + id + "?" + new URLSearchParams({ action, ...params });
const formatTime = () => new Date().toTimeString().slice(0, 8);

function Symbols({ index, jump }) {
  const [query, setQuery] = useState("");
  const choices = index.entries.filter((s) =>
    (s.name + " " + s.file).toLowerCase().includes(query.toLowerCase()),
  );
  const byName = new Map();
  for (const entry of index.entries)
    byName.set(entry.name, byName.has(entry.name) ? null : entry);
  return (
    <>
      <input
        className="symbol-search"
        autoFocus
        placeholder="搜索函数或文件"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p className="quiet">
        {index.limited ? "部分索引 · " : ""}
        {choices.length} 个定义 · 调用按名称匹配，点击唯一匹配的名称可跳转。
      </p>
      <div className="symbols">
        {choices.slice(0, 120).map((s, i) => (
          <section key={i}>
            <button className="symbol-name" onClick={() => jump(s)}>
              <FileIcon name={s.file} />
              <b>{s.name}</b>
              <span>
                {s.file} · {s.line}
              </span>
            </button>
            {s.calls.length > 0 && (
              <div>
                <ArrowRight size={14} />
                {s.calls.map((name) => {
                  const dest = byName.get(name);
                  return (
                    <button
                      disabled={!dest}
                      title={dest?.file}
                      onClick={() => jump(dest)}
                      key={name}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ))}
        {choices.length > 120 && (
          <p className="quiet">已列出前 120 个匹配项，可继续按名称筛选。</p>
        )}
      </div>
    </>
  );
}

function Console({ meta, active, change, events, index, showGraph }) {
  const check = meta.check;
  const warnings = [...meta.warnings, ...(check?.messages || [])];
  const tabs = ["输出日志", "问题"];
  const ref = useRef();
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [events, active]);
  return (
    <div className={"console " + (active === -1 ? "collapsed" : "")}>
      <div className="console-head">
        {tabs.map((name, i) => (
          <button
            key={name}
            className={active === i ? "underline" : ""}
            onClick={() => change(i)}
          >
            {i === 0 ? <Terminal size={15} /> : null}
            {name}
            {i === 1 && <small>{warnings.length}</small>}
          </button>
        ))}
        {meta.folderGraph && (
          <button onClick={showGraph}>
            <Network size={15} />
            模块关系
          </button>
        )}
        <button onClick={index}>
          <ListTree size={15} />
          调用关系
        </button>
        <div className="grow" />
        <button
          className="icon"
          title={active === -1 ? "展开面板" : "折叠面板"}
          onClick={() => change(active === -1 ? 0 : -1)}
        >
          {active === -1 ? <ChevronUp /> : <ChevronDown />}
        </button>
      </div>
      {active === 0 && (
        <div className="log" ref={ref}>
          {[...meta.events, ...events].map((event, i) => (
            <div key={i} className={event.type || ""}>
              <time>{event.time}</time>
              {i === meta.events.length - 1 || event.type === "ok" ? (
                <CircleCheck size={13} className="ok" />
              ) : event.type === "warn" ? (
                <CircleAlert size={13} />
              ) : (
                <span className="log-dot" />
              )}
              <span>{event.message}</span>
            </div>
          ))}
        </div>
      )}
      {active === 1 && (
        <div className="log">
          {!warnings.length && (
            <div>
              <CircleCheck size={14} className="ok" />
              当前没有诊断信息
            </div>
          )}
          {warnings.map((text, i) => (
            <div key={i} className="warn">
              <CircleAlert size={14} />
              {text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const [meta, setMeta] = useState(null);
  const [records, setRecords] = useState([]);
  const [engines, setEngines] = useState([]);
  const [tabs, setTabs] = useState([]);
  const [file, setFile] = useState("");
  const [record, setRecord] = useState(null);
  const [original, setOriginal] = useState(null);
  const [mode, setMode] = useState("source");
  const [dirty, setDirty] = useState(false);
  const [position, setPosition] = useState([1, 1]);
  const [events, setEvents] = useState([]);
  const [log, setLog] = useState(0);
  const [modal, setModal] = useState("");
  const [busy, setBusy] = useState("正在打开工作台");
  const [checking, setChecking] = useState(false);
  const [alert, setAlert] = useState("");
  const [toast, setToast] = useState("");
  const [focus, setFocus] = useState(false);
  const [left, setLeft] = useState(innerWidth >= 760);
  const [right, setRight] = useState(innerWidth >= 1030);
  const [drag, setDrag] = useState(false);
  const [symbols, setSymbols] = useState(null);
  const [languages, setLanguages] = useState(null);
  const [folderSettings, setFolderSettings] = useState(null);
  const [folderInput, setFolderInput] = useState(null);
  const [font, setFont] = useState(
    Number(localStorage.getItem("fontSize")) || 14,
  );
  const [wrap, setWrap] = useState(localStorage.getItem("wrap") === "true");
  const input = useRef(null);
  const editor = useRef(null);
  const destination = useRef(null);
  const timer = useRef();
  const current = useRef("");
  const last = useRef("");
  const pending = useRef(false);
  const ready = engines.filter((e) => e.ready).length;
  const originalOnly = mode === "input";
  const converted = meta?.operation === "convert";
  const joint = meta?.operation === "folder";
  const report = dirty ? null : meta?.check;
  const visibleMeta = dirty ? { ...meta, check: null } : meta;
  const choose = () => input.current.click();
  const append = (message, type = "") =>
    setEvents((previous) => [
      ...previous,
      { time: formatTime(), message, type },
    ]);
  const notify = (text) => {
    setToast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2400);
  };
  function onChange(text) {
    current.current = text;
    setDirty(text !== last.current);
    setRecord((old) => ({ ...old, text }));
  }
  async function guard(task) {
    if (pending.current) return;
    pending.current = true;
    try {
      await task();
    } catch (error) {
      setAlert(error.message);
    } finally {
      pending.current = false;
      setBusy("");
      setChecking(false);
    }
  }
  function display(path, data) {
    setFile(path);
    current.current = data.text;
    last.current = data.text;
    setRecord(data);
    setDirty(false);
    setPosition([1, 1]);
    setMode("source");
  }
  async function load(data) {
    const compare = data.operation === "convert";
    const [info, source] = await Promise.all([
      api(endpoint(data.id, "file", { path: data.primary })),
      compare ? api(endpoint(data.id, "input", { path: data.primary })) : null,
    ]);
    localStorage.setItem("project", data.id);
    setMeta(data);
    setTabs([data.primary]);
    setEvents([]);
    setOriginal(source);
    setLog(data.check?.passed === false ? 1 : 0);
    setFocus(false);
    display(data.primary, info);
    if (compare) setMode("split");
    setModal("");
  }
  async function save(feedback = false) {
    if (!record || current.current === last.current) {
      if (feedback) notify("没有待保存的更改");
      return;
    }
    const text = current.current;
    const saved = await api(
      endpoint(meta.id, "save", { path: file, rev: record.rev }),
      text,
    );
    last.current = text;
    setRecord((old) => ({ ...old, rev: saved.rev }));
    setDirty(current.current !== text);
    setMeta((old) => ({
      ...old,
      edited: saved.edited,
      check: null,
      launch: saved.launch ?? old.launch,
    }));
    append("已保存 " + file, "ok");
    if (feedback) notify("已保存到本地工程");
  }
  const open = (path, closing) =>
    guard(async () => {
      if (file !== path) {
        setBusy("正在打开文件");
        await save();
        const [data, input] = await Promise.all([
          api(endpoint(meta.id, "file", { path })),
          converted ? api(endpoint(meta.id, "input", { path })) : null,
        ]);
        display(path, data);
        if (joint) setOriginal(null);
        if (converted) {
          setOriginal(input);
          if (mode === "split") setMode("split");
        }
      } else {
        setMode("source");
      }
      setTabs((old) =>
        Array.from(new Set([...old.filter((p) => p !== closing), path])),
      );
      if (innerWidth < 760) setLeft(false);
    });
  function closeTab(path) {
    const kept = tabs.filter((f) => f !== path);
    if (path === file) open(kept.at(-1), path);
    else setTabs(kept);
  }
  function index() {
    guard(async () => {
      setBusy("正在解析函数与调用关系");
      await save();
      setSymbols(await api(endpoint(meta.id, "symbols"), ""));
      setModal("symbols");
    });
  }
  function scrollToSymbol(view) {
    const target = destination.current;
    if (!view || !target || target.file !== file) return;
    destination.current = null;
    const anchor = view.state.doc.line(
      Math.min(target.line, view.state.doc.lines),
    ).from;
    view.dispatch({ selection: { anchor }, scrollIntoView: true });
    view.focus();
  }
  function jump(target) {
    setModal("");
    destination.current = target;
    if (target.file === file && editor.current) scrollToSymbol(editor.current);
    else open(target.file);
  }
  async function follow(path, symbol) {
    const module = meta.folderGraph.modules.find((m) => m.path === path);
    if (!module?.primary) {
      notify("该模块没有可定位的源码");
      return;
    }
    try {
      const { entries } = await api(
        endpoint(meta.id, "symbols", { module: path }),
        "",
      );
      const short = symbol
        .split(/\.|::|!/)
        .pop()
        .split("(")[0];
      const matches = entries.filter((s) => s.name === short);
      const type = symbol.split(".").at(-2);
      const match =
        matches.length === 1
          ? matches[0]
          : matches.find((s) => basename(s.file).split(".")[0] === type);
      if (match) {
        jump(match);
        return;
      }
      setModal("");
      open(module.primary);
      notify("无法唯一定位该符号，已打开所属模块");
    } catch (error) {
      setAlert(error.message);
    }
  }
  function view(next) {
    guard(async () => {
      if (next !== "source" && !original)
        setOriginal(await api(endpoint(meta.id, "input", { path: file })));
      setMode(next);
      if (innerWidth < 760) setLeft(false);
    });
  }
  function revive(id) {
    guard(async () => {
      setBusy("正在打开工程");
      await save();
      await load(
        id === "sample"
          ? await api("/api/sample", "")
          : await api(endpoint(id)),
      );
    });
  }
  function recover(files) {
    guard(async () => {
      const batch = Array.from(files);
      if (!batch.length) return;
      await save();
      setModal("");
      const errors = [];
      let latest;
      const scripts = batch.filter((f) => /\.[cm]?[jt]sx?$/i.test(f.name));
      const pairs = new Map();
      const maps = batch.filter((f) => /\.map$/i.test(f.name));
      for (const script of scripts) {
        const matched =
          maps.find((m) => m.name === script.name + ".map") ||
          (scripts.length === 1 && maps.length === 1 ? maps[0] : null);
        if (matched) pairs.set(script, matched);
      }
      const matched = new Set(pairs.values());
      const inputs = batch.filter((f) => !matched.has(f));
      for (const [i, item] of inputs.entries()) {
        const pair = pairs.get(item);
        const body = pair ? new Blob([item, pair]) : item;
        setBusy(
          "正在恢复 " +
            item.name +
            (inputs.length > 1
              ? "  (" + (i + 1) + "/" + inputs.length + ")"
              : ""),
        );
        try {
          if (!item.size || body.size > 268435456)
            throw new Error("请输入 1 字节至 256 MiB 的文件");
          latest = await api(
            "/api/recover?" +
              new URLSearchParams({ name: item.name, length: item.size }),
            body,
          );
        } catch (e) {
          errors.push(item.name + " · " + e.message);
        }
      }
      if (latest) {
        await load(latest);
        if (inputs.length > 1)
          notify(
            "已恢复 " +
              (inputs.length - errors.length) +
              " 个工程，可在恢复记录中切换",
          );
      }
      if (errors.length) setAlert(errors.join("\n"));
    });
  }
  function verify() {
    guard(async () => {
      setChecking(true);
      await save();
      setLog(0);
      append("正在验证恢复文件…");
      const check = await api(endpoint(meta.id, "check"), "");
      const summary =
        check.summary ||
        (check.passed === true
          ? check.label + "通过，共 " + check.count + " 个文件"
          : check.passed === null
            ? "已跳过检查"
            : check.label + "失败");
      setMeta((old) => ({
        ...old,
        check,
        launch: check.launch ?? old.launch,
        level: converted
          ? check.passed && !old.skipped
            ? "source"
            : "partial"
          : old.level,
      }));
      append(summary, check.passed ? "ok" : "warn");
      if (!check.passed) setLog(1);
    });
  }
  function download() {
    guard(async () => {
      await save();
      const link = document.createElement("a");
      link.href = endpoint(meta.id, "export");
      link.click();
      append("已请求导出工程与恢复报告");
    });
  }
  function downloadSource() {
    const url = URL.createObjectURL(
      new Blob([current.current], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = basename(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
  }
  function startFolder(input = null, reuse = false) {
    guard(async () => {
      await save();
      const [config, folder] = await Promise.all([
        api("/api/folder"),
        reuse ? api(endpoint(meta.id, "inputs")) : input,
      ]);
      setFolderSettings(config);
      if (reuse) {
        const issues =
          meta.folderGraph?.edges.filter(
            (edge) =>
              ["missing", "ambiguous"].includes(edge.status) ||
              edge.versionMismatch ||
              edge.architectureMismatch,
          ) || [];
        setFolderInput({
          base: folder,
          name: folder.name,
          issues,
          items: folder.files.map(([path, size]) => ({
            path,
            file: { size },
            reuse: true,
          })),
        });
      } else setFolderInput(folder);
      setModal("folder");
    });
  }
  function menu(key) {
    guard(async () => {
      if (key === "launch") await save();
      if (key === "history") setRecords(await api("/api/projects"));
      if (key === "engines") setEngines(await api("/api/engines"));
      if (key === "convert") {
        await save();
        setLanguages(await api("/api/languages"));
      }
      setModal(key);
    });
  }
  useEffect(() => {
    guard(async () => {
      const [list, tools] = await Promise.all([
        api("/api/projects"),
        api("/api/engines"),
      ]);
      setEngines(tools);
      const id =
        list.find((item) => item.id === localStorage.getItem("project"))?.id ||
        list[0]?.id;
      await load(id ? await api(endpoint(id)) : await api("/api/sample", ""));
    });
  }, []);
  useEffect(() => {
    const narrow = matchMedia("(max-width: 759px)");
    const tablet = matchMedia("(max-width: 1029px)");
    function adapt() {
      setLeft(!narrow.matches);
      setRight(!tablet.matches);
    }
    narrow.addEventListener("change", adapt);
    tablet.addEventListener("change", adapt);
    return () => {
      narrow.removeEventListener("change", adapt);
      tablet.removeEventListener("change", adapt);
    };
  }, []);
  useEffect(() => {
    function keys(e) {
      if (e.key === "Escape" && !modal && !alert) {
        setFocus(false);
        setDrag(false);
      }
      if ((e.ctrlKey || e.metaKey) && !modal && !alert) {
        if (e.key === "s") {
          e.preventDefault();
          guard(() => save(true));
        }
        if (e.key === "o") {
          e.preventDefault();
          choose();
        }
      }
    }
    function leave(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("beforeunload", leave);
    };
  });
  const ask = (task) => {
    if (originalOnly || record.readonly)
      return notify("请先选择可编辑的恢复文件");
    setModal("ai-" + task);
  };
  const changeWrap = () => {
    localStorage.setItem("wrap", !wrap);
    setWrap(!wrap);
  };
  const showError = (error) => setAlert(error.message);
  const originalName = meta?.inputMap?.[file] || meta?.name;
  const shown = originalOnly ? originalName : file;
  const activeLeft = !focus && left,
    activeRight = !focus && right;
  return (
    <div
      className="studio"
      style={{ "--code-size": font + "px" }}
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer.types.includes("Files")) setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.relatedTarget) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (busy || modal) return;
        const folder = droppedFolder(e.dataTransfer);
        if (folder) startFolder(folder);
        else recover(e.dataTransfer.files);
      }}
    >
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          recover(e.target.files);
          e.target.value = "";
        }}
      />
      <header className="topbar">
        <div className="brand">
          <img src="/icon.svg" alt="" />
          <span>Reverse Studio</span>
        </div>
        <nav>
          <button
            className="current"
            onClick={() => {
              setFocus(false);
              setLeft(innerWidth >= 760);
              setRight(innerWidth >= 1030);
              setLog(0);
            }}
          >
            <PanelTop />
            工作台
          </button>
          <button title="语言转换" onClick={() => menu("convert")}>
            <ArrowRightLeft />
            语言转换
          </button>
          <button onClick={() => menu("history")}>
            <History />
            恢复记录
          </button>
          <button onClick={() => menu("engines")}>
            <Cpu />
            引擎管理
          </button>
        </nav>
        <div className="grow" />
        <div className="local">
          <i />
          本地运行
        </div>
        <button
          className="icon preferences"
          title="编辑器设置"
          onClick={() => menu("settings")}
        >
          <Settings />
        </button>
        <span className="divider" />
        <button className="btn" onClick={choose}>
          <Upload />
          导入文件
        </button>
        <button
          className="btn joint-start"
          title="联合恢复"
          onClick={() => startFolder()}
        >
          <FolderTree />
          联合恢复
        </button>
        <button className="btn primary" disabled={!meta} onClick={download}>
          <Download />
          导出工程
        </button>
      </header>
      {meta && (
        <main>
          {activeLeft && (
            <Explorer
              key={meta.id}
              {...{ meta, file, open, choose, mode }}
              showInput={() => view("input")}
            />
          )}
          <div className="work">
            <div className="file-tabs">
              {!focus && (
                <button
                  className="icon panel-control"
                  title="切换资源管理器"
                  onClick={() => {
                    setLeft(!left);
                    if (innerWidth < 1030) setRight(false);
                  }}
                >
                  <PanelLeft />
                </button>
              )}
              <div className="tabs">
                {tabs.map((path) => (
                  <div
                    key={path}
                    className={"tab " + (path === file ? "active" : "")}
                  >
                    <button onClick={() => open(path)} title={path}>
                      <FileIcon name={path} />
                      <span>{basename(path)}</span>
                    </button>
                    {dirty && file === path ? (
                      <i title="尚未保存" className="unsaved" />
                    ) : (
                      tabs.length > 1 && (
                        <button
                          className="icon close-file"
                          title="关闭文件"
                          onClick={() => closeTab(path)}
                        >
                          <X />
                        </button>
                      )
                    )}
                  </div>
                ))}
              </div>
              <div className="grow" />
              <button
                className="icon"
                title={focus ? "退出专注模式" : "专注模式"}
                onClick={() => setFocus(!focus)}
              >
                {focus ? <Shrink /> : <Expand />}
              </button>
              {!focus && (
                <button
                  className="icon"
                  title="切换概览"
                  onClick={() => {
                    setRight(!right);
                    if (innerWidth < 1030) setLeft(false);
                  }}
                >
                  <PanelRight />
                </button>
              )}
            </div>
            <div className="toolbar">
              <div className="crumbs" title={shown}>
                {shown.split("/").map((p, i, parts) => (
                  <React.Fragment key={i}>
                    {i !== 0 && <ChevronRight size={12} />}
                    {i === parts.length - 1 && <FileIcon name={shown} />}
                    <span>{p}</span>
                  </React.Fragment>
                ))}
              </div>
              <div className="grow" />
              <div className="switch">
                {[
                  ["input", "原始"],
                  ["source", converted ? "结果" : "恢复"],
                  ["split", "对照"],
                ].map(([id, title]) => (
                  <button
                    key={id}
                    className={mode === id ? "active" : ""}
                    onClick={() => view(id)}
                  >
                    {title}
                  </button>
                ))}
              </div>
              <span className="divider" />
              {converted && (
                <button
                  className="icon"
                  title="下载转换文件"
                  onClick={downloadSource}
                >
                  <Download />
                </button>
              )}
              <button
                className="icon"
                title="复制代码"
                onClick={() =>
                  navigator.clipboard
                    .writeText((originalOnly ? original : record).text)
                    .then(() => notify("已复制代码"))
                    .catch(showError)
                }
              >
                <Copy />
              </button>
              <button
                className="icon"
                disabled={!dirty}
                title="保存 (Ctrl+S)"
                onClick={() => guard(() => save(true))}
              >
                <Save />
              </button>
            </div>
            <div className="editors">
              {mode !== "source" && original && (
                <section className="edit">
                  <div className="notice">
                    {originalName} · {original.binary ? "十六进制" : "只读"}
                    {original.truncated ? " · 部分预览" : ""}
                  </div>
                  <Editor
                    record={original}
                    file={originalName}
                    active={false}
                    wrap={true}
                  />
                </section>
              )}
              {!originalOnly && record && (
                <section className="edit">
                  {(mode === "split" || record.readonly) && (
                    <div className="notice">
                      {file}
                      {record.readonly ? " · 只读" : ""}
                      {record.truncated ? " · 部分预览" : ""}
                    </div>
                  )}
                  <Editor
                    key={meta.id + ":" + file}
                    {...{ file, record, wrap, onChange }}
                    active
                    onPosition={setPosition}
                    onReady={(view) => {
                      editor.current = view;
                      scrollToSymbol(view);
                    }}
                  />
                </section>
              )}
            </div>
            {!focus && (
              <Console
                meta={visibleMeta}
                {...{ events, index }}
                active={log}
                change={setLog}
                showGraph={() => setModal("graph")}
              />
            )}
          </div>
          {activeRight && (
            <Summary
              meta={visibleMeta}
              {...{ checking, verify, ask }}
              viewLog={() => setLog(1)}
              downloadSource={downloadSource}
              showGraph={() => setModal("graph")}
              showLaunch={() => menu("launch")}
              showDetails={() => setModal("report")}
            />
          )}
        </main>
      )}
      {!meta && (
        <div className="grow blank">
          <button className="btn primary" onClick={choose}>
            <FileUp />
            选择要恢复的文件
          </button>
        </div>
      )}
      <footer>
        <button onClick={() => menu("engines")}>
          <Cpu size={14} />
          引擎 {ready}/{engines.length} 就绪
        </button>
        {meta && (
          <>
            <span className="divider" />
            <span className="footer-name">
              {meta.id === "sample" ? "示例工程 · " : ""}
              {converted ? basename(meta.primary) : meta.name}
            </span>
          </>
        )}
        <div className="grow" />
        {!originalOnly && (
          <span>
            行 {position[0]}，列 {position[1]}
          </span>
        )}
        <button
          className={wrap ? "ok" : ""}
          title="自动换行"
          onClick={changeWrap}
        >
          <WrapText size={14} />
        </button>
        <span>
          {(originalOnly ? original : record)?.binary ? "HEX" : "UTF-8"}
        </span>
        <span>
          <Braces size={13} />
          {language(shown)}
        </span>
      </footer>
      {modal === "folder" && (
        <FolderImport
          input={folderInput}
          config={folderSettings}
          api={api}
          close={() => {
            setFolderInput(null);
            setModal("");
          }}
          done={async (data) => {
            await load(data);
            setFolderInput(null);
            setModal("graph");
            if (data.rebuild) notify(data.events.at(-1).message);
          }}
        />
      )}
      {modal === "graph" && joint && (
        <ModuleGraph
          meta={meta}
          activePath={originalName}
          rebuild={() => startFolder(null, true)}
          open={open}
          follow={follow}
          close={() => setModal("")}
        />
      )}
      {modal === "convert" && languages && (
        <Convert
          project={originalOnly ? null : meta}
          file={shown}
          record={originalOnly ? original : record}
          settings={languages}
          api={api}
          done={load}
          close={() => setModal("")}
          wrap={wrap}
        />
      )}
      {modal === "symbols" && (
        <Dialog wide title="函数与调用关系" close={() => setModal("")}>
          <Symbols index={symbols} jump={jump} />
        </Dialog>
      )}
      {modal === "history" && (
        <Dialog title="恢复与转换记录" close={() => setModal("")}>
          <div className="list">
            {records.map((r) => (
              <button key={r.id} onClick={() => revive(r.id)}>
                <FileIcon name={r.name} />
                <div>
                  <b>
                    {r.name}
                    {r.operation === "convert" ? " → " + r.format : ""}
                    {r.operation === "folder"
                      ? " · " + r.modules + " 个模块"
                      : ""}
                    {r.id === "sample" ? " · 示例" : ""}
                  </b>
                  <p>
                    {r.created.replace("T", " ")}　{r.engine} · {r.count} 个文件
                  </p>
                </div>
                <div className="grow" />
                <span className={r.level === "source" ? "ok" : "warn"}>
                  {resultLabel(r)}
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          {!records.some((r) => r.id === "sample") && (
            <button className="btn" onClick={() => revive("sample")}>
              打开示例工程
            </button>
          )}
        </Dialog>
      )}
      {modal === "engines" && (
        <Dialog title="引擎管理" close={() => setModal("")}>
          <div className="row">
            <b>
              {ready} / {engines.length} 个本地组件就绪
            </b>
            <div className="grow" />
            <button className="btn" onClick={() => menu("engines")}>
              <RefreshCw />
              重新检测
            </button>
          </div>
          <div className="list">
            {engines.map((e) => (
              <div key={e.name}>
                <Cpu size={17} />
                <div>
                  <b>{e.name}</b>
                  <p>{e.info}</p>
                </div>
                <div className="grow" />
                <span className={e.ready ? "ok" : "warn"}>
                  {e.ready ? "就绪" : "待安装"}
                </span>
              </div>
            ))}
          </div>
        </Dialog>
      )}
      {modal === "settings" && (
        <Dialog title="编辑器设置" close={() => setModal("")}>
          <div className="row">
            代码字号
            <div className="grow" />
            <input
              type="range"
              min="11"
              max="22"
              value={font}
              onChange={(e) => {
                setFont(+e.target.value);
                localStorage.setItem("fontSize", e.target.value);
              }}
            />
            {font} px
          </div>
          <label>
            <input type="checkbox" checked={wrap} onChange={changeWrap} />
            自动换行
          </label>
          <p className="quiet">
            Ctrl + O 导入文件　 Ctrl + S 保存更改　 Ctrl + F 搜索代码
          </p>
        </Dialog>
      )}
      {modal === "launch" && meta?.launch && (
        <LaunchGuide
          launch={meta.launch}
          check={report}
          rebuild={
            joint ||
            (!converted &&
              /\.(?:exe|dll|jar|class|pyc?|[cm]?[jt]sx?|so|dylib|pyd|node|elf|macho|bin|apk|dex|wasm)$/i.test(
                meta.name,
              ))
              ? () => startFolder(null, true)
              : null
          }
          download={download}
          close={() => setModal("")}
        />
      )}
      {modal === "report" && (
        <Dialog
          title={converted ? "转换报告" : "恢复报告"}
          close={() => setModal("")}
        >
          <dl className="report">
            {Object.entries({
              输入: meta.name,
              时间: meta.created.replace("T", " "),
              引擎: meta.engine,
              结果: resultLabel(meta),
              ...meta.details,
              已编辑: meta.edited.length + " 个文件",
              "SHA-256": meta.sha256,
            }).map(([key, value]) => (
              <React.Fragment key={key}>
                <dt>{key}</dt>
                <dd>{String(value)}</dd>
              </React.Fragment>
            ))}
          </dl>
          {report && (
            <p>
              {report.label} ·{" "}
              {report.passed === null
                ? "已跳过"
                : report.passed
                  ? "通过"
                  : "未通过"}{" "}
              · {report.count} 个文件
            </p>
          )}
          {[...meta.warnings, ...(report?.messages || [])].map((v, i) => (
            <p key={i} className="warn">
              {v}
            </p>
          ))}
        </Dialog>
      )}
      {modal.startsWith("ai-") && (
        <Dialog wide title="AI 助手" close={() => setModal("")}>
          <Assistant
            {...{ file, record, api }}
            graph={meta.folderGraph}
            modulePath={originalName}
            task={modal.slice(3)}
            close={() => setModal("")}
            apply={(text) => {
              const view = editor.current;
              if (view)
                view.dispatch({
                  changes: { from: 0, to: view.state.doc.length, insert: text },
                });
            }}
          />
        </Dialog>
      )}
      {alert && (
        <Dialog title="操作未完成" close={() => setAlert("")}>
          <p className="error">{alert}</p>
        </Dialog>
      )}
      {busy && (
        <div className="backdrop loading">
          <div>
            <LoaderCircle className="spin" />
            {busy}
          </div>
        </div>
      )}
      {drag && (
        <div className="drop-screen">
          <FileUp size={38} />
          释放以导入文件
        </div>
      )}
      {toast && (
        <div className="toast">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
