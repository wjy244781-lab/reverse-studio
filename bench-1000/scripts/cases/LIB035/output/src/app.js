"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0,
});
function wordRegexp(e) {
  return new RegExp("^((" + e.join(")|(") + "))\\b");
}
var singleOperators = /[\^@!\|<>#~\.\*\-\+\\/,=]/,
  doubleOperators = /(<-)|(:=)|(=<)|(>=)|(<=)|(<:)|(>:)|(=:)|(\\=)|(\\=:)|(!!)|(==)|(::)/,
  tripleOperators = /(:::)|(\.\.\.)|(=<:)|(>=:)/,
  middle = [
    "in",
    "then",
    "else",
    "of",
    "elseof",
    "elsecase",
    "elseif",
    "catch",
    "finally",
    "with",
    "require",
    "prepare",
    "import",
    "export",
    "define",
    "do",
  ],
  end = ["end"],
  atoms = wordRegexp(["true", "false", "nil", "unit"]),
  commonKeywords = wordRegexp([
    "andthen",
    "at",
    "attr",
    "declare",
    "feat",
    "from",
    "lex",
    "mod",
    "div",
    "mode",
    "orelse",
    "parser",
    "prod",
    "prop",
    "scanner",
    "self",
    "syn",
    "token",
  ]),
  openingKeywords = wordRegexp([
    "local",
    "proc",
    "fun",
    "case",
    "class",
    "if",
    "cond",
    "or",
    "dis",
    "choice",
    "not",
    "thread",
    "try",
    "raise",
    "lock",
    "for",
    "suchthat",
    "meth",
    "functor",
  ]),
  middleKeywords = wordRegexp(middle),
  endKeywords = wordRegexp(end);
function tokenBase(e, n) {
  if (e.eatSpace()) return null;
  if (e.match(/[{}]/)) return "bracket";
  if (e.match("[]")) return "keyword";
  if (e.match(tripleOperators) || e.match(doubleOperators)) return "operator";
  if (e.match(atoms)) return "atom";
  var t = e.match(openingKeywords);
  if (t)
    return (
      n.doInCurrentLine ? (n.doInCurrentLine = !1) : n.currentIndent++,
      t[0] == "proc" || t[0] == "fun"
        ? (n.tokenize = tokenFunProc)
        : t[0] == "class"
          ? (n.tokenize = tokenClass)
          : t[0] == "meth" && (n.tokenize = tokenMeth),
      "keyword"
    );
  if (e.match(middleKeywords) || e.match(commonKeywords)) return "keyword";
  if (e.match(endKeywords)) return (n.currentIndent--, "keyword");
  var r = e.next();
  if (r == '"' || r == "'") return ((n.tokenize = tokenString(r)), n.tokenize(e, n));
  if (/[~\d]/.test(r)) {
    if (r == "~")
      if (/^[0-9]/.test(e.peek())) {
        if (
          (e.next() == "0" && e.match(/^[xX][0-9a-fA-F]+/)) ||
          e.match(/^[0-9]*(\.[0-9]+)?([eE][~+]?[0-9]+)?/)
        )
          return "number";
      } else return null;
    return (r == "0" && e.match(/^[xX][0-9a-fA-F]+/)) ||
      e.match(/^[0-9]*(\.[0-9]+)?([eE][~+]?[0-9]+)?/)
      ? "number"
      : null;
  }
  return r == "%"
    ? (e.skipToEnd(), "comment")
    : r == "/" && e.eat("*")
      ? ((n.tokenize = tokenComment), tokenComment(e, n))
      : singleOperators.test(r)
        ? "operator"
        : (e.eatWhile(/\w/), "variable");
}
function tokenClass(e, n) {
  return e.eatSpace()
    ? null
    : (e.match(/([A-Z][A-Za-z0-9_]*)|(`.+`)/), (n.tokenize = tokenBase), "type");
}
function tokenMeth(e, n) {
  return e.eatSpace()
    ? null
    : (e.match(/([a-zA-Z][A-Za-z0-9_]*)|(`.+`)/), (n.tokenize = tokenBase), "def");
}
function tokenFunProc(e, n) {
  return e.eatSpace()
    ? null
    : !n.hasPassedFirstStage && e.eat("{")
      ? ((n.hasPassedFirstStage = !0), "bracket")
      : n.hasPassedFirstStage
        ? (e.match(/([A-Z][A-Za-z0-9_]*)|(`.+`)|\$/),
          (n.hasPassedFirstStage = !1),
          (n.tokenize = tokenBase),
          "def")
        : ((n.tokenize = tokenBase), null);
}
function tokenComment(e, n) {
  for (var t = !1, r; (r = e.next());) {
    if (r == "/" && t) {
      n.tokenize = tokenBase;
      break;
    }
    t = r == "*";
  }
  return "comment";
}
function tokenString(e) {
  return function (n, t) {
    for (var r = !1, i, o = !1; (i = n.next()) != null;) {
      if (i == e && !r) {
        o = !0;
        break;
      }
      r = !r && i == "\\";
    }
    return ((o || !r) && (t.tokenize = tokenBase), "string");
  };
}
function buildElectricInputRegEx() {
  var e = middle.concat(end);
  return new RegExp("[\\[\\]]|(" + e.join("|") + ")$");
}
const oz = {
  name: "oz",
  startState: function () {
    return {
      tokenize: tokenBase,
      currentIndent: 0,
      doInCurrentLine: !1,
      hasPassedFirstStage: !1,
    };
  },
  token: function (e, n) {
    return (e.sol() && (n.doInCurrentLine = 0), n.tokenize(e, n));
  },
  indent: function (e, n, t) {
    var r = n.replace(/^\s+|\s+$/g, "");
    return r.match(endKeywords) || r.match(middleKeywords) || r.match(/(\[])/)
      ? t.unit * (e.currentIndent - 1)
      : e.currentIndent < 0
        ? 0
        : e.currentIndent * t.unit;
  },
  languageData: {
    indentOnInut: buildElectricInputRegEx(),
    commentTokens: {
      line: "%",
      block: {
        open: "/*",
        close: "*/",
      },
    },
  },
};
exports.oz = oz;
