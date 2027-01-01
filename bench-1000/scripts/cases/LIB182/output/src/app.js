var Wu = Object.defineProperty,
  xe = (e, t) => {
    for (var u in t)
      Wu(e, u, {
        get: t[u],
        enumerable: !0,
      });
  },
  st = {};
xe(st, {
  __debug: () => $u,
  check: () => Lu,
  doc: () => et,
  format: () => ot,
  formatWithCursor: () => it,
  getSupportInfo: () => ju,
  util: () => tt,
  version: () => _u,
});
var ae =
    (e, t) =>
    (u, r, ...n) =>
      u | 1 && r == null ? void 0 : (t.call(r) ?? r[e]).apply(r, n),
  zu =
    String.prototype.replaceAll ??
    function (e, t) {
      return e.global ? this.replace(e, t) : this.split(e).join(t);
    },
  Ku = ae("replaceAll", function () {
    if (typeof this == "string") return zu;
  }),
  pe = Ku,
  Uu = class {
    diff(e, t, u = {}) {
      let r;
      typeof u == "function" ? ((r = u), (u = {})) : "callback" in u && (r = u.callback);
      let n = this.castInput(e, u),
        D = this.castInput(t, u),
        i = this.removeEmpty(this.tokenize(n, u)),
        a = this.removeEmpty(this.tokenize(D, u));
      return this.diffWithOptionsObj(i, a, u, r);
    }
    diffWithOptionsObj(e, t, u, r) {
      var n;
      let D = (C) => {
          if (((C = this.postProcess(C, u)), r)) {
            setTimeout(function () {
              r(C);
            }, 0);
            return;
          } else return C;
        },
        i = t.length,
        a = e.length,
        o = 1,
        s = i + a;
      u.maxEditLength != null && (s = Math.min(s, u.maxEditLength));
      let l = (n = u.timeout) !== null && n !== void 0 ? n : 1 / 0,
        F = Date.now() + l,
        c = [
          {
            oldPos: -1,
            lastComponent: void 0,
          },
        ],
        p = this.extractCommon(c[0], t, e, 0, u);
      if (c[0].oldPos + 1 >= a && p + 1 >= i)
        return D(this.buildValues(c[0].lastComponent, t, e));
      let f = -1 / 0,
        h = 1 / 0,
        d = () => {
          for (let C = Math.max(f, -o); C <= Math.min(h, o); C += 2) {
            let m,
              y = c[C - 1],
              g = c[C + 1];
            y && (c[C - 1] = void 0);
            let b = !1;
            if (g) {
              let w = g.oldPos - C;
              b = g && 0 <= w && w < i;
            }
            let A = y && y.oldPos + 1 < a;
            if (!b && !A) {
              c[C] = void 0;
              continue;
            }
            if (
              (!A || (b && y.oldPos < g.oldPos)
                ? (m = this.addToPath(g, !0, !1, 0, u))
                : (m = this.addToPath(y, !1, !0, 1, u)),
              (p = this.extractCommon(m, t, e, C, u)),
              m.oldPos + 1 >= a && p + 1 >= i)
            )
              return D(this.buildValues(m.lastComponent, t, e)) || !0;
            ((c[C] = m),
              m.oldPos + 1 >= a && (h = Math.min(h, C - 1)),
              p + 1 >= i && (f = Math.max(f, C + 1)));
          }
          o++;
        };
      if (r)
        (function C() {
          setTimeout(function () {
            if (o > s || Date.now() > F) return r(void 0);
            d() || C();
          }, 0);
        })();
      else
        for (; o <= s && Date.now() <= F;) {
          let C = d();
          if (C) return C;
        }
    }
    addToPath(e, t, u, r, n) {
      let D = e.lastComponent;
      return D && !n.oneChangePerToken && D.added === t && D.removed === u
        ? {
            oldPos: e.oldPos + r,
            lastComponent: {
              count: D.count + 1,
              added: t,
              removed: u,
              previousComponent: D.previousComponent,
            },
          }
        : {
            oldPos: e.oldPos + r,
            lastComponent: {
              count: 1,
              added: t,
              removed: u,
              previousComponent: D,
            },
          };
    }
    extractCommon(e, t, u, r, n) {
      let D = t.length,
        i = u.length,
        a = e.oldPos,
        o = a - r,
        s = 0;
      for (; o + 1 < D && a + 1 < i && this.equals(u[a + 1], t[o + 1], n);)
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
    equals(e, t, u) {
      return u.comparator
        ? u.comparator(e, t)
        : e === t || (!!u.ignoreCase && e.toLowerCase() === t.toLowerCase());
    }
    removeEmpty(e) {
      let t = [];
      for (let u = 0; u < e.length; u++) e[u] && t.push(e[u]);
      return t;
    }
    castInput(e, t) {
      return e;
    }
    tokenize(e, t) {
      return Array.from(e);
    }
    join(e) {
      return e.join("");
    }
    postProcess(e, t) {
      return e;
    }
    get useLongestToken() {
      return !1;
    }
    buildValues(e, t, u) {
      let r = [],
        n;
      for (; e;) (r.push(e), (n = e.previousComponent), delete e.previousComponent, (e = n));
      r.reverse();
      let D = r.length,
        i = 0,
        a = 0,
        o = 0;
      for (; i < D; i++) {
        let s = r[i];
        if (s.removed) ((s.value = this.join(u.slice(o, o + s.count))), (o += s.count));
        else {
          if (!s.added && this.useLongestToken) {
            let l = t.slice(a, a + s.count);
            ((l = l.map(function (F, c) {
              let p = u[o + c];
              return p.length > F.length ? p : F;
            })),
              (s.value = this.join(l)));
          } else s.value = this.join(t.slice(a, a + s.count));
          ((a += s.count), s.added || (o += s.count));
        }
      }
      return r;
    }
  },
  qu = class extends Uu {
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
  Ju = new qu();
function Gu(e, t, u) {
  return Ju.diff(e, t, u);
}
var Hu = () => {},
  U = Hu,
  lt = "cr",
  ct = "crlf",
  Yu = "lf",
  Xu = Yu,
  Ne = "\r",
  Ft = `\r
`,
  de = `
`,
  Zu = de;
function Qu(e) {
  let t = e.indexOf(Ne);
  return t !== -1 ? (e.charAt(t + 1) === de ? ct : lt) : Xu;
}
function Te(e) {
  return e === lt ? Ne : e === ct ? Ft : Zu;
}
var er = new Map([
  [de, /\n/g],
  [Ne, /\r/g],
  [Ft, /\r\n/g],
]);
function ft(e, t) {
  let u = er.get(t);
  return e.match(u)?.length ?? 0;
}
var tr = /\r\n?/g;
function ur(e) {
  return pe(0, e, tr, de);
}
var he = Symbol.for("comments");
function rr(e) {
  return this[e < 0 ? this.length + e : e];
}
var nr = ae("at", function () {
    if (Array.isArray(this) || typeof this == "string") return rr;
  }),
  B = nr,
  Y = "string",
  L = "array",
  q = "cursor",
  j = "indent",
  $ = "align",
  M = "trim",
  S = "group",
  T = "fill",
  k = "if-break",
  R = "indent-if-break",
  V = "line-suffix",
  W = "line-suffix-boundary",
  v = "line",
  O = "label",
  x = "break-parent",
  pt = new Set([q, j, $, M, S, T, k, R, V, W, v, O, x]);
function Dr(e) {
  let t = e.length;
  for (
    ;
    t > 0 &&
    (e[t - 1] === "\r" ||
      e[t - 1] ===
        `
`);
  )
    t--;
  return t < e.length ? e.slice(0, t) : e;
}
function Oe(e, t, u) {
  if (!e.has(t)) {
    let r = u(t);
    e.set(t, r);
  }
  return e.get(t);
}
function ir(e) {
  if (typeof e == "string") return Y;
  if (Array.isArray(e)) return L;
  if (!e) return;
  let { type: t } = e;
  if (pt.has(t)) return t;
}
var X = ir,
  or = (e) =>
    new Intl.ListFormat("en-US", {
      type: "disjunction",
    }).format(e);
function ar(e) {
  let t = e === null ? "null" : typeof e;
  if (t !== "string" && t !== "object")
    return `Unexpected doc '${t}', 
Expected it to be 'string' or 'object'.`;
  if (X(e)) throw new Error("doc is valid.");
  let u = Object.prototype.toString.call(e);
  if (u !== "[object Object]") return `Unexpected doc '${u}'.`;
  let r = or([...pt].map((n) => `'${n}'`));
  return `Unexpected doc.type '${e.type}'.
Expected it to be ${r}.`;
}
var sr = class extends Error {
    name = "InvalidDocError";
    constructor(e) {
      (super(ar(e)), (this.doc = e));
    }
  },
  re = sr,
  dt = {};
function lr(e, t, u, r) {
  let n = [e];
  for (; n.length > 0;) {
    let D = n.pop();
    if (D === dt) {
      u(n.pop());
      continue;
    }
    u && n.push(D, dt);
    let i = X(D);
    if (!i) throw new re(D);
    if (t?.(D) !== !1)
      switch (i) {
        case L:
        case T: {
          let a = i === L ? D : D.parts;
          for (let o = a.length, s = o - 1; s >= 0; --s) n.push(a[s]);
          break;
        }
        case k:
          n.push(D.flatContents, D.breakContents);
          break;
        case S:
          if (r && D.expandedStates)
            for (let a = D.expandedStates.length, o = a - 1; o >= 0; --o)
              n.push(D.expandedStates[o]);
          else n.push(D.contents);
          break;
        case $:
        case j:
        case R:
        case O:
        case V:
          n.push(D.contents);
          break;
        case Y:
        case q:
        case M:
        case W:
        case v:
        case x:
          break;
        default:
          throw new re(D);
      }
  }
}
var _e = lr;
function Ce(e, t) {
  if (typeof e == "string") return t(e);
  let u = new Map();
  return r(e);
  function r(D) {
    return Oe(u, D, n);
  }
  function n(D) {
    switch (X(D)) {
      case L:
        return t(D.map(r));
      case T:
        return t({
          ...D,
          parts: D.parts.map(r),
        });
      case k:
        return t({
          ...D,
          breakContents: r(D.breakContents),
          flatContents: r(D.flatContents),
        });
      case S: {
        let { expandedStates: i, contents: a } = D;
        return (
          i ? ((i = i.map(r)), (a = i[0])) : (a = r(a)),
          t({
            ...D,
            contents: a,
            expandedStates: i,
          })
        );
      }
      case $:
      case j:
      case R:
      case O:
      case V:
        return t({
          ...D,
          contents: r(D.contents),
        });
      case Y:
      case q:
      case M:
      case W:
      case v:
      case x:
        return t(D);
      default:
        throw new re(D);
    }
  }
}
function Pe(e, t, u) {
  let r = u,
    n = !1;
  function D(i) {
    if (n) return !1;
    let a = t(i);
    a !== void 0 && ((n = !0), (r = a));
  }
  return (_e(e, D), r);
}
function cr(e) {
  if ((e.type === S && e.break) || (e.type === v && e.hard) || e.type === x) return !0;
}
function Fr(e) {
  return Pe(e, cr, !1);
}
function ht(e) {
  if (e.length > 0) {
    let t = B(0, e, -1);
    !t.expandedStates && !t.break && (t.break = "propagated");
  }
  return null;
}
function fr(e) {
  let t = new Set(),
    u = [];
  function r(D) {
    if ((D.type === x && ht(u), D.type === S)) {
      if ((u.push(D), t.has(D))) return !1;
      t.add(D);
    }
  }
  function n(D) {
    D.type === S && u.pop().break && ht(u);
  }
  _e(e, r, n, !0);
}
function pr(e) {
  return e.type === v && !e.hard ? (e.soft ? "" : " ") : e.type === k ? e.flatContents : e;
}
function dr(e) {
  return Ce(e, pr);
}
function Ct(e) {
  for (e = [...e]; e.length >= 2 && B(0, e, -2).type === v && B(0, e, -1).type === x;)
    e.length -= 2;
  if (e.length > 0) {
    let t = se(B(0, e, -1));
    e[e.length - 1] = t;
  }
  return e;
}
function se(e) {
  switch (X(e)) {
    case j:
    case R:
    case S:
    case V:
    case O: {
      let t = se(e.contents);
      return {
        ...e,
        contents: t,
      };
    }
    case k:
      return {
        ...e,
        breakContents: se(e.breakContents),
        flatContents: se(e.flatContents),
      };
    case T:
      return {
        ...e,
        parts: Ct(e.parts),
      };
    case L:
      return Ct(e);
    case Y:
      return Dr(e);
    case $:
    case q:
    case M:
    case W:
    case v:
    case x:
      break;
    default:
      throw new re(e);
  }
  return e;
}
function Et(e) {
  return se(Cr(e));
}
function hr(e) {
  switch (X(e)) {
    case T: {
      let { parts: t } = e;
      if (t.every((u) => u === "")) return "";
      if (t.length === 1) return t[0];
      break;
    }
    case S:
      if (!e.contents && !e.id && !e.break && !e.expandedStates) return "";
      if (
        e.contents.type === S &&
        e.contents.id === e.id &&
        e.contents.break === e.break &&
        e.contents.expandedStates === e.expandedStates
      )
        return e.contents;
      break;
    case $:
    case j:
    case R:
    case V:
      if (!e.contents) return "";
      break;
    case k:
      if (!e.flatContents && !e.breakContents) return "";
      break;
    case L: {
      let t = [];
      for (let u of e) {
        if (!u) continue;
        let [r, ...n] = Array.isArray(u) ? u : [u];
        (typeof r == "string" && typeof B(0, t, -1) == "string"
          ? (t[t.length - 1] += r)
          : t.push(r),
          t.push(...n));
      }
      return t.length === 0 ? "" : t.length === 1 ? t[0] : t;
    }
    case Y:
    case q:
    case M:
    case W:
    case v:
    case O:
    case x:
      break;
    default:
      throw new re(e);
  }
  return e;
}
function Cr(e) {
  return Ce(e, (t) => hr(t));
}
function Er(e, t = wt) {
  return Ce(e, (u) =>
    typeof u == "string"
      ? vt(
          t,
          u.split(`
`),
        )
      : u,
  );
}
function mr(e) {
  if (e.type === v) return !0;
}
function gr(e) {
  return Pe(e, mr, !1);
}
function Ee(e, t) {
  return e.type === O
    ? {
        ...e,
        contents: t(e.contents),
      }
    : t(e);
}
var _ = U,
  mt = U,
  yr = U,
  Br = U;
function me(e) {
  return (
    _(e),
    {
      type: j,
      contents: e,
    }
  );
}
function ne(e, t) {
  return (
    Br(e),
    _(t),
    {
      type: $,
      contents: t,
      n: e,
    }
  );
}
function vr(e) {
  return ne(Number.NEGATIVE_INFINITY, e);
}
function gt(e) {
  return ne(
    {
      type: "root",
    },
    e,
  );
}
function Ar(e) {
  return ne(-1, e);
}
function yt(e, t, u) {
  _(e);
  let r = e;
  if (t > 0) {
    for (let n = 0; n < Math.floor(t / u); ++n) r = me(r);
    ((r = ne(t % u, r)), (r = ne(Number.NEGATIVE_INFINITY, r)));
  }
  return r;
}
var ge = {
    type: x,
  },
  Z = {
    type: q,
  };
function br(e) {
  return (
    yr(e),
    {
      type: T,
      parts: e,
    }
  );
}
function Bt(e, t = {}) {
  return (
    _(e),
    mt(t.expandedStates, !0),
    {
      type: S,
      id: t.id,
      contents: e,
      break: !!t.shouldBreak,
      expandedStates: t.expandedStates,
    }
  );
}
function wr(e, t) {
  return Bt(e[0], {
    ...t,
    expandedStates: e,
  });
}
function Sr(e, t = "", u = {}) {
  return (
    _(e),
    t !== "" && _(t),
    {
      type: k,
      breakContents: e,
      flatContents: t,
      groupId: u.groupId,
    }
  );
}
function kr(e, t) {
  return (
    _(e),
    {
      type: R,
      contents: e,
      groupId: t.groupId,
      negate: t.negate,
    }
  );
}
function vt(e, t) {
  (_(e), mt(t));
  let u = [];
  for (let r = 0; r < t.length; r++) (r !== 0 && u.push(e), u.push(t[r]));
  return u;
}
function xr(e, t) {
  return (
    _(t),
    e
      ? {
          type: O,
          label: e,
          contents: t,
        }
      : t
  );
}
var At = {
    type: v,
  },
  Nr = {
    type: v,
    soft: !0,
  },
  Ie = {
    type: v,
    hard: !0,
  },
  z = [Ie, ge],
  bt = {
    type: v,
    hard: !0,
    literal: !0,
  },
  wt = [bt, ge];
function Le(e) {
  return (
    _(e),
    {
      type: V,
      contents: e,
    }
  );
}
var Tr = {
    type: W,
  },
  Or = {
    type: M,
  };
function K(e) {
  if (!e) return "";
  if (Array.isArray(e)) {
    let t = [];
    for (let u of e)
      if (Array.isArray(u)) t.push(...K(u));
      else {
        let r = K(u);
        r !== "" && t.push(r);
      }
    return t;
  }
  return e.type === k
    ? {
        ...e,
        breakContents: K(e.breakContents),
        flatContents: K(e.flatContents),
      }
    : e.type === S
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
function _r(e) {
  let t = Object.create(null),
    u = new Set();
  return r(K(e));
  function r(D, i, a) {
    if (typeof D == "string") return JSON.stringify(D);
    if (Array.isArray(D)) {
      let o = D.map(r).filter(Boolean);
      return o.length === 1 ? o[0] : `[${o.join(", ")}]`;
    }
    if (D.type === v) {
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
    if (D.type === x) return a?.[i - 1]?.type === v && a[i - 1].hard ? void 0 : "breakParent";
    if (D.type === M) return "trim";
    if (D.type === j) return "indent(" + r(D.contents) + ")";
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
        (D.groupId ? (D.flatContents ? "" : ', ""') + `, { groupId: ${n(D.groupId)} }` : "") +
        ")"
      );
    if (D.type === R) {
      let o = [];
      (D.negate && o.push("negate: true"), D.groupId && o.push(`groupId: ${n(D.groupId)}`));
      let s = o.length > 0 ? `, { ${o.join(", ")} }` : "";
      return `indentIfBreak(${r(D.contents)}${s})`;
    }
    if (D.type === S) {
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
    if (D in t) return t[D];
    let i = D.description || "symbol";
    for (let a = 0; ; a++) {
      let o = i + (a > 0 ? ` #${a}` : "");
      if (!u.has(o)) return (u.add(o), (t[D] = `Symbol.for(${JSON.stringify(o)})`));
    }
  }
}
var Pr = () =>
    /[#*0-9]\uFE0F?\u20E3|[\xA9\xAE\u203C\u2049\u2122\u2139\u2194-\u2199\u21A9\u21AA\u231A\u231B\u2328\u23CF\u23ED-\u23EF\u23F1\u23F2\u23F8-\u23FA\u24C2\u25AA\u25AB\u25B6\u25C0\u25FB\u25FC\u25FE\u2600-\u2604\u260E\u2611\u2614\u2615\u2618\u2620\u2622\u2623\u2626\u262A\u262E\u262F\u2638-\u263A\u2640\u2642\u2648-\u2653\u265F\u2660\u2663\u2665\u2666\u2668\u267B\u267E\u267F\u2692\u2694-\u2697\u2699\u269B\u269C\u26A0\u26A7\u26AA\u26B0\u26B1\u26BD\u26BE\u26C4\u26C8\u26CF\u26D1\u26E9\u26F0-\u26F5\u26F7\u26F8\u26FA\u2702\u2708\u2709\u270F\u2712\u2714\u2716\u271D\u2721\u2733\u2734\u2744\u2747\u2757\u2763\u27A1\u2934\u2935\u2B05-\u2B07\u2B1B\u2B1C\u2B55\u3030\u303D\u3297\u3299]\uFE0F?|[\u261D\u270C\u270D](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?|[\u270A\u270B](?:\uD83C[\uDFFB-\uDFFF])?|[\u23E9-\u23EC\u23F0\u23F3\u25FD\u2693\u26A1\u26AB\u26C5\u26CE\u26D4\u26EA\u26FD\u2705\u2728\u274C\u274E\u2753-\u2755\u2795-\u2797\u27B0\u27BF\u2B50]|\u26D3\uFE0F?(?:\u200D\uD83D\uDCA5)?|\u26F9(?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|\u2764\uFE0F?(?:\u200D(?:\uD83D\uDD25|\uD83E\uDE79))?|\uD83C(?:[\uDC04\uDD70\uDD71\uDD7E\uDD7F\uDE02\uDE37\uDF21\uDF24-\uDF2C\uDF36\uDF7D\uDF96\uDF97\uDF99-\uDF9B\uDF9E\uDF9F\uDFCD\uDFCE\uDFD4-\uDFDF\uDFF5\uDFF7]\uFE0F?|[\uDF85\uDFC2\uDFC7](?:\uD83C[\uDFFB-\uDFFF])?|[\uDFC4\uDFCA](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDFCB\uDFCC](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDCCF\uDD8E\uDD91-\uDD9A\uDE01\uDE1A\uDE2F\uDE32-\uDE36\uDE38-\uDE3A\uDE50\uDE51\uDF00-\uDF20\uDF2D-\uDF35\uDF37-\uDF43\uDF45-\uDF4A\uDF4C-\uDF7C\uDF7E-\uDF84\uDF86-\uDF93\uDFA0-\uDFC1\uDFC5\uDFC6\uDFC8\uDFC9\uDFCF-\uDFD3\uDFE0-\uDFF0\uDFF8-\uDFFF]|\uDDE6\uD83C[\uDDE8-\uDDEC\uDDEE\uDDF1\uDDF2\uDDF4\uDDF6-\uDDFA\uDDFC\uDDFD\uDDFF]|\uDDE7\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEF\uDDF1-\uDDF4\uDDF6-\uDDF9\uDDFB\uDDFC\uDDFE\uDDFF]|\uDDE8\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDEE\uDDF0-\uDDF7\uDDFA-\uDDFF]|\uDDE9\uD83C[\uDDEA\uDDEC\uDDEF\uDDF0\uDDF2\uDDF4\uDDFF]|\uDDEA\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDED\uDDF7-\uDDFA]|\uDDEB\uD83C[\uDDEE-\uDDF0\uDDF2\uDDF4\uDDF7]|\uDDEC\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEE\uDDF1-\uDDF3\uDDF5-\uDDFA\uDDFC\uDDFE]|\uDDED\uD83C[\uDDF0\uDDF2\uDDF3\uDDF7\uDDF9\uDDFA]|\uDDEE\uD83C[\uDDE8-\uDDEA\uDDF1-\uDDF4\uDDF6-\uDDF9]|\uDDEF\uD83C[\uDDEA\uDDF2\uDDF4\uDDF5]|\uDDF0\uD83C[\uDDEA\uDDEC-\uDDEE\uDDF2\uDDF3\uDDF5\uDDF7\uDDFC\uDDFE\uDDFF]|\uDDF1\uD83C[\uDDE6-\uDDE8\uDDEE\uDDF0\uDDF7-\uDDFB\uDDFE]|\uDDF2\uD83C[\uDDE6\uDDE8-\uDDED\uDDF0-\uDDFF]|\uDDF3\uD83C[\uDDE6\uDDE8\uDDEA-\uDDEC\uDDEE\uDDF1\uDDF4\uDDF5\uDDF7\uDDFA\uDDFF]|\uDDF4\uD83C\uDDF2|\uDDF5\uD83C[\uDDE6\uDDEA-\uDDED\uDDF0-\uDDF3\uDDF7-\uDDF9\uDDFC\uDDFE]|\uDDF6\uD83C\uDDE6|\uDDF7\uD83C[\uDDEA\uDDF4\uDDF8\uDDFA\uDDFC]|\uDDF8\uD83C[\uDDE6-\uDDEA\uDDEC-\uDDF4\uDDF7-\uDDF9\uDDFB\uDDFD-\uDDFF]|\uDDF9\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDED\uDDEF-\uDDF4\uDDF7\uDDF9\uDDFB\uDDFC\uDDFF]|\uDDFA\uD83C[\uDDE6\uDDEC\uDDF2\uDDF3\uDDF8\uDDFE\uDDFF]|\uDDFB\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDEE\uDDF3\uDDFA]|\uDDFC\uD83C[\uDDEB\uDDF8]|\uDDFD\uD83C\uDDF0|\uDDFE\uD83C[\uDDEA\uDDF9]|\uDDFF\uD83C[\uDDE6\uDDF2\uDDFC]|\uDF44(?:\u200D\uD83D\uDFEB)?|\uDF4B(?:\u200D\uD83D\uDFE9)?|\uDFC3(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?|\uDFF3\uFE0F?(?:\u200D(?:\u26A7\uFE0F?|\uD83C\uDF08))?|\uDFF4(?:\u200D\u2620\uFE0F?|\uDB40\uDC67\uDB40\uDC62\uDB40(?:\uDC65\uDB40\uDC6E\uDB40\uDC67|\uDC73\uDB40\uDC63\uDB40\uDC74|\uDC77\uDB40\uDC6C\uDB40\uDC73)\uDB40\uDC7F)?)|\uD83D(?:[\uDC3F\uDCFD\uDD49\uDD4A\uDD6F\uDD70\uDD73\uDD76-\uDD79\uDD87\uDD8A-\uDD8D\uDDA5\uDDA8\uDDB1\uDDB2\uDDBC\uDDC2-\uDDC4\uDDD1-\uDDD3\uDDDC-\uDDDE\uDDE1\uDDE3\uDDE8\uDDEF\uDDF3\uDDFA\uDECB\uDECD-\uDECF\uDEE0-\uDEE5\uDEE9\uDEF0\uDEF3]\uFE0F?|[\uDC42\uDC43\uDC46-\uDC50\uDC66\uDC67\uDC6B-\uDC6D\uDC72\uDC74-\uDC76\uDC78\uDC7C\uDC83\uDC85\uDC8F\uDC91\uDCAA\uDD7A\uDD95\uDD96\uDE4C\uDE4F\uDEC0\uDECC](?:\uD83C[\uDFFB-\uDFFF])?|[\uDC6E-\uDC71\uDC73\uDC77\uDC81\uDC82\uDC86\uDC87\uDE45-\uDE47\uDE4B\uDE4D\uDE4E\uDEA3\uDEB4\uDEB5](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDD74\uDD90](?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?|[\uDC00-\uDC07\uDC09-\uDC14\uDC16-\uDC25\uDC27-\uDC3A\uDC3C-\uDC3E\uDC40\uDC44\uDC45\uDC51-\uDC65\uDC6A\uDC79-\uDC7B\uDC7D-\uDC80\uDC84\uDC88-\uDC8E\uDC90\uDC92-\uDCA9\uDCAB-\uDCFC\uDCFF-\uDD3D\uDD4B-\uDD4E\uDD50-\uDD67\uDDA4\uDDFB-\uDE2D\uDE2F-\uDE34\uDE37-\uDE41\uDE43\uDE44\uDE48-\uDE4A\uDE80-\uDEA2\uDEA4-\uDEB3\uDEB7-\uDEBF\uDEC1-\uDEC5\uDED0-\uDED2\uDED5-\uDED9\uDEDC-\uDEDF\uDEEB\uDEEC\uDEF4-\uDEFC\uDFE0-\uDFEB\uDFF0]|\uDC08(?:\u200D\u2B1B)?|\uDC15(?:\u200D\uD83E\uDDBA)?|\uDC26(?:\u200D(?:\u2B1B|\uD83D\uDD25))?|\uDC3B(?:\u200D\u2744\uFE0F?)?|\uDC41\uFE0F?(?:\u200D\uD83D\uDDE8\uFE0F?)?|\uDC68(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDC68\uDC69]\u200D\uD83D(?:\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?)|[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?)|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFC-\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFD-\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFD\uDFFF]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?\uDC68\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDD1D\uDEEF]\u200D\uD83D\uDC68\uD83C[\uDFFB-\uDFFE]|[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3])))?))?|\uDC69(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:\uDC8B\u200D\uD83D)?[\uDC68\uDC69]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?|\uDC69\u200D\uD83D(?:\uDC66(?:\u200D\uD83D\uDC66)?|\uDC67(?:\u200D\uD83D[\uDC66\uDC67])?))|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFC-\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFC-\uDFFF])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB\uDFFD-\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFD-\uDFFF])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB-\uDFFD\uDFFF]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFD\uDFFF])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D\uD83D(?:[\uDC68\uDC69]|\uDC8B\u200D\uD83D[\uDC68\uDC69])\uD83C[\uDFFB-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3]|\uDD1D\u200D\uD83D[\uDC68\uDC69]\uD83C[\uDFFB-\uDFFE]|\uDEEF\u200D\uD83D\uDC69\uD83C[\uDFFB-\uDFFE])))?))?|\uDD75(?:\uD83C[\uDFFB-\uDFFF]|\uFE0F)?(?:\u200D[\u2640\u2642]\uFE0F?)?|\uDE2E(?:\u200D\uD83D\uDCA8)?|\uDE35(?:\u200D\uD83D\uDCAB)?|\uDE36(?:\u200D\uD83C\uDF2B\uFE0F?)?|\uDE42(?:\u200D[\u2194\u2195]\uFE0F?)?|\uDEB6(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?)|\uD83E(?:[\uDD0C\uDD0F\uDD18-\uDD1F\uDD30-\uDD34\uDD36\uDD77\uDDB5\uDDB6\uDDBB\uDDD2\uDDD3\uDDD5\uDEC3-\uDEC5\uDEF0\uDEF2-\uDEFA](?:\uD83C[\uDFFB-\uDFFF])?|[\uDD26\uDD35\uDD37-\uDD39\uDD3C-\uDD3E\uDDB8\uDDB9\uDDCD\uDDCF\uDDD4\uDDD6-\uDDDD](?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDDDE\uDDDF](?:\u200D[\u2640\u2642]\uFE0F?)?|[\uDD0D\uDD0E\uDD10-\uDD17\uDD20-\uDD25\uDD27-\uDD2F\uDD3A\uDD3F-\uDD45\uDD47-\uDD76\uDD78-\uDDB4\uDDB7\uDDBA\uDDBC-\uDDCC\uDDD0\uDDE0-\uDDFF\uDE70-\uDE7C\uDE80-\uDEC2\uDEC6\uDEC8\uDECC-\uDEDD\uDEDF-\uDEEB\uDEEF]|\uDDCE(?:\uD83C[\uDFFB-\uDFFF])?(?:\u200D(?:[\u2640\u2642]\uFE0F?(?:\u200D\u27A1\uFE0F?)?|\u27A1\uFE0F?))?|\uDDD1(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1|\uDDD1\u200D\uD83E\uDDD2(?:\u200D\uD83E\uDDD2)?|\uDDD2(?:\u200D\uD83E\uDDD2)?))|\uD83C(?:\uDFFB(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFC-\uDFFF])))?|\uDFFC(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFD-\uDFFF])))?|\uDFFD(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])))?|\uDFFE(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFD\uDFFF])))?|\uDFFF(?:\u200D(?:[\u2695\u2696\u2708]\uFE0F?|\u2764\uFE0F?\u200D(?:\uD83D\uDC8B\u200D)?\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE]|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D(?:[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uDC30\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE])|\uD83E(?:[\uDDAF\uDDBC\uDDBD](?:\u200D\u27A1\uFE0F?)?|[\uDDB0-\uDDB3\uDE70]|\uDD1D\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFF]|\uDEEF\u200D\uD83E\uDDD1\uD83C[\uDFFB-\uDFFE])))?))?|\uDEF1(?:\uD83C(?:\uDFFB(?:\u200D\uD83E\uDEF2\uD83C[\uDFFC-\uDFFF])?|\uDFFC(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB\uDFFD-\uDFFF])?|\uDFFD(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])?|\uDFFE(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB-\uDFFD\uDFFF])?|\uDFFF(?:\u200D\uD83E\uDEF2\uD83C[\uDFFB-\uDFFE])?))?)/g,
  Ir = 12288,
  Lr = 65510,
  jr = [12288, 12288, 65281, 65376, 65504, 65510],
  $r = 4352,
  Mr = 262141,
  St = [
    4352, 4447, 8986, 8987, 9001, 9002, 9193, 9196, 9200, 9200, 9203, 9203, 9725, 9726, 9748,
    9749, 9776, 9783, 9800, 9811, 9855, 9855, 9866, 9871, 9875, 9875, 9889, 9889, 9898, 9899,
    9917, 9918, 9924, 9925, 9934, 9934, 9940, 9940, 9962, 9962, 9970, 9971, 9973, 9973, 9978,
    9978, 9981, 9981, 9989, 9989, 9994, 9995, 10024, 10024, 10060, 10060, 10062, 10062, 10067,
    10069, 10071, 10071, 10133, 10135, 10160, 10160, 10175, 10175, 11035, 11036, 11088, 11088,
    11093, 11093, 11904, 11929, 11931, 12019, 12032, 12245, 12272, 12287, 12289, 12350, 12353,
    12438, 12441, 12543, 12549, 12591, 12593, 12686, 12688, 12773, 12783, 12830, 12832, 12871,
    12880, 42124, 42128, 42182, 43360, 43388, 44032, 55203, 63744, 64255, 65040, 65049, 65072,
    65106, 65108, 65126, 65128, 65131, 94176, 94180, 94192, 94198, 94208, 101594, 101631,
    101664, 101760, 101874, 101888, 102801, 102816, 102866, 110576, 110579, 110581, 110587,
    110589, 110590, 110592, 110888, 110898, 110898, 110928, 110930, 110933, 110933, 110948,
    110952, 110960, 111355, 119552, 119638, 119648, 119670, 126980, 126980, 127183, 127183,
    127374, 127374, 127377, 127386, 127406, 127406, 127488, 127490, 127504, 127547, 127552,
    127560, 127568, 127569, 127584, 127589, 127744, 127776, 127789, 127797, 127799, 127868,
    127870, 127891, 127904, 127946, 127951, 127955, 127968, 127984, 127988, 127988, 127992,
    128062, 128064, 128064, 128066, 128252, 128255, 128317, 128331, 128334, 128336, 128359,
    128378, 128378, 128405, 128406, 128420, 128420, 128507, 128591, 128640, 128709, 128716,
    128716, 128720, 128722, 128725, 128729, 128732, 128735, 128747, 128748, 128756, 128764,
    128986, 128986, 128992, 129003, 129008, 129008, 129292, 129338, 129340, 129349, 129351,
    129535, 129648, 129660, 129664, 129734, 129736, 129736, 129740, 129757, 129759, 129771,
    129775, 129786, 131072, 196605, 196608, 262141,
  ],
  kt = (e, t) => {
    let u = 0,
      r = Math.floor(e.length / 2) - 1;
    for (; u <= r;) {
      let n = Math.floor((u + r) / 2),
        D = n * 2;
      if (t < e[D]) r = n - 1;
      else if (t > e[D + 1]) u = n + 1;
      else return !0;
    }
    return !1;
  },
  xt = 19968,
  [Rr, Vr] = Wr(St);
function Wr(e) {
  let t = e[0],
    u = e[1];
  for (let r = 0; r < e.length; r += 2) {
    let n = e[r],
      D = e[r + 1];
    if (xt >= n && xt <= D) return [n, D];
    D - n > u - t && ((t = n), (u = D));
  }
  return [t, u];
}
var zr = (e) => (e < Ir || e > Lr ? !1 : kt(jr, e)),
  Kr = (e) => (e >= Rr && e <= Vr ? !0 : e < $r || e > Mr ? !1 : kt(St, e)),
  Ur =
    /^(?:[\xA9\xAE\u203C\u2049\u2122\u2139\u2194-\u2199\u21A9\u21AA\u2328\u23CF\u23ED-\u23EF\u23F1\u23F2\u23F8-\u23FA\u24C2\u25AA\u25AB\u25B6\u25C0\u25FB\u25FC\u2600-\u2604\u260E\u2611\u2618\u2620\u2622\u2623\u2626\u262A\u262E\u262F\u2638-\u263A\u2640\u2642\u265F\u2660\u2663\u2665\u2666\u2668\u267B\u267E\u2692\u2694-\u2697\u2699\u269B\u269C\u26A0\u26A7\u26B0\u26B1\u26C8\u26CF\u26D1\u26D3\u26E9\u26F0\u26F1\u26F4\u26F7\u26F8\u2702\u2708\u2709\u270F\u2712\u2714\u2716\u271D\u2721\u2733\u2734\u2744\u2747\u2763\u2764\u27A1\u2934\u2935\u2B05-\u2B07]|\uD83C[\uDD70\uDD71\uDD7E\uDD7F\uDF21\uDF24-\uDF2C\uDF36\uDF7D\uDF96\uDF97\uDF99-\uDF9B\uDF9E\uDF9F\uDFCD\uDFCE\uDFD4-\uDFDF\uDFF3\uDFF5\uDFF7]|\uD83D[\uDC3F\uDC41\uDCFD\uDD49\uDD4A\uDD6F\uDD70\uDD73\uDD76-\uDD79\uDD87\uDD8A-\uDD8D\uDDA5\uDDA8\uDDB1\uDDB2\uDDBC\uDDC2-\uDDC4\uDDD1-\uDDD3\uDDDC-\uDDDE\uDDE1\uDDE3\uDDE8\uDDEF\uDDF3\uDDFA\uDECB\uDECD-\uDECF\uDEE0-\uDEE5\uDEE9\uDEF0\uDEF3])$/,
  qr = (e) => Ur.test(e),
  Jr = /[^\x20-\x7F]/,
  Gr = /[\p{Nonspacing_Mark}\p{Enclosing_Mark}]/u;
function Hr(e) {
  if (!e) return 0;
  if (!Jr.test(e)) return e.length;
  let t = 0;
  e = e.replace(Pr(), (u) => ((t += qr(u) ? 1 : 2), ""));
  for (let u of e) {
    let r = u.codePointAt(0);
    r <= 31 || (r >= 127 && r <= 159) || Gr.test(u) || (t += zr(r) || Kr(r) ? 2 : 1);
  }
  return t;
}
var je = Hr,
  Yr = {
    type: 0,
  },
  Xr = {
    type: 1,
  },
  Nt = {
    value: "",
    length: 0,
    queue: [],
    get root() {
      return Nt;
    },
  };
function Tt(e, t, u) {
  let r = t.type === 1 ? e.queue.slice(0, -1) : [...e.queue, t],
    n = "",
    D = 0,
    i = 0,
    a = 0;
  for (let f of r)
    switch (f.type) {
      case 0:
        (l(), u.useTabs ? o(1) : s(u.tabWidth));
        break;
      case 3: {
        let { string: h } = f;
        (l(), (n += h), (D += h.length));
        break;
      }
      case 2: {
        let { width: h } = f;
        ((i += 1), (a += h));
        break;
      }
      default:
        throw new Error(`Unexpected indent comment '${f.type}'.`);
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
  function o(f) {
    ((n += "	".repeat(f)), (D += u.tabWidth * f));
  }
  function s(f) {
    ((n += " ".repeat(f)), (D += f));
  }
  function l() {
    u.useTabs ? F() : c();
  }
  function F() {
    (i > 0 && o(i), p());
  }
  function c() {
    (a > 0 && s(a), p());
  }
  function p() {
    ((i = 0), (a = 0));
  }
}
function Zr(e, t, u) {
  if (!t) return e;
  if (t.type === "root")
    return {
      ...e,
      root: e,
    };
  if (t === Number.NEGATIVE_INFINITY) return e.root;
  let r;
  return (
    typeof t == "number"
      ? t < 0
        ? (r = Xr)
        : (r = {
            type: 2,
            width: t,
          })
      : (r = {
          type: 3,
          string: t,
        }),
    Tt(e, r, u)
  );
}
function Qr(e, t) {
  return Tt(e, Yr, t);
}
function en(e) {
  let t = 0;
  for (let u = e.length - 1; u >= 0; u--) {
    let r = e[u];
    if (r === " " || r === "	") t++;
    else break;
  }
  return t;
}
function Ot(e) {
  let t = en(e);
  return {
    text: t === 0 ? e : e.slice(0, e.length - t),
    count: t,
  };
}
var tn = class {
    #t = [];
    #e = "";
    #r = 0;
    #n = [];
    #u = [];
    #D() {
      let e = this.#e;
      e !== "" && (this.#t.push(e), (this.#r += e.length), (this.#e = ""));
      for (let t of this.#u) this.#n.push(Math.min(t, this.#r));
      this.#u.length = 0;
    }
    markPosition() {
      if (this.#n.length + this.#u.length >= 2)
        throw new Error("There are too many 'cursor' in doc.");
      this.#u.push(this.#r + this.#e.length);
    }
    write(e) {
      this.#e += e;
    }
    trim() {
      let { text: e, count: t } = Ot(this.#e);
      return ((this.#e = e), this.#D(), t);
    }
    finish() {
      return (
        this.#D(),
        {
          text: this.#t.join(""),
          positions: this.#n,
        }
      );
    }
  },
  un = tn,
  N = Symbol("MODE_BREAK"),
  P = Symbol("MODE_FLAT"),
  $e = Symbol("DOC_FILL_PRINTED_LENGTH");
function ye(e, t, u, r, n, D) {
  if (u === Number.POSITIVE_INFINITY) return !0;
  let i = t.length,
    a = !1,
    o = [e],
    s = "";
  for (; u >= 0;) {
    if (o.length === 0) {
      if (i === 0) return !0;
      o.push(t[--i]);
      continue;
    }
    let { mode: l, doc: F } = o.pop(),
      c = X(F);
    switch (c) {
      case Y:
        F && (a && ((s += " "), (u -= 1), (a = !1)), (s += F), (u -= je(F)));
        break;
      case L:
      case T: {
        let p = c === L ? F : F.parts,
          f = F[$e] ?? 0;
        for (let h = p.length - 1; h >= f; h--)
          o.push({
            mode: l,
            doc: p[h],
          });
        break;
      }
      case j:
      case $:
      case R:
      case O:
        o.push({
          mode: l,
          doc: F.contents,
        });
        break;
      case M: {
        let { text: p, count: f } = Ot(s);
        ((s = p), (u += f));
        break;
      }
      case S: {
        if (D && F.break) return !1;
        let p = F.break ? N : l,
          f = F.expandedStates && p === N ? B(0, F.expandedStates, -1) : F.contents;
        o.push({
          mode: p,
          doc: f,
        });
        break;
      }
      case k: {
        let p = (F.groupId ? n[F.groupId] || P : l) === N ? F.breakContents : F.flatContents;
        p &&
          o.push({
            mode: l,
            doc: p,
          });
        break;
      }
      case v:
        if (l === N || F.hard) return !0;
        F.soft || (a = !0);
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
function Be(e, t) {
  let u = Object.create(null),
    r = t.printWidth,
    n = Te(t.endOfLine),
    D = 0,
    i = [
      {
        indent: Nt,
        mode: N,
        doc: e,
      },
    ],
    a = !1,
    o = [],
    s = new un();
  for (fr(e); i.length > 0;) {
    let { indent: f, mode: h, doc: d } = i.pop();
    switch (X(d)) {
      case Y: {
        let C =
          n !==
          `
`
            ? pe(
                0,
                d,
                `
`,
                n,
              )
            : d;
        C && (s.write(C), i.length > 0 && (D += je(C)));
        break;
      }
      case L:
        for (let C = d.length - 1; C >= 0; C--)
          i.push({
            indent: f,
            mode: h,
            doc: d[C],
          });
        break;
      case q:
        s.markPosition();
        break;
      case j:
        i.push({
          indent: Qr(f, t),
          mode: h,
          doc: d.contents,
        });
        break;
      case $:
        i.push({
          indent: Zr(f, d.n, t),
          mode: h,
          doc: d.contents,
        });
        break;
      case M:
        D -= s.trim();
        break;
      case S: {
        let C = (function () {
          if (h === P && !a)
            return {
              indent: f,
              mode: d.break ? N : P,
              doc: d.contents,
            };
          a = !1;
          let m = r - D,
            y = o.length > 0,
            g = {
              indent: f,
              mode: P,
              doc: d.contents,
            };
          if (!d.break && ye(g, i, m, y, u)) return g;
          if (!d.expandedStates)
            return {
              indent: f,
              mode: N,
              doc: d.contents,
            };
          if (!d.break)
            for (let b = 1; b < d.expandedStates.length - 1; b++) {
              let A = {
                indent: f,
                mode: P,
                doc: d.expandedStates[b],
              };
              if (ye(A, i, m, y, u)) return A;
            }
          return {
            indent: f,
            mode: N,
            doc: B(0, d.expandedStates, -1),
          };
        })();
        (i.push(C), d.id && (u[d.id] = C.mode));
        break;
      }
      case T: {
        let C = r - D,
          m = d[$e] ?? 0,
          { parts: y } = d,
          g = y.length - m;
        if (g === 0) break;
        let b = y[m + 0],
          A = y[m + 1],
          w = {
            indent: f,
            mode: P,
            doc: b,
          },
          ue = {
            indent: f,
            mode: N,
            doc: b,
          },
          Se = ye(w, [], C, o.length > 0, u, !0);
        if (g === 1) {
          Se ? i.push(w) : i.push(ue);
          break;
        }
        let at = {
            indent: f,
            mode: P,
            doc: A,
          },
          ke = {
            indent: f,
            mode: N,
            doc: A,
          };
        if (g === 2) {
          Se ? i.push(at, w) : i.push(ke, ue);
          break;
        }
        let Mu = y[m + 2],
          Ru = {
            indent: f,
            mode: h,
            doc: {
              ...d,
              [$e]: m + 2,
            },
          },
          Vu = ye(
            {
              indent: f,
              mode: P,
              doc: [b, A, Mu],
            },
            [],
            C,
            o.length > 0,
            u,
            !0,
          );
        (i.push(Ru), Vu ? i.push(at, w) : Se ? i.push(ke, w) : i.push(ke, ue));
        break;
      }
      case k:
      case R: {
        let C = d.groupId ? u[d.groupId] : h;
        if (C === N) {
          let m = d.type === k ? d.breakContents : d.negate ? d.contents : me(d.contents);
          m &&
            i.push({
              indent: f,
              mode: h,
              doc: m,
            });
        }
        if (C === P) {
          let m = d.type === k ? d.flatContents : d.negate ? me(d.contents) : d.contents;
          m &&
            i.push({
              indent: f,
              mode: h,
              doc: m,
            });
        }
        break;
      }
      case V:
        o.push({
          indent: f,
          mode: h,
          doc: d.contents,
        });
        break;
      case W:
        o.length > 0 &&
          i.push({
            indent: f,
            mode: h,
            doc: Ie,
          });
        break;
      case v:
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
                  indent: f,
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
                f.root && (f.root.value && s.write(f.root.value), (D = f.root.length)))
              : (s.trim(), s.write(n + f.value), (D = f.length));
            break;
        }
        break;
      case O:
        i.push({
          indent: f,
          mode: h,
          doc: d.contents,
        });
        break;
      case x:
        break;
      default:
        throw new re(d);
    }
    i.length === 0 && o.length > 0 && (i.push(...o.reverse()), (o.length = 0));
  }
  let { text: l, positions: F } = s.finish();
  if (F.length !== 2)
    return {
      formatted: l,
    };
  let [c, p] = F;
  return {
    formatted: l,
    cursorNodeStart: c,
    cursorNodeText: l.slice(c, p),
  };
}
var rn = (e) => e.charAt(0) === "﻿",
  nn = (e) => "﻿" + e;
function Dn(e, t, u = 0) {
  let r = 0;
  for (let n = u; n < e.length; ++n) e[n] === "	" ? (r = r + t - (r % t)) : r++;
  return r;
}
var Me = Dn,
  on = class {
    constructor(e) {
      this.stack = [e];
    }
    get key() {
      let { stack: e, siblings: t } = this;
      return B(0, e, t === null ? -2 : -4) ?? null;
    }
    get index() {
      return this.siblings === null ? null : B(0, this.stack, -2);
    }
    get node() {
      return B(0, this.stack, -1);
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
        t = B(0, e, -3);
      return Array.isArray(t) ? t : null;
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
      let { siblings: e, index: t } = this;
      return e !== null && t === e.length - 1;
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
        { length: t } = e;
      return t > 1 ? B(0, e, -2) : null;
    }
    getValue() {
      return B(0, this.stack, -1);
    }
    getNode(e = 0) {
      let t = this.#t(e);
      return t === -1 ? null : this.stack[t];
    }
    getParentNode(e = 0) {
      return this.getNode(e + 1);
    }
    #t(e) {
      let { stack: t } = this;
      for (let u = t.length - 1; u >= 0; u -= 2)
        if (!Array.isArray(t[u]) && --e < 0) return u;
      return -1;
    }
    call(e, ...t) {
      let { stack: u } = this,
        { length: r } = u,
        n = B(0, u, -1);
      for (let D of t) ((n = n?.[D]), u.push(D, n));
      try {
        return e(this);
      } finally {
        u.length = r;
      }
    }
    callParent(e, t = 0) {
      let u = this.#t(t + 1),
        r = this.stack.splice(u + 1);
      try {
        return e(this);
      } finally {
        this.stack.push(...r);
      }
    }
    each(e, ...t) {
      let { stack: u } = this,
        { length: r } = u,
        n = B(0, u, -1);
      for (let D of t) ((n = n[D]), u.push(D, n));
      try {
        for (let D = 0; D < n.length; ++D) (u.push(D, n[D]), e(this, D, n), (u.length -= 2));
      } finally {
        u.length = r;
      }
    }
    map(e, ...t) {
      let u = [];
      return (
        this.each(
          (r, n, D) => {
            u[n] = e(r, n, D);
          },
          ...t,
        ),
        u
      );
    }
    match(...e) {
      let t = this.stack.length - 1,
        u = null,
        r = this.stack[t--];
      for (let n of e) {
        if (r === void 0) return !1;
        let D = null;
        if (
          (typeof u == "number" && ((D = u), (u = this.stack[t--]), (r = this.stack[t--])),
          n && !n(r, u, D))
        )
          return !1;
        ((u = this.stack[t--]), (r = this.stack[t--]));
      }
      return !0;
    }
    findAncestor(e) {
      for (let t of this.#e()) if (e(t)) return t;
    }
    hasAncestor(e) {
      for (let t of this.#e()) if (e(t)) return !0;
      return !1;
    }
    *#e() {
      let { stack: e } = this;
      for (let t = e.length - 3; t >= 0; t -= 2) {
        let u = e[t];
        Array.isArray(u) || (yield u);
      }
    }
  },
  an = on;
function sn(e) {
  return Array.isArray(e) && e.length > 0;
}
var _t = sn;
function ln(e) {
  return e !== null && typeof e == "object";
}
var Re = ln;
function le(e) {
  return (t, u, r) => {
    if (u === !1) return !1;
    let n = !!r?.backwards,
      { length: D } = t,
      i = u;
    for (; i >= 0 && i < D;) {
      let a = t.charAt(i);
      if (e instanceof RegExp) {
        if (!e.test(a)) return i;
      } else if (!e.includes(a)) return i;
      n ? i-- : i++;
    }
    return i === -1 || i === D ? i : !1;
  };
}
var cn = le(/\s/),
  J = le(" 	"),
  Pt = le(",; 	"),
  It = le(/[^\n\r]/),
  Lt = (e) =>
    e ===
      `
` ||
    e === "\r" ||
    e === "\u2028" ||
    e === "\u2029";
function Fn(e, t, u) {
  if (t === !1) return !1;
  let r = !!u?.backwards,
    n = e.charAt(t);
  if (r) {
    if (
      e.charAt(t - 1) === "\r" &&
      n ===
        `
`
    )
      return t - 2;
    if (Lt(n)) return t - 1;
  } else {
    if (
      n === "\r" &&
      e.charAt(t + 1) ===
        `
`
    )
      return t + 2;
    if (Lt(n)) return t + 1;
  }
  return t;
}
var Q = Fn;
function fn(e, t, u = {}) {
  let r = J(e, u.backwards ? t - 1 : t, u),
    n = Q(e, r, u);
  return r !== n;
}
var G = fn;
function* ve(e, t) {
  let { getVisitorKeys: u, filter: r = () => !0 } = t,
    n = (D) => Re(D) && r(D);
  for (let D of u(e)) {
    let i = e[D];
    if (Array.isArray(i)) for (let a of i) n(a) && (yield a);
    else n(i) && (yield i);
  }
}
function* pn(e, t) {
  let u = [e];
  for (let r = 0; r < u.length; r++) {
    let n = u[r];
    for (let D of ve(n, t)) (yield D, u.push(D));
  }
}
function dn(e, t) {
  return ve(e, t).next().done;
}
function hn(e, t, u) {
  let { filter: r } = u;
  if (!r) return [];
  let n,
    D = (
      u.getChildren?.(e, u) ?? [
        ...ve(e, {
          getVisitorKeys: u.getVisitorKeys,
        }),
      ]
    ).flatMap((o) => (n ?? (n = [e, ...t]), r(o, n) ? [o] : jt(o, n, u))),
    { locStart: i, locEnd: a } = u;
  return (D.sort((o, s) => i(o) - i(s) || a(o) - a(s)), D);
}
function jt(e, t, u) {
  return Oe(u.cache, e, (r) => hn(r, t, u));
}
var $t = jt;
function Cn(e) {
  let t = e.type || e.kind || "(unknown type)",
    u = String(
      e.name ||
        (e.id && (typeof e.id == "object" ? e.id.name : e.id)) ||
        (e.key && (typeof e.key == "object" ? e.key.name : e.key)) ||
        (e.value && (typeof e.value == "object" ? "" : String(e.value))) ||
        e.operator ||
        "",
    );
  return (u.length > 20 && (u = u.slice(0, 19) + "…"), t + (u ? " " + u : ""));
}
function Ve(e, t) {
  return (
    (e.comments ?? (e.comments = [])).push(t),
    (t.printed = !1),
    (t.nodeDescription = Cn(e)),
    !0
  );
}
function ce(e, t) {
  return ((t.leading = !0), (t.trailing = !1), Ve(e, t));
}
function ee(e, t, u) {
  return ((t.leading = !1), (t.trailing = !1), u && (t.marker = u), Ve(e, t));
}
function Fe(e, t) {
  return ((t.leading = !1), (t.trailing = !0), Ve(e, t));
}
var Mt = new WeakMap();
function Rt(e, t, u, r, n = []) {
  let { locStart: D, locEnd: i } = u,
    a = D(t),
    o = i(t),
    s = $t(e, n, {
      cache: Mt,
      locStart: D,
      locEnd: i,
      getVisitorKeys: u.getVisitorKeys,
      filter: u.printer.canAttachComment,
      getChildren: u.printer.getCommentChildNodes,
    }),
    l,
    F,
    c = 0,
    p = s.length;
  for (; c < p;) {
    let f = (c + p) >> 1,
      h = s[f],
      d = D(h),
      C = i(h);
    if (d <= a && o <= C) return Rt(h, t, u, h, [h, ...n]);
    if (C <= a) {
      ((l = h), (c = f + 1));
      continue;
    }
    if (o <= d) {
      ((F = h), (p = f));
      continue;
    }
    throw new Error("Comment location overlaps with node location");
  }
  if (r?.type === "TemplateLiteral") {
    let { quasis: f } = r,
      h = ze(f, t, u);
    (l && ze(f, l, u) !== h && (l = null), F && ze(f, F, u) !== h && (F = null));
  }
  return {
    enclosingNode: r,
    precedingNode: l,
    followingNode: F,
    ancestors: n,
  };
}
var We = () => !1;
function En(e, t) {
  let { comments: u } = e;
  if ((delete e.comments, !_t(u) || !t.printer.canAttachComment)) return;
  let r = [],
    {
      printer: {
        features: { experimental_avoidAstMutation: n },
        handleComments: D = {},
      },
      originalText: i,
    } = t,
    { ownLine: a = We, endOfLine: o = We, remaining: s = We } = D,
    l = u.map((c, p) => ({
      ...Rt(e, c, t),
      comment: c,
      text: i,
      options: t,
      ast: e,
      isLastComment: u.length - 1 === p,
      placement: void 0,
    })),
    F = !n;
  for (let [c, p] of l.entries()) {
    let {
        comment: f,
        precedingNode: h,
        enclosingNode: d,
        followingNode: C,
        text: m,
        options: y,
        ast: g,
        isLastComment: b,
      } = p,
      A = mn(m, y, l, c) ? "ownLine" : gn(m, y, l, c) ? "endOfLine" : "remaining",
      w;
    if (
      (n ? ((p.placement = A), (w = [p])) : (w = [f, m, y, g, b]),
      F && ((f.enclosingNode = d), (f.precedingNode = h), (f.followingNode = C)),
      (f.placement = A),
      A === "ownLine")
    )
      a(...w) || (C ? ce(C, f) : h ? Fe(h, f) : ee(d || g, f));
    else if (A === "endOfLine") o(...w) || (h ? Fe(h, f) : C ? ce(C, f) : ee(d || g, f));
    else if (!s(...w))
      if (h && C) {
        let ue = r.length;
        (ue > 0 && r[ue - 1].followingNode !== C && Wt(r, y), r.push(p));
      } else h ? Fe(h, f) : C ? ce(C, f) : ee(d || g, f);
  }
  if ((Wt(r, t), F))
    for (let c of u) (delete c.precedingNode, delete c.enclosingNode, delete c.followingNode);
}
var Vt = (e) => !/[\S\n\u2028\u2029]/.test(e);
function mn(e, t, u, r) {
  let { comment: n, precedingNode: D } = u[r],
    { locStart: i, locEnd: a } = t,
    o = i(n);
  if (D)
    for (let s = r - 1; s >= 0; s--) {
      let { comment: l, precedingNode: F } = u[s];
      if (F !== D || !Vt(e.slice(a(l), o))) break;
      o = i(l);
    }
  return G(e, o, {
    backwards: !0,
  });
}
function gn(e, t, u, r) {
  let { comment: n, followingNode: D } = u[r],
    { locStart: i, locEnd: a } = t,
    o = a(n);
  if (D)
    for (let s = r + 1; s < u.length; s++) {
      let { comment: l, followingNode: F } = u[s];
      if (F !== D || !Vt(e.slice(o, i(l)))) break;
      o = a(l);
    }
  return G(e, o);
}
function Wt(e, t) {
  let u = e.length;
  if (u === 0) return;
  let { precedingNode: r, followingNode: n } = e[0],
    D = t.locStart(n),
    i;
  for (i = u; i > 0; --i) {
    let { comment: a, precedingNode: o, followingNode: s } = e[i - 1];
    (U(o, r), U(s, n));
    let l = t.originalText.slice(t.locEnd(a), D);
    if (t.printer.isGap?.(l, t) ?? /^[\s(]*$/.test(l)) D = t.locStart(a);
    else break;
  }
  for (let [a, { comment: o }] of e.entries()) a < i ? Fe(r, o) : ce(n, o);
  for (let a of [r, n])
    a.comments &&
      a.comments.length > 1 &&
      a.comments.sort((o, s) => t.locStart(o) - t.locStart(s));
  e.length = 0;
}
function ze(e, t, u) {
  let r = u.locStart(t) - 1;
  for (let n = 1; n < e.length; ++n) if (r < u.locStart(e[n])) return n - 1;
  return 0;
}
function yn(e, t) {
  let u = t - 1;
  ((u = J(e, u, {
    backwards: !0,
  })),
    (u = Q(e, u, {
      backwards: !0,
    })),
    (u = J(e, u, {
      backwards: !0,
    })));
  let r = Q(e, u, {
    backwards: !0,
  });
  return u !== r;
}
var Ke = yn,
  zt = () => !0;
function Kt(e, t) {
  let u = e.node;
  return ((u.printed = !0), t.printer.printComment(e, t));
}
function Bn(e, t) {
  let u = e.node,
    r = [Kt(e, t)],
    { printer: n, originalText: D, locStart: i, locEnd: a } = t;
  if (n.isBlockComment?.(u)) {
    let s = " ";
    (G(D, a(u)) &&
      (G(D, i(u), {
        backwards: !0,
      })
        ? (s = z)
        : (s = At)),
      r.push(s));
  } else r.push(z);
  let o = Q(D, J(D, a(u)));
  return (o !== !1 && G(D, o) && r.push(z), r);
}
function vn(e, t, u) {
  let r = e.node,
    n = Kt(e, t),
    { printer: D, originalText: i, locStart: a } = t,
    o = D.isBlockComment?.(r);
  if (
    (u?.hasLineSuffix && !u?.isBlock) ||
    G(i, a(r), {
      backwards: !0,
    })
  ) {
    let s = Ke(i, a(r));
    return {
      doc: Le([z, s ? z : "", n]),
      isBlock: o,
      hasLineSuffix: !0,
    };
  }
  return !o || u?.hasLineSuffix
    ? {
        doc: [Le([" ", n]), ge],
        isBlock: o,
        hasLineSuffix: !0,
      }
    : {
        doc: [" ", n],
        isBlock: o,
        hasLineSuffix: !1,
      };
}
function An(e, t, u) {
  let r = t[Symbol.for("printedComments")],
    n = u?.filter ?? zt,
    D = new Set(e.node?.comments?.filter((i) => !r?.has(i) && i.leading && n(i)));
  return D.size === 0
    ? ""
    : e.map(({ node: i }) => (D.has(i) ? Bn(e, t) : ""), "comments").filter(Boolean);
}
function bn(e, t, u) {
  let r = e.node?.comments,
    n = new Set(r?.filter((l) => l.trailing)),
    D = t[Symbol.for("printedComments")],
    i = u?.filter ?? zt,
    a = new Set(r?.filter((l) => n.has(l) && !D?.has(l) && i(l)));
  if (a.size === 0) return "";
  let o = [],
    s;
  return (
    e.each(({ node: l }) => {
      n.has(l) && ((s = vn(e, t, s)), a.has(l) && o.push(s.doc));
    }, "comments"),
    o
  );
}
function wn(e, t, u, r) {
  let n = An(e, u, r),
    D = bn(e, u, r);
  return n || D ? Ee(t, (i) => [n, i, D]) : t;
}
function Sn(e) {
  let { [he]: t, [Symbol.for("printedComments")]: u } = e;
  for (let r of t) {
    if (!r.printed && !u.has(r))
      throw new Error(
        'Comment "' + r.value.trim() + '" was not printed. Please report this error!',
      );
    delete r.printed;
  }
}
var kn = () => U,
  Ut = class extends Error {
    name = "ConfigError";
  },
  qt = class extends Error {
    name = "UndefinedParserError";
  },
  xn = Object.hasOwn ?? Function.prototype.call.bind(Object.prototype.hasOwnProperty),
  Ae = xn,
  Nn = {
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
function Jt({ plugins: e = [], showDeprecated: t = !1 } = {}) {
  let u = e.flatMap((n) => n.languages ?? []),
    r = [];
  for (let n of On(Object.assign({}, ...e.map(({ options: D }) => D), Nn)))
    (!t && n.deprecated) ||
      (Array.isArray(n.choices) &&
        (t || (n.choices = n.choices.filter((D) => !D.deprecated)),
        n.name === "parser" && (n.choices = [...n.choices, ...Tn(n.choices, u, e)])),
      (n.pluginDefaults = Object.fromEntries(
        e
          .filter((D) => D.defaultOptions?.[n.name] !== void 0)
          .map((D) => [D.name, D.defaultOptions[n.name]]),
      )),
      r.push(n));
  return {
    languages: u,
    options: r,
  };
}
function* Tn(e, t, u) {
  let r = new Set(e.map((n) => n.value));
  for (let n of t)
    if (n.parsers) {
      for (let D of n.parsers)
        if (!r.has(D)) {
          r.add(D);
          let i = u.find((o) => o.parsers && Ae(o.parsers, D)),
            a = n.name;
          (i?.name && (a += ` (plugin: ${i.name})`),
            yield {
              value: D,
              description: a,
            });
        }
    }
}
function On(e) {
  let t = [];
  for (let [u, r] of Object.entries(e)) {
    let n = {
      name: u,
      ...r,
    };
    (Array.isArray(n.default) && (n.default = B(0, n.default, -1).value), t.push(n));
  }
  return t;
}
var _n =
    Array.prototype.toReversed ??
    function () {
      return [...this].reverse();
    },
  Pn = ae("toReversed", function () {
    if (Array.isArray(this)) return _n;
  }),
  In = Pn;
function Ln() {
  let e = globalThis,
    t = e.process?.platform;
  if (typeof t == "string") return t.startsWith("win");
  let u = e.Deno?.build?.os;
  return typeof u == "string"
    ? u === "windows"
    : (e.navigator?.platform?.startsWith("Win") ?? !1);
}
var jn = Ln();
function Gt(e) {
  if (((e = e instanceof URL ? e : new URL(e)), e.protocol !== "file:"))
    throw new TypeError(`URL must be a file URL: received "${e.protocol}"`);
  return e;
}
function $n(e) {
  return ((e = Gt(e)), decodeURIComponent(e.pathname.replace(/%(?![0-9A-Fa-f]{2})/g, "%25")));
}
function Mn(e) {
  e = Gt(e);
  let t = decodeURIComponent(
    e.pathname.replace(/\//g, "\\").replace(/%(?![0-9A-Fa-f]{2})/g, "%25"),
  ).replace(/^\\*([A-Za-z]:)(\\|$)/, "$1\\");
  return (e.hostname !== "" && (t = `\\\\${e.hostname}${t}`), t);
}
function Rn(e) {
  return jn ? Mn(e) : $n(e);
}
var Vn = (e) => String(e).split(/[/\\]/).pop(),
  Wn = (e) => String(e).startsWith("file:");
function Ht(e, t) {
  if (!t) return;
  let u = Vn(t).toLowerCase();
  return (
    e.find(({ filenames: r }) => r?.some((n) => n.toLowerCase() === u)) ??
    e.find(({ extensions: r }) => r?.some((n) => u.endsWith(n)))
  );
}
function zn(e, t) {
  if (t)
    return (
      e.find(({ name: u }) => u.toLowerCase() === t) ??
      e.find(({ aliases: u }) => u?.includes(t)) ??
      e.find(({ extensions: u }) => u?.includes(`.${t}`))
    );
}
var Kn = void 0;
function Yt(e, t) {
  if (t) {
    if (Wn(t))
      try {
        t = Rn(t);
      } catch {
        return;
      }
    if (typeof t == "string")
      return e.find(({ isSupported: u }) =>
        u?.({
          filepath: t,
        }),
      );
  }
}
function Un(e, t) {
  let u = In(0, e.plugins).flatMap((r) => r.languages ?? []);
  return (
    zn(u, t.language) ??
    Ht(u, t.physicalFile) ??
    Ht(u, t.file) ??
    Yt(u, t.physicalFile) ??
    Yt(u, t.file) ??
    Kn?.(u, t.physicalFile)
  )?.parsers[0];
}
var Xt = Un,
  De = {
    key: (e) => (/^[$_a-zA-Z][$_a-zA-Z0-9]*$/.test(e) ? e : JSON.stringify(e)),
    value(e) {
      if (e === null || typeof e != "object") return JSON.stringify(e);
      if (Array.isArray(e)) return `[${e.map((u) => De.value(u)).join(", ")}]`;
      let t = Object.keys(e);
      return t.length === 0
        ? "{}"
        : `{ ${t.map((u) => `${De.key(u)}: ${De.value(e[u])}`).join(", ")} }`;
    },
    pair: ({ key: e, value: t }) =>
      De.value({
        [e]: t,
      }),
  },
  Zt = new Proxy(String, {
    get: () => Zt,
  }),
  I = Zt,
  qn = (e, t, { descriptor: u }) => {
    let r = [`${I.yellow(typeof e == "string" ? u.key(e) : u.pair(e))} is deprecated`];
    return (
      t &&
        r.push(`we now treat it as ${I.blue(typeof t == "string" ? u.key(t) : u.pair(t))}`),
      r.join("; ") + "."
    );
  },
  Qt = Symbol.for("vnopts.VALUE_NOT_EXIST"),
  be = Symbol.for("vnopts.VALUE_UNCHANGED"),
  eu = " ".repeat(2),
  Jn = (e, t, u) => {
    let { text: r, list: n } = u.normalizeExpectedResult(u.schemas[e].expected(u)),
      D = [];
    return (
      r && D.push(tu(e, t, r, u.descriptor)),
      n &&
        D.push(
          [tu(e, t, n.title, u.descriptor)].concat(
            n.values.map((i) => uu(i, u.loggerPrintWidth)),
          ).join(`
`),
        ),
      ru(D, u.loggerPrintWidth)
    );
  };
function tu(e, t, u, r) {
  return [
    `Invalid ${I.red(r.key(e))} value.`,
    `Expected ${I.blue(u)},`,
    `but received ${t === Qt ? I.gray("nothing") : I.red(r.value(t))}.`,
  ].join(" ");
}
function uu({ text: e, list: t }, u) {
  let r = [];
  return (
    e && r.push(`- ${I.blue(e)}`),
    t &&
      r.push(
        [`- ${I.blue(t.title)}:`].concat(
          t.values.map((n) => uu(n, u - eu.length).replace(/^|\n/g, `$&${eu}`)),
        ).join(`
`),
      ),
    ru(r, u)
  );
}
function ru(e, t) {
  if (e.length === 1) return e[0];
  let [u, r] = e,
    [n, D] = e.map(
      (i) =>
        i.split(
          `
`,
          1,
        )[0].length,
    );
  return n > t && n > D ? r : u;
}
var ie = [],
  Ue = [];
function qe(e, t, u) {
  if (e === t) return 0;
  let r = u?.maxDistance,
    n = e;
  e.length > t.length && ((e = t), (t = n));
  let D = e.length,
    i = t.length;
  for (; D > 0 && e.charCodeAt(~-D) === t.charCodeAt(~-i);) (D--, i--);
  let a = 0;
  for (; a < D && e.charCodeAt(a) === t.charCodeAt(a);) a++;
  if (((D -= a), (i -= a), r !== void 0 && i - D > r)) return r;
  if (D === 0) return r !== void 0 && i > r ? r : i;
  let o,
    s,
    l,
    F,
    c = 0,
    p = 0;
  for (; c < D;) ((Ue[c] = e.charCodeAt(a + c)), (ie[c] = ++c));
  for (; p < i;) {
    for (o = t.charCodeAt(a + p), l = p++, s = p, c = 0; c < D; c++)
      ((F = o === Ue[c] ? l : l + 1),
        (l = ie[c]),
        (s = ie[c] = l > s ? (F > s ? s + 1 : F) : F > l ? l + 1 : F));
    if (r !== void 0) {
      let f = s;
      for (c = 0; c < D; c++) ie[c] < f && (f = ie[c]);
      if (f > r) return r;
    }
  }
  return ((ie.length = D), (Ue.length = D), r !== void 0 && s > r ? r : s);
}
function Gn(e, t, u) {
  if (!Array.isArray(t) || t.length === 0) return;
  let r = u?.maxDistance,
    n = e.length;
  for (let o of t) if (o === e) return o;
  if (r === 0) return;
  let D,
    i = Number.POSITIVE_INFINITY,
    a = new Set();
  for (let o of t) {
    if (a.has(o)) continue;
    a.add(o);
    let s = Math.abs(o.length - n);
    if (s >= i || (r !== void 0 && s > r)) continue;
    let l = Number.isFinite(i) ? (r === void 0 ? i : Math.min(i, r)) : r,
      F =
        l === void 0
          ? qe(e, o)
          : qe(e, o, {
              maxDistance: l,
            });
    if (r !== void 0 && F > r) continue;
    let c = F;
    if (
      (l !== void 0 && F === l && l === r && (c = qe(e, o)),
      c < i && ((i = c), (D = o), i === 0))
    )
      break;
  }
  if (!(r !== void 0 && i > r)) return D;
}
var nu = (e, t, { descriptor: u, logger: r, schemas: n }) => {
    let D = [
        `Ignored unknown option ${I.yellow(
          u.pair({
            key: e,
            value: t,
          }),
        )}.`,
      ],
      i = Gn(e, Object.keys(n), {
        maxDistance: 3,
      });
    (i && D.push(`Did you mean ${I.blue(u.key(i))}?`), r.warn(D.join(" ")));
  },
  Hn = [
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
function Yn(e, t) {
  let u = new e(t),
    r = Object.create(u);
  for (let n of Hn) n in t && (r[n] = Xn(t[n], u, H.prototype[n].length));
  return r;
}
var H = class {
  static create(e) {
    return Yn(this, e);
  }
  constructor(e) {
    this.name = e.name;
  }
  default(e) {}
  expected(e) {
    return "nothing";
  }
  validate(e, t) {
    return !1;
  }
  deprecated(e, t) {
    return !1;
  }
  forward(e, t) {}
  redirect(e, t) {}
  overlap(e, t, u) {
    return e;
  }
  preprocess(e, t) {
    return e;
  }
  postprocess(e, t) {
    return be;
  }
};
function Xn(e, t, u) {
  return typeof e == "function"
    ? (...r) => e(...r.slice(0, u - 1), t, ...r.slice(u - 1))
    : () => e;
}
var Zn = class extends H {
    constructor(e) {
      (super(e), (this._sourceName = e.sourceName));
    }
    expected(e) {
      return e.schemas[this._sourceName].expected(e);
    }
    validate(e, t) {
      return t.schemas[this._sourceName].validate(e, t);
    }
    redirect(e, t) {
      return this._sourceName;
    }
  },
  Qn = class extends H {
    expected() {
      return "anything";
    }
    validate() {
      return !0;
    }
  },
  eD = class extends H {
    constructor({ valueSchema: e, name: t = e.name, ...u }) {
      (super({
        ...u,
        name: t,
      }),
        (this._valueSchema = e));
    }
    expected(e) {
      let { text: t, list: u } = e.normalizeExpectedResult(this._valueSchema.expected(e));
      return {
        text: t && `an array of ${t}`,
        list: u && {
          title: "an array of the following values",
          values: [
            {
              list: u,
            },
          ],
        },
      };
    }
    validate(e, t) {
      if (!Array.isArray(e)) return !1;
      let u = [];
      for (let r of e) {
        let n = t.normalizeValidateResult(this._valueSchema.validate(r, t), r);
        n !== !0 && u.push(n.value);
      }
      return u.length === 0
        ? !0
        : {
            value: u,
          };
    }
    deprecated(e, t) {
      let u = [];
      for (let r of e) {
        let n = t.normalizeDeprecatedResult(this._valueSchema.deprecated(r, t), r);
        n !== !1 &&
          u.push(
            ...n.map(({ value: D }) => ({
              value: [D],
            })),
          );
      }
      return u;
    }
    forward(e, t) {
      let u = [];
      for (let r of e) {
        let n = t.normalizeForwardResult(this._valueSchema.forward(r, t), r);
        u.push(...n.map(Du));
      }
      return u;
    }
    redirect(e, t) {
      let u = [],
        r = [];
      for (let n of e) {
        let D = t.normalizeRedirectResult(this._valueSchema.redirect(n, t), n);
        ("remain" in D && u.push(D.remain), r.push(...D.redirect.map(Du)));
      }
      return u.length === 0
        ? {
            redirect: r,
          }
        : {
            redirect: r,
            remain: u,
          };
    }
    overlap(e, t) {
      return e.concat(t);
    }
  };
function Du({ from: e, to: t }) {
  return {
    from: [e],
    to: t,
  };
}
var tD = class extends H {
  expected() {
    return "true or false";
  }
  validate(e) {
    return typeof e == "boolean";
  }
};
function uD(e, t) {
  let u = Object.create(null);
  for (let r of e) {
    let n = r[t];
    if (u[n]) throw new Error(`Duplicate ${t} ${JSON.stringify(n)}`);
    u[n] = r;
  }
  return u;
}
function rD(e, t) {
  let u = new Map();
  for (let r of e) {
    let n = r[t];
    if (u.has(n)) throw new Error(`Duplicate ${t} ${JSON.stringify(n)}`);
    u.set(n, r);
  }
  return u;
}
function nD() {
  let e = Object.create(null);
  return (t) => {
    let u = JSON.stringify(t);
    return e[u] ? !0 : ((e[u] = !0), !1);
  };
}
function DD(e, t) {
  let u = [],
    r = [];
  for (let n of e) t(n) ? u.push(n) : r.push(n);
  return [u, r];
}
function iD(e) {
  return e === Math.floor(e);
}
function oD(e, t) {
  if (e === t) return 0;
  let u = typeof e,
    r = typeof t,
    n = ["undefined", "object", "boolean", "number", "string"];
  return u !== r
    ? n.indexOf(u) - n.indexOf(r)
    : u !== "string"
      ? Number(e) - Number(t)
      : e.localeCompare(t);
}
function aD(e) {
  return (...t) => {
    let u = e(...t);
    return typeof u == "string" ? new Error(u) : u;
  };
}
function iu(e) {
  return e === void 0 ? {} : e;
}
function ou(e) {
  if (typeof e == "string")
    return {
      text: e,
    };
  let { text: t, list: u } = e;
  return (
    sD(
      (t || u) !== void 0,
      "Unexpected `expected` result, there should be at least one field.",
    ),
    u
      ? {
          text: t,
          list: {
            title: u.title,
            values: u.values.map(ou),
          },
        }
      : {
          text: t,
        }
  );
}
function au(e, t) {
  return e === !0
    ? !0
    : e === !1
      ? {
          value: t,
        }
      : e;
}
function su(e, t, u = !1) {
  return e === !1
    ? !1
    : e === !0
      ? u
        ? !0
        : [
            {
              value: t,
            },
          ]
      : "value" in e
        ? [e]
        : e.length === 0
          ? !1
          : e;
}
function lu(e, t) {
  return typeof e == "string" || "key" in e
    ? {
        from: t,
        to: e,
      }
    : "from" in e
      ? {
          from: e.from,
          to: e.to,
        }
      : {
          from: t,
          to: e.to,
        };
}
function Je(e, t) {
  return e === void 0 ? [] : Array.isArray(e) ? e.map((u) => lu(u, t)) : [lu(e, t)];
}
function cu(e, t) {
  let u = Je(typeof e == "object" && "redirect" in e ? e.redirect : e, t);
  return u.length === 0
    ? {
        remain: t,
        redirect: u,
      }
    : typeof e == "object" && "remain" in e
      ? {
          remain: e.remain,
          redirect: u,
        }
      : {
          redirect: u,
        };
}
function sD(e, t) {
  if (!e) throw new Error(t);
}
var lD = class extends H {
    constructor(e) {
      (super(e),
        (this._choices = rD(
          e.choices.map((t) =>
            t && typeof t == "object"
              ? t
              : {
                  value: t,
                },
          ),
          "value",
        )));
    }
    expected({ descriptor: e }) {
      let t = Array.from(this._choices.keys())
          .map((n) => this._choices.get(n))
          .filter(({ hidden: n }) => !n)
          .map((n) => n.value)
          .sort(oD)
          .map(e.value),
        u = t.slice(0, -2),
        r = t.slice(-2);
      return {
        text: u.concat(r.join(" or ")).join(", "),
        list: {
          title: "one of the following values",
          values: t,
        },
      };
    }
    validate(e) {
      return this._choices.has(e);
    }
    deprecated(e) {
      let t = this._choices.get(e);
      return t && t.deprecated
        ? {
            value: e,
          }
        : !1;
    }
    forward(e) {
      let t = this._choices.get(e);
      return t ? t.forward : void 0;
    }
    redirect(e) {
      let t = this._choices.get(e);
      return t ? t.redirect : void 0;
    }
  },
  cD = class extends H {
    expected() {
      return "a number";
    }
    validate(e, t) {
      return typeof e == "number";
    }
  },
  FD = class extends cD {
    expected() {
      return "an integer";
    }
    validate(e, t) {
      return t.normalizeValidateResult(super.validate(e, t), e) === !0 && iD(e);
    }
  },
  Fu = class extends H {
    expected() {
      return "a string";
    }
    validate(e) {
      return typeof e == "string";
    }
  },
  fD = De,
  pD = nu,
  dD = Jn,
  hD = qn,
  CD = class {
    constructor(e, t) {
      let {
        logger: u = console,
        loggerPrintWidth: r = 80,
        descriptor: n = fD,
        unknown: D = pD,
        invalid: i = dD,
        deprecated: a = hD,
        missing: o = () => !1,
        required: s = () => !1,
        preprocess: l = (c) => c,
        postprocess: F = () => be,
      } = t || {};
      ((this._utils = {
        descriptor: n,
        logger: u || {
          warn: () => {},
        },
        loggerPrintWidth: r,
        schemas: uD(e, "name"),
        normalizeDefaultResult: iu,
        normalizeExpectedResult: ou,
        normalizeDeprecatedResult: su,
        normalizeForwardResult: Je,
        normalizeRedirectResult: cu,
        normalizeValidateResult: au,
      }),
        (this._unknownHandler = D),
        (this._invalidHandler = aD(i)),
        (this._deprecatedHandler = a),
        (this._identifyMissing = (c, p) => !(c in p) || o(c, p)),
        (this._identifyRequired = s),
        (this._preprocess = l),
        (this._postprocess = F),
        this.cleanHistory());
    }
    cleanHistory() {
      this._hasDeprecationWarned = nD();
    }
    normalize(e) {
      let t = {},
        u = [this._preprocess(e, this._utils)],
        r = () => {
          for (; u.length !== 0;) {
            let n = u.shift(),
              D = this._applyNormalization(n, t);
            u.push(...D);
          }
        };
      r();
      for (let n of Object.keys(this._utils.schemas)) {
        let D = this._utils.schemas[n];
        if (!(n in t)) {
          let i = iu(D.default(this._utils));
          "value" in i &&
            u.push({
              [n]: i.value,
            });
        }
      }
      r();
      for (let n of Object.keys(this._utils.schemas)) {
        if (!(n in t)) continue;
        let D = this._utils.schemas[n],
          i = t[n],
          a = D.postprocess(i, this._utils);
        a !== be && (this._applyValidation(a, n, D), (t[n] = a));
      }
      return (this._applyPostprocess(t), this._applyRequiredCheck(t), t);
    }
    _applyNormalization(e, t) {
      let u = [],
        { knownKeys: r, unknownKeys: n } = this._partitionOptionKeys(e);
      for (let D of r) {
        let i = this._utils.schemas[D],
          a = i.preprocess(e[D], this._utils);
        this._applyValidation(a, D, i);
        let o = ({ from: F, to: c }) => {
            u.push(
              typeof c == "string"
                ? {
                    [c]: F,
                  }
                : {
                    [c.key]: c.value,
                  },
            );
          },
          s = ({ value: F, redirectTo: c }) => {
            let p = su(i.deprecated(F, this._utils), a, !0);
            if (p !== !1)
              if (p === !0)
                this._hasDeprecationWarned(D) ||
                  this._utils.logger.warn(this._deprecatedHandler(D, c, this._utils));
              else
                for (let { value: f } of p) {
                  let h = {
                    key: D,
                    value: f,
                  };
                  if (!this._hasDeprecationWarned(h)) {
                    let d =
                      typeof c == "string"
                        ? {
                            key: c,
                            value: f,
                          }
                        : c;
                    this._utils.logger.warn(this._deprecatedHandler(h, d, this._utils));
                  }
                }
          };
        Je(i.forward(a, this._utils), a).forEach(o);
        let l = cu(i.redirect(a, this._utils), a);
        if ((l.redirect.forEach(o), "remain" in l)) {
          let F = l.remain;
          ((t[D] = D in t ? i.overlap(t[D], F, this._utils) : F),
            s({
              value: F,
            }));
        }
        for (let { from: F, to: c } of l.redirect)
          s({
            value: F,
            redirectTo: c,
          });
      }
      for (let D of n) {
        let i = e[D];
        this._applyUnknownHandler(D, i, t, (a, o) => {
          u.push({
            [a]: o,
          });
        });
      }
      return u;
    }
    _applyRequiredCheck(e) {
      for (let t of Object.keys(this._utils.schemas))
        if (this._identifyMissing(t, e) && this._identifyRequired(t))
          throw this._invalidHandler(t, Qt, this._utils);
    }
    _partitionOptionKeys(e) {
      let [t, u] = DD(
        Object.keys(e).filter((r) => !this._identifyMissing(r, e)),
        (r) => r in this._utils.schemas,
      );
      return {
        knownKeys: t,
        unknownKeys: u,
      };
    }
    _applyValidation(e, t, u) {
      let r = au(u.validate(e, this._utils), e);
      if (r !== !0) throw this._invalidHandler(t, r.value, this._utils);
    }
    _applyUnknownHandler(e, t, u, r) {
      let n = this._unknownHandler(e, t, this._utils);
      if (n)
        for (let D of Object.keys(n)) {
          if (this._identifyMissing(D, n)) continue;
          let i = n[D];
          D in this._utils.schemas ? r(D, i) : (u[D] = i);
        }
    }
    _applyPostprocess(e) {
      let t = this._postprocess(e, this._utils);
      if (t !== be) {
        if (t.delete) for (let u of t.delete) delete e[u];
        if (t.override) {
          let { knownKeys: u, unknownKeys: r } = this._partitionOptionKeys(t.override);
          for (let n of u) {
            let D = t.override[n];
            (this._applyValidation(D, n, this._utils.schemas[n]), (e[n] = D));
          }
          for (let n of r) {
            let D = t.override[n];
            this._applyUnknownHandler(n, D, e, (i, a) => {
              let o = this._utils.schemas[i];
              (this._applyValidation(a, i, o), (e[i] = a));
            });
          }
        }
      }
    }
  },
  Ge;
function ED(
  e,
  t,
  { logger: u = !1, isCLI: r = !1, passThrough: n = !1, FlagSchema: D, descriptor: i } = {},
) {
  if (r) {
    if (!D) throw new Error("'FlagSchema' option is required.");
    if (!i) throw new Error("'descriptor' option is required.");
  } else i = De;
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
      : (c, p, f) => {
          let { _: h, ...d } = f.schemas;
          return nu(c, p, {
            ...f,
            schemas: d,
          });
        },
    o = mD(t, {
      isCLI: r,
      FlagSchema: D,
    }),
    s = new CD(o, {
      logger: u,
      unknown: a,
      descriptor: i,
    }),
    l = u !== !1;
  l && Ge && (s._hasDeprecationWarned = Ge);
  let F = s.normalize(e);
  return (l && (Ge = s._hasDeprecationWarned), F);
}
function mD(e, { isCLI: t, FlagSchema: u }) {
  let r = [];
  t &&
    r.push(
      Qn.create({
        name: "_",
      }),
    );
  for (let n of e)
    (r.push(
      gD(n, {
        isCLI: t,
        optionInfos: e,
        FlagSchema: u,
      }),
    ),
      n.alias &&
        t &&
        r.push(
          Zn.create({
            name: n.alias,
            sourceName: n.name,
          }),
        ));
  return r;
}
function gD(e, { isCLI: t, optionInfos: u, FlagSchema: r }) {
  let { name: n } = e,
    D = {
      name: n,
    },
    i,
    a = {};
  switch (e.type) {
    case "int":
      ((i = FD), t && (D.preprocess = Number));
      break;
    case "string":
      i = Fu;
      break;
    case "choice":
      ((i = lD),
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
      i = tD;
      break;
    case "flag":
      ((i = r),
        (D.flags = u.flatMap((o) =>
          [o.alias, o.description && o.name, o.oppositeDescription && `no-${o.name}`].filter(
            Boolean,
          ),
        )));
      break;
    case "path":
      i = Fu;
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
    t && !e.array)
  ) {
    let o = D.preprocess || ((s) => s);
    D.preprocess = (s, l, F) => l.preprocess(o(Array.isArray(s) ? B(0, s, -1) : s), F);
  }
  return e.array
    ? eD.create({
        ...(t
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
var yD = ED,
  BD =
    Array.prototype.findLast ??
    function (e) {
      for (let t = this.length - 1; t >= 0; t--) {
        let u = this[t];
        if (e(u, t, this)) return u;
      }
    },
  vD = ae("findLast", function () {
    if (Array.isArray(this)) return BD;
  }),
  fu = vD,
  AD = Symbol.for("PRETTIER_IS_FRONT_MATTER"),
  bD = [];
function wD(e) {
  return !!e?.[AD];
}
var He = wD,
  pu = new Set(["yaml", "toml"]),
  du = ({ node: e }) => He(e) && pu.has(e.language);
async function SD(e, t, u, r) {
  let { node: n } = u,
    { language: D } = n;
  if (!pu.has(D)) return;
  let i = n.value.trim(),
    a;
  if (i) {
    let o =
      D === "yaml"
        ? D
        : Xt(r, {
            language: D,
          });
    if (!o) return;
    a = i
      ? await e(i, {
          parser: o,
        })
      : "";
  } else a = i;
  return gt([n.startDelimiter, n.explicitLanguage ?? "", z, a, a ? z : "", n.endDelimiter]);
}
function kD(e, t) {
  return (
    du({
      node: e,
    }) && (delete t.end, delete t.raw, delete t.value),
    t
  );
}
var xD = kD;
function ND({ node: e }) {
  return e.raw;
}
var TD = ND,
  hu = new Set([
    "tokens",
    "comments",
    "parent",
    "enclosingNode",
    "precedingNode",
    "followingNode",
  ]),
  OD = (e) => Object.keys(e).filter((t) => !hu.has(t));
function _D(e, t) {
  let u = e ? (r) => e(r, hu) : OD;
  return t
    ? new Proxy(u, {
        apply: (r, n, D) => (He(D[0]) ? bD : Reflect.apply(r, n, D)),
      })
    : u;
}
var Cu = _D;
function Eu(e, t) {
  if (!t) throw new Error("parserName is required.");
  let u = fu(0, e, (n) => n.parsers && Ae(n.parsers, t));
  if (u) return u;
  let r = `Couldn't resolve parser "${t}".`;
  throw ((r += " Plugins must be explicitly added to the standalone bundle."), new Ut(r));
}
function PD(e, t) {
  if (!t) throw new Error("astFormat is required.");
  let u = fu(0, e, (n) => n.printers && Ae(n.printers, t));
  if (u) return u;
  let r = `Couldn't find plugin for AST format "${t}".`;
  throw ((r += " Plugins must be explicitly added to the standalone bundle."), new Ut(r));
}
function Ye({ plugins: e, parser: t }) {
  let u = Eu(e, t);
  return mu(u, t);
}
function mu(e, t) {
  let u = e.parsers[t];
  return typeof u == "function" ? u() : u;
}
async function ID(e, t) {
  let u = e.printers[t],
    r = typeof u == "function" ? await u() : u;
  return $D(r);
}
function LD(e) {
  let { features: t, getVisitorKeys: u, embed: r, massageAstNode: n, print: D, ...i } = e;
  t = WD(t);
  let a = t.experimental_frontMatterSupport;
  u = Cu(u, a.massageAstNode || a.embed || a.print);
  let o = n;
  n &&
    a.massageAstNode &&
    (o = new Proxy(n, {
      apply(F, c, p) {
        return (xD(...p), Reflect.apply(F, c, p));
      },
    }));
  let s = r;
  if (r) {
    let F;
    s = new Proxy(r, {
      get(c, p, f) {
        return p === "getVisitorKeys"
          ? (F ??
              (F = r.getVisitorKeys ? Cu(r.getVisitorKeys, a.massageAstNode || a.embed) : u),
            F)
          : Reflect.get(c, p, f);
      },
      apply: (c, p, f) => (a.embed && du(...f) ? SD : Reflect.apply(c, p, f)),
    });
  }
  let l = D;
  return (
    a.print &&
      (l = new Proxy(D, {
        apply(F, c, p) {
          let [f] = p;
          return He(f.node) ? TD(f) : Reflect.apply(F, c, p);
        },
      })),
    {
      features: t,
      getVisitorKeys: u,
      embed: s,
      massageAstNode: o,
      print: l,
      ...i,
    }
  );
}
var jD = new WeakMap();
function $D(e) {
  return Oe(jD, e, LD);
}
var MD = ["clean", "embed", "print"],
  RD = Object.fromEntries(MD.map((e) => [e, !1]));
function VD(e) {
  return {
    ...RD,
    ...e,
  };
}
function WD(e) {
  return {
    experimental_avoidAstMutation: !1,
    ...e,
    experimental_frontMatterSupport: VD(e?.experimental_frontMatterSupport),
  };
}
var gu = {
  astFormat: "estree",
  printer: {},
  originalText: void 0,
  locStart: null,
  locEnd: null,
  getVisitorKeys: null,
};
async function zD(e, t = {}) {
  let u = {
    ...e,
  };
  if (!u.parser) {
    if (!u.filepath)
      throw new qt("No parser and no file path given, couldn't infer a parser.");
    if (
      ((u.parser = Xt(u, {
        physicalFile: u.filepath,
      })),
      !u.parser)
    )
      throw new qt(`No parser could be inferred for file "${u.filepath}".`);
  }
  let r = Jt({
      plugins: e.plugins,
      showDeprecated: !0,
    }).options,
    n = {
      ...gu,
      ...Object.fromEntries(
        r.filter((F) => F.default !== void 0).map((F) => [F.name, F.default]),
      ),
    },
    D = Eu(u.plugins, u.parser),
    i = await mu(D, u.parser);
  ((u.astFormat = i.astFormat), (u.locEnd = i.locEnd), (u.locStart = i.locStart));
  let a = D.printers?.[i.astFormat] ? D : PD(u.plugins, i.astFormat),
    o = await ID(a, i.astFormat);
  ((u.printer = o), (u.getVisitorKeys = o.getVisitorKeys));
  let s = a.defaultOptions
      ? Object.fromEntries(Object.entries(a.defaultOptions).filter(([, F]) => F !== void 0))
      : {},
    l = {
      ...n,
      ...s,
    };
  for (let [F, c] of Object.entries(l)) u[F] ?? (u[F] = c);
  return (
    u.parser === "json" && (u.trailingComma = "none"),
    yD(u, r, {
      passThrough: Object.keys(gu),
      ...t,
    })
  );
}
var oe = zD,
  yu = /\r\n|[\n\r\u2028\u2029]/;
function KD(e, t, u, r) {
  let n = {
      column: null,
      line: -1,
      ...e.start,
    },
    D = {
      ...n,
      ...e.end,
    },
    { linesAbove: i = 2, linesBelow: a = 3 } = u || {},
    o = n.line - r,
    s = n.column,
    l = D.line - r,
    F = D.column,
    c = Math.max(o - (i + 1), 0),
    p = Math.min(t.length, l + a);
  (o === -1 && (c = 0), l === -1 && (p = t.length));
  let f = l - o,
    h = {};
  if (f)
    for (let d = 0; d <= f; d++) {
      let C = d + o;
      if (s == null) h[C] = !0;
      else if (d === 0) {
        let m = t[C - 1].length;
        h[C] = [s, m - s];
      } else if (d === f) h[C] = [0, F];
      else {
        let m = t[C - 1].length;
        h[C] = [0, m];
      }
    }
  else if (s === F) s != null ? (h[o] = [s, 0]) : (h[o] = !0);
  else {
    let d = s ?? 0,
      C = F ?? d;
    h[o] = [d, C - d];
  }
  return {
    start: c,
    end: p,
    markerLines: h,
  };
}
function UD(e, t, u = {}, r) {
  let { defs: n, highlight: D } = r || {
      defs: {
        gutter: String,
        marker: String,
        message: String,
        reset: String,
      },
      highlight: String,
    },
    i = (u.startLine || 1) - 1,
    a = e.split(yu),
    { start: o, end: s, markerLines: l } = KD(t, a, u, i),
    F = t.start && typeof t.start.column == "number",
    c = String(s + i).length,
    p = D(e)
      .split(yu, s)
      .slice(o, s)
      .map((f, h) => {
        let d = o + 1 + h,
          C = ` ${` ${d + i}`.slice(-c)} |`,
          m = l[d],
          y = !l[d + 1];
        if (m) {
          let g = "";
          if (Array.isArray(m)) {
            let b = f.slice(0, m[0]).replace(/[^\t]/g, " "),
              A = m[1] || 1;
            ((g = [
              `
 `,
              n.gutter(C.replace(/\d/g, " ")),
              " ",
              b,
              n.marker("^").repeat(A),
            ].join("")),
              y && u.message && (g += " " + n.message(u.message)));
          }
          return [n.marker(">"), n.gutter(C), f.length > 0 ? ` ${f}` : "", g].join("");
        } else return ` ${n.gutter(C)}${f.length > 0 ? ` ${f}` : ""}`;
      }).join(`
`);
  return (
    u.message &&
      !F &&
      (p = `${" ".repeat(c + 1)}${u.message}
${p}`),
    n.reset(p)
  );
}
function qD(e, t, u = {}) {
  return UD(e, t, u);
}
async function JD(e, t) {
  let u = await Ye(t),
    r = u.preprocess ? await u.preprocess(e, t) : e;
  t.originalText = r;
  let n;
  try {
    n = await u.parse(r, t, t);
  } catch (D) {
    GD(D, e);
  }
  return {
    text: r,
    ast: n,
  };
}
function GD(e, t) {
  let { loc: u } = e;
  if (u) {
    let { start: r, end: n } = u;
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
    let D = qD(
      t,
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
var fe = JD;
async function HD(e, t, u, r, n) {
  if (u.embeddedLanguageFormatting !== "auto") return;
  let { printer: D } = u,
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
  for (let { print: p, node: f, pathStack: h } of s)
    try {
      e.stack = h;
      let d = await p(F, t, e, u);
      d && n.set(f, d);
    } catch (d) {
      if (globalThis.PRETTIER_DEBUG) throw d;
    }
  e.stack = l;
  function F(p, f) {
    return YD(p, f, u, r);
  }
  function c() {
    let { node: p } = e;
    if (p === null || typeof p != "object" || a?.(e)) return;
    for (let h of o(p)) Array.isArray(p[h]) ? e.each(c, h) : e.call(c, h);
    let f = i(e, u);
    if (f) {
      if (typeof f == "function") {
        s.push({
          print: f,
          node: p,
          pathStack: [...e.stack],
        });
        return;
      }
      n.set(p, f);
    }
  }
}
async function YD(e, t, u, r) {
  let n = await oe(
      {
        ...u,
        ...t,
        parentParser: u.parser,
        originalText: e,
        cursorOffset: void 0,
        rangeStart: void 0,
        rangeEnd: void 0,
      },
      {
        passThrough: !0,
      },
    ),
    { ast: D } = await fe(e, n),
    i = await r(D, n);
  return Et(i);
}
function XD(e, t, u, r) {
  let {
      originalText: n,
      [he]: D,
      locStart: i,
      locEnd: a,
      [Symbol.for("printedComments")]: o,
    } = t,
    { node: s } = e,
    l = i(s),
    F = a(s);
  for (let p of D) i(p) >= l && a(p) <= F && o.add(p);
  let { printPrettierIgnored: c } = t.printer;
  return c ? c(e, t, u, r) : n.slice(l, F);
}
var ZD = XD;
async function we(e, t) {
  ({ ast: e } = await vu(e, t));
  let u = new Map(),
    r = new an(e),
    n = kn(t),
    D = new Map();
  await HD(r, a, t, we, D);
  let i = await Bu(r, t, a, void 0, D);
  if ((Sn(t), t.cursorOffset >= 0)) {
    if (t.nodeAfterCursor && !t.nodeBeforeCursor) return [Z, i];
    if (t.nodeBeforeCursor && !t.nodeAfterCursor) return [i, Z];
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
    let F = Re(l) && s === void 0;
    if (F && u.has(l)) return u.get(l);
    let c = Bu(r, t, a, s, D);
    return (F && u.set(l, c), c);
  }
}
function Bu(e, t, u, r, n) {
  let { node: D } = e,
    { printer: i } = t,
    a;
  switch (
    (i.hasPrettierIgnore?.(e)
      ? (a = ZD(e, t, u, r))
      : n.has(D)
        ? (a = n.get(D))
        : (a = i.print(e, t, u, r)),
    D)
  ) {
    case t.cursorNode:
      a = Ee(a, (o) => [Z, o, Z]);
      break;
    case t.nodeBeforeCursor:
      a = Ee(a, (o) => [o, Z]);
      break;
    case t.nodeAfterCursor:
      a = Ee(a, (o) => [Z, o]);
      break;
  }
  return (
    i.printComment && _t(D.comments) && !i.willPrintOwnComments?.(e, t) && (a = wn(e, a, t)),
    a
  );
}
async function vu(e, t) {
  let u = e.comments ?? [];
  ((t[he] = u), (t[Symbol.for("printedComments")] = new Set()), En(e, t));
  let {
    printer: { preprocess: r },
  } = t;
  return (
    (e = r ? await r(e, t) : e),
    {
      ast: e,
      comments: u,
    }
  );
}
function QD(e, t) {
  let { cursorOffset: u, locStart: r, locEnd: n, getVisitorKeys: D } = t,
    i = (p) => r(p) <= u && n(p) >= u,
    a = e,
    o = [e];
  for (let p of pn(e, {
    getVisitorKeys: D,
    filter: i,
  }))
    (o.push(p), (a = p));
  if (
    dn(a, {
      getVisitorKeys: D,
    })
  )
    return {
      cursorNode: a,
    };
  let s,
    l,
    F = -1,
    c = Number.POSITIVE_INFINITY;
  for (; o.length > 0 && (s === void 0 || l === void 0);) {
    a = o.pop();
    let p = s !== void 0,
      f = l !== void 0;
    for (let h of ve(a, {
      getVisitorKeys: D,
    })) {
      if (!p) {
        let d = n(h);
        d <= u && d > F && ((s = h), (F = d));
      }
      if (!f) {
        let d = r(h);
        d >= u && d < c && ((l = h), (c = d));
      }
    }
  }
  return {
    nodeBeforeCursor: s,
    nodeAfterCursor: l,
  };
}
var Au = QD;
function ei(e, t) {
  let { printer: u } = t,
    r = u.massageAstNode;
  if (!r) return e;
  let { getVisitorKeys: n } = u,
    { ignoredProperties: D } = r;
  return i(e);
  function i(a, o) {
    if (!Re(a)) return a;
    if (Array.isArray(a)) return a.map((c) => i(c, o)).filter(Boolean);
    let s = {},
      l = new Set(n(a));
    for (let c in a)
      !Ae(a, c) || D?.has(c) || (l.has(c) ? (s[c] = i(a[c], a)) : (s[c] = a[c]));
    let F = r(a, s, o);
    if (F !== null) return F ?? s;
  }
}
var ti = ei,
  ui =
    Array.prototype.findLastIndex ??
    function (e) {
      for (let t = this.length - 1; t >= 0; t--) {
        let u = this[t];
        if (e(u, t, this)) return t;
      }
      return -1;
    },
  ri = ae("findLastIndex", function () {
    if (Array.isArray(this)) return ui;
  }),
  ni = ri;
function E(e) {
  let t = new Set(e);
  return (u) => t.has(u?.type);
}
var Gi = E([
    "TSAsExpression",
    "TSSatisfiesExpression",
    "AsExpression",
    "AsConstExpression",
    "SatisfiesExpression",
  ]),
  Hi = E(["SatisfiesExpression", "TSSatisfiesExpression"]),
  Yi = E(["TSUnionType", "UnionTypeAnnotation"]),
  Xi = E(["TSIntersectionType", "IntersectionTypeAnnotation"]),
  Zi = E(["TupleTypeAnnotation", "TSTupleType"]),
  Qi = E(["TSConditionalType", "ConditionalTypeAnnotation"]),
  eo = E(["TSTemplateLiteralType", "TemplateLiteralTypeAnnotation"]),
  to = E(["TSImportType", "ImportType"]),
  uo = E(["TSExternalModuleReference", "ExternalModuleReference"]),
  ro = E(["TSTypeAliasDeclaration", "TypeAlias"]),
  no = E(["ReturnStatement", "ThrowStatement"]),
  Do = E(["ReturnStatement", "ThrowStatement", "YieldExpression", "UnaryExpression"]),
  io = E([
    "ExportDefaultDeclaration",
    "ExportNamedDeclaration",
    "ExportAllDeclaration",
    "DeclareExportDeclaration",
    "DeclareExportAllDeclaration",
  ]),
  Di = E(["TSExportAssignment", "ExportAssignment"]),
  oo = E(["AbstractMethodDefinition", "TSAbstractMethodDefinition"]),
  ao = E(["AbstractPropertyDefinition", "TSAbstractPropertyDefinition"]),
  ii = [
    "ClassProperty",
    "PropertyDefinition",
    "ClassPrivateProperty",
    "ClassAccessorProperty",
    "AccessorProperty",
    "AbstractPropertyDefinition",
    "TSAbstractPropertyDefinition",
    "TSAbstractAccessorProperty",
  ],
  so = E(ii),
  lo = E(["TSParameterProperty", "ParameterProperty"]),
  co = E(["TSNonNullExpression", "NonNullExpression"]),
  Fo = E(["ArrayExpression"]),
  fo = E(["ObjectExpression"]),
  po = E([
    "Literal",
    "BooleanLiteral",
    "BigIntLiteral",
    "DirectiveLiteral",
    "NullLiteral",
    "NumericLiteral",
    "RegExpLiteral",
    "StringLiteral",
  ]),
  ho = E(["ObjectTypeAnnotation", "TSTypeLiteral", "TSMappedType"]),
  Co = E(["FunctionExpression", "ArrowFunctionExpression"]),
  Eo = E(["JSXElement", "JSXFragment"]),
  mo = E(["BinaryExpression", "LogicalExpression", "NGPipeExpression"]),
  go = E(["CallExpression", "OptionalCallExpression"]),
  yo = E(["MemberExpression", "OptionalMemberExpression"]),
  Bo = E(["CallExpression", "OptionalCallExpression", "NewExpression"]),
  vo = E(["CallExpression", "OptionalCallExpression", "NewExpression", "ImportExpression"]),
  Ao = E(["ChainExpression", "TSNonNullExpression", "NonNullExpression"]),
  bo = E(["TSArrayType", "ArrayTypeAnnotation"]),
  wo = E(["TSTypeParameterInstantiation", "TypeParameterInstantiation"]),
  So = E(["TSTypeAnnotation", "TypeAnnotation"]),
  ko = E(["TSModuleDeclaration", "DeclareModule", "DeclareNamespace"]),
  xo = E(["TSConstructorType", "ConstructorTypeAnnotation"]),
  No = E(["ClassDeclaration", "ClassExpression"]),
  To = E(["ImportNamespaceSpecifier", "ExportNamespaceSpecifier"]),
  Oo = E(["TSEnumDeclaration", "EnumDeclaration", "DeclareEnum"]),
  _o = E(["TSEnumBody", "EnumBody"]);
function oi(e, t) {
  return ((t = new Set(t)), e.find((u) => wu.has(u.type) && t.has(u)));
}
function bu(e) {
  let t = ni(0, e, (u) => u.type !== "Program" && u.type !== "File");
  return t === -1 ? e : e.slice(0, t + 1);
}
function ai(e, t, u) {
  let { locStart: r, locEnd: n } = u,
    [D, ...i] = e,
    [a, ...o] = t;
  if (D === a) return [D, a];
  let s = r(D);
  for (let F of bu(o))
    if (r(F) >= s) a = F;
    else break;
  let l = n(a);
  for (let F of bu(i)) {
    if (n(F) <= l) Ze(u, F) && (D = F);
    else break;
    if (D === a) break;
  }
  return [D, a];
}
function Xe(e, t, u, r, n = [], D, i) {
  let { locStart: a, locEnd: o } = i,
    s = a(e),
    l = o(e);
  if (t > l || t < s || (D === "rangeEnd" && t === s) || (D === "rangeStart" && t === l))
    return;
  let F = [e, ...n],
    c = $t(e, F, {
      cache: Mt,
      locStart: a,
      locEnd: o,
      getVisitorKeys: u.getVisitorKeys,
      filter: u.printer.canAttachComment,
      getChildren: u.printer.getCommentChildNodes,
    });
  for (let p of c) {
    let f = Xe(p, t, u, r, F, D, i);
    if (f) return f;
  }
  if (r(e, n[0])) return F;
}
function si(e, t) {
  return (
    (t?.type === "ForStatement" && t.init === e) ||
    ((t?.type === "ForInStatement" || t?.type === "ForOfStatement") && t.left === e)
  );
}
function li(e, t) {
  let { type: u } = e;
  return (
    t?.type !== "DeclareExportDeclaration" &&
    u !== "TypeParameterDeclaration" &&
    u !== "TSTypeParameterDeclaration" &&
    !(u === "VariableDeclaration" && si(e, t)) &&
    (u === "Directive" ||
      u === "TypeAlias" ||
      Di(e) ||
      u.startsWith("Declare") ||
      u.startsWith("TSDeclare") ||
      u.endsWith("Statement") ||
      u.endsWith("Declaration"))
  );
}
var wu = new Set([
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
  ci = new Set([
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
function Ze(e, t, u) {
  if (!t) return !1;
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
      return li(t, u);
    case "json":
    case "json5":
    case "jsonc":
    case "json-stringify":
      return wu.has(t.type);
    case "graphql":
      return ci.has(t.kind);
    case "vue":
      return t.tag !== "root";
  }
  return !1;
}
function Fi(e, t, u) {
  let { rangeStart: r, rangeEnd: n } = t;
  U(n > r);
  let D = e.slice(r, n).search(/\S/),
    i = D === -1;
  if (!i) for (r += D; n > r && !/\S/.test(e[n - 1]); --n);
  let a = t.printer.features?.experimental_locForRangeFormat ?? t,
    o = Xe(u, r, t, (f, h) => Ze(t, f, h), [], "rangeStart", a);
  if (!o) return;
  let s = i ? o : Xe(u, n, t, (f) => Ze(t, f), [], "rangeEnd", a);
  if (!s) return;
  let l, F;
  if (u.type === "JsonRoot") {
    let f = oi(o, s);
    ((l = f), (F = f));
  } else [l, F] = ai(o, s, t);
  let { locStart: c, locEnd: p } = a;
  return [Math.min(c(l), c(F)), Math.max(p(l), p(F))];
}
var Su = Symbol("cursor");
async function ku(e, t, u = 0) {
  if (!e || e.trim().length === 0)
    return {
      formatted: "",
      cursorOffset: -1,
      comments: [],
    };
  let { ast: r, text: n } = await fe(e, t);
  t.cursorOffset >= 0 &&
    (t = {
      ...t,
      ...Au(r, t),
    });
  let D = await we(r, t, u);
  u > 0 && (D = yt([z, D], u, t.tabWidth));
  let i = Be(D, t);
  if (u > 0) {
    let o = i.formatted.trim();
    (i.cursorNodeStart !== void 0 &&
      ((i.cursorNodeStart -= i.formatted.indexOf(o)),
      i.cursorNodeStart < 0 &&
        ((i.cursorNodeStart = 0), (i.cursorNodeText = i.cursorNodeText.trimStart())),
      i.cursorNodeStart + i.cursorNodeText.length > o.length &&
        (i.cursorNodeText = i.cursorNodeText.trimEnd())),
      (i.formatted = o + Te(t.endOfLine)));
  }
  let a = t[he];
  if (t.cursorOffset >= 0) {
    let o, s, l, F;
    if ((t.cursorNode || t.nodeBeforeCursor || t.nodeAfterCursor) && i.cursorNodeText) {
      if (((l = i.cursorNodeStart), (F = i.cursorNodeText), t.cursorNode))
        ((o = t.locStart(t.cursorNode)), (s = n.slice(o, t.locEnd(t.cursorNode))));
      else {
        if (!t.nodeBeforeCursor && !t.nodeAfterCursor)
          throw new Error(
            "Cursor location must contain at least one of cursorNode, nodeBeforeCursor, nodeAfterCursor",
          );
        o = t.nodeBeforeCursor ? t.locEnd(t.nodeBeforeCursor) : 0;
        let C = t.nodeAfterCursor ? t.locStart(t.nodeAfterCursor) : n.length;
        s = n.slice(o, C);
      }
    } else ((o = 0), (s = n), (l = 0), (F = i.formatted));
    let c = t.cursorOffset - o;
    if (s === F)
      return {
        formatted: i.formatted,
        cursorOffset: l + c,
        comments: a,
      };
    let p = s.split("");
    p.splice(c, 0, Su);
    let f = F.split(""),
      h = Gu(p, f),
      d = l;
    for (let C of h)
      if (C.removed) {
        if (C.value.includes(Su)) break;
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
async function fi(e, t) {
  let { ast: u, text: r } = await fe(e, t),
    [n, D] = Fi(r, t, u) ?? [0, 0],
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
    s = Me(o, t.tabWidth),
    l = await ku(
      i,
      {
        ...t,
        rangeStart: 0,
        rangeEnd: Number.POSITIVE_INFINITY,
        cursorOffset: t.cursorOffset > n && t.cursorOffset <= D ? t.cursorOffset - n : -1,
        endOfLine: "lf",
      },
      s,
    ),
    F = l.formatted.trimEnd(),
    { cursorOffset: c } = t;
  c > D ? (c += F.length - i.length) : l.cursorOffset >= 0 && (c = l.cursorOffset + n);
  let p = r.slice(0, n) + F + r.slice(D);
  if (t.endOfLine !== "lf") {
    let f = Te(t.endOfLine);
    (c >= 0 &&
      f ===
        `\r
` &&
      (c += ft(
        p.slice(0, c),
        `
`,
      )),
      (p = pe(
        0,
        p,
        `
`,
        f,
      )));
  }
  return {
    formatted: p,
    cursorOffset: c,
    comments: l.comments,
  };
}
function Qe(e, t, u) {
  return typeof t != "number" || Number.isNaN(t) || t < 0 || t > e.length ? u : t;
}
function xu(e, t) {
  let { cursorOffset: u, rangeStart: r, rangeEnd: n } = t;
  return (
    (u = Qe(e, u, -1)),
    (r = Qe(e, r, 0)),
    (n = Qe(e, n, e.length)),
    {
      ...t,
      cursorOffset: u,
      rangeStart: r,
      rangeEnd: n,
    }
  );
}
function Nu(e, t) {
  let { cursorOffset: u, rangeStart: r, rangeEnd: n, endOfLine: D } = xu(e, t),
    i = rn(e);
  if (
    (i && ((e = e.slice(1)), u--, r--, n--), D === "auto" && (D = Qu(e)), e.includes("\r"))
  ) {
    let a = (o) =>
      ft(
        e.slice(0, Math.max(o, 0)),
        `\r
`,
      );
    ((u -= a(u)), (r -= a(r)), (n -= a(n)), (e = ur(e)));
  }
  return {
    hasBom: i,
    text: e,
    options: xu(e, {
      ...t,
      cursorOffset: u,
      rangeStart: r,
      rangeEnd: n,
      endOfLine: D,
    }),
  };
}
async function Tu(e, t) {
  let u = await Ye(t);
  return !u.hasPragma || u.hasPragma(e);
}
async function pi(e, t) {
  return (await Ye(t)).hasIgnorePragma?.(e);
}
async function Ou(e, t) {
  let { hasBom: u, text: r, options: n } = Nu(e, await oe(t));
  if (
    (n.rangeStart >= n.rangeEnd && r !== "") ||
    (n.requirePragma && !(await Tu(r, n))) ||
    (n.checkIgnorePragma && (await pi(r, n)))
  )
    return {
      formatted: e,
      cursorOffset: t.cursorOffset,
      comments: [],
    };
  let D;
  return (
    n.rangeStart > 0 || n.rangeEnd < r.length
      ? (D = await fi(r, n))
      : (!n.requirePragma &&
          n.insertPragma &&
          n.printer.insertPragma &&
          !(await Tu(r, n)) &&
          (r = n.printer.insertPragma(r)),
        (D = await ku(r, n))),
    u && ((D.formatted = nn(D.formatted)), D.cursorOffset >= 0 && D.cursorOffset++),
    D
  );
}
async function di(e, t, u) {
  let { text: r, options: n } = Nu(e, await oe(t)),
    D = await fe(r, n);
  return (
    u &&
      (u.preprocessForPrint && (D.ast = await vu(D.ast, n)),
      u.massage && (D.ast = ti(D.ast, n))),
    D
  );
}
async function hi(e, t) {
  t = await oe(t);
  let u = await we(e, t);
  return Be(u, t);
}
async function Ci(e, t) {
  let u = _r(e),
    { formatted: r } = await Ou(u, {
      ...t,
      parser: "__js_expression",
    });
  return r;
}
async function Ei(e, t) {
  t = await oe(t);
  let { ast: u } = await fe(e, t);
  return (
    t.cursorOffset >= 0 &&
      (t = {
        ...t,
        ...Au(u, t),
      }),
    we(u, t)
  );
}
async function mi(e, t) {
  return Be(e, await oe(t));
}
var et = {};
xe(et, {
  builders: () => gi,
  printer: () => yi,
  utils: () => Bi,
});
var gi = {
    join: vt,
    line: At,
    softline: Nr,
    hardline: z,
    literalline: wt,
    group: Bt,
    conditionalGroup: wr,
    fill: br,
    lineSuffix: Le,
    lineSuffixBoundary: Tr,
    cursor: Z,
    breakParent: ge,
    ifBreak: Sr,
    trim: Or,
    indent: me,
    indentIfBreak: kr,
    align: ne,
    addAlignmentToDoc: yt,
    markAsRoot: gt,
    dedentToRoot: vr,
    dedent: Ar,
    hardlineWithoutBreakParent: Ie,
    literallineWithoutBreakParent: bt,
    label: xr,
    concat: (e) => e,
  },
  yi = {
    printDocToString: Be,
  },
  Bi = {
    willBreak: Fr,
    traverseDoc: _e,
    findInDoc: Pe,
    mapDoc: Ce,
    removeLines: dr,
    stripTrailingHardline: Et,
    replaceEndOfLine: Er,
    canBreak: gr,
  },
  _u = "3.10.3",
  tt = {};
xe(tt, {
  addDanglingComment: () => ee,
  addLeadingComment: () => ce,
  addTrailingComment: () => Fe,
  getAlignmentSize: () => Me,
  getIndentSize: () => ki,
  getMaxContinuousCount: () => Ti,
  getNextNonSpaceNonCommentCharacter: () => _i,
  getNextNonSpaceNonCommentCharacterIndex: () => Wi,
  getPreferredQuote: () => Li,
  getStringWidth: () => je,
  hasNewline: () => G,
  hasNewlineInRange: () => $i,
  hasSpaces: () => Ri,
  isNextLineEmpty: () => Ji,
  isNextLineEmptyAfterIndex: () => Dt,
  isPreviousLineEmpty: () => Ki,
  makeString: () => qi,
  skip: () => le,
  skipEverythingButNewLine: () => It,
  skipInlineComment: () => ut,
  skipNewline: () => Q,
  skipSpaces: () => J,
  skipToLineEnd: () => Pt,
  skipTrailingComment: () => rt,
  skipWhitespace: () => cn,
});
function vi(e, t) {
  if (t === !1) return !1;
  if (e.charAt(t) === "/" && e.charAt(t + 1) === "*") {
    for (let u = t + 2; u < e.length; ++u)
      if (e.charAt(u) === "*" && e.charAt(u + 1) === "/") return u + 2;
  }
  return t;
}
var ut = vi;
function Ai(e, t) {
  return t === !1 ? !1 : e.charAt(t) === "/" && e.charAt(t + 1) === "/" ? It(e, t) : t;
}
var rt = Ai;
function bi(e, t) {
  let u = null,
    r = t;
  for (; r !== u;) ((u = r), (r = J(e, r)), (r = ut(e, r)), (r = rt(e, r)), (r = Q(e, r)));
  return r;
}
var nt = bi;
function wi(e, t) {
  let u = null,
    r = t;
  for (; r !== u;) ((u = r), (r = Pt(e, r)), (r = ut(e, r)), (r = J(e, r)));
  return ((r = rt(e, r)), (r = Q(e, r)), r !== !1 && G(e, r));
}
var Dt = wi;
function Si(e, t) {
  let u = e.lastIndexOf(`
`);
  return u === -1 ? 0 : Me(e.slice(u + 1).match(/^[\t ]*/)[0], t);
}
var ki = Si;
function xi(e) {
  if (typeof e != "string") throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
function Ni(e, t) {
  let u = e.matchAll(new RegExp(`(?:${xi(t)})+`, "g"));
  return (
    u.reduce || (u = [...u]),
    u.reduce((r, [n]) => Math.max(r, n.length), 0) / t.length
  );
}
var Ti = Ni;
function Oi(e, t) {
  let u = nt(e, t);
  return u === !1 ? "" : e.charAt(u);
}
var _i = Oi,
  Pu = Object.freeze({
    character: "'",
    codePoint: 39,
  }),
  Iu = Object.freeze({
    character: '"',
    codePoint: 34,
  }),
  Pi = Object.freeze({
    preferred: Pu,
    alternate: Iu,
  }),
  Ii = Object.freeze({
    preferred: Iu,
    alternate: Pu,
  });
function Li(e, t) {
  let { preferred: u, alternate: r } = t === !0 || t === "'" ? Pi : Ii,
    { length: n } = e,
    D = 0,
    i = 0;
  for (let a = 0; a < n; a++) {
    let o = e.charCodeAt(a);
    o === u.codePoint ? D++ : o === r.codePoint && i++;
  }
  return (D > i ? r : u).character;
}
function ji(e, t, u) {
  for (let r = t; r < u; ++r)
    if (
      e.charAt(r) ===
      `
`
    )
      return !0;
  return !1;
}
var $i = ji;
function Mi(e, t, u = {}) {
  return J(e, u.backwards ? t - 1 : t, u) !== t;
}
var Ri = Mi;
function Vi(e, t, u) {
  return nt(e, u(t));
}
function Wi(e, t) {
  return arguments.length === 2 || typeof t == "number" ? nt(e, t) : Vi(...arguments);
}
function zi(e, t, u) {
  return Ke(e, u(t));
}
function Ki(e, t) {
  return arguments.length === 2 || typeof t == "number" ? Ke(e, t) : zi(...arguments);
}
function Ui(e, t, u) {
  return Dt(e, u(t));
}
function qi(e, t, u) {
  let r = t === '"' ? "'" : '"',
    n = pe(0, e, /\\(.)|(["'])/gs, (D, i, a) =>
      i === r
        ? i
        : a === t
          ? "\\" + a
          : a || (u && /^[^\n\r"'0-7\\bfnrt-vx\u2028\u2029]$/.test(i) ? i : "\\" + i),
    );
  return t + n + t;
}
function Ji(e, t) {
  return arguments.length === 2 || typeof t == "number" ? Dt(e, t) : Ui(...arguments);
}
function te(e, t = 1) {
  return async (...u) => {
    let r = u[t] ?? {},
      n = r.plugins ?? [];
    return (
      (u[t] = {
        ...r,
        plugins: Array.isArray(n) ? n : Object.values(n),
      }),
      await e(...u)
    );
  };
}
var it = te(Ou);
async function ot(e, t) {
  let { formatted: u } = await it(e, {
    ...t,
    cursorOffset: -1,
  });
  return u;
}
async function Lu(e, t) {
  return (await ot(e, t)) === e;
}
var ju = te(Jt, 0),
  $u = {
    parse: te(di),
    formatAST: te(hi),
    formatDoc: te(Ci),
    printToDoc: te(Ei),
    printDocToString: te(mi),
  };
export {
  $u as __debug,
  Lu as check,
  st as default,
  et as doc,
  ot as format,
  it as formatWithCursor,
  ju as getSupportInfo,
  tt as util,
  _u as version,
};
