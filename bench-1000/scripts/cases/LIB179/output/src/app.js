import { ExternalTokenizer as m, ContextTracker as d } from "@lezer/lr";
import {
  StartTag as c,
  StartCloseTag as k,
  mismatchedStartCloseTag as p,
  incompleteStartCloseTag as u,
  MissingCloseTag as g,
  Element as w,
  OpenTag as I,
  commentContent as S,
  piContent as _,
  cdataContent as b,
} from "./parser.terms.js";
function v(e) {
  return (
    e == 45 ||
    e == 46 ||
    e == 58 ||
    (e >= 65 && e <= 90) ||
    e == 95 ||
    (e >= 97 && e <= 122) ||
    e >= 161
  );
}
function A(e) {
  return e == 9 || e == 10 || e == 13 || e == 32;
}
let i = new WeakMap(),
  D = 0;
function E(e) {
  let t = i.get(e);
  return (t == null && i.set(e, (t = D++)), t);
}
let f = null,
  C = -1,
  x = 0;
function l(e, t) {
  let n = e.pos + t,
    r = E(e);
  if (r == C && x == n) return f;
  for (; A(e.peek(t));) t++;
  let a = "";
  for (;;) {
    let o = e.peek(t);
    if (!v(o)) break;
    ((a += String.fromCharCode(o)), t++);
  }
  return ((C = r), (x = n), (f = a || null));
}
function T(e, t) {
  ((this.name = e), (this.parent = t));
}
export const elementContext = new d({
    start: null,
    shift(e, t, n, r) {
      return t == c ? new T(l(r, 1) || "", e) : e;
    },
    reduce(e, t) {
      return t == w && e ? e.parent : e;
    },
    reuse(e, t, n, r) {
      let a = t.type.id;
      return a == c || a == I ? new T(l(r, 1) || "", e) : e;
    },
    strict: !1,
  }),
  startTag = new m(
    (e, t) => {
      if (e.next == 60) {
        if ((e.advance(), e.next == 47)) {
          e.advance();
          let n = l(e, 0);
          if (!n) return e.acceptToken(u);
          if (t.context && n == t.context.name) return e.acceptToken(k);
          for (let r = t.context; r; r = r.parent)
            if (r.name == n) return e.acceptToken(g, -2);
          e.acceptToken(p);
        } else if (e.next != 33 && e.next != 63) return e.acceptToken(c);
      }
    },
    {
      contextual: !0,
    },
  );
function s(e, t) {
  return new m((n) => {
    let r = 0,
      a = t.charCodeAt(0);
    e: for (; !(n.next < 0); n.advance(), r++)
      if (n.next == a) {
        for (let o = 1; o < t.length; o++) if (n.peek(o) != t.charCodeAt(o)) continue e;
        break;
      }
    r && n.acceptToken(e);
  });
}
export const commentContent = s(S, "-->"),
  piContent = s(_, "?>"),
  cdataContent = s(b, "]]>");
