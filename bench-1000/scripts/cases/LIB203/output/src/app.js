"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = literalTemplate));
var _options = require("./options.js"),
  _parse = require("./parse.js"),
  _populate = require("./populate.js");
function literalTemplate(r, l, e) {
  const { metadata: t, names: a } = buildLiteralData(r, l, e);
  return (n) => {
    const c = {};
    return (
      n.forEach((o, s) => {
        c[a[s]] = o;
      }),
      (o) => {
        const s = (0, _options.normalizeReplacements)(o);
        return (
          s &&
            Object.keys(s).forEach((i) => {
              if (hasOwnProperty.call(c, i))
                throw new Error("Unexpected replacement overlap.");
            }),
          r.unwrap((0, _populate.default)(t, s ? Object.assign(s, c) : c))
        );
      }
    );
  };
}
function buildLiteralData(r, l, e) {
  let t = "BABEL_TPL$";
  const a = l.join("");
  do t = "$$" + t;
  while (a.includes(t));
  const { names: n, code: c } = buildTemplateCode(l, t);
  return {
    metadata: (0, _parse.default)(r, r.code(c), {
      parser: e.parser,
      placeholderWhitelist: new Set(
        n.concat(e.placeholderWhitelist ? Array.from(e.placeholderWhitelist) : []),
      ),
      placeholderPattern: e.placeholderPattern,
      preserveComments: e.preserveComments,
      syntacticPlaceholders: e.syntacticPlaceholders,
    }),
    names: n,
  };
}
function buildTemplateCode(r, l) {
  const e = [];
  let t = r[0];
  for (let a = 1; a < r.length; a++) {
    const n = `${l}${a - 1}`;
    (e.push(n), (t += n + r[a]));
  }
  return {
    names: e,
    code: t,
  };
}
