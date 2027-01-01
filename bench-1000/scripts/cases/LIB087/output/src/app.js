"use strict";

var javascript$1 = require("@lezer/javascript"),
  language = require("@codemirror/language"),
  state = require("@codemirror/state"),
  view = require("@codemirror/view"),
  autocomplete = require("@codemirror/autocomplete"),
  common = require("@lezer/common");
const snippets = [
    autocomplete.snippetCompletion("function ${name}(${params}) {\n	${}\n}", {
      label: "function",
      detail: "definition",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      "for (let ${index} = 0; ${index} < ${bound}; ${index}++) {\n	${}\n}",
      {
        label: "for",
        detail: "loop",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion("for (let ${name} of ${collection}) {\n	${}\n}", {
      label: "for",
      detail: "of loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("do {\n	${}\n} while (${})", {
      label: "do",
      detail: "loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("while (${}) {\n	${}\n}", {
      label: "while",
      detail: "loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      `try {
	\${}
} catch (\${error}) {
	\${}
}`,
      {
        label: "try",
        detail: "/ catch block",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion("if (${}) {\n	${}\n}", {
      label: "if",
      detail: "block",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      `if (\${}) {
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
    autocomplete.snippetCompletion(
      `class \${name} {
	constructor(\${params}) {
		\${}
	}
}`,
      {
        label: "class",
        detail: "definition",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion('import {${names}} from "${module}"\n${}', {
      label: "import",
      detail: "named",
      type: "keyword",
    }),
    autocomplete.snippetCompletion('import ${name} from "${module}"\n${}', {
      label: "import",
      detail: "default",
      type: "keyword",
    }),
  ],
  typescriptSnippets = snippets.concat([
    autocomplete.snippetCompletion("interface ${name} {\n	${}\n}", {
      label: "interface",
      detail: "definition",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("type ${name} = ${type}", {
      label: "type",
      detail: "definition",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("enum ${name} {\n	${}\n}", {
      label: "enum",
      detail: "definition",
      type: "keyword",
    }),
  ]),
  cache = new common.NodeWeakMap(),
  ScopeNodes = new Set([
    "Script",
    "Block",
    "FunctionExpression",
    "FunctionDeclaration",
    "ArrowFunction",
    "MethodDeclaration",
    "ForStatement",
  ]);
function defID(e) {
  return (t, r) => {
    let n = t.node.getChild("VariableDefinition");
    return (n && r(n, e), !0);
  };
}
const functionContext = ["FunctionDeclaration"],
  gatherCompletions = {
    FunctionDeclaration: defID("function"),
    ClassDeclaration: defID("class"),
    ClassExpression: () => !0,
    EnumDeclaration: defID("constant"),
    TypeAliasDeclaration: defID("type"),
    NamespaceDeclaration: defID("namespace"),
    VariableDefinition(e, t) {
      e.matchContext(functionContext) || t(e, "variable");
    },
    TypeDefinition(e, t) {
      t(e, "type");
    },
    __proto__: null,
  };
function getScope(e, t) {
  let r = cache.get(t);
  if (r) return r;
  let n = [],
    o = !0;
  function i(a, l) {
    let p = e.sliceString(a.from, a.to);
    n.push({
      label: p,
      type: l,
    });
  }
  return (
    t.cursor(common.IterMode.IncludeAnonymous).iterate((a) => {
      if (o) o = !1;
      else if (a.name) {
        let l = gatherCompletions[a.name];
        if ((l && l(a, i)) || ScopeNodes.has(a.name)) return !1;
      } else if (a.to - a.from > 8192) {
        for (let l of getScope(e, a.node)) n.push(l);
        return !1;
      }
    }),
    cache.set(t, n),
    n
  );
}
const Identifier = /^[\w$\xa1-\uffff][\w$\d\xa1-\uffff]*$/,
  dontComplete = [
    "TemplateString",
    "String",
    "RegExp",
    "LineComment",
    "BlockComment",
    "VariableDefinition",
    "TypeDefinition",
    "Label",
    "PropertyDefinition",
    "PropertyName",
    "PrivatePropertyDefinition",
    "PrivatePropertyName",
    "JSXText",
    "JSXAttributeValue",
    "JSXOpenTag",
    "JSXCloseTag",
    "JSXSelfClosingTag",
    ".",
    "?.",
  ];
function localCompletionSource(e) {
  let t = language.syntaxTree(e.state).resolveInner(e.pos, -1);
  if (dontComplete.indexOf(t.name) > -1) return null;
  let r =
    t.name == "VariableName" ||
    (t.to - t.from < 20 && Identifier.test(e.state.sliceDoc(t.from, t.to)));
  if (!r && !e.explicit) return null;
  let n = [];
  for (let o = t; o; o = o.parent)
    ScopeNodes.has(o.name) && (n = n.concat(getScope(e.state.doc, o)));
  return {
    options: n,
    from: r ? t.from : e.pos,
    validFor: Identifier,
  };
}
function pathFor(e, t, r) {
  var n;
  let o = [];
  for (;;) {
    let i = t.firstChild,
      a;
    if (i?.name == "VariableName")
      return (
        o.push(e(i)),
        {
          path: o.reverse(),
          name: r,
        }
      );
    if (
      i?.name == "MemberExpression" &&
      ((n = a = i.lastChild) === null || n === void 0 ? void 0 : n.name) == "PropertyName"
    )
      (o.push(e(a)), (t = i));
    else return null;
  }
}
function completionPath(e) {
  let t = (n) => e.state.doc.sliceString(n.from, n.to),
    r = language.syntaxTree(e.state).resolveInner(e.pos, -1);
  return r.name == "PropertyName"
    ? pathFor(t, r.parent, t(r))
    : (r.name == "." || r.name == "?.") && r.parent.name == "MemberExpression"
      ? pathFor(t, r.parent, "")
      : dontComplete.indexOf(r.name) > -1
        ? null
        : r.name == "VariableName" || (r.to - r.from < 20 && Identifier.test(t(r)))
          ? {
              path: [],
              name: t(r),
            }
          : r.name == "MemberExpression"
            ? pathFor(t, r, "")
            : e.explicit
              ? {
                  path: [],
                  name: "",
                }
              : null;
}
function enumeratePropertyCompletions(e, t) {
  let r = e,
    n = [],
    o = new Set();
  for (let i = 0; ; i++) {
    for (let l of (Object.getOwnPropertyNames || Object.keys)(e)) {
      if (!/^[a-zA-Z_$\xaa-\uffdc][\w$\xaa-\uffdc]*$/.test(l) || o.has(l)) continue;
      o.add(l);
      let p;
      try {
        p = r[l];
      } catch {
        continue;
      }
      n.push({
        label: l,
        type:
          typeof p == "function"
            ? /^[A-Z]/.test(l)
              ? "class"
              : t
                ? "function"
                : "method"
            : t
              ? "variable"
              : "property",
        boost: -i,
      });
    }
    let a = Object.getPrototypeOf(e);
    if (!a) return n;
    e = a;
  }
}
function scopeCompletionSource(e) {
  let t = new Map();
  return (r) => {
    let n = completionPath(r);
    if (!n) return null;
    let o = e;
    for (let a of n.path) if (((o = o[a]), !o)) return null;
    let i = t.get(o);
    return (
      i || t.set(o, (i = enumeratePropertyCompletions(o, !n.path.length))),
      {
        from: r.pos - n.name.length,
        options: i,
        validFor: Identifier,
      }
    );
  };
}
const javascriptLanguage = language.LRLanguage.define({
    name: "javascript",
    parser: javascript$1.parser.configure({
      props: [
        language.indentNodeProp.add({
          IfStatement: language.continuedIndent({
            except: /^\s*({|else\b)/,
          }),
          TryStatement: language.continuedIndent({
            except: /^\s*({|catch\b|finally\b)/,
          }),
          LabeledStatement: language.flatIndent,
          SwitchBody: (e) => {
            let t = e.textAfter,
              r = /^\s*\}/.test(t),
              n = /^\s*(case|default)\b/.test(t);
            return e.baseIndent + (r ? 0 : n ? 1 : 2) * e.unit;
          },
          Block: language.delimitedIndent({
            closing: "}",
          }),
          ArrowFunction: (e) => e.baseIndent + e.unit,
          "TemplateString BlockComment": () => null,
          "Statement Property": language.continuedIndent({
            except: /^\s*{/,
          }),
          JSXElement(e) {
            let t = /^\s*<\//.test(e.textAfter);
            return e.lineIndent(e.node.from) + (t ? 0 : e.unit);
          },
          JSXEscape(e) {
            let t = /\s*\}/.test(e.textAfter);
            return e.lineIndent(e.node.from) + (t ? 0 : e.unit);
          },
          "JSXOpenTag JSXSelfClosingTag"(e) {
            return e.column(e.node.from) + e.unit;
          },
        }),
        language.foldNodeProp.add({
          "Block ClassBody SwitchBody EnumBody ObjectExpression ArrayExpression ObjectType":
            language.foldInside,
          BlockComment(e) {
            return {
              from: e.from + 2,
              to: e.to - 2,
            };
          },
          JSXElement(e) {
            let t = e.firstChild;
            if (!t || t.name == "JSXSelfClosingTag") return null;
            let r = e.lastChild;
            return {
              from: t.to,
              to: r.type.isError ? e.to : r.from,
            };
          },
          "JSXSelfClosingTag JSXOpenTag"(e) {
            var t;
            let r = (t = e.firstChild) === null || t === void 0 ? void 0 : t.nextSibling,
              n = e.lastChild;
            return !r || r.type.isError
              ? null
              : {
                  from: r.to,
                  to: n.type.isError ? e.to : n.from,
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
      indentOnInput: /^\s*(?:case |default:|\{|\}|<\/)$/,
      wordChars: "$",
    },
  }),
  jsxSublanguage = {
    test: (e) => /^JSX/.test(e.name),
    facet: language.defineLanguageFacet({
      commentTokens: {
        block: {
          open: "{/*",
          close: "*/}",
        },
      },
    }),
  },
  typescriptLanguage = javascriptLanguage.configure(
    {
      dialect: "ts",
    },
    "typescript",
  ),
  jsxLanguage = javascriptLanguage.configure({
    dialect: "jsx",
    props: [language.sublanguageProp.add((e) => (e.isTop ? [jsxSublanguage] : void 0))],
  }),
  tsxLanguage = javascriptLanguage.configure(
    {
      dialect: "jsx ts",
      props: [language.sublanguageProp.add((e) => (e.isTop ? [jsxSublanguage] : void 0))],
    },
    "typescript",
  );
let kwCompletion = (e) => ({
  label: e,
  type: "keyword",
});
const keywords =
    "break case const continue default delete export extends false finally in instanceof let new return static super switch this throw true typeof var yield"
      .split(" ")
      .map(kwCompletion),
  typescriptKeywords = keywords.concat(
    ["declare", "implements", "private", "protected", "public"].map(kwCompletion),
  );
function javascript(e = {}) {
  let t = e.jsx
      ? e.typescript
        ? tsxLanguage
        : jsxLanguage
      : e.typescript
        ? typescriptLanguage
        : javascriptLanguage,
    r = e.typescript
      ? typescriptSnippets.concat(typescriptKeywords)
      : snippets.concat(keywords);
  return new language.LanguageSupport(t, [
    javascriptLanguage.data.of({
      autocomplete: autocomplete.ifNotIn(dontComplete, autocomplete.completeFromList(r)),
    }),
    javascriptLanguage.data.of({
      autocomplete: localCompletionSource,
    }),
    e.jsx ? autoCloseTags : [],
  ]);
}
function findOpenTag(e) {
  for (;;) {
    if (e.name == "JSXOpenTag" || e.name == "JSXSelfClosingTag" || e.name == "JSXFragmentTag")
      return e;
    if (e.name == "JSXEscape" || !e.parent) return null;
    e = e.parent;
  }
}
function elementName(e, t, r = e.length) {
  for (let n = t?.firstChild; n; n = n.nextSibling)
    if (
      n.name == "JSXIdentifier" ||
      n.name == "JSXBuiltin" ||
      n.name == "JSXNamespacedName" ||
      n.name == "JSXMemberExpression"
    )
      return e.sliceString(n.from, Math.min(n.to, r));
  return "";
}
const android = typeof navigator == "object" && /Android\b/.test(navigator.userAgent),
  autoCloseTags = view.EditorView.inputHandler.of((e, t, r, n, o) => {
    if (
      (android ? e.composing : e.compositionStarted) ||
      e.state.readOnly ||
      t != r ||
      (n != ">" && n != "/") ||
      !javascriptLanguage.isActiveAt(e.state, t, -1)
    )
      return !1;
    let i = o(),
      { state: a } = i,
      l = a.changeByRange((p) => {
        var u;
        let { head: s } = p,
          c = language.syntaxTree(a).resolveInner(s - 1, -1),
          f;
        if (
          (c.name == "JSXStartTag" && (c = c.parent),
          !(a.doc.sliceString(s - 1, s) != n || (c.name == "JSXAttributeValue" && c.to > s)))
        ) {
          if (n == ">" && c.name == "JSXFragmentTag")
            return {
              range: p,
              changes: {
                from: s,
                insert: "</>",
              },
            };
          if (n == "/" && c.name == "JSXStartCloseTag") {
            let m = c.parent,
              d = m.parent;
            if (
              d &&
              m.from == s - 2 &&
              ((f = elementName(a.doc, d.firstChild, s)) ||
                ((u = d.firstChild) === null || u === void 0 ? void 0 : u.name) ==
                  "JSXFragmentTag")
            ) {
              let g = `${f}>`;
              return {
                range: state.EditorSelection.cursor(s + g.length, -1),
                changes: {
                  from: s,
                  insert: g,
                },
              };
            }
          } else if (n == ">") {
            let m = findOpenTag(c);
            if (
              m &&
              m.name == "JSXOpenTag" &&
              !/^\/?>|^<\//.test(a.doc.sliceString(s, s + 2)) &&
              (f = elementName(a.doc, m, s))
            )
              return {
                range: p,
                changes: {
                  from: s,
                  insert: `</${f}>`,
                },
              };
          }
        }
        return {
          range: p,
        };
      });
    return l.changes.empty
      ? !1
      : (e.dispatch([
          i,
          a.update(l, {
            userEvent: "input.complete",
            scrollIntoView: !0,
          }),
        ]),
        !0);
  });
function esLint(e, t) {
  return (
    t ||
      ((t = {
        parserOptions: {
          ecmaVersion: 2019,
          sourceType: "module",
        },
        env: {
          browser: !0,
          node: !0,
          es6: !0,
          es2015: !0,
          es2017: !0,
          es2020: !0,
        },
        rules: {},
      }),
      e.getRules().forEach((r, n) => {
        var o;
        !((o = r.meta.docs) === null || o === void 0) && o.recommended && (t.rules[n] = 2);
      })),
    (r) => {
      let { state: n } = r,
        o = [];
      for (let { from: i, to: a } of javascriptLanguage.findRegions(n)) {
        let l = n.doc.lineAt(i),
          p = {
            line: l.number - 1,
            col: i - l.from,
            pos: i,
          };
        for (let u of e.verify(n.sliceDoc(i, a), t)) o.push(translateDiagnostic(u, n.doc, p));
      }
      return o;
    }
  );
}
function mapPos(e, t, r, n) {
  return r.line(e + n.line).from + t + (e == 1 ? n.col - 1 : -1);
}
function translateDiagnostic(e, t, r) {
  let n = mapPos(e.line, e.column, t, r),
    o = {
      from: n,
      to: e.endLine != null && e.endColumn != 1 ? mapPos(e.endLine, e.endColumn, t, r) : n,
      message: e.message,
      source: e.ruleId ? "eslint:" + e.ruleId : "eslint",
      severity: e.severity == 1 ? "warning" : "error",
    };
  if (e.fix) {
    let { range: i, text: a } = e.fix,
      l = i[0] + r.pos - n,
      p = i[1] + r.pos - n;
    o.actions = [
      {
        name: "fix",
        apply(u, s) {
          u.dispatch({
            changes: {
              from: s + l,
              to: s + p,
              insert: a,
            },
            scrollIntoView: !0,
          });
        },
      },
    ];
  }
  return o;
}
((exports.autoCloseTags = autoCloseTags),
  (exports.completionPath = completionPath),
  (exports.esLint = esLint),
  (exports.javascript = javascript),
  (exports.javascriptLanguage = javascriptLanguage),
  (exports.jsxLanguage = jsxLanguage),
  (exports.localCompletionSource = localCompletionSource),
  (exports.scopeCompletionSource = scopeCompletionSource),
  (exports.snippets = snippets),
  (exports.tsxLanguage = tsxLanguage),
  (exports.typescriptLanguage = typescriptLanguage),
  (exports.typescriptSnippets = typescriptSnippets));
