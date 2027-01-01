"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.readCodePoint = readCodePoint),
  (exports.readInt = readInt),
  (exports.readStringContents = readStringContents));
var _isDigit = function (e) {
  return e >= 48 && e <= 57;
};
const forbiddenNumericSeparatorSiblings = {
    decBinOct: new Set([46, 66, 69, 79, 95, 98, 101, 111, 43, 45]),
    hex: new Set([46, 88, 95, 120]),
  },
  isAllowedNumericSeparatorSibling = {
    bin: (n) => n === 48 || n === 49,
    oct: (n) => n >= 48 && n <= 55,
    dec: (n) => n >= 48 && n <= 57,
    hex: (n) => (n >= 48 && n <= 57) || (n >= 65 && n <= 70) || (n >= 97 && n <= 102),
  };
function readStringContents(n, e, t, c, f, a) {
  const C = t,
    l = c,
    r = f;
  let i = "",
    h = null,
    d = t;
  const { length: g } = e;
  for (;;) {
    if (t >= g) {
      (a.unterminated(C, l, r), (i += e.slice(d, t)));
      break;
    }
    const u = e.charCodeAt(t);
    if (isStringEnd(n, u, e, t)) {
      i += e.slice(d, t);
      break;
    }
    if (u === 92) {
      i += e.slice(d, t);
      const b = readEscapedChar(e, t, c, f, n === "template", a);
      (b.ch === null && !h
        ? (h = {
            pos: t,
            lineStart: c,
            curLine: f,
          })
        : (i += b.ch),
        ({ pos: t, lineStart: c, curLine: f } = b),
        (d = t));
    } else
      u === 8232 || u === 8233
        ? (++t, ++f, (c = t))
        : u === 10 || u === 13
          ? n === "template"
            ? ((i +=
                e.slice(d, t) +
                `
`),
              ++t,
              u === 13 && e.charCodeAt(t) === 10 && ++t,
              ++f,
              (d = c = t))
            : a.unterminated(C, l, r)
          : ++t;
  }
  return {
    pos: t,
    str: i,
    firstInvalidLoc: h,
    lineStart: c,
    curLine: f,
    containsInvalid: !!h,
  };
}
function isStringEnd(n, e, t, c) {
  return n === "template"
    ? e === 96 || (e === 36 && t.charCodeAt(c + 1) === 123)
    : e === (n === "double" ? 34 : 39);
}
function readEscapedChar(n, e, t, c, f, a) {
  const C = !f;
  e++;
  const l = (i) => ({
      pos: e,
      ch: i,
      lineStart: t,
      curLine: c,
    }),
    r = n.charCodeAt(e++);
  switch (r) {
    case 110:
      return l(`
`);
    case 114:
      return l("\r");
    case 120: {
      let i;
      return (
        ({ code: i, pos: e } = readHexChar(n, e, t, c, 2, !1, C, a)),
        l(i === null ? null : String.fromCharCode(i))
      );
    }
    case 117: {
      let i;
      return (
        ({ code: i, pos: e } = readCodePoint(n, e, t, c, C, a)),
        l(i === null ? null : String.fromCodePoint(i))
      );
    }
    case 116:
      return l("	");
    case 98:
      return l("\b");
    case 118:
      return l("\v");
    case 102:
      return l("\f");
    case 13:
      n.charCodeAt(e) === 10 && ++e;
    case 10:
      ((t = e), ++c);
    case 8232:
    case 8233:
      return l("");
    case 56:
    case 57:
      if (f) return l(null);
      a.strictNumericEscape(e - 1, t, c);
    default:
      if (r >= 48 && r <= 55) {
        const i = e - 1;
        let d = /^[0-7]+/.exec(n.slice(i, e + 2))[0],
          g = parseInt(d, 8);
        (g > 255 && ((d = d.slice(0, -1)), (g = parseInt(d, 8))), (e += d.length - 1));
        const u = n.charCodeAt(e);
        if (d !== "0" || u === 56 || u === 57) {
          if (f) return l(null);
          a.strictNumericEscape(i, t, c);
        }
        return l(String.fromCharCode(g));
      }
      return l(String.fromCharCode(r));
  }
}
function readHexChar(n, e, t, c, f, a, C, l) {
  const r = e;
  let i;
  return (
    ({ n: i, pos: e } = readInt(n, e, t, c, 16, f, a, !1, l, !C)),
    i === null && (C ? l.invalidEscapeSequence(r, t, c) : (e = r - 1)),
    {
      code: i,
      pos: e,
    }
  );
}
function readInt(n, e, t, c, f, a, C, l, r, i) {
  const h = e,
    d =
      f === 16
        ? forbiddenNumericSeparatorSiblings.hex
        : forbiddenNumericSeparatorSiblings.decBinOct,
    g =
      f === 16
        ? isAllowedNumericSeparatorSibling.hex
        : f === 10
          ? isAllowedNumericSeparatorSibling.dec
          : f === 8
            ? isAllowedNumericSeparatorSibling.oct
            : isAllowedNumericSeparatorSibling.bin;
  let u = !1,
    b = 0;
  for (let A = 0, x = a ?? 1 / 0; A < x; ++A) {
    const m = n.charCodeAt(e);
    let s;
    if (m === 95 && l !== "bail") {
      const P = n.charCodeAt(e - 1),
        o = n.charCodeAt(e + 1);
      if (l) {
        if (Number.isNaN(o) || !g(o) || d.has(P)) {
          if (i)
            return {
              n: null,
              pos: e,
            };
          r.unexpectedNumericSeparator(e, t, c);
        }
      } else {
        if (i)
          return {
            n: null,
            pos: e,
          };
        r.numericSeparatorInEscapeSequence(e, t, c);
      }
      ++e;
      continue;
    }
    if (
      (m >= 97
        ? (s = m - 97 + 10)
        : m >= 65
          ? (s = m - 65 + 10)
          : _isDigit(m)
            ? (s = m - 48)
            : (s = 1 / 0),
      s >= f)
    )
      if (s <= 9) {
        if (i)
          return {
            n: null,
            pos: e,
          };
        (r.invalidDigit(e, t, c, f), (s = 0));
      } else if (C) ((s = 0), (u = !0));
      else break;
    (++e, (b = b * f + s));
  }
  return e === h || (a != null && e - h !== a) || u
    ? {
        n: null,
        pos: e,
      }
    : {
        n: b,
        pos: e,
      };
}
function readCodePoint(n, e, t, c, f, a) {
  const C = n.charCodeAt(e);
  let l;
  if (C === 123) {
    ++e;
    const r = n.indexOf("}", e);
    if (r === -1)
      return (
        f && a.invalidEscapeSequence(e, t, c),
        {
          code: null,
          pos: e,
        }
      );
    if (
      (({ code: l, pos: e } = readHexChar(n, e, t, c, r - e, !0, f, a)),
      ++e,
      l !== null && l > 1114111)
    )
      return (
        f && a.invalidCodePoint(e, t, c),
        {
          code: null,
          pos: e,
        }
      );
  } else ({ code: l, pos: e } = readHexChar(n, e, t, c, 4, !1, f, a));
  return {
    code: l,
    pos: e,
  };
}
