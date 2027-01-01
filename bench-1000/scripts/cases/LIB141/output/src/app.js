"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.addComment = addComment),
  (exports.addComments = addComments),
  (exports.shareCommentsWithSiblings = shareCommentsWithSiblings));
var _t = require("@babel/types");
const { addComment: _addComment, addComments: _addComments } = _t;
function shareCommentsWithSiblings() {
  if (typeof this.key == "string") return;
  const e = this.node;
  if (!e) return;
  const n = e.trailingComments,
    t = e.leadingComments;
  if (!n && !t) return;
  const i = this.getSibling(this.key - 1),
    s = this.getSibling(this.key + 1),
    o = !!i.node,
    d = !!s.node;
  (o &&
    (t && i.addComments("trailing", removeIfExisting(t, i.node.trailingComments)),
    n && !d && i.addComments("trailing", n)),
    d &&
      (n && s.addComments("leading", removeIfExisting(n, s.node.leadingComments)),
      t && !o && s.addComments("leading", t)));
}
function removeIfExisting(e, n) {
  if (!(n != null && n.length)) return e;
  const t = new Set(n);
  return e.filter((i) => !t.has(i));
}
function addComment(e, n, t) {
  _addComment(this.node, e, n, t);
}
function addComments(e, n) {
  _addComments(this.node, e, n);
}
