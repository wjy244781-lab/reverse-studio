import { ExternalTokenizer as r, ContextTracker as z } from "@lezer/lr";
import {
  Dialect_indented as i,
  callee as A,
  identifier as N,
  VariableName as I,
  queryIdentifier as C,
  descendantOp as R,
  Unit as E,
  blankLineStart as L,
  newline as U,
  whitespace as h,
  eof as S,
  indent as D,
  dedent as w,
  LineComment as g,
  Comment as q,
  IndentedMixin as V,
  IndentedInclude as _,
  InterpolationStart as j,
  InterpolationEnd as B,
  InterpolationContinue as F,
} from "./parser.terms.js";
const d = [
    9, 10, 11, 12, 13, 32, 133, 160, 5760, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8199,
    8200, 8201, 8202, 8232, 8233, 8239, 8287, 12288,
  ],
  G = 58,
  H = 40,
  v = 95,
  J = 91,
  f = 45,
  K = 46,
  T = 35,
  P = 37,
  M = 123,
  Q = 125,
  x = 47,
  k = 42,
  o = 10,
  O = 61,
  W = 43,
  X = 38;
function s(e) {
  return (e >= 65 && e <= 90) || (e >= 97 && e <= 122) || e >= 161;
}
function b(e) {
  return e >= 48 && e <= 57;
}
function m(e) {
  let n;
  return e.next == x && ((n = e.peek(1)) == x || n == k);
}
export const spaces = new r(
    (e, n) => {
      if (n.dialectEnabled(i)) {
        let a;
        if (e.next < 0 && n.canShift(S)) e.acceptToken(S);
        else if (((a = e.peek(-1)) == o || a < 0) && n.canShift(L)) {
          let c = 0,
            l;
          for (; e.next != o && d.includes(e.next);) (e.advance(), c++);
          e.next == o || m(e) ? e.acceptToken(L, -c) : c && e.acceptToken(h);
        } else if (e.next == o) e.acceptToken(U, 1);
        else if (d.includes(e.next)) {
          for (e.advance(); e.next != o && d.includes(e.next);) e.advance();
          e.acceptToken(h);
        }
      } else {
        let a = 0;
        for (; d.includes(e.next);) (e.advance(), a++);
        a && e.acceptToken(h);
      }
    },
    {
      contextual: !0,
    },
  ),
  comments = new r((e, n) => {
    if (m(e)) {
      if ((e.advance(), n.dialectEnabled(i))) {
        let a = -1;
        for (let c = 1; ; c++) {
          let l = e.peek(-c - 1);
          if (l == o || l < 0) {
            a = c + 1;
            break;
          } else if (!d.includes(l)) break;
        }
        if (a > -1) {
          let c = e.next == k,
            l = 0;
          for (e.advance(); e.next >= 0;)
            if (e.next == o) {
              e.advance();
              let t = 0;
              for (; e.next != o && d.includes(e.next);) (t++, e.advance());
              if (t < a) {
                l = -t - 1;
                break;
              }
            } else if (c && e.next == k && e.peek(1) == x) {
              l = 2;
              break;
            } else e.advance();
          e.acceptToken(c ? q : g, l);
          return;
        }
      }
      if (e.next == x) {
        for (; e.next != o && e.next >= 0;) e.advance();
        e.acceptToken(g);
      } else {
        for (e.advance(); e.next >= 0;) {
          let { next: a } = e;
          if ((e.advance(), a == k && e.next == x)) {
            e.advance();
            break;
          }
        }
        e.acceptToken(q);
      }
    }
  }),
  indentedMixins = new r((e, n) => {
    (e.next == W || e.next == O) &&
      n.dialectEnabled(i) &&
      e.acceptToken(e.next == O ? V : _, 1);
  }),
  indentation = new r((e, n) => {
    if (!n.dialectEnabled(i)) return;
    let a = n.context.depth;
    if (e.next < 0 && a) {
      e.acceptToken(w);
      return;
    }
    let c = e.peek(-1),
      l;
    if (c == o) {
      let t = 0;
      for (; e.next != o && d.includes(e.next);) (e.advance(), t++);
      t != a && e.next != o && !m(e) && (t < a ? e.acceptToken(w, -t) : e.acceptToken(D));
    }
  }),
  identifiers = new r((e, n) => {
    for (let a = !1, c = 0, l = 0; ; l++) {
      let { next: t } = e;
      if (s(t) || t == f || t == v || (a && b(t)))
        (!a && (t != f || l > 0) && (a = !0), c === l && t == f && c++, e.advance());
      else if (t == T && e.peek(1) == M) {
        e.acceptToken(j, 2);
        break;
      } else {
        a && e.acceptToken(c == 2 && n.canShift(I) ? I : n.canShift(C) ? C : t == H ? A : N);
        break;
      }
    }
  }),
  interpolationEnd = new r((e) => {
    if (e.next == Q) {
      for (e.advance(); s(e.next) || e.next == f || e.next == v || b(e.next);) e.advance();
      e.next == T && e.peek(1) == M ? e.acceptToken(F, 2) : e.acceptToken(B);
    }
  }),
  descendant = new r((e) => {
    if (d.includes(e.peek(-1))) {
      let { next: n } = e;
      (s(n) ||
        n == v ||
        n == T ||
        n == K ||
        n == J ||
        (n == G && s(e.peek(1))) ||
        n == f ||
        n == X ||
        n == k) &&
        e.acceptToken(R);
    }
  }),
  unitToken = new r((e) => {
    if (!d.includes(e.peek(-1))) {
      let { next: n } = e;
      if ((n == P && (e.advance(), e.acceptToken(E)), s(n))) {
        do e.advance();
        while (s(e.next) || b(e.next));
        e.acceptToken(E);
      }
    }
  });
function y(e, n) {
  ((this.parent = e),
    (this.depth = n),
    (this.hash = (e ? (e.hash + e.hash) << 8 : 0) + n + (n << 4)));
}
const Y = new y(null, 0);
export const trackIndent = new z({
  start: Y,
  shift(e, n, a, c) {
    return n == D ? new y(e, a.pos - c.pos) : n == w ? e.parent : e;
  },
  hash(e) {
    return e.hash;
  },
});
