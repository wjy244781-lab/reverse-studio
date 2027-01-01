import { parser as d } from "@lezer/java";
import {
  LRLanguage as l,
  indentNodeProp as c,
  flatIndent as s,
  continuedIndent as t,
  delimitedIndent as i,
  foldNodeProp as m,
  foldInside as u,
  LanguageSupport as f,
} from "@codemirror/language";
const o = l.define({
  name: "java",
  parser: d.configure({
    props: [
      c.add({
        IfStatement: t({
          except: /^\s*({|else\b)/,
        }),
        TryStatement: t({
          except: /^\s*({|catch|finally)\b/,
        }),
        LabeledStatement: s,
        SwitchBlock: (e) => {
          let n = e.textAfter,
            a = /^\s*\}/.test(n),
            r = /^\s*(case|default)\b/.test(n);
          return e.baseIndent + (a ? 0 : r ? 1 : 2) * e.unit;
        },
        Block: i({
          closing: "}",
        }),
        BlockComment: () => null,
        Statement: t({
          except: /^{/,
        }),
      }),
      m.add({
        "Block SwitchBlock ClassBody ElementValueArrayInitializer ModuleBody EnumBody ConstructorBody RecordBody InterfaceBody ArrayInitializer":
          u,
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
    commentTokens: {
      line: "//",
      block: {
        open: "/*",
        close: "*/",
      },
    },
    indentOnInput: /^\s*(?:case |default:|\{|\})$/,
  },
});
function p() {
  return new f(o);
}
export { p as java, o as javaLanguage };
