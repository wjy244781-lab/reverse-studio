import { ExternalTokenizer as s } from "@lezer/lr";
import {
  identifier as h,
  callee as y,
  VariableName as d,
  queryIdentifier as q,
  queryVariableName as C,
  QueryCallee as N,
  descendantOp as g,
  Unit as x,
  hashNameColor as I,
} from "./parser.terms.js";
const k = [
    9, 10, 11, 12, 13, 32, 133, 160, 5760, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8199,
    8200, 8201, 8202, 8232, 8233, 8239, 8287, 12288,
  ],
  L = 58,
  V = 40,
  m = 95,
  p = 91,
  i = 45,
  u = 46,
  z = 35,
  A = 37,
  D = 38,
  E = 92,
  H = 10,
  O = 42;
function o(e) {
  return (e >= 65 && e <= 90) || (e >= 97 && e <= 122) || e >= 161;
}
function f(e) {
  return e >= 48 && e <= 57;
}
function v(e) {
  return f(e) || (e >= 97 && e <= 102) || (e >= 65 && e <= 70);
}
const w = (e, n, T) => (a, b) => {
  for (let t = !1, c = 0, l = 0; ; l++) {
    let { next: r } = a;
    if (o(r) || r == i || r == m || (t && f(r)))
      (!t && (r != i || l > 0) && (t = !0), c === l && r == i && c++, a.advance());
    else if (r == E && a.peek(1) != H) {
      if ((a.advance(), v(a.next))) {
        do a.advance();
        while (v(a.next));
        a.next == 32 && a.advance();
      } else a.next > -1 && a.advance();
      t = !0;
    } else {
      t && a.acceptToken(c >= 2 && b.canShift(d) ? n : r == V ? T : e);
      break;
    }
  }
};
export const identifiers = new s(w(h, d, y), {
    contextual: !0,
  }),
  queryIdentifiers = new s(w(q, C, N), {
    contextual: !0,
  }),
  descendant = new s((e) => {
    if (k.includes(e.peek(-1))) {
      let { next: n } = e;
      (o(n) ||
        n == m ||
        n == z ||
        n == u ||
        n == O ||
        n == p ||
        (n == L && o(e.peek(1))) ||
        n == i ||
        n == D) &&
        e.acceptToken(g);
    }
  }),
  unitToken = new s((e) => {
    if (!k.includes(e.peek(-1))) {
      let { next: n } = e;
      if ((n == A && (e.advance(), e.acceptToken(x)), o(n))) {
        do e.advance();
        while (o(e.next) || f(e.next));
        e.acceptToken(x);
      }
    }
  });
export function hashColor(e) {
  let n = e.length;
  return (n == 4 || n == 5 || n == 7 || n == 9) && /^#[a-f\d]+$/i.test(e) ? I : -1;
}
