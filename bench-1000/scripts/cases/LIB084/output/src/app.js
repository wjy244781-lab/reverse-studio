"use strict";

var go$1 = require("@lezer/go"),
  language = require("@codemirror/language"),
  autocomplete = require("@codemirror/autocomplete"),
  common = require("@lezer/common");
const snippets = [
    autocomplete.snippetCompletion("func ${name}(${params}) ${type} {\n	${}\n}", {
      label: "func",
      detail: "declaration",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      "func (${receiver}) ${name}(${params}) ${type} {\n	${}\n}",
      {
        label: "func",
        detail: "method declaration",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion("var ${name} = ${value}", {
      label: "var",
      detail: "declaration",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("type ${name} ${type}", {
      label: "type",
      detail: "declaration",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("const ${name} = ${value}", {
      label: "const",
      detail: "declaration",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("type ${name} = ${type}", {
      label: "type",
      detail: "alias declaration",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("for ${init}; ${test}; ${update} {\n	${}\n}", {
      label: "for",
      detail: "loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("for ${i} := range ${value} {\n	${}\n}", {
      label: "for",
      detail: "range",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      `select {
	\${}
}`,
      {
        label: "select",
        detail: "statement",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion("case ${}:\n${}", {
      label: "case",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("switch ${} {\n	${}\n}", {
      label: "switch",
      detail: "statement",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("switch ${}.(${type}) {\n	${}\n}", {
      label: "switch",
      detail: "type statement",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("if ${} {\n	${}\n}", {
      label: "if",
      detail: "block",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      `if \${} {
	\${}
} else {
	\${}
}`,
      {
        label: "if",
        detail: "/ else block",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion('import ${name} "${module}"\n${}', {
      label: "import",
      detail: "declaration",
      type: "keyword",
    }),
  ],
  cache = new common.NodeWeakMap(),
  ScopeNodes = new Set([
    "SourceFile",
    "Block",
    "FunctionDecl",
    "MethodDecl",
    "FunctionLiteral",
    "ForStatement",
    "SwitchStatement",
    "TypeSwitchStatement",
    "IfStatement",
  ]);
function defIDs(e, n) {
  return (l, a) => {
    e: for (let t = l.node.firstChild, i = 0, o = null; ;) {
      for (; !t;) {
        if (!i) break e;
        (i--, (t = o.nextSibling), (o = o.parent));
      }
      (n && t.name == n) || t.name == "SpecList"
        ? (i++, (o = t), (t = t.firstChild))
        : (t.name == "DefName" && a(t, e), (t = t.nextSibling));
    }
    return !0;
  };
}
const gatherCompletions = {
  FunctionDecl: defIDs("function"),
  VarDecl: defIDs("var", "VarSpec"),
  ConstDecl: defIDs("constant", "ConstSpec"),
  TypeDecl: defIDs("type", "TypeSpec"),
  ImportDecl: defIDs("constant", "ImportSpec"),
  Parameter: defIDs("var"),
  __proto__: null,
};
function getScope(e, n) {
  let l = cache.get(n);
  if (l) return l;
  let a = [],
    t = !0;
  function i(o, r) {
    let p = e.sliceString(o.from, o.to);
    a.push({
      label: p,
      type: r,
    });
  }
  return (
    n.cursor(common.IterMode.IncludeAnonymous).iterate((o) => {
      if (t) t = !1;
      else if (o.name) {
        let r = gatherCompletions[o.name];
        if ((r && r(o, i)) || ScopeNodes.has(o.name)) return !1;
      } else if (o.to - o.from > 8192) {
        for (let r of getScope(e, o.node)) a.push(r);
        return !1;
      }
    }),
    cache.set(n, a),
    a
  );
}
const Identifier = /^[\w$\xa1-\uffff][\w$\d\xa1-\uffff]*$/,
  dontComplete = [
    "String",
    "LineComment",
    "BlockComment",
    "DefName",
    "LabelName",
    "FieldName",
    ".",
    "?.",
  ],
  localCompletionSource = (e) => {
    let n = language.syntaxTree(e.state).resolveInner(e.pos, -1);
    if (dontComplete.indexOf(n.name) > -1) return null;
    let l =
      n.name == "VariableName" ||
      (n.to - n.from < 20 && Identifier.test(e.state.sliceDoc(n.from, n.to)));
    if (!l && !e.explicit) return null;
    let a = [];
    for (let t = n; t; t = t.parent)
      ScopeNodes.has(t.name) && (a = a.concat(getScope(e.state.doc, t)));
    return {
      options: a,
      from: l ? n.from : e.pos,
      validFor: Identifier,
    };
  },
  goLanguage = language.LRLanguage.define({
    name: "go",
    parser: go$1.parser.configure({
      props: [
        language.indentNodeProp.add({
          IfStatement: language.continuedIndent({
            except: /^\s*({|else\b)/,
          }),
          LabeledStatement: language.flatIndent,
          "SwitchBlock SelectBlock": (e) => {
            let n = e.textAfter,
              l = /^\s*\}/.test(n),
              a = /^\s*(case|default)\b/.test(n);
            return e.baseIndent + (l || a ? 0 : e.unit);
          },
          Block: language.delimitedIndent({
            closing: "}",
          }),
          BlockComment: () => null,
          Statement: language.continuedIndent({
            except: /^{/,
          }),
        }),
        language.foldNodeProp.add({
          "Block SwitchBlock SelectBlock LiteralValue InterfaceType StructType SpecList":
            language.foldInside,
          BlockComment(e) {
            return {
              from: e.from + 2,
              to: e.to - 2,
            };
          },
        }),
      ],
    }),
    languageData: {
      closeBrackets: {
        brackets: ["(", "[", "{", "'", '"', "`"],
      },
      commentTokens: {
        line: "//",
        block: {
          open: "/*",
          close: "*/",
        },
      },
      indentOnInput: /^\s*(?:case\b|default\b|\})$/,
    },
  });
let kwCompletion = (e) => ({
  label: e,
  type: "keyword",
});
const keywords =
  "interface struct chan map package go return break continue goto fallthrough else defer range true false nil"
    .split(" ")
    .map(kwCompletion);
function go() {
  let e = snippets.concat(keywords);
  return new language.LanguageSupport(goLanguage, [
    goLanguage.data.of({
      autocomplete: autocomplete.ifNotIn(dontComplete, autocomplete.completeFromList(e)),
    }),
    goLanguage.data.of({
      autocomplete: localCompletionSource,
    }),
  ]);
}
((exports.go = go),
  (exports.goLanguage = goLanguage),
  (exports.localCompletionSource = localCompletionSource),
  (exports.snippets = snippets));
