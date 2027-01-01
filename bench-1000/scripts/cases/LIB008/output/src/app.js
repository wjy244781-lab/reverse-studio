"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports._call = _call),
  (exports._forceSetScope = _forceSetScope),
  (exports._getQueueContexts = _getQueueContexts),
  (exports._resyncKey = _resyncKey),
  (exports._resyncList = _resyncList),
  (exports._resyncParent = _resyncParent),
  (exports._resyncRemoved = _resyncRemoved),
  (exports.call = call),
  (exports.isDenylisted = isDenylisted),
  (exports.popContext = popContext),
  (exports.pushContext = pushContext),
  (exports.requeue = requeue),
  (exports.requeueComputedKeyAndDecorators = requeueComputedKeyAndDecorators),
  (exports.resync = resync),
  (exports.setContext = setContext),
  (exports.setKey = setKey),
  (exports.setScope = setScope),
  (exports.setup = setup),
  (exports.skip = skip),
  (exports.skipKey = skipKey),
  (exports.stop = stop),
  (exports.visit = visit));
var _traverseNode = require("../traverse-node.js"),
  _index = require("./index.js"),
  _removal = require("./removal.js"),
  t = require("@babel/types");
function call(e) {
  const s = this.opts;
  if ((this.debug(e), this.node && _call.call(this, s[e]))) return !0;
  if (this.node) {
    var i;
    return _call.call(this, (i = s[this.node.type]) == null ? void 0 : i[e]);
  }
  return !1;
}
function _call(e) {
  if (!e) return !1;
  for (const s of e) {
    if (!s) continue;
    const i = this.node;
    if (!i) return !0;
    const n = s.call(this.state, this, this.state);
    if (n && typeof n == "object" && typeof n.then == "function")
      throw new Error(
        "You appear to be using a plugin with an async traversal visitor, which your current version of Babel does not support. If you're using a published plugin, you may need to upgrade your @babel/core version.",
      );
    if (n) throw new Error(`Unexpected return value from visitor method ${s}`);
    if (this.node !== i || this._traverseFlags > 0) return !0;
  }
  return !1;
}
function isDenylisted() {
  var e;
  const s = (e = this.opts.denylist) != null ? e : this.opts.blacklist;
  return s?.includes(this.node.type);
}
exports.isBlacklisted = isDenylisted;
function restoreContext(e, s) {
  e.context !== s && ((e.context = s), (e.state = s.state), (e.opts = s.opts));
}
function visit() {
  var e, s;
  if (
    !this.node ||
    this.isDenylisted() ||
    ((e = (s = this.opts).shouldSkip) != null && e.call(s, this))
  )
    return !1;
  const i = this.context;
  return this.shouldSkip || call.call(this, "enter")
    ? (this.debug("Skip..."), this.shouldStop)
    : (restoreContext(this, i),
      this.debug("Recursing into..."),
      (this.shouldStop = (0, _traverseNode.traverseNode)(
        this.node,
        this.opts,
        this.scope,
        this.state,
        this,
        this.skipKeys,
      )),
      restoreContext(this, i),
      call.call(this, "exit"),
      this.shouldStop);
}
function skip() {
  this.shouldSkip = !0;
}
function skipKey(e) {
  (this.skipKeys == null && (this.skipKeys = {}), (this.skipKeys[e] = !0));
}
function stop() {
  this._traverseFlags |= _index.SHOULD_SKIP | _index.SHOULD_STOP;
}
function _forceSetScope() {
  var e;
  let s = this.parentPath;
  (((this.key === "key" || this.listKey === "decorators") && s.isMethod()) ||
    (this.key === "discriminant" && s.isSwitchStatement())) &&
    (s = s.parentPath);
  let i;
  for (; s && !i;) ((i = s.scope), (s = s.parentPath));
  ((this.scope = this.getScope(i)), (e = this.scope) == null || e.init());
}
function setScope() {
  var e, s;
  if ((e = this.opts) != null && e.noScope) return;
  let i = this.parentPath;
  (((this.key === "key" || this.listKey === "decorators") && i.isMethod()) ||
    (this.key === "discriminant" && i.isSwitchStatement())) &&
    (i = i.parentPath);
  let n;
  for (; i && !n;) {
    var o;
    if ((o = i.opts) != null && o.noScope) return;
    ((n = i.scope), (i = i.parentPath));
  }
  ((this.scope = this.getScope(n)), (s = this.scope) == null || s.init());
}
function setContext(e) {
  return (
    this.skipKeys != null && (this.skipKeys = {}),
    (this._traverseFlags = 0),
    e && ((this.context = e), (this.state = e.state), (this.opts = e.opts)),
    setScope.call(this),
    this
  );
}
function resync() {
  this.removed || (_resyncParent.call(this), _resyncList.call(this), _resyncKey.call(this));
}
function _resyncParent() {
  this.parentPath && (this.parent = this.parentPath.node);
}
function _resyncKey() {
  if (this.container && this.node !== this.container[this.key]) {
    if (Array.isArray(this.container)) {
      for (let e = 0; e < this.container.length; e++)
        if (this.container[e] === this.node) {
          setKey.call(this, e);
          return;
        }
    } else
      for (const e of Object.keys(this.container))
        if (this.container[e] === this.node) {
          setKey.call(this, e);
          return;
        }
    this.key = null;
  }
}
function _resyncList() {
  if (!this.parent || !this.inList) return;
  const e = this.parent[this.listKey];
  this.container !== e && (this.container = e || null);
}
function _resyncRemoved() {
  (this.key == null || !this.container || this.container[this.key] !== this.node) &&
    _removal._markRemoved.call(this);
}
function popContext() {
  (this.contexts.pop(),
    this.contexts.length > 0
      ? this.setContext(this.contexts[this.contexts.length - 1])
      : this.setContext(void 0));
}
function pushContext(e) {
  (this.contexts.push(e), this.setContext(e));
}
function setup(e, s, i, n) {
  ((this.listKey = i),
    (this.container = s),
    (this.parentPath = e || this.parentPath),
    setKey.call(this, n));
}
function setKey(e) {
  var s;
  ((this.key = e),
    (this.node = this.container[this.key]),
    (this.type = (s = this.node) == null ? void 0 : s.type));
}
function requeue(e = this) {
  if (e.removed) return;
  const s = this.contexts;
  for (const i of s) i.maybeQueue(e);
}
function requeueComputedKeyAndDecorators() {
  const { context: e, node: s } = this;
  if ((!t.isPrivate(s) && s.computed && e.maybeQueue(this.get("key")), s.decorators))
    for (const i of this.get("decorators")) e.maybeQueue(i);
}
function _getQueueContexts() {
  let e = this,
    s = this.contexts;
  for (; !s.length && ((e = e.parentPath), !!e);) s = e.contexts;
  return s;
}
