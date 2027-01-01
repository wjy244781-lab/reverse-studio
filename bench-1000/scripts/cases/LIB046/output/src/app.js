import { ExternalTokenizer as a, ContextTracker as c } from "@lezer/lr";
import {
  insertedSemi as s,
  space as l,
  IncDecOp as k,
  identifier as i,
  Rune as f,
  String as p,
  Number as x,
  _break as T,
  _continue as m,
  _return as h,
  fallthrough as u,
  closeParen as b,
  closeBracket as w,
  closeBrace as B,
} from "./parser.terms.js";
const d = 10,
  g = 13,
  P = 32,
  S = 9,
  t = 47,
  _ = 41,
  R = 125;
export const semicolon = new a(
  (r, n) => {
    for (
      let o = 0, e = r.next;
      ((n.context && (e < 0 || e == d || e == g || (e == t && r.peek(o + 1) == t))) ||
        e == _ ||
        e == R) &&
        r.acceptToken(s),
        !(e != P && e != S);
    )
      e = r.peek(++o);
  },
  {
    contextual: !0,
  },
);
let z = new Set([k, i, f, p, x, T, m, h, u, b, w, B]);
export const trackTokens = new c({
  start: !1,
  shift: (r, n) => (n == l ? r : z.has(n)),
});
