var O = 44,
  B = 59,
  G = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",
  U = new Uint8Array(64),
  j = new Uint8Array(128);
for (let n = 0; n < G.length; n++) {
  const o = G.charCodeAt(n);
  ((U[n] = o), (j[o] = n));
}
function d(n) {
  let o = 0,
    e = 0,
    t = 0;
  do {
    const s = n.next();
    ((t = j[s]), (o |= (t & 31) << e), (e += 5));
  } while (t & 32);
  return o;
}
function g(n) {
  return n & 1 ? -2147483648 | -(n >>> 1) : n >>> 1;
}
function r(n, o) {
  do {
    let e = o & 31;
    ((o >>>= 5), o > 0 && (e |= 32), n.write(U[e]));
  } while (o > 0);
}
function u(n) {
  return n < 0 ? (-n << 1) | 1 : n << 1;
}
function x(n, o) {
  return n.pos >= o ? !1 : n.peek() !== O;
}
var N = 1024 * 16,
  q =
    typeof TextDecoder < "u"
      ? new TextDecoder()
      : typeof Buffer < "u"
        ? {
            decode(n) {
              return Buffer.from(n.buffer, n.byteOffset, n.byteLength).toString();
            },
          }
        : {
            decode(n) {
              let o = "";
              for (let e = 0; e < n.length; e++) o += String.fromCharCode(n[e]);
              return o;
            },
          },
  R = class {
    constructor() {
      ((this.pos = 0), (this.out = ""), (this.buffer = new Uint8Array(N)));
    }
    write(n) {
      const { buffer: o } = this;
      ((o[this.pos++] = n), this.pos === N && ((this.out += q.decode(o)), (this.pos = 0)));
    }
    flush() {
      const { buffer: n, out: o, pos: e } = this;
      return e > 0 ? o + q.decode(n.subarray(0, e)) : o;
    }
  },
  M = class {
    constructor(n) {
      ((this.pos = 0), (this.buffer = n));
    }
    next() {
      return this.buffer.charCodeAt(this.pos++);
    }
    peek() {
      return this.buffer.charCodeAt(this.pos);
    }
    indexOf(n) {
      const { buffer: o, pos: e } = this,
        t = o.indexOf(n, e);
      return t === -1 ? o.length : t;
    }
  },
  E = [];
function z(n) {
  const { length: o } = n,
    e = new M(n),
    t = [],
    s = [];
  let c = 0;
  for (; e.pos < o; e.pos++) {
    c += g(d(e));
    const f = g(d(e));
    if (!x(e, o)) {
      const m = s.pop();
      ((m[2] = c), (m[3] = f));
      continue;
    }
    const h = g(d(e)),
      i = g(d(e)) & 1 ? [c, f, 0, 0, h, g(d(e))] : [c, f, 0, 0, h];
    let b = E;
    if (x(e, o)) {
      b = [];
      do {
        const m = g(d(e));
        b.push(m);
      } while (x(e, o));
    }
    ((i.vars = b), t.push(i), s.push(i));
  }
  return t;
}
function F(n) {
  const o = new R();
  for (let e = 0; e < n.length;) e = P(n, e, o, [0]);
  return o.flush();
}
function P(n, o, e, t) {
  const s = n[o],
    { 0: c, 1: f, 2: h, 3: C, 4: p, vars: i } = s;
  (o > 0 && e.write(O), r(e, u(c - t[0])), (t[0] = c), r(e, u(f)), r(e, u(p)));
  const b = s.length === 6 ? 1 : 0;
  (r(e, u(b)), s.length === 6 && r(e, u(s[5])));
  for (const m of i) r(e, u(m));
  for (o++; o < n.length;) {
    const m = n[o],
      { 0: l, 1: a } = m;
    if (l > h || (l === h && a >= C)) break;
    o = P(n, o, e, t);
  }
  return (e.write(O), r(e, u(h - t[0])), (t[0] = h), r(e, u(C)), o);
}
function H(n) {
  const { length: o } = n,
    e = new M(n),
    t = [],
    s = [];
  let c = 0,
    f = 0,
    h = 0,
    C = 0,
    p = 0,
    i = 0,
    b = 0,
    m = 0;
  do {
    const l = e.indexOf(";");
    let a = 0;
    for (; e.pos < l; e.pos++) {
      if (((a += g(d(e))), !x(e, l))) {
        const v = s.pop();
        ((v[2] = c), (v[3] = a));
        continue;
      }
      const S = g(d(e)),
        A = S & 1,
        k = S & 2,
        I = S & 4;
      let D = null,
        T = E,
        L;
      if (A) {
        const v = f + g(d(e));
        ((h = g(d(e)) + (f === v ? h : 0)), (f = v), (L = [c, a, 0, 0, v, h]));
      } else L = [c, a, 0, 0];
      if (((L.isScope = !!I), k)) {
        const v = C,
          w = p;
        C += g(d(e));
        const y = v === C;
        ((p = (y ? p : 0) + g(d(e))),
          (i = (y && w === p ? i : 0) + g(d(e))),
          (D = [C, p, i]));
      }
      if (((L.callsite = D), x(e, l))) {
        T = [];
        do {
          ((b = c), (m = a));
          const v = g(d(e));
          let w;
          if (v < -1) {
            w = [[g(d(e))]];
            for (let y = -1; y > v; y--) {
              const Y = b;
              ((b += g(d(e))), (m = (b === Y ? m : 0) + g(d(e))));
              const _ = g(d(e));
              w.push([_, b, m]);
            }
          } else w = [[v]];
          T.push(w);
        } while (x(e, l));
      }
      ((L.bindings = T), t.push(L), s.push(L));
    }
    (c++, (e.pos = l + 1));
  } while (e.pos < o);
  return t;
}
function J(n) {
  if (n.length === 0) return "";
  const o = new R();
  for (let e = 0; e < n.length;) e = V(n, e, o, [0, 0, 0, 0, 0, 0, 0]);
  return o.flush();
}
function V(n, o, e, t) {
  const s = n[o],
    { 0: c, 1: f, 2: h, 3: C, isScope: p, callsite: i, bindings: b } = s;
  (t[0] < c ? (W(e, t[0], c), (t[0] = c), (t[1] = 0)) : o > 0 && e.write(O),
    r(e, u(s[1] - t[1])),
    (t[1] = s[1]));
  const m = (s.length === 6 ? 1 : 0) | (i ? 2 : 0) | (p ? 4 : 0);
  if ((r(e, u(m)), s.length === 6)) {
    const { 4: l, 5: a } = s;
    (l !== t[2] && (t[3] = 0), r(e, u(l - t[2])), (t[2] = l), r(e, u(a - t[3])), (t[3] = a));
  }
  if (i) {
    const { 0: l, 1: a, 2: S } = s.callsite;
    (l !== t[4] ? ((t[5] = 0), (t[6] = 0)) : a !== t[5] && (t[6] = 0),
      r(e, u(l - t[4])),
      (t[4] = l),
      r(e, u(a - t[5])),
      (t[5] = a),
      r(e, u(S - t[6])),
      (t[6] = S));
  }
  if (b)
    for (const l of b) {
      l.length > 1 && r(e, u(-l.length));
      const a = l[0][0];
      r(e, u(a));
      let S = c,
        A = f;
      for (let k = 1; k < l.length; k++) {
        const I = l[k];
        (r(e, u(I[1] - S)), (S = I[1]), r(e, u(I[2] - A)), (A = I[2]), r(e, u(I[0])));
      }
    }
  for (o++; o < n.length;) {
    const l = n[o],
      { 0: a, 1: S } = l;
    if (a > h || (a === h && S >= C)) break;
    o = V(n, o, e, t);
  }
  return (
    t[0] < h ? (W(e, t[0], h), (t[0] = h), (t[1] = 0)) : e.write(O),
    r(e, u(C - t[1])),
    (t[1] = C),
    o
  );
}
function W(n, o, e) {
  do n.write(B);
  while (++o < e);
}
function K(n) {
  const { length: o } = n,
    e = new M(n),
    t = [];
  do {
    const s = e.indexOf(";"),
      c = [];
    let f = 0;
    for (; e.pos < s;) ((f += d(e)), c.push(f));
    (t.push(c), (e.pos = s + 1));
  } while (e.pos <= o);
  return t;
}
function Q(n) {
  if (n.length === 0) return "";
  const o = new R();
  for (let e = 0; e < n.length; e++) {
    const t = n[e];
    e > 0 && o.write(B);
    let s = 0;
    for (let c = 0; c < t.length; c++) {
      const f = t[c];
      (r(o, f - s), (s = f));
    }
  }
  return o.flush();
}
function X(n) {
  const { length: o } = n,
    e = new M(n),
    t = [];
  let s = 0,
    c = 0,
    f = 0,
    h = 0,
    C = 0;
  do {
    const p = e.indexOf(";"),
      i = [];
    let b = !0,
      m = 0;
    for (s = 0; e.pos < p;) {
      let l;
      ((s += g(d(e))),
        s < m && (b = !1),
        (m = s),
        x(e, p)
          ? ((c += g(d(e))),
            (f += g(d(e))),
            (h += g(d(e))),
            x(e, p) ? ((C += g(d(e))), (l = [s, c, f, h, C])) : (l = [s, c, f, h]))
          : (l = [s]),
        i.push(l),
        e.pos++);
    }
    (b || Z(i), t.push(i), (e.pos = p + 1));
  } while (e.pos <= o);
  return t;
}
function Z(n) {
  n.sort($);
}
function $(n, o) {
  return n[0] - o[0];
}
function ee(n) {
  const o = new R();
  let e = 0,
    t = 0,
    s = 0,
    c = 0;
  for (let f = 0; f < n.length; f++) {
    const h = n[f];
    if ((f > 0 && o.write(B), h.length === 0)) continue;
    let C = 0;
    for (let p = 0; p < h.length; p++) {
      const i = h[p];
      (p > 0 && o.write(O),
        r(o, u(i[0] - C)),
        (C = i[0]),
        i.length !== 1 &&
          (r(o, u(i[1] - e)),
          r(o, u(i[2] - t)),
          r(o, u(i[3] - s)),
          (e = i[1]),
          (t = i[2]),
          (s = i[3]),
          i.length !== 4 && (r(o, u(i[4] - c)), (c = i[4]))));
    }
  }
  return o.flush();
}
export {
  X as decode,
  H as decodeGeneratedRanges,
  z as decodeOriginalScopes,
  K as decodeRangeMappings,
  ee as encode,
  J as encodeGeneratedRanges,
  F as encodeOriginalScopes,
  Q as encodeRangeMappings,
};
