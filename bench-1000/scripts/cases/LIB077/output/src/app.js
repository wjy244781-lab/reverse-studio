"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports._replaceWith = _replaceWith),
  (exports.replaceExpressionWithStatements = replaceExpressionWithStatements),
  (exports.replaceInline = replaceInline),
  (exports.replaceWith = replaceWith),
  (exports.replaceWithMultiple = replaceWithMultiple),
  (exports.replaceWithSourceString = replaceWithSourceString));
var _codeFrame = require("@babel/code-frame"),
  _index = require("../index.js"),
  _index2 = require("./index.js"),
  _cache = require("../cache.js"),
  _modification = require("./modification.js"),
  _parser = require("@babel/parser"),
  _t = require("@babel/types"),
  _context = require("./context.js");
const {
  FUNCTION_TYPES,
  arrowFunctionExpression,
  assignmentExpression,
  awaitExpression,
  blockStatement,
  buildUndefinedNode,
  callExpression,
  cloneNode,
  conditionalExpression,
  expressionStatement,
  getBindingIdentifiers,
  identifier,
  inheritLeadingComments,
  inheritTrailingComments,
  inheritsComments,
  isBlockStatement,
  isEmptyStatement,
  isExpression,
  isExpressionStatement,
  isIfStatement,
  isProgram,
  isStatement,
  isVariableDeclaration,
  removeComments,
  returnStatement,
  sequenceExpression,
  validate,
  yieldExpression,
} = _t;
function replaceWithMultiple(t) {
  var e;
  _context.resync.call(this);
  const s = _modification._verifyNodeList.call(this, t);
  (inheritLeadingComments(s[0], this.node),
    inheritTrailingComments(s[s.length - 1], this.node),
    (e = (0, _cache.getCachedPaths)(this)) == null || e.delete(this.node),
    (this.node = this.container[this.key] = null));
  const r = this.insertAfter(t);
  return (this.node ? this.requeue() : this.remove(), r);
}
function replaceWithSourceString(t) {
  _context.resync.call(this);
  let e;
  try {
    ((t = `(${t})`), (e = (0, _parser.parse)(t)));
  } catch (r) {
    const i = r.loc;
    throw (
      i &&
        ((r.message +=
          ` - make sure this is an expression.
` +
          (0, _codeFrame.codeFrameColumns)(t, {
            start: {
              line: i.line,
              column: i.column + 1,
            },
          })),
        (r.code = "BABEL_REPLACE_SOURCE_ERROR")),
      r
    );
  }
  const s = e.program.body[0].expression;
  return (_index.default.removeProperties(s), this.replaceWith(s));
}
function replaceWith(t) {
  if ((_context.resync.call(this), this.removed))
    throw new Error("You can't replace this node, we've already removed it");
  let e = t instanceof _index2.default ? t.node : t;
  if (!e)
    throw new Error(
      "You passed `path.replaceWith()` a falsy node, use `path.remove()` instead",
    );
  if (this.node === e) return [this];
  if (this.isProgram() && !isProgram(e))
    throw new Error("You can only replace a Program root node with another Program node");
  if (Array.isArray(e))
    throw new Error(
      "Don't use `path.replaceWith()` with an array of nodes, use `path.replaceWithMultiple()`",
    );
  if (typeof e == "string")
    throw new Error(
      "Don't use `path.replaceWith()` with a source string, use `path.replaceWithSourceString()`",
    );
  let s = "";
  if (
    (this.isNodeType("Statement") &&
      isExpression(e) &&
      !this.canHaveVariableDeclarationOrExpression() &&
      !this.canSwapBetweenExpressionAndStatement(e) &&
      !this.parentPath.isExportDefaultDeclaration() &&
      ((e = expressionStatement(e)), (s = "expression")),
    this.isNodeType("Expression") &&
      isStatement(e) &&
      !this.canHaveVariableDeclarationOrExpression() &&
      !this.canSwapBetweenExpressionAndStatement(e))
  )
    return this.replaceExpressionWithStatements([e]);
  const r = this.node;
  return (
    r && (inheritsComments(e, r), removeComments(r)),
    _replaceWith.call(this, e),
    (this.type = e.type),
    _context.setScope.call(this),
    this.requeue(),
    [s ? this.get(s) : this]
  );
}
function _replaceWith(t) {
  var e;
  if (!this.container) throw new ReferenceError("Container is falsy");
  (this.inList ? validate(this.parent, this.key, [t]) : validate(this.parent, this.key, t),
    this.debug(`Replace with ${t?.type}`),
    (e = (0, _cache.getCachedPaths)(this)) == null || e.set(t, this).delete(this.node),
    (this.node = t),
    (this.container[this.key] = t));
}
function replaceExpressionWithStatements(t) {
  _context.resync.call(this);
  const e = [],
    s = gatherSequenceExpressions(t, e);
  if (s) {
    for (const o of e)
      this.scope.push({
        id: o,
      });
    return this.replaceWith(s)[0].get("expressions");
  }
  const r = this.getFunctionParent(),
    i = r?.node.async,
    n = r?.node.generator,
    l = arrowFunctionExpression([], blockStatement(t));
  this.replaceWith(callExpression(l, []));
  const c = this.get("callee");
  c.get("body").scope.hoistVariables((o) =>
    this.scope.push({
      id: o,
    }),
  );
  const d = c.getCompletionRecords();
  for (const o of d) {
    if (!o.isExpressionStatement()) continue;
    const p = o.findParent((a) => a.isLoop());
    if (p) {
      let a = p.getData("expressionReplacementReturnUid");
      (a
        ? (a = identifier(a.name))
        : ((a = c.scope.generateDeclaredUidIdentifier("ret")),
          c.get("body").pushContainer("body", returnStatement(cloneNode(a))),
          p.setData("expressionReplacementReturnUid", a)),
        o
          .get("expression")
          .replaceWith(assignmentExpression("=", cloneNode(a), o.node.expression)));
    } else o.replaceWith(returnStatement(o.node.expression));
  }
  c.arrowFunctionToExpression();
  const h = c,
    f = i && _index.default.hasType(h.node.body, "AwaitExpression", FUNCTION_TYPES),
    u = n && _index.default.hasType(h.node.body, "YieldExpression", FUNCTION_TYPES);
  return (
    f && (h.set("async", !0), u || this.replaceWith(awaitExpression(this.node))),
    u && (h.set("generator", !0), this.replaceWith(yieldExpression(this.node, !0))),
    h.get("body.body")
  );
}
function gatherSequenceExpressions(t, e) {
  const s = [];
  let r = !0;
  for (const i of t)
    if ((isEmptyStatement(i) || (r = !1), isExpression(i))) s.push(i);
    else if (isExpressionStatement(i)) s.push(i.expression);
    else if (isVariableDeclaration(i)) {
      if (i.kind !== "var") return;
      for (const n of i.declarations) {
        const l = getBindingIdentifiers(n);
        for (const c of Object.keys(l)) e.push(cloneNode(l[c]));
        n.init && s.push(assignmentExpression("=", n.id, n.init));
      }
      r = !0;
    } else if (isIfStatement(i)) {
      const n = i.consequent
          ? gatherSequenceExpressions([i.consequent], e)
          : buildUndefinedNode(),
        l = i.alternate ? gatherSequenceExpressions([i.alternate], e) : buildUndefinedNode();
      if (!n || !l) return;
      s.push(conditionalExpression(i.test, n, l));
    } else if (isBlockStatement(i)) {
      const n = gatherSequenceExpressions(i.body, e);
      if (!n) return;
      s.push(n);
    } else if (isEmptyStatement(i)) t.indexOf(i) === 0 && (r = !0);
    else return;
  return (r && s.push(buildUndefinedNode()), s.length === 1 ? s[0] : sequenceExpression(s));
}
function replaceInline(t) {
  if ((_context.resync.call(this), Array.isArray(t))) {
    if (Array.isArray(this.container)) {
      t = _modification._verifyNodeList.call(this, t);
      const e = _modification._containerInsertAfter.call(this, t);
      return (this.remove(), e);
    } else return this.replaceWithMultiple(t);
  } else return this.replaceWith(t);
}
