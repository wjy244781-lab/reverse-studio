"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = _default));
var _t = require("@babel/types"),
  _util = require("./util.js");
const {
  BOOLEAN_NUMBER_BINARY_OPERATORS,
  createTypeAnnotationBasedOnTypeof,
  numberTypeAnnotation,
  voidTypeAnnotation,
} = _t;
function _default(e) {
  if (!this.isReferenced()) return;
  const n = this.scope.getBinding(e.name);
  if (n)
    return n.identifier.typeAnnotation
      ? n.identifier.typeAnnotation
      : getTypeAnnotationBindingConstantViolations(n, this, e.name);
  if (e.name === "undefined") return voidTypeAnnotation();
  if (e.name === "NaN" || e.name === "Infinity") return numberTypeAnnotation();
  e.name;
}
function getTypeAnnotationBindingConstantViolations(e, n, o) {
  const t = [],
    r = [];
  let i = getConstantViolationsBefore(e, n, r);
  const f = getConditionalAnnotation(e, n, o);
  if (f) {
    const s = getConstantViolationsBefore(e, f.ifStatement);
    ((i = i.filter((a) => !s.includes(a))), t.push(f.typeAnnotation));
  }
  if (i.length) {
    i.push(...r);
    for (const s of i) t.push(s.getTypeAnnotation());
  }
  if (t.length) return (0, _util.createUnionType)(t);
}
function getConstantViolationsBefore(e, n, o) {
  const t = e.constantViolations.slice();
  return (
    t.unshift(e.path),
    t.filter((r) => {
      r = r.resolve();
      const i = r._guessExecutionStatusRelativeTo(n);
      return (o && i === "unknown" && o.push(r), i === "before");
    })
  );
}
function inferAnnotationFromBinaryExpression(e, n) {
  const o = n.node.operator,
    t = n.get("right").resolve(),
    r = n.get("left").resolve();
  let i;
  if (
    (r.isIdentifier({
      name: e,
    })
      ? (i = t)
      : t.isIdentifier({
          name: e,
        }) && (i = r),
    i)
  )
    return o === "==="
      ? i.getTypeAnnotation()
      : BOOLEAN_NUMBER_BINARY_OPERATORS.includes(o)
        ? numberTypeAnnotation()
        : void 0;
  if (o !== "===" && o !== "==") return;
  let f, s;
  if (
    (r.isUnaryExpression({
      operator: "typeof",
    })
      ? ((f = r), (s = t))
      : t.isUnaryExpression({
          operator: "typeof",
        }) && ((f = t), (s = r)),
    !f ||
      !f.get("argument").isIdentifier({
        name: e,
      }) ||
      ((s = s.resolve()), !s.isLiteral()))
  )
    return;
  const a = s.node.value;
  if (typeof a == "string") return createTypeAnnotationBasedOnTypeof(a);
}
function getParentConditionalPath(e, n, o) {
  let t;
  for (; (t = n.parentPath);) {
    if (t.isIfStatement() || t.isConditionalExpression())
      return n.key === "test" ? void 0 : t;
    if (t.isFunction() && (o == null || t.parentPath.scope.getBinding(o) !== e)) return;
    n = t;
  }
}
function getConditionalAnnotation(e, n, o) {
  const t = getParentConditionalPath(e, n, o);
  if (!t) return;
  const i = [t.get("test")],
    f = [];
  for (let s = 0; s < i.length; s++) {
    const a = i[s];
    if (a.isLogicalExpression())
      a.node.operator === "&&" && (i.push(a.get("left")), i.push(a.get("right")));
    else if (a.isBinaryExpression()) {
      const u = inferAnnotationFromBinaryExpression(o, a);
      u && f.push(u);
    }
  }
  return f.length
    ? {
        typeAnnotation: (0, _util.createUnionType)(f),
        ifStatement: t,
      }
    : getConditionalAnnotation(e, t, o);
}
