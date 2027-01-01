import { ExternalTokenizer as h, ContextTracker as U } from "@lezer/lr";
import {
  DirectiveEnd as Q,
  DocEnd as m,
  blockEnd as x,
  eof as N,
  sequenceStartMark as g,
  sequenceContinueMark as z,
  explicitMapStartMark as E,
  explicitMapContinueMark as H,
  mapStartMark as A,
  mapContinueMark as P,
  flowMapMark as R,
  Literal as j,
  QuotedLiteral as G,
  Anchor as J,
  Alias as K,
  Tag as O,
  BlockLiteralHeader as V,
  BlockLiteralContent as _,
  BracketL as W,
  BraceL as X,
  Colon as Y,
  FlowSequence as Z,
  FlowMapping as u,
  BoolLiteral as p,
  IntLiteral as ee,
  FloatLiteral as re,
  NullLiteral as ae,
  Dialect_coreSchema as se,
} from "./parser.terms.js";
const te = 0,
  b = 1,
  w = 2,
  k = 3,
  S = 4;
class l {
  constructor(r, a, s) {
    ((this.parent = r),
      (this.depth = a),
      (this.type = s),
      (this.hash = (r ? (r.hash + r.hash) << 8 : 0) + a + (a << 4) + s));
  }
}
l.top = new l(null, -1, te);
function v(e, r) {
  for (let a = 0, s = r - e.pos - 1; ; s--, a++) {
    let f = e.peek(s);
    if (o(f) || f == -1) return a;
  }
}
function y(e) {
  return e == 32 || e == 9;
}
function o(e) {
  return e == 10 || e == 13;
}
function q(e) {
  return y(e) || o(e);
}
function c(e) {
  return e < 0 || q(e);
}
export const indentation = new U({
  start: l.top,
  reduce(e, r) {
    return e.type == k && (r == Z || r == u) ? e.parent : e;
  },
  shift(e, r, a, s) {
    if (r == g) return new l(e, v(s, s.pos), b);
    if (r == A || r == E) return new l(e, v(s, s.pos), w);
    if (r == x) return e.parent;
    if (r == W || r == X) return new l(e, 0, k);
    if (r == _ && e.type == S) return e.parent;
    if (r == V) {
      let f = /[1-9]/.exec(s.read(s.pos, a.pos));
      if (f) return new l(e, e.depth + +f[0], S);
    }
    return e;
  },
  hash(e) {
    return e.hash;
  },
});
function d(e, r, a = 0) {
  return e.peek(a) == r && e.peek(a + 1) == r && e.peek(a + 2) == r && c(e.peek(a + 3));
}
export const newlines = new h(
    (e, r) => {
      if (e.next == -1 && r.canShift(N)) return e.acceptToken(N);
      let a = e.peek(-1);
      if ((o(a) || a < 0) && r.context.type != k) {
        if (d(e, 45))
          if (r.canShift(x)) e.acceptToken(x);
          else return e.acceptToken(Q, 3);
        if (d(e, 46))
          if (r.canShift(x)) e.acceptToken(x);
          else return e.acceptToken(m, 3);
        let s = 0;
        for (; e.next == 32;) (s++, e.advance());
        (s < r.context.depth ||
          (s == r.context.depth && r.context.type == b && (e.next != 45 || !c(e.peek(1))))) &&
          e.next != -1 &&
          !o(e.next) &&
          e.next != 35 &&
          e.acceptToken(x, -s);
      }
    },
    {
      contextual: !0,
    },
  ),
  blockMark = new h(
    (e, r) => {
      if (r.context.type == k) {
        e.next == 63 && (e.advance(), c(e.next) && e.acceptToken(R));
        return;
      }
      if (e.next == 45)
        (e.advance(),
          c(e.next) &&
            e.acceptToken(r.context.type == b && r.context.depth == v(e, e.pos - 1) ? z : g));
      else if (e.next == 63)
        (e.advance(),
          c(e.next) &&
            e.acceptToken(r.context.type == w && r.context.depth == v(e, e.pos - 1) ? H : E));
      else {
        let a = e.pos;
        for (;;)
          if (y(e.next)) {
            if (e.pos == a) return;
            e.advance();
          } else if (e.next == 33) $(e);
          else if (e.next == 38) L(e);
          else if (e.next == 42) {
            L(e);
            break;
          } else if (e.next == 39 || e.next == 34) {
            if (M(e, !0)) break;
            return;
          } else if (e.next == 91 || e.next == 123) {
            if (!oe(e)) return;
            break;
          } else {
            D(e, !0, !1, 0);
            break;
          }
        for (; y(e.next);) e.advance();
        if (e.next == 58) {
          if (e.pos == a && r.canShift(Y)) return;
          let s = e.peek(1);
          c(s) &&
            e.acceptTokenTo(r.context.type == w && r.context.depth == v(e, a) ? P : A, a);
        }
      }
    },
    {
      contextual: !0,
    },
  );
function fe(e) {
  return (
    e > 32 &&
    e < 127 &&
    e != 34 &&
    e != 37 &&
    e != 44 &&
    e != 60 &&
    e != 62 &&
    e != 92 &&
    e != 94 &&
    e != 96 &&
    e != 123 &&
    e != 124 &&
    e != 125
  );
}
function F(e) {
  return (e >= 48 && e <= 57) || (e >= 97 && e <= 102) || (e >= 65 && e <= 70);
}
function I(e, r) {
  return e.next == 37
    ? (e.advance(), F(e.next) && e.advance(), F(e.next) && e.advance(), !0)
    : fe(e.next) || (r && e.next == 44)
      ? (e.advance(), !0)
      : !1;
}
function $(e) {
  if ((e.advance(), e.next == 60)) {
    for (e.advance(); ;)
      if (!I(e, !0)) {
        e.next == 62 && e.advance();
        break;
      }
  } else for (; I(e, !1););
}
function L(e) {
  for (e.advance(); !c(e.next) && i(e.next) != "f";) e.advance();
}
function M(e, r) {
  let a = e.next,
    s = !1,
    f = e.pos;
  for (e.advance(); ;) {
    let t = e.next;
    if (t < 0) break;
    if ((e.advance(), t == a)) {
      if (t == 39) {
        if (e.next == 39) e.advance();
        else break;
      } else break;
    } else if (t == 92 && a == 34) e.next >= 0 && e.advance();
    else if (o(t)) {
      if (r) return !1;
      s = !0;
    } else if (r && e.pos >= f + 1024) return !1;
  }
  return !s;
}
function oe(e) {
  for (let r = [], a = e.pos + 1024; ;)
    if (e.next == 91 || e.next == 123) (r.push(e.next), e.advance());
    else if (e.next == 39 || e.next == 34) {
      if (!M(e, !0)) return !1;
    } else if (e.next == 93 || e.next == 125) {
      if (r[r.length - 1] != e.next - 2) return !1;
      if ((r.pop(), e.advance(), !r.length)) return !0;
    } else {
      if (e.next < 0 || e.pos > a || o(e.next)) return !1;
      e.advance();
    }
}
const ne =
  "iiisiiissisfissssssssssssisssiiissssssssssssssssssssssssssfsfssissssssssssssssssssssssssssfif";
function i(e) {
  return e < 33 ? "u" : e > 125 ? "s" : ne[e - 33];
}
function C(e, r) {
  let a = i(e);
  return a != "u" && !(r && a == "f");
}
function D(e, r, a, s) {
  if (i(e.next) == "s" || ((e.next == 63 || e.next == 58 || e.next == 45) && C(e.peek(1), a)))
    e.advance();
  else return !1;
  let f = e.pos;
  for (;;) {
    let t = e.next,
      n = 0,
      T = s + 1;
    for (; q(t);) {
      if (o(t)) {
        if (r) return !1;
        T = 0;
      } else T++;
      t = e.peek(++n);
    }
    if (
      !(
        t >= 0 && (t == 58 ? C(e.peek(n + 1), a) : t == 35 ? e.peek(n - 1) != 32 : C(t, a))
      ) ||
      (!a && T <= s) ||
      (T == 0 && !a && (d(e, 45, n) || d(e, 46, n)))
    )
      break;
    if (r && i(t) == "f") return !1;
    for (let B = n; B >= 0; B--) e.advance();
    if (r && e.pos > f + 1024) return !1;
  }
  return !0;
}
export const literals = new h((e, r) => {
    if (e.next == 33) ($(e), e.acceptToken(O));
    else if (e.next == 38 || e.next == 42) {
      let a = e.next == 38 ? J : K;
      (L(e), e.acceptToken(a));
    } else
      e.next == 39 || e.next == 34
        ? (M(e, !1), e.acceptToken(G))
        : D(e, !1, r.context.type == k, r.context.depth) && e.acceptToken(j);
  }),
  blockLiteral = new h((e, r) => {
    let a = r.context.type == S ? r.context.depth : -1,
      s = e.pos;
    e: for (;;) {
      let f = 0,
        t = e.next;
      for (; t == 32;) t = e.peek(++f);
      if (
        (!f && (d(e, 45, f) || d(e, 46, f))) ||
        (!o(t) && (a < 0 && (a = Math.max(r.context.depth + 1, f)), f < a))
      )
        break;
      for (;;) {
        if (e.next < 0) break e;
        let n = o(e.next);
        if ((e.advance(), n)) continue e;
        s = e.pos;
      }
    }
    e.acceptTokenTo(_, s);
  });
export function resolveTag(e, r) {
  return r.dialectEnabled(se)
    ? /^(?:null|Null|NULL|~)$/.test(e)
      ? ae
      : /^(?:true|True|TRUE|false|False|FALSE)$/.test(e)
        ? p
        : /^([-+]?\d+|0o[0-7]+|0x[\da-fA-F]+)$/.test(e)
          ? ee
          : /^([-+]?(\.\d+|\d+(\.\d*)?)([eE][-+]?\d+)?|\.inf|\.Inf|\.INF|\.nan|\.NaN|\.NAN)$/.test(
                e,
              )
            ? re
            : -1
    : -1;
}
