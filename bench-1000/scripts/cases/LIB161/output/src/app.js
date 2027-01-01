(function (ae) {
  function se() {
    var he = ae();
    return he.default || he;
  }
  if (typeof exports == "object" && typeof module == "object") module.exports = se();
  else if (typeof define == "function" && define.amd) define(se);
  else {
    var Ne =
      typeof globalThis < "u"
        ? globalThis
        : typeof global < "u"
          ? global
          : typeof self < "u"
            ? self
            : this || {};
    Ne.prettier = se();
  }
})(function () {
  "use strict";

  var ae = Object.defineProperty,
    se = Object.getOwnPropertyDescriptor,
    Ne = Object.getOwnPropertyNames,
    he = Object.prototype.hasOwnProperty,
    Te = (e, u) => {
      for (var t in u)
        ae(e, t, {
          get: u[t],
          enumerable: !0,
        });
    },
    Mt = (e, u, t, r) => {
      if ((u && typeof u == "object") || typeof u == "function")
        for (let n of Ne(u))
          !he.call(e, n) &&
            n !== t &&
            ae(e, n, {
              get: () => u[n],
              enumerable: !(r = se(u, n)) || r.enumerable,
            });
      return e;
    },
    Rt = (e) =>
      Mt(
        ae({}, "__esModule", {
          value: !0,
        }),
        e,
      ),
    au = {};
  Te(au, {
    __debug: () => Hi,
    check: () => Ji,
    doc: () => Ot,
    format: () => Lt,
    formatWithCursor: () => jt,
    getSupportInfo: () => Gi,
    util: () => _t,
    version: () => yi,
  });
  var le =
      (e, u) =>
      (t, r, ...n) =>
        t | 1 && r == null ? void 0 : (u.call(r) ?? r[e]).apply(r, n),
    Vt =
      String.prototype.replaceAll ??
      function (e, u) {
        return e.global ? this.replace(e, u) : this.split(e).join(u);
      },
    Wt = le("replaceAll", function () {
      if (typeof this == "string") return Vt;
    }),
    Ce = Wt,
    zt = class {
      diff(e, u, t = {}) {
        let r;
        typeof t == "function" ? ((r = t), (t = {})) : "callback" in t && (r = t.callback);
        let n = this.castInput(e, t),
          D = this.castInput(u, t),
          i = this.removeEmpty(this.tokenize(n, t)),
          a = this.removeEmpty(this.tokenize(D, t));
        return this.diffWithOptionsObj(i, a, t, r);
      }
      diffWithOptionsObj(e, u, t, r) {
        var n;
        let D = (C) => {
            if (((C = this.postProcess(C, t)), r)) {
              setTimeout(function () {
                r(C);
              }, 0);
              return;
            } else return C;
          },
          i = u.length,
          a = e.length,
          o = 1,
          s = i + a;
        t.maxEditLength != null && (s = Math.min(s, t.maxEditLength));
        let l = (n = t.timeout) !== null && n !== void 0 ? n : 1 / 0,
          f = Date.now() + l,
          c = [
            {
              oldPos: -1,
              lastComponent: void 0,
            },
          ],
          p = this.extractCommon(c[0], u, e, 0, t);
        if (c[0].oldPos + 1 >= a && p + 1 >= i)
          return D(this.buildValues(c[0].lastComponent, u, e));
        let F = -1 / 0,
          h = 1 / 0,
          d = () => {
            for (let C = Math.max(F, -o); C <= Math.min(h, o); C += 2) {
              let m,
                y = c[C - 1],
                g = c[C + 1];
              y && (c[C - 1] = void 0);
              let b = !1;
              if (g) {
                let S = g.oldPos - C;
                b = g && 0 <= S && S < i;
              }
              let A = y && y.oldPos + 1 < a;
              if (!b && !A) {
                c[C] = void 0;
                continue;
              }
              if (
                (!A || (b && y.oldPos < g.oldPos)
                  ? (m = this.addToPath(g, !0, !1, 0, t))
                  : (m = this.addToPath(y, !1, !0, 1, t)),
                (p = this.extractCommon(m, u, e, C, t)),
                m.oldPos + 1 >= a && p + 1 >= i)
              )
                return D(this.buildValues(m.lastComponent, u, e)) || !0;
              ((c[C] = m),
                m.oldPos + 1 >= a && (h = Math.min(h, C - 1)),
                p + 1 >= i && (F = Math.max(F, C + 1)));
            }
            o++;
          };
        if (r)
          (function C() {
            setTimeout(function () {
              if (o > s || Date.now() > f) return r(void 0);
              d() || C();
            }, 0);
          })();
        else
          for (; o <= s && Date.now() <= f;) {
            let C = d();
            if (C) return C;
          }
      }
      addToPath(e, u, t, r, n) {
        let D = e.lastComponent;
        return D && !n.oneChangePerToken && D.added === u && D.removed === t
          ? {
              oldPos: e.oldPos + r,
              lastComponent: {
                count: D.count + 1,
                added: u,
                removed: t,
                previousComponent: D.previousComponent,
              },
            }
          : {
              oldPos: e.oldPos + r,
              lastComponent: {
                count: 1,
                added: u,
                removed: t,
                previousComponent: D,
              },
            };
      }
      extractCommon(e, u, t, r, n) {
        let D = u.length,
          i = t.length,
          a = e.oldPos,
          o = a - r,
          s = 0;
        for (; o + 1 < D && a + 1 < i && this.equals(t[a + 1], u[o + 1], n);)
          (o++,
            a++,
            s++,
            n.oneChangePerToken &&
              (e.lastComponent = {
                count: 1,
                previousComponent: e.lastComponent,
                added: !1,
                removed: !1,
              }));
        return (
          s &&
            !n.oneChangePerToken &&
            (e.lastComponent = {
              count: s,
              previousComponent: e.lastComponent,
              added: !1,
              removed: !1,
            }),
          (e.oldPos = a),
          o
        );
      }
      equals(e, u, t) {
        return t.comparator
          ? t.comparator(e, u)
          : e === u || (!!t.ignoreCase && e.toLowerCase() === u.toLowerCase());
      }
      removeEmpty(e) {
        let u = [];
        for (let t = 0; t < e.length; t++) e[t] && u.push(e[t]);
        return u;
      }
      castInput(e, u) {
        return e;
      }
      tokenize(e, u) {
        return Array.from(e);
      }
      join(e) {
        return e.join("");
      }
      postProcess(e, u) {
        return e;
      }
      get useLongestToken() {
        return !1;
      }
      buildValues(e, u, t) {
        let r = [],
          n;
        for (; e;)
          (r.push(e), (n = e.previousComponent), delete e.previousComponent, (e = n));
        r.reverse();
        let D = r.length,
          i = 0,
          a = 0,
          o = 0;
        for (; i < D; i++) {
          let s = r[i];
          if (s.removed) ((s.value = this.join(t.slice(o, o + s.count))), (o += s.count));
          else {
            if (!s.added && this.useLongestToken) {
              let l = u.slice(a, a + s.count);
              ((l = l.map(function (f, c) {
                let p = t[o + c];
                return p.length > f.length ? p : f;
              })),
                (s.value = this.join(l)));
            } else s.value = this.join(u.slice(a, a + s.count));
            ((a += s.count), s.added || (o += s.count));
          }
        }
        return r;
      }
    },
    Kt = class extends zt {
      tokenize(e) {
        return e.slice();
      }
      join(e) {
        return e;
      }
      removeEmpty(e) {
        return e;
      }
    },
    Ut = new Kt();
  function qt(e, u, t) {
    return Ut.diff(e, u, t);
  }
  var Jt = () => {},
    U = Jt,
    su = "cr",
    lu = "crlf",
    Gt = "lf",
    Ht = Gt,
    Oe = "\r",
    cu = `\r
`,
    Ee = `
`,
    Yt = Ee;
  function Xt(e) {
    let u = e.indexOf(Oe);
    return u !== -1 ? (e.charAt(u + 1) === Ee ? lu : su) : Ht;
  }
  function _e(e) {
    return e === su ? Oe : e === lu ? cu : Yt;
  }
  var Zt = new Map([
    [Ee, /\n/g],
    [Oe, /\r/g],
    [cu, /\r\n/g],
  ]);
  function fu(e, u) {
    let t = Zt.get(u);
    return e.match(t)?.length ?? 0;
  }
  var Qt = /\r\n?/g;
  function er(e) {
    return Ce(0, e, Qt, Ee);
  }
  var me = Symbol.for("comments");
  function ur(e) {
    return this[e < 0 ? this.length + e : e];
  }
  var tr = le("at", function () {
      if (Array.isArray(this) || typeof this == "string") return ur;
    }),
    v = tr,
    Y = "string",
    j = "array",
    q = "cursor",
    L = "indent",
    $ = "align",
    M = "trim",
    w = "group",
    T = "fill",
    k = "if-break",
    R = "indent-if-break",
    V = "line-suffix",
    W = "line-suffix-boundary",
    B = "line",
    O = "label",
    x = "break-parent",
    Fu = new Set([q, L, $, M, w, T, k, R, V, W, B, O, x]);
  function rr(e) {
    let u = e.length;
    for (
      ;
      u > 0 &&
      (e[u - 1] === "\r" ||
        e[u - 1] ===
          `
`);
    )
      u--;
    return u < e.length ? e.slice(0, u) : e;
  }
  function Pe(e, u, t) {
    if (!e.has(u)) {
      let r = t(u);
      e.set(u, r);
    }
    return e.get(u);
  }
  function nr(e) {
    if (typeof e == "string") return Y;
    if (Array.isArray(e)) return j;
    if (!e) return;
    let { type: u } = e;
    if (Fu.has(u)) return u;
  }
  var X = nr,
    Dr = (e) =>
      new Intl.ListFormat("en-US", {
        type: "disjunction",
      }).format(e);
  function ir(e) {
    let u = e === null ? "null" : typeof e;
    if (u !== "string" && u !== "object")
      return `Unexpected doc '${u}', 
Expected it to be 'string' or 'object'.`;
    if (X(e)) throw new Error("doc is valid.");
    let t = Object.prototype.toString.call(e);
    if (t !== "[object Object]") return `Unexpected doc '${t}'.`;
    let r = Dr([...Fu].map((n) => `'${n}'`));
    return `Unexpected doc.type '${e.type}'.
Expected it to be ${r}.`;
  }
  var or = class extends Error {
      name = "InvalidDocError";
      constructor(e) {
        (super(ir(e)), (this.doc = e));
      }
    },
    te = or,
    pu = {};
  function ar(e, u, t, r) {
    let n = [e];
    for (; n.length > 0;) {
      let D = n.pop();
      if (D === pu) {
        t(n.pop());
        continue;
      }
      t && n.push(D, pu);
      let i = X(D);
      if (!i) throw new te(D);
      if (u?.(D) !== !1)
        switch (i) {
          case j:
          case T: {
            let a = i === j ? D : D.parts;
            for (let o = a.length, s = o - 1; s >= 0; --s) n.push(a[s]);
            break;
          }
          case k:
            n.push(D.flatContents, D.breakContents);
            break;
          case w:
            if (r && D.expandedStates)
              for (let a = D.expandedStates.length, o = a - 1; o >= 0; --o)
                n.push(D.expandedStates[o]);
            else n.push(D.contents);
            break;
          case $:
          case L:
          case R:
          case O:
          case V:
            n.push(D.contents);
            break;
          case Y:
          case q:
          case M:
          case W:
          case B:
          case x:
            break;
          default:
            throw new te(D);
        }
    }
  }
  var Ie = ar;
  function ge(e, u) {
    if (typeof e == "string") return u(e);
    let t = new Map();
    return r(e);
    function r(D) {
      return Pe(t, D, n);
    }
    function n(D) {
      switch (X(D)) {
        case j:
          return u(D.map(r));
        case T:
          return u({
            ...D,
            parts: D.parts.map(r),
          });
        case k:
          return u({
            ...D,
            breakContents: r(D.breakContents),
            flatContents: r(D.flatContents),
          });
        case w: {
          let { expandedStates: i, contents: a } = D;
          return (
            i ? ((i = i.map(r)), (a = i[0])) : (a = r(a)),
            u({
              ...D,
              contents: a,
              expandedStates: i,
            })
          );
        }
        case $:
        case L:
        case R:
        case O:
        case V:
          return u({
            ...D,
            contents: r(D.contents),
          });
        case Y:
        case q:
        case M:
        case W:
        case B:
        case x:
          return u(D);
        default:
          throw new te(D);
      }
    }
  }
  function je(e, u, t) {
    let r = t,
      n = !1;
    function D(i) {
      if (n) return !1;
      let a = u(i);
      a !== void 0 && ((n = !0), (r = a));
    }
    return (Ie(e, D), r);
  }
  function sr(e) {
    if ((e.type === w && e.break) || (e.type === B && e.hard) || e.type === x) return !0;
  }
  function lr(e) {
    return je(e, sr, !1);
  }
  function du(e) {
    if (e.length > 0) {
      let u = v(0, e, -1);
      !u.expandedStates && !u.break && (u.break = "propagated");
    }
    return null;
  }
  function cr(e) {
    let u = new Set(),
      t = [];
    function r(D) {
      if ((D.type === x && du(t), D.type === w)) {
        if ((t.push(D), u.has(D))) return !1;
        u.add(D);
      }
    }
    function n(D) {
      D.type === w && t.pop().break && du(t);
    }
    Ie(e, r, n, !0);
  }
  function fr(e) {
    return e.type === B && !e.hard ? (e.soft ? "" : " ") : e.type === k ? e.flatContents : e;
  }
  function Fr(e) {
    return ge(e, fr);
  }
  function hu(e) {
    for (e = [...e]; e.length >= 2 && v(0, e, -2).type === B && v(0, e, -1).type === x;)
      e.length -= 2;
    if (e.length > 0) {
      let u = ce(v(0, e, -1));
      e[e.length - 1] = u;
    }
    return e;
  }
  function ce(e) {
    switch (X(e)) {
      case L:
      case R:
      case w:
      case V:
      case O: {
        let u = ce(e.contents);
        return {
          ...e,
          contents: u,
        };
      }
      case k:
        return {
          ...e,
          breakContents: ce(e.breakContents),
          flatContents: ce(e.flatContents),
        };
      case T:
        return {
          ...e,
          parts: hu(e.parts),
        };
      case j:
        return hu(e);
      case Y:
        return rr(e);
      case $:
      case q:
      case M:
      case W:
      case B:
      case x:
        break;
      default:
        throw new te(e);
    }
    return e;
  }
  function Cu(e) {
    return ce(dr(e));
  }
  function pr(e) {
    switch (X(e)) {
      case T: {
        let { parts: u } = e;
        if (u.every((t) => t === "")) return "";
        if (u.length === 1) return u[0];
        break;
      }
      case w:
        if (!e.contents && !e.id && !e.break && !e.expandedStates) return "";
        if (
          e.contents.type === w &&
          e.contents.id === e.id &&
          e.contents.break === e.break &&
          e.contents.expandedStates === e.expandedStates
        )
          return e.contents;
        break;
      case $:
      case L:
      case R:
      case V:
        if (!e.contents) return "";
        break;
      case k:
        if (!e.flatContents && !e.breakContents) return "";
        break;
      case j: {
        let u = [];
        for (let t of e) {
          if (!t) continue;
          let [r, ...n] = Array.isArray(t) ? t : [t];
          (typeof r == "string" && typeof v(0, u, -1) == "string"
            ? (u[u.length - 1] += r)
            : u.push(r),
            u.push(...n));
        }
        return u.length === 0 ? "" : u.length === 1 ? u[0] : u;
      }
      case Y:
      case q:
      case M:
      case W:
      case B:
      case O:
      case x:
        break;
      default:
        throw new te(e);
    }
    return e;
  }
  function dr(e) {
    return ge(e, (u) => pr(u));
  }
  function hr(e, u = bu) {
    return ge(e, (t) =>
      typeof t == "string"
        ? vu(
            u,
            t.split(`
`),
          )
        : t,
    );
  }
  function Cr(e) {
    if (e.type === B) return !0;
  }
  function Er(e) {
    return je(e, Cr, !1);
  }
  function ye(e, u) {
    return e.type === O
      ? {
          ...e,
          contents: u(e.contents),
        }
      : u(e);
  }
  var _ = U,
    Eu = U,
    mr = U,
    gr = U;
  function ve(e) {
    return (
      _(e),
      {
        type: L,
        contents: e,
      }
    );
  }
  function re(e, u) {
    return (
      gr(e),
      _(u),
      {
        type: $,
        contents: u,
        n: e,
      }
    );
  }
  function yr(e) {
    return re(Number.NEGATIVE_INFINITY, e);
  }
  function mu(e) {
    return re(
      {
        type: "root",
      },
      e,
    );
  }
  function vr(e) {
    return re(-1, e);
  }
  function gu(e, u, t) {
    _(e);
    let r = e;
    if (u > 0) {
      for (let n = 0; n < Math.floor(u / t); ++n) r = ve(r);
      ((r = re(u % t, r)), (r = re(Number.NEGATIVE_INFINITY, r)));
    }
    return r;
  }
  var Be = {
      type: x,
    },
    Z = {
      type: q,
    };
  function Br(e) {
    return (
      mr(e),
      {
        type: T,
        parts: e,
      }
    );
  }
  function yu(e, u = {}) {
    return (
      _(e),
      Eu(u.expandedStates, !0),
      {
        type: w,
        id: u.id,
        contents: e,
        break: !!u.shouldBreak,
        expandedStates: u.expandedStates,
      }
    );
  }
  function Ar(e, u) {
    return yu(e[0], {
      ...u,
      expandedStates: e,
    });
  }
  function br(e, u = "", t = {}) {
    return (
      _(e),
      u !== "" && _(u),
      {
        type: k,
        breakContents: e,
        flatContents: u,
        groupId: t.groupId,
      }
    );
  }
  function wr(e, u) {
    return (
      _(e),
      {
        type: R,
        contents: e,
        groupId: u.groupId,
        negate: u.negate,
      }
    );
  }
  function vu(e, u) {
    (_(e), Eu(u));
    let t = [];
    for (let r = 0; r < u.length; r++) (r !== 0 && t.push(e), t.push(u[r]));
    return t;
  }
  function Sr(e, u) {
    return (
      _(u),
      e
        ? {
            type: O,
            label: e,
            contents: u,
          }
        : u
    );
  }
  var Bu = {
      type: B,
    },
    kr = {
      type: B,
      soft: !0,
    },
    Le = {
      type: B,
      hard: !0,
    },
    z = [Le, Be],
    Au = {
      type: B,
      hard: !0,
      literal: !0,
    },
    bu = [Au, Be];
  function $e(e) {
    return (
      _(e),
      {
        type: V,
        contents: e,
      }
    );
  }
  var xr = {
      type: W,
    },
    Nr = {
      type: M,
    };
  function K(e) {
    if (!e) return "";
    if (Array.isArray(e)) {
      let u = [];
      for (let t of e)
        if (Array.isArray(t)) u.push(...K(t));
        else {
          let r = K(t);
          r !== "" && u.push(r);
        }
      return u;
    }
    return e.type === k
      ? {
          ...e,
          breakContents: K(e.breakContents),
          flatContents: K(e.flatContents),
        }
      : e.type === w
        ? {
            ...e,
            contents: K(e.contents),
            expandedStates: e.expandedStates?.map(K),
          }
        : e.type === T
          ? {
              type: "fill",
              parts: e.parts.map(K),
            }
          : e.contents
            ? {
                ...e,
                contents: K(e.contents),
              }
            : e;
  }
  function Tr(e) {
    let u = Object.create(null),
      t = new Set();
    return r(K(e));
    function r(D, i, a) {
      if (typeof D == "string") return JSON.stringify(D);
      if (Array.isArray(D)) {
        let o = D.map(r).filter(Boolean);
        return o.length === 1 ? o[0] : `[${o.join(", ")}]`;
      }
      if (D.type === B) {
        let o = a?.[i + 1]?.type === x;
        return D.literal
          ? o
            ? "literalline"
            : "literallineWithoutBreakParent"
          : D.hard
            ? o
              ? "hardline"
              : "hardlineWithoutBreakParent"
            : D.soft
              ? "softline"
              : "line";
      }
      if (D.type === x)
        return a?.[i - 1]?.type === B && a[i - 1].hard ? void 0 : "breakParent";
      if (D.type === M) return "trim";
      if (D.type === L) return "indent(" + r(D.contents) + ")";
      if (D.type === $)
        return D.n === Number.NEGATIVE_INFINITY
          ? "dedentToRoot(" + r(D.contents) + ")"
          : D.n < 0
            ? "dedent(" + r(D.contents) + ")"
            : D.n.type === "root"
              ? "markAsRoot(" + r(D.contents) + ")"
              : "align(" + JSON.stringify(D.n) + ", " + r(D.contents) + ")";
      if (D.type === k)
        return (
          "ifBreak(" +
          r(D.breakContents) +
          (D.flatContents ? ", " + r(D.flatContents) : "") +
          (D.groupId
            ? (D.flatContents ? "" : ', ""') + `, { groupId: ${n(D.groupId)} }`
            : "") +
          ")"
        );
      if (D.type === R) {
        let o = [];
        (D.negate && o.push("negate: true"), D.groupId && o.push(`groupId: ${n(D.groupId)}`));
        let s = o.length > 0 ? `, { ${o.join(", ")} }` : "";
        return `indentIfBreak(${r(D.contents)}${s})`;
      }
      if (D.type === w) {
        let o = [];
        (D.break && D.break !== "propagated" && o.push("shouldBreak: true"),
          D.id && o.push(`id: ${n(D.id)}`));
        let s = o.length > 0 ? `, { ${o.join(", ")} }` : "";
        return D.expandedStates
          ? `conditionalGroup([${D.expandedStates.map((l) => r(l)).join(",")}]${s})`
          : `group(${r(D.contents)}${s})`;
      }
      if (D.type === T) return `fill([${D.parts.map((o) => r(o)).join(", ")}])`;
      if (D.type === V) return "lineSuffix(" + r(D.contents) + ")";
      if (D.type === W) return "lineSuffixBoundary";
      if (D.type === O) return `label(${JSON.stringify(D.label)}, ${r(D.contents)})`;
      if (D.type === q) return "cursor";
      throw new Error("Unknown doc type " + D.type);
    }
    function n(D) {
      if (typeof D != "symbol") return JSON.stringify(String(D));
      if (D in u) return u[D];
      let i = D.description || "symbol";
      for (let a = 0; ; a++) {
        let o = i + (a > 0 ? ` #${a}` : "");
        if (!t.has(o)) return (t.add(o), (u[D] = `Symbol.for(${JSON.stringify(o)})`));
      }
    }
  }
  var Or = () =>
      /[#*0-9]\uFE0F?\u20E3|[\xA9\xAE\u203C\u2049\u2122\u2139\u2194-\u2199\u21A9\u21AA\u231A\u231B\u2328\u23CF\u23ED-\u23EF\u23F1\u23F2\u23F8-\u23FA\u24C2\u25AA\u25AB\u25B6\u25C0\u25FB\u25FC\u25FE\u2600-\u2604\u260E\u2611\u2614\u2615\u2618\u2620\u2622\u2623\u2626\u262A\u262E\u262F\u2638-\u263A\u2640\u2642\u2648-\u2653\u265F\u2660\u2663\u2665\u2666\u2668\u267B\u267E\u267F\u2692\u2694-\u2697\u2699\u269B\u269C\u26A0\u26A7\u26AA\u26B0\u26B1\u26BD\u26BE\u26C4\u26C8\u26CF\u26D1\u26E9\u26F0-\u26F5\u26F7\u26F8\u26FA\u2702\u2708\u2709\u270F\u2712\u2714\u2716\u271D\u2721\u2733\u2734\u2744\u2747\u2757\u2763\u27A1\u2934\u2935\u2B05-\u2B07\u2B1B\u2B1C\u2B55\u3030\u303D\u3297\u3299]\uFE0F?|[\u261D\u270C\u270D](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?|[\u270A\u270B](?:\uD83C[\uDFFB-\uDFFF])?|[\u23E9-\u23EC\u23F0\u23F3\u25FD\u2693\u26A1\u26AB\u26C5\u26CE\u26D4\u26EA\u26FD\u2705\u2728\u274C\u274E\u2753-\u2755\u2795-\u2797\u27B0\u27BF\u2B50]|\u26D3\uFE0F?(?:\u200D\uD83D\uDCA5)?|\u26F9(?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|\u2764\uFE0F?(?:\u200D(?:\uD83D\uDD25|\uD83E\uDE79))?|\uD83C(?:[\uDC04\uDD70\uDD71\uDD7E\uDD7F\uDE02\uDE37\uDF21\uDF24-\uDF2C\uDF36\uDF7D\uDF96\uDF97\uDF99-\uDF9B\uDF9E\uDF9F\uDFCD\uDFCE\uDFD4-\uDFDF\uDFF5\uDFF7]\uFE0F?|[\uDF85\uDFC2\uDFC7](?:\uD83C[\uDFFB-\uDFFF])?|[\uDFC4\uDFCA](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDFCB\uDFCC](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDCCF\uDD8E\uDD91-\uDD9A\uDE01\uDE1A\uDE2F\uDE32-\uDE36\uDE38-\uDE3A\uDE50\uDE51\uDF00-\uDF20\uDF2D-\uDF35\uDF37-\uDF43\uDF45-\uDF4A\uDF4C-\uDF7C\uDF7E-\uDF84\uDF86-\uDF93\uDFA0-\uDFC1\uDFC5\uDFC6\uDFC8\uDFC9\uDFCF-\uDFD3\uDFE0-\uDFF0\uDFF8-\uDFFF]|\uDDE6\uD83C[\uDDE8-\uDDEC\uDDEE\uDDF1\uDDF2\uDDF4\uDDF6-\uDDFA\uDDFC\uDDFD\uDDFF]|\uDDE7\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEF\uDDF1-\uDDF4\uDDF6-\uDDF9\uDDFB\uDDFC\uDDFE\uDDFF]|\uDDE8\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDEE\uDDF0-\uDDF7\uDDFA-\uDDFF]|\uDDE9\uD83C[\uDDEA\uDDEC\uDDEF\uDDF0\uDDF2\uDDF4\uDDFF]|\uDDEA\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDED\uDDF7-\uDDFA]|\uDDEB\uD83C[\uDDEE-\uDDF0\uDDF2\uDDF4\uDDF7]|\uDDEC\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEE\uDDF1-\uDDF3\uDDF5-\uDDFA\uDDFC\uDDFE]|\uDDED\uD83C[\uDDF0\uDDF2\uDDF3\uDDF7\uDDF9\uDDFA]|\uDDEE\uD83C[\uDDE8-\uDDEA\uDDF1-\uDDF4\uDDF6-\uDDF9]|\uDDEF\uD83C[\uDDEA\uDDF2\uDDF4\uDDF5]|\uDDF0\uD83C[\uDDEA\uDDEC-\uDDEE\uDDF2\uDDF3\uDDF5\uDDF7\uDDFC\uDDFE\uDDFF]|\uDDF1\uD83C[\uDDE6-\uDDE8\uDDEE\uDDF0\uDDF7-\uDDFB\uDDFE]|\uDDF2\uD83C[\uDDE6\uDDE8-\uDDED\uDDF0-\uDDFF]|\uDDF3\uD83C[\uDDE6\uDDE8\uDDEA-\uDDEC\uDDEE\uDDF1\uDDF4\uDDF5\uDDF7\uDDFA\uDDFF]|\uDDF4\uD83C\uDDF2|\uDDF5\uD83C[\uDDE6\uDDEA-\uDDED\uDDF0-\uDDF3\uDDF7-\uDDF9\uDDFC\uDDFE]|\uDDF6\uD83C\uDDE6|\uDDF7\uD83C[\uDDEA\uDDF4\uDDF8\uDDFA\uDDFC]|\uDDF8\uD83C[\uDDE6-\uDDEA\uDDEC-\uDDF4\uDDF7-\uDDF9\uDDFB\uDDFD-\uDDFF]|\uDDF9\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDED\uDDEF-\uDDF4\uDDF7\uDDF9\uDDFB\uDDFC\uDDFF]|\uDDFA\uD83C[\uDDE6\uDDEC\uDDF2\uDDF3\uDDF8\uDDFE\uDDFF]|\uDDFB\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDEE\uDDF3\uDDFA]|\uDDFC\uD83C[\uDDEB\uDDF8]|\uDDFD\uD83C\uDDF0|\uDDFE\uD83C[\uDDEA\uDDF9]|\uDDFF\uD83C[\uDDE6\uDDF2\uDDFC]|\uDF44(?:\u200D\uD83D\uDFEB)?|\uDF4B(?:\u200D\uD83D\uDFE9)?|\uDFC3(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?|\uDFF3\uFE0F?(?:\u200D(?:\u26A7\uFE0F?|\uD83C\uDF08))?|\uDFF4(?:\u200D\u2620\uFE0F?|\uDB40\uDC67\uDB40\uDC62\uDB40(?:\uDC65\uDB40\uDC6E\uDB40\uDC67|\uDC73\uDB40\uDC63\uDB40\uDC74|\uDC77\uDB40\uDC6C\uDB40\uDC73)\uDB40\uDC7F)?)|\uD83D(?:[\uDC3F\uDCFD\uDD49\uDD4A\uDD6F\uDD70\uDD73\uDD76-\uDD79\uDD87\uDD8A-\uDD8D\uDDA5\uDDA8\uDDB1\uDDB2\uDDBC\uDDC2-\uDDC4\uDDD1-\uDDD3\uDDDC-\uDDDE\uDDE1\uDDE3\uDDE8\uDDEF\uDDF3\uDDFA\uDECB\uDECD-\uDECF\uDEE0-\uDEE5\uDEE9\uDEF0\uDEF3]\uFE0F?|[\uDC42\uDC43\uDC46-\uDC50\uDC66\uDC67\uDC6B-\uDC6D\uDC72\uDC74-\uDC76\uDC78\uDC7C\uDC83\uDC85\uDC8F\uDC91\uDCAA\uDD7A\uDD95\uDD96\uDE4C\uDE4F\uDEC0\uDECC](?:\uD83C[\uDFFB-\uDFFF])?|[\uDC6E-\uDC71\uDC73\uDC77\uDC81\uDC82\uDC86\uDC87\uDE45-\uDE47\uDE4B\uDE4D\uDE4E\uDEA3\uDEB4\uDEB5](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDD74\uDD90](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?|[\uDC00-\uDC07\uDC09-\uDC14\uDC16-\uDC25\uDC27-\uDC3A\uDC3C-\uDC3E\uDC40\uDC44\uDC45\uDC51-\uDC65\uDC6A\uDC79-\uDC7B\uDC7D-\uDC80\uDC84\uDC88-\uDC8E\uDC90\uDC92-\uDCA9\uDCAB-\uDCFC\uDCFF-\uDD3D\uDD4B-\uDD4E\uDD50-\uDD67\uDDA4\uDDFB-\uDE2D\uDE2F-\uDE34\uDE37-\uDE41\uDE43\uDE44\uDE48-\uDE4A\uDE80-\uDEA2\uDEA4-\uDEB3\uDEB7-\uDEBF\uDEC1-\uDEC5\uDED0-\uDED2\uDED5-\uDED9\uDEDC-\uDEDF\uDEEB\uDEEC\uDEF4-\uDEFC\uDFE0-\uDFEB\uDFF0]|\uDC08(?:\u200D\u2B1B)?|\uDC15(?:\u200D\uD83E\uDDBA)?|\uDC26(?:\u200D(?:\u2B1B|\uD83D\uDD25))?|\uDC3B(?:\u200D\u2744\uFE0F?)?|\uDC41\uFE0F?(?:\u200D\uD83D\uDDE8\uFE0F?)?|\uDC68(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDC68\uDC69]\u200D\uD83D(?:\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?)|[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?)|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFC-\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFD-\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFD\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFE]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?))?|\uDC69(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?[\uDC68\uDC69]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?|\uDC69\u200D\uD83D(?:\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?))|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFC-\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFC-\uDFFF])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB\uDFFD-\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFD-\uDFFF])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB-\uDFFD\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFD\uDFFF])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB-\uDFFE]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFE])))?))?|\uDD75(?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|\uDE2E(?:\u200D\uD83D\uDCA8)?|\uDE35(?:\u200D\uD83D\uDCAB)?|\uDE36(?:\u200D\uD83C\uDF2B\uFE0F?)?|\uDE42(?:\u200D[\u2194\u2195]\uFE0F?)?|\uDEB6(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?)|\uD83E(?:[\uDD0C\uDD0F\uDD18-\uDD1F\uDD30-\uDD34\uDD36\uDD77\uDDB5\uDDB6\uDDBB\uDDD2\uDDD3\uDDD5\uDEC3-\uDEC5\uDEF0\uDEF2-\uDEFA](?:\uD83C[\uDFFB-\uDFFF])?|[\uDD26\uDD35\uDD37-\uDD39\uDD3C-\uDD3E\uDDB8\uDDB9\uDDCD\uDDCF\uDDD4\uDDD6-\uDDDD](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDDDE\uDDDF](?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDD0D\uDD0E\uDD10-\uDD17\uDD20-\uDD25\uDD27-\uDD2F\uDD3A\uDD3F-\uDD45\uDD47-\uDD76\uDD78-\uDDB4\uDDB7\uDDBA\uDDBC-\uDDCC\uDDD0\uDDE0-\uDDFF\uDE70-\uDE7C\uDE80-\uDEC2\uDEC6\uDEC8\uDECC-\uDEDD\uDEDF-\uDEEB\uDEEF]|\uDDCE(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?|\uDDD1(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1|\uDDD1\u200D\uD83E\uDDD2(?:\u200D\uD83E\uDDD2)?|\uDDD2(?:\u200D\uD83E\uDDD2)?))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE])))?))?|\uDEF1(?:\uD83C(?:\uDFFB(?:\u200D\uD83E\uDEF2\uD83C[\uDFFC-\uDFFF])?|\uDFFC(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB\uDFFD-\uDFFF])?|\uDFFD(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])?|\uDFFE(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB-\uDFFD\uDFFF])?|\uDFFF(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB-\uDFFE])?))?)/g,
    _r = 12288,
    Pr = 65510,
    Ir = [12288, 12288, 65281, 65376, 65504, 65510],
    jr = 4352,
    Lr = 262141,
    wu = [
      4352, 4447, 8986, 8987, 9001, 9002, 9193, 9196, 9200, 9200, 9203, 9203, 9725, 9726,
      9748, 9749, 9776, 9783, 9800, 9811, 9855, 9855, 9866, 9871, 9875, 9875, 9889, 9889,
      9898, 9899, 9917, 9918, 9924, 9925, 9934, 9934, 9940, 9940, 9962, 9962, 9970, 9971,
      9973, 9973, 9978, 9978, 9981, 9981, 9989, 9989, 9994, 9995, 10024, 10024, 10060, 10060,
      10062, 10062, 10067, 10069, 10071, 10071, 10133, 10135, 10160, 10160, 10175, 10175,
      11035, 11036, 11088, 11088, 11093, 11093, 11904, 11929, 11931, 12019, 12032, 12245,
      12272, 12287, 12289, 12350, 12353, 12438, 12441, 12543, 12549, 12591, 12593, 12686,
      12688, 12773, 12783, 12830, 12832, 12871, 12880, 42124, 42128, 42182, 43360, 43388,
      44032, 55203, 63744, 64255, 65040, 65049, 65072, 65106, 65108, 65126, 65128, 65131,
      94176, 94180, 94192, 94198, 94208, 101594, 101631, 101664, 101760, 101874, 101888,
      102801, 102816, 102866, 110576, 110579, 110581, 110587, 110589, 110590, 110592, 110888,
      110898, 110898, 110928, 110930, 110933, 110933, 110948, 110952, 110960, 111355, 119552,
      119638, 119648, 119670, 126980, 126980, 127183, 127183, 127374, 127374, 127377, 127386,
      127406, 127406, 127488, 127490, 127504, 127547, 127552, 127560, 127568, 127569, 127584,
      127589, 127744, 127776, 127789, 127797, 127799, 127868, 127870, 127891, 127904, 127946,
      127951, 127955, 127968, 127984, 127988, 127988, 127992, 128062, 128064, 128064, 128066,
      128252, 128255, 128317, 128331, 128334, 128336, 128359, 128378, 128378, 128405, 128406,
      128420, 128420, 128507, 128591, 128640, 128709, 128716, 128716, 128720, 128722, 128725,
      128729, 128732, 128735, 128747, 128748, 128756, 128764, 128986, 128986, 128992, 129003,
      129008, 129008, 129292, 129338, 129340, 129349, 129351, 129535, 129648, 129660, 129664,
      129734, 129736, 129736, 129740, 129757, 129759, 129771, 129775, 129786, 131072, 196605,
      196608, 262141,
    ],
    Su = (e, u) => {
      let t = 0,
        r = Math.floor(e.length / 2) - 1;
      for (; t <= r;) {
        let n = Math.floor((t + r) / 2),
          D = n * 2;
        if (u < e[D]) r = n - 1;
        else if (u > e[D + 1]) t = n + 1;
        else return !0;
      }
      return !1;
    },
    ku = 19968,
    [$r, Mr] = Rr(wu);
  function Rr(e) {
    let u = e[0],
      t = e[1];
    for (let r = 0; r < e.length; r += 2) {
      let n = e[r],
        D = e[r + 1];
      if (ku >= n && ku <= D) return [n, D];
      D - n > t - u && ((u = n), (t = D));
    }
    return [u, t];
  }
  var Vr = (e) => (e < _r || e > Pr ? !1 : Su(Ir, e)),
    Wr = (e) => (e >= $r && e <= Mr ? !0 : e < jr || e > Lr ? !1 : Su(wu, e)),
    zr =
      /^(?:[\xA9\xAE\u203C\u2049\u2122\u2139\u2194-\u2199\u21A9\u21AA\u2328\u23CF\u23ED-\u23EF\u23F1\u23F2\u23F8-\u23FA\u24C2\u25AA\u25AB\u25B6\u25C0\u25FB\u25FC\u2600-\u2604\u260E\u2611\u2618\u2620\u2622\u2623\u2626\u262A\u262E\u262F\u2638-\u263A\u2640\u2642\u265F\u2660\u2663\u2665\u2666\u2668\u267B\u267E\u2692\u2694-\u2697\u2699\u269B\u269C\u26A0\u26A7\u26B0\u26B1\u26C8\u26CF\u26D1\u26D3\u26E9\u26F0\u26F1\u26F4\u26F7\u26F8\u2702\u2708\u2709\u270F\u2712\u2714\u2716\u271D\u2721\u2733\u2734\u2744\u2747\u2763\u2764\u27A1\u2934\u2935\u2B05-\u2B07]|\uD83C[\uDD70\uDD71\uDD7E\uDD7F\uDF21\uDF24-\uDF2C\uDF36\uDF7D\uDF96\uDF97\uDF99-\uDF9B\uDF9E\uDF9F\uDFCD\uDFCE\uDFD4-\uDFDF\uDFF3\uDFF5\uDFF7]|\uD83D[\uDC3F\uDC41\uDCFD\uDD49\uDD4A\uDD6F\uDD70\uDD73\uDD76-\uDD79\uDD87\uDD8A-\uDD8D\uDDA5\uDDA8\uDDB1\uDDB2\uDDBC\uDDC2-\uDDC4\uDDD1-\uDDD3\uDDDC-\uDDDE\uDDE1\uDDE3\uDDE8\uDDEF\uDDF3\uDDFA\uDECB\uDECD-\uDECF\uDEE0-\uDEE5\uDEE9\uDEF0\uDEF3])$/,
    Kr = (e) => zr.test(e),
    Ur = /[^\x20-\x7F]/,
    qr = /[\p{Nonspacing_Mark}\p{Enclosing_Mark}]/u;
  function Jr(e) {
    if (!e) return 0;
    if (!Ur.test(e)) return e.length;
    let u = 0;
    e = e.replace(Or(), (t) => ((u += Kr(t) ? 1 : 2), ""));
    for (let t of e) {
      let r = t.codePointAt(0);
      r <= 31 || (r >= 127 && r <= 159) || qr.test(t) || (u += Vr(r) || Wr(r) ? 2 : 1);
    }
    return u;
  }
  var Me = Jr,
    Gr = {
      type: 0,
    },
    Hr = {
      type: 1,
    },
    xu = {
      value: "",
      length: 0,
      queue: [],
      get root() {
        return xu;
      },
    };
  function Nu(e, u, t) {
    let r = u.type === 1 ? e.queue.slice(0, -1) : [...e.queue, u],
      n = "",
      D = 0,
      i = 0,
      a = 0;
    for (let F of r)
      switch (F.type) {
        case 0:
          (l(), t.useTabs ? o(1) : s(t.tabWidth));
          break;
        case 3: {
          let { string: h } = F;
          (l(), (n += h), (D += h.length));
          break;
        }
        case 2: {
          let { width: h } = F;
          ((i += 1), (a += h));
          break;
        }
        default:
          throw new Error(`Unexpected indent comment '${F.type}'.`);
      }
    return (
      c(),
      {
        ...e,
        value: n,
        length: D,
        queue: r,
      }
    );
    function o(F) {
      ((n += "	".repeat(F)), (D += t.tabWidth * F));
    }
    function s(F) {
      ((n += " ".repeat(F)), (D += F));
    }
    function l() {
      t.useTabs ? f() : c();
    }
    function f() {
      (i > 0 && o(i), p());
    }
    function c() {
      (a > 0 && s(a), p());
    }
    function p() {
      ((i = 0), (a = 0));
    }
  }
  function Yr(e, u, t) {
    if (!u) return e;
    if (u.type === "root")
      return {
        ...e,
        root: e,
      };
    if (u === Number.NEGATIVE_INFINITY) return e.root;
    let r;
    return (
      typeof u == "number"
        ? u < 0
          ? (r = Hr)
          : (r = {
              type: 2,
              width: u,
            })
        : (r = {
            type: 3,
            string: u,
          }),
      Nu(e, r, t)
    );
  }
  function Xr(e, u) {
    return Nu(e, Gr, u);
  }
  function Zr(e) {
    let u = 0;
    for (let t = e.length - 1; t >= 0; t--) {
      let r = e[t];
      if (r === " " || r === "	") u++;
      else break;
    }
    return u;
  }
  function Tu(e) {
    let u = Zr(e);
    return {
      text: u === 0 ? e : e.slice(0, e.length - u),
      count: u,
    };
  }
  var Qr = class {
      #u = [];
      #e = "";
      #r = 0;
      #n = [];
      #t = [];
      #D() {
        let e = this.#e;
        e !== "" && (this.#u.push(e), (this.#r += e.length), (this.#e = ""));
        for (let u of this.#t) this.#n.push(Math.min(u, this.#r));
        this.#t.length = 0;
      }
      markPosition() {
        if (this.#n.length + this.#t.length >= 2)
          throw new Error("There are too many 'cursor' in doc.");
        this.#t.push(this.#r + this.#e.length);
      }
      write(e) {
        this.#e += e;
      }
      trim() {
        let { text: e, count: u } = Tu(this.#e);
        return ((this.#e = e), this.#D(), u);
      }
      finish() {
        return (
          this.#D(),
          {
            text: this.#u.join(""),
            positions: this.#n,
          }
        );
      }
    },
    en = Qr,
    N = Symbol("MODE_BREAK"),
    P = Symbol("MODE_FLAT"),
    Re = Symbol("DOC_FILL_PRINTED_LENGTH");
  function Ae(e, u, t, r, n, D) {
    if (t === Number.POSITIVE_INFINITY) return !0;
    let i = u.length,
      a = !1,
      o = [e],
      s = "";
    for (; t >= 0;) {
      if (o.length === 0) {
        if (i === 0) return !0;
        o.push(u[--i]);
        continue;
      }
      let { mode: l, doc: f } = o.pop(),
        c = X(f);
      switch (c) {
        case Y:
          f && (a && ((s += " "), (t -= 1), (a = !1)), (s += f), (t -= Me(f)));
          break;
        case j:
        case T: {
          let p = c === j ? f : f.parts,
            F = f[Re] ?? 0;
          for (let h = p.length - 1; h >= F; h--)
            o.push({
              mode: l,
              doc: p[h],
            });
          break;
        }
        case L:
        case $:
        case R:
        case O:
          o.push({
            mode: l,
            doc: f.contents,
          });
          break;
        case M: {
          let { text: p, count: F } = Tu(s);
          ((s = p), (t += F));
          break;
        }
        case w: {
          if (D && f.break) return !1;
          let p = f.break ? N : l,
            F = f.expandedStates && p === N ? v(0, f.expandedStates, -1) : f.contents;
          o.push({
            mode: p,
            doc: F,
          });
          break;
        }
        case k: {
          let p =
            (f.groupId ? n[f.groupId] || P : l) === N ? f.breakContents : f.flatContents;
          p &&
            o.push({
              mode: l,
              doc: p,
            });
          break;
        }
        case B:
          if (l === N || f.hard) return !0;
          f.soft || (a = !0);
          break;
        case V:
          r = !0;
          break;
        case W:
          if (r) return !1;
          break;
      }
    }
    return !1;
  }
  function be(e, u) {
    let t = Object.create(null),
      r = u.printWidth,
      n = _e(u.endOfLine),
      D = 0,
      i = [
        {
          indent: xu,
          mode: N,
          doc: e,
        },
      ],
      a = !1,
      o = [],
      s = new en();
    for (cr(e); i.length > 0;) {
      let { indent: F, mode: h, doc: d } = i.pop();
      switch (X(d)) {
        case Y: {
          let C =
            n !==
            `
`
              ? Ce(
                  0,
                  d,
                  `
`,
                  n,
                )
              : d;
          C && (s.write(C), i.length > 0 && (D += Me(C)));
          break;
        }
        case j:
          for (let C = d.length - 1; C >= 0; C--)
            i.push({
              indent: F,
              mode: h,
              doc: d[C],
            });
          break;
        case q:
          s.markPosition();
          break;
        case L:
          i.push({
            indent: Xr(F, u),
            mode: h,
            doc: d.contents,
          });
          break;
        case $:
          i.push({
            indent: Yr(F, d.n, u),
            mode: h,
            doc: d.contents,
          });
          break;
        case M:
          D -= s.trim();
          break;
        case w: {
          let C = (function () {
            if (h === P && !a)
              return {
                indent: F,
                mode: d.break ? N : P,
                doc: d.contents,
              };
            a = !1;
            let m = r - D,
              y = o.length > 0,
              g = {
                indent: F,
                mode: P,
                doc: d.contents,
              };
            if (!d.break && Ae(g, i, m, y, t)) return g;
            if (!d.expandedStates)
              return {
                indent: F,
                mode: N,
                doc: d.contents,
              };
            if (!d.break)
              for (let b = 1; b < d.expandedStates.length - 1; b++) {
                let A = {
                  indent: F,
                  mode: P,
                  doc: d.expandedStates[b],
                };
                if (Ae(A, i, m, y, t)) return A;
              }
            return {
              indent: F,
              mode: N,
              doc: v(0, d.expandedStates, -1),
            };
          })();
          (i.push(C), d.id && (t[d.id] = C.mode));
          break;
        }
        case T: {
          let C = r - D,
            m = d[Re] ?? 0,
            { parts: y } = d,
            g = y.length - m;
          if (g === 0) break;
          let b = y[m + 0],
            A = y[m + 1],
            S = {
              indent: F,
              mode: P,
              doc: b,
            },
            oe = {
              indent: F,
              mode: N,
              doc: b,
            },
            iu = Ae(S, [], C, o.length > 0, t, !0);
          if (g === 1) {
            iu ? i.push(S) : i.push(oe);
            break;
          }
          let $t = {
              indent: F,
              mode: P,
              doc: A,
            },
            ou = {
              indent: F,
              mode: N,
              doc: A,
            };
          if (g === 2) {
            iu ? i.push($t, S) : i.push(ou, oe);
            break;
          }
          let Yi = y[m + 2],
            Xi = {
              indent: F,
              mode: h,
              doc: {
                ...d,
                [Re]: m + 2,
              },
            },
            Zi = Ae(
              {
                indent: F,
                mode: P,
                doc: [b, A, Yi],
              },
              [],
              C,
              o.length > 0,
              t,
              !0,
            );
          (i.push(Xi), Zi ? i.push($t, S) : iu ? i.push(ou, S) : i.push(ou, oe));
          break;
        }
        case k:
        case R: {
          let C = d.groupId ? t[d.groupId] : h;
          if (C === N) {
            let m = d.type === k ? d.breakContents : d.negate ? d.contents : ve(d.contents);
            m &&
              i.push({
                indent: F,
                mode: h,
                doc: m,
              });
          }
          if (C === P) {
            let m = d.type === k ? d.flatContents : d.negate ? ve(d.contents) : d.contents;
            m &&
              i.push({
                indent: F,
                mode: h,
                doc: m,
              });
          }
          break;
        }
        case V:
          o.push({
            indent: F,
            mode: h,
            doc: d.contents,
          });
          break;
        case W:
          o.length > 0 &&
            i.push({
              indent: F,
              mode: h,
              doc: Le,
            });
          break;
        case B:
          switch (h) {
            case P:
              if (!d.hard) {
                d.soft || (s.write(" "), (D += 1));
                break;
              }
              a = !0;
            case N:
              if (o.length > 0) {
                (i.push(
                  {
                    indent: F,
                    mode: h,
                    doc: d,
                  },
                  ...o.reverse(),
                ),
                  (o.length = 0));
                break;
              }
              d.literal
                ? (s.write(n),
                  (D = 0),
                  F.root && (F.root.value && s.write(F.root.value), (D = F.root.length)))
                : (s.trim(), s.write(n + F.value), (D = F.length));
              break;
          }
          break;
        case O:
          i.push({
            indent: F,
            mode: h,
            doc: d.contents,
          });
          break;
        case x:
          break;
        default:
          throw new te(d);
      }
      i.length === 0 && o.length > 0 && (i.push(...o.reverse()), (o.length = 0));
    }
    let { text: l, positions: f } = s.finish();
    if (f.length !== 2)
      return {
        formatted: l,
      };
    let [c, p] = f;
    return {
      formatted: l,
      cursorNodeStart: c,
      cursorNodeText: l.slice(c, p),
    };
  }
  var un = (e) => e.charAt(0) === "﻿",
    tn = (e) => "﻿" + e;
  function rn(e, u, t = 0) {
    let r = 0;
    for (let n = t; n < e.length; ++n) e[n] === "	" ? (r = r + u - (r % u)) : r++;
    return r;
  }
  var Ve = rn,
    nn = class {
      constructor(e) {
        this.stack = [e];
      }
      get key() {
        let { stack: e, siblings: u } = this;
        return v(0, e, u === null ? -2 : -4) ?? null;
      }
      get index() {
        return this.siblings === null ? null : v(0, this.stack, -2);
      }
      get node() {
        return v(0, this.stack, -1);
      }
      get parent() {
        return this.getNode(1);
      }
      get grandparent() {
        return this.getNode(2);
      }
      get isInArray() {
        return this.siblings !== null;
      }
      get siblings() {
        let { stack: e } = this,
          u = v(0, e, -3);
        return Array.isArray(u) ? u : null;
      }
      get next() {
        let { siblings: e } = this;
        return e === null ? null : e[this.index + 1];
      }
      get previous() {
        let { siblings: e } = this;
        return e === null ? null : e[this.index - 1];
      }
      get isFirst() {
        return this.index === 0;
      }
      get isLast() {
        let { siblings: e, index: u } = this;
        return e !== null && u === e.length - 1;
      }
      get isRoot() {
        return this.stack.length === 1;
      }
      get root() {
        return this.stack[0];
      }
      get ancestors() {
        return [...this.#e()];
      }
      getName() {
        let { stack: e } = this,
          { length: u } = e;
        return u > 1 ? v(0, e, -2) : null;
      }
      getValue() {
        return v(0, this.stack, -1);
      }
      getNode(e = 0) {
        let u = this.#u(e);
        return u === -1 ? null : this.stack[u];
      }
      getParentNode(e = 0) {
        return this.getNode(e + 1);
      }
      #u(e) {
        let { stack: u } = this;
        for (let t = u.length - 1; t >= 0; t -= 2)
          if (!Array.isArray(u[t]) && --e < 0) return t;
        return -1;
      }
      call(e, ...u) {
        let { stack: t } = this,
          { length: r } = t,
          n = v(0, t, -1);
        for (let D of u) ((n = n?.[D]), t.push(D, n));
        try {
          return e(this);
        } finally {
          t.length = r;
        }
      }
      callParent(e, u = 0) {
        let t = this.#u(u + 1),
          r = this.stack.splice(t + 1);
        try {
          return e(this);
        } finally {
          this.stack.push(...r);
        }
      }
      each(e, ...u) {
        let { stack: t } = this,
          { length: r } = t,
          n = v(0, t, -1);
        for (let D of u) ((n = n[D]), t.push(D, n));
        try {
          for (let D = 0; D < n.length; ++D)
            (t.push(D, n[D]), e(this, D, n), (t.length -= 2));
        } finally {
          t.length = r;
        }
      }
      map(e, ...u) {
        let t = [];
        return (
          this.each(
            (r, n, D) => {
              t[n] = e(r, n, D);
            },
            ...u,
          ),
          t
        );
      }
      match(...e) {
        let u = this.stack.length - 1,
          t = null,
          r = this.stack[u--];
        for (let n of e) {
          if (r === void 0) return !1;
          let D = null;
          if (
            (typeof t == "number" && ((D = t), (t = this.stack[u--]), (r = this.stack[u--])),
            n && !n(r, t, D))
          )
            return !1;
          ((t = this.stack[u--]), (r = this.stack[u--]));
        }
        return !0;
      }
      findAncestor(e) {
        for (let u of this.#e()) if (e(u)) return u;
      }
      hasAncestor(e) {
        for (let u of this.#e()) if (e(u)) return !0;
        return !1;
      }
      *#e() {
        let { stack: e } = this;
        for (let u = e.length - 3; u >= 0; u -= 2) {
          let t = e[u];
          Array.isArray(t) || (yield t);
        }
      }
    },
    Dn = nn;
  function on(e) {
    return Array.isArray(e) && e.length > 0;
  }
  var Ou = on;
  function an(e) {
    return e !== null && typeof e == "object";
  }
  var We = an;
  function fe(e) {
    return (u, t, r) => {
      if (t === !1) return !1;
      let n = !!r?.backwards,
        { length: D } = u,
        i = t;
      for (; i >= 0 && i < D;) {
        let a = u.charAt(i);
        if (e instanceof RegExp) {
          if (!e.test(a)) return i;
        } else if (!e.includes(a)) return i;
        n ? i-- : i++;
      }
      return i === -1 || i === D ? i : !1;
    };
  }
  var sn = fe(/\s/),
    J = fe(" 	"),
    _u = fe(",; 	"),
    Pu = fe(/[^\n\r]/),
    Iu = (e) =>
      e ===
        `
` ||
      e === "\r" ||
      e === "\u2028" ||
      e === "\u2029";
  function ln(e, u, t) {
    if (u === !1) return !1;
    let r = !!t?.backwards,
      n = e.charAt(u);
    if (r) {
      if (
        e.charAt(u - 1) === "\r" &&
        n ===
          `
`
      )
        return u - 2;
      if (Iu(n)) return u - 1;
    } else {
      if (
        n === "\r" &&
        e.charAt(u + 1) ===
          `
`
      )
        return u + 2;
      if (Iu(n)) return u + 1;
    }
    return u;
  }
  var Q = ln;
  function cn(e, u, t = {}) {
    let r = J(e, t.backwards ? u - 1 : u, t),
      n = Q(e, r, t);
    return r !== n;
  }
  var G = cn;
  function* we(e, u) {
    let { getVisitorKeys: t, filter: r = () => !0 } = u,
      n = (D) => We(D) && r(D);
    for (let D of t(e)) {
      let i = e[D];
      if (Array.isArray(i)) for (let a of i) n(a) && (yield a);
      else n(i) && (yield i);
    }
  }
  function* fn(e, u) {
    let t = [e];
    for (let r = 0; r < t.length; r++) {
      let n = t[r];
      for (let D of we(n, u)) (yield D, t.push(D));
    }
  }
  function Fn(e, u) {
    return we(e, u).next().done;
  }
  function pn(e, u, t) {
    let { filter: r } = t;
    if (!r) return [];
    let n,
      D = (
        t.getChildren?.(e, t) ?? [
          ...we(e, {
            getVisitorKeys: t.getVisitorKeys,
          }),
        ]
      ).flatMap((o) => (n ?? (n = [e, ...u]), r(o, n) ? [o] : ju(o, n, t))),
      { locStart: i, locEnd: a } = t;
    return (D.sort((o, s) => i(o) - i(s) || a(o) - a(s)), D);
  }
  function ju(e, u, t) {
    return Pe(t.cache, e, (r) => pn(r, u, t));
  }
  var Lu = ju;
  function dn(e) {
    let u = e.type || e.kind || "(unknown type)",
      t = String(
        e.name ||
          (e.id && (typeof e.id == "object" ? e.id.name : e.id)) ||
          (e.key && (typeof e.key == "object" ? e.key.name : e.key)) ||
          (e.value && (typeof e.value == "object" ? "" : String(e.value))) ||
          e.operator ||
          "",
      );
    return (t.length > 20 && (t = t.slice(0, 19) + "…"), u + (t ? " " + t : ""));
  }
  function ze(e, u) {
    return (
      (e.comments ?? (e.comments = [])).push(u),
      (u.printed = !1),
      (u.nodeDescription = dn(e)),
      !0
    );
  }
  function Fe(e, u) {
    return ((u.leading = !0), (u.trailing = !1), ze(e, u));
  }
  function ee(e, u, t) {
    return ((u.leading = !1), (u.trailing = !1), t && (u.marker = t), ze(e, u));
  }
  function pe(e, u) {
    return ((u.leading = !1), (u.trailing = !0), ze(e, u));
  }
  var $u = new WeakMap();
  function Mu(e, u, t, r, n = []) {
    let { locStart: D, locEnd: i } = t,
      a = D(u),
      o = i(u),
      s = Lu(e, n, {
        cache: $u,
        locStart: D,
        locEnd: i,
        getVisitorKeys: t.getVisitorKeys,
        filter: t.printer.canAttachComment,
        getChildren: t.printer.getCommentChildNodes,
      }),
      l,
      f,
      c = 0,
      p = s.length;
    for (; c < p;) {
      let F = (c + p) >> 1,
        h = s[F],
        d = D(h),
        C = i(h);
      if (d <= a && o <= C) return Mu(h, u, t, h, [h, ...n]);
      if (C <= a) {
        ((l = h), (c = F + 1));
        continue;
      }
      if (o <= d) {
        ((f = h), (p = F));
        continue;
      }
      throw new Error("Comment location overlaps with node location");
    }
    if (r?.type === "TemplateLiteral") {
      let { quasis: F } = r,
        h = Ue(F, u, t);
      (l && Ue(F, l, t) !== h && (l = null), f && Ue(F, f, t) !== h && (f = null));
    }
    return {
      enclosingNode: r,
      precedingNode: l,
      followingNode: f,
      ancestors: n,
    };
  }
  var Ke = () => !1;
  function hn(e, u) {
    let { comments: t } = e;
    if ((delete e.comments, !Ou(t) || !u.printer.canAttachComment)) return;
    let r = [],
      {
        printer: {
          features: { experimental_avoidAstMutation: n },
          handleComments: D = {},
        },
        originalText: i,
      } = u,
      { ownLine: a = Ke, endOfLine: o = Ke, remaining: s = Ke } = D,
      l = t.map((c, p) => ({
        ...Mu(e, c, u),
        comment: c,
        text: i,
        options: u,
        ast: e,
        isLastComment: t.length - 1 === p,
        placement: void 0,
      })),
      f = !n;
    for (let [c, p] of l.entries()) {
      let {
          comment: F,
          precedingNode: h,
          enclosingNode: d,
          followingNode: C,
          text: m,
          options: y,
          ast: g,
          isLastComment: b,
        } = p,
        A = Cn(m, y, l, c) ? "ownLine" : En(m, y, l, c) ? "endOfLine" : "remaining",
        S;
      if (
        (n ? ((p.placement = A), (S = [p])) : (S = [F, m, y, g, b]),
        f && ((F.enclosingNode = d), (F.precedingNode = h), (F.followingNode = C)),
        (F.placement = A),
        A === "ownLine")
      )
        a(...S) || (C ? Fe(C, F) : h ? pe(h, F) : ee(d || g, F));
      else if (A === "endOfLine") o(...S) || (h ? pe(h, F) : C ? Fe(C, F) : ee(d || g, F));
      else if (!s(...S))
        if (h && C) {
          let oe = r.length;
          (oe > 0 && r[oe - 1].followingNode !== C && Vu(r, y), r.push(p));
        } else h ? pe(h, F) : C ? Fe(C, F) : ee(d || g, F);
    }
    if ((Vu(r, u), f))
      for (let c of t)
        (delete c.precedingNode, delete c.enclosingNode, delete c.followingNode);
  }
  var Ru = (e) => !/[\S\n\u2028\u2029]/.test(e);
  function Cn(e, u, t, r) {
    let { comment: n, precedingNode: D } = t[r],
      { locStart: i, locEnd: a } = u,
      o = i(n);
    if (D)
      for (let s = r - 1; s >= 0; s--) {
        let { comment: l, precedingNode: f } = t[s];
        if (f !== D || !Ru(e.slice(a(l), o))) break;
        o = i(l);
      }
    return G(e, o, {
      backwards: !0,
    });
  }
  function En(e, u, t, r) {
    let { comment: n, followingNode: D } = t[r],
      { locStart: i, locEnd: a } = u,
      o = a(n);
    if (D)
      for (let s = r + 1; s < t.length; s++) {
        let { comment: l, followingNode: f } = t[s];
        if (f !== D || !Ru(e.slice(o, i(l)))) break;
        o = a(l);
      }
    return G(e, o);
  }
  function Vu(e, u) {
    let t = e.length;
    if (t === 0) return;
    let { precedingNode: r, followingNode: n } = e[0],
      D = u.locStart(n),
      i;
    for (i = t; i > 0; --i) {
      let { comment: a, precedingNode: o, followingNode: s } = e[i - 1];
      (U(o, r), U(s, n));
      let l = u.originalText.slice(u.locEnd(a), D);
      if (u.printer.isGap?.(l, u) ?? /^[\s(]*$/.test(l)) D = u.locStart(a);
      else break;
    }
    for (let [a, { comment: o }] of e.entries()) a < i ? pe(r, o) : Fe(n, o);
    for (let a of [r, n])
      a.comments &&
        a.comments.length > 1 &&
        a.comments.sort((o, s) => u.locStart(o) - u.locStart(s));
    e.length = 0;
  }
  function Ue(e, u, t) {
    let r = t.locStart(u) - 1;
    for (let n = 1; n < e.length; ++n) if (r < t.locStart(e[n])) return n - 1;
    return 0;
  }
  function mn(e, u) {
    let t = u - 1;
    ((t = J(e, t, {
      backwards: !0,
    })),
      (t = Q(e, t, {
        backwards: !0,
      })),
      (t = J(e, t, {
        backwards: !0,
      })));
    let r = Q(e, t, {
      backwards: !0,
    });
    return t !== r;
  }
  var qe = mn,
    Wu = () => !0;
  function zu(e, u) {
    let t = e.node;
    return ((t.printed = !0), u.printer.printComment(e, u));
  }
  function gn(e, u) {
    let t = e.node,
      r = [zu(e, u)],
      { printer: n, originalText: D, locStart: i, locEnd: a } = u;
    if (n.isBlockComment?.(t)) {
      let s = " ";
      (G(D, a(t)) &&
        (G(D, i(t), {
          backwards: !0,
        })
          ? (s = z)
          : (s = Bu)),
        r.push(s));
    } else r.push(z);
    let o = Q(D, J(D, a(t)));
    return (o !== !1 && G(D, o) && r.push(z), r);
  }
  function yn(e, u, t) {
    let r = e.node,
      n = zu(e, u),
      { printer: D, originalText: i, locStart: a } = u,
      o = D.isBlockComment?.(r);
    if (
      (t?.hasLineSuffix && !t?.isBlock) ||
      G(i, a(r), {
        backwards: !0,
      })
    ) {
      let s = qe(i, a(r));
      return {
        doc: $e([z, s ? z : "", n]),
        isBlock: o,
        hasLineSuffix: !0,
      };
    }
    return !o || t?.hasLineSuffix
      ? {
          doc: [$e([" ", n]), Be],
          isBlock: o,
          hasLineSuffix: !0,
        }
      : {
          doc: [" ", n],
          isBlock: o,
          hasLineSuffix: !1,
        };
  }
  function vn(e, u, t) {
    let r = u[Symbol.for("printedComments")],
      n = t?.filter ?? Wu,
      D = new Set(e.node?.comments?.filter((i) => !r?.has(i) && i.leading && n(i)));
    return D.size === 0
      ? ""
      : e.map(({ node: i }) => (D.has(i) ? gn(e, u) : ""), "comments").filter(Boolean);
  }
  function Bn(e, u, t) {
    let r = e.node?.comments,
      n = new Set(r?.filter((l) => l.trailing)),
      D = u[Symbol.for("printedComments")],
      i = t?.filter ?? Wu,
      a = new Set(r?.filter((l) => n.has(l) && !D?.has(l) && i(l)));
    if (a.size === 0) return "";
    let o = [],
      s;
    return (
      e.each(({ node: l }) => {
        n.has(l) && ((s = yn(e, u, s)), a.has(l) && o.push(s.doc));
      }, "comments"),
      o
    );
  }
  function An(e, u, t, r) {
    let n = vn(e, t, r),
      D = Bn(e, t, r);
    return n || D ? ye(u, (i) => [n, i, D]) : u;
  }
  function bn(e) {
    let { [me]: u, [Symbol.for("printedComments")]: t } = e;
    for (let r of u) {
      if (!r.printed && !t.has(r))
        throw new Error(
          'Comment "' + r.value.trim() + '" was not printed. Please report this error!',
        );
      delete r.printed;
    }
  }
  var wn = () => U,
    Ku = class extends Error {
      name = "ConfigError";
    },
    Uu = class extends Error {
      name = "UndefinedParserError";
    },
    Sn = Object.hasOwn ?? Function.prototype.call.bind(Object.prototype.hasOwnProperty),
    Se = Sn,
    kn = {
      checkIgnorePragma: {
        category: "Special",
        type: "boolean",
        default: !1,
        description:
          "Check whether the file's first docblock comment contains '@noprettier' or '@noformat' to determine if it should be formatted.",
        cliCategory: "Other",
      },
      cursorOffset: {
        category: "Special",
        type: "int",
        default: -1,
        range: {
          start: -1,
          end: 1 / 0,
          step: 1,
        },
        description:
          "Print (to stderr) where a cursor at the given position would move to after formatting.",
        cliCategory: "Editor",
      },
      endOfLine: {
        category: "Global",
        type: "choice",
        default: "lf",
        description: "Which end of line characters to apply.",
        choices: [
          {
            value: "lf",
            description:
              "Line Feed only (\\n), common on Linux and macOS as well as inside git repos",
          },
          {
            value: "crlf",
            description: "Carriage Return + Line Feed characters (\\r\\n), common on Windows",
          },
          {
            value: "cr",
            description: "Carriage Return character only (\\r), used very rarely",
          },
          {
            value: "auto",
            description: `Maintain existing
(mixed values within one file are normalised by looking at what's used after the first line)`,
          },
        ],
      },
      filepath: {
        category: "Special",
        type: "path",
        description: "Specify the input filepath. This will be used to do parser inference.",
        cliName: "stdin-filepath",
        cliCategory: "Other",
        cliDescription: "Path to the file to pretend that stdin comes from.",
      },
      insertPragma: {
        category: "Special",
        type: "boolean",
        default: !1,
        description: "Insert @format pragma into file's first docblock comment.",
        cliCategory: "Other",
      },
      parser: {
        category: "Global",
        type: "choice",
        default: void 0,
        description: "Which parser to use.",
        exception: (e) => typeof e == "string" || typeof e == "function",
        choices: [
          {
            value: "flow",
            description: "Flow",
          },
          {
            value: "babel",
            description: "JavaScript",
          },
          {
            value: "babel-flow",
            description: "Flow",
          },
          {
            value: "babel-ts",
            description: "TypeScript",
          },
          {
            value: "typescript",
            description: "TypeScript",
          },
          {
            value: "acorn",
            description: "JavaScript",
          },
          {
            value: "espree",
            description: "JavaScript",
          },
          {
            value: "meriyah",
            description: "JavaScript",
          },
          {
            value: "css",
            description: "CSS",
          },
          {
            value: "less",
            description: "Less",
          },
          {
            value: "scss",
            description: "SCSS",
          },
          {
            value: "json",
            description: "JSON",
          },
          {
            value: "json5",
            description: "JSON5",
          },
          {
            value: "jsonc",
            description: "JSON with Comments",
          },
          {
            value: "json-stringify",
            description: "JSON.stringify",
          },
          {
            value: "graphql",
            description: "GraphQL",
          },
          {
            value: "markdown",
            description: "Markdown",
          },
          {
            value: "mdx",
            description: "MDX",
          },
          {
            value: "vue",
            description: "Vue",
          },
          {
            value: "yaml",
            description: "YAML",
          },
          {
            value: "glimmer",
            description: "Ember / Handlebars",
          },
          {
            value: "html",
            description: "HTML",
          },
          {
            value: "angular",
            description: "Angular",
          },
          {
            value: "lwc",
            description: "Lightning Web Components",
          },
          {
            value: "mjml",
            description: "MJML",
          },
        ],
      },
      plugins: {
        type: "path",
        array: !0,
        default: [
          {
            value: [],
          },
        ],
        category: "Global",
        description: "Add a plugin. Multiple plugins can be passed as separate `--plugin`s.",
        exception: (e) => typeof e == "string" || typeof e == "object",
        cliName: "plugin",
        cliCategory: "Config",
      },
      printWidth: {
        category: "Global",
        type: "int",
        default: 80,
        description: "The line length where Prettier will try wrap.",
        range: {
          start: 0,
          end: 1 / 0,
          step: 1,
        },
      },
      rangeEnd: {
        category: "Special",
        type: "int",
        default: 1 / 0,
        range: {
          start: 0,
          end: 1 / 0,
          step: 1,
        },
        description: `Format code ending at a given character offset (exclusive).
The range will extend forwards to the end of the selected statement.`,
        cliCategory: "Editor",
      },
      rangeStart: {
        category: "Special",
        type: "int",
        default: 0,
        range: {
          start: 0,
          end: 1 / 0,
          step: 1,
        },
        description: `Format code starting at a given character offset.
The range will extend backwards to the start of the first line containing the selected statement.`,
        cliCategory: "Editor",
      },
      requirePragma: {
        category: "Special",
        type: "boolean",
        default: !1,
        description:
          "Require either '@prettier' or '@format' to be present in the file's first docblock comment in order for it to be formatted.",
        cliCategory: "Other",
      },
      tabWidth: {
        type: "int",
        category: "Global",
        default: 2,
        description: "Number of spaces per indentation level.",
        range: {
          start: 0,
          end: 1 / 0,
          step: 1,
        },
      },
      useTabs: {
        category: "Global",
        type: "boolean",
        default: !1,
        description: "Indent with tabs instead of spaces.",
      },
      embeddedLanguageFormatting: {
        category: "Global",
        type: "choice",
        default: "auto",
        description: "Control how Prettier formats quoted code embedded in the file.",
        choices: [
          {
            value: "auto",
            description: "Format embedded code if Prettier can automatically identify it.",
          },
          {
            value: "off",
            description: "Never automatically format embedded code.",
          },
        ],
      },
    };
  function qu({ plugins: e = [], showDeprecated: u = !1 } = {}) {
    let t = e.flatMap((n) => n.languages ?? []),
      r = [];
    for (let n of Nn(Object.assign({}, ...e.map(({ options: D }) => D), kn)))
      (!u && n.deprecated) ||
        (Array.isArray(n.choices) &&
          (u || (n.choices = n.choices.filter((D) => !D.deprecated)),
          n.name === "parser" && (n.choices = [...n.choices, ...xn(n.choices, t, e)])),
        (n.pluginDefaults = Object.fromEntries(
          e
            .filter((D) => D.defaultOptions?.[n.name] !== void 0)
            .map((D) => [D.name, D.defaultOptions[n.name]]),
        )),
        r.push(n));
    return {
      languages: t,
      options: r,
    };
  }
  function* xn(e, u, t) {
    let r = new Set(e.map((n) => n.value));
    for (let n of u)
      if (n.parsers) {
        for (let D of n.parsers)
          if (!r.has(D)) {
            r.add(D);
            let i = t.find((o) => o.parsers && Se(o.parsers, D)),
              a = n.name;
            (i?.name && (a += ` (plugin: ${i.name})`),
              yield {
                value: D,
                description: a,
              });
          }
      }
  }
  function Nn(e) {
    let u = [];
    for (let [t, r] of Object.entries(e)) {
      let n = {
        name: t,
        ...r,
      };
      (Array.isArray(n.default) && (n.default = v(0, n.default, -1).value), u.push(n));
    }
    return u;
  }
  var Tn =
      Array.prototype.toReversed ??
      function () {
        return [...this].reverse();
      },
    On = le("toReversed", function () {
      if (Array.isArray(this)) return Tn;
    }),
    _n = On;
  function Pn() {
    let e = globalThis,
      u = e.process?.platform;
    if (typeof u == "string") return u.startsWith("win");
    let t = e.Deno?.build?.os;
    return typeof t == "string"
      ? t === "windows"
      : (e.navigator?.platform?.startsWith("Win") ?? !1);
  }
  var In = Pn();
  function Ju(e) {
    if (((e = e instanceof URL ? e : new URL(e)), e.protocol !== "file:"))
      throw new TypeError(`URL must be a file URL: received "${e.protocol}"`);
    return e;
  }
  function jn(e) {
    return (
      (e = Ju(e)),
      decodeURIComponent(e.pathname.replace(/%(?![0-9A-Fa-f]{2})/g, "%25"))
    );
  }
  function Ln(e) {
    e = Ju(e);
    let u = decodeURIComponent(
      e.pathname.replace(/\//g, "\\").replace(/%(?![0-9A-Fa-f]{2})/g, "%25"),
    ).replace(/^\\*([A-Za-z]:)(\\|$)/, "$1\\");
    return (e.hostname !== "" && (u = `\\\\${e.hostname}${u}`), u);
  }
  function $n(e) {
    return In ? Ln(e) : jn(e);
  }
  var Mn = (e) => String(e).split(/[/\\]/).pop(),
    Rn = (e) => String(e).startsWith("file:");
  function Gu(e, u) {
    if (!u) return;
    let t = Mn(u).toLowerCase();
    return (
      e.find(({ filenames: r }) => r?.some((n) => n.toLowerCase() === t)) ??
      e.find(({ extensions: r }) => r?.some((n) => t.endsWith(n)))
    );
  }
  function Vn(e, u) {
    if (u)
      return (
        e.find(({ name: t }) => t.toLowerCase() === u) ??
        e.find(({ aliases: t }) => t?.includes(u)) ??
        e.find(({ extensions: t }) => t?.includes(`.${u}`))
      );
  }
  var Wn = void 0;
  function Hu(e, u) {
    if (u) {
      if (Rn(u))
        try {
          u = $n(u);
        } catch {
          return;
        }
      if (typeof u == "string")
        return e.find(({ isSupported: t }) =>
          t?.({
            filepath: u,
          }),
        );
    }
  }
  function zn(e, u) {
    let t = _n(0, e.plugins).flatMap((r) => r.languages ?? []);
    return (
      Vn(t, u.language) ??
      Gu(t, u.physicalFile) ??
      Gu(t, u.file) ??
      Hu(t, u.physicalFile) ??
      Hu(t, u.file) ??
      Wn?.(t, u.physicalFile)
    )?.parsers[0];
  }
  var Yu = zn,
    ne = {
      key: (e) => (/^[$_a-zA-Z][$_a-zA-Z0-9]*$/.test(e) ? e : JSON.stringify(e)),
      value(e) {
        if (e === null || typeof e != "object") return JSON.stringify(e);
        if (Array.isArray(e)) return `[${e.map((t) => ne.value(t)).join(", ")}]`;
        let u = Object.keys(e);
        return u.length === 0
          ? "{}"
          : `{ ${u.map((t) => `${ne.key(t)}: ${ne.value(e[t])}`).join(", ")} }`;
      },
      pair: ({ key: e, value: u }) =>
        ne.value({
          [e]: u,
        }),
    },
    Xu = new Proxy(String, {
      get: () => Xu,
    }),
    I = Xu,
    Kn = (e, u, { descriptor: t }) => {
      let r = [`${I.yellow(typeof e == "string" ? t.key(e) : t.pair(e))} is deprecated`];
      return (
        u &&
          r.push(`we now treat it as ${I.blue(typeof u == "string" ? t.key(u) : t.pair(u))}`),
        r.join("; ") + "."
      );
    },
    Zu = Symbol.for("vnopts.VALUE_NOT_EXIST"),
    ke = Symbol.for("vnopts.VALUE_UNCHANGED"),
    Qu = " ".repeat(2),
    Un = (e, u, t) => {
      let { text: r, list: n } = t.normalizeExpectedResult(t.schemas[e].expected(t)),
        D = [];
      return (
        r && D.push(et(e, u, r, t.descriptor)),
        n &&
          D.push(
            [et(e, u, n.title, t.descriptor)].concat(
              n.values.map((i) => ut(i, t.loggerPrintWidth)),
            ).join(`
`),
          ),
        tt(D, t.loggerPrintWidth)
      );
    };
  function et(e, u, t, r) {
    return [
      `Invalid ${I.red(r.key(e))} value.`,
      `Expected ${I.blue(t)},`,
      `but received ${u === Zu ? I.gray("nothing") : I.red(r.value(u))}.`,
    ].join(" ");
  }
  function ut({ text: e, list: u }, t) {
    let r = [];
    return (
      e && r.push(`- ${I.blue(e)}`),
      u &&
        r.push(
          [`- ${I.blue(u.title)}:`].concat(
            u.values.map((n) => ut(n, t - Qu.length).replace(/^|\n/g, `$&${Qu}`)),
          ).join(`
`),
        ),
      tt(r, t)
    );
  }
  function tt(e, u) {
    if (e.length === 1) return e[0];
    let [t, r] = e,
      [n, D] = e.map(
        (i) =>
          i.split(
            `
`,
            1,
          )[0].length,
      );
    return n > u && n > D ? r : t;
  }
  var De = [],
    Je = [];
  function Ge(e, u, t) {
    if (e === u) return 0;
    let r = t?.maxDistance,
      n = e;
    e.length > u.length && ((e = u), (u = n));
    let D = e.length,
      i = u.length;
    for (; D > 0 && e.charCodeAt(~-D) === u.charCodeAt(~-i);) (D--, i--);
    let a = 0;
    for (; a < D && e.charCodeAt(a) === u.charCodeAt(a);) a++;
    if (((D -= a), (i -= a), r !== void 0 && i - D > r)) return r;
    if (D === 0) return r !== void 0 && i > r ? r : i;
    let o,
      s,
      l,
      f,
      c = 0,
      p = 0;
    for (; c < D;) ((Je[c] = e.charCodeAt(a + c)), (De[c] = ++c));
    for (; p < i;) {
      for (o = u.charCodeAt(a + p), l = p++, s = p, c = 0; c < D; c++)
        ((f = o === Je[c] ? l : l + 1),
          (l = De[c]),
          (s = De[c] = l > s ? (f > s ? s + 1 : f) : f > l ? l + 1 : f));
      if (r !== void 0) {
        let F = s;
        for (c = 0; c < D; c++) De[c] < F && (F = De[c]);
        if (F > r) return r;
      }
    }
    return ((De.length = D), (Je.length = D), r !== void 0 && s > r ? r : s);
  }
  function qn(e, u, t) {
    if (!Array.isArray(u) || u.length === 0) return;
    let r = t?.maxDistance,
      n = e.length;
    for (let o of u) if (o === e) return o;
    if (r === 0) return;
    let D,
      i = Number.POSITIVE_INFINITY,
      a = new Set();
    for (let o of u) {
      if (a.has(o)) continue;
      a.add(o);
      let s = Math.abs(o.length - n);
      if (s >= i || (r !== void 0 && s > r)) continue;
      let l = Number.isFinite(i) ? (r === void 0 ? i : Math.min(i, r)) : r,
        f =
          l === void 0
            ? Ge(e, o)
            : Ge(e, o, {
                maxDistance: l,
              });
      if (r !== void 0 && f > r) continue;
      let c = f;
      if (
        (l !== void 0 && f === l && l === r && (c = Ge(e, o)),
        c < i && ((i = c), (D = o), i === 0))
      )
        break;
    }
    if (!(r !== void 0 && i > r)) return D;
  }
  var rt = (e, u, { descriptor: t, logger: r, schemas: n }) => {
      let D = [
          `Ignored unknown option ${I.yellow(
            t.pair({
              key: e,
              value: u,
            }),
          )}.`,
        ],
        i = qn(e, Object.keys(n), {
          maxDistance: 3,
        });
      (i && D.push(`Did you mean ${I.blue(t.key(i))}?`), r.warn(D.join(" ")));
    },
    Jn = [
      "default",
      "expected",
      "validate",
      "deprecated",
      "forward",
      "redirect",
      "overlap",
      "preprocess",
      "postprocess",
    ];
  function Gn(e, u) {
    let t = new e(u),
      r = Object.create(t);
    for (let n of Jn) n in u && (r[n] = Hn(u[n], t, H.prototype[n].length));
    return r;
  }
  var H = class {
    static create(e) {
      return Gn(this, e);
    }
    constructor(e) {
      this.name = e.name;
    }
    default(e) {}
    expected(e) {
      return "nothing";
    }
    validate(e, u) {
      return !1;
    }
    deprecated(e, u) {
      return !1;
    }
    forward(e, u) {}
    redirect(e, u) {}
    overlap(e, u, t) {
      return e;
    }
    preprocess(e, u) {
      return e;
    }
    postprocess(e, u) {
      return ke;
    }
  };
  function Hn(e, u, t) {
    return typeof e == "function"
      ? (...r) => e(...r.slice(0, t - 1), u, ...r.slice(t - 1))
      : () => e;
  }
  var Yn = class extends H {
      constructor(e) {
        (super(e), (this._sourceName = e.sourceName));
      }
      expected(e) {
        return e.schemas[this._sourceName].expected(e);
      }
      validate(e, u) {
        return u.schemas[this._sourceName].validate(e, u);
      }
      redirect(e, u) {
        return this._sourceName;
      }
    },
    Xn = class extends H {
      expected() {
        return "anything";
      }
      validate() {
        return !0;
      }
    },
    Zn = class extends H {
      constructor({ valueSchema: e, name: u = e.name, ...t }) {
        (super({
          ...t,
          name: u,
        }),
          (this._valueSchema = e));
      }
      expected(e) {
        let { text: u, list: t } = e.normalizeExpectedResult(this._valueSchema.expected(e));
        return {
          text: u && `an array of ${u}`,
          list: t && {
            title: "an array of the following values",
            values: [
              {
                list: t,
              },
            ],
          },
        };
      }
      validate(e, u) {
        if (!Array.isArray(e)) return !1;
        let t = [];
        for (let r of e) {
          let n = u.normalizeValidateResult(this._valueSchema.validate(r, u), r);
          n !== !0 && t.push(n.value);
        }
        return t.length === 0
          ? !0
          : {
              value: t,
            };
      }
      deprecated(e, u) {
        let t = [];
        for (let r of e) {
          let n = u.normalizeDeprecatedResult(this._valueSchema.deprecated(r, u), r);
          n !== !1 &&
            t.push(
              ...n.map(({ value: D }) => ({
                value: [D],
              })),
            );
        }
        return t;
      }
      forward(e, u) {
        let t = [];
        for (let r of e) {
          let n = u.normalizeForwardResult(this._valueSchema.forward(r, u), r);
          t.push(...n.map(nt));
        }
        return t;
      }
      redirect(e, u) {
        let t = [],
          r = [];
        for (let n of e) {
          let D = u.normalizeRedirectResult(this._valueSchema.redirect(n, u), n);
          ("remain" in D && t.push(D.remain), r.push(...D.redirect.map(nt)));
        }
        return t.length === 0
          ? {
              redirect: r,
            }
          : {
              redirect: r,
              remain: t,
            };
      }
      overlap(e, u) {
        return e.concat(u);
      }
    };
  function nt({ from: e, to: u }) {
    return {
      from: [e],
      to: u,
    };
  }
  var Qn = class extends H {
    expected() {
      return "true or false";
    }
    validate(e) {
      return typeof e == "boolean";
    }
  };
  function eD(e, u) {
    let t = Object.create(null);
    for (let r of e) {
      let n = r[u];
      if (t[n]) throw new Error(`Duplicate ${u} ${JSON.stringify(n)}`);
      t[n] = r;
    }
    return t;
  }
  function uD(e, u) {
    let t = new Map();
    for (let r of e) {
      let n = r[u];
      if (t.has(n)) throw new Error(`Duplicate ${u} ${JSON.stringify(n)}`);
      t.set(n, r);
    }
    return t;
  }
  function tD() {
    let e = Object.create(null);
    return (u) => {
      let t = JSON.stringify(u);
      return e[t] ? !0 : ((e[t] = !0), !1);
    };
  }
  function rD(e, u) {
    let t = [],
      r = [];
    for (let n of e) u(n) ? t.push(n) : r.push(n);
    return [t, r];
  }
  function nD(e) {
    return e === Math.floor(e);
  }
  function DD(e, u) {
    if (e === u) return 0;
    let t = typeof e,
      r = typeof u,
      n = ["undefined", "object", "boolean", "number", "string"];
    return t !== r
      ? n.indexOf(t) - n.indexOf(r)
      : t !== "string"
        ? Number(e) - Number(u)
        : e.localeCompare(u);
  }
  function iD(e) {
    return (...u) => {
      let t = e(...u);
      return typeof t == "string" ? new Error(t) : t;
    };
  }
  function Dt(e) {
    return e === void 0 ? {} : e;
  }
  function it(e) {
    if (typeof e == "string")
      return {
        text: e,
      };
    let { text: u, list: t } = e;
    return (
      oD(
        (u || t) !== void 0,
        "Unexpected `expected` result, there should be at least one field.",
      ),
      t
        ? {
            text: u,
            list: {
              title: t.title,
              values: t.values.map(it),
            },
          }
        : {
            text: u,
          }
    );
  }
  function ot(e, u) {
    return e === !0
      ? !0
      : e === !1
        ? {
            value: u,
          }
        : e;
  }
  function at(e, u, t = !1) {
    return e === !1
      ? !1
      : e === !0
        ? t
          ? !0
          : [
              {
                value: u,
              },
            ]
        : "value" in e
          ? [e]
          : e.length === 0
            ? !1
            : e;
  }
  function st(e, u) {
    return typeof e == "string" || "key" in e
      ? {
          from: u,
          to: e,
        }
      : "from" in e
        ? {
            from: e.from,
            to: e.to,
          }
        : {
            from: u,
            to: e.to,
          };
  }
  function He(e, u) {
    return e === void 0 ? [] : Array.isArray(e) ? e.map((t) => st(t, u)) : [st(e, u)];
  }
  function lt(e, u) {
    let t = He(typeof e == "object" && "redirect" in e ? e.redirect : e, u);
    return t.length === 0
      ? {
          remain: u,
          redirect: t,
        }
      : typeof e == "object" && "remain" in e
        ? {
            remain: e.remain,
            redirect: t,
          }
        : {
            redirect: t,
          };
  }
  function oD(e, u) {
    if (!e) throw new Error(u);
  }
  var aD = class extends H {
      constructor(e) {
        (super(e),
          (this._choices = uD(
            e.choices.map((u) =>
              u && typeof u == "object"
                ? u
                : {
                    value: u,
                  },
            ),
            "value",
          )));
      }
      expected({ descriptor: e }) {
        let u = Array.from(this._choices.keys())
            .map((n) => this._choices.get(n))
            .filter(({ hidden: n }) => !n)
            .map((n) => n.value)
            .sort(DD)
            .map(e.value),
          t = u.slice(0, -2),
          r = u.slice(-2);
        return {
          text: t.concat(r.join(" or ")).join(", "),
          list: {
            title: "one of the following values",
            values: u,
          },
        };
      }
      validate(e) {
        return this._choices.has(e);
      }
      deprecated(e) {
        let u = this._choices.get(e);
        return u && u.deprecated
          ? {
              value: e,
            }
          : !1;
      }
      forward(e) {
        let u = this._choices.get(e);
        return u ? u.forward : void 0;
      }
      redirect(e) {
        let u = this._choices.get(e);
        return u ? u.redirect : void 0;
      }
    },
    sD = class extends H {
      expected() {
        return "a number";
      }
      validate(e, u) {
        return typeof e == "number";
      }
    },
    lD = class extends sD {
      expected() {
        return "an integer";
      }
      validate(e, u) {
        return u.normalizeValidateResult(super.validate(e, u), e) === !0 && nD(e);
      }
    },
    ct = class extends H {
      expected() {
        return "a string";
      }
      validate(e) {
        return typeof e == "string";
      }
    },
    cD = ne,
    fD = rt,
    FD = Un,
    pD = Kn,
    dD = class {
      constructor(e, u) {
        let {
          logger: t = console,
          loggerPrintWidth: r = 80,
          descriptor: n = cD,
          unknown: D = fD,
          invalid: i = FD,
          deprecated: a = pD,
          missing: o = () => !1,
          required: s = () => !1,
          preprocess: l = (c) => c,
          postprocess: f = () => ke,
        } = u || {};
        ((this._utils = {
          descriptor: n,
          logger: t || {
            warn: () => {},
          },
          loggerPrintWidth: r,
          schemas: eD(e, "name"),
          normalizeDefaultResult: Dt,
          normalizeExpectedResult: it,
          normalizeDeprecatedResult: at,
          normalizeForwardResult: He,
          normalizeRedirectResult: lt,
          normalizeValidateResult: ot,
        }),
          (this._unknownHandler = D),
          (this._invalidHandler = iD(i)),
          (this._deprecatedHandler = a),
          (this._identifyMissing = (c, p) => !(c in p) || o(c, p)),
          (this._identifyRequired = s),
          (this._preprocess = l),
          (this._postprocess = f),
          this.cleanHistory());
      }
      cleanHistory() {
        this._hasDeprecationWarned = tD();
      }
      normalize(e) {
        let u = {},
          t = [this._preprocess(e, this._utils)],
          r = () => {
            for (; t.length !== 0;) {
              let n = t.shift(),
                D = this._applyNormalization(n, u);
              t.push(...D);
            }
          };
        r();
        for (let n of Object.keys(this._utils.schemas)) {
          let D = this._utils.schemas[n];
          if (!(n in u)) {
            let i = Dt(D.default(this._utils));
            "value" in i &&
              t.push({
                [n]: i.value,
              });
          }
        }
        r();
        for (let n of Object.keys(this._utils.schemas)) {
          if (!(n in u)) continue;
          let D = this._utils.schemas[n],
            i = u[n],
            a = D.postprocess(i, this._utils);
          a !== ke && (this._applyValidation(a, n, D), (u[n] = a));
        }
        return (this._applyPostprocess(u), this._applyRequiredCheck(u), u);
      }
      _applyNormalization(e, u) {
        let t = [],
          { knownKeys: r, unknownKeys: n } = this._partitionOptionKeys(e);
        for (let D of r) {
          let i = this._utils.schemas[D],
            a = i.preprocess(e[D], this._utils);
          this._applyValidation(a, D, i);
          let o = ({ from: f, to: c }) => {
              t.push(
                typeof c == "string"
                  ? {
                      [c]: f,
                    }
                  : {
                      [c.key]: c.value,
                    },
              );
            },
            s = ({ value: f, redirectTo: c }) => {
              let p = at(i.deprecated(f, this._utils), a, !0);
              if (p !== !1)
                if (p === !0)
                  this._hasDeprecationWarned(D) ||
                    this._utils.logger.warn(this._deprecatedHandler(D, c, this._utils));
                else
                  for (let { value: F } of p) {
                    let h = {
                      key: D,
                      value: F,
                    };
                    if (!this._hasDeprecationWarned(h)) {
                      let d =
                        typeof c == "string"
                          ? {
                              key: c,
                              value: F,
                            }
                          : c;
                      this._utils.logger.warn(this._deprecatedHandler(h, d, this._utils));
                    }
                  }
            };
          He(i.forward(a, this._utils), a).forEach(o);
          let l = lt(i.redirect(a, this._utils), a);
          if ((l.redirect.forEach(o), "remain" in l)) {
            let f = l.remain;
            ((u[D] = D in u ? i.overlap(u[D], f, this._utils) : f),
              s({
                value: f,
              }));
          }
          for (let { from: f, to: c } of l.redirect)
            s({
              value: f,
              redirectTo: c,
            });
        }
        for (let D of n) {
          let i = e[D];
          this._applyUnknownHandler(D, i, u, (a, o) => {
            t.push({
              [a]: o,
            });
          });
        }
        return t;
      }
      _applyRequiredCheck(e) {
        for (let u of Object.keys(this._utils.schemas))
          if (this._identifyMissing(u, e) && this._identifyRequired(u))
            throw this._invalidHandler(u, Zu, this._utils);
      }
      _partitionOptionKeys(e) {
        let [u, t] = rD(
          Object.keys(e).filter((r) => !this._identifyMissing(r, e)),
          (r) => r in this._utils.schemas,
        );
        return {
          knownKeys: u,
          unknownKeys: t,
        };
      }
      _applyValidation(e, u, t) {
        let r = ot(t.validate(e, this._utils), e);
        if (r !== !0) throw this._invalidHandler(u, r.value, this._utils);
      }
      _applyUnknownHandler(e, u, t, r) {
        let n = this._unknownHandler(e, u, this._utils);
        if (n)
          for (let D of Object.keys(n)) {
            if (this._identifyMissing(D, n)) continue;
            let i = n[D];
            D in this._utils.schemas ? r(D, i) : (t[D] = i);
          }
      }
      _applyPostprocess(e) {
        let u = this._postprocess(e, this._utils);
        if (u !== ke) {
          if (u.delete) for (let t of u.delete) delete e[t];
          if (u.override) {
            let { knownKeys: t, unknownKeys: r } = this._partitionOptionKeys(u.override);
            for (let n of t) {
              let D = u.override[n];
              (this._applyValidation(D, n, this._utils.schemas[n]), (e[n] = D));
            }
            for (let n of r) {
              let D = u.override[n];
              this._applyUnknownHandler(n, D, e, (i, a) => {
                let o = this._utils.schemas[i];
                (this._applyValidation(a, i, o), (e[i] = a));
              });
            }
          }
        }
      }
    },
    Ye;
  function hD(
    e,
    u,
    { logger: t = !1, isCLI: r = !1, passThrough: n = !1, FlagSchema: D, descriptor: i } = {},
  ) {
    if (r) {
      if (!D) throw new Error("'FlagSchema' option is required.");
      if (!i) throw new Error("'descriptor' option is required.");
    } else i = ne;
    let a = n
        ? Array.isArray(n)
          ? (c, p) =>
              n.includes(c)
                ? {
                    [c]: p,
                  }
                : void 0
          : (c, p) => ({
              [c]: p,
            })
        : (c, p, F) => {
            let { _: h, ...d } = F.schemas;
            return rt(c, p, {
              ...F,
              schemas: d,
            });
          },
      o = CD(u, {
        isCLI: r,
        FlagSchema: D,
      }),
      s = new dD(o, {
        logger: t,
        unknown: a,
        descriptor: i,
      }),
      l = t !== !1;
    l && Ye && (s._hasDeprecationWarned = Ye);
    let f = s.normalize(e);
    return (l && (Ye = s._hasDeprecationWarned), f);
  }
  function CD(e, { isCLI: u, FlagSchema: t }) {
    let r = [];
    u &&
      r.push(
        Xn.create({
          name: "_",
        }),
      );
    for (let n of e)
      (r.push(
        ED(n, {
          isCLI: u,
          optionInfos: e,
          FlagSchema: t,
        }),
      ),
        n.alias &&
          u &&
          r.push(
            Yn.create({
              name: n.alias,
              sourceName: n.name,
            }),
          ));
    return r;
  }
  function ED(e, { isCLI: u, optionInfos: t, FlagSchema: r }) {
    let { name: n } = e,
      D = {
        name: n,
      },
      i,
      a = {};
    switch (e.type) {
      case "int":
        ((i = lD), u && (D.preprocess = Number));
        break;
      case "string":
        i = ct;
        break;
      case "choice":
        ((i = aD),
          (D.choices = e.choices.map((o) =>
            o?.redirect
              ? {
                  ...o,
                  redirect: {
                    to: {
                      key: e.name,
                      value: o.redirect,
                    },
                  },
                }
              : o,
          )));
        break;
      case "boolean":
        i = Qn;
        break;
      case "flag":
        ((i = r),
          (D.flags = t.flatMap((o) =>
            [
              o.alias,
              o.description && o.name,
              o.oppositeDescription && `no-${o.name}`,
            ].filter(Boolean),
          )));
        break;
      case "path":
        i = ct;
        break;
      default:
        throw new Error(`Unexpected type ${e.type}`);
    }
    if (
      (e.exception
        ? (D.validate = (o, s, l) => e.exception(o) || s.validate(o, l))
        : (D.validate = (o, s, l) => o === void 0 || s.validate(o, l)),
      e.redirect &&
        (a.redirect = (o) =>
          o
            ? {
                to:
                  typeof e.redirect == "string"
                    ? e.redirect
                    : {
                        key: e.redirect.option,
                        value: e.redirect.value,
                      },
              }
            : void 0),
      e.deprecated && (a.deprecated = !0),
      u && !e.array)
    ) {
      let o = D.preprocess || ((s) => s);
      D.preprocess = (s, l, f) => l.preprocess(o(Array.isArray(s) ? v(0, s, -1) : s), f);
    }
    return e.array
      ? Zn.create({
          ...(u
            ? {
                preprocess: (o) => (Array.isArray(o) ? o : [o]),
              }
            : {}),
          ...a,
          valueSchema: i.create(D),
        })
      : i.create({
          ...D,
          ...a,
        });
  }
  var mD = hD,
    gD =
      Array.prototype.findLast ??
      function (e) {
        for (let u = this.length - 1; u >= 0; u--) {
          let t = this[u];
          if (e(t, u, this)) return t;
        }
      },
    yD = le("findLast", function () {
      if (Array.isArray(this)) return gD;
    }),
    ft = yD,
    vD = Symbol.for("PRETTIER_IS_FRONT_MATTER"),
    BD = [];
  function AD(e) {
    return !!e?.[vD];
  }
  var Xe = AD,
    Ft = new Set(["yaml", "toml"]),
    pt = ({ node: e }) => Xe(e) && Ft.has(e.language);
  async function bD(e, u, t, r) {
    let { node: n } = t,
      { language: D } = n;
    if (!Ft.has(D)) return;
    let i = n.value.trim(),
      a;
    if (i) {
      let o =
        D === "yaml"
          ? D
          : Yu(r, {
              language: D,
            });
      if (!o) return;
      a = i
        ? await e(i, {
            parser: o,
          })
        : "";
    } else a = i;
    return mu([n.startDelimiter, n.explicitLanguage ?? "", z, a, a ? z : "", n.endDelimiter]);
  }
  function wD(e, u) {
    return (
      pt({
        node: e,
      }) && (delete u.end, delete u.raw, delete u.value),
      u
    );
  }
  var SD = wD;
  function kD({ node: e }) {
    return e.raw;
  }
  var xD = kD,
    dt = new Set([
      "tokens",
      "comments",
      "parent",
      "enclosingNode",
      "precedingNode",
      "followingNode",
    ]),
    ND = (e) => Object.keys(e).filter((u) => !dt.has(u));
  function TD(e, u) {
    let t = e ? (r) => e(r, dt) : ND;
    return u
      ? new Proxy(t, {
          apply: (r, n, D) => (Xe(D[0]) ? BD : Reflect.apply(r, n, D)),
        })
      : t;
  }
  var ht = TD;
  function Ct(e, u) {
    if (!u) throw new Error("parserName is required.");
    let t = ft(0, e, (n) => n.parsers && Se(n.parsers, u));
    if (t) return t;
    let r = `Couldn't resolve parser "${u}".`;
    throw ((r += " Plugins must be explicitly added to the standalone bundle."), new Ku(r));
  }
  function OD(e, u) {
    if (!u) throw new Error("astFormat is required.");
    let t = ft(0, e, (n) => n.printers && Se(n.printers, u));
    if (t) return t;
    let r = `Couldn't find plugin for AST format "${u}".`;
    throw ((r += " Plugins must be explicitly added to the standalone bundle."), new Ku(r));
  }
  function Ze({ plugins: e, parser: u }) {
    let t = Ct(e, u);
    return Et(t, u);
  }
  function Et(e, u) {
    let t = e.parsers[u];
    return typeof t == "function" ? t() : t;
  }
  async function _D(e, u) {
    let t = e.printers[u],
      r = typeof t == "function" ? await t() : t;
    return jD(r);
  }
  function PD(e) {
    let { features: u, getVisitorKeys: t, embed: r, massageAstNode: n, print: D, ...i } = e;
    u = RD(u);
    let a = u.experimental_frontMatterSupport;
    t = ht(t, a.massageAstNode || a.embed || a.print);
    let o = n;
    n &&
      a.massageAstNode &&
      (o = new Proxy(n, {
        apply(f, c, p) {
          return (SD(...p), Reflect.apply(f, c, p));
        },
      }));
    let s = r;
    if (r) {
      let f;
      s = new Proxy(r, {
        get(c, p, F) {
          return p === "getVisitorKeys"
            ? (f ??
                (f = r.getVisitorKeys
                  ? ht(r.getVisitorKeys, a.massageAstNode || a.embed)
                  : t),
              f)
            : Reflect.get(c, p, F);
        },
        apply: (c, p, F) => (a.embed && pt(...F) ? bD : Reflect.apply(c, p, F)),
      });
    }
    let l = D;
    return (
      a.print &&
        (l = new Proxy(D, {
          apply(f, c, p) {
            let [F] = p;
            return Xe(F.node) ? xD(F) : Reflect.apply(f, c, p);
          },
        })),
      {
        features: u,
        getVisitorKeys: t,
        embed: s,
        massageAstNode: o,
        print: l,
        ...i,
      }
    );
  }
  var ID = new WeakMap();
  function jD(e) {
    return Pe(ID, e, PD);
  }
  var LD = ["clean", "embed", "print"],
    $D = Object.fromEntries(LD.map((e) => [e, !1]));
  function MD(e) {
    return {
      ...$D,
      ...e,
    };
  }
  function RD(e) {
    return {
      experimental_avoidAstMutation: !1,
      ...e,
      experimental_frontMatterSupport: MD(e?.experimental_frontMatterSupport),
    };
  }
  var mt = {
    astFormat: "estree",
    printer: {},
    originalText: void 0,
    locStart: null,
    locEnd: null,
    getVisitorKeys: null,
  };
  async function VD(e, u = {}) {
    let t = {
      ...e,
    };
    if (!t.parser) {
      if (!t.filepath)
        throw new Uu("No parser and no file path given, couldn't infer a parser.");
      if (
        ((t.parser = Yu(t, {
          physicalFile: t.filepath,
        })),
        !t.parser)
      )
        throw new Uu(`No parser could be inferred for file "${t.filepath}".`);
    }
    let r = qu({
        plugins: e.plugins,
        showDeprecated: !0,
      }).options,
      n = {
        ...mt,
        ...Object.fromEntries(
          r.filter((f) => f.default !== void 0).map((f) => [f.name, f.default]),
        ),
      },
      D = Ct(t.plugins, t.parser),
      i = await Et(D, t.parser);
    ((t.astFormat = i.astFormat), (t.locEnd = i.locEnd), (t.locStart = i.locStart));
    let a = D.printers?.[i.astFormat] ? D : OD(t.plugins, i.astFormat),
      o = await _D(a, i.astFormat);
    ((t.printer = o), (t.getVisitorKeys = o.getVisitorKeys));
    let s = a.defaultOptions
        ? Object.fromEntries(Object.entries(a.defaultOptions).filter(([, f]) => f !== void 0))
        : {},
      l = {
        ...n,
        ...s,
      };
    for (let [f, c] of Object.entries(l)) t[f] ?? (t[f] = c);
    return (
      t.parser === "json" && (t.trailingComma = "none"),
      mD(t, r, {
        passThrough: Object.keys(mt),
        ...u,
      })
    );
  }
  var ie = VD,
    gt = /\r\n|[\n\r\u2028\u2029]/;
  function WD(e, u, t, r) {
    let n = {
        column: null,
        line: -1,
        ...e.start,
      },
      D = {
        ...n,
        ...e.end,
      },
      { linesAbove: i = 2, linesBelow: a = 3 } = t || {},
      o = n.line - r,
      s = n.column,
      l = D.line - r,
      f = D.column,
      c = Math.max(o - (i + 1), 0),
      p = Math.min(u.length, l + a);
    (o === -1 && (c = 0), l === -1 && (p = u.length));
    let F = l - o,
      h = {};
    if (F)
      for (let d = 0; d <= F; d++) {
        let C = d + o;
        if (s == null) h[C] = !0;
        else if (d === 0) {
          let m = u[C - 1].length;
          h[C] = [s, m - s];
        } else if (d === F) h[C] = [0, f];
        else {
          let m = u[C - 1].length;
          h[C] = [0, m];
        }
      }
    else if (s === f) s != null ? (h[o] = [s, 0]) : (h[o] = !0);
    else {
      let d = s ?? 0,
        C = f ?? d;
      h[o] = [d, C - d];
    }
    return {
      start: c,
      end: p,
      markerLines: h,
    };
  }
  function zD(e, u, t = {}, r) {
    let { defs: n, highlight: D } = r || {
        defs: {
          gutter: String,
          marker: String,
          message: String,
          reset: String,
        },
        highlight: String,
      },
      i = (t.startLine || 1) - 1,
      a = e.split(gt),
      { start: o, end: s, markerLines: l } = WD(u, a, t, i),
      f = u.start && typeof u.start.column == "number",
      c = String(s + i).length,
      p = D(e)
        .split(gt, s)
        .slice(o, s)
        .map((F, h) => {
          let d = o + 1 + h,
            C = ` ${` ${d + i}`.slice(-c)} |`,
            m = l[d],
            y = !l[d + 1];
          if (m) {
            let g = "";
            if (Array.isArray(m)) {
              let b = F.slice(0, m[0]).replace(/[^\t]/g, " "),
                A = m[1] || 1;
              ((g = [
                `
 `,
                n.gutter(C.replace(/\d/g, " ")),
                " ",
                b,
                n.marker("^").repeat(A),
              ].join("")),
                y && t.message && (g += " " + n.message(t.message)));
            }
            return [n.marker(">"), n.gutter(C), F.length > 0 ? ` ${F}` : "", g].join("");
          } else return ` ${n.gutter(C)}${F.length > 0 ? ` ${F}` : ""}`;
        }).join(`
`);
    return (
      t.message &&
        !f &&
        (p = `${" ".repeat(c + 1)}${t.message}
${p}`),
      n.reset(p)
    );
  }
  function KD(e, u, t = {}) {
    return zD(e, u, t);
  }
  async function UD(e, u) {
    let t = await Ze(u),
      r = t.preprocess ? await t.preprocess(e, u) : e;
    u.originalText = r;
    let n;
    try {
      n = await t.parse(r, u, u);
    } catch (D) {
      qD(D, e);
    }
    return {
      text: r,
      ast: n,
    };
  }
  function qD(e, u) {
    let { loc: t } = e;
    if (t) {
      let { start: r, end: n } = t;
      (r &&
        (r = {
          line: r.line,
          column: r.column - 1,
        }),
        n &&
          (n = {
            line: n.line,
            column: n.column - 1,
          }));
      let D = KD(
        u,
        {
          start: r,
          end: n,
        },
        {
          highlightCode: !0,
        },
      );
      ((e.message +=
        `
` + D),
        (e.codeFrame = D));
    }
    throw e;
  }
  var de = UD;
  async function JD(e, u, t, r, n) {
    if (t.embeddedLanguageFormatting !== "auto") return;
    let { printer: D } = t,
      { embed: i } = D;
    if (!i) return;
    if (i.length > 2)
      throw new Error(
        "printer.embed has too many parameters. The API changed in Prettier v3. Please update your plugin. See https://prettier.io/docs/plugins#optional-embed",
      );
    let { hasPrettierIgnore: a } = D,
      { getVisitorKeys: o } = i,
      s = [];
    c();
    let l = e.stack;
    for (let { print: p, node: F, pathStack: h } of s)
      try {
        e.stack = h;
        let d = await p(f, u, e, t);
        d && n.set(F, d);
      } catch (d) {
        if (globalThis.PRETTIER_DEBUG) throw d;
      }
    e.stack = l;
    function f(p, F) {
      return GD(p, F, t, r);
    }
    function c() {
      let { node: p } = e;
      if (p === null || typeof p != "object" || a?.(e)) return;
      for (let h of o(p)) Array.isArray(p[h]) ? e.each(c, h) : e.call(c, h);
      let F = i(e, t);
      if (F) {
        if (typeof F == "function") {
          s.push({
            print: F,
            node: p,
            pathStack: [...e.stack],
          });
          return;
        }
        n.set(p, F);
      }
    }
  }
  async function GD(e, u, t, r) {
    let n = await ie(
        {
          ...t,
          ...u,
          parentParser: t.parser,
          originalText: e,
          cursorOffset: void 0,
          rangeStart: void 0,
          rangeEnd: void 0,
        },
        {
          passThrough: !0,
        },
      ),
      { ast: D } = await de(e, n),
      i = await r(D, n);
    return Cu(i);
  }
  function HD(e, u, t, r) {
    let {
        originalText: n,
        [me]: D,
        locStart: i,
        locEnd: a,
        [Symbol.for("printedComments")]: o,
      } = u,
      { node: s } = e,
      l = i(s),
      f = a(s);
    for (let p of D) i(p) >= l && a(p) <= f && o.add(p);
    let { printPrettierIgnored: c } = u.printer;
    return c ? c(e, u, t, r) : n.slice(l, f);
  }
  var YD = HD;
  async function xe(e, u) {
    ({ ast: e } = await vt(e, u));
    let t = new Map(),
      r = new Dn(e),
      n = wn(u),
      D = new Map();
    await JD(r, a, u, xe, D);
    let i = await yt(r, u, a, void 0, D);
    if ((bn(u), u.cursorOffset >= 0)) {
      if (u.nodeAfterCursor && !u.nodeBeforeCursor) return [Z, i];
      if (u.nodeBeforeCursor && !u.nodeAfterCursor) return [i, Z];
    }
    return i;
    function a(s, l) {
      return s === void 0 || s === r
        ? o(l)
        : Array.isArray(s)
          ? r.call(() => o(l), ...s)
          : r.call(() => o(l), s);
    }
    function o(s) {
      n(r);
      let l = r.node;
      if (l == null) return "";
      let f = We(l) && s === void 0;
      if (f && t.has(l)) return t.get(l);
      let c = yt(r, u, a, s, D);
      return (f && t.set(l, c), c);
    }
  }
  function yt(e, u, t, r, n) {
    let { node: D } = e,
      { printer: i } = u,
      a;
    switch (
      (i.hasPrettierIgnore?.(e)
        ? (a = YD(e, u, t, r))
        : n.has(D)
          ? (a = n.get(D))
          : (a = i.print(e, u, t, r)),
      D)
    ) {
      case u.cursorNode:
        a = ye(a, (o) => [Z, o, Z]);
        break;
      case u.nodeBeforeCursor:
        a = ye(a, (o) => [o, Z]);
        break;
      case u.nodeAfterCursor:
        a = ye(a, (o) => [Z, o]);
        break;
    }
    return (
      i.printComment &&
        Ou(D.comments) &&
        !i.willPrintOwnComments?.(e, u) &&
        (a = An(e, a, u)),
      a
    );
  }
  async function vt(e, u) {
    let t = e.comments ?? [];
    ((u[me] = t), (u[Symbol.for("printedComments")] = new Set()), hn(e, u));
    let {
      printer: { preprocess: r },
    } = u;
    return (
      (e = r ? await r(e, u) : e),
      {
        ast: e,
        comments: t,
      }
    );
  }
  function XD(e, u) {
    let { cursorOffset: t, locStart: r, locEnd: n, getVisitorKeys: D } = u,
      i = (p) => r(p) <= t && n(p) >= t,
      a = e,
      o = [e];
    for (let p of fn(e, {
      getVisitorKeys: D,
      filter: i,
    }))
      (o.push(p), (a = p));
    if (
      Fn(a, {
        getVisitorKeys: D,
      })
    )
      return {
        cursorNode: a,
      };
    let s,
      l,
      f = -1,
      c = Number.POSITIVE_INFINITY;
    for (; o.length > 0 && (s === void 0 || l === void 0);) {
      a = o.pop();
      let p = s !== void 0,
        F = l !== void 0;
      for (let h of we(a, {
        getVisitorKeys: D,
      })) {
        if (!p) {
          let d = n(h);
          d <= t && d > f && ((s = h), (f = d));
        }
        if (!F) {
          let d = r(h);
          d >= t && d < c && ((l = h), (c = d));
        }
      }
    }
    return {
      nodeBeforeCursor: s,
      nodeAfterCursor: l,
    };
  }
  var Bt = XD;
  function ZD(e, u) {
    let { printer: t } = u,
      r = t.massageAstNode;
    if (!r) return e;
    let { getVisitorKeys: n } = t,
      { ignoredProperties: D } = r;
    return i(e);
    function i(a, o) {
      if (!We(a)) return a;
      if (Array.isArray(a)) return a.map((c) => i(c, o)).filter(Boolean);
      let s = {},
        l = new Set(n(a));
      for (let c in a)
        !Se(a, c) || D?.has(c) || (l.has(c) ? (s[c] = i(a[c], a)) : (s[c] = a[c]));
      let f = r(a, s, o);
      if (f !== null) return f ?? s;
    }
  }
  var QD = ZD,
    ei =
      Array.prototype.findLastIndex ??
      function (e) {
        for (let u = this.length - 1; u >= 0; u--) {
          let t = this[u];
          if (e(t, u, this)) return u;
        }
        return -1;
      },
    ui = le("findLastIndex", function () {
      if (Array.isArray(this)) return ei;
    }),
    ti = ui;
  function E(e) {
    let u = new Set(e);
    return (t) => u.has(t?.type);
  }
  var Qi = E([
      "TSAsExpression",
      "TSSatisfiesExpression",
      "AsExpression",
      "AsConstExpression",
      "SatisfiesExpression",
    ]),
    eo = E(["SatisfiesExpression", "TSSatisfiesExpression"]),
    uo = E(["TSUnionType", "UnionTypeAnnotation"]),
    to = E(["TSIntersectionType", "IntersectionTypeAnnotation"]),
    ro = E(["TupleTypeAnnotation", "TSTupleType"]),
    no = E(["TSConditionalType", "ConditionalTypeAnnotation"]),
    Do = E(["TSTemplateLiteralType", "TemplateLiteralTypeAnnotation"]),
    io = E(["TSImportType", "ImportType"]),
    oo = E(["TSExternalModuleReference", "ExternalModuleReference"]),
    ao = E(["TSTypeAliasDeclaration", "TypeAlias"]),
    so = E(["ReturnStatement", "ThrowStatement"]),
    lo = E(["ReturnStatement", "ThrowStatement", "YieldExpression", "UnaryExpression"]),
    co = E([
      "ExportDefaultDeclaration",
      "ExportNamedDeclaration",
      "ExportAllDeclaration",
      "DeclareExportDeclaration",
      "DeclareExportAllDeclaration",
    ]),
    ri = E(["TSExportAssignment", "ExportAssignment"]),
    fo = E(["AbstractMethodDefinition", "TSAbstractMethodDefinition"]),
    Fo = E(["AbstractPropertyDefinition", "TSAbstractPropertyDefinition"]),
    ni = [
      "ClassProperty",
      "PropertyDefinition",
      "ClassPrivateProperty",
      "ClassAccessorProperty",
      "AccessorProperty",
      "AbstractPropertyDefinition",
      "TSAbstractPropertyDefinition",
      "TSAbstractAccessorProperty",
    ],
    po = E(ni),
    ho = E(["TSParameterProperty", "ParameterProperty"]),
    Co = E(["TSNonNullExpression", "NonNullExpression"]),
    Eo = E(["ArrayExpression"]),
    mo = E(["ObjectExpression"]),
    go = E([
      "Literal",
      "BooleanLiteral",
      "BigIntLiteral",
      "DirectiveLiteral",
      "NullLiteral",
      "NumericLiteral",
      "RegExpLiteral",
      "StringLiteral",
    ]),
    yo = E(["ObjectTypeAnnotation", "TSTypeLiteral", "TSMappedType"]),
    vo = E(["FunctionExpression", "ArrowFunctionExpression"]),
    Bo = E(["JSXElement", "JSXFragment"]),
    Ao = E(["BinaryExpression", "LogicalExpression", "NGPipeExpression"]),
    bo = E(["CallExpression", "OptionalCallExpression"]),
    wo = E(["MemberExpression", "OptionalMemberExpression"]),
    So = E(["CallExpression", "OptionalCallExpression", "NewExpression"]),
    ko = E(["CallExpression", "OptionalCallExpression", "NewExpression", "ImportExpression"]),
    xo = E(["ChainExpression", "TSNonNullExpression", "NonNullExpression"]),
    No = E(["TSArrayType", "ArrayTypeAnnotation"]),
    To = E(["TSTypeParameterInstantiation", "TypeParameterInstantiation"]),
    Oo = E(["TSTypeAnnotation", "TypeAnnotation"]),
    _o = E(["TSModuleDeclaration", "DeclareModule", "DeclareNamespace"]),
    Po = E(["TSConstructorType", "ConstructorTypeAnnotation"]),
    Io = E(["ClassDeclaration", "ClassExpression"]),
    jo = E(["ImportNamespaceSpecifier", "ExportNamespaceSpecifier"]),
    Lo = E(["TSEnumDeclaration", "EnumDeclaration", "DeclareEnum"]),
    $o = E(["TSEnumBody", "EnumBody"]);
  function Di(e, u) {
    return ((u = new Set(u)), e.find((t) => bt.has(t.type) && u.has(t)));
  }
  function At(e) {
    let u = ti(0, e, (t) => t.type !== "Program" && t.type !== "File");
    return u === -1 ? e : e.slice(0, u + 1);
  }
  function ii(e, u, t) {
    let { locStart: r, locEnd: n } = t,
      [D, ...i] = e,
      [a, ...o] = u;
    if (D === a) return [D, a];
    let s = r(D);
    for (let f of At(o))
      if (r(f) >= s) a = f;
      else break;
    let l = n(a);
    for (let f of At(i)) {
      if (n(f) <= l) eu(t, f) && (D = f);
      else break;
      if (D === a) break;
    }
    return [D, a];
  }
  function Qe(e, u, t, r, n = [], D, i) {
    let { locStart: a, locEnd: o } = i,
      s = a(e),
      l = o(e);
    if (u > l || u < s || (D === "rangeEnd" && u === s) || (D === "rangeStart" && u === l))
      return;
    let f = [e, ...n],
      c = Lu(e, f, {
        cache: $u,
        locStart: a,
        locEnd: o,
        getVisitorKeys: t.getVisitorKeys,
        filter: t.printer.canAttachComment,
        getChildren: t.printer.getCommentChildNodes,
      });
    for (let p of c) {
      let F = Qe(p, u, t, r, f, D, i);
      if (F) return F;
    }
    if (r(e, n[0])) return f;
  }
  function oi(e, u) {
    return (
      (u?.type === "ForStatement" && u.init === e) ||
      ((u?.type === "ForInStatement" || u?.type === "ForOfStatement") && u.left === e)
    );
  }
  function ai(e, u) {
    let { type: t } = e;
    return (
      u?.type !== "DeclareExportDeclaration" &&
      t !== "TypeParameterDeclaration" &&
      t !== "TSTypeParameterDeclaration" &&
      !(t === "VariableDeclaration" && oi(e, u)) &&
      (t === "Directive" ||
        t === "TypeAlias" ||
        ri(e) ||
        t.startsWith("Declare") ||
        t.startsWith("TSDeclare") ||
        t.endsWith("Statement") ||
        t.endsWith("Declaration"))
    );
  }
  var bt = new Set([
      "JsonRoot",
      "ObjectExpression",
      "ArrayExpression",
      "StringLiteral",
      "NumericLiteral",
      "BooleanLiteral",
      "NullLiteral",
      "UnaryExpression",
      "TemplateLiteral",
    ]),
    si = new Set([
      "OperationDefinition",
      "FragmentDefinition",
      "VariableDefinition",
      "TypeExtensionDefinition",
      "ObjectTypeDefinition",
      "FieldDefinition",
      "DirectiveDefinition",
      "EnumTypeDefinition",
      "EnumValueDefinition",
      "InputValueDefinition",
      "InputObjectTypeDefinition",
      "SchemaDefinition",
      "OperationTypeDefinition",
      "InterfaceTypeDefinition",
      "UnionTypeDefinition",
      "ScalarTypeDefinition",
    ]);
  function eu(e, u, t) {
    if (!u) return !1;
    switch (e.parser) {
      case "flow":
      case "babel":
      case "babel-flow":
      case "babel-ts":
      case "typescript":
      case "acorn":
      case "espree":
      case "meriyah":
      case "oxc":
      case "oxc-ts":
      case "yuku":
      case "yuku-ts":
      case "__babel_estree":
        return ai(u, t);
      case "json":
      case "json5":
      case "jsonc":
      case "json-stringify":
        return bt.has(u.type);
      case "graphql":
        return si.has(u.kind);
      case "vue":
        return u.tag !== "root";
    }
    return !1;
  }
  function li(e, u, t) {
    let { rangeStart: r, rangeEnd: n } = u;
    U(n > r);
    let D = e.slice(r, n).search(/\S/),
      i = D === -1;
    if (!i) for (r += D; n > r && !/\S/.test(e[n - 1]); --n);
    let a = u.printer.features?.experimental_locForRangeFormat ?? u,
      o = Qe(t, r, u, (F, h) => eu(u, F, h), [], "rangeStart", a);
    if (!o) return;
    let s = i ? o : Qe(t, n, u, (F) => eu(u, F), [], "rangeEnd", a);
    if (!s) return;
    let l, f;
    if (t.type === "JsonRoot") {
      let F = Di(o, s);
      ((l = F), (f = F));
    } else [l, f] = ii(o, s, u);
    let { locStart: c, locEnd: p } = a;
    return [Math.min(c(l), c(f)), Math.max(p(l), p(f))];
  }
  var wt = Symbol("cursor");
  async function St(e, u, t = 0) {
    if (!e || e.trim().length === 0)
      return {
        formatted: "",
        cursorOffset: -1,
        comments: [],
      };
    let { ast: r, text: n } = await de(e, u);
    u.cursorOffset >= 0 &&
      (u = {
        ...u,
        ...Bt(r, u),
      });
    let D = await xe(r, u, t);
    t > 0 && (D = gu([z, D], t, u.tabWidth));
    let i = be(D, u);
    if (t > 0) {
      let o = i.formatted.trim();
      (i.cursorNodeStart !== void 0 &&
        ((i.cursorNodeStart -= i.formatted.indexOf(o)),
        i.cursorNodeStart < 0 &&
          ((i.cursorNodeStart = 0), (i.cursorNodeText = i.cursorNodeText.trimStart())),
        i.cursorNodeStart + i.cursorNodeText.length > o.length &&
          (i.cursorNodeText = i.cursorNodeText.trimEnd())),
        (i.formatted = o + _e(u.endOfLine)));
    }
    let a = u[me];
    if (u.cursorOffset >= 0) {
      let o, s, l, f;
      if ((u.cursorNode || u.nodeBeforeCursor || u.nodeAfterCursor) && i.cursorNodeText) {
        if (((l = i.cursorNodeStart), (f = i.cursorNodeText), u.cursorNode))
          ((o = u.locStart(u.cursorNode)), (s = n.slice(o, u.locEnd(u.cursorNode))));
        else {
          if (!u.nodeBeforeCursor && !u.nodeAfterCursor)
            throw new Error(
              "Cursor location must contain at least one of cursorNode, nodeBeforeCursor, nodeAfterCursor",
            );
          o = u.nodeBeforeCursor ? u.locEnd(u.nodeBeforeCursor) : 0;
          let C = u.nodeAfterCursor ? u.locStart(u.nodeAfterCursor) : n.length;
          s = n.slice(o, C);
        }
      } else ((o = 0), (s = n), (l = 0), (f = i.formatted));
      let c = u.cursorOffset - o;
      if (s === f)
        return {
          formatted: i.formatted,
          cursorOffset: l + c,
          comments: a,
        };
      let p = s.split("");
      p.splice(c, 0, wt);
      let F = f.split(""),
        h = qt(p, F),
        d = l;
      for (let C of h)
        if (C.removed) {
          if (C.value.includes(wt)) break;
        } else d += C.count;
      return {
        formatted: i.formatted,
        cursorOffset: d,
        comments: a,
      };
    }
    return {
      formatted: i.formatted,
      cursorOffset: -1,
      comments: a,
    };
  }
  async function ci(e, u) {
    let { ast: t, text: r } = await de(e, u),
      [n, D] = li(r, u, t) ?? [0, 0],
      i = r.slice(n, D),
      a = Math.min(
        n,
        r.lastIndexOf(
          `
`,
          n,
        ) + 1,
      ),
      o = r.slice(a, n).match(/^\s*/)[0],
      s = Ve(o, u.tabWidth),
      l = await St(
        i,
        {
          ...u,
          rangeStart: 0,
          rangeEnd: Number.POSITIVE_INFINITY,
          cursorOffset: u.cursorOffset > n && u.cursorOffset <= D ? u.cursorOffset - n : -1,
          endOfLine: "lf",
        },
        s,
      ),
      f = l.formatted.trimEnd(),
      { cursorOffset: c } = u;
    c > D ? (c += f.length - i.length) : l.cursorOffset >= 0 && (c = l.cursorOffset + n);
    let p = r.slice(0, n) + f + r.slice(D);
    if (u.endOfLine !== "lf") {
      let F = _e(u.endOfLine);
      (c >= 0 &&
        F ===
          `\r
` &&
        (c += fu(
          p.slice(0, c),
          `
`,
        )),
        (p = Ce(
          0,
          p,
          `
`,
          F,
        )));
    }
    return {
      formatted: p,
      cursorOffset: c,
      comments: l.comments,
    };
  }
  function uu(e, u, t) {
    return typeof u != "number" || Number.isNaN(u) || u < 0 || u > e.length ? t : u;
  }
  function kt(e, u) {
    let { cursorOffset: t, rangeStart: r, rangeEnd: n } = u;
    return (
      (t = uu(e, t, -1)),
      (r = uu(e, r, 0)),
      (n = uu(e, n, e.length)),
      {
        ...u,
        cursorOffset: t,
        rangeStart: r,
        rangeEnd: n,
      }
    );
  }
  function xt(e, u) {
    let { cursorOffset: t, rangeStart: r, rangeEnd: n, endOfLine: D } = kt(e, u),
      i = un(e);
    if (
      (i && ((e = e.slice(1)), t--, r--, n--), D === "auto" && (D = Xt(e)), e.includes("\r"))
    ) {
      let a = (o) =>
        fu(
          e.slice(0, Math.max(o, 0)),
          `\r
`,
        );
      ((t -= a(t)), (r -= a(r)), (n -= a(n)), (e = er(e)));
    }
    return {
      hasBom: i,
      text: e,
      options: kt(e, {
        ...u,
        cursorOffset: t,
        rangeStart: r,
        rangeEnd: n,
        endOfLine: D,
      }),
    };
  }
  async function Nt(e, u) {
    let t = await Ze(u);
    return !t.hasPragma || t.hasPragma(e);
  }
  async function fi(e, u) {
    return (await Ze(u)).hasIgnorePragma?.(e);
  }
  async function Tt(e, u) {
    let { hasBom: t, text: r, options: n } = xt(e, await ie(u));
    if (
      (n.rangeStart >= n.rangeEnd && r !== "") ||
      (n.requirePragma && !(await Nt(r, n))) ||
      (n.checkIgnorePragma && (await fi(r, n)))
    )
      return {
        formatted: e,
        cursorOffset: u.cursorOffset,
        comments: [],
      };
    let D;
    return (
      n.rangeStart > 0 || n.rangeEnd < r.length
        ? (D = await ci(r, n))
        : (!n.requirePragma &&
            n.insertPragma &&
            n.printer.insertPragma &&
            !(await Nt(r, n)) &&
            (r = n.printer.insertPragma(r)),
          (D = await St(r, n))),
      t && ((D.formatted = tn(D.formatted)), D.cursorOffset >= 0 && D.cursorOffset++),
      D
    );
  }
  async function Fi(e, u, t) {
    let { text: r, options: n } = xt(e, await ie(u)),
      D = await de(r, n);
    return (
      t &&
        (t.preprocessForPrint && (D.ast = await vt(D.ast, n)),
        t.massage && (D.ast = QD(D.ast, n))),
      D
    );
  }
  async function pi(e, u) {
    u = await ie(u);
    let t = await xe(e, u);
    return be(t, u);
  }
  async function di(e, u) {
    let t = Tr(e),
      { formatted: r } = await Tt(t, {
        ...u,
        parser: "__js_expression",
      });
    return r;
  }
  async function hi(e, u) {
    u = await ie(u);
    let { ast: t } = await de(e, u);
    return (
      u.cursorOffset >= 0 &&
        (u = {
          ...u,
          ...Bt(t, u),
        }),
      xe(t, u)
    );
  }
  async function Ci(e, u) {
    return be(e, await ie(u));
  }
  var Ot = {};
  Te(Ot, {
    builders: () => Ei,
    printer: () => mi,
    utils: () => gi,
  });
  var Ei = {
      join: vu,
      line: Bu,
      softline: kr,
      hardline: z,
      literalline: bu,
      group: yu,
      conditionalGroup: Ar,
      fill: Br,
      lineSuffix: $e,
      lineSuffixBoundary: xr,
      cursor: Z,
      breakParent: Be,
      ifBreak: br,
      trim: Nr,
      indent: ve,
      indentIfBreak: wr,
      align: re,
      addAlignmentToDoc: gu,
      markAsRoot: mu,
      dedentToRoot: yr,
      dedent: vr,
      hardlineWithoutBreakParent: Le,
      literallineWithoutBreakParent: Au,
      label: Sr,
      concat: (e) => e,
    },
    mi = {
      printDocToString: be,
    },
    gi = {
      willBreak: lr,
      traverseDoc: Ie,
      findInDoc: je,
      mapDoc: ge,
      removeLines: Fr,
      stripTrailingHardline: Cu,
      replaceEndOfLine: hr,
      canBreak: Er,
    },
    yi = "3.10.3",
    _t = {};
  Te(_t, {
    addDanglingComment: () => ee,
    addLeadingComment: () => Fe,
    addTrailingComment: () => pe,
    getAlignmentSize: () => Ve,
    getIndentSize: () => Si,
    getMaxContinuousCount: () => Ni,
    getNextNonSpaceNonCommentCharacter: () => Oi,
    getNextNonSpaceNonCommentCharacterIndex: () => Vi,
    getPreferredQuote: () => Ii,
    getStringWidth: () => Me,
    hasNewline: () => G,
    hasNewlineInRange: () => Li,
    hasSpaces: () => Mi,
    isNextLineEmpty: () => qi,
    isNextLineEmptyAfterIndex: () => Du,
    isPreviousLineEmpty: () => zi,
    makeString: () => Ui,
    skip: () => fe,
    skipEverythingButNewLine: () => Pu,
    skipInlineComment: () => tu,
    skipNewline: () => Q,
    skipSpaces: () => J,
    skipToLineEnd: () => _u,
    skipTrailingComment: () => ru,
    skipWhitespace: () => sn,
  });
  function vi(e, u) {
    if (u === !1) return !1;
    if (e.charAt(u) === "/" && e.charAt(u + 1) === "*") {
      for (let t = u + 2; t < e.length; ++t)
        if (e.charAt(t) === "*" && e.charAt(t + 1) === "/") return t + 2;
    }
    return u;
  }
  var tu = vi;
  function Bi(e, u) {
    return u === !1 ? !1 : e.charAt(u) === "/" && e.charAt(u + 1) === "/" ? Pu(e, u) : u;
  }
  var ru = Bi;
  function Ai(e, u) {
    let t = null,
      r = u;
    for (; r !== t;) ((t = r), (r = J(e, r)), (r = tu(e, r)), (r = ru(e, r)), (r = Q(e, r)));
    return r;
  }
  var nu = Ai;
  function bi(e, u) {
    let t = null,
      r = u;
    for (; r !== t;) ((t = r), (r = _u(e, r)), (r = tu(e, r)), (r = J(e, r)));
    return ((r = ru(e, r)), (r = Q(e, r)), r !== !1 && G(e, r));
  }
  var Du = bi;
  function wi(e, u) {
    let t = e.lastIndexOf(`
`);
    return t === -1 ? 0 : Ve(e.slice(t + 1).match(/^[\t ]*/)[0], u);
  }
  var Si = wi;
  function ki(e) {
    if (typeof e != "string") throw new TypeError("Expected a string");
    return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
  }
  function xi(e, u) {
    let t = e.matchAll(new RegExp(`(?:${ki(u)})+`, "g"));
    return (
      t.reduce || (t = [...t]),
      t.reduce((r, [n]) => Math.max(r, n.length), 0) / u.length
    );
  }
  var Ni = xi;
  function Ti(e, u) {
    let t = nu(e, u);
    return t === !1 ? "" : e.charAt(t);
  }
  var Oi = Ti,
    Pt = Object.freeze({
      character: "'",
      codePoint: 39,
    }),
    It = Object.freeze({
      character: '"',
      codePoint: 34,
    }),
    _i = Object.freeze({
      preferred: Pt,
      alternate: It,
    }),
    Pi = Object.freeze({
      preferred: It,
      alternate: Pt,
    });
  function Ii(e, u) {
    let { preferred: t, alternate: r } = u === !0 || u === "'" ? _i : Pi,
      { length: n } = e,
      D = 0,
      i = 0;
    for (let a = 0; a < n; a++) {
      let o = e.charCodeAt(a);
      o === t.codePoint ? D++ : o === r.codePoint && i++;
    }
    return (D > i ? r : t).character;
  }
  function ji(e, u, t) {
    for (let r = u; r < t; ++r)
      if (
        e.charAt(r) ===
        `
`
      )
        return !0;
    return !1;
  }
  var Li = ji;
  function $i(e, u, t = {}) {
    return J(e, t.backwards ? u - 1 : u, t) !== u;
  }
  var Mi = $i;
  function Ri(e, u, t) {
    return nu(e, t(u));
  }
  function Vi(e, u) {
    return arguments.length === 2 || typeof u == "number" ? nu(e, u) : Ri(...arguments);
  }
  function Wi(e, u, t) {
    return qe(e, t(u));
  }
  function zi(e, u) {
    return arguments.length === 2 || typeof u == "number" ? qe(e, u) : Wi(...arguments);
  }
  function Ki(e, u, t) {
    return Du(e, t(u));
  }
  function Ui(e, u, t) {
    let r = u === '"' ? "'" : '"',
      n = Ce(0, e, /\\(.)|(["'])/gs, (D, i, a) =>
        i === r
          ? i
          : a === u
            ? "\\" + a
            : a || (t && /^[^\n\r"'0-7\\bfnrt-vx\u2028\u2029]$/.test(i) ? i : "\\" + i),
      );
    return u + n + u;
  }
  function qi(e, u) {
    return arguments.length === 2 || typeof u == "number" ? Du(e, u) : Ki(...arguments);
  }
  function ue(e, u = 1) {
    return async (...t) => {
      let r = t[u] ?? {},
        n = r.plugins ?? [];
      return (
        (t[u] = {
          ...r,
          plugins: Array.isArray(n) ? n : Object.values(n),
        }),
        await e(...t)
      );
    };
  }
  var jt = ue(Tt);
  async function Lt(e, u) {
    let { formatted: t } = await jt(e, {
      ...u,
      cursorOffset: -1,
    });
    return t;
  }
  async function Ji(e, u) {
    return (await Lt(e, u)) === e;
  }
  var Gi = ue(qu, 0),
    Hi = {
      parse: ue(Fi),
      formatAST: ue(pi),
      formatDoc: ue(di),
      printToDoc: ue(hi),
      printDocToString: ue(Ci),
    };
  return Rt(au);
});
