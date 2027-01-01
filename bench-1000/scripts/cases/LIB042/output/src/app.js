import { encode as ce, decode as ue } from "@jridgewell/sourcemap-codec";
import le from "@jridgewell/resolve-uri";
function fe(e) {
  if (!e) return "";
  const t = e.lastIndexOf("/");
  return e.slice(0, t + 1);
}
function de(e, t) {
  const n = fe(e),
    o = t ? t + "/" : "";
  return (s) => le(o + (s || ""), n);
}
var _ = 0,
  A = 1,
  G = 2,
  D = 3,
  V = 4,
  X = 1,
  Z = 2;
function ae(e, t) {
  const n = q(e, 0);
  if (n === e.length) return e;
  t || (e = e.slice());
  for (let o = n; o < e.length; o = q(e, o + 1)) e[o] = he(e[o], t);
  return e;
}
function q(e, t) {
  for (let n = t; n < e.length; n++) if (!ge(e[n])) return n;
  return e.length;
}
function ge(e) {
  for (let t = 1; t < e.length; t++) if (e[t][_] < e[t - 1][_]) return !1;
  return !0;
}
function he(e, t) {
  return (t || (e = e.slice()), e.sort(Q));
}
function Q(e, t) {
  return e[_] - t[_];
}
function _e(e, t) {
  const n = t.map(() => []);
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      if (c.length === 1) continue;
      const u = c[A],
        i = c[G],
        l = c[D],
        f = n[u];
      (f[i] || (f[i] = [])).push([l, o, c[_]]);
    }
  }
  for (let o = 0; o < n.length; o++) {
    const s = n[o];
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      c && c.sort(Q);
    }
  }
  return n;
}
var m = !1;
function ve(e, t, n, o) {
  for (; n <= o;) {
    const s = n + ((o - n) >> 1),
      r = e[s][_] - t;
    if (r === 0) return ((m = !0), s);
    r < 0 ? (n = s + 1) : (o = s - 1);
  }
  return ((m = !1), n - 1);
}
function W(e, t, n) {
  for (let o = n + 1; o < e.length && e[o][_] === t; n = o++);
  return n;
}
function $(e, t, n) {
  for (let o = n - 1; o >= 0 && e[o][_] === t; n = o--);
  return n;
}
function H() {
  return {
    lastKey: -1,
    lastNeedle: -1,
    lastIndex: -1,
  };
}
function Se(e, t, n, o) {
  const { lastKey: s, lastNeedle: r, lastIndex: c } = n;
  let u = 0,
    i = e.length - 1;
  if (o === s) {
    if (t === r) return ((m = c !== -1 && e[c][_] === t), c);
    t >= r ? (u = c === -1 ? 0 : c) : (i = c);
  }
  return ((n.lastKey = o), (n.lastNeedle = t), (n.lastIndex = ve(e, t, u, i)));
}
function F(e) {
  return typeof e == "string" ? JSON.parse(e) : e;
}
var Y = function (e, t) {
  const n = F(e);
  if (!("sections" in n)) return new N(n, t);
  const o = [],
    s = [],
    r = [],
    c = [],
    u = [];
  k(n, t, o, s, r, c, u, 0, 0, 1 / 0, 1 / 0);
  const i = {
    version: 3,
    file: n.file,
    names: c,
    sources: s,
    sourcesContent: r,
    mappings: o,
    ignoreList: u,
  };
  return re(i);
};
function k(e, t, n, o, s, r, c, u, i, l, f) {
  const { sections: d } = e;
  for (let a = 0; a < d.length; a++) {
    const { map: g, offset: v } = d[a];
    let S = l,
      E = f;
    if (a + 1 < d.length) {
      const O = d[a + 1].offset;
      ((S = Math.min(l, u + O.line)),
        S === l ? (E = Math.min(f, i + O.column)) : S < l && (E = i + O.column));
    }
    Ee(g, t, n, o, s, r, c, u + v.line, i + v.column, S, E);
  }
}
function Ee(e, t, n, o, s, r, c, u, i, l, f) {
  const d = F(e);
  if ("sections" in d) return k(...arguments);
  const a = new N(d, t),
    g = o.length,
    v = r.length,
    S = x(a),
    { resolvedSources: E, sourcesContent: O, ignoreList: w } = a;
  if ((P(o, E), P(r, a.names), O)) P(s, O);
  else for (let h = 0; h < E.length; h++) s.push(null);
  if (w) for (let h = 0; h < w.length; h++) c.push(w[h] + g);
  for (let h = 0; h < S.length; h++) {
    const U = u + h;
    if (U > l) return;
    const B = Me(n, U),
      ie = h === 0 ? i : 0,
      p = S[h];
    for (let T = 0; T < p.length; T++) {
      const M = p[T],
        I = ie + M[_];
      if (U === l && I >= f) return;
      if (M.length === 1) {
        B.push([I]);
        continue;
      }
      const K = g + M[A],
        z = M[G],
        J = M[D];
      B.push(M.length === 4 ? [I, K, z, J] : [I, K, z, J, v + M[V]]);
    }
  }
}
function P(e, t) {
  for (let n = 0; n < t.length; n++) e.push(t[n]);
}
function Me(e, t) {
  for (let n = e.length; n <= t; n++) e[n] = [];
  return e[t];
}
var ee = "`line` must be greater than 0 (lines start at line 1)",
  ne = "`column` must be greater than or equal to 0 (columns start at column 0)",
  L = -1,
  y = 1,
  N = class {
    constructor(e, t) {
      const n = typeof e == "string";
      if (!n && e._decodedMemo) return e;
      const o = F(e),
        { version: s, file: r, names: c, sourceRoot: u, sources: i, sourcesContent: l } = o;
      ((this.version = s),
        (this.file = r),
        (this.names = c || []),
        (this.sourceRoot = u),
        (this.sources = i),
        (this.sourcesContent = l),
        (this.ignoreList = o.ignoreList || o.x_google_ignoreList || void 0));
      const f = de(t, u);
      this.resolvedSources = i.map(f);
      const { mappings: d } = o;
      if (typeof d == "string") ((this._encoded = d), (this._decoded = void 0));
      else if (Array.isArray(d)) ((this._encoded = void 0), (this._decoded = ae(d, n)));
      else
        throw o.sections
          ? new Error(
              "TraceMap passed sectioned source map, please use FlattenMap export instead",
            )
          : new Error(`invalid source map: ${JSON.stringify(o)}`);
      ((this._decodedMemo = H()), (this._bySources = void 0), (this._bySourceMemos = void 0));
    }
  };
function Te(e) {
  return e;
}
function te(e) {
  var t, n;
  return (n = (t = e)._encoded) != null ? n : (t._encoded = ce(e._decoded));
}
function x(e) {
  var t;
  return (t = e)._decoded || (t._decoded = ue(e._encoded));
}
function me(e, t, n) {
  const o = x(e);
  if (t >= o.length) return null;
  const s = o[t],
    r = R(s, e._decodedMemo, t, n, y);
  return r === -1 ? null : s[r];
}
function xe(e, t) {
  let { line: n, column: o, bias: s } = t;
  if ((n--, n < 0)) throw new Error(ee);
  if (o < 0) throw new Error(ne);
  const r = x(e);
  if (n >= r.length) return b(null, null, null, null);
  const c = r[n],
    u = R(c, e._decodedMemo, n, o, s || y);
  if (u === -1) return b(null, null, null, null);
  const i = c[u];
  if (i.length === 1) return b(null, null, null, null);
  const { names: l, resolvedSources: f } = e;
  return b(f[i[A]], i[G] + 1, i[D], i.length === 5 ? l[i[V]] : null);
}
function Oe(e, t) {
  const { source: n, line: o, column: s, bias: r } = t;
  return se(e, n, o, s, r || y, !1);
}
function Le(e, t) {
  const { source: n, line: o, column: s, bias: r } = t;
  return se(e, n, o, s, r || L, !0);
}
function ye(e, t) {
  const n = x(e),
    { names: o, resolvedSources: s } = e;
  for (let r = 0; r < n.length; r++) {
    const c = n[r];
    for (let u = 0; u < c.length; u++) {
      const i = c[u],
        l = r + 1,
        f = i[0];
      let d = null,
        a = null,
        g = null,
        v = null;
      (i.length !== 1 && ((d = s[i[1]]), (a = i[2] + 1), (g = i[3])),
        i.length === 5 && (v = o[i[4]]),
        t({
          generatedLine: l,
          generatedColumn: f,
          source: d,
          originalLine: a,
          originalColumn: g,
          name: v,
        }));
    }
  }
}
function oe(e, t) {
  const { sources: n, resolvedSources: o } = e;
  let s = n.indexOf(t);
  return (s === -1 && (s = o.indexOf(t)), s);
}
function Ce(e, t) {
  const { sourcesContent: n } = e;
  if (n == null) return null;
  const o = oe(e, t);
  return o === -1 ? null : n[o];
}
function Ie(e, t) {
  const { ignoreList: n } = e;
  if (n == null) return !1;
  const o = oe(e, t);
  return o === -1 ? !1 : n.includes(o);
}
function re(e, t) {
  const n = new N(j(e, []), t);
  return ((n._decoded = e.mappings), n);
}
function Ne(e) {
  return j(e, x(e));
}
function be(e) {
  return j(e, te(e));
}
function j(e, t) {
  return {
    version: e.version,
    file: e.file,
    names: e.names,
    sourceRoot: e.sourceRoot,
    sources: e.sources,
    sourcesContent: e.sourcesContent,
    mappings: t,
    ignoreList: e.ignoreList || e.x_google_ignoreList,
  };
}
function b(e, t, n, o) {
  return {
    source: e,
    line: t,
    column: n,
    name: o,
  };
}
function C(e, t) {
  return {
    line: e,
    column: t,
  };
}
function R(e, t, n, o, s) {
  let r = Se(e, o, t, n);
  return (
    m ? (r = (s === L ? W : $)(e, o, r)) : s === L && r++,
    r === -1 || r === e.length ? -1 : r
  );
}
function Re(e, t, n, o, s) {
  let r = R(e, t, n, o, y);
  if ((!m && s === L && r++, r === -1 || r === e.length)) return [];
  const c = m ? o : e[r][_];
  m || (r = $(e, c, r));
  const u = W(e, c, r),
    i = [];
  for (; r <= u; r++) {
    const l = e[r];
    i.push(C(l[X] + 1, l[Z]));
  }
  return i;
}
function se(e, t, n, o, s, r) {
  var c, u;
  if ((n--, n < 0)) throw new Error(ee);
  if (o < 0) throw new Error(ne);
  const { sources: i, resolvedSources: l } = e;
  let f = i.indexOf(t);
  if ((f === -1 && (f = l.indexOf(t)), f === -1)) return r ? [] : C(null, null);
  const d = (c = e)._bySourceMemos || (c._bySourceMemos = i.map(H)),
    g = ((u = e)._bySources || (u._bySources = _e(x(e), d)))[f][n];
  if (g == null) return r ? [] : C(null, null);
  const v = d[f];
  if (r) return Re(g, v, n, o, s);
  const S = R(g, v, n, o, s);
  if (S === -1) return C(null, null);
  const E = g[S];
  return C(E[X] + 1, E[Z]);
}
export {
  Y as AnyMap,
  Y as FlattenMap,
  y as GREATEST_LOWER_BOUND,
  L as LEAST_UPPER_BOUND,
  N as TraceMap,
  Le as allGeneratedPositionsFor,
  Ne as decodedMap,
  x as decodedMappings,
  ye as eachMapping,
  be as encodedMap,
  te as encodedMappings,
  Oe as generatedPositionFor,
  Ie as isIgnored,
  xe as originalPositionFor,
  re as presortedDecodedMap,
  Ce as sourceContentFor,
  me as traceSegment,
};
