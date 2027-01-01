import { ExternalTokenizer as k, ContextTracker as q } from "@lezer/lr";
import {
  newline as M,
  eof as O,
  newlineBracketed as H,
  blankLineStart as R,
  indent as _,
  dedent as D,
  printKeyword as K,
  ParenthesizedExpression as N,
  parenthesizedWithItems as U,
  TupleExpression as W,
  ComprehensionExpression as j,
  PatternArgList as G,
  SequencePattern as J,
  MappingPattern as V,
  TypeParamList as X,
  ArrayExpression as Y,
  ArrayComprehensionExpression as Z,
  ArgList as $,
  ParamList as u,
  importList as ee,
  Subscript as te,
  DictionaryExpression as re,
  DictionaryComprehensionExpression as ne,
  SetExpression as ae,
  SetComprehensionExpression as se,
  String as oe,
  FormatString as P,
  FormatReplacement as ce,
  nestedFormatReplacement as le,
  stringStart as fe,
  stringStartD as ie,
  stringStartL as xe,
  stringStartLD as de,
  stringStartR as ge,
  stringStartRD as ke,
  stringStartRL as Se,
  stringStartRLD as he,
  stringStartF as we,
  stringStartFD as Le,
  stringStartFL as ve,
  stringStartFLD as Te,
  stringStartFR as be,
  stringStartFRD as me,
  stringStartFRL as Ee,
  stringStartFRLD as Fe,
  stringContent as Ce,
  Escape as Re,
  replacementStart as y,
  stringEnd as p,
  ParenL as _e,
  BraceL as De,
  BracketL as Pe,
} from "./parser.terms.js";
const f = 10,
  x = 13,
  L = 32,
  S = 9,
  v = 35,
  ye = 40,
  pe = 46,
  T = 123,
  A = 125,
  B = 39,
  I = 34,
  b = 92,
  Ae = 111,
  Be = 120,
  Ie = 78,
  ze = 117,
  Qe = 85,
  qe = new Set([N, U, W, j, ee, $, u, Y, Z, te, ae, se, P, ce, le, re, ne, J, V, G, X]);
function m(e) {
  return e == f || e == x;
}
function E(e) {
  return (e >= 48 && e <= 57) || (e >= 65 && e <= 70) || (e >= 97 && e <= 102);
}
export const newlines = new k(
    (e, t) => {
      let r;
      if (e.next < 0) e.acceptToken(O);
      else if (t.context.flags & h) m(e.next) && e.acceptToken(H, 1);
      else if (((r = e.peek(-1)) < 0 || m(r)) && t.canShift(R)) {
        let n = 0;
        for (; e.next == L || e.next == S;) (e.advance(), n++);
        (e.next == f || e.next == x || e.next == v) && e.acceptToken(R, -n);
      } else m(e.next) && e.acceptToken(M, 1);
    },
    {
      contextual: !0,
    },
  ),
  indentation = new k((e, t) => {
    let r = t.context;
    if (r.flags) return;
    let n = e.peek(-1),
      d;
    if (n == f || n == x) {
      let l = 0,
        g = 0;
      for (;;) {
        if (e.next == L) l++;
        else if (e.next == S) l += 8 - (l % 8);
        else break;
        (e.advance(), g++);
      }
      l != r.indent &&
        e.next != f &&
        e.next != x &&
        e.next != v &&
        (l < r.indent ? e.acceptToken(D, -g) : e.acceptToken(_));
    }
  });
const h = 1,
  z = 2,
  a = 4,
  s = 8,
  o = 16,
  c = 32;
function w(e, t, r) {
  ((this.parent = e),
    (this.indent = t),
    (this.flags = r),
    (this.hash = (e ? (e.hash + e.hash) << 8 : 0) + t + (t << 4) + r + (r << 6)));
}
const Me = new w(null, 0, 0);
function Oe(e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) t += e.charCodeAt(r) == S ? 8 - (t % 8) : 1;
  return t;
}
const Q = new Map(
  [
    [fe, 0],
    [ie, a],
    [xe, s],
    [de, s | a],
    [ge, o],
    [ke, o | a],
    [Se, o | s],
    [he, o | s | a],
    [we, c],
    [Le, c | a],
    [ve, c | s],
    [Te, c | s | a],
    [be, c | o],
    [me, c | o | a],
    [Ee, c | o | s],
    [Fe, c | o | s | a],
  ].map(([e, t]) => [e, t | z]),
);
export const trackIndent = new q({
    start: Me,
    reduce(e, t, r, n) {
      return (e.flags & h && qe.has(t)) || ((t == oe || t == P) && e.flags & z)
        ? e.parent
        : e;
    },
    shift(e, t, r, n) {
      return t == _
        ? new w(e, Oe(n.read(n.pos, r.pos)), 0)
        : t == D
          ? e.parent
          : t == _e || t == Pe || t == De || t == y
            ? new w(e, 0, h)
            : Q.has(t)
              ? new w(e, 0, Q.get(t) | (e.flags & h))
              : e;
    },
    hash(e) {
      return e.hash;
    },
  }),
  legacyPrint = new k((e) => {
    for (let t = 0; t < 5; t++) {
      if (e.next != "print".charCodeAt(t)) return;
      e.advance();
    }
    if (!/\w/.test(String.fromCharCode(e.next)))
      for (let t = 0; ; t++) {
        let r = e.peek(t);
        if (!(r == L || r == S)) {
          r != ye && r != pe && r != f && r != x && r != v && e.acceptToken(K);
          return;
        }
      }
  }),
  strings = new k((e, t) => {
    let { flags: r } = t.context,
      n = r & a ? I : B,
      d = (r & s) > 0,
      l = !(r & o),
      g = (r & c) > 0,
      i = e.pos,
      F = 0;
    for (; !(e.next < 0);)
      if (g && e.next == T) {
        if (e.peek(1) == T) e.advance(2);
        else {
          if (e.pos == i) {
            e.acceptToken(y, 1);
            return;
          }
          break;
        }
      } else if (l && e.next == b) {
        if (e.pos == i) {
          e.advance();
          let C = e.next;
          (C >= 0 && (e.advance(), He(e, C)), e.acceptToken(Re));
          return;
        }
        break;
      } else if (e.next == b && !l && ((F = e.peek(1)) == n || F == b)) e.advance(2);
      else if (e.next == n && (!d || (e.peek(1) == n && e.peek(2) == n))) {
        if (e.pos == i) {
          e.acceptToken(p, d ? 3 : 1);
          return;
        }
        break;
      } else if (e.next == f) {
        if (d) e.advance();
        else if (e.pos == i) {
          e.acceptToken(p);
          return;
        }
        break;
      } else e.advance();
    e.pos > i && e.acceptToken(Ce);
  });
function He(e, t) {
  if (t == Ae) for (let r = 0; r < 2 && e.next >= 48 && e.next <= 55; r++) e.advance();
  else if (t == Be) for (let r = 0; r < 2 && E(e.next); r++) e.advance();
  else if (t == ze) for (let r = 0; r < 4 && E(e.next); r++) e.advance();
  else if (t == Qe) for (let r = 0; r < 8 && E(e.next); r++) e.advance();
  else if (t == Ie && e.next == T) {
    for (
      e.advance();
      e.next >= 0 && e.next != A && e.next != B && e.next != I && e.next != f;
    )
      e.advance();
    e.next == A && e.advance();
  }
}
