"use strict";

function countCol(n, t, s, e = 0, i = 0) {
  t == null && ((t = n.search(/[^\s\u00a0]/)), t == -1 && (t = n.length));
  let r = i;
  for (let h = e; h < t; h++) n.charCodeAt(h) == 9 ? (r += s - (r % s)) : r++;
  return r;
}
class StringStream {
  constructor(t, s, e, i) {
    ((this.string = t),
      (this.tabSize = s),
      (this.indentUnit = e),
      (this.overrideIndent = i),
      (this.pos = 0),
      (this.start = 0),
      (this.lastColumnPos = 0),
      (this.lastColumnValue = 0));
  }
  eol() {
    return this.pos >= this.string.length;
  }
  sol() {
    return this.pos == 0;
  }
  peek() {
    return this.string.charAt(this.pos) || void 0;
  }
  next() {
    if (this.pos < this.string.length) return this.string.charAt(this.pos++);
  }
  eat(t) {
    let s = this.string.charAt(this.pos),
      e;
    if (
      (typeof t == "string"
        ? (e = s == t)
        : (e = s && (t instanceof RegExp ? t.test(s) : t(s))),
      e)
    )
      return (++this.pos, s);
  }
  eatWhile(t) {
    let s = this.pos;
    for (; this.eat(t););
    return this.pos > s;
  }
  eatSpace() {
    let t = this.pos;
    for (; /[\s\u00a0]/.test(this.string.charAt(this.pos));) ++this.pos;
    return this.pos > t;
  }
  skipToEnd() {
    this.pos = this.string.length;
  }
  skipTo(t) {
    let s = this.string.indexOf(t, this.pos);
    if (s > -1) return ((this.pos = s), !0);
  }
  backUp(t) {
    this.pos -= t;
  }
  column() {
    return (
      this.lastColumnPos < this.start &&
        ((this.lastColumnValue = countCol(
          this.string,
          this.start,
          this.tabSize,
          this.lastColumnPos,
          this.lastColumnValue,
        )),
        (this.lastColumnPos = this.start)),
      this.lastColumnValue
    );
  }
  indentation() {
    var t;
    return (t = this.overrideIndent) !== null && t !== void 0
      ? t
      : countCol(this.string, null, this.tabSize);
  }
  match(t, s, e) {
    if (typeof t == "string") {
      let i = (h) => (e ? h.toLowerCase() : h),
        r = this.string.substr(this.pos, t.length);
      return i(r) == i(t) ? (s !== !1 && (this.pos += t.length), !0) : null;
    } else {
      let i = this.string.slice(this.pos).match(t);
      return i && i.index > 0 ? null : (i && s !== !1 && (this.pos += i[0].length), i);
    }
  }
  current() {
    return this.string.slice(this.start, this.pos);
  }
}
exports.StringStream = StringStream;
