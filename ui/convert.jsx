import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowRightLeft,
  FileUp,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  TriangleAlert,
  X,
  ClipboardPenLine,
  CodeXml,
} from "lucide-react";
import { Editor } from "./editor.jsx";
import { basename, extension, FileIcon } from "./panels.jsx";

const sample = {
  name: "triangular.py",
  text: "def triangular(n: int) -> int:\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total\n\nprint(triangular(10))\n",
};

export function Convert({
  file,
  record,
  settings,
  api,
  done,
  close,
  wrap,
  project,
}) {
  const { languages, aliases, offline, limit } = settings;
  const languageOf = (name) => aliases[extension(name)] || extension(name);
  const current =
    record && !record.readonly && languages[languageOf(file)]
      ? { name: basename(file), text: record.text }
      : null;
  const initial = current || sample;
  const [source, setSource] = useState(languageOf(initial.name));
  const [target, setTarget] = useState(source === "js" ? "ts" : "js");
  const [ai, setAI] = useState(!offline.includes(source));
  const [batch, setBatch] = useState(false);
  const [bundle, setBundle] = useState(false);
  const [name, setName] = useState(initial.name);
  const [text, setText] = useState(initial.text);
  const [models, setModels] = useState([]);
  const [model, setModel] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const [revision, setRevision] = useState(0);
  const picker = useRef(null);
  const editor = useRef(null);
  const modeList = ai ? Object.keys(languages) : offline;
  const count =
    project?.files.filter((path) => languageOf(path) === source).length || 0;
  const canBatch =
    !ai &&
    count > 1 &&
    current &&
    source === languageOf(file) &&
    name === current.name &&
    text === current.text;
  const bytes = new TextEncoder().encode(text).length;
  const problem =
    bytes > limit
      ? "单文件最大为 256 KiB"
      : ai && text.length > 32000
        ? "模型单次最多转换 32,000 个字符"
        : "";
  const sourceName =
    languageOf(name) === source
      ? name
      : name.replace(/\.[^.]+$/, "") + "." + source;
  useEffect(() => {
    if (!ai) return;
    let valid = true;
    api("/api/models")
      .then((items) => {
        if (!valid) return;
        setModels(items);
        const favorite = localStorage.getItem("model");
        setModel(items.includes(favorite) ? favorite : items[0] || "");
        if (!items.length) setError("本机 Ollama 暂无可用模型。");
      })
      .catch((e) => {
        if (valid) setError(e.message);
      });
    return () => {
      valid = false;
    };
  }, [ai]);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape" && !working) close();
      if ((e.metaKey || e.ctrlKey) && e.key === "s") e.preventDefault();
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [working, close]);
  function chooseSource(value) {
    setBatch(false);
    setBundle(false);
    setSource(value);
    if (target === value) setTarget(value === "js" ? "py" : "js");
    if (!offline.includes(value)) setAI(true);
    if (!ai) setError("");
  }
  function replace(data) {
    chooseSource(languageOf(data.name));
    setName(data.name);
    setText(data.text);
    setRevision((old) => old + 1);
  }
  async function openFile(item) {
    if (!item || working) return;
    try {
      if (item.size > limit) throw new Error("单个文件最多 256 KiB。");
      if (!languages[languageOf(item.name)])
        throw new Error("无法识别扩展名。可以手动选择源语言后粘贴代码。");
      const data = new TextDecoder("utf-8", { fatal: true }).decode(
        await item.arrayBuffer(),
      );
      if (data.includes("\0")) throw new Error("请选择 UTF-8 源代码文件。");
      replace({ name: item.name, text: data });
    } catch (e) {
      setError(e.message);
    }
  }
  async function convert() {
    setWorking(true);
    setError("");
    try {
      if (ai) localStorage.setItem("model", model);
      const result = await api(
        "/api/convert",
        JSON.stringify({
          source,
          target,
          code: text,
          name: sourceName,
          model: ai ? model : "",
          ...(batch && canBatch
            ? {
                project: project.id,
                path: file,
                bundle: source === "cs" && bundle,
              }
            : {}),
        }),
      );
      await done(result);
    } catch (e) {
      setWorking(false);
      setError(e.message);
    }
  }
  return (
    <div
      className="backdrop"
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openFile(e.dataTransfer.files[0]);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <section
        className="dialog converter"
        role="dialog"
        aria-modal="true"
        aria-label="语言转换"
      >
        <div className="side-head">
          <ArrowRightLeft size={18} color="var(--purple)" />
          <strong>语言转换</strong>
          <div className="grow" />
          <div className="switch">
            <button
              disabled={working}
              onClick={() => {
                setAI(false);
                setError("");
                const next = offline.includes(source) ? source : "py";
                setSource(next);
                if (!offline.includes(target) || target === next)
                  setTarget(next === "js" ? "py" : "js");
              }}
              className={ai ? "" : "active"}
            >
              <CodeXml size={14} />
              离线转换
            </button>
            <button
              disabled={working}
              onClick={() => {
                if (!ai) {
                  setError("");
                  setAI(true);
                }
              }}
              className={ai ? "active" : ""}
            >
              <Sparkles size={14} />
              本地模型
            </button>
          </div>
          <button
            className="icon"
            title="关闭"
            disabled={working}
            onClick={close}
          >
            <X />
          </button>
        </div>
        <div className="dialog-body">
          <div className="language-pair">
            <label>
              源语言
              <select
                disabled={working}
                value={source}
                onChange={(e) => chooseSource(e.target.value)}
              >
                {modeList.map((lang) => (
                  <option value={lang} key={lang}>
                    {languages[lang]}
                  </option>
                ))}
              </select>
            </label>
            <ArrowRight size={18} />
            <label>
              目标语言
              <select
                disabled={working}
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  if (!ai) setError("");
                }}
              >
                {modeList
                  .filter((lang) => lang !== source)
                  .map((lang) => (
                    <option value={lang} key={lang}>
                      {languages[lang]}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          {ai && (
            <label className="model-field">
              Ollama
              <select
                disabled={working || !models.length}
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                {!models.length && <option>本机 127.0.0.1:11434</option>}
                {models.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          )}
          <div className="snippet">
            <div className="row codebar">
              <FileIcon name={sourceName} />
              <span title={sourceName}>{sourceName}</span>
              <div className="grow" />
              <input
                type="file"
                hidden
                ref={picker}
                onChange={(e) => {
                  openFile(e.target.files[0]);
                  e.target.value = "";
                }}
              />
              <button disabled={working} onClick={() => picker.current.click()}>
                <FileUp size={14} />
                打开源码
              </button>
              <button
                disabled={working}
                onClick={() => {
                  replace({ name: "snippet." + source, text: "" });
                  requestAnimationFrame(() => editor.current?.focus());
                }}
              >
                <ClipboardPenLine size={14} />
                清空
              </button>
              <button
                className="icon"
                title="重置输入"
                disabled={working}
                onClick={() => replace(initial)}
              >
                <RotateCcw />
              </button>
            </div>
            <div className="convert-body" inert={working}>
              <Editor
                key={revision}
                file={sourceName}
                record={{ text }}
                wrap={wrap}
                active
                onChange={setText}
                onPosition={() => {}}
                onReady={(v) => (editor.current = v)}
              />
            </div>
          </div>
          {(error || problem) && (
            <div className="convert-warning" role="alert">
              <TriangleAlert size={16} />
              {problem || error}
            </div>
          )}
          <div className="convert-actions row">
            {canBatch && source === "cs" ? (
              <select
                aria-label="C# 转换范围"
                disabled={working}
                value={!batch ? "one" : bundle ? "bundle" : "all"}
                onChange={(e) => {
                  setBatch(e.target.value !== "one");
                  setBundle(e.target.value === "bundle");
                }}
              >
                <option value="one">仅当前文件</option>
                <option value="all">逐个转换 {count} 个 C# 文件</option>
                <option value="bundle">合并静态类为单文件</option>
              </select>
            ) : canBatch ? (
              <label>
                <input
                  type="checkbox"
                  disabled={working}
                  checked={batch}
                  onChange={(e) => setBatch(e.target.checked)}
                />
                同时转换工程内全部 {count} 个 {languages[source]} 文件
              </label>
            ) : (
              <span>转换结果将保存为独立工程</span>
            )}
            <div className="grow" />
            <button
              className="btn primary"
              disabled={working || !text.trim() || !!problem || (ai && !model)}
              onClick={convert}
            >
              {working ? <LoaderCircle className="spin" /> : <ArrowRightLeft />}
              {working ? "正在转换并检查…" : "开始转换"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
