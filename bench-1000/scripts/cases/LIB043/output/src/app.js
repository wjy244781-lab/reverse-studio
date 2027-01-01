"use strict";

const DefaultBufferLength = 1024;
let nextPropID = 0;
class Range {
  constructor(e, t) {
    ((this.from = e), (this.to = t));
  }
}
class NodeProp {
  constructor(e = {}) {
    ((this.id = nextPropID++),
      (this.perNode = !!e.perNode),
      (this.deserialize =
        e.deserialize ||
        (() => {
          throw new Error("This node type doesn't define a deserialize function");
        })),
      (this.combine = e.combine || null));
  }
  add(e) {
    if (this.perNode) throw new RangeError("Can't add per-node props to node types");
    return (
      typeof e != "function" && (e = NodeType.match(e)),
      (t) => {
        let r = e(t);
        return r === void 0 ? null : [this, r];
      }
    );
  }
}
((NodeProp.closedBy = new NodeProp({
  deserialize: (l) => l.split(" "),
})),
  (NodeProp.openedBy = new NodeProp({
    deserialize: (l) => l.split(" "),
  })),
  (NodeProp.group = new NodeProp({
    deserialize: (l) => l.split(" "),
  })),
  (NodeProp.isolate = new NodeProp({
    deserialize: (l) => {
      if (l && l != "rtl" && l != "ltr" && l != "auto")
        throw new RangeError("Invalid value for isolate: " + l);
      return l || "auto";
    },
  })),
  (NodeProp.contextHash = new NodeProp({
    perNode: !0,
  })),
  (NodeProp.lookAhead = new NodeProp({
    perNode: !0,
  })),
  (NodeProp.mounted = new NodeProp({
    perNode: !0,
  })));
class MountedTree {
  constructor(e, t, r, n = !1) {
    ((this.tree = e), (this.overlay = t), (this.parser = r), (this.bracketed = n));
  }
  static get(e) {
    return e && e.props && e.props[NodeProp.mounted.id];
  }
}
const noProps = Object.create(null);
class NodeType {
  constructor(e, t, r, n = 0) {
    ((this.name = e), (this.props = t), (this.id = r), (this.flags = n));
  }
  static define(e) {
    let t = e.props && e.props.length ? Object.create(null) : noProps,
      r =
        (e.top ? 1 : 0) | (e.skipped ? 2 : 0) | (e.error ? 4 : 0) | (e.name == null ? 8 : 0),
      n = new NodeType(e.name || "", t, e.id, r);
    if (e.props) {
      for (let i of e.props)
        if ((Array.isArray(i) || (i = i(n)), i)) {
          if (i[0].perNode)
            throw new RangeError("Can't store a per-node prop on a node type");
          t[i[0].id] = i[1];
        }
    }
    return n;
  }
  prop(e) {
    return this.props[e.id];
  }
  get isTop() {
    return (this.flags & 1) > 0;
  }
  get isSkipped() {
    return (this.flags & 2) > 0;
  }
  get isError() {
    return (this.flags & 4) > 0;
  }
  get isAnonymous() {
    return (this.flags & 8) > 0;
  }
  is(e) {
    if (typeof e == "string") {
      if (this.name == e) return !0;
      let t = this.prop(NodeProp.group);
      return t ? t.indexOf(e) > -1 : !1;
    }
    return this.id == e;
  }
  static match(e) {
    let t = Object.create(null);
    for (let r in e) for (let n of r.split(" ")) t[n] = e[r];
    return (r) => {
      for (let n = r.prop(NodeProp.group), i = -1; i < (n ? n.length : 0); i++) {
        let s = t[i < 0 ? r.name : n[i]];
        if (s) return s;
      }
    };
  }
}
NodeType.none = new NodeType("", Object.create(null), 0, 8);
class NodeSet {
  constructor(e) {
    this.types = e;
    for (let t = 0; t < e.length; t++)
      if (e[t].id != t)
        throw new RangeError(
          "Node type ids should correspond to array positions when creating a node set",
        );
  }
  extend(...e) {
    let t = [];
    for (let r of this.types) {
      let n = null;
      for (let i of e) {
        let s = i(r);
        if (s) {
          n || (n = Object.assign({}, r.props));
          let o = s[1],
            f = s[0];
          (f.combine && f.id in n && (o = f.combine(n[f.id], o)), (n[f.id] = o));
        }
      }
      t.push(n ? new NodeType(r.name, n, r.id, r.flags) : r);
    }
    return new NodeSet(t);
  }
}
const CachedNode = new WeakMap(),
  CachedInnerNode = new WeakMap();
((exports.IterMode = void 0),
  (function (l) {
    ((l[(l.ExcludeBuffers = 1)] = "ExcludeBuffers"),
      (l[(l.IncludeAnonymous = 2)] = "IncludeAnonymous"),
      (l[(l.IgnoreMounts = 4)] = "IgnoreMounts"),
      (l[(l.IgnoreOverlays = 8)] = "IgnoreOverlays"),
      (l[(l.EnterBracketed = 16)] = "EnterBracketed"));
  })(exports.IterMode || (exports.IterMode = {})));
class Tree {
  constructor(e, t, r, n, i) {
    if (
      ((this.type = e),
      (this.children = t),
      (this.positions = r),
      (this.length = n),
      (this.props = null),
      i && i.length)
    ) {
      this.props = Object.create(null);
      for (let [s, o] of i) this.props[typeof s == "number" ? s : s.id] = o;
    }
  }
  toString() {
    let e = MountedTree.get(this);
    if (e && !e.overlay) return e.tree.toString();
    let t = "";
    for (let r of this.children) {
      let n = r.toString();
      n && (t && (t += ","), (t += n));
    }
    return this.type.name
      ? (/\W/.test(this.type.name) && !this.type.isError
          ? JSON.stringify(this.type.name)
          : this.type.name) + (t.length ? "(" + t + ")" : "")
      : t;
  }
  cursor(e = 0) {
    return new TreeCursor(this.topNode, e);
  }
  cursorAt(e, t = 0, r = 0) {
    let n = CachedNode.get(this) || this.topNode,
      i = new TreeCursor(n);
    return (i.moveTo(e, t), CachedNode.set(this, i._tree), i);
  }
  get topNode() {
    return new TreeNode(this, 0, 0, null);
  }
  resolve(e, t = 0) {
    let r = resolveNode(CachedNode.get(this) || this.topNode, e, t, !1);
    return (CachedNode.set(this, r), r);
  }
  resolveInner(e, t = 0) {
    let r = resolveNode(CachedInnerNode.get(this) || this.topNode, e, t, !0);
    return (CachedInnerNode.set(this, r), r);
  }
  resolveStack(e, t = 0) {
    return stackIterator(this, e, t);
  }
  iterate(e) {
    let { enter: t, leave: r, from: n = 0, to: i = this.length } = e,
      s = e.mode || 0,
      o = (s & exports.IterMode.IncludeAnonymous) > 0;
    for (let f = this.cursor(s | exports.IterMode.IncludeAnonymous); ;) {
      let c = !1;
      if (f.from <= i && f.to >= n && ((!o && f.type.isAnonymous) || t(f) !== !1)) {
        if (f.firstChild()) continue;
        c = !0;
      }
      for (; c && r && (o || !f.type.isAnonymous) && r(f), !f.nextSibling();) {
        if (!f.parent()) return;
        c = !0;
      }
    }
  }
  prop(e) {
    return e.perNode ? (this.props ? this.props[e.id] : void 0) : this.type.prop(e);
  }
  get propValues() {
    let e = [];
    if (this.props) for (let t in this.props) e.push([+t, this.props[t]]);
    return e;
  }
  balance(e = {}) {
    return this.children.length <= 8
      ? this
      : balanceRange(
          NodeType.none,
          this.children,
          this.positions,
          0,
          this.children.length,
          0,
          this.length,
          (t, r, n) => new Tree(this.type, t, r, n, this.propValues),
          e.makeTree || ((t, r, n) => new Tree(NodeType.none, t, r, n)),
        );
  }
  static build(e) {
    return buildTree(e);
  }
}
Tree.empty = new Tree(NodeType.none, [], [], 0);
class FlatBufferCursor {
  constructor(e, t) {
    ((this.buffer = e), (this.index = t));
  }
  get id() {
    return this.buffer[this.index - 4];
  }
  get start() {
    return this.buffer[this.index - 3];
  }
  get end() {
    return this.buffer[this.index - 2];
  }
  get size() {
    return this.buffer[this.index - 1];
  }
  get pos() {
    return this.index;
  }
  next() {
    this.index -= 4;
  }
  fork() {
    return new FlatBufferCursor(this.buffer, this.index);
  }
}
class TreeBuffer {
  constructor(e, t, r) {
    ((this.buffer = e), (this.length = t), (this.set = r));
  }
  get type() {
    return NodeType.none;
  }
  toString() {
    let e = [];
    for (let t = 0; t < this.buffer.length;)
      (e.push(this.childString(t)), (t = this.buffer[t + 3]));
    return e.join(",");
  }
  childString(e) {
    let t = this.buffer[e],
      r = this.buffer[e + 3],
      n = this.set.types[t],
      i = n.name;
    if ((/\W/.test(i) && !n.isError && (i = JSON.stringify(i)), (e += 4), r == e)) return i;
    let s = [];
    for (; e < r;) (s.push(this.childString(e)), (e = this.buffer[e + 3]));
    return i + "(" + s.join(",") + ")";
  }
  findChild(e, t, r, n, i) {
    let { buffer: s } = this,
      o = -1;
    for (
      let f = e;
      f != t && !(checkSide(i, n, s[f + 1], s[f + 2]) && ((o = f), r > 0));
      f = s[f + 3]
    );
    return o;
  }
  slice(e, t, r) {
    let n = this.buffer,
      i = new Uint16Array(t - e),
      s = 0;
    for (let o = e, f = 0; o < t;) {
      ((i[f++] = n[o++]), (i[f++] = n[o++] - r));
      let c = (i[f++] = n[o++] - r);
      ((i[f++] = n[o++] - e), (s = Math.max(s, c)));
    }
    return new TreeBuffer(i, s, this.set);
  }
}
function checkSide(l, e, t, r) {
  switch (l) {
    case -2:
      return t < e;
    case -1:
      return r >= e && t < e;
    case 0:
      return t < e && r > e;
    case 1:
      return t <= e && r > e;
    case 2:
      return r > e;
    case 4:
      return !0;
  }
}
function resolveNode(l, e, t, r) {
  for (
    var n;
    l.from == l.to || (t < 1 ? l.from >= e : l.from > e) || (t > -1 ? l.to <= e : l.to < e);
  ) {
    let s = !r && l instanceof TreeNode && l.index < 0 ? null : l.parent;
    if (!s) return l;
    l = s;
  }
  let i = r ? 0 : exports.IterMode.IgnoreOverlays;
  if (r)
    for (let s = l, o = s.parent; o; s = o, o = s.parent)
      s instanceof TreeNode &&
        s.index < 0 &&
        ((n = o.enter(e, t, i)) === null || n === void 0 ? void 0 : n.from) != s.from &&
        (l = o);
  for (;;) {
    let s = l.enter(e, t, i);
    if (!s) return l;
    l = s;
  }
}
class BaseNode {
  cursor(e = 0) {
    return new TreeCursor(this, e);
  }
  getChild(e, t = null, r = null) {
    let n = getChildren(this, e, t, r);
    return n.length ? n[0] : null;
  }
  getChildren(e, t = null, r = null) {
    return getChildren(this, e, t, r);
  }
  resolve(e, t = 0) {
    return resolveNode(this, e, t, !1);
  }
  resolveInner(e, t = 0) {
    return resolveNode(this, e, t, !0);
  }
  matchContext(e) {
    return matchNodeContext(this.parent, e);
  }
  enterUnfinishedNodesBefore(e) {
    let t = this.childBefore(e),
      r = this;
    for (; t;) {
      let n = t.lastChild;
      if (!n || n.to != t.to) break;
      n.type.isError && n.from == n.to ? ((r = t), (t = n.prevSibling)) : (t = n);
    }
    return r;
  }
  get node() {
    return this;
  }
  get next() {
    return this.parent;
  }
}
class TreeNode extends BaseNode {
  constructor(e, t, r, n) {
    (super(), (this._tree = e), (this.from = t), (this.index = r), (this._parent = n));
  }
  get type() {
    return this._tree.type;
  }
  get name() {
    return this._tree.type.name;
  }
  get to() {
    return this.from + this._tree.length;
  }
  nextChild(e, t, r, n, i = 0) {
    for (let s = this; ;) {
      for (
        let { children: o, positions: f } = s._tree, c = t > 0 ? o.length : -1;
        e != c;
        e += t
      ) {
        let a = o[e],
          u = f[e] + s.from,
          h;
        if (!(
          !(
            i & exports.IterMode.EnterBracketed &&
            a instanceof Tree &&
            (h = MountedTree.get(a)) &&
            !h.overlay &&
            h.bracketed &&
            r >= u &&
            r <= u + a.length
          ) && !checkSide(n, r, u, u + a.length)
        )) {
          if (a instanceof TreeBuffer) {
            if (i & exports.IterMode.ExcludeBuffers) continue;
            let m = a.findChild(0, a.buffer.length, t, r - u, n);
            if (m > -1) return new BufferNode(new BufferContext(s, a, e, u), null, m);
          } else if (
            i & exports.IterMode.IncludeAnonymous ||
            !a.type.isAnonymous ||
            hasChild(a)
          ) {
            let m;
            if (
              !(i & exports.IterMode.IgnoreMounts) &&
              (m = MountedTree.get(a)) &&
              !m.overlay
            )
              return new TreeNode(m.tree, u, e, s);
            let x = new TreeNode(a, u, e, s);
            return i & exports.IterMode.IncludeAnonymous || !x.type.isAnonymous
              ? x
              : x.nextChild(t < 0 ? a.children.length - 1 : 0, t, r, n, i);
          }
        }
      }
      if (
        i & exports.IterMode.IncludeAnonymous ||
        !s.type.isAnonymous ||
        (s.index >= 0
          ? (e = s.index + t)
          : (e = t < 0 ? -1 : s._parent._tree.children.length),
        (s = s._parent),
        !s)
      )
        return null;
    }
  }
  get firstChild() {
    return this.nextChild(0, 1, 0, 4);
  }
  get lastChild() {
    return this.nextChild(this._tree.children.length - 1, -1, 0, 4);
  }
  childAfter(e) {
    return this.nextChild(0, 1, e, 2);
  }
  childBefore(e) {
    return this.nextChild(this._tree.children.length - 1, -1, e, -2);
  }
  prop(e) {
    return this._tree.prop(e);
  }
  enter(e, t, r = 0) {
    let n;
    if (
      !(r & exports.IterMode.IgnoreOverlays) &&
      (n = MountedTree.get(this._tree)) &&
      n.overlay
    ) {
      let i = e - this.from,
        s = r & exports.IterMode.EnterBracketed && n.bracketed;
      for (let { from: o, to: f } of n.overlay)
        if ((t > 0 || s ? o <= i : o < i) && (t < 0 || s ? f >= i : f > i))
          return new TreeNode(n.tree, n.overlay[0].from + this.from, -1, this);
    }
    return this.nextChild(0, 1, e, t, r);
  }
  nextSignificantParent() {
    let e = this;
    for (; e.type.isAnonymous && e._parent;) e = e._parent;
    return e;
  }
  get parent() {
    return this._parent ? this._parent.nextSignificantParent() : null;
  }
  get nextSibling() {
    return this._parent && this.index >= 0
      ? this._parent.nextChild(this.index + 1, 1, 0, 4)
      : null;
  }
  get prevSibling() {
    return this._parent && this.index >= 0
      ? this._parent.nextChild(this.index - 1, -1, 0, 4)
      : null;
  }
  get tree() {
    return this._tree;
  }
  toTree() {
    return this._tree;
  }
  toString() {
    return this._tree.toString();
  }
}
function getChildren(l, e, t, r) {
  let n = l.cursor(),
    i = [];
  if (!n.firstChild()) return i;
  if (t != null) {
    for (let s = !1; !s;) if (((s = n.type.is(t)), !n.nextSibling())) return i;
  }
  for (;;) {
    if (r != null && n.type.is(r)) return i;
    if ((n.type.is(e) && i.push(n.node), !n.nextSibling())) return r == null ? i : [];
  }
}
function matchNodeContext(l, e, t = e.length - 1) {
  for (let r = l; t >= 0; r = r.parent) {
    if (!r) return !1;
    if (!r.type.isAnonymous) {
      if (e[t] && e[t] != r.name) return !1;
      t--;
    }
  }
  return !0;
}
class BufferContext {
  constructor(e, t, r, n) {
    ((this.parent = e), (this.buffer = t), (this.index = r), (this.start = n));
  }
}
class BufferNode extends BaseNode {
  get name() {
    return this.type.name;
  }
  get from() {
    return this.context.start + this.context.buffer.buffer[this.index + 1];
  }
  get to() {
    return this.context.start + this.context.buffer.buffer[this.index + 2];
  }
  constructor(e, t, r) {
    (super(),
      (this.context = e),
      (this._parent = t),
      (this.index = r),
      (this.type = e.buffer.set.types[e.buffer.buffer[r]]));
  }
  child(e, t, r) {
    let { buffer: n } = this.context,
      i = n.findChild(this.index + 4, n.buffer[this.index + 3], e, t - this.context.start, r);
    return i < 0 ? null : new BufferNode(this.context, this, i);
  }
  get firstChild() {
    return this.child(1, 0, 4);
  }
  get lastChild() {
    return this.child(-1, 0, 4);
  }
  childAfter(e) {
    return this.child(1, e, 2);
  }
  childBefore(e) {
    return this.child(-1, e, -2);
  }
  prop(e) {
    return this.type.prop(e);
  }
  enter(e, t, r = 0) {
    if (r & exports.IterMode.ExcludeBuffers) return null;
    let { buffer: n } = this.context,
      i = n.findChild(
        this.index + 4,
        n.buffer[this.index + 3],
        t > 0 ? 1 : -1,
        e - this.context.start,
        t,
      );
    return i < 0 ? null : new BufferNode(this.context, this, i);
  }
  get parent() {
    return this._parent || this.context.parent.nextSignificantParent();
  }
  externalSibling(e) {
    return this._parent
      ? null
      : this.context.parent.nextChild(this.context.index + e, e, 0, 4);
  }
  get nextSibling() {
    let { buffer: e } = this.context,
      t = e.buffer[this.index + 3];
    return t < (this._parent ? e.buffer[this._parent.index + 3] : e.buffer.length)
      ? new BufferNode(this.context, this._parent, t)
      : this.externalSibling(1);
  }
  get prevSibling() {
    let { buffer: e } = this.context,
      t = this._parent ? this._parent.index + 4 : 0;
    return this.index == t
      ? this.externalSibling(-1)
      : new BufferNode(this.context, this._parent, e.findChild(t, this.index, -1, 0, 4));
  }
  get tree() {
    return null;
  }
  toTree() {
    let e = [],
      t = [],
      { buffer: r } = this.context,
      n = this.index + 4,
      i = r.buffer[this.index + 3];
    if (i > n) {
      let s = r.buffer[this.index + 1];
      (e.push(r.slice(n, i, s)), t.push(0));
    }
    return new Tree(this.type, e, t, this.to - this.from);
  }
  toString() {
    return this.context.buffer.childString(this.index);
  }
}
function iterStack(l) {
  if (!l.length) return null;
  let e = 0,
    t = l[0];
  for (let i = 1; i < l.length; i++) {
    let s = l[i];
    (s.from > t.from || s.to < t.to) && ((t = s), (e = i));
  }
  let r = t instanceof TreeNode && t.index < 0 ? null : t.parent,
    n = l.slice();
  return (r ? (n[e] = r) : n.splice(e, 1), new StackIterator(n, t));
}
class StackIterator {
  constructor(e, t) {
    ((this.heads = e), (this.node = t));
  }
  get next() {
    return iterStack(this.heads);
  }
}
function stackIterator(l, e, t) {
  let r = l.resolveInner(e, t),
    n = null;
  for (let i = r instanceof TreeNode ? r : r.context.parent; i; i = i.parent)
    if (i.index < 0) {
      let s = i.parent;
      ((n || (n = [r])).push(s.resolve(e, t)), (i = s));
    } else {
      let s = MountedTree.get(i.tree);
      if (
        s &&
        s.overlay &&
        s.overlay[0].from <= e &&
        s.overlay[s.overlay.length - 1].to >= e
      ) {
        let o = new TreeNode(s.tree, s.overlay[0].from + i.from, -1, i);
        (n || (n = [r])).push(resolveNode(o, e, t, !1));
      }
    }
  return n ? iterStack(n) : r;
}
class TreeCursor {
  get name() {
    return this.type.name;
  }
  constructor(e, t = 0) {
    if (
      ((this.buffer = null),
      (this.stack = []),
      (this.index = 0),
      (this.bufferNode = null),
      (this.mode = t & ~exports.IterMode.EnterBracketed),
      e instanceof TreeNode)
    )
      this.yieldNode(e);
    else {
      ((this._tree = e.context.parent), (this.buffer = e.context));
      for (let r = e._parent; r; r = r._parent) this.stack.unshift(r.index);
      ((this.bufferNode = e), this.yieldBuf(e.index));
    }
  }
  yieldNode(e) {
    return e
      ? ((this._tree = e), (this.type = e.type), (this.from = e.from), (this.to = e.to), !0)
      : !1;
  }
  yieldBuf(e, t) {
    this.index = e;
    let { start: r, buffer: n } = this.buffer;
    return (
      (this.type = t || n.set.types[n.buffer[e]]),
      (this.from = r + n.buffer[e + 1]),
      (this.to = r + n.buffer[e + 2]),
      !0
    );
  }
  yield(e) {
    return e
      ? e instanceof TreeNode
        ? ((this.buffer = null), this.yieldNode(e))
        : ((this.buffer = e.context), this.yieldBuf(e.index, e.type))
      : !1;
  }
  toString() {
    return this.buffer ? this.buffer.buffer.childString(this.index) : this._tree.toString();
  }
  enterChild(e, t, r) {
    if (!this.buffer)
      return this.yield(
        this._tree.nextChild(
          e < 0 ? this._tree._tree.children.length - 1 : 0,
          e,
          t,
          r,
          this.mode,
        ),
      );
    let { buffer: n } = this.buffer,
      i = n.findChild(this.index + 4, n.buffer[this.index + 3], e, t - this.buffer.start, r);
    return i < 0 ? !1 : (this.stack.push(this.index), this.yieldBuf(i));
  }
  firstChild() {
    return this.enterChild(1, 0, 4);
  }
  lastChild() {
    return this.enterChild(-1, 0, 4);
  }
  childAfter(e) {
    return this.enterChild(1, e, 2);
  }
  childBefore(e) {
    return this.enterChild(-1, e, -2);
  }
  enter(e, t, r = this.mode) {
    return this.buffer
      ? r & exports.IterMode.ExcludeBuffers
        ? !1
        : this.enterChild(1, e, t)
      : this.yield(this._tree.enter(e, t, r));
  }
  parent() {
    if (!this.buffer)
      return this.yieldNode(
        this.mode & exports.IterMode.IncludeAnonymous
          ? this._tree._parent
          : this._tree.parent,
      );
    if (this.stack.length) return this.yieldBuf(this.stack.pop());
    let e =
      this.mode & exports.IterMode.IncludeAnonymous
        ? this.buffer.parent
        : this.buffer.parent.nextSignificantParent();
    return ((this.buffer = null), this.yieldNode(e));
  }
  sibling(e) {
    if (!this.buffer)
      return this._tree._parent
        ? this.yield(
            this._tree.index < 0
              ? null
              : this._tree._parent.nextChild(this._tree.index + e, e, 0, 4, this.mode),
          )
        : !1;
    let { buffer: t } = this.buffer,
      r = this.stack.length - 1;
    if (e < 0) {
      let n = r < 0 ? 0 : this.stack[r] + 4;
      if (this.index != n) return this.yieldBuf(t.findChild(n, this.index, -1, 0, 4));
    } else {
      let n = t.buffer[this.index + 3];
      if (n < (r < 0 ? t.buffer.length : t.buffer[this.stack[r] + 3]))
        return this.yieldBuf(n);
    }
    return r < 0
      ? this.yield(this.buffer.parent.nextChild(this.buffer.index + e, e, 0, 4, this.mode))
      : !1;
  }
  nextSibling() {
    return this.sibling(1);
  }
  prevSibling() {
    return this.sibling(-1);
  }
  atLastNode(e) {
    let t,
      r,
      { buffer: n } = this;
    if (n) {
      if (e > 0) {
        if (this.index < n.buffer.buffer.length) return !1;
      } else
        for (let i = 0; i < this.index; i++)
          if (n.buffer.buffer[i + 3] < this.index) return !1;
      ({ index: t, parent: r } = n);
    } else ({ index: t, _parent: r } = this._tree);
    for (; r; { index: t, _parent: r } = r)
      if (t > -1)
        for (let i = t + e, s = e < 0 ? -1 : r._tree.children.length; i != s; i += e) {
          let o = r._tree.children[i];
          if (
            this.mode & exports.IterMode.IncludeAnonymous ||
            o instanceof TreeBuffer ||
            !o.type.isAnonymous ||
            hasChild(o)
          )
            return !1;
        }
    return !0;
  }
  move(e, t) {
    if (t && this.enterChild(e, 0, 4)) return !0;
    for (;;) {
      if (this.sibling(e)) return !0;
      if (this.atLastNode(e) || !this.parent()) return !1;
    }
  }
  next(e = !0) {
    return this.move(1, e);
  }
  prev(e = !0) {
    return this.move(-1, e);
  }
  moveTo(e, t = 0) {
    for (
      ;
      (this.from == this.to ||
        (t < 1 ? this.from >= e : this.from > e) ||
        (t > -1 ? this.to <= e : this.to < e)) &&
      this.parent();
    );
    for (; this.enterChild(1, e, t););
    return this;
  }
  get node() {
    if (!this.buffer) return this._tree;
    let e = this.bufferNode,
      t = null,
      r = 0;
    if (e && e.context == this.buffer)
      e: for (let n = this.index, i = this.stack.length; i >= 0;) {
        for (let s = e; s; s = s._parent)
          if (s.index == n) {
            if (n == this.index) return s;
            ((t = s), (r = i + 1));
            break e;
          }
        n = this.stack[--i];
      }
    for (let n = r; n < this.stack.length; n++)
      t = new BufferNode(this.buffer, t, this.stack[n]);
    return (this.bufferNode = new BufferNode(this.buffer, t, this.index));
  }
  get tree() {
    return this.buffer ? null : this._tree._tree;
  }
  iterate(e, t) {
    for (let r = 0; ;) {
      let n = !1;
      if (this.type.isAnonymous || e(this) !== !1) {
        if (this.firstChild()) {
          r++;
          continue;
        }
        this.type.isAnonymous || (n = !0);
      }
      for (;;) {
        if ((n && t && t(this), (n = this.type.isAnonymous), !r)) return;
        if (this.nextSibling()) break;
        (this.parent(), r--, (n = !0));
      }
    }
  }
  matchContext(e) {
    if (!this.buffer) return matchNodeContext(this.node.parent, e);
    let { buffer: t } = this.buffer,
      { types: r } = t.set;
    for (let n = e.length - 1, i = this.stack.length - 1; n >= 0; i--) {
      if (i < 0) return matchNodeContext(this._tree, e, n);
      let s = r[t.buffer[this.stack[i]]];
      if (!s.isAnonymous) {
        if (e[n] && e[n] != s.name) return !1;
        n--;
      }
    }
    return !0;
  }
}
function hasChild(l) {
  return l.children.some(
    (e) => e instanceof TreeBuffer || !e.type.isAnonymous || hasChild(e),
  );
}
function buildTree(l) {
  var e;
  let {
      buffer: t,
      nodeSet: r,
      maxBufferLength: n = 1024,
      reused: i = [],
      minRepeatType: s = r.types.length,
    } = l,
    o = Array.isArray(t) ? new FlatBufferCursor(t, t.length) : t,
    f = r.types,
    c = 0,
    a = 0;
  function u(b, y, p, C, w, A) {
    let { id: g, start: d, end: v, size: k } = o;
    if (k < 0)
      if ((o.next(), k == -1)) {
        let j = i[g];
        (p.push(j), C.push(d - b));
        return;
      } else if (k == -3) {
        c = g;
        return;
      } else if (k == -4) {
        a = g;
        return;
      } else throw new RangeError(`Unrecognized record size: ${k}`);
    let I = f[g],
      O,
      T,
      U = d - b;
    if (v - d <= n && (T = N(o.pos - y, w))) {
      let j = new Uint16Array(T.size - T.skip),
        H = o.pos - T.size,
        R = j.length;
      for (; o.pos > H;) R = P(T.start, j, R);
      ((O = new TreeBuffer(j, v - T.start, r)), (U = T.start - b));
    } else {
      let j = a,
        H = c,
        R = o.pos - k;
      o.next();
      let _ = [],
        D = [],
        z = g >= s ? g : -1,
        F = 0,
        L = v,
        W = j;
      for (; o.pos > R;)
        z >= 0 && o.id == z && o.size >= 0
          ? (o.end <= L - n &&
              (x(_, D, d, F, o.end, L, z, W, c), (F = _.length), (L = o.end), (W = a)),
            o.next())
          : A > 2500
            ? h(d, R, _, D)
            : (z >= 0 &&
                o.size == -1 &&
                i[o.id].type == r.types[z] &&
                (F < _.length && x(_, D, d, F, o.end, L, z, W, c),
                (F = _.length + 1),
                (L = o.start),
                (W = a)),
              u(d, R, _, D, z, A + 1));
      if (
        (z >= 0 && F > 0 && F < _.length && x(_, D, d, F, d, L, z, W, c),
        _.reverse(),
        D.reverse(),
        z > -1 && F > 0)
      ) {
        let J = m(I);
        O = balanceRange(I, _, D, 0, _.length, 0, v - d, J, J);
      } else O = M(I, _, D, v - d, j - v, H);
    }
    (p.push(O), C.push(U));
  }
  function h(b, y, p, C) {
    let w = [],
      A = 0,
      g = -1;
    for (; o.pos > y;) {
      let { id: d, start: v, end: k, size: I } = o;
      if (I > 4) o.next();
      else {
        if (g > -1 && v < g) break;
        (g < 0 && (g = k - n), w.push(d, v, k), A++, o.next());
      }
    }
    if (A) {
      let d = new Uint16Array(A * 4),
        v = w[w.length - 2];
      for (let k = w.length - 3, I = 0; k >= 0; k -= 3)
        ((d[I++] = w[k]), (d[I++] = w[k + 1] - v), (d[I++] = w[k + 2] - v), (d[I++] = I));
      (p.push(new TreeBuffer(d, w[2] - v, r)), C.push(v - b));
    }
  }
  function m(b) {
    return (y, p, C) => {
      var w;
      let A = 0,
        g = y.length - 1,
        d,
        v;
      if (g >= 0 && (d = y[g]) instanceof Tree) {
        if (!g && d.type == b && d.length == C) return d;
        (v = d.prop(NodeProp.lookAhead)) && (A = p[g] + d.length + v - C);
      }
      let k = 0;
      for (let I = 0; I < y.length; I++)
        if (y[I] instanceof Tree) {
          k = (w = y[I].prop(NodeProp.contextHash)) !== null && w !== void 0 ? w : 0;
          break;
        }
      return M(b, y, p, C, A, k);
    };
  }
  function x(b, y, p, C, w, A, g, d, v) {
    let k = [],
      I = [];
    for (; b.length > C;) (k.push(b.pop()), I.push(y.pop() + p - w));
    (b.push(M(r.types[g], k, I, A - w, d - A, v)), y.push(w - p));
  }
  function M(b, y, p, C, w, A, g) {
    if (A) {
      let d = [NodeProp.contextHash, A];
      g = g ? [d].concat(g) : [d];
    }
    if (w > 25) {
      let d = [NodeProp.lookAhead, w];
      g = g ? [d].concat(g) : [d];
    }
    return new Tree(b, y, p, C, g);
  }
  function N(b, y) {
    let p = o.fork(),
      C = 0,
      w = 0,
      A = 0,
      g = p.end - n,
      d = {
        size: 0,
        start: 0,
        skip: 0,
      };
    e: for (let v = p.pos - b; p.pos > v;) {
      let k = p.size;
      if (p.id == y && k >= 0) {
        ((d.size = C), (d.start = w), (d.skip = A), (A += 4), (C += 4), p.next());
        continue;
      }
      let I = p.pos - k;
      if (k < 0 || I < v || p.start < g) break;
      let O = p.id >= s ? 4 : 0,
        T = p.start;
      for (p.next(); p.pos > I;) {
        if (p.size < 0) {
          if (p.size == -3 || p.size == -4) O += 4;
          else break e;
        } else p.id >= s && (O += 4);
        p.next();
      }
      ((w = T), (C += k), (A += O));
    }
    return (
      (y < 0 || C == b) && ((d.size = C), (d.start = w), (d.skip = A)),
      d.size > 4 ? d : void 0
    );
  }
  function P(b, y, p) {
    let { id: C, start: w, end: A, size: g } = o;
    if ((o.next(), g >= 0 && C < s)) {
      let d = p;
      if (g > 4) {
        let v = o.pos - (g - 4);
        for (; o.pos > v;) p = P(b, y, p);
      }
      ((y[--p] = d), (y[--p] = A - b), (y[--p] = w - b), (y[--p] = C));
    } else g == -3 ? (c = C) : g == -4 && (a = C);
    return p;
  }
  let B = [],
    S = [];
  for (; o.pos > 0;) u(l.start || 0, l.bufferStart || 0, B, S, -1, 0);
  let E = (e = l.length) !== null && e !== void 0 ? e : B.length ? S[0] + B[0].length : 0;
  return new Tree(f[l.topID], B.reverse(), S.reverse(), E);
}
const nodeSizeCache = new WeakMap();
function nodeSize(l, e) {
  if (!l.isAnonymous || e instanceof TreeBuffer || e.type != l) return 1;
  let t = nodeSizeCache.get(e);
  if (t == null) {
    t = 1;
    for (let r of e.children) {
      if (r.type != l || !(r instanceof Tree)) {
        t = 1;
        break;
      }
      t += nodeSize(l, r);
    }
    nodeSizeCache.set(e, t);
  }
  return t;
}
function balanceRange(l, e, t, r, n, i, s, o, f) {
  let c = 0;
  for (let x = r; x < n; x++) c += nodeSize(l, e[x]);
  let a = Math.ceil((c * 1.5) / 8),
    u = [],
    h = [];
  function m(x, M, N, P, B) {
    for (let S = N; S < P;) {
      let E = S,
        b = M[S],
        y = nodeSize(l, x[S]);
      for (S++; S < P; S++) {
        let p = nodeSize(l, x[S]);
        if (y + p >= a) break;
        y += p;
      }
      if (S == E + 1) {
        if (y > a) {
          let p = x[E];
          m(p.children, p.positions, 0, p.children.length, M[E] + B);
          continue;
        }
        u.push(x[E]);
      } else {
        let p = M[S - 1] + x[S - 1].length - b;
        u.push(balanceRange(l, x, M, E, S, b, p, null, f));
      }
      h.push(b + B - i);
    }
  }
  return (m(e, t, r, n, 0), (o || f)(u, h, s));
}
class NodeWeakMap {
  constructor() {
    this.map = new WeakMap();
  }
  setBuffer(e, t, r) {
    let n = this.map.get(e);
    (n || this.map.set(e, (n = new Map())), n.set(t, r));
  }
  getBuffer(e, t) {
    let r = this.map.get(e);
    return r && r.get(t);
  }
  set(e, t) {
    e instanceof BufferNode
      ? this.setBuffer(e.context.buffer, e.index, t)
      : e instanceof TreeNode && this.map.set(e.tree, t);
  }
  get(e) {
    return e instanceof BufferNode
      ? this.getBuffer(e.context.buffer, e.index)
      : e instanceof TreeNode
        ? this.map.get(e.tree)
        : void 0;
  }
  cursorSet(e, t) {
    e.buffer ? this.setBuffer(e.buffer.buffer, e.index, t) : this.map.set(e.tree, t);
  }
  cursorGet(e) {
    return e.buffer ? this.getBuffer(e.buffer.buffer, e.index) : this.map.get(e.tree);
  }
}
class TreeFragment {
  constructor(e, t, r, n, i = !1, s = !1) {
    ((this.from = e),
      (this.to = t),
      (this.tree = r),
      (this.offset = n),
      (this.open = (i ? 1 : 0) | (s ? 2 : 0)));
  }
  get openStart() {
    return (this.open & 1) > 0;
  }
  get openEnd() {
    return (this.open & 2) > 0;
  }
  static addTree(e, t = [], r = !1) {
    let n = [new TreeFragment(0, e.length, e, 0, !1, r)];
    for (let i of t) i.to > e.length && n.push(i);
    return n;
  }
  static applyChanges(e, t, r = 128) {
    if (!t.length) return e;
    let n = [],
      i = 1,
      s = e.length ? e[0] : null;
    for (let o = 0, f = 0, c = 0; ; o++) {
      let a = o < t.length ? t[o] : null,
        u = a ? a.fromA : 1e9;
      if (u - f >= r)
        for (; s && s.from < u;) {
          let h = s;
          if (f >= h.from || u <= h.to || c) {
            let m = Math.max(h.from, f) - c,
              x = Math.min(h.to, u) - c;
            h =
              m >= x
                ? null
                : new TreeFragment(
                    m,
                    x,
                    h.tree,
                    h.offset + c,
                    h.openStart || o > 0,
                    h.openEnd || !!a,
                  );
          }
          if ((h && n.push(h), s.to > u)) break;
          s = i < e.length ? e[i++] : null;
        }
      if (!a) break;
      ((f = a.toA), (c = a.toA - a.toB));
    }
    return n;
  }
}
class Parser {
  startParse(e, t, r) {
    return (
      typeof e == "string" && (e = new StringInput(e)),
      (r = r
        ? r.length
          ? r.map((n) => new Range(n.from, n.to))
          : [new Range(0, 0)]
        : [new Range(0, e.length)]),
      this.createParse(e, t || [], r)
    );
  }
  parse(e, t, r) {
    let n = this.startParse(e, t, r);
    for (;;) {
      let i = n.advance();
      if (i) return i;
    }
  }
}
class StringInput {
  constructor(e) {
    this.string = e;
  }
  get length() {
    return this.string.length;
  }
  chunk(e) {
    return this.string.slice(e);
  }
  get lineChunks() {
    return !1;
  }
  read(e, t) {
    return this.string.slice(e, t);
  }
}
function parseMixed(l) {
  return (e, t, r, n) => new MixedParse(e, l, t, r, n);
}
class InnerParse {
  constructor(e, t, r, n, i, s) {
    ((this.parser = e),
      (this.parse = t),
      (this.overlay = r),
      (this.bracketed = n),
      (this.target = i),
      (this.from = s));
  }
}
function checkRanges(l) {
  if (!l.length || l.some((e) => e.from >= e.to))
    throw new RangeError("Invalid inner parse ranges given: " + JSON.stringify(l));
}
class ActiveOverlay {
  constructor(e, t, r, n, i, s, o, f) {
    ((this.parser = e),
      (this.predicate = t),
      (this.mounts = r),
      (this.index = n),
      (this.start = i),
      (this.bracketed = s),
      (this.target = o),
      (this.prev = f),
      (this.depth = 0),
      (this.ranges = []));
  }
}
const stoppedInner = new NodeProp({
  perNode: !0,
});
class InnerScan {
  constructor(e, t) {
    ((this.cursor = t),
      (this.overlay = null),
      (this.covered = null),
      (this.fragmentCursor = new FragmentCursor(e)));
  }
}
class MixedParse {
  constructor(e, t, r, n, i) {
    ((this.nest = t),
      (this.input = r),
      (this.fragments = n),
      (this.ranges = i),
      (this.inner = []),
      (this.innerDone = 0),
      (this.baseTree = null),
      (this.scan = null),
      (this.stoppedAt = null),
      (this.baseParse = e));
  }
  advance() {
    if (this.baseParse) {
      let r = this.baseParse.advance();
      if (!r) return null;
      ((this.baseParse = null),
        (this.baseTree = r),
        (this.scan = new InnerScan(
          this.fragments,
          new TreeCursor(
            new TreeNode(r, this.ranges[0].from, 0, null),
            exports.IterMode.IncludeAnonymous | exports.IterMode.IgnoreMounts,
          ),
        )));
    }
    if (this.scan) {
      if (!this.scanInner()) return null;
      if (((this.scan = null), this.stoppedAt != null))
        for (let r of this.inner) r.parse.stopAt(this.stoppedAt);
    }
    if (this.innerDone == this.inner.length) {
      let r = this.baseTree;
      return (
        this.stoppedAt != null &&
          (r = new Tree(
            r.type,
            r.children,
            r.positions,
            r.length,
            r.propValues.concat([[stoppedInner, this.stoppedAt]]),
          )),
        r
      );
    }
    let e = this.inner[this.innerDone],
      t = e.parse.advance();
    if (t) {
      this.innerDone++;
      let r = Object.assign(Object.create(null), e.target.props);
      ((r[NodeProp.mounted.id] = new MountedTree(t, e.overlay, e.parser, e.bracketed)),
        (e.target.props = r));
    }
    return null;
  }
  get parsedPos() {
    if (this.baseParse) return 0;
    let e = this.input.length;
    if (this.scan) {
      e = this.scan.cursor.from;
      for (let t = this.scan.overlay; t; t = t.prev) e = Math.min(e, t.start);
    }
    for (let t = this.innerDone; t < this.inner.length; t++)
      this.inner[t].from < e && (e = Math.min(e, this.inner[t].parse.parsedPos));
    return e;
  }
  stopAt(e) {
    if (((this.stoppedAt = e), this.baseParse)) this.baseParse.stopAt(e);
    else
      for (let t = this.innerDone; t < this.inner.length; t++) this.inner[t].parse.stopAt(e);
  }
  scanInner() {
    let e = this.scan,
      { fragmentCursor: t, cursor: r } = e,
      { overlay: n, covered: i } = e,
      s = 0;
    e: for (let o, f; ;) {
      if (s >= 2e3) return ((e.overlay = n), (e.covered = i), !1);
      s++;
      let c = !0,
        a;
      if (this.stoppedAt != null && r.from >= this.stoppedAt) c = !1;
      else if (t.hasNode(r)) {
        if (n) {
          let u = n.mounts.find(
            (h) => h.frag.from <= r.from && h.frag.to >= r.to && h.mount.overlay,
          );
          if (u)
            for (let h of u.mount.overlay) {
              let m = h.from + u.pos,
                x = h.to + u.pos;
              m >= r.from &&
                x <= r.to &&
                !n.ranges.some((M) => M.from < x && M.to > m) &&
                n.ranges.push({
                  from: m,
                  to: x,
                });
            }
        }
        c = !1;
      } else if (i && (f = checkCover(i.ranges, r.from, r.to))) c = f != 2;
      else if (
        !r.type.isAnonymous &&
        (o = this.nest(r, this.input)) &&
        (r.from < r.to || !o.overlay)
      ) {
        r.tree || (materialize(r), n && n.depth++, i && i.depth++);
        let u = t.findMounts(r.from, o.parser);
        if (typeof o.overlay == "function")
          n = new ActiveOverlay(
            o.parser,
            o.overlay,
            u,
            this.inner.length,
            r.from,
            !!o.bracketed,
            r.tree,
            n,
          );
        else {
          let h = punchRanges(
            this.ranges,
            o.overlay || (r.from < r.to ? [new Range(r.from, r.to)] : []),
          );
          (h.length && (checkRanges(h), (s += 20)),
            (h.length || !o.overlay) &&
              this.inner.push(
                new InnerParse(
                  o.parser,
                  h.length
                    ? o.parser.startParse(this.input, enterFragments(u, h), h)
                    : o.parser.startParse(""),
                  o.overlay
                    ? o.overlay.map((m) => new Range(m.from - r.from, m.to - r.from))
                    : null,
                  !!o.bracketed,
                  r.tree,
                  h.length ? h[0].from : r.from,
                ),
              ),
            o.overlay
              ? h.length &&
                (i = {
                  ranges: h,
                  depth: 0,
                  prev: i,
                })
              : (c = !1));
        }
      } else if (
        n &&
        (a = n.predicate(r)) &&
        (a === !0 && (a = new Range(r.from, r.to)), a.from < a.to)
      ) {
        let u = n.ranges.length - 1;
        u >= 0 && n.ranges[u].to == a.from
          ? (n.ranges[u] = {
              from: n.ranges[u].from,
              to: a.to,
            })
          : n.ranges.push(a);
      }
      if (c && r.firstChild()) (n && n.depth++, i && i.depth++);
      else
        for (; !r.nextSibling();) {
          if (!r.parent()) break e;
          if (n && !--n.depth) {
            let u = punchRanges(this.ranges, n.ranges);
            (u.length &&
              (checkRanges(u),
              (s += 20),
              this.inner.splice(
                n.index,
                0,
                new InnerParse(
                  n.parser,
                  n.parser.startParse(this.input, enterFragments(n.mounts, u), u),
                  n.ranges.map((h) => new Range(h.from - n.start, h.to - n.start)),
                  n.bracketed,
                  n.target,
                  u[0].from,
                ),
              )),
              (n = n.prev));
          }
          i && !--i.depth && (i = i.prev);
        }
    }
    return !0;
  }
}
function checkCover(l, e, t) {
  for (let r of l) {
    if (r.from >= t) break;
    if (r.to > e) return r.from <= e && r.to >= t ? 2 : 1;
  }
  return 0;
}
function sliceBuf(l, e, t, r, n, i) {
  if (e < t) {
    let s = l.buffer[e + 1];
    (r.push(l.slice(e, t, s)), n.push(s - i));
  }
}
function materialize(l) {
  let { node: e } = l,
    t = [],
    r = e.context.buffer;
  do (t.push(l.index), l.parent());
  while (!l.tree);
  let n = l.tree,
    i = n.children.indexOf(r),
    s = n.children[i],
    o = s.buffer,
    f = [i];
  function c(a, u, h, m, x, M) {
    let N = t[M],
      P = [],
      B = [];
    sliceBuf(s, a, N, P, B, m);
    let S = o[N + 1],
      E = o[N + 2];
    f.push(P.length);
    let b = M ? c(N + 4, o[N + 3], s.set.types[o[N]], S, E - S, M - 1) : e.toTree();
    return (
      P.push(b),
      B.push(S - m),
      sliceBuf(s, o[N + 3], u, P, B, m),
      new Tree(h, P, B, x)
    );
  }
  n.children[i] = c(0, o.length, NodeType.none, 0, s.length, t.length - 1);
  for (let a of f) {
    let u = l.tree.children[a],
      h = l.tree.positions[a];
    l.yield(new TreeNode(u, h + l.from, a, l._tree));
  }
}
class StructureCursor {
  constructor(e, t) {
    ((this.offset = t),
      (this.done = !1),
      (this.cursor = e.cursor(
        exports.IterMode.IncludeAnonymous |
          exports.IterMode.IgnoreMounts |
          exports.IterMode.ExcludeBuffers,
      )));
  }
  moveTo(e) {
    let { cursor: t } = this,
      r = e - this.offset;
    for (; !this.done && t.from < r;)
      if (!(
        t.to >= r &&
        t.enter(
          r,
          1,
          exports.IterMode.IncludeAnonymous |
            exports.IterMode.IgnoreMounts |
            exports.IterMode.IgnoreOverlays |
            exports.IterMode.ExcludeBuffers,
        )
      ))
        if (t.to <= r) t.next(!1) || (this.done = !0);
        else break;
  }
  hasNode(e) {
    if (
      (this.moveTo(e.from),
      !this.done && this.cursor.from + this.offset == e.from && this.cursor.tree)
    )
      for (let t = this.cursor.tree; ;) {
        if (t == e.tree) return !0;
        if (t.children.length && t.positions[0] == 0 && t.children[0] instanceof Tree)
          t = t.children[0];
        else break;
      }
    return !1;
  }
}
function fragEnd(l) {
  let e = l.tree.prop(stoppedInner);
  return e == null ? l.to : Math.min(l.to, e - l.offset);
}
class FragmentCursor {
  constructor(e) {
    if (((this.fragments = e), (this.curTo = 0), (this.fragI = 0), e.length)) {
      let t = (this.curFrag = e[0]);
      ((this.curTo = fragEnd(t)), (this.inner = new StructureCursor(t.tree, -t.offset)));
    } else this.curFrag = this.inner = null;
  }
  hasNode(e) {
    for (; this.curFrag && e.from >= this.curTo;) this.nextFrag();
    return (
      this.curFrag &&
      this.curFrag.from <= e.from &&
      this.curTo >= e.to &&
      this.inner.hasNode(e)
    );
  }
  nextFrag() {
    if ((this.fragI++, this.fragI == this.fragments.length)) this.curFrag = this.inner = null;
    else {
      let e = (this.curFrag = this.fragments[this.fragI]);
      ((this.curTo = fragEnd(e)), (this.inner = new StructureCursor(e.tree, -e.offset)));
    }
  }
  findMounts(e, t) {
    var r;
    let n = [];
    if (this.inner) {
      this.inner.cursor.moveTo(e, 1);
      for (let i = this.inner.cursor.node; i; i = i.parent) {
        let s = (r = i.tree) === null || r === void 0 ? void 0 : r.prop(NodeProp.mounted);
        if (s && s.parser == t)
          for (let o = this.fragI; o < this.fragments.length; o++) {
            let f = this.fragments[o];
            if (f.from >= i.to) break;
            f.tree == this.curFrag.tree &&
              n.push({
                frag: f,
                pos: i.from - f.offset,
                mount: s,
              });
          }
      }
    }
    return n;
  }
}
function punchRanges(l, e) {
  let t = null,
    r = e;
  for (let n = 1, i = 0; n < l.length; n++) {
    let s = l[n - 1].to,
      o = l[n].from;
    for (; i < r.length; i++) {
      let f = r[i];
      if (f.from >= o) break;
      f.to <= s ||
        (t || (r = t = e.slice()),
        f.from < s
          ? ((t[i] = new Range(f.from, s)),
            f.to > o && t.splice(i + 1, 0, new Range(o, f.to)))
          : f.to > o
            ? (t[i--] = new Range(o, f.to))
            : t.splice(i--, 1));
    }
  }
  return r;
}
function findCoverChanges(l, e, t, r) {
  let n = 0,
    i = 0,
    s = !1,
    o = !1,
    f = -1e9,
    c = [];
  for (;;) {
    let a = n == l.length ? 1e9 : s ? l[n].to : l[n].from,
      u = i == e.length ? 1e9 : o ? e[i].to : e[i].from;
    if (s != o) {
      let h = Math.max(f, t),
        m = Math.min(a, u, r);
      h < m && c.push(new Range(h, m));
    }
    if (((f = Math.min(a, u)), f == 1e9)) break;
    (a == f && (s ? ((s = !1), n++) : (s = !0)), u == f && (o ? ((o = !1), i++) : (o = !0)));
  }
  return c;
}
function enterFragments(l, e) {
  let t = [];
  for (let { pos: r, mount: n, frag: i } of l) {
    let s = r + (n.overlay ? n.overlay[0].from : 0),
      o = s + n.tree.length,
      f = Math.max(i.from, s),
      c = Math.min(i.to, o);
    if (n.overlay) {
      let a = n.overlay.map((h) => new Range(h.from + r, h.to + r)),
        u = findCoverChanges(e, a, f, c);
      for (let h = 0, m = f; ; h++) {
        let x = h == u.length,
          M = x ? c : u[h].from;
        if (
          (M > m &&
            t.push(
              new TreeFragment(
                m,
                M,
                n.tree,
                -s,
                i.from >= m || i.openStart,
                i.to <= M || i.openEnd,
              ),
            ),
          x)
        )
          break;
        m = u[h].to;
      }
    } else
      t.push(
        new TreeFragment(
          f,
          c,
          n.tree,
          -s,
          i.from >= s || i.openStart,
          i.to <= o || i.openEnd,
        ),
      );
  }
  return t;
}
((exports.DefaultBufferLength = 1024),
  (exports.MountedTree = MountedTree),
  (exports.NodeProp = NodeProp),
  (exports.NodeSet = NodeSet),
  (exports.NodeType = NodeType),
  (exports.NodeWeakMap = NodeWeakMap),
  (exports.Parser = Parser),
  (exports.Tree = Tree),
  (exports.TreeBuffer = TreeBuffer),
  (exports.TreeCursor = TreeCursor),
  (exports.TreeFragment = TreeFragment),
  (exports.parseMixed = parseMixed));
