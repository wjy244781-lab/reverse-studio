"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = populatePlaceholders));
var _t = require("@babel/types");
const {
  blockStatement,
  cloneNode,
  emptyStatement,
  expressionStatement,
  identifier,
  isStatement,
  isStringLiteral,
  stringLiteral,
  validate,
} = _t;
function populatePlaceholders(s, y) {
  const i = cloneNode(s.ast);
  return (
    y &&
      (s.placeholders.forEach((o) => {
        if (!hasOwnProperty.call(y, o.name)) {
          const t = o.name;
          throw new Error(`Error: No substitution given for "${t}". If this is not meant to be a
            placeholder you may want to consider passing one of the following options to @babel/template:
            - { placeholderPattern: false, placeholderWhitelist: new Set(['${t}'])}
            - { placeholderPattern: /^${t}$/ }`);
        }
      }),
      Object.keys(y).forEach((o) => {
        if (!s.placeholderNames.has(o)) throw new Error(`Unknown substitution "${o}" given`);
      })),
    s.placeholders
      .slice()
      .reverse()
      .forEach((o) => {
        try {
          var t;
          applyReplacement(o, i, (t = y && y[o.name]) != null ? t : null);
        } catch (f) {
          throw ((f.message = `@babel/template placeholder "${o.name}": ${f.message}`), f);
        }
      }),
    i
  );
}
function applyReplacement(s, y, i) {
  s.isDuplicate &&
    (Array.isArray(i)
      ? (i = i.map((r) => cloneNode(r)))
      : typeof i == "object" && (i = cloneNode(i)));
  const { parent: o, key: t, index: f } = s.resolve(y);
  if (s.type === "string") {
    if ((typeof i == "string" && (i = stringLiteral(i)), !i || !isStringLiteral(i)))
      throw new Error("Expected string substitution");
  } else if (s.type === "statement")
    f === void 0
      ? i
        ? Array.isArray(i)
          ? (i = blockStatement(i))
          : typeof i == "string"
            ? (i = expressionStatement(identifier(i)))
            : isStatement(i) || (i = expressionStatement(i))
        : (i = emptyStatement())
      : i &&
        !Array.isArray(i) &&
        (typeof i == "string" && (i = identifier(i)),
        isStatement(i) || (i = expressionStatement(i)));
  else if (s.type === "param") {
    if ((typeof i == "string" && (i = identifier(i)), f === void 0))
      throw new Error("Assertion failure.");
  } else if ((typeof i == "string" && (i = identifier(i)), Array.isArray(i)))
    throw new Error("Cannot replace single expression with an array.");
  function a(r, d, u) {
    const n = r[d];
    ((r[d] = u),
      (n.type === "Identifier" || n.type === "Placeholder") &&
        (n.typeAnnotation && (u.typeAnnotation = n.typeAnnotation),
        n.optional && (u.optional = n.optional),
        n.decorators && (u.decorators = n.decorators)));
  }
  if (f === void 0) (validate(o, t, i), a(o, t, i));
  else {
    const r = o[t].slice();
    (s.type === "statement" || s.type === "param"
      ? i == null
        ? r.splice(f, 1)
        : Array.isArray(i)
          ? r.splice(f, 1, ...i)
          : a(r, f, i)
      : a(r, f, i),
      validate(o, t, r),
      (o[t] = r));
  }
}
