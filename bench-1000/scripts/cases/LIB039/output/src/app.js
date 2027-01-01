(function (p, f) {
  if (typeof exports == "object" && typeof module < "u")
    (f(module, require("@jridgewell/sourcemap-codec"), require("@jridgewell/trace-mapping")),
      (module.exports = d(module)));
  else if (typeof define == "function" && define.amd)
    define(["module", "@jridgewell/sourcemap-codec", "@jridgewell/trace-mapping"], function (
      c,
    ) {
      (f.apply(this, arguments), (c.exports = d(c)));
    });
  else {
    const c = {
      exports: {},
    };
    (f(c, p.sourcemapCodec, p.traceMapping),
      (p = typeof globalThis < "u" ? globalThis : p || self),
      (p.genMapping = d(c)));
  }
  function d(c) {
    return "default" in c.exports ? c.exports.default : c.exports;
  }
})(this, function (p, f, d) {
  "use strict";

  var c = Object.create,
    v = Object.defineProperty,
    F = Object.getOwnPropertyDescriptor,
    j = Object.getOwnPropertyNames,
    z = Object.getPrototypeOf,
    B = Object.prototype.hasOwnProperty,
    C = (n, e) =>
      function () {
        return (
          e ||
            (0, n[j(n)[0]])(
              (e = {
                exports: {},
              }).exports,
              e,
            ),
          e.exports
        );
      },
    H = (n, e) => {
      for (var t in e)
        v(n, t, {
          get: e[t],
          enumerable: !0,
        });
    },
    b = (n, e, t, r) => {
      if ((e && typeof e == "object") || typeof e == "function")
        for (let o of j(e))
          !B.call(n, o) &&
            o !== t &&
            v(n, o, {
              get: () => e[o],
              enumerable: !(r = F(e, o)) || r.enumerable,
            });
      return n;
    },
    E = (n, e, t) => (
      (t = n != null ? c(z(n)) : {}),
      b(
        e || !n || !n.__esModule
          ? v(t, "default", {
              value: n,
              enumerable: !0,
            })
          : t,
        n,
      )
    ),
    K = (n) =>
      b(
        v({}, "__esModule", {
          value: !0,
        }),
        n,
      ),
    Q = C({
      "umd:@jridgewell/sourcemap-codec"(n, e) {
        e.exports = f;
      },
    }),
    V = C({
      "umd:@jridgewell/trace-mapping"(n, e) {
        e.exports = d;
      },
    }),
    I = {};
  (H(I, {
    GenMapping: () => T,
    addMapping: () => $,
    addSegment: () => Z,
    allMappings: () => ie,
    fromMap: () => se,
    maybeAddMapping: () => ne,
    maybeAddSegment: () => ee,
    setIgnore: () => re,
    setSourceContent: () => te,
    toDecodedMap: () => G,
    toEncodedMap: () => oe,
  }),
    (p.exports = K(I)));
  var y = class {
    constructor() {
      ((this._indexes = {
        __proto__: null,
      }),
        (this.array = []));
    }
  };
  function fe(n) {
    return n;
  }
  function P(n, e) {
    return n._indexes[e];
  }
  function l(n, e) {
    const t = P(n, e);
    if (t !== void 0) return t;
    const { array: r, _indexes: o } = n,
      s = r.push(e);
    return (o[e] = s - 1);
  }
  function W(n, e) {
    const t = P(n, e);
    if (t === void 0) return;
    const { array: r, _indexes: o } = n;
    for (let s = t + 1; s < r.length; s++) {
      const i = r[s];
      ((r[s - 1] = i), o[i]--);
    }
    ((o[e] = void 0), r.pop());
  }
  var Y = E(Q()),
    L = E(V()),
    N = 0,
    A = 1,
    R = 2,
    D = 3,
    q = 4,
    U = -1,
    T = class {
      constructor({ file: n, sourceRoot: e } = {}) {
        ((this._names = new y()),
          (this._sources = new y()),
          (this._sourcesContent = []),
          (this._mappings = []),
          (this.file = n),
          (this.sourceRoot = e),
          (this._ignoreList = new y()));
      }
    };
  function de(n) {
    return n;
  }
  function Z(n, e, t, r, o, s, i, u) {
    return h(!1, n, e, t, r, o, s, i, u);
  }
  function $(n, e) {
    return X(!1, n, e);
  }
  var ee = (n, e, t, r, o, s, i, u) => h(!0, n, e, t, r, o, s, i, u),
    ne = (n, e) => X(!0, n, e);
  function te(n, e, t) {
    const { _sources: r, _sourcesContent: o } = n,
      s = l(r, e);
    o[s] = t;
  }
  function re(n, e, t = !0) {
    const { _sources: r, _sourcesContent: o, _ignoreList: s } = n,
      i = l(r, e);
    (i === o.length && (o[i] = null), t ? l(s, i) : W(s, i));
  }
  function G(n) {
    const { _mappings: e, _sources: t, _sourcesContent: r, _names: o, _ignoreList: s } = n;
    return (
      ae(e),
      {
        version: 3,
        file: n.file || void 0,
        names: o.array,
        sourceRoot: n.sourceRoot || void 0,
        sources: t.array,
        sourcesContent: r,
        mappings: e,
        ignoreList: s.array,
      }
    );
  }
  function oe(n) {
    const e = G(n);
    return Object.assign({}, e, {
      mappings: (0, Y.encode)(e.mappings),
    });
  }
  function se(n) {
    const e = new L.TraceMap(n),
      t = new T({
        file: e.file,
        sourceRoot: e.sourceRoot,
      });
    return (
      S(t._names, e.names),
      S(t._sources, e.sources),
      (t._sourcesContent = e.sourcesContent || e.sources.map(() => null)),
      (t._mappings = (0, L.decodedMappings)(e)),
      e.ignoreList && S(t._ignoreList, e.ignoreList),
      t
    );
  }
  function ie(n) {
    const e = [],
      { _mappings: t, _sources: r, _names: o } = n;
    for (let s = 0; s < t.length; s++) {
      const i = t[s];
      for (let u = 0; u < i.length; u++) {
        const a = i[u],
          w = {
            line: s + 1,
            column: a[N],
          };
        let x, g, M;
        (a.length !== 1 &&
          ((x = r.array[a[A]]),
          (g = {
            line: a[R] + 1,
            column: a[D],
          }),
          a.length === 5 && (M = o.array[a[q]])),
          e.push({
            generated: w,
            source: x,
            original: g,
            name: M,
          }));
      }
    }
    return e;
  }
  function h(n, e, t, r, o, s, i, u, a) {
    const { _mappings: w, _sources: x, _sourcesContent: g, _names: M } = e,
      _ = ue(w, t),
      O = ce(_, r);
    if (!o) return n && pe(_, O) ? void 0 : J(_, O, [r]);
    const m = l(x, o),
      k = u ? l(M, u) : U;
    if ((m === g.length && (g[m] = a ?? null), !(n && le(_, O, m, s, i, k))))
      return J(_, O, u ? [r, m, s, i, k] : [r, m, s, i]);
  }
  function ge(n) {}
  function ue(n, e) {
    for (let t = n.length; t <= e; t++) n[t] = [];
    return n[e];
  }
  function ce(n, e) {
    let t = n.length;
    for (let r = t - 1; r >= 0; t = r--) {
      const o = n[r];
      if (e >= o[N]) break;
    }
    return t;
  }
  function J(n, e, t) {
    for (let r = n.length; r > e; r--) n[r] = n[r - 1];
    n[e] = t;
  }
  function ae(n) {
    const { length: e } = n;
    let t = e;
    for (let r = t - 1; r >= 0 && !(n[r].length > 0); t = r, r--);
    t < e && (n.length = t);
  }
  function S(n, e) {
    for (let t = 0; t < e.length; t++) l(n, e[t]);
  }
  function pe(n, e) {
    return e === 0 ? !0 : n[e - 1].length === 1;
  }
  function le(n, e, t, r, o, s) {
    if (e === 0) return !1;
    const i = n[e - 1];
    return i.length === 1
      ? !1
      : t === i[A] && r === i[R] && o === i[D] && s === (i.length === 5 ? i[q] : U);
  }
  function X(n, e, t) {
    const { generated: r, source: o, original: s, name: i, content: u } = t;
    return o
      ? h(n, e, r.line - 1, r.column, o, s.line - 1, s.column, i, u)
      : h(n, e, r.line - 1, r.column, null, null, null, null, null);
  }
});
