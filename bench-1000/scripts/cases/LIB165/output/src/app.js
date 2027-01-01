"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.TokenMap = void 0));
var _t = require("@babel/types");
const { traverseFast, VISITOR_KEYS } = _t;
class TokenMap {
  constructor(e, t, s) {
    ((this._tokens = void 0),
      (this._source = void 0),
      (this._nodesToTokenIndexes = new Map()),
      (this._nodesOccurrencesCountCache = new Map()),
      (this._tokensCache = new Map()),
      (this._tokens = t),
      (this._source = s),
      traverseFast(e, (n) => {
        const i = this._getTokensIndexesOfNode(n);
        i.length > 0 && this._nodesToTokenIndexes.set(n, i);
      }),
      this._tokensCache.clear());
  }
  has(e) {
    return this._nodesToTokenIndexes.has(e);
  }
  getIndexes(e) {
    return this._nodesToTokenIndexes.get(e);
  }
  find(e, t) {
    const s = this._nodesToTokenIndexes.get(e);
    if (s)
      for (let n = 0; n < s.length; n++) {
        const i = s[n],
          r = this._tokens[i];
        if (t(r, i)) return r;
      }
    return null;
  }
  findLastIndex(e, t) {
    const s = this._nodesToTokenIndexes.get(e);
    if (s)
      for (let n = s.length - 1; n >= 0; n--) {
        const i = s[n],
          r = this._tokens[i];
        if (t(r, i)) return i;
      }
    return -1;
  }
  findMatching(e, t, s = 0) {
    const n = this._nodesToTokenIndexes.get(e);
    if (n) {
      typeof t == "number" && (t = String.fromCharCode(t));
      let i = 0;
      const r = s;
      if (r > 1) {
        const o = this._nodesOccurrencesCountCache.get(e);
        o?.test === t && o.count < r && ((i = o.i + 1), (s -= o.count + 1));
      }
      for (; i < n.length; i++) {
        const o = this._tokens[n[i]];
        if (this.matchesOriginal(o, t)) {
          if (s === 0)
            return (
              r > 0 &&
                this._nodesOccurrencesCountCache.set(e, {
                  test: t,
                  count: r,
                  i,
                }),
              o
            );
          s--;
        }
      }
    }
    return null;
  }
  matchesOriginal(e, t) {
    return e.end - e.start !== t.length
      ? !1
      : e.value != null
        ? e.value === t
        : this._source.startsWith(t, e.start);
  }
  startMatches(e, t) {
    const s = this._nodesToTokenIndexes.get(e);
    if (!s) return !1;
    const n = this._tokens[s[0]];
    return n.start !== e.start ? !1 : this.matchesOriginal(n, t);
  }
  endMatches(e, t) {
    const s = this._nodesToTokenIndexes.get(e);
    if (!s) return !1;
    const n = this._tokens[s[s.length - 1]];
    return n.end !== e.end ? !1 : this.matchesOriginal(n, t);
  }
  _getTokensIndexesOfNode(e) {
    var t;
    if (e.start == null || e.end == null) return [];
    const { first: s, last: n } = this._findTokensOfNode(e, 0, this._tokens.length - 1);
    let i = s;
    const r = childrenIterator(e);
    (e.type === "ExportNamedDeclaration" || e.type === "ExportDefaultDeclaration") &&
      ((t = e.declaration) == null ? void 0 : t.type) === "ClassDeclaration" &&
      r.next();
    const o = [];
    for (const l of r) {
      if (l == null || l.start == null || l.end == null) continue;
      const f = this._findTokensOfNode(l, i, n),
        d = f.first;
      for (let c = i; c < d; c++) o.push(c);
      i = f.last + 1;
    }
    for (let l = i; l <= n; l++) o.push(l);
    return o;
  }
  _findTokensOfNode(e, t, s) {
    const n = this._tokensCache.get(e);
    if (n) return n;
    const i = this._findFirstTokenOfNode(e.start, t, s),
      r = this._findLastTokenOfNode(e.end, i, s);
    return (
      this._tokensCache.set(e, {
        first: i,
        last: r,
      }),
      {
        first: i,
        last: r,
      }
    );
  }
  _findFirstTokenOfNode(e, t, s) {
    for (; t <= s;) {
      const n = (s + t) >> 1;
      if (e < this._tokens[n].start) s = n - 1;
      else if (e > this._tokens[n].start) t = n + 1;
      else return n;
    }
    return t;
  }
  _findLastTokenOfNode(e, t, s) {
    for (; t <= s;) {
      const n = (s + t) >> 1;
      if (e < this._tokens[n].end) s = n - 1;
      else if (e > this._tokens[n].end) t = n + 1;
      else return n;
    }
    return s;
  }
}
exports.TokenMap = TokenMap;
function* childrenIterator(a) {
  if (a.type === "TemplateLiteral") {
    yield a.quasis[0];
    for (let t = 1; t < a.quasis.length; t++) (yield a.expressions[t - 1], yield a.quasis[t]);
    return;
  }
  const e = VISITOR_KEYS[a.type];
  for (const t of e) {
    const s = a[t];
    s && (Array.isArray(s) ? yield* s : yield s);
  }
}
