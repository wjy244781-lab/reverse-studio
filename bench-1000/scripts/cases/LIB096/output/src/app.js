"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0,
});
var sass$1 = require("@lezer/sass"),
  language = require("@codemirror/language"),
  langCss = require("@codemirror/lang-css");
const sassLanguage = language.LRLanguage.define({
    name: "sass",
    parser: sass$1.parser.configure({
      props: [
        language.foldNodeProp.add({
          Block: language.foldInside,
          Comment(e, o) {
            return {
              from: e.from + 2,
              to: o.sliceDoc(e.to - 2, e.to) == "*/" ? e.to - 2 : e.to,
            };
          },
        }),
        language.indentNodeProp.add({
          Declaration: language.continuedIndent(),
        }),
      ],
    }),
    languageData: {
      commentTokens: {
        block: {
          open: "/*",
          close: "*/",
        },
        line: "//",
      },
      indentOnInput: /^\s*\}$/,
      wordChars: "$-",
    },
  }),
  indentedSassLanguage = sassLanguage.configure({
    dialect: "indented",
    props: [
      language.indentNodeProp.add({
        "Block RuleSet": (e) => e.baseIndent + e.unit,
      }),
      language.foldNodeProp.add({
        Block: (e) => ({
          from: e.from,
          to: e.to,
        }),
      }),
    ],
  }),
  sassCompletionSource = langCss.defineCSSCompletionSource(
    (e) => e.name == "VariableName" || e.name == "SassVariableName",
  );
function sass(e) {
  return new language.LanguageSupport(
    e?.indented ? indentedSassLanguage : sassLanguage,
    sassLanguage.data.of({
      autocomplete: sassCompletionSource,
    }),
  );
}
((exports.sass = sass),
  (exports.sassCompletionSource = sassCompletionSource),
  (exports.sassLanguage = sassLanguage));
