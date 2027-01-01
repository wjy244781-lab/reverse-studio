"use strict";

(Object.defineProperty(exports, "__esModule", {
  value: !0,
}),
  (exports.statements =
    exports.statement =
    exports.smart =
    exports.program =
    exports.expression =
      void 0));
var _t = require("@babel/types");
const { assertExpressionStatement } = _t;
function makeStatementFormatter(t) {
  return {
    code: (e) => `/* @babel/template */;
${e}`,
    validate: () => {},
    unwrap: (e) => t(e.program.body.slice(1)),
  };
}
const smart = (exports.smart = makeStatementFormatter((t) => (t.length > 1 ? t : t[0]))),
  statements = (exports.statements = makeStatementFormatter((t) => t)),
  statement = (exports.statement = makeStatementFormatter((t) => {
    if (t.length === 0) throw new Error("Found nothing to return.");
    if (t.length > 1) throw new Error("Found multiple statements but wanted one");
    return t[0];
  })),
  expression = (exports.expression = {
    code: (t) => `(
${t}
)`,
    validate: (t) => {
      if (t.program.body.length > 1)
        throw new Error("Found multiple statements but wanted one");
      if (expression.unwrap(t).start === 0) throw new Error("Parse result included parens.");
    },
    unwrap: ({ program: t }) => {
      const [e] = t.body;
      return (assertExpressionStatement(e), e.expression);
    },
  }),
  program = (exports.program = {
    code: (t) => t,
    validate: () => {},
    unwrap: (t) => t.program,
  });
