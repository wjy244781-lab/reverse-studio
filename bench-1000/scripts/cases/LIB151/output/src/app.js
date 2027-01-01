"use strict";

var common = require("@lezer/common"),
  highlight = require("@lezer/highlight");
class CompositeBlock {
  static create(e, s, r, n, i) {
    let o = (n + (n << 8) + e + (s << 4)) | 0;
    return new CompositeBlock(e, s, r, o, i, [], []);
  }
  constructor(e, s, r, n, i, o, a) {
    ((this.type = e),
      (this.value = s),
      (this.from = r),
      (this.hash = n),
      (this.end = i),
      (this.children = o),
      (this.positions = a),
      (this.blank = !1),
      (this.hashProp = [[common.NodeProp.contextHash, n]]));
  }
  addChild(e, s) {
    (e.prop(common.NodeProp.contextHash) != this.hash &&
      (e = new common.Tree(e.type, e.children, e.positions, e.length, this.hashProp)),
      this.children.push(e),
      this.positions.push(s));
  }
  toTree(e, s = this.end) {
    let r = this.children.length - 1;
    return (
      r >= 0 && (s = Math.max(s, this.positions[r] + this.children[r].length + this.from)),
      new common.Tree(
        e.types[this.type],
        this.children,
        this.positions,
        s - this.from,
      ).balance({
        makeTree: (n, i, o) => new common.Tree(common.NodeType.none, n, i, o, this.hashProp),
      })
    );
  }
}
var Type;
(function (t) {
  ((t[(t.Document = 1)] = "Document"),
    (t[(t.CodeBlock = 2)] = "CodeBlock"),
    (t[(t.FencedCode = 3)] = "FencedCode"),
    (t[(t.Blockquote = 4)] = "Blockquote"),
    (t[(t.HorizontalRule = 5)] = "HorizontalRule"),
    (t[(t.BulletList = 6)] = "BulletList"),
    (t[(t.OrderedList = 7)] = "OrderedList"),
    (t[(t.ListItem = 8)] = "ListItem"),
    (t[(t.ATXHeading1 = 9)] = "ATXHeading1"),
    (t[(t.ATXHeading2 = 10)] = "ATXHeading2"),
    (t[(t.ATXHeading3 = 11)] = "ATXHeading3"),
    (t[(t.ATXHeading4 = 12)] = "ATXHeading4"),
    (t[(t.ATXHeading5 = 13)] = "ATXHeading5"),
    (t[(t.ATXHeading6 = 14)] = "ATXHeading6"),
    (t[(t.SetextHeading1 = 15)] = "SetextHeading1"),
    (t[(t.SetextHeading2 = 16)] = "SetextHeading2"),
    (t[(t.HTMLBlock = 17)] = "HTMLBlock"),
    (t[(t.LinkReference = 18)] = "LinkReference"),
    (t[(t.Paragraph = 19)] = "Paragraph"),
    (t[(t.CommentBlock = 20)] = "CommentBlock"),
    (t[(t.ProcessingInstructionBlock = 21)] = "ProcessingInstructionBlock"),
    (t[(t.Escape = 22)] = "Escape"),
    (t[(t.Entity = 23)] = "Entity"),
    (t[(t.HardBreak = 24)] = "HardBreak"),
    (t[(t.Emphasis = 25)] = "Emphasis"),
    (t[(t.StrongEmphasis = 26)] = "StrongEmphasis"),
    (t[(t.Link = 27)] = "Link"),
    (t[(t.Image = 28)] = "Image"),
    (t[(t.InlineCode = 29)] = "InlineCode"),
    (t[(t.HTMLTag = 30)] = "HTMLTag"),
    (t[(t.Comment = 31)] = "Comment"),
    (t[(t.ProcessingInstruction = 32)] = "ProcessingInstruction"),
    (t[(t.Autolink = 33)] = "Autolink"),
    (t[(t.HeaderMark = 34)] = "HeaderMark"),
    (t[(t.QuoteMark = 35)] = "QuoteMark"),
    (t[(t.ListMark = 36)] = "ListMark"),
    (t[(t.LinkMark = 37)] = "LinkMark"),
    (t[(t.EmphasisMark = 38)] = "EmphasisMark"),
    (t[(t.CodeMark = 39)] = "CodeMark"),
    (t[(t.CodeText = 40)] = "CodeText"),
    (t[(t.CodeInfo = 41)] = "CodeInfo"),
    (t[(t.LinkTitle = 42)] = "LinkTitle"),
    (t[(t.LinkLabel = 43)] = "LinkLabel"),
    (t[(t.URL = 44)] = "URL"));
})(Type || (Type = {}));
class LeafBlock {
  constructor(e, s) {
    ((this.start = e), (this.content = s), (this.marks = []), (this.parsers = []));
  }
}
class Line {
  constructor() {
    ((this.text = ""),
      (this.baseIndent = 0),
      (this.basePos = 0),
      (this.depth = 0),
      (this.markers = []),
      (this.pos = 0),
      (this.indent = 0),
      (this.next = -1));
  }
  forward() {
    this.basePos > this.pos && this.forwardInner();
  }
  forwardInner() {
    let e = this.skipSpace(this.basePos);
    ((this.indent = this.countIndent(e, this.pos, this.indent)),
      (this.pos = e),
      (this.next = e == this.text.length ? -1 : this.text.charCodeAt(e)));
  }
  skipSpace(e) {
    return skipSpace(this.text, e);
  }
  reset(e) {
    for (
      this.text = e,
        this.baseIndent = this.basePos = this.pos = this.indent = 0,
        this.forwardInner(),
        this.depth = 1;
      this.markers.length;
    )
      this.markers.pop();
  }
  moveBase(e) {
    ((this.basePos = e), (this.baseIndent = this.countIndent(e, this.pos, this.indent)));
  }
  moveBaseColumn(e) {
    ((this.baseIndent = e), (this.basePos = this.findColumn(e)));
  }
  addMarker(e) {
    this.markers.push(e);
  }
  countIndent(e, s = 0, r = 0) {
    for (let n = s; n < e; n++) r += this.text.charCodeAt(n) == 9 ? 4 - (r % 4) : 1;
    return r;
  }
  findColumn(e) {
    let s = 0;
    for (let r = 0; s < this.text.length && r < e; s++)
      r += this.text.charCodeAt(s) == 9 ? 4 - (r % 4) : 1;
    return s;
  }
  scrub() {
    if (!this.baseIndent) return this.text;
    let e = "";
    for (let s = 0; s < this.basePos; s++) e += " ";
    return e + this.text.slice(this.basePos);
  }
}
function skipForList(t, e, s) {
  if (
    s.pos == s.text.length ||
    (t != e.block && s.indent >= e.stack[s.depth + 1].value + s.baseIndent)
  )
    return !0;
  if (s.indent >= s.baseIndent + 4) return !1;
  let r = (t.type == Type.OrderedList ? isOrderedList : isBulletList)(s, e, !1);
  return (
    r > 0 &&
    (t.type != Type.BulletList || isHorizontalRule(s, e, !1) < 0) &&
    s.text.charCodeAt(s.pos + r - 1) == t.value
  );
}
const DefaultSkipMarkup = {
  [Type.Blockquote](t, e, s) {
    return s.next != 62
      ? !1
      : (s.markers.push(elt(Type.QuoteMark, e.lineStart + s.pos, e.lineStart + s.pos + 1)),
        s.moveBase(s.pos + (space(s.text.charCodeAt(s.pos + 1)) ? 2 : 1)),
        (t.end = e.lineStart + s.text.length),
        !0);
  },
  [Type.ListItem](t, e, s) {
    if (s.next < 0) {
      if (t.blank) return !1;
    } else {
      if (s.indent < s.baseIndent + t.value) return !1;
      t.blank = !1;
    }
    return (s.moveBaseColumn(s.baseIndent + t.value), !0);
  },
  [Type.OrderedList]: skipForList,
  [Type.BulletList]: skipForList,
  [Type.Document]() {
    return !0;
  },
};
function space(t) {
  return t == 32 || t == 9 || t == 10 || t == 13;
}
function skipSpace(t, e = 0) {
  for (; e < t.length && space(t.charCodeAt(e));) e++;
  return e;
}
function skipSpaceBack(t, e, s) {
  for (; e > s && space(t.charCodeAt(e - 1));) e--;
  return e;
}
function isFencedCode(t) {
  if (t.next != 96 && t.next != 126) return -1;
  let e = t.pos + 1;
  for (; e < t.text.length && t.text.charCodeAt(e) == t.next;) e++;
  if (e < t.pos + 3) return -1;
  if (t.next == 96) {
    for (let s = e; s < t.text.length; s++) if (t.text.charCodeAt(s) == 96) return -1;
  }
  return e;
}
function isBlockquote(t) {
  return t.next != 62 ? -1 : t.text.charCodeAt(t.pos + 1) == 32 ? 2 : 1;
}
function isHorizontalRule(t, e, s) {
  if (t.next != 42 && t.next != 45 && t.next != 95) return -1;
  let r = 1;
  for (let n = t.pos + 1; n < t.text.length; n++) {
    let i = t.text.charCodeAt(n);
    if (i == t.next) r++;
    else if (!space(i)) return -1;
  }
  return (s &&
    t.next == 45 &&
    isSetextUnderline(t) > -1 &&
    t.depth == e.stack.length &&
    e.parser.leafBlockParsers.indexOf(DefaultLeafBlocks.SetextHeading) > -1) ||
    r < 3
    ? -1
    : 1;
}
function inList(t, e) {
  for (let s = t.stack.length - 1; s >= 0; s--) if (t.stack[s].type == e) return !0;
  return !1;
}
function isBulletList(t, e, s) {
  return (t.next == 45 || t.next == 43 || t.next == 42) &&
    (t.pos == t.text.length - 1 || space(t.text.charCodeAt(t.pos + 1))) &&
    (!s || inList(e, Type.BulletList) || t.skipSpace(t.pos + 2) < t.text.length)
    ? 1
    : -1;
}
function isOrderedList(t, e, s) {
  let r = t.pos,
    n = t.next;
  for (; n >= 48 && n <= 57;) {
    r++;
    if (r == t.text.length) return -1;
    n = t.text.charCodeAt(r);
  }
  return r == t.pos ||
    r > t.pos + 9 ||
    (n != 46 && n != 41) ||
    (r < t.text.length - 1 && !space(t.text.charCodeAt(r + 1))) ||
    (s &&
      !inList(e, Type.OrderedList) &&
      (t.skipSpace(r + 1) == t.text.length || r > t.pos + 1 || t.next != 49))
    ? -1
    : r + 1 - t.pos;
}
function isAtxHeading(t) {
  if (t.next != 35) return -1;
  let e = t.pos + 1;
  for (; e < t.text.length && t.text.charCodeAt(e) == 35;) e++;
  if (e < t.text.length && !space(t.text.charCodeAt(e))) return -1;
  let s = e - t.pos;
  return s > 6 ? -1 : s;
}
function isSetextUnderline(t) {
  if ((t.next != 45 && t.next != 61) || t.indent >= t.baseIndent + 4) return -1;
  let e = t.pos + 1;
  for (; e < t.text.length && t.text.charCodeAt(e) == t.next;) e++;
  let s = e;
  for (; e < t.text.length && space(t.text.charCodeAt(e));) e++;
  return e == t.text.length ? s : -1;
}
const EmptyLine = /^[ \t]*$/,
  CommentEnd = /-->/,
  ProcessingEnd = /\?>/,
  HTMLBlockStyle = [
    [/^<(?:script|pre|style|textarea)(?:\s|>|$)/i, /<\/(?:script|pre|style|textarea)>/i],
    [/^\s*<!--/, CommentEnd],
    [/^\s*<\?/, ProcessingEnd],
    [/^\s*<![A-Z]/, />/],
    [/^\s*<!\[CDATA\[/, /\]\]>/],
    [
      /^\s*<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)/i,
      EmptyLine,
    ],
    [
      /^\s*(?:<\/[a-z][\w-]*\s*>|<[a-z][\w-]*(\s+[a-z:_][\w-.]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*>)\s*$/i,
      EmptyLine,
    ],
  ];
function isHTMLBlock(t, e, s) {
  if (t.next != 60) return -1;
  let r = t.text.slice(t.pos);
  for (let n = 0, i = HTMLBlockStyle.length - (s ? 1 : 0); n < i; n++)
    if (HTMLBlockStyle[n][0].test(r)) return n;
  return -1;
}
function getListIndent(t, e) {
  let s = t.countIndent(e, t.pos, t.indent),
    r = t.skipSpace(e),
    n = t.countIndent(r, e, s);
  return n >= s + 5 || r == t.text.length ? s + 1 : n;
}
function addCodeText(t, e, s) {
  let r = t.length - 1;
  r >= 0 && t[r].to == e && t[r].type == Type.CodeText
    ? (t[r].to = s)
    : t.push(elt(Type.CodeText, e, s));
}
const DefaultBlockParsers = {
  LinkReference: void 0,
  IndentedCode(t, e) {
    let s = e.baseIndent + 4;
    if (e.indent < s) return !1;
    let r = e.findColumn(s),
      n = t.lineStart + r,
      i = t.lineStart + e.text.length,
      o = [],
      a = [];
    for (addCodeText(o, n, i); t.nextLine() && e.depth >= t.stack.length;)
      if (e.pos == e.text.length) {
        addCodeText(a, t.lineStart - 1, t.lineStart);
        for (let l of e.markers) a.push(l);
      } else {
        if (e.indent < s) break;
        {
          if (a.length) {
            for (let f of a)
              f.type == Type.CodeText ? addCodeText(o, f.from, f.to) : o.push(f);
            a = [];
          }
          addCodeText(o, t.lineStart - 1, t.lineStart);
          for (let f of e.markers) o.push(f);
          i = t.lineStart + e.text.length;
          let l = t.lineStart + e.findColumn(e.baseIndent + 4);
          l < i && addCodeText(o, l, i);
        }
      }
    return (
      a.length &&
        ((a = a.filter((l) => l.type != Type.CodeText)),
        a.length && (e.markers = a.concat(e.markers))),
      t.addNode(t.buffer.writeElements(o, -n).finish(Type.CodeBlock, i - n), n),
      !0
    );
  },
  FencedCode(t, e) {
    let s = isFencedCode(e);
    if (s < 0) return !1;
    let r = t.lineStart + e.pos,
      n = e.next,
      i = s - e.pos,
      o = e.skipSpace(s),
      a = skipSpaceBack(e.text, e.text.length, o),
      l = [elt(Type.CodeMark, r, r + i)];
    o < a && l.push(elt(Type.CodeInfo, t.lineStart + o, t.lineStart + a));
    for (let f = !0, d = !0, u = !1; t.nextLine() && e.depth >= t.stack.length; f = !1) {
      let h = e.pos;
      if (e.indent - e.baseIndent < 4)
        for (; h < e.text.length && e.text.charCodeAt(h) == n;) h++;
      if (h - e.pos >= i && e.skipSpace(h) == e.text.length) {
        for (let p of e.markers) l.push(p);
        (d && u && addCodeText(l, t.lineStart - 1, t.lineStart),
          l.push(elt(Type.CodeMark, t.lineStart + e.pos, t.lineStart + h)),
          t.nextLine());
        break;
      } else {
        ((u = !0), f || (addCodeText(l, t.lineStart - 1, t.lineStart), (d = !1)));
        for (let c of e.markers) l.push(c);
        let p = t.lineStart + e.basePos,
          g = t.lineStart + e.text.length;
        p < g && (addCodeText(l, p, g), (d = !1));
      }
    }
    return (
      t.addNode(
        t.buffer.writeElements(l, -r).finish(Type.FencedCode, t.prevLineEnd() - r),
        r,
      ),
      !0
    );
  },
  Blockquote(t, e) {
    let s = isBlockquote(e);
    return s < 0
      ? !1
      : (t.startContext(Type.Blockquote, e.pos),
        t.addNode(Type.QuoteMark, t.lineStart + e.pos, t.lineStart + e.pos + 1),
        e.moveBase(e.pos + s),
        null);
  },
  HorizontalRule(t, e) {
    if (isHorizontalRule(e, t, !1) < 0) return !1;
    let s = t.lineStart + e.pos;
    return (t.nextLine(), t.addNode(Type.HorizontalRule, s), !0);
  },
  BulletList(t, e) {
    let s = isBulletList(e, t, !1);
    if (s < 0) return !1;
    t.block.type != Type.BulletList && t.startContext(Type.BulletList, e.basePos, e.next);
    let r = getListIndent(e, e.pos + 1);
    return (
      t.startContext(Type.ListItem, e.basePos, r - e.baseIndent),
      t.addNode(Type.ListMark, t.lineStart + e.pos, t.lineStart + e.pos + s),
      e.moveBaseColumn(r),
      (t.block.blank = e.basePos == e.text.length),
      null
    );
  },
  OrderedList(t, e) {
    let s = isOrderedList(e, t, !1);
    if (s < 0) return !1;
    t.block.type != Type.OrderedList &&
      t.startContext(Type.OrderedList, e.basePos, e.text.charCodeAt(e.pos + s - 1));
    let r = getListIndent(e, e.pos + s);
    return (
      t.startContext(Type.ListItem, e.basePos, r - e.baseIndent),
      t.addNode(Type.ListMark, t.lineStart + e.pos, t.lineStart + e.pos + s),
      e.moveBaseColumn(r),
      (t.block.blank = e.basePos == e.text.length),
      null
    );
  },
  ATXHeading(t, e) {
    let s = isAtxHeading(e);
    if (s < 0) return !1;
    let r = e.pos,
      n = t.lineStart + r,
      i = skipSpaceBack(e.text, e.text.length, r),
      o = i;
    for (; o > r && e.text.charCodeAt(o - 1) == e.next;) o--;
    (o == i || o == r || !space(e.text.charCodeAt(o - 1))) && (o = e.text.length);
    let a = t.buffer
      .write(Type.HeaderMark, 0, s)
      .writeElements(t.parser.parseInline(e.text.slice(r + s + 1, o), n + s + 1), -n);
    o < e.text.length && a.write(Type.HeaderMark, o - r, i - r);
    let l = a.finish(Type.ATXHeading1 - 1 + s, e.text.length - r);
    return (t.nextLine(), t.addNode(l, n), !0);
  },
  HTMLBlock(t, e) {
    let s = isHTMLBlock(e, t, !1);
    if (s < 0) return !1;
    let r = t.lineStart + e.pos,
      n = HTMLBlockStyle[s][1],
      i = [],
      o = n != EmptyLine;
    for (; !n.test(e.text) && t.nextLine();) {
      if (e.depth < t.stack.length) {
        o = !1;
        break;
      }
      for (let f of e.markers) i.push(f);
    }
    o && t.nextLine();
    let a =
        n == CommentEnd
          ? Type.CommentBlock
          : n == ProcessingEnd
            ? Type.ProcessingInstructionBlock
            : Type.HTMLBlock,
      l = t.prevLineEnd();
    return (t.addNode(t.buffer.writeElements(i, -r).finish(a, l - r), r), !0);
  },
  SetextHeading: void 0,
};
class LinkReferenceParser {
  constructor(e) {
    ((this.stage = 0),
      (this.elts = []),
      (this.pos = 0),
      (this.start = e.start),
      this.advance(e.content));
  }
  nextLine(e, s, r) {
    if (this.stage == -1) return !1;
    let n =
        r.content +
        `
` +
        s.scrub(),
      i = this.advance(n);
    return i > -1 && i < n.length ? this.complete(e, r, i) : !1;
  }
  finish(e, s) {
    return (this.stage == 2 || this.stage == 3) &&
      skipSpace(s.content, this.pos) == s.content.length
      ? this.complete(e, s, s.content.length)
      : !1;
  }
  complete(e, s, r) {
    return (
      e.addLeafElement(s, elt(Type.LinkReference, this.start, this.start + r, this.elts)),
      !0
    );
  }
  nextStage(e) {
    return e
      ? ((this.pos = e.to - this.start), this.elts.push(e), this.stage++, !0)
      : (e === !1 && (this.stage = -1), !1);
  }
  advance(e) {
    for (;;) {
      if (this.stage == -1) return -1;
      if (this.stage == 0) {
        if (!this.nextStage(parseLinkLabel(e, this.pos, this.start, !0))) return -1;
        if (e.charCodeAt(this.pos) != 58) return (this.stage = -1);
        (this.elts.push(elt(Type.LinkMark, this.pos + this.start, this.pos + this.start + 1)),
          this.pos++);
      } else if (this.stage == 1) {
        if (!this.nextStage(parseURL(e, skipSpace(e, this.pos), this.start))) return -1;
      } else if (this.stage == 2) {
        let s = skipSpace(e, this.pos),
          r = 0;
        if (s > this.pos) {
          let n = parseLinkTitle(e, s, this.start);
          if (n) {
            let i = lineEnd(e, n.to - this.start);
            i > 0 && (this.nextStage(n), (r = i));
          }
        }
        return (r || (r = lineEnd(e, this.pos)), r > 0 && r < e.length ? r : -1);
      } else return lineEnd(e, this.pos);
    }
  }
}
function lineEnd(t, e) {
  for (; e < t.length; e++) {
    let s = t.charCodeAt(e);
    if (s == 10) break;
    if (!space(s)) return -1;
  }
  return e;
}
class SetextHeadingParser {
  nextLine(e, s, r) {
    let n = s.depth < e.stack.length ? -1 : isSetextUnderline(s),
      i = s.next;
    if (n < 0) return !1;
    let o = elt(Type.HeaderMark, e.lineStart + s.pos, e.lineStart + n);
    for (let a of s.markers) r.marks.push(a);
    return (
      e.nextLine(),
      e.addLeafElement(
        r,
        elt(i == 61 ? Type.SetextHeading1 : Type.SetextHeading2, r.start, e.prevLineEnd(), [
          ...e.parser.parseInline(r.content, r.start),
          o,
        ]),
      ),
      !0
    );
  }
  finish() {
    return !1;
  }
}
const DefaultLeafBlocks = {
    LinkReference(t, e) {
      return e.content.charCodeAt(0) == 91 ? new LinkReferenceParser(e) : null;
    },
    SetextHeading() {
      return new SetextHeadingParser();
    },
  },
  DefaultEndLeaf = [
    (t, e) => isAtxHeading(e) >= 0,
    (t, e) => isFencedCode(e) >= 0,
    (t, e) => isBlockquote(e) >= 0,
    (t, e) => isBulletList(e, t, !0) >= 0,
    (t, e) => isOrderedList(e, t, !0) >= 0,
    (t, e) => isHorizontalRule(e, t, !0) >= 0,
    (t, e) => isHTMLBlock(e, t, !0) >= 0,
  ],
  scanLineResult = {
    text: "",
    end: 0,
  };
class BlockContext {
  constructor(e, s, r, n) {
    ((this.parser = e),
      (this.input = s),
      (this.ranges = n),
      (this.line = new Line()),
      (this.atEnd = !1),
      (this.reusePlaceholders = new Map()),
      (this.stoppedAt = null),
      (this.rangeI = 0),
      (this.to = n[n.length - 1].to),
      (this.lineStart = this.absoluteLineStart = this.absoluteLineEnd = n[0].from),
      (this.block = CompositeBlock.create(Type.Document, 0, this.lineStart, 0, 0)),
      (this.stack = [this.block]),
      (this.fragments = r.length ? new FragmentCursor(r, s) : null),
      this.readLine());
  }
  get parsedPos() {
    return this.absoluteLineStart;
  }
  advance() {
    if (this.stoppedAt != null && this.absoluteLineStart > this.stoppedAt)
      return this.finish();
    let { line: e } = this;
    for (;;) {
      for (let r = 0; ;) {
        let n = e.depth < this.stack.length ? this.stack[this.stack.length - 1] : null;
        for (; r < e.markers.length && (!n || e.markers[r].from < n.end);) {
          let i = e.markers[r++];
          this.addNode(i.type, i.from, i.to);
        }
        if (!n) break;
        this.finishContext();
      }
      if (e.pos < e.text.length) break;
      if (!this.nextLine()) return this.finish();
    }
    if (this.fragments && this.reuseFragment(e.basePos)) return null;
    e: for (;;) {
      for (let r of this.parser.blockParsers)
        if (r) {
          let n = r(this, e);
          if (n != !1) {
            if (n == !0) return null;
            e.forward();
            continue e;
          }
        }
      break;
    }
    if (e.pos == e.text.length) return this.nextLine() ? null : this.finish();
    let s = new LeafBlock(this.lineStart + e.pos, e.text.slice(e.pos));
    for (let r of this.parser.leafBlockParsers)
      if (r) {
        let n = r(this, s);
        n && s.parsers.push(n);
      }
    e: for (; this.nextLine() && e.pos != e.text.length;) {
      if (e.indent < e.baseIndent + 4) {
        for (let r of this.parser.endLeafBlock) if (r(this, e, s)) break e;
      }
      for (let r of s.parsers) if (r.nextLine(this, e, s)) return null;
      s.content +=
        `
` + e.scrub();
      for (let r of e.markers) s.marks.push(r);
    }
    return (this.finishLeaf(s), null);
  }
  stopAt(e) {
    if (this.stoppedAt != null && this.stoppedAt < e)
      throw new RangeError("Can't move stoppedAt forward");
    this.stoppedAt = e;
  }
  reuseFragment(e) {
    if (
      !this.fragments.moveTo(this.absoluteLineStart + e, this.absoluteLineStart) ||
      !this.fragments.matches(this.block.hash)
    )
      return !1;
    let s = this.fragments.takeNodes(this);
    return s
      ? ((this.absoluteLineStart += s),
        (this.lineStart = toRelative(this.absoluteLineStart, this.ranges)),
        this.moveRangeI(),
        this.absoluteLineStart < this.to
          ? (this.lineStart++, this.absoluteLineStart++, this.readLine())
          : ((this.atEnd = !0), this.readLine()),
        !0)
      : !1;
  }
  get depth() {
    return this.stack.length;
  }
  parentType(e = this.depth - 1) {
    return this.parser.nodeSet.types[this.stack[e].type];
  }
  nextLine() {
    return (
      (this.lineStart += this.line.text.length),
      this.absoluteLineEnd >= this.to
        ? ((this.absoluteLineStart = this.absoluteLineEnd),
          (this.atEnd = !0),
          this.readLine(),
          !1)
        : (this.lineStart++,
          (this.absoluteLineStart = this.absoluteLineEnd + 1),
          this.moveRangeI(),
          this.readLine(),
          !0)
    );
  }
  peekLine() {
    return this.scanLine(this.absoluteLineEnd + 1).text;
  }
  moveRangeI() {
    for (
      ;
      this.rangeI < this.ranges.length - 1 &&
      this.absoluteLineStart >= this.ranges[this.rangeI].to;
    )
      (this.rangeI++,
        (this.absoluteLineStart = Math.max(
          this.absoluteLineStart,
          this.ranges[this.rangeI].from,
        )));
  }
  scanLine(e) {
    let s = scanLineResult;
    if (((s.end = e), e >= this.to)) s.text = "";
    else if (
      ((s.text = this.lineChunkAt(e)), (s.end += s.text.length), this.ranges.length > 1)
    ) {
      let r = this.absoluteLineStart,
        n = this.rangeI;
      for (; this.ranges[n].to < s.end;) {
        n++;
        let i = this.ranges[n].from,
          o = this.lineChunkAt(i);
        ((s.end = i + o.length),
          (s.text = s.text.slice(0, this.ranges[n - 1].to - r) + o),
          (r = s.end - s.text.length));
      }
    }
    return s;
  }
  readLine() {
    let { line: e } = this,
      { text: s, end: r } = this.scanLine(this.absoluteLineStart);
    for (this.absoluteLineEnd = r, e.reset(s); e.depth < this.stack.length; e.depth++) {
      let n = this.stack[e.depth],
        i = this.parser.skipContextMarkup[n.type];
      if (!i) throw new Error("Unhandled block context " + Type[n.type]);
      let o = this.line.markers.length;
      if (!i(n, this, e)) {
        (this.line.markers.length > o &&
          (n.end = this.line.markers[this.line.markers.length - 1].to),
          e.forward());
        break;
      }
      e.forward();
    }
  }
  lineChunkAt(e) {
    let s = this.input.chunk(e),
      r;
    if (this.input.lineChunks)
      r =
        s ==
        `
`
          ? ""
          : s;
    else {
      let n = s.indexOf(`
`);
      r = n < 0 ? s : s.slice(0, n);
    }
    return e + r.length > this.to ? r.slice(0, this.to - e) : r;
  }
  prevLineEnd() {
    return this.atEnd ? this.lineStart : this.lineStart - 1;
  }
  startContext(e, s, r = 0) {
    ((this.block = CompositeBlock.create(
      e,
      r,
      this.lineStart + s,
      this.block.hash,
      this.lineStart + this.line.text.length,
    )),
      this.stack.push(this.block));
  }
  startComposite(e, s, r = 0) {
    this.startContext(this.parser.getNodeType(e), s, r);
  }
  addNode(e, s, r) {
    (typeof e == "number" &&
      (e = new common.Tree(
        this.parser.nodeSet.types[e],
        none,
        none,
        (r ?? this.prevLineEnd()) - s,
      )),
      this.block.addChild(e, s - this.block.from));
  }
  addElement(e) {
    this.block.addChild(e.toTree(this.parser.nodeSet), e.from - this.block.from);
  }
  addLeafElement(e, s) {
    this.addNode(
      this.buffer
        .writeElements(injectMarks(s.children, e.marks), -s.from)
        .finish(s.type, s.to - s.from),
      s.from,
    );
  }
  finishContext() {
    let e = this.stack.pop(),
      s = this.stack[this.stack.length - 1];
    (s.addChild(e.toTree(this.parser.nodeSet), e.from - s.from), (this.block = s));
  }
  finish() {
    for (; this.stack.length > 1;) this.finishContext();
    return this.addGaps(this.block.toTree(this.parser.nodeSet, this.lineStart));
  }
  addGaps(e) {
    return this.ranges.length > 1
      ? injectGaps(this.ranges, 0, e.topNode, this.ranges[0].from, this.reusePlaceholders)
      : e;
  }
  finishLeaf(e) {
    for (let r of e.parsers) if (r.finish(this, e)) return;
    let s = injectMarks(this.parser.parseInline(e.content, e.start), e.marks);
    this.addNode(
      this.buffer.writeElements(s, -e.start).finish(Type.Paragraph, e.content.length),
      e.start,
    );
  }
  elt(e, s, r, n) {
    return typeof e == "string"
      ? elt(this.parser.getNodeType(e), s, r, n)
      : new TreeElement(e, s);
  }
  get buffer() {
    return new Buffer(this.parser.nodeSet);
  }
}
function injectGaps(t, e, s, r, n) {
  let i = t[e].to,
    o = [],
    a = [],
    l = s.from + r;
  function f(d, u) {
    for (; u ? d >= i : d > i;) {
      let h = t[e + 1].from - i;
      ((r += h), (d += h), e++, (i = t[e].to));
    }
  }
  for (let d = s.firstChild; d; d = d.nextSibling) {
    f(d.from + r, !0);
    let u = d.from + r,
      h,
      p = n.get(d.tree);
    (p
      ? (h = p)
      : d.to + r > i
        ? ((h = injectGaps(t, e, d, r, n)), f(d.to + r, !1))
        : (h = d.toTree()),
      o.push(h),
      a.push(u - l));
  }
  return (
    f(s.to + r, !1),
    new common.Tree(s.type, o, a, s.to + r - l, s.tree ? s.tree.propValues : void 0)
  );
}
class MarkdownParser extends common.Parser {
  constructor(e, s, r, n, i, o, a, l, f) {
    (super(),
      (this.nodeSet = e),
      (this.blockParsers = s),
      (this.leafBlockParsers = r),
      (this.blockNames = n),
      (this.endLeafBlock = i),
      (this.skipContextMarkup = o),
      (this.inlineParsers = a),
      (this.inlineNames = l),
      (this.wrappers = f),
      (this.nodeTypes = Object.create(null)));
    for (let d of e.types) this.nodeTypes[d.name] = d.id;
  }
  createParse(e, s, r) {
    let n = new BlockContext(this, e, s, r);
    for (let i of this.wrappers) n = i(n, e, s, r);
    return n;
  }
  configure(e) {
    let s = resolveConfig(e);
    if (!s) return this;
    let { nodeSet: r, skipContextMarkup: n } = this,
      i = this.blockParsers.slice(),
      o = this.leafBlockParsers.slice(),
      a = this.blockNames.slice(),
      l = this.inlineParsers.slice(),
      f = this.inlineNames.slice(),
      d = this.endLeafBlock.slice(),
      u = this.wrappers;
    if (nonEmpty(s.defineNodes)) {
      n = Object.assign({}, n);
      let h = r.types.slice(),
        p;
      for (let g of s.defineNodes) {
        let {
          name: c,
          block: w,
          composite: m,
          style: k,
        } = typeof g == "string"
          ? {
              name: g,
            }
          : g;
        if (h.some((b) => b.name == c)) continue;
        m && (n[h.length] = (b, C, A) => m(C, A, b.value));
        let L = h.length,
          S = m
            ? ["Block", "BlockContext"]
            : w
              ? L >= Type.ATXHeading1 && L <= Type.SetextHeading2
                ? ["Block", "LeafBlock", "Heading"]
                : ["Block", "LeafBlock"]
              : void 0;
        (h.push(
          common.NodeType.define({
            id: L,
            name: c,
            props: S && [[common.NodeProp.group, S]],
          }),
        ),
          k &&
            (p || (p = {}),
            Array.isArray(k) || k instanceof highlight.Tag
              ? (p[c] = k)
              : Object.assign(p, k)));
      }
      ((r = new common.NodeSet(h)), p && (r = r.extend(highlight.styleTags(p))));
    }
    if ((nonEmpty(s.props) && (r = r.extend(...s.props)), nonEmpty(s.remove)))
      for (let h of s.remove) {
        let p = this.blockNames.indexOf(h),
          g = this.inlineNames.indexOf(h);
        (p > -1 && (i[p] = o[p] = void 0), g > -1 && (l[g] = void 0));
      }
    if (nonEmpty(s.parseBlock))
      for (let h of s.parseBlock) {
        let p = a.indexOf(h.name);
        if (p > -1) ((i[p] = h.parse), (o[p] = h.leaf));
        else {
          let g = h.before
            ? findName(a, h.before)
            : h.after
              ? findName(a, h.after) + 1
              : a.length - 1;
          (i.splice(g, 0, h.parse), o.splice(g, 0, h.leaf), a.splice(g, 0, h.name));
        }
        h.endLeaf && d.push(h.endLeaf);
      }
    if (nonEmpty(s.parseInline))
      for (let h of s.parseInline) {
        let p = f.indexOf(h.name);
        if (p > -1) l[p] = h.parse;
        else {
          let g = h.before
            ? findName(f, h.before)
            : h.after
              ? findName(f, h.after) + 1
              : f.length - 1;
          (l.splice(g, 0, h.parse), f.splice(g, 0, h.name));
        }
      }
    return (s.wrap && (u = u.concat(s.wrap)), new MarkdownParser(r, i, o, a, d, n, l, f, u));
  }
  getNodeType(e) {
    let s = this.nodeTypes[e];
    if (s == null) throw new RangeError(`Unknown node type '${e}'`);
    return s;
  }
  parseInline(e, s) {
    let r = new InlineContext(this, e, s);
    e: for (let n = s; n < r.end;) {
      let i = r.char(n);
      for (let o of this.inlineParsers)
        if (o) {
          let a = o(r, i, n);
          if (a >= 0) {
            n = a;
            continue e;
          }
        }
      n++;
    }
    return r.resolveMarkers(0);
  }
}
function nonEmpty(t) {
  return t != null && t.length > 0;
}
function resolveConfig(t) {
  if (!Array.isArray(t)) return t;
  if (t.length == 0) return null;
  let e = resolveConfig(t[0]);
  if (t.length == 1) return e;
  let s = resolveConfig(t.slice(1));
  if (!s || !e) return e || s;
  let r = (o, a) => (o || none).concat(a || none),
    n = e.wrap,
    i = s.wrap;
  return {
    props: r(e.props, s.props),
    defineNodes: r(e.defineNodes, s.defineNodes),
    parseBlock: r(e.parseBlock, s.parseBlock),
    parseInline: r(e.parseInline, s.parseInline),
    remove: r(e.remove, s.remove),
    wrap: n ? (i ? (o, a, l, f) => n(i(o, a, l, f), a, l, f) : n) : i,
  };
}
function findName(t, e) {
  let s = t.indexOf(e);
  if (s < 0) throw new RangeError(`Position specified relative to unknown parser ${e}`);
  return s;
}
let nodeTypes = [common.NodeType.none];
for (let t = 1, e; (e = Type[t]); t++)
  nodeTypes[t] = common.NodeType.define({
    id: t,
    name: e,
    props:
      t >= Type.Escape
        ? []
        : [
            [
              common.NodeProp.group,
              t in DefaultSkipMarkup ? ["Block", "BlockContext"] : ["Block", "LeafBlock"],
            ],
          ],
    top: e == "Document",
  });
const none = [];
class Buffer {
  constructor(e) {
    ((this.nodeSet = e), (this.content = []), (this.nodes = []));
  }
  write(e, s, r, n = 0) {
    return (this.content.push(e, s, r, 4 + n * 4), this);
  }
  writeElements(e, s = 0) {
    for (let r of e) r.writeTo(this, s);
    return this;
  }
  finish(e, s) {
    return common.Tree.build({
      buffer: this.content,
      nodeSet: this.nodeSet,
      reused: this.nodes,
      topID: e,
      length: s,
    });
  }
}
class Element {
  constructor(e, s, r, n = none) {
    ((this.type = e), (this.from = s), (this.to = r), (this.children = n));
  }
  writeTo(e, s) {
    let r = e.content.length;
    (e.writeElements(this.children, s),
      e.content.push(this.type, this.from + s, this.to + s, e.content.length + 4 - r));
  }
  toTree(e) {
    return new Buffer(e)
      .writeElements(this.children, -this.from)
      .finish(this.type, this.to - this.from);
  }
}
class TreeElement {
  constructor(e, s) {
    ((this.tree = e), (this.from = s));
  }
  get to() {
    return this.from + this.tree.length;
  }
  get type() {
    return this.tree.type.id;
  }
  get children() {
    return none;
  }
  writeTo(e, s) {
    (e.nodes.push(this.tree),
      e.content.push(e.nodes.length - 1, this.from + s, this.to + s, -1));
  }
  toTree() {
    return this.tree;
  }
}
function elt(t, e, s, r) {
  return new Element(t, e, s, r);
}
const EmphasisUnderscore = {
    resolve: "Emphasis",
    mark: "EmphasisMark",
  },
  EmphasisAsterisk = {
    resolve: "Emphasis",
    mark: "EmphasisMark",
  },
  LinkStart = {},
  ImageStart = {};
class InlineDelimiter {
  constructor(e, s, r, n, i = r - s) {
    ((this.type = e), (this.from = s), (this.to = r), (this.side = n), (this.size = i));
  }
}
const Escapable = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
let Punctuation = /[!"#$%&'()*+,\-.\/:;<=>?@\[\\\]^_`{|}~\xA1\u2010-\u2027]/;
try {
  Punctuation = new RegExp("[\\p{S}|\\p{P}]", "u");
} catch {}
const DefaultInline = {
  Escape(t, e, s) {
    if (e != 92 || s == t.end - 1) return -1;
    let r = t.char(s + 1);
    for (let n = 0; n < Escapable.length; n++)
      if (Escapable.charCodeAt(n) == r) return t.append(elt(Type.Escape, s, s + 2));
    return -1;
  },
  Entity(t, e, s) {
    if (e != 38) return -1;
    let r = /^(?:#\d+|#x[a-f\d]+|\w+);/i.exec(t.slice(s + 1, s + 31));
    return r ? t.append(elt(Type.Entity, s, s + 1 + r[0].length)) : -1;
  },
  InlineCode(t, e, s) {
    if (e != 96 || (s && t.char(s - 1) == 96)) return -1;
    let r = s + 1;
    for (; r < t.end && t.char(r) == 96;) r++;
    let n = r - s,
      i = 0;
    for (; r < t.end; r++)
      if (t.char(r) == 96) {
        if ((i++, i == n && t.char(r + 1) != 96))
          return t.append(
            elt(Type.InlineCode, s, r + 1, [
              elt(Type.CodeMark, s, s + n),
              elt(Type.CodeMark, r + 1 - n, r + 1),
            ]),
          );
      } else i = 0;
    return -1;
  },
  HTMLTag(t, e, s) {
    if (e != 60 || s == t.end - 1) return -1;
    let r = t.slice(s + 1, t.end),
      n =
        /^(?:[a-z][-\w+.]+:[^\s>]+|[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*)>/i.exec(
          r,
        );
    if (n)
      return t.append(
        elt(Type.Autolink, s, s + 1 + n[0].length, [
          elt(Type.LinkMark, s, s + 1),
          elt(Type.URL, s + 1, s + n[0].length),
          elt(Type.LinkMark, s + n[0].length, s + 1 + n[0].length),
        ]),
      );
    let i = /^!--(?:-?>|[^]*?-->)/.exec(r);
    if (i) return t.append(elt(Type.Comment, s, s + 1 + i[0].length));
    let o = /^\?[^]*?\?>/.exec(r);
    if (o) return t.append(elt(Type.ProcessingInstruction, s, s + 1 + o[0].length));
    let a =
      /^(?:![A-Z][^]*?>|!\[CDATA\[[^]*?\]\]>|\/[a-zA-Z][\w-]*\s*>|[a-zA-Z][\w-]*(\s+[a-zA-Z:_][\w-.:]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>)/.exec(
        r,
      );
    return a ? t.append(elt(Type.HTMLTag, s, s + 1 + a[0].length)) : -1;
  },
  Emphasis(t, e, s) {
    if (e != 95 && e != 42) return -1;
    let r = s + 1;
    for (; t.char(r) == e;) r++;
    let n = t.slice(s - 1, s),
      i = t.slice(r, r + 1),
      o = Punctuation.test(n),
      a = Punctuation.test(i),
      l = /\s|^$/.test(n),
      f = /\s|^$/.test(i),
      d = !f && (!a || l || o),
      u = !l && (!o || f || a),
      h = d && (e == 42 || !u || o),
      p = u && (e == 42 || !d || a);
    return t.append(
      new InlineDelimiter(
        e == 95 ? EmphasisUnderscore : EmphasisAsterisk,
        s,
        r,
        (h ? 1 : 0) | (p ? 2 : 0),
      ),
    );
  },
  HardBreak(t, e, s) {
    if (e == 92 && t.char(s + 1) == 10) return t.append(elt(Type.HardBreak, s, s + 2));
    if (e == 32) {
      let r = s + 1;
      for (; t.char(r) == 32;) r++;
      if (t.char(r) == 10 && r >= s + 2) return t.append(elt(Type.HardBreak, s, r + 1));
    }
    return -1;
  },
  Link(t, e, s) {
    return e == 91 ? t.append(new InlineDelimiter(LinkStart, s, s + 1, 1)) : -1;
  },
  Image(t, e, s) {
    return e == 33 && t.char(s + 1) == 91
      ? t.append(new InlineDelimiter(ImageStart, s, s + 2, 1))
      : -1;
  },
  LinkEnd(t, e, s) {
    if (e != 93) return -1;
    for (let r = t.parts.length - 1; r >= 0; r--) {
      let n = t.parts[r];
      if (n instanceof InlineDelimiter && (n.type == LinkStart || n.type == ImageStart)) {
        if (!n.side || (t.skipSpace(n.to) == s && !/[(\[]/.test(t.slice(s + 1, s + 2))))
          return ((t.parts[r] = null), -1);
        let i = t.takeContent(r),
          o = (t.parts[r] = finishLink(
            t,
            i,
            n.type == LinkStart ? Type.Link : Type.Image,
            n.from,
            s + 1,
          ));
        if (n.type == LinkStart)
          for (let a = 0; a < r; a++) {
            let l = t.parts[a];
            l instanceof InlineDelimiter && l.type == LinkStart && (l.side = 0);
          }
        return o.to;
      }
    }
    return -1;
  },
};
function finishLink(t, e, s, r, n) {
  let { text: i } = t,
    o = t.char(n),
    a = n;
  if (
    (e.unshift(elt(Type.LinkMark, r, r + (s == Type.Image ? 2 : 1))),
    e.push(elt(Type.LinkMark, n - 1, n)),
    o == 40)
  ) {
    let l = t.skipSpace(n + 1),
      f = parseURL(i, l - t.offset, t.offset),
      d;
    (f &&
      ((l = t.skipSpace(f.to)),
      l != f.to &&
        ((d = parseLinkTitle(i, l - t.offset, t.offset)), d && (l = t.skipSpace(d.to)))),
      t.char(l) == 41 &&
        (e.push(elt(Type.LinkMark, n, n + 1)),
        (a = l + 1),
        f && e.push(f),
        d && e.push(d),
        e.push(elt(Type.LinkMark, l, a))));
  } else if (o == 91) {
    let l = parseLinkLabel(i, n - t.offset, t.offset, !1);
    l && (e.push(l), (a = l.to));
  }
  return elt(s, r, a, e);
}
function parseURL(t, e, s) {
  if (t.charCodeAt(e) == 60) {
    for (let n = e + 1, i = !1; n < t.length; n++) {
      let o = t.charCodeAt(n);
      if (o == 62 && !i) return elt(Type.URL, e + s, n + 1 + s);
      if ((o == 60 && !i) || o == 10) return !1;
      i = !i && o == 92;
    }
    return null;
  } else {
    let n = 0,
      i = e;
    for (let o = !1; i < t.length; i++) {
      let a = t.charCodeAt(i);
      if (space(a)) break;
      if (o) o = !1;
      else if (a == 40) n++;
      else if (a == 41) {
        if (!n) break;
        n--;
      } else a == 92 && (o = !0);
    }
    return i > e ? elt(Type.URL, e + s, i + s) : i == t.length ? null : !1;
  }
}
function parseLinkTitle(t, e, s) {
  let r = t.charCodeAt(e);
  if (r != 39 && r != 34 && r != 40) return !1;
  let n = r == 40 ? 41 : r;
  for (let i = e + 1, o = !1; i < t.length; i++) {
    let a = t.charCodeAt(i);
    if (o) o = !1;
    else {
      if (a == n) return elt(Type.LinkTitle, e + s, i + 1 + s);
      a == 92 && (o = !0);
    }
  }
  return null;
}
function parseLinkLabel(t, e, s, r) {
  for (let n = !1, i = e + 1, o = Math.min(t.length, i + 1e3); i < o; i++) {
    let a = t.charCodeAt(i);
    if (n) n = !1;
    else {
      if (a == 93) return r ? !1 : elt(Type.LinkLabel, e + s, i + 1 + s);
      if ((r && !space(a) && (r = !1), a == 91)) return !1;
      a == 92 && (n = !0);
    }
  }
  return null;
}
class InlineContext {
  constructor(e, s, r) {
    ((this.parser = e), (this.text = s), (this.offset = r), (this.parts = []));
  }
  char(e) {
    return e >= this.end ? -1 : this.text.charCodeAt(e - this.offset);
  }
  get end() {
    return this.offset + this.text.length;
  }
  slice(e, s) {
    return this.text.slice(e - this.offset, s - this.offset);
  }
  append(e) {
    return (this.parts.push(e), e.to);
  }
  addDelimiter(e, s, r, n, i) {
    return this.append(new InlineDelimiter(e, s, r, (n ? 1 : 0) | (i ? 2 : 0)));
  }
  get hasOpenLink() {
    for (let e = this.parts.length - 1; e >= 0; e--) {
      let s = this.parts[e];
      if (s instanceof InlineDelimiter && (s.type == LinkStart || s.type == ImageStart))
        return !0;
    }
    return !1;
  }
  addElement(e) {
    return this.append(e);
  }
  resolveMarkers(e) {
    for (let r = e; r < this.parts.length; r++) {
      let n = this.parts[r];
      if (!(n instanceof InlineDelimiter && n.type.resolve && n.side & 2)) continue;
      let i = n.type == EmphasisUnderscore || n.type == EmphasisAsterisk,
        o = n.to - n.from,
        a,
        l = r - 1;
      for (; l >= e; l--) {
        let c = this.parts[l];
        if (
          c instanceof InlineDelimiter &&
          c.side & 1 &&
          c.type == n.type &&
          !(
            i &&
            (n.side & 1 || c.side & 2) &&
            (c.size + n.size) % 3 == 0 &&
            (c.size % 3 || n.size % 3)
          )
        ) {
          a = c;
          break;
        }
      }
      if (!a) continue;
      let f = n.type.resolve,
        d = [],
        u = a.from,
        h = n.to;
      if (i) {
        let c = Math.min(2, a.to - a.from, o);
        ((u = a.to - c), (h = n.from + c), (f = c == 1 ? "Emphasis" : "StrongEmphasis"));
      }
      a.type.mark && d.push(this.elt(a.type.mark, u, a.to));
      for (let c = l + 1; c < r; c++)
        (this.parts[c] instanceof Element && d.push(this.parts[c]), (this.parts[c] = null));
      n.type.mark && d.push(this.elt(n.type.mark, n.from, h));
      let p = this.elt(f, u, h, d);
      ((this.parts[l] =
        i && a.from != u ? new InlineDelimiter(a.type, a.from, u, a.side, a.size) : null),
        (this.parts[r] =
          i && n.to != h ? new InlineDelimiter(n.type, h, n.to, n.side, n.size) : null)
          ? this.parts.splice(r, 0, p)
          : (this.parts[r] = p));
    }
    let s = [];
    for (let r = e; r < this.parts.length; r++) {
      let n = this.parts[r];
      n instanceof Element && s.push(n);
    }
    return s;
  }
  findOpeningDelimiter(e) {
    for (let s = this.parts.length - 1; s >= 0; s--) {
      let r = this.parts[s];
      if (r instanceof InlineDelimiter && r.type == e && r.side & 1) return s;
    }
    return null;
  }
  takeContent(e) {
    let s = this.resolveMarkers(e);
    return ((this.parts.length = e), s);
  }
  getDelimiterAt(e) {
    let s = this.parts[e];
    return s instanceof InlineDelimiter ? s : null;
  }
  skipSpace(e) {
    return skipSpace(this.text, e - this.offset) + this.offset;
  }
  elt(e, s, r, n) {
    return typeof e == "string"
      ? elt(this.parser.getNodeType(e), s, r, n)
      : new TreeElement(e, s);
  }
}
((InlineContext.linkStart = LinkStart),
  (InlineContext.imageStart = ImageStart),
  (InlineContext.emphasisAsterisk = EmphasisAsterisk),
  (InlineContext.emphasisUnderscore = EmphasisUnderscore));
function injectMarks(t, e) {
  if (!e.length) return t;
  if (!t.length) return e;
  let s = t.slice(),
    r = 0;
  for (let n of e) {
    for (; r < s.length && s[r].to < n.to;) r++;
    if (r < s.length && s[r].from < n.from) {
      let i = s[r];
      i instanceof Element &&
        (s[r] = new Element(i.type, i.from, i.to, injectMarks(i.children, [n])));
    } else s.splice(r++, 0, n);
  }
  return s;
}
function findBlankLine(t, e, s) {
  for (let r = e, n = !1; r > t;) {
    let i = Math.max(t, r - 256),
      o = s.read(i, r);
    for (let a = o.length - 1; a >= 0; a--) {
      let l = o.charCodeAt(a);
      if (l == 10) {
        if (n) return i + a;
        n = !0;
      } else !space(l) && l != 62 && (n = !1);
    }
    r = i;
  }
  return t;
}
const NotLast = [Type.CodeBlock, Type.ListItem, Type.OrderedList, Type.BulletList];
class FragmentCursor {
  constructor(e, s) {
    ((this.fragments = e),
      (this.input = s),
      (this.i = 0),
      (this.fragment = null),
      (this.fragmentEnd = -1),
      (this.cursor = null),
      e.length && (this.fragment = e[this.i++]));
  }
  nextFragment() {
    ((this.fragment = this.i < this.fragments.length ? this.fragments[this.i++] : null),
      (this.cursor = null),
      (this.fragmentEnd = -1));
  }
  moveTo(e, s) {
    for (; this.fragment && this.fragment.to <= e;) this.nextFragment();
    if (!this.fragment || this.fragment.from > (e ? e - 1 : 0)) return !1;
    this.fragmentEnd < 0 &&
      (this.fragmentEnd = this.fragment.openEnd
        ? findBlankLine(this.fragment.from, this.fragment.to, this.input)
        : this.fragment.to);
    let r = this.cursor;
    r ||
      ((r = this.cursor =
        this.fragment.tree.cursor(
          common.IterMode.IncludeAnonymous | common.IterMode.IgnoreMounts,
        )),
      r.firstChild());
    let n = e + this.fragment.offset;
    for (; r.to <= n;) if (!r.parent()) return !1;
    for (;;) {
      if (r.from >= n) return this.fragment.from <= s;
      if (!r.childAfter(n)) return !1;
    }
  }
  matches(e) {
    let s = this.cursor.tree;
    for (; s && s.type.isAnonymous && s.children[0] instanceof common.Tree;)
      s = s.children[0];
    return s && s.prop(common.NodeProp.contextHash) == e;
  }
  takeNodes(e) {
    let s = this.cursor,
      r = this.fragment.offset,
      n = this.fragmentEnd - (this.fragment.openEnd ? 1 : 0),
      i = e.absoluteLineStart,
      o = i,
      a = e.block.children.length,
      l = (e.lineStart - e.block.from) >> 2,
      f = o,
      d = a;
    e: for (;;) {
      if (
        s.to - r > Math.min(n, e.to) ||
        (s.type.isAnonymous &&
          s.tree &&
          (s.to - s.from > l || !canStopAfterLastChild(s.tree)))
      ) {
        if (s.type.isAnonymous && s.firstChild()) continue;
        break;
      }
      let u = toRelative(s.from - r, e.ranges);
      if (s.to - r <= e.ranges[e.rangeI].to) e.addNode(s.tree, u);
      else {
        let h = new common.Tree(
          e.parser.nodeSet.types[Type.Paragraph],
          [],
          [],
          0,
          e.block.hashProp,
        );
        (e.reusePlaceholders.set(h, s.tree), e.addNode(h, u));
      }
      for (
        (s.type.isAnonymous || s.type.is("Block")) &&
        (s.type.isAnonymous || NotLast.indexOf(s.type.id) < 0
          ? ((o = f = s.to - r), (a = d = e.block.children.length))
          : ((o = f),
            (a = d),
            s.type.id == Type.ListItem && ((f = s.to - r), (d = e.block.children.length))));
        ;
      ) {
        if (s.nextSibling()) continue e;
        if (!s.parent() || !s.type.isAnonymous) break e;
      }
    }
    for (; e.block.children.length > a;) (e.block.children.pop(), e.block.positions.pop());
    return o - i;
  }
}
function canStopAfterLastChild(t) {
  for (; t.type.isAnonymous;) {
    let e = t.children[t.children.length - 1];
    if (e instanceof common.Tree) t = e;
    else return !1;
  }
  return t.type.is("Block") && NotLast.indexOf(t.type.id) < 0;
}
function toRelative(t, e) {
  let s = t;
  for (let r = 1; r < e.length; r++) {
    let n = e[r - 1].to,
      i = e[r].from;
    n < t && (s -= i - n);
  }
  return s;
}
const markdownHighlighting = highlight.styleTags({
    "Blockquote/...": highlight.tags.quote,
    HorizontalRule: highlight.tags.contentSeparator,
    "ATXHeading1/... SetextHeading1/...": highlight.tags.heading1,
    "ATXHeading2/... SetextHeading2/...": highlight.tags.heading2,
    "ATXHeading3/...": highlight.tags.heading3,
    "ATXHeading4/...": highlight.tags.heading4,
    "ATXHeading5/...": highlight.tags.heading5,
    "ATXHeading6/...": highlight.tags.heading6,
    "Comment CommentBlock": highlight.tags.comment,
    Escape: highlight.tags.escape,
    Entity: highlight.tags.character,
    "Emphasis/...": highlight.tags.emphasis,
    "StrongEmphasis/...": highlight.tags.strong,
    "Link/... Image/...": highlight.tags.link,
    "OrderedList/... BulletList/...": highlight.tags.list,
    "BlockQuote/...": highlight.tags.quote,
    "InlineCode CodeText": highlight.tags.monospace,
    "URL Autolink": highlight.tags.url,
    "HeaderMark HardBreak QuoteMark ListMark LinkMark EmphasisMark CodeMark":
      highlight.tags.processingInstruction,
    "CodeInfo LinkLabel": highlight.tags.labelName,
    LinkTitle: highlight.tags.string,
    Paragraph: highlight.tags.content,
  }),
  parser = new MarkdownParser(
    new common.NodeSet(nodeTypes).extend(markdownHighlighting),
    Object.keys(DefaultBlockParsers).map((t) => DefaultBlockParsers[t]),
    Object.keys(DefaultBlockParsers).map((t) => DefaultLeafBlocks[t]),
    Object.keys(DefaultBlockParsers),
    DefaultEndLeaf,
    DefaultSkipMarkup,
    Object.keys(DefaultInline).map((t) => DefaultInline[t]),
    Object.keys(DefaultInline),
    [],
  );
function leftOverSpace(t, e, s) {
  let r = [];
  for (let n = t.firstChild, i = e; ; n = n.nextSibling) {
    let o = n ? n.from : s;
    if (
      (o > i &&
        r.push({
          from: i,
          to: o,
        }),
      !n)
    )
      break;
    i = n.to;
  }
  return r;
}
function parseCode(t) {
  let { codeParser: e, htmlParser: s } = t;
  return {
    wrap: common.parseMixed((n, i) => {
      let o = n.type.id;
      if (e && (o == Type.CodeBlock || o == Type.FencedCode)) {
        let a = "";
        if (o == Type.FencedCode) {
          let f = n.node.getChild(Type.CodeInfo);
          f && (a = i.read(f.from, f.to));
        }
        let l = e(a);
        if (l)
          return {
            parser: l,
            overlay: (f) => f.type.id == Type.CodeText,
            bracketed: o == Type.FencedCode,
          };
      } else if (s && (o == Type.HTMLBlock || o == Type.HTMLTag || o == Type.CommentBlock))
        return {
          parser: s,
          overlay: leftOverSpace(n.node, n.from, n.to),
        };
      return null;
    }),
  };
}
const StrikethroughDelim = {
    resolve: "Strikethrough",
    mark: "StrikethroughMark",
  },
  Strikethrough = {
    defineNodes: [
      {
        name: "Strikethrough",
        style: {
          "Strikethrough/...": highlight.tags.strikethrough,
        },
      },
      {
        name: "StrikethroughMark",
        style: highlight.tags.processingInstruction,
      },
    ],
    parseInline: [
      {
        name: "Strikethrough",
        parse(t, e, s) {
          if (e != 126 || t.char(s + 1) != 126 || t.char(s + 2) == 126) return -1;
          let r = t.slice(s - 1, s),
            n = t.slice(s + 2, s + 3),
            i = /\s|^$/.test(r),
            o = /\s|^$/.test(n),
            a = Punctuation.test(r),
            l = Punctuation.test(n);
          return t.addDelimiter(
            StrikethroughDelim,
            s,
            s + 2,
            !o && (!l || i || a),
            !i && (!a || o || l),
          );
        },
        after: "Emphasis",
      },
    ],
  };
function parseRow(t, e, s = 0, r, n = 0) {
  let i = 0,
    o = !0,
    a = -1,
    l = -1,
    f = !1,
    d = () => {
      r.push(t.elt("TableCell", n + a, n + l, t.parser.parseInline(e.slice(a, l), n + a)));
    };
  for (let u = s; u < e.length; u++) {
    let h = e.charCodeAt(u);
    (h == 124 && !f
      ? ((!o || a > -1) && i++,
        (o = !1),
        r && (a > -1 && d(), r.push(t.elt("TableDelimiter", u + n, u + n + 1))),
        (a = l = -1))
      : (f || (h != 32 && h != 9)) && (a < 0 && (a = u), (l = u + 1)),
      (f = !f && h == 92));
  }
  return (a > -1 && (i++, r && d()), i);
}
function hasPipe(t, e) {
  for (let s = e; s < t.length; s++) {
    let r = t.charCodeAt(s);
    if (r == 124) return !0;
    r == 92 && s++;
  }
  return !1;
}
const delimiterLine = /^(?:\s*>)*(?:\s*\|)?(\s*:?-+:?\s*\|)+(\s*:?-+:?\s*)?$/;
class TableParser {
  constructor() {
    this.rows = null;
  }
  nextLine(e, s, r) {
    if (this.rows == null) {
      this.rows = !1;
      let n;
      if (
        (s.next == 45 || s.next == 58 || s.next == 124) &&
        delimiterLine.test((n = s.text.slice(s.pos)))
      ) {
        let i = [];
        parseRow(e, r.content, 0, i, r.start) == parseRow(e, n, 0) &&
          (this.rows = [
            e.elt("TableHeader", r.start, r.start + r.content.length, i),
            e.elt("TableDelimiter", e.lineStart + s.pos, e.lineStart + s.text.length),
          ]);
      }
    } else if (this.rows) {
      let n = [];
      (parseRow(e, s.text, s.pos, n, e.lineStart),
        this.rows.push(
          e.elt("TableRow", e.lineStart + s.pos, e.lineStart + s.text.length, n),
        ));
    }
    return !1;
  }
  finish(e, s) {
    return this.rows
      ? (e.addLeafElement(s, e.elt("Table", s.start, s.start + s.content.length, this.rows)),
        !0)
      : !1;
  }
}
const Table = {
  defineNodes: [
    {
      name: "Table",
      block: !0,
    },
    {
      name: "TableHeader",
      style: {
        "TableHeader/...": highlight.tags.heading,
      },
    },
    "TableRow",
    {
      name: "TableCell",
      style: highlight.tags.content,
    },
    {
      name: "TableDelimiter",
      style: highlight.tags.processingInstruction,
    },
  ],
  parseBlock: [
    {
      name: "Table",
      leaf(t, e) {
        return hasPipe(e.content, 0) ? new TableParser() : null;
      },
      endLeaf(t, e, s) {
        if (s.parsers.some((n) => n instanceof TableParser) || !hasPipe(e.text, e.basePos))
          return !1;
        let r = t.peekLine();
        return (
          delimiterLine.test(r) && parseRow(t, e.text, e.basePos) == parseRow(t, r, e.basePos)
        );
      },
      before: "SetextHeading",
    },
  ],
};
class TaskParser {
  nextLine() {
    return !1;
  }
  finish(e, s) {
    return (
      e.addLeafElement(
        s,
        e.elt("Task", s.start, s.start + s.content.length, [
          e.elt("TaskMarker", s.start, s.start + 3),
          ...e.parser.parseInline(s.content.slice(3), s.start + 3),
        ]),
      ),
      !0
    );
  }
}
const TaskList = {
    defineNodes: [
      {
        name: "Task",
        block: !0,
        style: highlight.tags.list,
      },
      {
        name: "TaskMarker",
        style: highlight.tags.atom,
      },
    ],
    parseBlock: [
      {
        name: "TaskList",
        leaf(t, e) {
          return /^\[[ xX]\][ \t]/.test(e.content) && t.parentType().name == "ListItem"
            ? new TaskParser()
            : null;
        },
        after: "SetextHeading",
      },
    ],
  },
  autolinkRE = /(www\.)|(https?:\/\/)|([\w.+-]{1,100}@)|(mailto:|xmpp:)/gy,
  urlRE = /[\w-]+(\.[\w-]+)+(:\d+)?(\/[^\s<]*)?/gy,
  lastTwoDomainWords = /[\w-]+\.[\w-]+($|[/:])/,
  emailRE = /[\w.+-]+@[\w-]+(\.[\w.-]+)+/gy,
  xmppResourceRE = /\/[a-zA-Z\d@.]+/gy;
function count(t, e, s, r) {
  let n = 0;
  for (let i = e; i < s; i++) t[i] == r && n++;
  return n;
}
function autolinkURLEnd(t, e) {
  urlRE.lastIndex = e;
  let s = urlRE.exec(t);
  if (!s || lastTwoDomainWords.exec(s[0])[0].indexOf("_") > -1) return -1;
  let r = e + s[0].length;
  for (;;) {
    let n = t[r - 1],
      i;
    if (/[?!.,:*_~]/.test(n) || (n == ")" && count(t, e, r, ")") > count(t, e, r, "("))) r--;
    else if (n == ";" && (i = /&(?:#\d+|#x[a-f\d]+|\w+);$/.exec(t.slice(e, r))))
      r = e + i.index;
    else break;
  }
  return r;
}
function autolinkEmailEnd(t, e) {
  emailRE.lastIndex = e;
  let s = emailRE.exec(t);
  if (!s) return -1;
  let r = s[0][s[0].length - 1];
  return r == "_" || r == "-" ? -1 : e + s[0].length - (r == "." ? 1 : 0);
}
const Autolink = {
    parseInline: [
      {
        name: "Autolink",
        parse(t, e, s) {
          let r = s - t.offset;
          if (r && /\w/.test(t.text[r - 1])) return -1;
          autolinkRE.lastIndex = r;
          let n = autolinkRE.exec(t.text),
            i = -1;
          if (!n) return -1;
          if (n[1] || n[2]) {
            if (((i = autolinkURLEnd(t.text, r + n[0].length)), i > -1 && t.hasOpenLink)) {
              let o = /([^\[\]]|\[[^\]]*\])*/.exec(t.text.slice(r, i));
              i = r + o[0].length;
            }
          } else
            n[3]
              ? (i = autolinkEmailEnd(t.text, r))
              : ((i = autolinkEmailEnd(t.text, r + n[0].length)),
                i > -1 &&
                  n[0] == "xmpp:" &&
                  ((xmppResourceRE.lastIndex = i),
                  (n = xmppResourceRE.exec(t.text)),
                  n && (i = n.index + n[0].length)));
          return i < 0 ? -1 : (t.addElement(t.elt("URL", s, i + t.offset)), i + t.offset);
        },
      },
    ],
  },
  GFM = [Table, TaskList, Strikethrough, Autolink];
function parseSubSuper(t, e, s) {
  return (r, n, i) => {
    if (n != t || r.char(i + 1) == t) return -1;
    let o = [r.elt(s, i, i + 1)];
    for (let a = i + 1; a < r.end; a++) {
      let l = r.char(a);
      if (l == t) return r.addElement(r.elt(e, i, a + 1, o.concat(r.elt(s, a, a + 1))));
      if ((l == 92 && o.push(r.elt("Escape", a, a++ + 2)), space(l))) break;
    }
    return -1;
  };
}
const Superscript = {
    defineNodes: [
      {
        name: "Superscript",
        style: highlight.tags.special(highlight.tags.content),
      },
      {
        name: "SuperscriptMark",
        style: highlight.tags.processingInstruction,
      },
    ],
    parseInline: [
      {
        name: "Superscript",
        parse: parseSubSuper(94, "Superscript", "SuperscriptMark"),
      },
    ],
  },
  Subscript = {
    defineNodes: [
      {
        name: "Subscript",
        style: highlight.tags.special(highlight.tags.content),
      },
      {
        name: "SubscriptMark",
        style: highlight.tags.processingInstruction,
      },
    ],
    parseInline: [
      {
        name: "Subscript",
        parse: parseSubSuper(126, "Subscript", "SubscriptMark"),
      },
    ],
  },
  Emoji = {
    defineNodes: [
      {
        name: "Emoji",
        style: highlight.tags.character,
      },
    ],
    parseInline: [
      {
        name: "Emoji",
        parse(t, e, s) {
          let r;
          return e != 58 || !(r = /^[a-zA-Z_0-9]+:/.exec(t.slice(s + 1, t.end)))
            ? -1
            : t.addElement(t.elt("Emoji", s, s + 1 + r[0].length));
        },
      },
    ],
  };
((exports.Autolink = Autolink),
  (exports.BlockContext = BlockContext),
  (exports.Element = Element),
  (exports.Emoji = Emoji),
  (exports.GFM = GFM),
  (exports.InlineContext = InlineContext),
  (exports.LeafBlock = LeafBlock),
  (exports.Line = Line),
  (exports.MarkdownParser = MarkdownParser),
  (exports.Strikethrough = Strikethrough),
  (exports.Subscript = Subscript),
  (exports.Superscript = Superscript),
  (exports.Table = Table),
  (exports.TaskList = TaskList),
  (exports.parseCode = parseCode),
  (exports.parser = parser));
