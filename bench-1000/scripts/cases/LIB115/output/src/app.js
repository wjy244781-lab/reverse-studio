"use strict";

var common = require("@lezer/common");
let nextTagID = 0;
class Tag {
  constructor(e, i, n, a) {
    ((this.name = e),
      (this.set = i),
      (this.base = n),
      (this.modified = a),
      (this.id = nextTagID++));
  }
  toString() {
    let { name: e } = this;
    for (let i of this.modified) i.name && (e = `${i.name}(${e})`);
    return e;
  }
  static define(e, i) {
    let n = typeof e == "string" ? e : "?";
    if ((e instanceof Tag && (i = e), i?.base))
      throw new Error("Can not derive from a modified tag");
    let a = new Tag(n, [], null, []);
    if ((a.set.push(a), i)) for (let l of i.set) a.set.push(l);
    return a;
  }
  static defineModifier(e) {
    let i = new Modifier(e);
    return (n) =>
      n.modified.indexOf(i) > -1
        ? n
        : Modifier.get(
            n.base || n,
            n.modified.concat(i).sort((a, l) => a.id - l.id),
          );
  }
}
let nextModifierID = 0;
class Modifier {
  constructor(e) {
    ((this.name = e), (this.instances = []), (this.id = nextModifierID++));
  }
  static get(e, i) {
    if (!i.length) return e;
    let n = i[0].instances.find((o) => o.base == e && sameArray(i, o.modified));
    if (n) return n;
    let a = [],
      l = new Tag(e.name, a, e, i);
    for (let o of i) o.instances.push(l);
    let h = powerSet(i);
    for (let o of e.set) if (!o.modified.length) for (let f of h) a.push(Modifier.get(o, f));
    return l;
  }
}
function sameArray(s, e) {
  return s.length == e.length && s.every((i, n) => i == e[n]);
}
function powerSet(s) {
  let e = [[]];
  for (let i = 0; i < s.length; i++)
    for (let n = 0, a = e.length; n < a; n++) e.push(e[n].concat(s[i]));
  return e.sort((i, n) => n.length - i.length);
}
function styleTags(s) {
  let e = Object.create(null);
  for (let i in s) {
    let n = s[i];
    Array.isArray(n) || (n = [n]);
    for (let a of i.split(" "))
      if (a) {
        let l = [],
          h = 2,
          o = a;
        for (let c = 0; ;) {
          if (o == "..." && c > 0 && c + 3 == a.length) {
            h = 1;
            break;
          }
          let g = /^"(?:[^"\\]|\\.)*?"|[^\/!]+/.exec(o);
          if (!g) throw new RangeError("Invalid path: " + a);
          if (
            (l.push(g[0] == "*" ? "" : g[0][0] == '"' ? JSON.parse(g[0]) : g[0]),
            (c += g[0].length),
            c == a.length)
          )
            break;
          let d = a[c++];
          if (c == a.length && d == "!") {
            h = 0;
            break;
          }
          if (d != "/") throw new RangeError("Invalid path: " + a);
          o = a.slice(c);
        }
        let f = l.length - 1,
          r = l[f];
        if (!r) throw new RangeError("Invalid path: " + a);
        let p = new Rule(n, h, f > 0 ? l.slice(0, f) : null);
        e[r] = p.sort(e[r]);
      }
  }
  return ruleNodeProp.add(e);
}
const ruleNodeProp = new common.NodeProp({
  combine(s, e) {
    let i, n, a;
    for (; s || e;) {
      if (
        (!s || (e && s.depth <= e.depth) ? ((a = e), (e = e.next)) : ((a = s), (s = s.next)),
        i && i.mode == a.mode && !a.context && !i.context)
      )
        continue;
      let l = new Rule(a.tags, a.mode, a.context);
      (i ? (i.next = l) : (n = l), (i = l));
    }
    return n;
  },
});
class Rule {
  constructor(e, i, n, a) {
    ((this.tags = e), (this.mode = i), (this.context = n), (this.next = a));
  }
  get opaque() {
    return this.mode == 0;
  }
  get inherit() {
    return this.mode == 1;
  }
  sort(e) {
    return !e || e.depth < this.depth
      ? ((this.next = e), this)
      : ((e.next = this.sort(e.next)), e);
  }
  get depth() {
    return this.context ? this.context.length : 0;
  }
}
Rule.empty = new Rule([], 2, null);
function tagHighlighter(s, e) {
  let i = Object.create(null);
  for (let l of s)
    if (!Array.isArray(l.tag)) i[l.tag.id] = l.class;
    else for (let h of l.tag) i[h.id] = l.class;
  let { scope: n, all: a = null } = e || {};
  return {
    style: (l) => {
      let h = a;
      for (let o of l)
        for (let f of o.set) {
          let r = i[f.id];
          if (r) {
            h = h ? h + " " + r : r;
            break;
          }
        }
      return h;
    },
    scope: n,
  };
}
function highlightTags(s, e) {
  let i = null;
  for (let n of s) {
    let a = n.style(e);
    a && (i = i ? i + " " + a : a);
  }
  return i;
}
function highlightTree(s, e, i, n = 0, a = s.length) {
  let l = new HighlightBuilder(n, Array.isArray(e) ? e : [e], i);
  (l.highlightRange(s.cursor(), n, a, "", l.highlighters), l.flush(a));
}
function highlightCode(s, e, i, n, a, l = 0, h = s.length) {
  let o = l;
  function f(r, p) {
    if (!(r <= o)) {
      for (let c = s.slice(o, r), g = 0; ;) {
        let d = c.indexOf(
            `
`,
            g,
          ),
          y = d < 0 ? c.length : d;
        if ((y > g && n(c.slice(g, y), p), d < 0)) break;
        (a(), (g = d + 1));
      }
      o = r;
    }
  }
  (highlightTree(
    e,
    i,
    (r, p, c) => {
      (f(r, ""), f(p, c));
    },
    l,
    h,
  ),
    f(h, ""));
}
class HighlightBuilder {
  constructor(e, i, n) {
    ((this.at = e), (this.highlighters = i), (this.span = n), (this.class = ""));
  }
  startSpan(e, i) {
    i != this.class && (this.flush(e), e > this.at && (this.at = e), (this.class = i));
  }
  flush(e) {
    e > this.at && this.class && this.span(this.at, e, this.class);
  }
  highlightRange(e, i, n, a, l) {
    let { type: h, from: o, to: f } = e;
    if (o >= n || f <= i) return;
    h.isTop && (l = this.highlighters.filter((d) => !d.scope || d.scope(h)));
    let r = a,
      p = getStyleTags(e) || Rule.empty,
      c = highlightTags(l, p.tags);
    if (
      (c && (r && (r += " "), (r += c), p.mode == 1 && (a += (a ? " " : "") + c)),
      this.startSpan(Math.max(i, o), r),
      p.opaque)
    )
      return;
    let g = e.tree && e.tree.prop(common.NodeProp.mounted);
    if (g && g.overlay) {
      let d = e.node.enter(g.overlay[0].from + o, 1),
        y = this.highlighters.filter((m) => !m.scope || m.scope(g.tree.type)),
        b = e.firstChild();
      for (let m = 0, u = o; ; m++) {
        let k = m < g.overlay.length ? g.overlay[m] : null,
          N = k ? k.from + o : f,
          w = Math.max(i, u),
          x = Math.min(n, N);
        if (w < x && b)
          for (
            ;
            e.from < x &&
            (this.highlightRange(e, w, x, a, l),
            this.startSpan(Math.min(x, e.to), r),
            !(e.to >= N || !e.nextSibling()));
          );
        if (!k || N > n) break;
        ((u = k.to + o),
          u > i &&
            (this.highlightRange(d.cursor(), Math.max(i, k.from + o), Math.min(n, u), "", y),
            this.startSpan(Math.min(n, u), r)));
      }
      b && e.parent();
    } else if (e.firstChild()) {
      g && (a = "");
      do
        if (!(e.to <= i)) {
          if (e.from >= n) break;
          (this.highlightRange(e, i, n, a, l), this.startSpan(Math.min(n, e.to), r));
        }
      while (e.nextSibling());
      e.parent();
    }
  }
}
function getStyleTags(s) {
  let e = s.type.prop(ruleNodeProp);
  for (; e && e.context && !s.matchContext(e.context);) e = e.next;
  return e || null;
}
const t = Tag.define,
  comment = t(),
  name = t(),
  typeName = t(name),
  propertyName = t(name),
  literal = t(),
  string = t(literal),
  number = t(literal),
  content = t(),
  heading = t(content),
  keyword = t(),
  operator = t(),
  punctuation = t(),
  bracket = t(punctuation),
  meta = t(),
  tags = {
    comment,
    lineComment: t(comment),
    blockComment: t(comment),
    docComment: t(comment),
    name,
    variableName: t(name),
    typeName,
    tagName: t(typeName),
    propertyName,
    attributeName: t(propertyName),
    className: t(name),
    labelName: t(name),
    namespace: t(name),
    macroName: t(name),
    literal,
    string,
    docString: t(string),
    character: t(string),
    attributeValue: t(string),
    number,
    integer: t(number),
    float: t(number),
    bool: t(literal),
    regexp: t(literal),
    escape: t(literal),
    color: t(literal),
    url: t(literal),
    keyword,
    self: t(keyword),
    null: t(keyword),
    atom: t(keyword),
    unit: t(keyword),
    modifier: t(keyword),
    operatorKeyword: t(keyword),
    controlKeyword: t(keyword),
    definitionKeyword: t(keyword),
    moduleKeyword: t(keyword),
    operator,
    derefOperator: t(operator),
    arithmeticOperator: t(operator),
    logicOperator: t(operator),
    bitwiseOperator: t(operator),
    compareOperator: t(operator),
    updateOperator: t(operator),
    definitionOperator: t(operator),
    typeOperator: t(operator),
    controlOperator: t(operator),
    punctuation,
    separator: t(punctuation),
    bracket,
    angleBracket: t(bracket),
    squareBracket: t(bracket),
    paren: t(bracket),
    brace: t(bracket),
    content,
    heading,
    heading1: t(heading),
    heading2: t(heading),
    heading3: t(heading),
    heading4: t(heading),
    heading5: t(heading),
    heading6: t(heading),
    contentSeparator: t(content),
    list: t(content),
    quote: t(content),
    emphasis: t(content),
    strong: t(content),
    link: t(content),
    monospace: t(content),
    strikethrough: t(content),
    inserted: t(),
    deleted: t(),
    changed: t(),
    invalid: t(),
    meta,
    documentMeta: t(meta),
    annotation: t(meta),
    processingInstruction: t(meta),
    definition: Tag.defineModifier("definition"),
    constant: Tag.defineModifier("constant"),
    function: Tag.defineModifier("function"),
    standard: Tag.defineModifier("standard"),
    local: Tag.defineModifier("local"),
    special: Tag.defineModifier("special"),
  };
for (let s in tags) {
  let e = tags[s];
  e instanceof Tag && (e.name = s);
}
const classHighlighter = tagHighlighter([
  {
    tag: tags.link,
    class: "tok-link",
  },
  {
    tag: tags.heading,
    class: "tok-heading",
  },
  {
    tag: tags.emphasis,
    class: "tok-emphasis",
  },
  {
    tag: tags.strong,
    class: "tok-strong",
  },
  {
    tag: tags.keyword,
    class: "tok-keyword",
  },
  {
    tag: tags.atom,
    class: "tok-atom",
  },
  {
    tag: tags.bool,
    class: "tok-bool",
  },
  {
    tag: tags.url,
    class: "tok-url",
  },
  {
    tag: tags.labelName,
    class: "tok-labelName",
  },
  {
    tag: tags.inserted,
    class: "tok-inserted",
  },
  {
    tag: tags.deleted,
    class: "tok-deleted",
  },
  {
    tag: tags.literal,
    class: "tok-literal",
  },
  {
    tag: tags.string,
    class: "tok-string",
  },
  {
    tag: tags.number,
    class: "tok-number",
  },
  {
    tag: [tags.regexp, tags.escape, tags.special(tags.string)],
    class: "tok-string2",
  },
  {
    tag: tags.variableName,
    class: "tok-variableName",
  },
  {
    tag: tags.local(tags.variableName),
    class: "tok-variableName tok-local",
  },
  {
    tag: tags.definition(tags.variableName),
    class: "tok-variableName tok-definition",
  },
  {
    tag: tags.special(tags.variableName),
    class: "tok-variableName2",
  },
  {
    tag: tags.definition(tags.propertyName),
    class: "tok-propertyName tok-definition",
  },
  {
    tag: tags.typeName,
    class: "tok-typeName",
  },
  {
    tag: tags.namespace,
    class: "tok-namespace",
  },
  {
    tag: tags.className,
    class: "tok-className",
  },
  {
    tag: tags.macroName,
    class: "tok-macroName",
  },
  {
    tag: tags.propertyName,
    class: "tok-propertyName",
  },
  {
    tag: tags.operator,
    class: "tok-operator",
  },
  {
    tag: tags.comment,
    class: "tok-comment",
  },
  {
    tag: tags.meta,
    class: "tok-meta",
  },
  {
    tag: tags.invalid,
    class: "tok-invalid",
  },
  {
    tag: tags.punctuation,
    class: "tok-punctuation",
  },
]);
((exports.Tag = Tag),
  (exports.classHighlighter = classHighlighter),
  (exports.getStyleTags = getStyleTags),
  (exports.highlightCode = highlightCode),
  (exports.highlightTree = highlightTree),
  (exports.styleTags = styleTags),
  (exports.tagHighlighter = tagHighlighter),
  (exports.tags = tags));
