"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = parseAndBuildMetadata));
var _t = require("@babel/types"),
  _parser = require("@babel/parser"),
  _codeFrame = require("@babel/code-frame");
const {
    isCallExpression,
    isExpressionStatement,
    isFunction,
    isIdentifier,
    isJSXIdentifier,
    isNewExpression,
    isPlaceholder,
    isStatement,
    isStringLiteral,
    removePropertiesDeep,
    traverse,
  } = _t,
  PATTERN = /^[_$A-Z0-9]+$/;
function parseAndBuildMetadata(l, t, e) {
  const {
      placeholderWhitelist: n,
      placeholderPattern: r,
      preserveComments: a,
      syntacticPlaceholders: c,
    } = e,
    i = parseWithCodeFrame(t, e.parser, c);
  (removePropertiesDeep(i, {
    preserveComments: a,
  }),
    l.validate(i));
  const s = {
    syntactic: {
      placeholders: [],
      placeholderNames: new Set(),
    },
    legacy: {
      placeholders: [],
      placeholderNames: new Set(),
    },
    placeholderWhitelist: n,
    placeholderPattern: r,
    syntacticPlaceholders: c,
  };
  return (
    traverse(i, placeholderVisitorHandler, s),
    Object.assign(
      {
        ast: i,
      },
      s.syntactic.placeholders.length ? s.syntactic : s.legacy,
    )
  );
}
function placeholderVisitorHandler(l, t, e) {
  var n;
  let r,
    a = e.syntactic.placeholders.length > 0;
  if (isPlaceholder(l)) {
    if (e.syntacticPlaceholders === !1)
      throw new Error(
        "%%foo%%-style placeholders can't be used when '.syntacticPlaceholders' is false.",
      );
    ((r = l.name.name), (a = !0));
  } else {
    if (a || e.syntacticPlaceholders) return;
    if (isIdentifier(l) || isJSXIdentifier(l)) r = l.name;
    else if (isStringLiteral(l)) r = l.value;
    else return;
  }
  if (a && (e.placeholderPattern != null || e.placeholderWhitelist != null))
    throw new Error(
      "'.placeholderWhitelist' and '.placeholderPattern' aren't compatible with '.syntacticPlaceholders: true'",
    );
  if (
    !a &&
    (e.placeholderPattern === !1 || !(e.placeholderPattern || PATTERN).test(r)) &&
    !((n = e.placeholderWhitelist) != null && n.has(r))
  )
    return;
  t = t.slice();
  const { node: c, key: i } = t[t.length - 1];
  let s;
  isStringLiteral(l) ||
  isPlaceholder(l, {
    expectedNode: "StringLiteral",
  })
    ? (s = "string")
    : (isNewExpression(c) && i === "arguments") ||
        (isCallExpression(c) && i === "arguments") ||
        (isFunction(c) && i === "params")
      ? (s = "param")
      : isExpressionStatement(c) && !isPlaceholder(l)
        ? ((s = "statement"), (t = t.slice(0, -1)))
        : isStatement(l) && isPlaceholder(l)
          ? (s = "statement")
          : (s = "other");
  const { placeholders: u, placeholderNames: o } = a ? e.syntactic : e.legacy;
  (u.push({
    name: r,
    type: s,
    resolve: (h) => resolveAncestors(h, t),
    isDuplicate: o.has(r),
  }),
    o.add(r));
}
function resolveAncestors(l, t) {
  let e = l;
  for (let a = 0; a < t.length - 1; a++) {
    const { key: c, index: i } = t[a];
    i === void 0 ? (e = e[c]) : (e = e[c][i]);
  }
  const { key: n, index: r } = t[t.length - 1];
  return {
    parent: e,
    key: n,
    index: r,
  };
}
function parseWithCodeFrame(l, t, e) {
  const n = (t.plugins || []).slice();
  (e !== !1 && n.push("placeholders"),
    (t = Object.assign(
      {
        allowAwaitOutsideFunction: !0,
        allowReturnOutsideFunction: !0,
        allowNewTargetOutsideFunction: !0,
        allowSuperOutsideMethod: !0,
        allowYieldOutsideFunction: !0,
        sourceType: "module",
      },
      t,
      {
        plugins: n,
      },
    )));
  try {
    return (0, _parser.parse)(l, t);
  } catch (r) {
    const a = r.loc;
    throw (
      a &&
        ((r.message +=
          `
` +
          (0, _codeFrame.codeFrameColumns)(l, {
            start: a,
          })),
        (r.code = "BABEL_TEMPLATE_PARSE_ERROR")),
      r
    );
  }
}
