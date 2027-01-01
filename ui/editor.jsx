import React, { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  highlightSpecialChars,
} from "@codemirror/view";
import {
  defaultKeymap,
  indentWithTab,
  history,
  historyKeymap,
} from "@codemirror/commands";
import {
  syntaxHighlighting,
  HighlightStyle,
  LanguageDescription,
  bracketMatching,
  foldGutter,
  foldKeymap,
} from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import {
  searchKeymap,
  search,
  highlightSelectionMatches,
} from "@codemirror/search";
import { tags as t } from "@lezer/highlight";

const theme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "#121419",
      color: "#d9dce8",
      fontSize: "var(--code-size)",
    },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": {
      fontFamily: "'Cascadia Code','JetBrains Mono', Consolas, monospace",
      lineHeight: "1.73",
      overflow: "auto",
    },
    ".cm-content": { padding: "12px 0 140px", caretColor: "#cab8ff" },
    ".cm-line": { padding: "0 18px 0 10px" },
    ".cm-gutters": {
      backgroundColor: "#121419",
      color: "#616776",
      border: 0,
      paddingLeft: "9px",
    },
    ".cm-lineNumbers .cm-gutterElement": {
      minWidth: "31px",
      paddingRight: "9px",
      fontSize: ".92em",
    },
    ".cm-foldGutter": { width: "16px", color: "#656b7c", fontSize: ".9em" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#1b1e26" },
    ".cm-activeLineGutter": { color: "#c4c8dc" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "#444061",
    },
    ".cm-selectionMatch": { backgroundColor: "#45415f" },
    ".cm-cursor": { borderLeftColor: "#ddd1ff" },
    ".cm-panels": { backgroundColor: "#242631", color: "#e3e2f0" },
    ".cm-textfield": {
      backgroundColor: "#161820",
      color: "inherit",
      border: "1px solid #393949",
    },
    ".cm-button": { background: "#3a384c", border: "none", color: "inherit" },
  },
  { dark: true },
);

const colors = HighlightStyle.define([
  {
    tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword],
    color: "#c69aff",
  },
  { tag: [t.name, t.variableName, t.propertyName], color: "#a0cdff" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.labelName],
    color: "#f3cf91",
  },
  {
    tag: [t.className, t.typeName, t.namespace, t.standard(t.typeName)],
    color: "#6ddaca",
  },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#f5ae86" },
  { tag: [t.string, t.regexp, t.special(t.string)], color: "#a5d89b" },
  { tag: t.comment, color: "#798298", fontStyle: "italic" },
  { tag: t.operator, color: "#c6b4ff" },
  { tag: [t.tagName, t.attributeName], color: "#f294aa" },
  { tag: [t.brace, t.bracket, t.paren], color: "#dfd9f2" },
  { tag: t.invalid, color: "#fe858d" },
]);

export function Editor({
  file,
  record,
  active,
  onChange,
  onPosition,
  onReady,
  wrap,
}) {
  const node = useRef(null);
  const props = useRef();
  props.current = { onChange, onPosition, onReady };
  useEffect(() => {
    let disposed = false;
    let view;
    const description =
      !record.binary && LanguageDescription.matchFilename(languages, file);
    async function mount() {
      const language = description
        ? await description.load().catch(() => null)
        : null;
      if (disposed) return;
      const editable = active && !record.readonly;
      const extensions = [
        theme,
        syntaxHighlighting(colors),
        lineNumbers(),
        drawSelection(),
        highlightSpecialChars(),
        history(),
        bracketMatching(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        foldGutter({ openText: "⌄", closedText: "›" }),
        search({ top: true }),
        highlightSelectionMatches(),
        EditorState.readOnly.of(!editable),
        EditorView.editable.of(editable),
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          ...foldKeymap,
          indentWithTab,
        ]),
        EditorView.updateListener.of((update) => {
          if (!active) return;
          if (update.docChanged)
            props.current.onChange(update.state.doc.toString());
          if (update.selectionSet || update.docChanged) {
            const pos = update.state.selection.main.head;
            const line = update.state.doc.lineAt(pos);
            props.current.onPosition([line.number, pos - line.from + 1]);
          }
        }),
      ];
      if (language) extensions.push(language);
      if (wrap || !active) extensions.push(EditorView.lineWrapping);
      view = new EditorView({
        doc: record.text,
        parent: node.current,
        extensions,
      });
      if (active) props.current.onReady(view);
    }
    mount();
    return () => {
      disposed = true;
      view?.destroy();
      if (active) props.current.onReady(null);
    };
  }, [file, record.binary, record.readonly, active, wrap]);
  return <div className="cm-wrap" ref={node} />;
}
