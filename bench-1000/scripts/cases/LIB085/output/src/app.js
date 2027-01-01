"use strict";

var html$1 = require("@lezer/html"),
  langCss = require("@codemirror/lang-css"),
  langJavascript = require("@codemirror/lang-javascript"),
  view = require("@codemirror/view"),
  state = require("@codemirror/state"),
  language = require("@codemirror/language");
const Targets = ["_blank", "_self", "_top", "_parent"],
  Charsets = ["ascii", "utf-8", "utf-16", "latin1", "latin1"],
  Methods = ["get", "post", "put", "delete"],
  Encs = ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"],
  Bool = ["true", "false"],
  S = {},
  Tags = {
    a: {
      attrs: {
        href: null,
        ping: null,
        type: null,
        media: null,
        target: Targets,
        hreflang: null,
      },
    },
    abbr: S,
    address: S,
    area: {
      attrs: {
        alt: null,
        coords: null,
        href: null,
        target: null,
        ping: null,
        media: null,
        hreflang: null,
        type: null,
        shape: ["default", "rect", "circle", "poly"],
      },
    },
    article: S,
    aside: S,
    audio: {
      attrs: {
        src: null,
        mediagroup: null,
        crossorigin: ["anonymous", "use-credentials"],
        preload: ["none", "metadata", "auto"],
        autoplay: ["autoplay"],
        loop: ["loop"],
        controls: ["controls"],
      },
    },
    b: S,
    base: {
      attrs: {
        href: null,
        target: Targets,
      },
    },
    bdi: S,
    bdo: S,
    blockquote: {
      attrs: {
        cite: null,
      },
    },
    body: S,
    br: S,
    button: {
      attrs: {
        form: null,
        formaction: null,
        name: null,
        value: null,
        autofocus: ["autofocus"],
        disabled: ["autofocus"],
        formenctype: Encs,
        formmethod: Methods,
        formnovalidate: ["novalidate"],
        formtarget: Targets,
        type: ["submit", "reset", "button"],
      },
    },
    canvas: {
      attrs: {
        width: null,
        height: null,
      },
    },
    caption: S,
    center: S,
    cite: S,
    code: S,
    col: {
      attrs: {
        span: null,
      },
    },
    colgroup: {
      attrs: {
        span: null,
      },
    },
    command: {
      attrs: {
        type: ["command", "checkbox", "radio"],
        label: null,
        icon: null,
        radiogroup: null,
        command: null,
        title: null,
        disabled: ["disabled"],
        checked: ["checked"],
      },
    },
    data: {
      attrs: {
        value: null,
      },
    },
    datagrid: {
      attrs: {
        disabled: ["disabled"],
        multiple: ["multiple"],
      },
    },
    datalist: {
      attrs: {
        data: null,
      },
    },
    dd: S,
    del: {
      attrs: {
        cite: null,
        datetime: null,
      },
    },
    details: {
      attrs: {
        open: ["open"],
      },
    },
    dfn: S,
    div: S,
    dl: S,
    dt: S,
    em: S,
    embed: {
      attrs: {
        src: null,
        type: null,
        width: null,
        height: null,
      },
    },
    eventsource: {
      attrs: {
        src: null,
      },
    },
    fieldset: {
      attrs: {
        disabled: ["disabled"],
        form: null,
        name: null,
      },
    },
    figcaption: S,
    figure: S,
    footer: S,
    form: {
      attrs: {
        action: null,
        name: null,
        "accept-charset": Charsets,
        autocomplete: ["on", "off"],
        enctype: Encs,
        method: Methods,
        novalidate: ["novalidate"],
        target: Targets,
      },
    },
    h1: S,
    h2: S,
    h3: S,
    h4: S,
    h5: S,
    h6: S,
    head: {
      children: ["title", "base", "link", "style", "meta", "script", "noscript", "command"],
    },
    header: S,
    hgroup: S,
    hr: S,
    html: {
      attrs: {
        manifest: null,
      },
    },
    i: S,
    iframe: {
      attrs: {
        src: null,
        srcdoc: null,
        name: null,
        width: null,
        height: null,
        sandbox: [
          "allow-top-navigation",
          "allow-same-origin",
          "allow-forms",
          "allow-scripts",
        ],
        seamless: ["seamless"],
      },
    },
    img: {
      attrs: {
        alt: null,
        src: null,
        ismap: null,
        usemap: null,
        width: null,
        height: null,
        crossorigin: ["anonymous", "use-credentials"],
      },
    },
    input: {
      attrs: {
        alt: null,
        dirname: null,
        form: null,
        formaction: null,
        height: null,
        list: null,
        max: null,
        maxlength: null,
        min: null,
        name: null,
        pattern: null,
        placeholder: null,
        size: null,
        src: null,
        step: null,
        value: null,
        width: null,
        accept: ["audio/*", "video/*", "image/*"],
        autocomplete: ["on", "off"],
        autofocus: ["autofocus"],
        checked: ["checked"],
        disabled: ["disabled"],
        formenctype: Encs,
        formmethod: Methods,
        formnovalidate: ["novalidate"],
        formtarget: Targets,
        multiple: ["multiple"],
        readonly: ["readonly"],
        required: ["required"],
        type: [
          "hidden",
          "text",
          "search",
          "tel",
          "url",
          "email",
          "password",
          "datetime",
          "date",
          "month",
          "week",
          "time",
          "datetime-local",
          "number",
          "range",
          "color",
          "checkbox",
          "radio",
          "file",
          "submit",
          "image",
          "reset",
          "button",
        ],
      },
    },
    ins: {
      attrs: {
        cite: null,
        datetime: null,
      },
    },
    kbd: S,
    keygen: {
      attrs: {
        challenge: null,
        form: null,
        name: null,
        autofocus: ["autofocus"],
        disabled: ["disabled"],
        keytype: ["RSA"],
      },
    },
    label: {
      attrs: {
        for: null,
        form: null,
      },
    },
    legend: S,
    li: {
      attrs: {
        value: null,
      },
    },
    link: {
      attrs: {
        href: null,
        type: null,
        hreflang: null,
        media: null,
        sizes: ["all", "16x16", "16x16 32x32", "16x16 32x32 64x64"],
      },
    },
    map: {
      attrs: {
        name: null,
      },
    },
    mark: S,
    menu: {
      attrs: {
        label: null,
        type: ["list", "context", "toolbar"],
      },
    },
    meta: {
      attrs: {
        content: null,
        charset: Charsets,
        name: [
          "viewport",
          "application-name",
          "author",
          "description",
          "generator",
          "keywords",
        ],
        "http-equiv": ["content-language", "content-type", "default-style", "refresh"],
      },
    },
    meter: {
      attrs: {
        value: null,
        min: null,
        low: null,
        high: null,
        max: null,
        optimum: null,
      },
    },
    nav: S,
    noscript: S,
    object: {
      attrs: {
        data: null,
        type: null,
        name: null,
        usemap: null,
        form: null,
        width: null,
        height: null,
        typemustmatch: ["typemustmatch"],
      },
    },
    ol: {
      attrs: {
        reversed: ["reversed"],
        start: null,
        type: ["1", "a", "A", "i", "I"],
      },
      children: ["li", "script", "template", "ul", "ol"],
    },
    optgroup: {
      attrs: {
        disabled: ["disabled"],
        label: null,
      },
    },
    option: {
      attrs: {
        disabled: ["disabled"],
        label: null,
        selected: ["selected"],
        value: null,
      },
    },
    output: {
      attrs: {
        for: null,
        form: null,
        name: null,
      },
    },
    p: S,
    param: {
      attrs: {
        name: null,
        value: null,
      },
    },
    pre: S,
    progress: {
      attrs: {
        value: null,
        max: null,
      },
    },
    q: {
      attrs: {
        cite: null,
      },
    },
    rp: S,
    rt: S,
    ruby: S,
    samp: S,
    script: {
      attrs: {
        type: ["text/javascript"],
        src: null,
        async: ["async"],
        defer: ["defer"],
        charset: Charsets,
      },
    },
    section: S,
    select: {
      attrs: {
        form: null,
        name: null,
        size: null,
        autofocus: ["autofocus"],
        disabled: ["disabled"],
        multiple: ["multiple"],
      },
    },
    slot: {
      attrs: {
        name: null,
      },
    },
    small: S,
    source: {
      attrs: {
        src: null,
        type: null,
        media: null,
      },
    },
    span: S,
    strong: S,
    style: {
      attrs: {
        type: ["text/css"],
        media: null,
        scoped: null,
      },
    },
    sub: S,
    summary: S,
    sup: S,
    table: S,
    tbody: S,
    td: {
      attrs: {
        colspan: null,
        rowspan: null,
        headers: null,
      },
    },
    template: S,
    textarea: {
      attrs: {
        dirname: null,
        form: null,
        maxlength: null,
        name: null,
        placeholder: null,
        rows: null,
        cols: null,
        autofocus: ["autofocus"],
        disabled: ["disabled"],
        readonly: ["readonly"],
        required: ["required"],
        wrap: ["soft", "hard"],
      },
    },
    tfoot: S,
    th: {
      attrs: {
        colspan: null,
        rowspan: null,
        headers: null,
        scope: ["row", "col", "rowgroup", "colgroup"],
      },
    },
    thead: S,
    time: {
      attrs: {
        datetime: null,
      },
    },
    title: S,
    tr: S,
    track: {
      attrs: {
        src: null,
        label: null,
        default: null,
        kind: ["subtitles", "captions", "descriptions", "chapters", "metadata"],
        srclang: null,
      },
    },
    ul: {
      children: ["li", "script", "template", "ul", "ol"],
    },
    var: S,
    video: {
      attrs: {
        src: null,
        poster: null,
        width: null,
        height: null,
        crossorigin: ["anonymous", "use-credentials"],
        preload: ["auto", "metadata", "none"],
        autoplay: ["autoplay"],
        mediagroup: ["movie"],
        muted: ["muted"],
        controls: ["controls"],
      },
    },
    wbr: S,
  },
  GlobalAttrs = {
    accesskey: null,
    class: null,
    contenteditable: Bool,
    contextmenu: null,
    dir: ["ltr", "rtl", "auto"],
    draggable: ["true", "false", "auto"],
    dropzone: ["copy", "move", "link", "string:", "file:"],
    hidden: ["hidden"],
    id: null,
    inert: ["inert"],
    itemid: null,
    itemprop: null,
    itemref: null,
    itemscope: ["itemscope"],
    itemtype: null,
    lang: [
      "ar",
      "bn",
      "de",
      "en-GB",
      "en-US",
      "es",
      "fr",
      "hi",
      "id",
      "ja",
      "pa",
      "pt",
      "ru",
      "tr",
      "zh",
    ],
    spellcheck: Bool,
    autocorrect: Bool,
    autocapitalize: Bool,
    style: null,
    tabindex: null,
    title: null,
    translate: ["yes", "no"],
    rel: [
      "stylesheet",
      "alternate",
      "author",
      "bookmark",
      "help",
      "license",
      "next",
      "nofollow",
      "noreferrer",
      "prefetch",
      "prev",
      "search",
      "tag",
    ],
    role: "alert application article banner button cell checkbox complementary contentinfo dialog document feed figure form grid gridcell heading img list listbox listitem main navigation region row rowgroup search switch tab table tabpanel textbox timer".split(
      " ",
    ),
    "aria-activedescendant": null,
    "aria-atomic": Bool,
    "aria-autocomplete": ["inline", "list", "both", "none"],
    "aria-busy": Bool,
    "aria-checked": ["true", "false", "mixed", "undefined"],
    "aria-controls": null,
    "aria-describedby": null,
    "aria-disabled": Bool,
    "aria-dropeffect": null,
    "aria-expanded": ["true", "false", "undefined"],
    "aria-flowto": null,
    "aria-grabbed": ["true", "false", "undefined"],
    "aria-haspopup": Bool,
    "aria-hidden": Bool,
    "aria-invalid": ["true", "false", "grammar", "spelling"],
    "aria-label": null,
    "aria-labelledby": null,
    "aria-level": null,
    "aria-live": ["off", "polite", "assertive"],
    "aria-multiline": Bool,
    "aria-multiselectable": Bool,
    "aria-owns": null,
    "aria-posinset": null,
    "aria-pressed": ["true", "false", "mixed", "undefined"],
    "aria-readonly": Bool,
    "aria-relevant": null,
    "aria-required": Bool,
    "aria-selected": ["true", "false", "undefined"],
    "aria-setsize": null,
    "aria-sort": ["ascending", "descending", "none", "other"],
    "aria-valuemax": null,
    "aria-valuemin": null,
    "aria-valuenow": null,
    "aria-valuetext": null,
  },
  eventAttributes =
    "beforeunload copy cut dragstart dragover dragleave dragenter dragend drag paste focus blur change click load mousedown mouseenter mouseleave mouseup keydown keyup resize scroll unload"
      .split(" ")
      .map((e) => "on" + e);
for (let e of eventAttributes) GlobalAttrs[e] = null;
class Schema {
  constructor(a, n) {
    ((this.tags = {
      ...Tags,
      ...a,
    }),
      (this.globalAttrs = {
        ...GlobalAttrs,
        ...n,
      }),
      (this.allTags = Object.keys(this.tags)),
      (this.globalAttrNames = Object.keys(this.globalAttrs)));
  }
}
Schema.default = new Schema();
function elementName(e, a, n = e.length) {
  if (!a) return "";
  let l = a.firstChild,
    t = l && l.getChild("TagName");
  return t ? e.sliceString(t.from, Math.min(t.to, n)) : "";
}
function findParentElement(e, a = !1) {
  for (; e; e = e.parent)
    if (e.name == "Element")
      if (a) a = !1;
      else return e;
  return null;
}
function allowedChildren(e, a, n) {
  let l = n.tags[elementName(e, findParentElement(a))];
  return l?.children || n.allTags;
}
function openTags(e, a) {
  let n = [];
  for (let l = findParentElement(a); l && !l.type.isTop; l = findParentElement(l.parent)) {
    let t = elementName(e, l);
    if (t && l.lastChild.name == "CloseTag") break;
    t && n.indexOf(t) < 0 && (a.name == "EndTag" || a.from >= l.firstChild.to) && n.push(t);
  }
  return n;
}
const identifier = /^[:\-\.\w\u00b7-\uffff]*$/;
function completeTag(e, a, n, l, t) {
  let o = /\s*>/.test(e.sliceDoc(t, t + 5)) ? "" : ">",
    r = findParentElement(n, n.name == "StartTag" || n.name == "TagName");
  return {
    from: l,
    to: t,
    options: allowedChildren(e.doc, r, a)
      .map((u) => ({
        label: u,
        type: "type",
      }))
      .concat(
        openTags(e.doc, n).map((u, i) => ({
          label: "/" + u,
          apply: "/" + u + o,
          type: "type",
          boost: 99 - i,
        })),
      ),
    validFor: /^\/?[:\-\.\w\u00b7-\uffff]*$/,
  };
}
function completeCloseTag(e, a, n, l) {
  let t = /\s*>/.test(e.sliceDoc(l, l + 5)) ? "" : ">";
  return {
    from: n,
    to: l,
    options: openTags(e.doc, a).map((o, r) => ({
      label: o,
      apply: o + t,
      type: "type",
      boost: 99 - r,
    })),
    validFor: identifier,
  };
}
function completeStartTag(e, a, n, l) {
  let t = [],
    o = 0;
  for (let r of allowedChildren(e.doc, n, a))
    t.push({
      label: "<" + r,
      type: "type",
    });
  for (let r of openTags(e.doc, n))
    t.push({
      label: "</" + r + ">",
      type: "type",
      boost: 99 - o++,
    });
  return {
    from: l,
    to: l,
    options: t,
    validFor: /^<\/?[:\-\.\w\u00b7-\uffff]*$/,
  };
}
function completeAttrName(e, a, n, l, t) {
  let o = findParentElement(n),
    r = o ? a.tags[elementName(e.doc, o)] : null,
    u = r && r.attrs ? Object.keys(r.attrs) : [],
    i =
      r && r.globalAttrs === !1
        ? u
        : u.length
          ? u.concat(a.globalAttrNames)
          : a.globalAttrNames;
  return {
    from: l,
    to: t,
    options: i.map((p) => ({
      label: p,
      type: "property",
    })),
    validFor: identifier,
  };
}
function completeAttrValue(e, a, n, l, t) {
  var o;
  let r = (o = n.parent) === null || o === void 0 ? void 0 : o.getChild("AttributeName"),
    u = [],
    i;
  if (r) {
    let p = e.sliceDoc(r.from, r.to),
      f = a.globalAttrs[p];
    if (!f) {
      let s = findParentElement(n),
        d = s ? a.tags[elementName(e.doc, s)] : null;
      f = d?.attrs && d.attrs[p];
    }
    if (f) {
      let s = e.sliceDoc(l, t).toLowerCase(),
        d = '"',
        c = '"';
      /^['"]/.test(s)
        ? ((i = s[0] == '"' ? /^[^"]*$/ : /^[^']*$/),
          (d = ""),
          (c = e.sliceDoc(t, t + 1) == s[0] ? "" : s[0]),
          (s = s.slice(1)),
          l++)
        : (i = /^[^\s<>='"]*$/);
      for (let m of f)
        u.push({
          label: m,
          apply: d + m + c,
          type: "constant",
        });
    }
  }
  return {
    from: l,
    to: t,
    options: u,
    validFor: i,
  };
}
function htmlCompletionFor(e, a) {
  let { state: n, pos: l } = a,
    t = language.syntaxTree(n).resolveInner(l, -1),
    o = t.resolve(l);
  for (let r = l, u; o == t && (u = t.childBefore(r));) {
    let i = u.lastChild;
    if (!i || !i.type.isError || i.from < i.to) break;
    ((o = t = u), (r = i.from));
  }
  return t.name == "TagName"
    ? t.parent && /CloseTag$/.test(t.parent.name)
      ? completeCloseTag(n, t, t.from, l)
      : completeTag(n, e, t, t.from, l)
    : t.name == "StartTag" || t.name == "IncompleteTag"
      ? completeTag(n, e, t, l, l)
      : t.name == "StartCloseTag" || t.name == "IncompleteCloseTag"
        ? completeCloseTag(n, t, l, l)
        : t.name == "OpenTag" || t.name == "SelfClosingTag" || t.name == "AttributeName"
          ? completeAttrName(n, e, t, t.name == "AttributeName" ? t.from : l, l)
          : t.name == "Is" || t.name == "AttributeValue" || t.name == "UnquotedAttributeValue"
            ? completeAttrValue(n, e, t, t.name == "Is" ? l : t.from, l)
            : a.explicit && (o.name == "Element" || o.name == "Text" || o.name == "Document")
              ? completeStartTag(n, e, t, l)
              : null;
}
function htmlCompletionSource(e) {
  return htmlCompletionFor(Schema.default, e);
}
function htmlCompletionSourceWith(e) {
  let { extraTags: a, extraGlobalAttributes: n } = e,
    l = n || a ? new Schema(a, n) : Schema.default;
  return (t) => htmlCompletionFor(l, t);
}
const jsonParser = langJavascript.javascriptLanguage.parser.configure({
    top: "SingleExpression",
  }),
  defaultNesting = [
    {
      tag: "script",
      attrs: (e) => e.type == "text/typescript" || e.lang == "ts",
      parser: langJavascript.typescriptLanguage.parser,
    },
    {
      tag: "script",
      attrs: (e) => e.type == "text/babel" || e.type == "text/jsx",
      parser: langJavascript.jsxLanguage.parser,
    },
    {
      tag: "script",
      attrs: (e) => e.type == "text/typescript-jsx",
      parser: langJavascript.tsxLanguage.parser,
    },
    {
      tag: "script",
      attrs(e) {
        return /^(importmap|speculationrules|application\/(.+\+)?json)$/i.test(e.type);
      },
      parser: jsonParser,
    },
    {
      tag: "script",
      attrs(e) {
        return (
          !e.type ||
          /^(?:text|application)\/(?:x-)?(?:java|ecma)script$|^module$|^$/i.test(e.type)
        );
      },
      parser: langJavascript.javascriptLanguage.parser,
    },
    {
      tag: "style",
      attrs(e) {
        return (
          (!e.lang || e.lang == "css") &&
          (!e.type || /^(text\/)?(x-)?(stylesheet|css)$/i.test(e.type))
        );
      },
      parser: langCss.cssLanguage.parser,
    },
  ],
  defaultAttrs = [
    {
      name: "style",
      parser: langCss.cssLanguage.parser.configure({
        top: "Styles",
      }),
    },
  ].concat(
    eventAttributes.map((e) => ({
      name: e,
      parser: langJavascript.javascriptLanguage.parser,
    })),
  ),
  htmlPlain = language.LRLanguage.define({
    name: "html",
    parser: html$1.parser.configure({
      props: [
        language.indentNodeProp.add({
          Element(e) {
            let a = /^(\s*)(<\/)?/.exec(e.textAfter);
            return e.node.to <= e.pos + a[0].length
              ? e.continue()
              : e.lineIndent(e.node.from) + (a[2] ? 0 : e.unit);
          },
          "OpenTag CloseTag SelfClosingTag"(e) {
            return e.column(e.node.from) + e.unit;
          },
          Document(e) {
            if (e.pos + /\s*/.exec(e.textAfter)[0].length < e.node.to) return e.continue();
            let a = null,
              n;
            for (let l = e.node; ;) {
              let t = l.lastChild;
              if (!t || t.name != "Element" || t.to != l.to) break;
              a = l = t;
            }
            return a &&
              !((n = a.lastChild) && (n.name == "CloseTag" || n.name == "SelfClosingTag"))
              ? e.lineIndent(a.from) + e.unit
              : null;
          },
        }),
        language.foldNodeProp.add({
          Element(e) {
            let a = e.firstChild,
              n = e.lastChild;
            return !a || a.name != "OpenTag"
              ? null
              : {
                  from: a.to,
                  to: n.name == "CloseTag" ? n.from : e.to,
                };
          },
        }),
        language.bracketMatchingHandle.add({
          "OpenTag CloseTag": (e) => e.getChild("TagName"),
        }),
      ],
    }),
    languageData: {
      commentTokens: {
        block: {
          open: "<!--",
          close: "-->",
        },
      },
      indentOnInput: /^\s*<\/\w+\W$/,
      wordChars: "-_",
    },
  }),
  htmlLanguage = htmlPlain.configure({
    wrap: html$1.configureNesting(defaultNesting, defaultAttrs),
  });
function html(e = {}) {
  let a = "",
    n;
  (e.matchClosingTags === !1 && (a = "noMatch"),
    e.selfClosingTags === !0 && (a = (a ? a + " " : "") + "selfClosing"),
    ((e.nestedLanguages && e.nestedLanguages.length) ||
      (e.nestedAttributes && e.nestedAttributes.length)) &&
      (n = html$1.configureNesting(
        (e.nestedLanguages || []).concat(defaultNesting),
        (e.nestedAttributes || []).concat(defaultAttrs),
      )));
  let l = n
    ? htmlPlain.configure({
        wrap: n,
        dialect: a,
      })
    : a
      ? htmlLanguage.configure({
          dialect: a,
        })
      : htmlLanguage;
  return new language.LanguageSupport(l, [
    htmlLanguage.data.of({
      autocomplete: htmlCompletionSourceWith(e),
    }),
    e.autoCloseTags !== !1 ? autoCloseTags : [],
    langJavascript.javascript().support,
    langCss.css().support,
  ]);
}
const selfClosers = new Set(
  "area base br col command embed frame hr img input keygen link meta param source track wbr menuitem".split(
    " ",
  ),
);
function isClosed(e, a, n) {
  for (var l; ;) {
    if (((l = a.lastChild) === null || l === void 0 ? void 0 : l.name) != "CloseTag")
      return !1;
    let t = a.parent;
    if (!t || elementName(e, t) != n) return !0;
    a = t;
  }
}
const autoCloseTags = view.EditorView.inputHandler.of((e, a, n, l, t) => {
  if (
    e.composing ||
    e.state.readOnly ||
    a != n ||
    (l != ">" && l != "/") ||
    !htmlLanguage.isActiveAt(e.state, a, -1)
  )
    return !1;
  let o = t(),
    { state: r } = o,
    u = r.changeByRange((i) => {
      var p;
      let f = r.doc.sliceString(i.from - 1, i.to) == l,
        { head: s } = i,
        d = language.syntaxTree(r).resolveInner(s, -1),
        c;
      if (f && l == ">" && d.name == "EndTag") {
        let m = d.parent;
        if (
          (c = elementName(r.doc, m.parent, s)) &&
          !selfClosers.has(c) &&
          !isClosed(r.doc, m.parent, c)
        ) {
          let h = s + (r.doc.sliceString(s, s + 1) === ">" ? 1 : 0),
            g = `</${c}>`;
          return {
            range: i,
            changes: {
              from: s,
              to: h,
              insert: g,
            },
          };
        }
      } else if (f && l == "/" && d.name == "IncompleteCloseTag") {
        let m = d.parent;
        if (
          d.from == s - 2 &&
          ((p = m.lastChild) === null || p === void 0 ? void 0 : p.name) != "CloseTag" &&
          (c = elementName(r.doc, m, s)) &&
          !selfClosers.has(c)
        ) {
          let h = s + (r.doc.sliceString(s, s + 1) === ">" ? 1 : 0),
            g = `${c}>`;
          return {
            range: state.EditorSelection.cursor(s + g.length, -1),
            changes: {
              from: s,
              to: h,
              insert: g,
            },
          };
        }
      }
      return {
        range: i,
      };
    });
  return u.changes.empty
    ? !1
    : (e.dispatch([
        o,
        r.update(u, {
          userEvent: "input.complete",
          scrollIntoView: !0,
        }),
      ]),
      !0);
});
((exports.autoCloseTags = autoCloseTags),
  (exports.html = html),
  (exports.htmlCompletionSource = htmlCompletionSource),
  (exports.htmlCompletionSourceWith = htmlCompletionSourceWith),
  (exports.htmlLanguage = htmlLanguage));
