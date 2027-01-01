import { ExternalTokenizer as a } from "@lezer/lr";
import {
  abstract as _,
  and as w,
  array as m,
  as as b,
  Boolean as i,
  _break as h,
  _case as v,
  _catch as y,
  clone as S,
  _const as g,
  _continue as C,
  declare as T,
  _default as q,
  _do as I,
  echo as z,
  _else as E,
  elseif as L,
  enddeclare as u,
  endfor as A,
  endforeach as H,
  endif as j,
  endswitch as B,
  endwhile as M,
  _enum as O,
  _extends as V,
  final as D,
  _finally as F,
  fn as G,
  _for as J,
  foreach as K,
  from as N,
  _function as P,
  global as Q,
  goto as R,
  _if as U,
  _implements as W,
  include as X,
  include_once as Y,
  _instanceof as Z,
  insteadof as $,
  _interface as p,
  list as ee,
  match as re,
  namespace as te,
  _new as ne,
  _null as oe,
  or as ae,
  print as le,
  readonly as fe,
  _require as ce,
  require_once as se,
  _return as ie,
  _switch as de,
  _throw as xe,
  trait as ke,
  _try as _e,
  unset as we,
  use as me,
  _var as be,
  Visibility as f,
  _while as he,
  xor as ve,
  _yield as ye,
  castOpen as Se,
  eof as ge,
  automaticSemicolon as d,
  HeredocString as Ce,
  interpolatedStringContent as Te,
  EscapeSequence as qe,
  afterInterpolation as Ie,
} from "./parser.terms.js";
const ze = {
  abstract: _,
  and: w,
  array: m,
  as: b,
  true: i,
  false: i,
  break: h,
  case: v,
  catch: y,
  clone: S,
  const: g,
  continue: C,
  declare: T,
  default: q,
  do: I,
  echo: z,
  else: E,
  elseif: L,
  enddeclare: u,
  endfor: A,
  endforeach: H,
  endif: j,
  endswitch: B,
  endwhile: M,
  enum: O,
  extends: V,
  final: D,
  finally: F,
  fn: G,
  for: J,
  foreach: K,
  from: N,
  function: P,
  global: Q,
  goto: R,
  if: U,
  implements: W,
  include: X,
  include_once: Y,
  instanceof: Z,
  insteadof: $,
  interface: p,
  list: ee,
  match: re,
  namespace: te,
  new: ne,
  null: oe,
  or: ae,
  print: le,
  readonly: fe,
  require: ce,
  require_once: se,
  return: ie,
  switch: de,
  throw: xe,
  trait: ke,
  try: _e,
  unset: we,
  use: me,
  var: be,
  public: f,
  private: f,
  protected: f,
  while: he,
  xor: ve,
  yield: ye,
  __proto__: null,
};
export function keywords(e) {
  let r = ze[e.toLowerCase()];
  return r ?? -1;
}
function x(e) {
  return e == 9 || e == 10 || e == 13 || e == 32;
}
function k(e) {
  return (e >= 97 && e <= 122) || (e >= 65 && e <= 90);
}
function o(e) {
  return e == 95 || e >= 128 || k(e);
}
function c(e) {
  return (e >= 48 && e <= 55) || (e >= 97 && e <= 102) || (e >= 65 && e <= 70);
}
const Ee = {
  int: !0,
  integer: !0,
  bool: !0,
  boolean: !0,
  float: !0,
  double: !0,
  real: !0,
  string: !0,
  array: !0,
  object: !0,
  unset: !0,
  __proto__: null,
};
export const expression = new a((e) => {
    if (e.next == 40) {
      e.advance();
      let r = 0;
      for (; x(e.peek(r));) r++;
      let t = "",
        n;
      for (; k((n = e.peek(r)));) ((t += String.fromCharCode(n)), r++);
      for (; x(e.peek(r));) r++;
      e.peek(r) == 41 && Ee[t.toLowerCase()] && e.acceptToken(Se);
    } else if (e.next == 60 && e.peek(1) == 60 && e.peek(2) == 60) {
      for (let n = 0; n < 3; n++) e.advance();
      for (; e.next == 32 || e.next == 9;) e.advance();
      let r = e.next == 39;
      if ((r && e.advance(), !o(e.next))) return;
      let t = String.fromCharCode(e.next);
      for (; e.advance(), !(!o(e.next) && !(e.next >= 48 && e.next <= 55));)
        t += String.fromCharCode(e.next);
      if (r) {
        if (e.next != 39) return;
        e.advance();
      }
      if (e.next != 10 && e.next != 13) return;
      for (;;) {
        let n = e.next == 10 || e.next == 13;
        if ((e.advance(), e.next < 0)) return;
        if (n) {
          for (; e.next == 32 || e.next == 9;) e.advance();
          let s = !0;
          for (let l = 0; l < t.length; l++) {
            if (e.next != t.charCodeAt(l)) {
              s = !1;
              break;
            }
            e.advance();
          }
          if (s) return e.acceptToken(Ce);
        }
      }
    }
  }),
  eofToken = new a((e) => {
    e.next < 0 && e.acceptToken(ge);
  }),
  semicolon = new a((e, r) => {
    e.next == 63 && r.canShift(d) && e.peek(1) == 62 && e.acceptToken(d);
  });
function Le(e) {
  let r = e.peek(1);
  if (
    r == 110 ||
    r == 114 ||
    r == 116 ||
    r == 118 ||
    r == 101 ||
    r == 102 ||
    r == 92 ||
    r == 36 ||
    r == 34 ||
    r == 123
  )
    return 2;
  if (r >= 48 && r <= 55) {
    let t = 2,
      n;
    for (; t < 5 && (n = e.peek(t)) >= 48 && n <= 55;) t++;
    return t;
  }
  if (r == 120 && c(e.peek(2))) return c(e.peek(3)) ? 4 : 3;
  if (r == 117 && e.peek(2) == 123)
    for (let t = 3; ; t++) {
      let n = e.peek(t);
      if (n == 125) return t == 2 ? 0 : t + 1;
      if (!c(n)) break;
    }
  return 0;
}
export const interpolated = new a((e, r) => {
  let t = !1;
  for (
    ;
    !(
      e.next == 34 ||
      e.next < 0 ||
      (e.next == 36 && (o(e.peek(1)) || e.peek(1) == 123)) ||
      (e.next == 123 && e.peek(1) == 36)
    );
    t = !0
  ) {
    if (e.next == 92) {
      let n = Le(e);
      if (n) {
        if (t) break;
        return e.acceptToken(qe, n);
      }
    } else if (
      !t &&
      (e.next == 91 ||
        (e.next == 45 && e.peek(1) == 62 && o(e.peek(2))) ||
        (e.next == 63 && e.peek(1) == 45 && e.peek(2) == 62 && o(e.peek(3)))) &&
      r.canShift(Ie)
    )
      break;
    e.advance();
  }
  t && e.acceptToken(Te);
});
