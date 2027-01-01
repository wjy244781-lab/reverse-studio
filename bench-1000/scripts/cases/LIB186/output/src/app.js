"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.TokenContext = void 0),
  (exports.canBeParenthesized = canBeParenthesized),
  (exports.hasPostfixPart = hasPostfixPart),
  (exports.isLastChild = isLastChild),
  (exports.parentNeedsParens = parentNeedsParens));
var parens = require("./parentheses.js"),
  _t = require("@babel/types"),
  _nodes = require("../nodes.js");
const { VISITOR_KEYS, isExpression, isFlowType, isTSType } = _t,
  TokenContext = (exports.TokenContext = {
    normal: 0,
    expressionStatement: 1,
    arrowBody: 2,
    exportDefault: 4,
    arrowFlowReturnType: 8,
    forInitHead: 16,
    forInHead: 32,
    forOfHead: 64,
    forInOrInitHeadAccumulate: 128,
    forInOrInitHeadAccumulatePassThroughMask: 128,
    usingForOfBinding: 256,
    classHeritage: 512,
  });
for (const e of Object.keys(parens)) {
  const r = parens[e];
  _nodes.generatorInfosMap.has(e) && (_nodes.generatorInfosMap.get(e)[2] = r);
}
function hasPostfixPart(e, r) {
  return r != null && parens.hasPostfixPart(e, r, _nodes.generatorInfosMap.get(r.type)[1]);
}
function newCalleeNeedsParens(e) {
  let r = e;
  for (;;)
    switch (r.type) {
      case "CallExpression":
      case "ImportExpression":
      case "OptionalCallExpression":
      case "OptionalMemberExpression":
        return !0;
      case "MemberExpression":
        if (((r = r.object), isWrappedOptionalChain(r))) return !1;
        break;
      case "TaggedTemplateExpression":
        if (((r = r.tag), isWrappedOptionalChain(r))) return !1;
        break;
      case "TSInstantiationExpression":
      case "TSNonNullExpression":
        r = r.expression;
        break;
      default:
        return !1;
    }
}
function isWrappedOptionalChain(e) {
  let r = e;
  for (;;)
    switch (r.type) {
      case "OptionalCallExpression":
      case "OptionalMemberExpression":
        return !0;
      case "TSInstantiationExpression":
        if (r !== e) return !1;
        r = r.expression;
        break;
      case "TSNonNullExpression":
        r = r.expression;
        break;
      default:
        return !1;
    }
}
function printsParens(e, r) {
  var a;
  const t = _nodes.generatorInfosMap.get(r.type)[1],
    s = (a = _nodes.generatorInfosMap.get(e.type)) == null ? void 0 : a[2];
  return parentNeedsParens(e, r, t) || (s != null && !!s(e, r, t));
}
function isAmbiguousAfterTypeArguments(e) {
  switch (e) {
    case "<":
    case "<=":
    case "<<":
    case ">":
    case ">>":
    case ">>>":
    case "+":
    case "-":
    case "%":
      return !0;
  }
  return !1;
}
function endsBeforeOperatorAmbiguously(e, r) {
  if (!isAmbiguousAfterTypeArguments(r)) return !1;
  let a = null,
    t = e;
  for (;;) {
    let s,
      n = !1;
    switch (t.type) {
      case "JSXElement":
      case "JSXFragment":
        n = r === "<";
        break;
      case "TSAsExpression":
      case "TSSatisfiesExpression":
        n = r.charCodeAt(0) === 60;
        break;
      case "TSInstantiationExpression":
        n = !0;
        break;
      case "BinaryExpression":
      case "LogicalExpression":
        s = t.right;
        break;
      case "UnaryExpression":
      case "AwaitExpression":
        s = t.argument;
        break;
      case "TSTypeAssertion":
        s = t.expression;
        break;
      default:
        return !1;
    }
    if (a !== null && printsParens(t, a)) return !1;
    if (s === void 0) return n;
    ((a = t), (t = s));
  }
}
function parentNeedsParens(e, r, a) {
  switch (a) {
    case 10:
      if (r.left === e) return endsBeforeOperatorAmbiguously(e, r.operator);
      break;
    case 112:
      if (r.callee === e) return newCalleeNeedsParens(e);
      break;
    case 222:
      if (r.tag === e) return isWrappedOptionalChain(e);
      break;
    case 17:
      if (r.callee === e) return isWrappedOptionalChain(e);
      break;
    case 108:
      if (r.object === e) return isWrappedOptionalChain(e);
      break;
    case 42:
      return (
        !isDecoratorMemberExpression(e) &&
        !(e.type === "CallExpression" && isDecoratorMemberExpression(e.callee)) &&
        e.type !== "ParenthesizedExpression"
      );
  }
  return !1;
}
function canBeParenthesized(e) {
  return isExpression(e) || isTSType(e) || isFlowType(e);
}
function isDecoratorMemberExpression(e) {
  switch (e.type) {
    case "Identifier":
      return !0;
    case "MemberExpression":
      return (
        !e.computed &&
        e.property.type === "Identifier" &&
        isDecoratorMemberExpression(e.object)
      );
    default:
      return !1;
  }
}
function isLastChild(e, r) {
  const a = VISITOR_KEYS[e.type];
  for (let t = a.length - 1; t >= 0; t--) {
    const s = e[a[t]];
    if (s === r) return !0;
    if (Array.isArray(s)) {
      let n = s.length - 1;
      for (; n >= 0 && s[n] === null;) n--;
      return n >= 0 && s[n] === r;
    } else if (s) return !1;
  }
  return !1;
}
