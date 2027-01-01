"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0,
});
var picocolors = require("picocolors"),
  jsTokens = require("js-tokens"),
  helperValidatorIdentifier = require("@babel/helper-validator-identifier");
function isColorSupported() {
  return typeof process == "object" &&
    (process.env.FORCE_COLOR === "0" || process.env.FORCE_COLOR === "false")
    ? !1
    : picocolors.isColorSupported;
}
const compose = (e, n) => (t) => e(n(t));
function buildDefs(e) {
  return {
    keyword: e.cyan,
    capitalized: e.yellow,
    jsxIdentifier: e.yellow,
    punctuator: e.yellow,
    number: e.magenta,
    string: e.green,
    regex: e.magenta,
    comment: e.gray,
    invalid: compose(compose(e.white, e.bgRed), e.bold),
    gutter: e.gray,
    marker: compose(e.red, e.bold),
    message: compose(e.red, e.bold),
    reset: e.reset,
  };
}
const defsOn = buildDefs(picocolors.createColors(!0)),
  defsOff = buildDefs(picocolors.createColors(!1));
function getDefs(e) {
  return e ? defsOn : defsOff;
}
const sometimesKeywords = new Set(["as", "async", "from", "get", "of", "set"]),
  NEWLINE$1 = /\r\n|[\n\r\u2028\u2029]/,
  BRACKET = /^[()[\]{}]$/;
let tokenize;
const JSX_TAG = /^[a-z][\w-]*$/i,
  getTokenType = function (e, n, t) {
    if (e.type === "name") {
      const r = e.value;
      if (
        helperValidatorIdentifier.isKeyword(r) ||
        helperValidatorIdentifier.isStrictReservedWord(r, !0) ||
        sometimesKeywords.has(r)
      )
        return "keyword";
      if (JSX_TAG.test(r) && (t[n - 1] === "<" || t.slice(n - 2, n) === "</"))
        return "jsxIdentifier";
      const i = String.fromCodePoint(r.codePointAt(0));
      if (i !== i.toLowerCase()) return "capitalized";
    }
    return e.type === "punctuator" && BRACKET.test(e.value)
      ? "bracket"
      : e.type === "invalid" && (e.value === "@" || e.value === "#")
        ? "punctuator"
        : e.type;
  };
tokenize = function* (e) {
  let n;
  for (; (n = jsTokens.default.exec(e));) {
    const t = jsTokens.matchToToken(n);
    yield {
      type: getTokenType(t, n.index, e),
      value: t.value,
    };
  }
};
function highlight(e) {
  if (e === "") return "";
  const n = getDefs(!0);
  let t = "";
  for (const { type: r, value: i } of tokenize(e))
    r in n
      ? (t += i.split(NEWLINE$1).map((s) => n[r](s)).join(`
`))
      : (t += i);
  return t;
}
let deprecationWarningShown = !1;
const NEWLINE = /\r\n|[\n\r\u2028\u2029]/;
function getMarkerLines(e, n, t, r) {
  const i = Object.assign(
      {
        column: 0,
        line: -1,
      },
      e.start,
    ),
    s = Object.assign({}, i, e.end),
    { linesAbove: h = 2, linesBelow: y = 3 } = t || {},
    a = i.line - r,
    o = i.column,
    p = s.line - r,
    m = s.column;
  let C = Math.max(a - (h + 1), 0),
    d = Math.min(n.length, p + y);
  (a === -1 && (C = 0), p === -1 && (d = n.length));
  const u = p - a,
    l = {};
  if (u)
    for (let c = 0; c <= u; c++) {
      const f = c + a;
      if (!o) l[f] = !0;
      else if (c === 0) {
        const g = n[f - 1].length;
        l[f] = [o, g - o + 1];
      } else if (c === u) l[f] = [0, m];
      else {
        const g = n[f - c].length;
        l[f] = [0, g];
      }
    }
  else o === m ? (o ? (l[a] = [o, 0]) : (l[a] = !0)) : (l[a] = [o, m - o]);
  return {
    start: C,
    end: d,
    markerLines: l,
  };
}
function codeFrameColumns(e, n, t = {}) {
  const r = t.forceColor || (isColorSupported() && t.highlightCode),
    i = (t.startLine || 1) - 1,
    s = getDefs(r),
    h = e.split(NEWLINE),
    { start: y, end: a, markerLines: o } = getMarkerLines(n, h, t, i),
    p = n.start && typeof n.start.column == "number",
    m = String(a + i).length;
  let d = (r ? highlight(e) : e)
    .split(NEWLINE, a)
    .slice(y, a)
    .map((u, l) => {
      const c = y + 1 + l,
        g = ` ${` ${c + i}`.slice(-m)} |`,
        b = o[c],
        L = !o[c + 1];
      if (b) {
        let v = "";
        if (Array.isArray(b)) {
          const w = u.slice(0, Math.max(b[0] - 1, 0)).replace(/[^\t]/g, " "),
            k = b[1] || 1;
          ((v = [
            `
 `,
            s.gutter(g.replace(/\d/g, " ")),
            " ",
            w,
            s.marker("^").repeat(k),
          ].join("")),
            L && t.message && (v += " " + s.message(t.message)));
        }
        return [s.marker(">"), s.gutter(g), u.length > 0 ? ` ${u}` : "", v].join("");
      } else return ` ${s.gutter(g)}${u.length > 0 ? ` ${u}` : ""}`;
    }).join(`
`);
  return (
    t.message &&
      !p &&
      (d = `${" ".repeat(m + 1)}${t.message}
${d}`),
    r ? s.reset(d) : d
  );
}
function index(e, n, t, r = {}) {
  if (!deprecationWarningShown) {
    deprecationWarningShown = !0;
    const s =
      "Passing lineNumber and colNumber is deprecated to @babel/code-frame. Please use `codeFrameColumns`.";
    if (process.emitWarning) process.emitWarning(s, "DeprecationWarning");
    else {
      const h = new Error(s);
      ((h.name = "DeprecationWarning"), console.warn(new Error(s)));
    }
  }
  return (
    (t = Math.max(t, 0)),
    codeFrameColumns(
      e,
      {
        start: {
          column: t,
          line: n,
        },
      },
      r,
    )
  );
}
((exports.codeFrameColumns = codeFrameColumns),
  (exports.default = index),
  (exports.highlight = highlight));
