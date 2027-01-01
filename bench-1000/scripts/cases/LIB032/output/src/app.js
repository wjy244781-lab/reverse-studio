"use strict";

var yaml$1 = require("@lezer/yaml"),
  language = require("@codemirror/language"),
  common = require("@lezer/common"),
  highlight = require("@lezer/highlight"),
  lr = require("@lezer/lr");
const parser = lr.LRParser.deserialize({
    version: 14,
    states:
      "!vOQOPOOO]OPO'#C_OhOPO'#C^OOOO'#Cc'#CcOpOPO'#CaQOOOOOO{OPOOOOOO'#Cb'#CbO!WOPO'#C`O!`OPO,58xOOOO-E6a-E6aOOOO-E6`-E6`OOOO'#C_'#C_OOOO1G.d1G.d",
    stateData: "!h~OXPOYROWTP~OWVXXRXYRX~OYVOXSP~OXROYROWTX~OXROYROWTP~OYVOXSX~OX[O~OXY~",
    goto: "vWPPX[beioRUOQQOR]XRXQTTOUQWQRZWSSOURYS",
    nodeNames: "⚠ Document Frontmatter DashLine FrontmatterContent Body",
    maxTerm: 10,
    skippedNodes: [0],
    repeatNodeCount: 2,
    tokenData:
      "$z~RXOYnYZ!^Z]n]^!^^}n}!O!i!O;'Sn;'S;=`!c<%lOn~qXOYnYZ!^Z]n]^!^^;'Sn;'S;=`!c<%l~n~On~~!^~!cOY~~!fP;=`<%ln~!lZOYnYZ!^Z]n]^!^^}n}!O#_!O;'Sn;'S;=`!c<%l~n~On~~!^~#bZOYnYZ!^Z]n]^!^^}n}!O$T!O;'Sn;'S;=`!c<%l~n~On~~!^~$WXOYnYZ$sZ]n]^$s^;'Sn;'S;=`!c<%l~n~On~~$s~$zOX~Y~",
    tokenizers: [0],
    topRules: {
      Document: [0, 1],
    },
    tokenPrec: 67,
  }),
  yamlLanguage = language.LRLanguage.define({
    name: "yaml",
    parser: yaml$1.parser.configure({
      dialect: "coreSchema",
      props: [
        language.indentNodeProp.add({
          Stream: (n) => {
            for (let e = n.node.resolve(n.pos, -1); e && e.to >= n.pos; e = e.parent) {
              if (e.name == "BlockLiteralContent" && e.from < e.to) return n.baseIndentFor(e);
              if (e.name == "BlockLiteral") return n.baseIndentFor(e) + n.unit;
              if (e.name == "BlockSequence" || e.name == "BlockMapping")
                return n.column(e.firstChild.from, 1);
              if (e.name == "QuotedLiteral") return null;
              if (e.name == "Literal") {
                let r = n.column(e.from, 1);
                if (r == n.lineIndent(e.from, 1)) return r;
                if (e.to > n.pos) return null;
              }
            }
            return null;
          },
          FlowMapping: language.delimitedIndent({
            closing: "}",
          }),
          FlowSequence: language.delimitedIndent({
            closing: "]",
          }),
        }),
        language.foldNodeProp.add({
          "FlowMapping FlowSequence": language.foldInside,
          "Item Pair BlockLiteral": (n, e) => ({
            from: e.doc.lineAt(n.from).to,
            to: n.to,
          }),
        }),
      ],
    }),
    languageData: {
      commentTokens: {
        line: "#",
      },
      indentOnInput: /^\s*[\]\}]$/,
    },
  });
function yaml() {
  return new language.LanguageSupport(yamlLanguage);
}
const frontmatterLanguage = language.LRLanguage.define({
  name: "yaml-frontmatter",
  parser: parser.configure({
    props: [
      highlight.styleTags({
        DashLine: highlight.tags.meta,
      }),
    ],
  }),
});
function yamlFrontmatter(n) {
  let { language: e, support: r } =
    n.content instanceof language.LanguageSupport
      ? n.content
      : {
          language: n.content,
          support: [],
        };
  return new language.LanguageSupport(
    frontmatterLanguage.configure({
      wrap: common.parseMixed((t) =>
        t.name == "FrontmatterContent"
          ? {
              parser: yamlLanguage.parser,
            }
          : t.name == "Body"
            ? {
                parser: e.parser,
              }
            : null,
      ),
    }),
    r,
  );
}
((exports.yaml = yaml),
  (exports.yamlFrontmatter = yamlFrontmatter),
  (exports.yamlLanguage = yamlLanguage));
