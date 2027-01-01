"use strict";

const object = {},
  hasOwnProperty = object.hasOwnProperty,
  forOwn = (e, r) => {
    for (const i in e) hasOwnProperty.call(e, i) && r(i, e[i]);
  },
  extend = (e, r) => (
    r &&
      forOwn(r, (i, c) => {
        e[i] = c;
      }),
    e
  ),
  forEach = (e, r) => {
    const i = e.length;
    let c = -1;
    for (; ++c < i;) r(e[c]);
  },
  fourHexEscape = (e) => "\\u" + ("0000" + e).slice(-4),
  hexadecimal = (e, r) => {
    let i = e.toString(16);
    return r ? i : i.toUpperCase();
  },
  toString = object.toString,
  isArray = Array.isArray,
  isBuffer = (e) => typeof Buffer == "function" && Buffer.isBuffer(e),
  isObject = (e) => toString.call(e) == "[object Object]",
  isString = (e) => typeof e == "string" || toString.call(e) == "[object String]",
  isNumber = (e) => typeof e == "number" || toString.call(e) == "[object Number]",
  isBigInt = (e) => typeof e == "bigint",
  isFunction = (e) => typeof e == "function",
  isMap = (e) => toString.call(e) == "[object Map]",
  isSet = (e) => toString.call(e) == "[object Set]",
  singleEscapes = {
    "\\": "\\\\",
    "\b": "\\b",
    "\f": "\\f",
    "\n": "\\n",
    "\r": "\\r",
    "	": "\\t",
  },
  regexSingleEscape = /[\\\b\f\n\r\t]/,
  regexDigit = /[0-9]/,
  regexWhitespace = /[\xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/,
  escapeEverythingRegex = /([\uD800-\uDBFF][\uDC00-\uDFFF])|([\uD800-\uDFFF])|(['"`])|[^]/g,
  escapeNonAsciiRegex =
    /([\uD800-\uDBFF][\uDC00-\uDFFF])|([\uD800-\uDFFF])|(['"`])|[^ !#-&\(-\[\]-_a-~]/g,
  jsesc = (e, r) => {
    const i = () => {
        ((y = b), ++r.indentLevel, (b = r.indent.repeat(r.indentLevel)));
      },
      c = {
        escapeEverything: !1,
        minimal: !1,
        isScriptContext: !1,
        quotes: "single",
        wrap: !1,
        es6: !1,
        json: !1,
        compact: !0,
        lowercaseHex: !1,
        numbers: "decimal",
        indent: "	",
        indentLevel: 0,
        __inline1__: !1,
        __inline2__: !1,
      },
      f = r && r.json;
    (f && ((c.quotes = "double"), (c.wrap = !0)),
      (r = extend(c, r)),
      r.quotes != "single" &&
        r.quotes != "double" &&
        r.quotes != "backtick" &&
        (r.quotes = "single"));
    const _ = r.quotes == "double" ? '"' : r.quotes == "backtick" ? "`" : "'",
      l = r.compact,
      u = r.lowercaseHex;
    let b = r.indent.repeat(r.indentLevel),
      y = "";
    const D = r.__inline1__,
      x = r.__inline2__,
      a = l
        ? ""
        : `
`;
    let n,
      d = !0;
    const A = r.numbers == "binary",
      N = r.numbers == "octal",
      j = r.numbers == "decimal",
      O = r.numbers == "hexadecimal";
    if ((f && e && isFunction(e.toJSON) && (e = e.toJSON()), !isString(e))) {
      if (isMap(e))
        return e.size == 0
          ? "new Map()"
          : (l || ((r.__inline1__ = !0), (r.__inline2__ = !1)),
            "new Map(" + jsesc(Array.from(e), r) + ")");
      if (isSet(e))
        return e.size == 0 ? "new Set()" : "new Set(" + jsesc(Array.from(e), r) + ")";
      if (isBuffer(e))
        return e.length == 0
          ? "Buffer.from([])"
          : "Buffer.from(" + jsesc(Array.from(e), r) + ")";
      if (isArray(e))
        return (
          (n = []),
          (r.wrap = !0),
          D && ((r.__inline1__ = !1), (r.__inline2__ = !0)),
          x || i(),
          forEach(e, (t) => {
            ((d = !1), x && (r.__inline2__ = !1), n.push((l || x ? "" : b) + jsesc(t, r)));
          }),
          d
            ? "[]"
            : x
              ? "[" + n.join(", ") + "]"
              : "[" + a + n.join("," + a) + a + (l ? "" : y) + "]"
        );
      if (isNumber(e) || isBigInt(e)) {
        if (f) return JSON.stringify(Number(e));
        let t;
        if (j) t = String(e);
        else if (O) {
          let s = e.toString(16);
          (u || (s = s.toUpperCase()), (t = "0x" + s));
        } else A ? (t = "0b" + e.toString(2)) : N && (t = "0o" + e.toString(8));
        return isBigInt(e) ? t + "n" : t;
      } else
        return isBigInt(e)
          ? f
            ? JSON.stringify(Number(e))
            : e + "n"
          : isObject(e)
            ? ((n = []),
              (r.wrap = !0),
              i(),
              forOwn(e, (t, s) => {
                ((d = !1),
                  n.push((l ? "" : b) + jsesc(t, r) + ":" + (l ? "" : " ") + jsesc(s, r)));
              }),
              d ? "{}" : "{" + a + n.join("," + a) + a + (l ? "" : y) + "}")
            : f
              ? JSON.stringify(e) || "null"
              : String(e);
    }
    const g = r.escapeEverything ? escapeEverythingRegex : escapeNonAsciiRegex;
    return (
      (n = e.replace(g, (t, s, h, o, B, C) => {
        if (s) {
          if (r.minimal) return s;
          const F = s.charCodeAt(0),
            w = s.charCodeAt(1);
          if (r.es6) {
            const E = (F - 55296) * 1024 + w - 56320 + 65536;
            return "\\u{" + hexadecimal(E, u) + "}";
          }
          return fourHexEscape(hexadecimal(F, u)) + fourHexEscape(hexadecimal(w, u));
        }
        if (h) return fourHexEscape(hexadecimal(h.charCodeAt(0), u));
        if (t == "\0" && !f && !regexDigit.test(C.charAt(B + 1))) return "\\0";
        if (o) return o == _ || r.escapeEverything ? "\\" + o : o;
        if (regexSingleEscape.test(t)) return singleEscapes[t];
        if (r.minimal && !regexWhitespace.test(t)) return t;
        const S = hexadecimal(t.charCodeAt(0), u);
        return f || S.length > 2 ? fourHexEscape(S) : "\\x" + ("00" + S).slice(-2);
      })),
      _ == "`" && (n = n.replace(/\$\{/g, "\\${")),
      r.isScriptContext &&
        (n = n
          .replace(/<\/(script|style)/gi, "<\\/$1")
          .replace(/<!--/g, f ? "\\u003C!--" : "\\x3C!--")),
      r.wrap && (n = _ + n + _),
      n
    );
  };
((jsesc.version = "3.0.2"), (module.exports = jsesc));
