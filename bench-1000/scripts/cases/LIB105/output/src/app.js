"use strict";

var view = require("@codemirror/view"),
  state = require("@codemirror/state"),
  elt = require("crelt");
const basicNormalize =
  typeof String.prototype.normalize == "function" ? (r) => r.normalize("NFKD") : (r) => r;
class SearchCursor {
  constructor(e, t, n = 0, i = e.length, s, l) {
    ((this.test = l),
      (this.value = {
        from: 0,
        to: 0,
        precise: !1,
      }),
      (this.done = !1),
      (this.matches = []),
      (this.buffer = ""),
      (this.bufferPos = 0),
      (this.iter = e.iterRange(n, i)),
      (this.bufferStart = n),
      (this.normalize = s ? (o) => s(basicNormalize(o)) : basicNormalize),
      (this.query = this.normalize(t)));
  }
  peek() {
    if (this.bufferPos == this.buffer.length) {
      if (((this.bufferStart += this.buffer.length), this.iter.next(), this.iter.done))
        return -1;
      ((this.bufferPos = 0), (this.buffer = this.iter.value));
    }
    return state.codePointAt(this.buffer, this.bufferPos);
  }
  next() {
    for (; this.matches.length;) this.matches.pop();
    return this.nextOverlapping();
  }
  nextOverlapping() {
    for (;;) {
      let e = this.peek();
      if (e < 0) return ((this.done = !0), this);
      let t = state.fromCodePoint(e),
        n = this.bufferStart + this.bufferPos;
      this.bufferPos += state.codePointSize(e);
      let i = this.normalize(t);
      if (i.length)
        for (let s = 0, l = n, o = !0; ; s++) {
          let c = i.charCodeAt(s),
            a = this.match(c, l, o, this.bufferPos + this.bufferStart, s == i.length - 1);
          if (a) return ((this.value = a), this);
          if (s == i.length - 1) break;
          o && s < t.length && t.charCodeAt(s) == c ? l++ : (o = !1);
        }
    }
  }
  match(e, t, n, i, s) {
    let l = null;
    for (let o = 0; o < this.matches.length;) {
      let c = this.matches[o],
        a = !1;
      (this.query.charCodeAt(c.index) == e &&
        (c.index == this.query.length - 1
          ? (l = {
              from: c.from,
              to: i,
              precise: s && c.precise,
            })
          : (c.index++, (a = !0))),
        a ? o++ : this.matches.splice(o, 1));
    }
    return (
      this.query.charCodeAt(0) == e &&
        (this.query.length == 1
          ? (l = {
              from: t,
              to: i,
              precise: n && s,
            })
          : this.matches.push({
              from: t,
              index: 1,
              precise: n,
            })),
      l && this.test && !this.test(l.from, l.to, this.buffer, this.bufferStart) && (l = null),
      l
    );
  }
}
typeof Symbol < "u" &&
  (SearchCursor.prototype[Symbol.iterator] = function () {
    return this;
  });
const empty = {
    from: -1,
    to: -1,
    match: /.*/.exec(""),
    precise: !0,
  },
  baseFlags = "gm" + (/x/.unicode == null ? "" : "u");
class RegExpCursor {
  constructor(e, t, n, i = 0, s = e.length) {
    if (
      ((this.text = e),
      (this.to = s),
      (this.curLine = ""),
      (this.done = !1),
      (this.value = empty),
      /\\[sWDnr]|\n|\r|\[\^/.test(t))
    )
      return new MultilineRegExpCursor(e, t, n, i, s);
    ((this.re = new RegExp(t, baseFlags + (n?.ignoreCase ? "i" : ""))),
      (this.test = n?.test),
      (this.iter = e.iter()));
    let l = e.lineAt(i);
    ((this.curLineStart = l.from),
      (this.matchPos = toCharEnd(e, i)),
      this.getLine(this.curLineStart));
  }
  getLine(e) {
    (this.iter.next(e),
      this.iter.lineBreak
        ? (this.curLine = "")
        : ((this.curLine = this.iter.value),
          this.curLineStart + this.curLine.length > this.to &&
            (this.curLine = this.curLine.slice(0, this.to - this.curLineStart)),
          this.iter.next()));
  }
  nextLine() {
    ((this.curLineStart = this.curLineStart + this.curLine.length + 1),
      this.curLineStart > this.to ? (this.curLine = "") : this.getLine(0));
  }
  next() {
    for (let e = this.matchPos - this.curLineStart; ;) {
      this.re.lastIndex = e;
      let t = this.matchPos <= this.to && this.re.exec(this.curLine);
      if (t) {
        let n = this.curLineStart + t.index,
          i = n + t[0].length;
        if (
          ((this.matchPos = toCharEnd(this.text, i + (n == i ? 1 : 0))),
          n == this.curLineStart + this.curLine.length && this.nextLine(),
          (n < i || n > this.value.to) && (!this.test || this.test(n, i, t)))
        )
          return (
            (this.value = {
              from: n,
              to: i,
              precise: !0,
              match: t,
            }),
            this
          );
        e = this.matchPos - this.curLineStart;
      } else if (this.curLineStart + this.curLine.length < this.to)
        (this.nextLine(), (e = 0));
      else return ((this.done = !0), this);
    }
  }
}
const flattened = new WeakMap();
class FlattenedDoc {
  constructor(e, t) {
    ((this.from = e), (this.text = t));
  }
  get to() {
    return this.from + this.text.length;
  }
  static get(e, t, n) {
    let i = flattened.get(e);
    if (!i || i.from >= n || i.to <= t) {
      let o = new FlattenedDoc(t, e.sliceString(t, n));
      return (flattened.set(e, o), o);
    }
    if (i.from == t && i.to == n) return i;
    let { text: s, from: l } = i;
    return (
      l > t && ((s = e.sliceString(t, l) + s), (l = t)),
      i.to < n && (s += e.sliceString(i.to, n)),
      flattened.set(e, new FlattenedDoc(l, s)),
      new FlattenedDoc(t, s.slice(t - l, n - l))
    );
  }
}
class MultilineRegExpCursor {
  constructor(e, t, n, i, s) {
    ((this.text = e),
      (this.to = s),
      (this.done = !1),
      (this.value = empty),
      (this.matchPos = toCharEnd(e, i)),
      (this.re = new RegExp(t, baseFlags + (n?.ignoreCase ? "i" : ""))),
      (this.test = n?.test),
      (this.flat = FlattenedDoc.get(e, i, this.chunkEnd(i + 5e3))));
  }
  chunkEnd(e) {
    return e >= this.to ? this.to : this.text.lineAt(e).to;
  }
  next() {
    for (;;) {
      let e = (this.re.lastIndex = this.matchPos - this.flat.from),
        t = this.re.exec(this.flat.text);
      if (
        (t &&
          !t[0] &&
          t.index == e &&
          ((this.re.lastIndex = e + 1), (t = this.re.exec(this.flat.text))),
        t)
      ) {
        let n = this.flat.from + t.index,
          i = n + t[0].length;
        if (this.flat.to >= this.to || t.index + t[0].length <= this.flat.text.length - 10) {
          if (
            ((this.matchPos = toCharEnd(this.text, i + (n == i ? 1 : 0))),
            this.test && !this.test(n, i, t))
          )
            continue;
          return (
            (this.value = {
              from: n,
              to: i,
              precise: !0,
              match: t,
            }),
            this
          );
        }
      }
      if (this.flat.to == this.to) return ((this.done = !0), this);
      this.flat = FlattenedDoc.get(
        this.text,
        this.flat.from,
        this.chunkEnd(this.flat.from + this.flat.text.length * 2),
      );
    }
  }
}
typeof Symbol < "u" &&
  (RegExpCursor.prototype[Symbol.iterator] = MultilineRegExpCursor.prototype[
    Symbol.iterator
  ] =
    function () {
      return this;
    });
function validRegExp(r) {
  try {
    return (new RegExp(r, baseFlags), !0);
  } catch {
    return !1;
  }
}
function toCharEnd(r, e) {
  if (e >= r.length) return e;
  let t = r.lineAt(e),
    n;
  for (; e < t.to && (n = t.text.charCodeAt(e - t.from)) >= 56320 && n < 57344;) e++;
  return e;
}
const gotoLine = (r) => {
    let e = view.getDialog(r, "cm-goto-line");
    if (e) {
      let l = e.dom.querySelector("input[type=text]");
      return (l && l.select(), !0);
    }
    let { state: t } = r,
      n = String(t.doc.lineAt(r.state.selection.main.head).number),
      { close: i, result: s } = view.showDialog(r, {
        class: "cm-goto-line",
        label: t.phrase("Go to line"),
        input: {
          type: "text",
          name: "line",
          value: n,
        },
        focus: !0,
        submitLabel: t.phrase("go"),
      });
    return (
      s.then((l) => {
        let o = l && /^([+-])?(\d+)?(:\d+)?(%)?$/.exec(l.elements.line.value);
        if (!o) {
          r.dispatch({
            effects: i,
          });
          return;
        }
        let c = t.doc.lineAt(t.selection.main.head),
          [, a, h, u, d] = o,
          x = u ? +u.slice(1) : 0,
          f = h ? +h : c.number;
        if (h && d) {
          let p = f / 100;
          (a && (p = p * (a == "-" ? -1 : 1) + c.number / t.doc.lines),
            (f = Math.round(t.doc.lines * p)));
        } else h && a && (f = f * (a == "-" ? -1 : 1) + c.number);
        let g = t.doc.line(Math.max(1, Math.min(t.doc.lines, f))),
          m = state.EditorSelection.cursor(g.from + Math.max(0, Math.min(x, g.length)));
        r.dispatch({
          effects: [
            i,
            view.EditorView.scrollIntoView(m.from, {
              y: "center",
            }),
          ],
          selection: m,
        });
      }),
      !0
    );
  },
  defaultHighlightOptions = {
    highlightWordAroundCursor: !1,
    minSelectionLength: 1,
    maxMatches: 100,
    wholeWords: !1,
  },
  highlightConfig = state.Facet.define({
    combine(r) {
      return state.combineConfig(r, defaultHighlightOptions, {
        highlightWordAroundCursor: (e, t) => e || t,
        minSelectionLength: Math.min,
        maxMatches: Math.min,
      });
    },
  });
function highlightSelectionMatches(r) {
  let e = [defaultTheme, matchHighlighter];
  return (r && e.push(highlightConfig.of(r)), e);
}
const matchDeco = view.Decoration.mark({
    class: "cm-selectionMatch",
  }),
  mainMatchDeco = view.Decoration.mark({
    class: "cm-selectionMatch cm-selectionMatch-main",
  });
function insideWordBoundaries(r, e, t, n) {
  return (
    (t == 0 || r(e.sliceDoc(t - 1, t)) != state.CharCategory.Word) &&
    (n == e.doc.length || r(e.sliceDoc(n, n + 1)) != state.CharCategory.Word)
  );
}
function insideWord(r, e, t, n) {
  return (
    r(e.sliceDoc(t, t + 1)) == state.CharCategory.Word &&
    r(e.sliceDoc(n - 1, n)) == state.CharCategory.Word
  );
}
const matchHighlighter = view.ViewPlugin.fromClass(
    class {
      constructor(r) {
        this.decorations = this.getDeco(r);
      }
      update(r) {
        (r.selectionSet || r.docChanged || r.viewportChanged) &&
          (this.decorations = this.getDeco(r.view));
      }
      getDeco(r) {
        let e = r.state.facet(highlightConfig),
          { state: t } = r,
          n = t.selection;
        if (n.ranges.length > 1) return view.Decoration.none;
        let i = n.main,
          s,
          l = null;
        if (i.empty) {
          if (!e.highlightWordAroundCursor) return view.Decoration.none;
          let c = t.wordAt(i.head);
          if (!c) return view.Decoration.none;
          ((l = t.charCategorizer(i.head)), (s = t.sliceDoc(c.from, c.to)));
        } else {
          let c = i.to - i.from;
          if (c < e.minSelectionLength || c > 200) return view.Decoration.none;
          if (e.wholeWords) {
            if (
              ((s = t.sliceDoc(i.from, i.to)),
              (l = t.charCategorizer(i.head)),
              !(insideWordBoundaries(l, t, i.from, i.to) && insideWord(l, t, i.from, i.to)))
            )
              return view.Decoration.none;
          } else if (((s = t.sliceDoc(i.from, i.to)), !s)) return view.Decoration.none;
        }
        let o = [];
        for (let c of r.visibleRanges) {
          let a = new SearchCursor(t.doc, s, c.from, c.to);
          for (; !a.next().done;) {
            let { from: h, to: u } = a.value;
            if (
              (!l || insideWordBoundaries(l, t, h, u)) &&
              (i.empty && h <= i.from && u >= i.to
                ? o.push(mainMatchDeco.range(h, u))
                : (h >= i.to || u <= i.from) && o.push(matchDeco.range(h, u)),
              o.length > e.maxMatches)
            )
              return view.Decoration.none;
          }
        }
        return view.Decoration.set(o);
      }
    },
    {
      decorations: (r) => r.decorations,
    },
  ),
  defaultTheme = view.EditorView.baseTheme({
    ".cm-selectionMatch": {
      backgroundColor: "#99ff7780",
    },
    ".cm-searchMatch .cm-selectionMatch": {
      backgroundColor: "transparent",
    },
  }),
  selectWord = ({ state: r, dispatch: e }) => {
    let { selection: t } = r,
      n = state.EditorSelection.create(
        t.ranges.map((i) => r.wordAt(i.head) || state.EditorSelection.cursor(i.head)),
        t.mainIndex,
      );
    return n.eq(t)
      ? !1
      : (e(
          r.update({
            selection: n,
          }),
        ),
        !0);
  };
function findNextOccurrence(r, e) {
  let { main: t, ranges: n } = r.selection,
    i = r.wordAt(t.head),
    s = i && i.from == t.from && i.to == t.to;
  for (let l = !1, o = new SearchCursor(r.doc, e, n[n.length - 1].to); ;)
    if ((o.next(), o.done)) {
      if (l) return null;
      ((o = new SearchCursor(r.doc, e, 0, Math.max(0, n[n.length - 1].from - 1))), (l = !0));
    } else {
      if (l && n.some((c) => c.from == o.value.from)) continue;
      if (s) {
        let c = r.wordAt(o.value.from);
        if (!c || c.from != o.value.from || c.to != o.value.to) continue;
      }
      return o.value;
    }
}
const selectNextOccurrence = ({ state: r, dispatch: e }) => {
    let { ranges: t } = r.selection;
    if (t.some((s) => s.from === s.to))
      return selectWord({
        state: r,
        dispatch: e,
      });
    let n = r.sliceDoc(t[0].from, t[0].to);
    if (r.selection.ranges.some((s) => r.sliceDoc(s.from, s.to) != n)) return !1;
    let i = findNextOccurrence(r, n);
    return i
      ? (e(
          r.update({
            selection: r.selection.addRange(state.EditorSelection.range(i.from, i.to), !1),
            effects: view.EditorView.scrollIntoView(i.to),
          }),
        ),
        !0)
      : !1;
  },
  searchConfigFacet = state.Facet.define({
    combine(r) {
      return state.combineConfig(r, {
        top: !1,
        caseSensitive: !1,
        literal: !1,
        regexp: !1,
        wholeWord: !1,
        createPanel: (e) => new SearchPanel(e),
        scrollToMatch: (e) => view.EditorView.scrollIntoView(e),
      });
    },
  });
function search(r) {
  return r ? [searchConfigFacet.of(r), searchExtensions] : searchExtensions;
}
class SearchQuery {
  constructor(e) {
    ((this.search = e.search),
      (this.caseSensitive = !!e.caseSensitive),
      (this.literal = !!e.literal),
      (this.regexp = !!e.regexp),
      (this.replace = e.replace || ""),
      (this.valid = !!this.search && (!this.regexp || validRegExp(this.search))),
      (this.unquoted = this.unquote(this.search)),
      (this.wholeWord = !!e.wholeWord),
      (this.test = e.test));
  }
  unquote(e) {
    return this.literal
      ? e
      : e.replace(/\\([nrt\\])/g, (t, n) =>
          n == "n"
            ? `
`
            : n == "r"
              ? "\r"
              : n == "t"
                ? "	"
                : "\\",
        );
  }
  eq(e) {
    return (
      this.search == e.search &&
      this.replace == e.replace &&
      this.caseSensitive == e.caseSensitive &&
      this.regexp == e.regexp &&
      this.wholeWord == e.wholeWord &&
      this.test == e.test
    );
  }
  create() {
    return this.regexp ? new RegExpQuery(this) : new StringQuery(this);
  }
  getCursor(e, t = 0, n) {
    let i = e.doc
      ? e
      : state.EditorState.create({
          doc: e,
        });
    return (
      n == null && (n = i.doc.length),
      this.regexp ? regexpCursor(this, i, t, n) : stringCursor(this, i, t, n)
    );
  }
}
class QueryType {
  constructor(e) {
    this.spec = e;
  }
}
function wrapStringTest(r, e, t) {
  return (n, i, s, l) => {
    if (t && !t(n, i, s, l)) return !1;
    let o = n >= l && i <= l + s.length ? s.slice(n - l, i - l) : e.doc.sliceString(n, i);
    return r(o, e, n, i);
  };
}
function stringCursor(r, e, t, n) {
  let i;
  return (
    r.wholeWord && (i = stringWordTest(e.doc, e.charCategorizer(e.selection.main.head))),
    r.test && (i = wrapStringTest(r.test, e, i)),
    new SearchCursor(
      e.doc,
      r.unquoted,
      t,
      n,
      r.caseSensitive ? void 0 : (s) => s.toLowerCase(),
      i,
    )
  );
}
function stringWordTest(r, e) {
  return (t, n, i, s) => (
    (s >= t || s + i.length <= n) &&
      ((s = Math.max(0, t - 2)), (i = r.sliceString(s, Math.min(r.length, n + 2)))),
    (e(charBefore(i, t - s)) != state.CharCategory.Word ||
      e(charAfter(i, t - s)) != state.CharCategory.Word) &&
      (e(charAfter(i, n - s)) != state.CharCategory.Word ||
        e(charBefore(i, n - s)) != state.CharCategory.Word)
  );
}
class StringQuery extends QueryType {
  constructor(e) {
    super(e);
  }
  nextMatch(e, t, n) {
    let i = stringCursor(this.spec, e, n, e.doc.length).nextOverlapping();
    if (i.done) {
      let s = Math.min(e.doc.length, t + this.spec.unquoted.length);
      i = stringCursor(this.spec, e, 0, s).nextOverlapping();
    }
    return i.done || (i.value.from == t && i.value.to == n) ? null : i.value;
  }
  prevMatchInRange(e, t, n) {
    for (let i = n; ;) {
      let s = Math.max(t, i - 1e4 - this.spec.unquoted.length),
        l = stringCursor(this.spec, e, s, i),
        o = null;
      for (; !l.nextOverlapping().done;) o = l.value;
      if (o) return o;
      if (s == t) return null;
      i -= 1e4;
    }
  }
  prevMatch(e, t, n) {
    let i = this.prevMatchInRange(e, 0, t);
    return (
      i ||
        (i = this.prevMatchInRange(
          e,
          Math.max(0, n - this.spec.unquoted.length),
          e.doc.length,
        )),
      i && (i.from != t || i.to != n) ? i : null
    );
  }
  getReplacement(e) {
    return this.spec.unquote(this.spec.replace);
  }
  matchAll(e, t) {
    let n = stringCursor(this.spec, e, 0, e.doc.length),
      i = [];
    for (; !n.next().done;) {
      if (i.length >= t) return null;
      i.push(n.value);
    }
    return i;
  }
  highlight(e, t, n, i) {
    let s = stringCursor(
      this.spec,
      e,
      Math.max(0, t - this.spec.unquoted.length),
      Math.min(n + this.spec.unquoted.length, e.doc.length),
    );
    for (; !s.next().done;) i(s.value.from, s.value.to);
  }
}
function wrapRegexpTest(r, e, t) {
  return (n, i, s) => (!t || t(n, i, s)) && r(s[0], e, n, i);
}
function regexpCursor(r, e, t, n) {
  let i;
  return (
    r.wholeWord && (i = regexpWordTest(e.charCategorizer(e.selection.main.head))),
    r.test && (i = wrapRegexpTest(r.test, e, i)),
    new RegExpCursor(
      e.doc,
      r.search,
      {
        ignoreCase: !r.caseSensitive,
        test: i,
      },
      t,
      n,
    )
  );
}
function charBefore(r, e) {
  return r.slice(state.findClusterBreak(r, e, !1), e);
}
function charAfter(r, e) {
  return r.slice(e, state.findClusterBreak(r, e));
}
function regexpWordTest(r) {
  return (e, t, n) =>
    !n[0].length ||
    ((r(charBefore(n.input, n.index)) != state.CharCategory.Word ||
      r(charAfter(n.input, n.index)) != state.CharCategory.Word) &&
      (r(charAfter(n.input, n.index + n[0].length)) != state.CharCategory.Word ||
        r(charBefore(n.input, n.index + n[0].length)) != state.CharCategory.Word));
}
class RegExpQuery extends QueryType {
  nextMatch(e, t, n) {
    let i = regexpCursor(this.spec, e, n, e.doc.length).next();
    return (i.done && (i = regexpCursor(this.spec, e, 0, t).next()), i.done ? null : i.value);
  }
  prevMatchInRange(e, t, n) {
    for (let i = 1; ; i++) {
      let s = Math.max(t, n - i * 1e4),
        l = regexpCursor(this.spec, e, s, n),
        o = null;
      for (; !l.next().done;) o = l.value;
      if (o && (s == t || o.from > s + 10)) return o;
      if (s == t) return null;
    }
  }
  prevMatch(e, t, n) {
    return this.prevMatchInRange(e, 0, t) || this.prevMatchInRange(e, n, e.doc.length);
  }
  getReplacement(e) {
    return this.spec.unquote(this.spec.replace).replace(/\$([$&]|\d+)/g, (t, n) => {
      if (n == "&") return e.match[0];
      if (n == "$") return "$";
      for (let i = n.length; i > 0; i--) {
        let s = +n.slice(0, i);
        if (s > 0 && s < e.match.length) return e.match[s] + n.slice(i);
      }
      return t;
    });
  }
  matchAll(e, t) {
    let n = regexpCursor(this.spec, e, 0, e.doc.length),
      i = [];
    for (; !n.next().done;) {
      if (i.length >= t) return null;
      i.push(n.value);
    }
    return i;
  }
  highlight(e, t, n, i) {
    let s = regexpCursor(this.spec, e, Math.max(0, t - 250), Math.min(n + 250, e.doc.length));
    for (; !s.next().done;) i(s.value.from, s.value.to);
  }
}
const setSearchQuery = state.StateEffect.define(),
  togglePanel = state.StateEffect.define(),
  searchState = state.StateField.define({
    create(r) {
      return new SearchState(defaultQuery(r).create(), null);
    },
    update(r, e) {
      for (let t of e.effects)
        t.is(setSearchQuery)
          ? (r = new SearchState(t.value.create(), r.panel))
          : t.is(togglePanel) &&
            (r = new SearchState(r.query, t.value ? createSearchPanel : null));
      return r;
    },
    provide: (r) => view.showPanel.from(r, (e) => e.panel),
  });
function getSearchQuery(r) {
  let e = r.field(searchState, !1);
  return e ? e.query.spec : defaultQuery(r);
}
function searchPanelOpen(r) {
  var e;
  return ((e = r.field(searchState, !1)) === null || e === void 0 ? void 0 : e.panel) != null;
}
class SearchState {
  constructor(e, t) {
    ((this.query = e), (this.panel = t));
  }
}
const matchMark = view.Decoration.mark({
    class: "cm-searchMatch",
  }),
  selectedMatchMark = view.Decoration.mark({
    class: "cm-searchMatch cm-searchMatch-selected",
  }),
  searchHighlighter = view.ViewPlugin.fromClass(
    class {
      constructor(r) {
        ((this.view = r), (this.decorations = this.highlight(r.state.field(searchState))));
      }
      update(r) {
        let e = r.state.field(searchState);
        (e != r.startState.field(searchState) ||
          r.docChanged ||
          r.selectionSet ||
          r.viewportChanged) &&
          (this.decorations = this.highlight(e));
      }
      highlight({ query: r, panel: e }) {
        if (!e || !r.spec.valid) return view.Decoration.none;
        let { view: t } = this,
          n = new state.RangeSetBuilder();
        for (let i = 0, s = t.visibleRanges, l = s.length; i < l; i++) {
          let { from: o, to: c } = s[i];
          for (; i < l - 1 && c > s[i + 1].from - 500;) c = s[++i].to;
          r.highlight(t.state, o, c, (a, h) => {
            let u = t.state.selection.ranges.some((d) => d.from == a && d.to == h);
            n.add(a, h, u ? selectedMatchMark : matchMark);
          });
        }
        return n.finish();
      }
    },
    {
      decorations: (r) => r.decorations,
    },
  );
function searchCommand(r) {
  return (e) => {
    let t = e.state.field(searchState, !1);
    return t && t.query.spec.valid ? r(e, t) : openSearchPanel(e);
  };
}
const findNext = searchCommand((r, { query: e }) => {
    let { to: t } = r.state.selection.main,
      n = e.nextMatch(r.state, t, t);
    if (!n) return !1;
    let i = state.EditorSelection.single(n.from, n.to),
      s = r.state.facet(searchConfigFacet);
    return (
      r.dispatch({
        selection: i,
        effects: [announceMatch(r, n), s.scrollToMatch(i.main, r)],
        userEvent: "select.search",
      }),
      selectSearchInput(r),
      !0
    );
  }),
  findPrevious = searchCommand((r, { query: e }) => {
    let { state: t } = r,
      { from: n } = t.selection.main,
      i = e.prevMatch(t, n, n);
    if (!i) return !1;
    let s = state.EditorSelection.single(i.from, i.to),
      l = r.state.facet(searchConfigFacet);
    return (
      r.dispatch({
        selection: s,
        effects: [announceMatch(r, i), l.scrollToMatch(s.main, r)],
        userEvent: "select.search",
      }),
      selectSearchInput(r),
      !0
    );
  }),
  selectMatches = searchCommand((r, { query: e }) => {
    let t = e.matchAll(r.state, 1e3);
    return !t || !t.length
      ? !1
      : (r.dispatch({
          selection: state.EditorSelection.create(
            t.map((n) => state.EditorSelection.range(n.from, n.to)),
          ),
          userEvent: "select.search.matches",
        }),
        !0);
  }),
  selectSelectionMatches = ({ state: r, dispatch: e }) => {
    let t = r.selection;
    if (t.ranges.length > 1 || t.main.empty) return !1;
    let { from: n, to: i } = t.main,
      s = [],
      l = 0;
    for (let o = new SearchCursor(r.doc, r.sliceDoc(n, i)); !o.next().done;) {
      if (s.length > 1e3) return !1;
      (o.value.from == n && (l = s.length),
        s.push(state.EditorSelection.range(o.value.from, o.value.to)));
    }
    return (
      e(
        r.update({
          selection: state.EditorSelection.create(s, l),
          userEvent: "select.search.matches",
        }),
      ),
      !0
    );
  },
  replaceNext = searchCommand((r, { query: e }) => {
    let { state: t } = r,
      { from: n, to: i } = t.selection.main;
    if (t.readOnly) return !1;
    let s = e.nextMatch(t, n, n);
    if (!s) return !1;
    let l = s,
      o = [],
      c,
      a,
      h = [];
    l.precise
      ? l.from == n &&
        l.to == i &&
        ((a = t.toText(e.getReplacement(l))),
        o.push({
          from: l.from,
          to: l.to,
          insert: a,
        }),
        (l = e.nextMatch(t, l.from, l.to)),
        h.push(
          view.EditorView.announce.of(
            t.phrase("replaced match on line $", t.doc.lineAt(n).number) + ".",
          ),
        ))
      : (l = e.nextMatch(t, l.from, l.to));
    let u = r.state.changes(o);
    return (
      l &&
        ((c = state.EditorSelection.single(l.from, l.to).map(u)),
        h.push(announceMatch(r, l)),
        h.push(t.facet(searchConfigFacet).scrollToMatch(c.main, r))),
      r.dispatch({
        changes: u,
        selection: c,
        effects: h,
        userEvent: "input.replace",
      }),
      !0
    );
  }),
  replaceAll = searchCommand((r, { query: e }) => {
    if (r.state.readOnly) return !1;
    let t = [];
    for (let i of e.matchAll(r.state, 1e9)) {
      let { from: s, to: l, precise: o } = i;
      o &&
        t.push({
          from: s,
          to: l,
          insert: e.getReplacement(i),
        });
    }
    if (!t.length) return !1;
    let n = r.state.phrase("replaced $ matches", t.length) + ".";
    return (
      r.dispatch({
        changes: t,
        effects: view.EditorView.announce.of(n),
        userEvent: "input.replace.all",
      }),
      !0
    );
  });
function createSearchPanel(r) {
  return r.state.facet(searchConfigFacet).createPanel(r);
}
function defaultQuery(r, e) {
  var t, n, i, s, l;
  let o = r.selection.main,
    c = o.empty || o.to > o.from + 100 ? "" : r.sliceDoc(o.from, o.to);
  if (e && !c) return e;
  let a = r.facet(searchConfigFacet);
  return new SearchQuery({
    search: ((t = e?.literal) !== null && t !== void 0 ? t : a.literal)
      ? c
      : c.replace(/\n/g, "\\n"),
    caseSensitive: (n = e?.caseSensitive) !== null && n !== void 0 ? n : a.caseSensitive,
    literal: (i = e?.literal) !== null && i !== void 0 ? i : a.literal,
    regexp: (s = e?.regexp) !== null && s !== void 0 ? s : a.regexp,
    wholeWord: (l = e?.wholeWord) !== null && l !== void 0 ? l : a.wholeWord,
  });
}
function getSearchInput(r) {
  let e = view.getPanel(r, createSearchPanel);
  return e && e.dom.querySelector("[main-field]");
}
function selectSearchInput(r) {
  let e = getSearchInput(r);
  e && e == r.root.activeElement && e.select();
}
const openSearchPanel = (r) => {
    let e = r.state.field(searchState, !1);
    if (e && e.panel) {
      let t = getSearchInput(r);
      if (t && t != r.root.activeElement) {
        let n = defaultQuery(r.state, e.query.spec);
        (n.valid &&
          r.dispatch({
            effects: setSearchQuery.of(n),
          }),
          t.focus(),
          t.select());
      }
    } else
      r.dispatch({
        effects: [
          togglePanel.of(!0),
          e
            ? setSearchQuery.of(defaultQuery(r.state, e.query.spec))
            : state.StateEffect.appendConfig.of(searchExtensions),
        ],
      });
    return !0;
  },
  closeSearchPanel = (r) => {
    let e = r.state.field(searchState, !1);
    if (!e || !e.panel) return !1;
    let t = view.getPanel(r, createSearchPanel);
    return (
      t && t.dom.contains(r.root.activeElement) && r.focus(),
      r.dispatch({
        effects: togglePanel.of(!1),
      }),
      !0
    );
  },
  searchKeymap = [
    {
      key: "Mod-f",
      run: openSearchPanel,
      scope: "editor search-panel",
    },
    {
      key: "F3",
      run: findNext,
      shift: findPrevious,
      scope: "editor search-panel",
      preventDefault: !0,
    },
    {
      key: "Mod-g",
      run: findNext,
      shift: findPrevious,
      scope: "editor search-panel",
      preventDefault: !0,
    },
    {
      key: "Escape",
      run: closeSearchPanel,
      scope: "editor search-panel",
    },
    {
      key: "Mod-Shift-l",
      run: selectSelectionMatches,
    },
    {
      key: "Mod-Alt-g",
      run: gotoLine,
    },
    {
      key: "Mod-d",
      run: selectNextOccurrence,
      preventDefault: !0,
    },
  ];
class SearchPanel {
  constructor(e) {
    this.view = e;
    let t = (this.query = e.state.field(searchState).query.spec);
    ((this.commit = this.commit.bind(this)),
      (this.searchField = elt("input", {
        value: t.search,
        placeholder: phrase(e, "Find"),
        "aria-label": phrase(e, "Find"),
        class: "cm-textfield",
        name: "search",
        form: "",
        "main-field": "true",
        onchange: this.commit,
        onkeyup: this.commit,
      })),
      (this.replaceField = elt("input", {
        value: t.replace,
        placeholder: phrase(e, "Replace"),
        "aria-label": phrase(e, "Replace"),
        class: "cm-textfield",
        name: "replace",
        form: "",
        onchange: this.commit,
        onkeyup: this.commit,
      })),
      (this.caseField = elt("input", {
        type: "checkbox",
        name: "case",
        form: "",
        checked: t.caseSensitive,
        onchange: this.commit,
      })),
      (this.reField = elt("input", {
        type: "checkbox",
        name: "re",
        form: "",
        checked: t.regexp,
        onchange: this.commit,
      })),
      (this.wordField = elt("input", {
        type: "checkbox",
        name: "word",
        form: "",
        checked: t.wholeWord,
        onchange: this.commit,
      })));
    function n(i, s, l) {
      return elt(
        "button",
        {
          class: "cm-button",
          name: i,
          onclick: s,
          type: "button",
        },
        l,
      );
    }
    this.dom = elt(
      "div",
      {
        onkeydown: (i) => this.keydown(i),
        class: "cm-search",
      },
      [
        this.searchField,
        n("next", () => findNext(e), [phrase(e, "next")]),
        n("prev", () => findPrevious(e), [phrase(e, "previous")]),
        n("select", () => selectMatches(e), [phrase(e, "all")]),
        elt("label", null, [this.caseField, phrase(e, "match case")]),
        elt("label", null, [this.reField, phrase(e, "regexp")]),
        elt("label", null, [this.wordField, phrase(e, "by word")]),
        ...(e.state.readOnly
          ? []
          : [
              elt("br"),
              this.replaceField,
              n("replace", () => replaceNext(e), [phrase(e, "replace")]),
              n("replaceAll", () => replaceAll(e), [phrase(e, "replace all")]),
            ]),
        elt(
          "button",
          {
            name: "close",
            onclick: () => closeSearchPanel(e),
            "aria-label": phrase(e, "close"),
            type: "button",
          },
          ["×"],
        ),
      ],
    );
  }
  commit() {
    let e = new SearchQuery({
      search: this.searchField.value,
      caseSensitive: this.caseField.checked,
      regexp: this.reField.checked,
      wholeWord: this.wordField.checked,
      replace: this.replaceField.value,
    });
    e.eq(this.query) ||
      ((this.query = e),
      this.view.dispatch({
        effects: setSearchQuery.of(e),
      }));
  }
  keydown(e) {
    view.runScopeHandlers(this.view, e, "search-panel")
      ? e.preventDefault()
      : e.keyCode == 13 && e.target == this.searchField
        ? (e.preventDefault(), (e.shiftKey ? findPrevious : findNext)(this.view))
        : e.keyCode == 13 &&
          e.target == this.replaceField &&
          (e.preventDefault(), replaceNext(this.view));
  }
  update(e) {
    for (let t of e.transactions)
      for (let n of t.effects)
        n.is(setSearchQuery) && !n.value.eq(this.query) && this.setQuery(n.value);
  }
  setQuery(e) {
    ((this.query = e),
      (this.searchField.value = e.search),
      (this.replaceField.value = e.replace),
      (this.caseField.checked = e.caseSensitive),
      (this.reField.checked = e.regexp),
      (this.wordField.checked = e.wholeWord));
  }
  mount() {
    this.searchField.select();
  }
  get pos() {
    return 80;
  }
  get top() {
    return this.view.state.facet(searchConfigFacet).top;
  }
}
function phrase(r, e) {
  return r.state.phrase(e);
}
const AnnounceMargin = 30,
  Break = /[\s\.,:;?!]/;
function announceMatch(r, { from: e, to: t }) {
  let n = r.state.doc.lineAt(e),
    i = r.state.doc.lineAt(t).to,
    s = Math.max(n.from, e - AnnounceMargin),
    l = Math.min(i, t + AnnounceMargin),
    o = r.state.sliceDoc(s, l);
  if (s != n.from) {
    for (let c = 0; c < AnnounceMargin; c++)
      if (!Break.test(o[c + 1]) && Break.test(o[c])) {
        o = o.slice(c);
        break;
      }
  }
  if (l != i) {
    for (let c = o.length - 1; c > o.length - AnnounceMargin; c--)
      if (!Break.test(o[c - 1]) && Break.test(o[c])) {
        o = o.slice(0, c);
        break;
      }
  }
  return view.EditorView.announce.of(
    `${r.state.phrase("current match")}. ${o} ${r.state.phrase("on line")} ${n.number}.`,
  );
}
const baseTheme = view.EditorView.baseTheme({
    ".cm-panel.cm-search": {
      padding: "2px 6px 4px",
      position: "relative",
      "& [name=close]": {
        position: "absolute",
        top: "0",
        right: "4px",
        backgroundColor: "inherit",
        border: "none",
        font: "inherit",
        padding: 0,
        margin: 0,
      },
      "& input, & button, & label": {
        margin: ".2em .6em .2em 0",
      },
      "& input[type=checkbox]": {
        marginRight: ".2em",
      },
      "& label": {
        fontSize: "80%",
        whiteSpace: "pre",
      },
    },
    "&light .cm-searchMatch": {
      backgroundColor: "#ffff0054",
    },
    "&dark .cm-searchMatch": {
      backgroundColor: "#00ffff8a",
    },
    "&light .cm-searchMatch-selected": {
      backgroundColor: "#ff6a0054",
    },
    "&dark .cm-searchMatch-selected": {
      backgroundColor: "#ff00ff8a",
    },
  }),
  searchExtensions = [searchState, state.Prec.low(searchHighlighter), baseTheme];
((exports.RegExpCursor = RegExpCursor),
  (exports.SearchCursor = SearchCursor),
  (exports.SearchQuery = SearchQuery),
  (exports.closeSearchPanel = closeSearchPanel),
  (exports.findNext = findNext),
  (exports.findPrevious = findPrevious),
  (exports.getSearchQuery = getSearchQuery),
  (exports.gotoLine = gotoLine),
  (exports.highlightSelectionMatches = highlightSelectionMatches),
  (exports.openSearchPanel = openSearchPanel),
  (exports.replaceAll = replaceAll),
  (exports.replaceNext = replaceNext),
  (exports.search = search),
  (exports.searchKeymap = searchKeymap),
  (exports.searchPanelOpen = searchPanelOpen),
  (exports.selectMatches = selectMatches),
  (exports.selectNextOccurrence = selectNextOccurrence),
  (exports.selectSelectionMatches = selectSelectionMatches),
  (exports.setSearchQuery = setSearchQuery));
