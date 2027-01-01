"use strict";

var python$1 = require("@lezer/python"),
  language = require("@codemirror/language"),
  common = require("@lezer/common"),
  autocomplete = require("@codemirror/autocomplete");
const cache = new common.NodeWeakMap(),
  ScopeNodes = new Set([
    "Script",
    "Body",
    "FunctionDefinition",
    "ClassDefinition",
    "LambdaExpression",
    "ForStatement",
    "MatchClause",
  ]);
function defID(e) {
  return (r, t, n) => {
    if (n) return !1;
    let o = r.node.getChild("VariableName");
    return (o && t(o, e), !0);
  };
}
const gatherCompletions = {
  FunctionDefinition: defID("function"),
  ClassDefinition: defID("class"),
  ForStatement(e, r, t) {
    if (t) {
      for (let n = e.node.firstChild; n; n = n.nextSibling)
        if (n.name == "VariableName") r(n, "variable");
        else if (n.name == "in") break;
    }
  },
  ImportStatement(e, r) {
    var t, n;
    let { node: o } = e,
      a = ((t = o.firstChild) === null || t === void 0 ? void 0 : t.name) == "from";
    for (let i = o.getChild("import"); i; i = i.nextSibling)
      i.name == "VariableName" &&
        ((n = i.nextSibling) === null || n === void 0 ? void 0 : n.name) != "as" &&
        r(i, a ? "variable" : "namespace");
  },
  AssignStatement(e, r) {
    for (let t = e.node.firstChild; t; t = t.nextSibling)
      if (t.name == "VariableName") r(t, "variable");
      else if (t.name == ":" || t.name == "AssignOp") break;
  },
  ParamList(e, r) {
    for (let t = null, n = e.node.firstChild; n; n = n.nextSibling)
      (n.name == "VariableName" && (!t || !/\*|AssignOp/.test(t.name)) && r(n, "variable"),
        (t = n));
  },
  CapturePattern: defID("variable"),
  AsPattern: defID("variable"),
  __proto__: null,
};
function getScope(e, r) {
  let t = cache.get(r);
  if (t) return t;
  let n = [],
    o = !0;
  function a(i, l) {
    let s = e.sliceString(i.from, i.to);
    n.push({
      label: s,
      type: l,
    });
  }
  return (
    r.cursor(common.IterMode.IncludeAnonymous).iterate((i) => {
      if (i.name) {
        let l = gatherCompletions[i.name];
        if ((l && l(i, a, o)) || (!o && ScopeNodes.has(i.name))) return !1;
        o = !1;
      } else if (i.to - i.from > 8192) {
        for (let l of getScope(e, i.node)) n.push(l);
        return !1;
      }
    }),
    cache.set(r, n),
    n
  );
}
const Identifier = /^[\w\xa1-\uffff][\w\d\xa1-\uffff]*$/,
  dontComplete = ["String", "FormatString", "Comment", "PropertyName"];
function localCompletionSource(e) {
  let r = language.syntaxTree(e.state).resolveInner(e.pos, -1);
  if (dontComplete.indexOf(r.name) > -1) return null;
  let t =
    r.name == "VariableName" ||
    (r.to - r.from < 20 && Identifier.test(e.state.sliceDoc(r.from, r.to)));
  if (!t && !e.explicit) return null;
  let n = [];
  for (let o = r; o; o = o.parent)
    ScopeNodes.has(o.name) && (n = n.concat(getScope(e.state.doc, o)));
  return {
    options: n,
    from: t ? r.from : e.pos,
    validFor: Identifier,
  };
}
const globals = [
    "__annotations__",
    "__builtins__",
    "__debug__",
    "__doc__",
    "__import__",
    "__name__",
    "__loader__",
    "__package__",
    "__spec__",
    "False",
    "None",
    "True",
  ]
    .map((e) => ({
      label: e,
      type: "constant",
    }))
    .concat(
      [
        "ArithmeticError",
        "AssertionError",
        "AttributeError",
        "BaseException",
        "BlockingIOError",
        "BrokenPipeError",
        "BufferError",
        "BytesWarning",
        "ChildProcessError",
        "ConnectionAbortedError",
        "ConnectionError",
        "ConnectionRefusedError",
        "ConnectionResetError",
        "DeprecationWarning",
        "EOFError",
        "Ellipsis",
        "EncodingWarning",
        "EnvironmentError",
        "Exception",
        "FileExistsError",
        "FileNotFoundError",
        "FloatingPointError",
        "FutureWarning",
        "GeneratorExit",
        "IOError",
        "ImportError",
        "ImportWarning",
        "IndentationError",
        "IndexError",
        "InterruptedError",
        "IsADirectoryError",
        "KeyError",
        "KeyboardInterrupt",
        "LookupError",
        "MemoryError",
        "ModuleNotFoundError",
        "NameError",
        "NotADirectoryError",
        "NotImplemented",
        "NotImplementedError",
        "OSError",
        "OverflowError",
        "PendingDeprecationWarning",
        "PermissionError",
        "ProcessLookupError",
        "RecursionError",
        "ReferenceError",
        "ResourceWarning",
        "RuntimeError",
        "RuntimeWarning",
        "StopAsyncIteration",
        "StopIteration",
        "SyntaxError",
        "SyntaxWarning",
        "SystemError",
        "SystemExit",
        "TabError",
        "TimeoutError",
        "TypeError",
        "UnboundLocalError",
        "UnicodeDecodeError",
        "UnicodeEncodeError",
        "UnicodeError",
        "UnicodeTranslateError",
        "UnicodeWarning",
        "UserWarning",
        "ValueError",
        "Warning",
        "ZeroDivisionError",
      ].map((e) => ({
        label: e,
        type: "type",
      })),
    )
    .concat(
      [
        "bool",
        "bytearray",
        "bytes",
        "classmethod",
        "complex",
        "float",
        "frozenset",
        "int",
        "list",
        "map",
        "memoryview",
        "object",
        "range",
        "set",
        "staticmethod",
        "str",
        "super",
        "tuple",
        "type",
      ].map((e) => ({
        label: e,
        type: "class",
      })),
    )
    .concat(
      [
        "abs",
        "aiter",
        "all",
        "anext",
        "any",
        "ascii",
        "bin",
        "breakpoint",
        "callable",
        "chr",
        "compile",
        "delattr",
        "dict",
        "dir",
        "divmod",
        "enumerate",
        "eval",
        "exec",
        "exit",
        "filter",
        "format",
        "getattr",
        "globals",
        "hasattr",
        "hash",
        "help",
        "hex",
        "id",
        "input",
        "isinstance",
        "issubclass",
        "iter",
        "len",
        "license",
        "locals",
        "max",
        "min",
        "next",
        "oct",
        "open",
        "ord",
        "pow",
        "print",
        "property",
        "quit",
        "repr",
        "reversed",
        "round",
        "setattr",
        "slice",
        "sorted",
        "sum",
        "vars",
        "zip",
      ].map((e) => ({
        label: e,
        type: "function",
      })),
    ),
  snippets = [
    autocomplete.snippetCompletion("def ${name}(${params}):\n	${}", {
      label: "def",
      detail: "function",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("for ${name} in ${collection}:\n	${}", {
      label: "for",
      detail: "loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("while ${}:\n	${}", {
      label: "while",
      detail: "loop",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("try:\n	${}\nexcept ${error}:\n	${}", {
      label: "try",
      detail: "/ except block",
      type: "keyword",
    }),
    autocomplete.snippetCompletion(
      `if \${}:
	
`,
      {
        label: "if",
        detail: "block",
        type: "keyword",
      },
    ),
    autocomplete.snippetCompletion("if ${}:\n	${}\nelse:\n	${}", {
      label: "if",
      detail: "/ else block",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("class ${name}:\n	def __init__(self, ${params}):\n			${}", {
      label: "class",
      detail: "definition",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("import ${module}", {
      label: "import",
      detail: "statement",
      type: "keyword",
    }),
    autocomplete.snippetCompletion("from ${module} import ${names}", {
      label: "from",
      detail: "import",
      type: "keyword",
    }),
  ],
  globalCompletion = autocomplete.ifNotIn(
    dontComplete,
    autocomplete.completeFromList(globals.concat(snippets)),
  );
function innerBody(e) {
  let { node: r, pos: t } = e,
    n = e.lineIndent(t, -1),
    o = null;
  for (;;) {
    let a = r.childBefore(t);
    if (a) {
      if (a.name == "Comment") t = a.from;
      else if (a.name == "Body" || a.name == "MatchBody")
        (e.baseIndentFor(a) + e.unit <= n && (o = a), (r = a));
      else if (a.name == "MatchClause") r = a;
      else if (a.type.is("Statement")) r = a;
      else break;
    } else break;
  }
  return o;
}
function indentBody(e, r) {
  let t = e.baseIndentFor(r),
    n = e.lineAt(e.pos, -1),
    o = n.from + n.text.length;
  return (/^\s*($|#)/.test(n.text) &&
    e.node.to < o + 100 &&
    !/\S/.test(e.state.sliceDoc(o, e.node.to)) &&
    e.lineIndent(e.pos, -1) <= t) ||
    (/^\s*(else:|elif |except |finally:|case\s+[^=:]+:)/.test(e.textAfter) &&
      e.lineIndent(e.pos, -1) > t)
    ? null
    : t + e.unit;
}
const pythonLanguage = language.LRLanguage.define({
  name: "python",
  parser: python$1.parser.configure({
    props: [
      language.indentNodeProp.add({
        Body: (e) => {
          var r;
          let t = (/^\s*(#|$)/.test(e.textAfter) && innerBody(e)) || e.node;
          return (r = indentBody(e, t)) !== null && r !== void 0 ? r : e.continue();
        },
        MatchBody: (e) => {
          var r;
          let t = innerBody(e);
          return (r = indentBody(e, t || e.node)) !== null && r !== void 0 ? r : e.continue();
        },
        IfStatement: (e) =>
          /^\s*(else:|elif )/.test(e.textAfter) ? e.baseIndent : e.continue(),
        "ForStatement WhileStatement": (e) =>
          /^\s*else:/.test(e.textAfter) ? e.baseIndent : e.continue(),
        TryStatement: (e) =>
          /^\s*(except[ :]|finally:|else:)/.test(e.textAfter) ? e.baseIndent : e.continue(),
        MatchStatement: (e) =>
          /^\s*case /.test(e.textAfter) ? e.baseIndent + e.unit : e.continue(),
        "TupleExpression ComprehensionExpression ParamList ArgList ParenthesizedExpression":
          language.delimitedIndent({
            closing: ")",
          }),
        "DictionaryExpression DictionaryComprehensionExpression SetExpression SetComprehensionExpression":
          language.delimitedIndent({
            closing: "}",
          }),
        "ArrayExpression ArrayComprehensionExpression": language.delimitedIndent({
          closing: "]",
        }),
        MemberExpression: (e) => e.baseIndent + e.unit,
        "String FormatString": () => null,
        Script: (e) => {
          var r;
          let t = innerBody(e);
          return (r = t && indentBody(e, t)) !== null && r !== void 0 ? r : e.continue();
        },
      }),
      language.foldNodeProp.add({
        "ArrayExpression DictionaryExpression SetExpression TupleExpression":
          language.foldInside,
        Body: (e, r) => ({
          from: e.from + 1,
          to: e.to - (e.to == r.doc.length ? 0 : 1),
        }),
        "String FormatString": (e, r) => ({
          from: r.doc.lineAt(e.from).to,
          to: e.to,
        }),
      }),
    ],
  }),
  languageData: {
    closeBrackets: {
      brackets: ["(", "[", "{", "'", '"', "'''", '"""'],
      stringPrefixes: [
        "f",
        "fr",
        "rf",
        "r",
        "u",
        "b",
        "br",
        "rb",
        "F",
        "FR",
        "RF",
        "R",
        "U",
        "B",
        "BR",
        "RB",
      ],
    },
    commentTokens: {
      line: "#",
    },
    indentOnInput: /^\s*([\}\]\)]|else:|elif |except |finally:|case\s+[^:]*:?)$/,
  },
});
function python() {
  return new language.LanguageSupport(pythonLanguage, [
    pythonLanguage.data.of({
      autocomplete: localCompletionSource,
    }),
    pythonLanguage.data.of({
      autocomplete: globalCompletion,
    }),
  ]);
}
((exports.globalCompletion = globalCompletion),
  (exports.localCompletionSource = localCompletionSource),
  (exports.python = python),
  (exports.pythonLanguage = pythonLanguage));
