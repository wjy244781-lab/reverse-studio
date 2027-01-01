"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = cloneNode));
var _index = require("../definitions/index.js"),
  _index2 = require("../validators/generated/index.js");
const { hasOwn } = {
  hasOwn: Function.call.bind(Object.prototype.hasOwnProperty),
};
function cloneIfNode(r, n, t, e) {
  return r && typeof r.type == "string" ? cloneNodeInternal(r, n, t, e) : r;
}
function cloneIfNodeOrArray(r, n, t, e) {
  return Array.isArray(r) ? r.map((l) => cloneIfNode(l, n, t, e)) : cloneIfNode(r, n, t, e);
}
function cloneNode(r, n = !0, t = !1) {
  return cloneNodeInternal(r, n, t, new Map());
}
function cloneNodeInternal(r, n = !0, t = !1, e) {
  if (!r) return r;
  const { type: l } = r,
    i = {
      type: r.type,
    };
  if ((0, _index2.isIdentifier)(r))
    ((i.name = r.name),
      hasOwn(r, "optional") && typeof r.optional == "boolean" && (i.optional = r.optional),
      hasOwn(r, "typeAnnotation") &&
        (i.typeAnnotation = n
          ? cloneIfNodeOrArray(r.typeAnnotation, !0, t, e)
          : r.typeAnnotation),
      hasOwn(r, "decorators") &&
        (i.decorators = n ? cloneIfNodeOrArray(r.decorators, !0, t, e) : r.decorators));
  else if (hasOwn(_index.NODE_FIELDS, l))
    for (const a of Object.keys(_index.NODE_FIELDS[l]))
      hasOwn(r, a) &&
        (n
          ? (i[a] =
              (0, _index2.isFile)(r) && a === "comments"
                ? maybeCloneComments(r.comments, n, t, e)
                : cloneIfNodeOrArray(r[a], !0, t, e))
          : (i[a] = r[a]));
  else throw new Error(`Unknown node type: "${l}"`);
  return (
    hasOwn(r, "loc") && (t ? (i.loc = null) : (i.loc = r.loc)),
    hasOwn(r, "leadingComments") &&
      (i.leadingComments = maybeCloneComments(r.leadingComments, n, t, e)),
    hasOwn(r, "innerComments") &&
      (i.innerComments = maybeCloneComments(r.innerComments, n, t, e)),
    hasOwn(r, "trailingComments") &&
      (i.trailingComments = maybeCloneComments(r.trailingComments, n, t, e)),
    hasOwn(r, "extra") && (i.extra = Object.assign({}, r.extra)),
    i
  );
}
function maybeCloneComments(r, n, t, e) {
  return !r || !n
    ? r
    : r.map((l) => {
        const i = e.get(l);
        if (i) return i;
        const { type: a, value: f, loc: u } = l,
          s = {
            type: a,
            value: f,
            loc: u,
          };
        return (t && (s.loc = null), e.set(l, s), s);
      });
}
