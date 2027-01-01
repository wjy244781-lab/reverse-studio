"use strict";

var rust$1 = require("@lezer/rust"),
  language = require("@codemirror/language");
const rustLanguage = language.LRLanguage.define({
  name: "rust",
  parser: rust$1.parser.configure({
    props: [
      language.indentNodeProp.add({
        IfExpression: language.continuedIndent({
          except: /^\s*({|else\b)/,
        }),
        "String BlockComment": () => null,
        AttributeItem: (e) => e.continue(),
        "Statement MatchArm": language.continuedIndent(),
      }),
      language.foldNodeProp.add((e) => {
        if (/(Block|edTokens|List)$/.test(e.name)) return language.foldInside;
        if (e.name == "BlockComment")
          return (n) => ({
            from: n.from + 2,
            to: n.to - 2,
          });
      }),
    ],
  }),
  languageData: {
    commentTokens: {
      line: "//",
      block: {
        open: "/*",
        close: "*/",
      },
    },
    indentOnInput: /^\s*(?:\{|\})$/,
    closeBrackets: {
      stringPrefixes: ["b", "r", "br"],
    },
  },
});
function rust() {
  return new language.LanguageSupport(rustLanguage);
}
((exports.rust = rust), (exports.rustLanguage = rustLanguage));
