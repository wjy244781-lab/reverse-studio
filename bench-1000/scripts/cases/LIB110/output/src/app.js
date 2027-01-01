(function (M, b) {
  if (typeof exports == "object" && typeof module < "u")
    (b(module, require("@jridgewell/resolve-uri"), require("@jridgewell/sourcemap-codec")),
      (module.exports = w(module)));
  else if (typeof define == "function" && define.amd)
    define(["module", "@jridgewell/resolve-uri", "@jridgewell/sourcemap-codec"], function (
      h,
    ) {
      (b.apply(this, arguments), (h.exports = w(h)));
    });
  else {
    const h = {
      exports: {},
    };
    (b(h, M.resolveURI, M.sourcemapCodec),
      (M = typeof globalThis < "u" ? globalThis : M || self),
      (M.traceMapping = w(h)));
  }
  function w(h) {
    return "default" in h.exports ? h.exports.default : h.exports;
  }
})(this, function (M, b, w) {
  "use strict";

  var h = Object.create,
    N = Object.defineProperty,
    ve = Object.getOwnPropertyDescriptor,
    z = Object.getOwnPropertyNames,
    xe = Object.getPrototypeOf,
    Se = Object.prototype.hasOwnProperty,
    V = (e, n) =>
      function () {
        return (
          n ||
            (0, e[z(e)[0]])(
              (n = {
                exports: {},
              }).exports,
              n,
            ),
          n.exports
        );
      },
    Me = (e, n) => {
      for (var t in n)
        N(e, t, {
          get: n[t],
          enumerable: !0,
        });
    },
    W = (e, n, t, r) => {
      if ((n && typeof n == "object") || typeof n == "function")
        for (let s of z(n))
          !Se.call(e, s) &&
            s !== t &&
            N(e, s, {
              get: () => n[s],
              enumerable: !(r = ve(n, s)) || r.enumerable,
            });
      return e;
    },
    X = (e, n, t) => (
      (t = e != null ? h(xe(e)) : {}),
      W(
        n || !e || !e.__esModule
          ? N(t, "default", {
              value: e,
              enumerable: !0,
            })
          : t,
        e,
      )
    ),
    Oe = (e) =>
      W(
        N({}, "__esModule", {
          value: !0,
        }),
        e,
      ),
    Ee = V({
      "umd:@jridgewell/sourcemap-codec"(e, n) {
        n.exports = w;
      },
    }),
    me = V({
      "umd:@jridgewell/resolve-uri"(e, n) {
        n.exports = b;
      },
    }),
    Z = {};
  (Me(Z, {
    AnyMap: () => oe,
    FlattenMap: () => oe,
    GREATEST_LOWER_BOUND: () => C,
    LEAST_UPPER_BOUND: () => P,
    TraceMap: () => I,
    allGeneratedPositionsFor: () => Ae,
    decodedMap: () => Je,
    decodedMappings: () => E,
    eachMapping: () => Ge,
    encodedMap: () => Ke,
    encodedMappings: () => ue,
    generatedPositionFor: () => Fe,
    isIgnored: () => qe,
    originalPositionFor: () => De,
    presortedDecodedMap: () => fe,
    sourceContentFor: () => Be,
    traceSegment: () => Ue,
  }),
    (M.exports = Oe(Z)));
  var Q = X(Ee()),
    ye = X(me());
  function be(e) {
    if (!e) return "";
    const n = e.lastIndexOf("/");
    return e.slice(0, n + 1);
  }
  function we(e, n) {
    const t = be(e),
      r = n ? n + "/" : "";
    return (s) => (0, ye.default)(r + (s || ""), t);
  }
  var p = 0,
    U = 1,
    D = 2,
    F = 3,
    $ = 4,
    H = 1,
    Y = 2;
  function Pe(e, n) {
    const t = k(e, 0);
    if (t === e.length) return e;
    n || (e = e.slice());
    for (let r = t; r < e.length; r = k(e, r + 1)) e[r] = Le(e[r], n);
    return e;
  }
  function k(e, n) {
    for (let t = n; t < e.length; t++) if (!Ce(e[t])) return t;
    return e.length;
  }
  function Ce(e) {
    for (let n = 1; n < e.length; n++) if (e[n][p] < e[n - 1][p]) return !1;
    return !0;
  }
  function Le(e, n) {
    return (n || (e = e.slice()), e.sort(ee));
  }
  function ee(e, n) {
    return e[p] - n[p];
  }
  function Ne(e, n) {
    const t = n.map(() => []);
    for (let r = 0; r < e.length; r++) {
      const s = e[r];
      for (let o = 0; o < s.length; o++) {
        const c = s[o];
        if (c.length === 1) continue;
        const u = c[U],
          i = c[D],
          l = c[F],
          f = t[u];
        (f[i] || (f[i] = [])).push([l, r, c[p]]);
      }
    }
    for (let r = 0; r < t.length; r++) {
      const s = t[r];
      for (let o = 0; o < s.length; o++) {
        const c = s[o];
        c && c.sort(ee);
      }
    }
    return t;
  }
  var O = !1;
  function Ie(e, n, t, r) {
    for (; t <= r;) {
      const s = t + ((r - t) >> 1),
        o = e[s][p] - n;
      if (o === 0) return ((O = !0), s);
      o < 0 ? (t = s + 1) : (r = s - 1);
    }
    return ((O = !1), t - 1);
  }
  function ne(e, n, t) {
    for (let r = t + 1; r < e.length && e[r][p] === n; t = r++);
    return t;
  }
  function te(e, n, t) {
    for (let r = t - 1; r >= 0 && e[r][p] === n; t = r--);
    return t;
  }
  function re() {
    return {
      lastKey: -1,
      lastNeedle: -1,
      lastIndex: -1,
    };
  }
  function Re(e, n, t, r) {
    const { lastKey: s, lastNeedle: o, lastIndex: c } = t;
    let u = 0,
      i = e.length - 1;
    if (r === s) {
      if (n === o) return ((O = c !== -1 && e[c][p] === n), c);
      n >= o ? (u = c === -1 ? 0 : c) : (i = c);
    }
    return ((t.lastKey = r), (t.lastNeedle = n), (t.lastIndex = Ie(e, n, u, i)));
  }
  function A(e) {
    return typeof e == "string" ? JSON.parse(e) : e;
  }
  var oe = function (e, n) {
    const t = A(e);
    if (!("sections" in t)) return new I(t, n);
    const r = [],
      s = [],
      o = [],
      c = [],
      u = [];
    se(t, n, r, s, o, c, u, 0, 0, 1 / 0, 1 / 0);
    const i = {
      version: 3,
      file: t.file,
      names: c,
      sources: s,
      sourcesContent: o,
      mappings: r,
      ignoreList: u,
    };
    return fe(i);
  };
  function se(e, n, t, r, s, o, c, u, i, l, f) {
    const { sections: d } = e;
    for (let a = 0; a < d.length; a++) {
      const { map: g, offset: v } = d[a];
      let x = l,
        S = f;
      if (a + 1 < d.length) {
        const y = d[a + 1].offset;
        ((x = Math.min(l, u + y.line)),
          x === l ? (S = Math.min(f, i + y.column)) : x < l && (S = i + y.column));
      }
      je(g, n, t, r, s, o, c, u + v.line, i + v.column, x, S);
    }
  }
  function je(e, n, t, r, s, o, c, u, i, l, f) {
    const d = A(e);
    if ("sections" in d) return se(...arguments);
    const a = new I(d, n),
      g = r.length,
      v = o.length,
      x = E(a),
      { resolvedSources: S, sourcesContent: y, ignoreList: q } = a;
    if ((G(r, S), G(o, a.names), y)) G(s, y);
    else for (let _ = 0; _ < S.length; _++) s.push(null);
    if (q) for (let _ = 0; _ < q.length; _++) c.push(q[_] + g);
    for (let _ = 0; _ < x.length; _++) {
      const J = u + _;
      if (J > l) return;
      const ae = Te(t, J),
        Ve = _ === 0 ? i : 0,
        ge = x[_];
      for (let K = 0; K < ge.length; K++) {
        const m = ge[K],
          T = Ve + m[p];
        if (J === l && T >= f) return;
        if (m.length === 1) {
          ae.push([T]);
          continue;
        }
        const _e = g + m[U],
          he = m[D],
          pe = m[F];
        ae.push(m.length === 4 ? [T, _e, he, pe] : [T, _e, he, pe, v + m[$]]);
      }
    }
  }
  function G(e, n) {
    for (let t = 0; t < n.length; t++) e.push(n[t]);
  }
  function Te(e, n) {
    for (let t = e.length; t <= n; t++) e[t] = [];
    return e[n];
  }
  var ie = "`line` must be greater than 0 (lines start at line 1)",
    ce = "`column` must be greater than or equal to 0 (columns start at column 0)",
    P = -1,
    C = 1,
    I = class {
      constructor(e, n) {
        const t = typeof e == "string";
        if (!t && e._decodedMemo) return e;
        const r = A(e),
          { version: s, file: o, names: c, sourceRoot: u, sources: i, sourcesContent: l } = r;
        ((this.version = s),
          (this.file = o),
          (this.names = c || []),
          (this.sourceRoot = u),
          (this.sources = i),
          (this.sourcesContent = l),
          (this.ignoreList = r.ignoreList || r.x_google_ignoreList || void 0));
        const f = we(n, u);
        this.resolvedSources = i.map(f);
        const { mappings: d } = r;
        if (typeof d == "string") ((this._encoded = d), (this._decoded = void 0));
        else if (Array.isArray(d)) ((this._encoded = void 0), (this._decoded = Pe(d, t)));
        else
          throw r.sections
            ? new Error(
                "TraceMap passed sectioned source map, please use FlattenMap export instead",
              )
            : new Error(`invalid source map: ${JSON.stringify(r)}`);
        ((this._decodedMemo = re()),
          (this._bySources = void 0),
          (this._bySourceMemos = void 0));
      }
    };
  function We(e) {
    return e;
  }
  function ue(e) {
    var n, t;
    return (t = (n = e)._encoded) != null ? t : (n._encoded = (0, Q.encode)(e._decoded));
  }
  function E(e) {
    var n;
    return (n = e)._decoded || (n._decoded = (0, Q.decode)(e._encoded));
  }
  function Ue(e, n, t) {
    const r = E(e);
    if (n >= r.length) return null;
    const s = r[n],
      o = j(s, e._decodedMemo, n, t, C);
    return o === -1 ? null : s[o];
  }
  function De(e, n) {
    let { line: t, column: r, bias: s } = n;
    if ((t--, t < 0)) throw new Error(ie);
    if (r < 0) throw new Error(ce);
    const o = E(e);
    if (t >= o.length) return R(null, null, null, null);
    const c = o[t],
      u = j(c, e._decodedMemo, t, r, s || C);
    if (u === -1) return R(null, null, null, null);
    const i = c[u];
    if (i.length === 1) return R(null, null, null, null);
    const { names: l, resolvedSources: f } = e;
    return R(f[i[U]], i[D] + 1, i[F], i.length === 5 ? l[i[$]] : null);
  }
  function Fe(e, n) {
    const { source: t, line: r, column: s, bias: o } = n;
    return de(e, t, r, s, o || C, !1);
  }
  function Ae(e, n) {
    const { source: t, line: r, column: s, bias: o } = n;
    return de(e, t, r, s, o || P, !0);
  }
  function Ge(e, n) {
    const t = E(e),
      { names: r, resolvedSources: s } = e;
    for (let o = 0; o < t.length; o++) {
      const c = t[o];
      for (let u = 0; u < c.length; u++) {
        const i = c[u],
          l = o + 1,
          f = i[0];
        let d = null,
          a = null,
          g = null,
          v = null;
        (i.length !== 1 && ((d = s[i[1]]), (a = i[2] + 1), (g = i[3])),
          i.length === 5 && (v = r[i[4]]),
          n({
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
  function le(e, n) {
    const { sources: t, resolvedSources: r } = e;
    let s = t.indexOf(n);
    return (s === -1 && (s = r.indexOf(n)), s);
  }
  function Be(e, n) {
    const { sourcesContent: t } = e;
    if (t == null) return null;
    const r = le(e, n);
    return r === -1 ? null : t[r];
  }
  function qe(e, n) {
    const { ignoreList: t } = e;
    if (t == null) return !1;
    const r = le(e, n);
    return r === -1 ? !1 : t.includes(r);
  }
  function fe(e, n) {
    const t = new I(B(e, []), n);
    return ((t._decoded = e.mappings), t);
  }
  function Je(e) {
    return B(e, E(e));
  }
  function Ke(e) {
    return B(e, ue(e));
  }
  function B(e, n) {
    return {
      version: e.version,
      file: e.file,
      names: e.names,
      sourceRoot: e.sourceRoot,
      sources: e.sources,
      sourcesContent: e.sourcesContent,
      mappings: n,
      ignoreList: e.ignoreList || e.x_google_ignoreList,
    };
  }
  function R(e, n, t, r) {
    return {
      source: e,
      line: n,
      column: t,
      name: r,
    };
  }
  function L(e, n) {
    return {
      line: e,
      column: n,
    };
  }
  function j(e, n, t, r, s) {
    let o = Re(e, r, n, t);
    return (
      O ? (o = (s === P ? ne : te)(e, r, o)) : s === P && o++,
      o === -1 || o === e.length ? -1 : o
    );
  }
  function ze(e, n, t, r, s) {
    let o = j(e, n, t, r, C);
    if ((!O && s === P && o++, o === -1 || o === e.length)) return [];
    const c = O ? r : e[o][p];
    O || (o = te(e, c, o));
    const u = ne(e, c, o),
      i = [];
    for (; o <= u; o++) {
      const l = e[o];
      i.push(L(l[H] + 1, l[Y]));
    }
    return i;
  }
  function de(e, n, t, r, s, o) {
    var c, u;
    if ((t--, t < 0)) throw new Error(ie);
    if (r < 0) throw new Error(ce);
    const { sources: i, resolvedSources: l } = e;
    let f = i.indexOf(n);
    if ((f === -1 && (f = l.indexOf(n)), f === -1)) return o ? [] : L(null, null);
    const d = (c = e)._bySourceMemos || (c._bySourceMemos = i.map(re)),
      g = ((u = e)._bySources || (u._bySources = Ne(E(e), d)))[f][t];
    if (g == null) return o ? [] : L(null, null);
    const v = d[f];
    if (o) return ze(g, v, t, r, s);
    const x = j(g, v, t, r, s);
    if (x === -1) return L(null, null);
    const S = g[x];
    return L(S[H] + 1, S[Y]);
  }
});
