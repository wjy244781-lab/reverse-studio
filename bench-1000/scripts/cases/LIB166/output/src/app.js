"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.default = createTemplateBuilder));
var _options = require("./options.js"),
  _string = require("./string.js"),
  _literal = require("./literal.js");
const NO_PLACEHOLDER = (0, _options.validate)({
  placeholderPattern: !1,
});
function createTemplateBuilder(a, s) {
  const n = new WeakMap(),
    i = new WeakMap(),
    o = s || (0, _options.validate)(null);
  return Object.assign(
    (e, ...t) => {
      if (typeof e == "string") {
        if (t.length > 1) throw new Error("Unexpected extra params.");
        return extendedTrace(
          (0, _string.default)(a, e, (0, _options.merge)(o, (0, _options.validate)(t[0]))),
        );
      } else if (Array.isArray(e)) {
        let r = n.get(e);
        return (
          r || ((r = (0, _literal.default)(a, e, o)), n.set(e, r)),
          extendedTrace(r(t))
        );
      } else if (typeof e == "object" && e) {
        if (t.length > 0) throw new Error("Unexpected extra params.");
        return createTemplateBuilder(a, (0, _options.merge)(o, (0, _options.validate)(e)));
      }
      throw new Error(`Unexpected template param ${typeof e}`);
    },
    {
      ast: (e, ...t) => {
        if (typeof e == "string") {
          if (t.length > 1) throw new Error("Unexpected extra params.");
          return (0, _string.default)(
            a,
            e,
            (0, _options.merge)(
              (0, _options.merge)(o, (0, _options.validate)(t[0])),
              NO_PLACEHOLDER,
            ),
          )();
        } else if (Array.isArray(e)) {
          let r = i.get(e);
          return (
            r ||
              ((r = (0, _literal.default)(a, e, (0, _options.merge)(o, NO_PLACEHOLDER))),
              i.set(e, r)),
            r(t)()
          );
        }
        throw new Error(`Unexpected template param ${typeof e}`);
      },
    },
  );
}
function extendedTrace(a) {
  let s = "";
  try {
    throw new Error();
  } catch (n) {
    n.stack &&
      (s = n.stack
        .split(
          `
`,
        )
        .slice(3).join(`
`));
  }
  return (n) => {
    try {
      return a(n);
    } catch (i) {
      throw (
        (i.stack += `
    =============
${s}`),
        i
      );
    }
  };
}
