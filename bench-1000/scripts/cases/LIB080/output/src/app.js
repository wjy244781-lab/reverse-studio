"use strict";

var state = require("@codemirror/state"),
  view = require("@codemirror/view"),
  language = require("@codemirror/language"),
  common = require("@lezer/common");
const toggleComment = (e) => {
  let { state: t } = e,
    r = t.doc.lineAt(t.selection.main.from),
    n = getConfig(e.state, r.from);
  return n.line ? toggleLineComment(e) : n.block ? toggleBlockCommentByLine(e) : !1;
};
function command(e, t) {
  return ({ state: r, dispatch: n }) => {
    if (r.readOnly) return !1;
    let l = e(t, r);
    return l ? (n(r.update(l)), !0) : !1;
  };
}
const toggleLineComment = command(changeLineComment, 0),
  lineComment = command(changeLineComment, 1),
  lineUncomment = command(changeLineComment, 2),
  toggleBlockComment = command(changeBlockComment, 0),
  blockComment = command(changeBlockComment, 1),
  blockUncomment = command(changeBlockComment, 2),
  toggleBlockCommentByLine = command(
    (e, t) => changeBlockComment(e, t, selectedLineRanges(t)),
    0,
  );
function getConfig(e, t) {
  let r = e.languageDataAt("commentTokens", t, 1);
  return r.length ? r[0] : {};
}
const SearchMargin = 50;
function findBlockComment(e, { open: t, close: r }, n, l) {
  let o = e.sliceDoc(n - SearchMargin, n),
    s = e.sliceDoc(l, l + SearchMargin),
    c = /\s*$/.exec(o)[0].length,
    i = /^\s*/.exec(s)[0].length,
    a = o.length - c;
  if (o.slice(a - t.length, a) == t && s.slice(i, i + r.length) == r)
    return {
      open: {
        pos: n - c,
        margin: c && 1,
      },
      close: {
        pos: l + i,
        margin: i && 1,
      },
    };
  let u, f;
  l - n <= 2 * SearchMargin
    ? (u = f = e.sliceDoc(n, l))
    : ((u = e.sliceDoc(n, n + SearchMargin)), (f = e.sliceDoc(l - SearchMargin, l)));
  let d = /^\s*/.exec(u)[0].length,
    m = /\s*$/.exec(f)[0].length,
    h = f.length - m - r.length;
  return u.slice(d, d + t.length) == t && f.slice(h, h + r.length) == r
    ? {
        open: {
          pos: n + d + t.length,
          margin: /\s/.test(u.charAt(d + t.length)) ? 1 : 0,
        },
        close: {
          pos: l - m - r.length,
          margin: /\s/.test(f.charAt(h - 1)) ? 1 : 0,
        },
      }
    : null;
}
function selectedLineRanges(e) {
  let t = [];
  for (let r of e.selection.ranges) {
    let n = e.doc.lineAt(r.from),
      l = r.to <= n.to ? n : e.doc.lineAt(r.to);
    l.from > n.from && l.from == r.to && (l = r.to == n.to + 1 ? n : e.doc.lineAt(r.to - 1));
    let o = t.length - 1;
    o >= 0 && t[o].to > n.from
      ? (t[o].to = l.to)
      : t.push({
          from: n.from + /^\s*/.exec(n.text)[0].length,
          to: l.to,
        });
  }
  return t;
}
function changeBlockComment(e, t, r = t.selection.ranges) {
  let n = r.map((o) => getConfig(t, o.from).block);
  if (!n.every((o) => o)) return null;
  let l = r.map((o, s) => findBlockComment(t, n[s], o.from, o.to));
  if (e != 2 && !l.every((o) => o))
    return {
      changes: t.changes(
        r.map((o, s) =>
          l[s]
            ? []
            : [
                {
                  from: o.from,
                  insert: n[s].open + " ",
                },
                {
                  from: o.to,
                  insert: " " + n[s].close,
                },
              ],
        ),
      ),
    };
  if (e != 1 && l.some((o) => o)) {
    let o = [];
    for (let s = 0, c; s < l.length; s++)
      if ((c = l[s])) {
        let i = n[s],
          { open: a, close: u } = c;
        o.push(
          {
            from: a.pos - i.open.length,
            to: a.pos + a.margin,
          },
          {
            from: u.pos - u.margin,
            to: u.pos + i.close.length,
          },
        );
      }
    return {
      changes: o,
    };
  }
  return null;
}
function changeLineComment(e, t, r = t.selection.ranges) {
  let n = [],
    l = -1;
  e: for (let { from: o, to: s } of r) {
    let c = n.length,
      i = 1e9,
      a;
    for (let u = o; u <= s;) {
      let f = t.doc.lineAt(u);
      if (a == null && ((a = getConfig(t, f.from).line), !a)) continue e;
      if (f.from > l && (o == s || s > f.from)) {
        l = f.from;
        let d = /^\s*/.exec(f.text)[0].length,
          m = d == f.length,
          h = f.text.slice(d, d + a.length) == a ? d : -1;
        (d < f.text.length && d < i && (i = d),
          n.push({
            line: f,
            comment: h,
            token: a,
            indent: d,
            empty: m,
            single: !1,
          }));
      }
      u = f.to + 1;
    }
    if (i < 1e9)
      for (let u = c; u < n.length; u++)
        n[u].indent < n[u].line.text.length && (n[u].indent = i);
    n.length == c + 1 && (n[c].single = !0);
  }
  if (e != 2 && n.some((o) => o.comment < 0 && (!o.empty || o.single))) {
    let o = [];
    for (let { line: c, token: i, indent: a, empty: u, single: f } of n)
      (f || !u) &&
        o.push({
          from: c.from + a,
          insert: i + " ",
        });
    let s = t.changes(o);
    return {
      changes: s,
      selection: t.selection.map(s, 1),
    };
  } else if (e != 1 && n.some((o) => o.comment >= 0)) {
    let o = [];
    for (let { line: s, comment: c, token: i } of n)
      if (c >= 0) {
        let a = s.from + c,
          u = a + i.length;
        (s.text[u - s.from] == " " && u++,
          o.push({
            from: a,
            to: u,
          }));
      }
    return {
      changes: o,
    };
  }
  return null;
}
const fromHistory = state.Annotation.define(),
  isolateHistory = state.Annotation.define(),
  invertedEffects = state.Facet.define(),
  historyConfig = state.Facet.define({
    combine(e) {
      return state.combineConfig(
        e,
        {
          minDepth: 100,
          newGroupDelay: 500,
          joinToEvent: (t, r) => r,
        },
        {
          minDepth: Math.max,
          newGroupDelay: Math.min,
          joinToEvent: (t, r) => (n, l) => t(n, l) || r(n, l),
        },
      );
    },
  }),
  historyField_ = state.StateField.define({
    create() {
      return HistoryState.empty;
    },
    update(e, t) {
      let r = t.state.facet(historyConfig),
        n = t.annotation(fromHistory);
      if (n) {
        let i = HistEvent.fromTransaction(t, n.selection),
          a = n.side,
          u = a == 0 ? e.undone : e.done;
        return (
          i
            ? (u = updateBranch(u, u.length, r.minDepth, i))
            : (u = addSelection(u, t.startState.selection)),
          new HistoryState(a == 0 ? n.rest : u, a == 0 ? u : n.rest)
        );
      }
      let l = t.annotation(isolateHistory);
      if (
        ((l == "full" || l == "before") && (e = e.isolate()),
        t.annotation(state.Transaction.addToHistory) === !1)
      )
        return t.changes.empty ? e : e.addMapping(t.changes.desc);
      let o = HistEvent.fromTransaction(t),
        s = t.annotation(state.Transaction.time),
        c = t.annotation(state.Transaction.userEvent);
      return (
        o
          ? (e = e.addChanges(o, s, c, r, t))
          : t.selection &&
            (e = e.addSelection(t.startState.selection, s, c, r.newGroupDelay)),
        (l == "full" || l == "after") && (e = e.isolate()),
        e
      );
    },
    toJSON(e) {
      return {
        done: e.done.map((t) => t.toJSON()),
        undone: e.undone.map((t) => t.toJSON()),
      };
    },
    fromJSON(e) {
      return new HistoryState(
        e.done.map(HistEvent.fromJSON),
        e.undone.map(HistEvent.fromJSON),
      );
    },
  });
function history(e = {}) {
  return [
    historyField_,
    historyConfig.of(e),
    view.EditorView.domEventHandlers({
      beforeinput(t, r) {
        let n =
          t.inputType == "historyUndo" ? undo : t.inputType == "historyRedo" ? redo : null;
        return n ? (t.preventDefault(), n(r)) : !1;
      },
    }),
  ];
}
const historyField = historyField_;
function cmd(e, t) {
  return function ({ state: r, dispatch: n }) {
    if (!t && r.readOnly) return !1;
    let l = r.field(historyField_, !1);
    if (!l) return !1;
    let o = l.pop(e, r, t);
    return o ? (n(o), !0) : !1;
  };
}
const undo = cmd(0, !1),
  redo = cmd(1, !1),
  undoSelection = cmd(0, !0),
  redoSelection = cmd(1, !0);
function depth(e) {
  return function (t) {
    let r = t.field(historyField_, !1);
    if (!r) return 0;
    let n = e == 0 ? r.done : r.undone;
    return n.length - (n.length && !n[0].changes ? 1 : 0);
  };
}
const undoDepth = depth(0),
  redoDepth = depth(1);
function hasSelection(e) {
  return function (t) {
    let r = t.field(historyField_, !1);
    if (!r) return !1;
    let n = e == 0 ? r.done : r.undone;
    return n.length > 0 && n[n.length - 1].selectionsAfter.length > 0;
  };
}
const canUndoSelection = hasSelection(0),
  canRedoSelection = hasSelection(1);
class HistEvent {
  constructor(t, r, n, l, o) {
    ((this.changes = t),
      (this.effects = r),
      (this.mapped = n),
      (this.startSelection = l),
      (this.selectionsAfter = o));
  }
  setSelAfter(t) {
    return new HistEvent(this.changes, this.effects, this.mapped, this.startSelection, t);
  }
  toJSON() {
    var t, r, n;
    return {
      changes: (t = this.changes) === null || t === void 0 ? void 0 : t.toJSON(),
      mapped: (r = this.mapped) === null || r === void 0 ? void 0 : r.toJSON(),
      startSelection:
        (n = this.startSelection) === null || n === void 0 ? void 0 : n.toJSON(),
      selectionsAfter: this.selectionsAfter.map((l) => l.toJSON()),
    };
  }
  static fromJSON(t) {
    return new HistEvent(
      t.changes && state.ChangeSet.fromJSON(t.changes),
      [],
      t.mapped && state.ChangeDesc.fromJSON(t.mapped),
      t.startSelection && state.EditorSelection.fromJSON(t.startSelection),
      t.selectionsAfter.map(state.EditorSelection.fromJSON),
    );
  }
  static fromTransaction(t, r) {
    let n = none;
    for (let l of t.startState.facet(invertedEffects)) {
      let o = l(t);
      o.length && (n = n.concat(o));
    }
    return !n.length && t.changes.empty
      ? null
      : new HistEvent(
          t.changes.invert(t.startState.doc),
          n,
          void 0,
          r || t.startState.selection,
          none,
        );
  }
  static selection(t) {
    return new HistEvent(void 0, none, void 0, void 0, t);
  }
}
function updateBranch(e, t, r, n) {
  let l = t + 1 > r + 20 ? t - r - 1 : 0,
    o = e.slice(l, t);
  return (o.push(n), o);
}
function isAdjacent(e, t) {
  let r = [],
    n = !1;
  return (
    e.iterChangedRanges((l, o) => r.push(l, o)),
    t.iterChangedRanges((l, o, s, c) => {
      for (let i = 0; i < r.length;) {
        let a = r[i++],
          u = r[i++];
        c >= a && s <= u && (n = !0);
      }
    }),
    n
  );
}
function eqSelectionShape(e, t) {
  return (
    e.ranges.length == t.ranges.length &&
    e.ranges.filter((r, n) => r.empty != t.ranges[n].empty).length === 0
  );
}
function conc(e, t) {
  return e.length ? (t.length ? e.concat(t) : e) : t;
}
const none = [],
  MaxSelectionsPerEvent = 200;
function addSelection(e, t) {
  if (e.length) {
    let r = e[e.length - 1],
      n = r.selectionsAfter.slice(
        Math.max(0, r.selectionsAfter.length - MaxSelectionsPerEvent),
      );
    return n.length && n[n.length - 1].eq(t)
      ? e
      : (n.push(t), updateBranch(e, e.length - 1, 1e9, r.setSelAfter(n)));
  } else return [HistEvent.selection([t])];
}
function popSelection(e) {
  let t = e[e.length - 1],
    r = e.slice();
  return (
    (r[e.length - 1] = t.setSelAfter(
      t.selectionsAfter.slice(0, t.selectionsAfter.length - 1),
    )),
    r
  );
}
function addMappingToBranch(e, t) {
  if (!e.length) return e;
  let r = e.length,
    n = none;
  for (; r;) {
    let l = mapEvent(e[r - 1], t, n);
    if ((l.changes && !l.changes.empty) || l.effects.length) {
      let o = e.slice(0, r);
      return ((o[r - 1] = l), o);
    } else ((t = l.mapped), r--, (n = l.selectionsAfter));
  }
  return n.length ? [HistEvent.selection(n)] : none;
}
function mapEvent(e, t, r) {
  let n = conc(e.selectionsAfter.length ? e.selectionsAfter.map((c) => c.map(t)) : none, r);
  if (!e.changes) return HistEvent.selection(n);
  let l = e.changes.map(t),
    o = t.mapDesc(e.changes, !0),
    s = e.mapped ? e.mapped.composeDesc(o) : o;
  return new HistEvent(
    l,
    state.StateEffect.mapEffects(e.effects, t),
    s,
    e.startSelection.map(o),
    n,
  );
}
const joinableUserEvent = /^(input\.type|delete)($|\.)/;
class HistoryState {
  constructor(t, r, n = 0, l = void 0) {
    ((this.done = t), (this.undone = r), (this.prevTime = n), (this.prevUserEvent = l));
  }
  isolate() {
    return this.prevTime ? new HistoryState(this.done, this.undone) : this;
  }
  addChanges(t, r, n, l, o) {
    let s = this.done,
      c = s[s.length - 1];
    return (
      c &&
      c.changes &&
      !c.changes.empty &&
      t.changes &&
      (!n || joinableUserEvent.test(n)) &&
      ((!c.selectionsAfter.length &&
        r - this.prevTime < l.newGroupDelay &&
        l.joinToEvent(o, isAdjacent(c.changes, t.changes))) ||
        n == "input.type.compose")
        ? (s = updateBranch(
            s,
            s.length - 1,
            l.minDepth,
            new HistEvent(
              t.changes.compose(c.changes),
              conc(state.StateEffect.mapEffects(t.effects, c.changes), c.effects),
              c.mapped,
              c.startSelection,
              none,
            ),
          ))
        : (s = updateBranch(s, s.length, l.minDepth, t)),
      new HistoryState(s, none, r, n)
    );
  }
  addSelection(t, r, n, l) {
    let o = this.done.length ? this.done[this.done.length - 1].selectionsAfter : none;
    return o.length > 0 &&
      r - this.prevTime < l &&
      n == this.prevUserEvent &&
      n &&
      /^select($|\.)/.test(n) &&
      eqSelectionShape(o[o.length - 1], t)
      ? this
      : new HistoryState(addSelection(this.done, t), this.undone, r, n);
  }
  addMapping(t) {
    return new HistoryState(
      addMappingToBranch(this.done, t),
      addMappingToBranch(this.undone, t),
      this.prevTime,
      this.prevUserEvent,
    );
  }
  pop(t, r, n) {
    let l = t == 0 ? this.done : this.undone;
    if (l.length == 0) return null;
    let o = l[l.length - 1],
      s =
        o.selectionsAfter[0] ||
        (o.startSelection ? o.startSelection.map(o.changes.invertedDesc, 1) : r.selection);
    if (n && o.selectionsAfter.length)
      return r.update({
        selection: o.selectionsAfter[o.selectionsAfter.length - 1],
        annotations: fromHistory.of({
          side: t,
          rest: popSelection(l),
          selection: s,
        }),
        userEvent: t == 0 ? "select.undo" : "select.redo",
        scrollIntoView: !0,
      });
    if (o.changes) {
      let c = l.length == 1 ? none : l.slice(0, l.length - 1);
      return (
        o.mapped && (c = addMappingToBranch(c, o.mapped)),
        r.update({
          changes: o.changes,
          selection: o.startSelection,
          effects: o.effects,
          annotations: fromHistory.of({
            side: t,
            rest: c,
            selection: s,
          }),
          filter: !1,
          userEvent: t == 0 ? "undo" : "redo",
          scrollIntoView: !0,
        })
      );
    } else return null;
  }
}
HistoryState.empty = new HistoryState(none, none);
const historyKeymap = [
  {
    key: "Mod-z",
    run: undo,
    preventDefault: !0,
  },
  {
    key: "Mod-y",
    mac: "Mod-Shift-z",
    run: redo,
    preventDefault: !0,
  },
  {
    linux: "Ctrl-Shift-z",
    run: redo,
    preventDefault: !0,
  },
  {
    key: "Mod-u",
    run: undoSelection,
    preventDefault: !0,
  },
  {
    key: "Alt-u",
    mac: "Mod-Shift-u",
    run: redoSelection,
    preventDefault: !0,
  },
];
function updateSel(e, t) {
  return state.EditorSelection.create(e.ranges.map(t), e.mainIndex);
}
function setSel(e, t) {
  return e.update({
    selection: t,
    scrollIntoView: !0,
    userEvent: "select",
  });
}
function moveSel({ state: e, dispatch: t }, r) {
  let n = updateSel(e.selection, r);
  return n.eq(e.selection, !0) ? !1 : (t(setSel(e, n)), !0);
}
function rangeEnd(e, t) {
  return state.EditorSelection.cursor(t ? e.to : e.from);
}
function cursorByChar(e, t) {
  return moveSel(e, (r) => (r.empty ? e.moveByChar(r, t) : rangeEnd(r, t)));
}
function ltrAtCursor(e) {
  return e.textDirectionAt(e.state.selection.main.head) == view.Direction.LTR;
}
const cursorCharLeft = (e) => cursorByChar(e, !ltrAtCursor(e)),
  cursorCharRight = (e) => cursorByChar(e, ltrAtCursor(e)),
  cursorCharForward = (e) => cursorByChar(e, !0),
  cursorCharBackward = (e) => cursorByChar(e, !1);
function byCharLogical(e, t, r) {
  let n = t.head,
    l = e.doc.lineAt(n);
  return (
    n == (r ? l.to : l.from)
      ? (n = r ? Math.min(e.doc.length, l.to + 1) : Math.max(0, l.from - 1))
      : (n = l.from + state.findClusterBreak(l.text, n - l.from, r)),
    state.EditorSelection.cursor(n, r ? -1 : 1)
  );
}
function moveByCharLogical(e, t) {
  return moveSel(e, (r) => (r.empty ? byCharLogical(e.state, r, t) : rangeEnd(r, t)));
}
const cursorCharForwardLogical = (e) => moveByCharLogical(e, !0),
  cursorCharBackwardLogical = (e) => moveByCharLogical(e, !1);
function cursorByGroup(e, t) {
  return moveSel(e, (r) => (r.empty ? e.moveByGroup(r, t) : rangeEnd(r, t)));
}
const cursorGroupLeft = (e) => cursorByGroup(e, !ltrAtCursor(e)),
  cursorGroupRight = (e) => cursorByGroup(e, ltrAtCursor(e)),
  cursorGroupForward = (e) => cursorByGroup(e, !0),
  cursorGroupBackward = (e) => cursorByGroup(e, !1);
function toGroupStart(e, t, r) {
  let n = e.state.charCategorizer(t),
    l = n(r),
    o = l != state.CharCategory.Space;
  return (s) => {
    let c = n(s);
    return c != state.CharCategory.Space ? o && c == l : ((o = !1), !0);
  };
}
const cursorGroupForwardWin = (e) =>
    moveSel(e, (t) =>
      t.empty ? e.moveByChar(t, !0, (r) => toGroupStart(e, t.head, r)) : rangeEnd(t, !0),
    ),
  segmenter =
    typeof Intl < "u" && Intl.Segmenter
      ? new Intl.Segmenter(void 0, {
          granularity: "word",
        })
      : null;
function moveBySubword(e, t, r) {
  let n = e.state.charCategorizer(t.from),
    l = state.CharCategory.Space,
    o = t.from,
    s = 0,
    c = !1,
    i = !1,
    a = !1,
    u = (d) => {
      if (c) return !1;
      o += r ? d.length : -d.length;
      let m = n(d),
        h;
      if (
        (m == state.CharCategory.Word && d.charCodeAt(0) < 128 && /[\W_]/.test(d) && (m = -1),
        l == state.CharCategory.Space && (l = m),
        l != m)
      )
        return !1;
      if (l == state.CharCategory.Word)
        if (d.toLowerCase() == d) {
          if (!r && i) return !1;
          a = !0;
        } else if (a) {
          if (r) return !1;
          c = !0;
        } else {
          if (
            i &&
            r &&
            n((h = e.state.sliceDoc(o, o + 1))) == state.CharCategory.Word &&
            h.toLowerCase() == h
          )
            return !1;
          i = !0;
        }
      return (s++, !0);
    },
    f = e.moveByChar(t, r, (d) => (u(d), u));
  if (segmenter && l == state.CharCategory.Word && f.from == t.from + s * (r ? 1 : -1)) {
    let d = Math.min(t.head, f.head),
      m = Math.max(t.head, f.head),
      h = e.state.sliceDoc(d, m);
    if (h.length > 1 && /[\u4E00-\uffff]/.test(h)) {
      let p = Array.from(segmenter.segment(h));
      if (p.length > 1)
        return r
          ? state.EditorSelection.cursor(t.head + p[1].index, -1)
          : state.EditorSelection.cursor(f.head + p[p.length - 1].index, 1);
    }
  }
  return f;
}
function cursorBySubword(e, t) {
  return moveSel(e, (r) => (r.empty ? moveBySubword(e, r, t) : rangeEnd(r, t)));
}
const cursorSubwordForward = (e) => cursorBySubword(e, !0),
  cursorSubwordBackward = (e) => cursorBySubword(e, !1);
function interestingNode(e, t, r) {
  if (t.type.prop(r)) return !0;
  let n = t.to - t.from;
  return (n && (n > 2 || /[^\s,.;:]/.test(e.sliceDoc(t.from, t.to)))) || t.firstChild;
}
function moveBySyntax(e, t, r) {
  let n = language.syntaxTree(e).resolveInner(t.head),
    l = r ? common.NodeProp.closedBy : common.NodeProp.openedBy;
  for (let i = t.head; ;) {
    let a = r ? n.childAfter(i) : n.childBefore(i);
    if (!a) break;
    interestingNode(e, a, l) ? (n = a) : (i = r ? a.to : a.from);
  }
  let o = n.type.prop(l),
    s,
    c;
  return (
    o &&
    (s = r ? language.matchBrackets(e, n.from, 1) : language.matchBrackets(e, n.to, -1)) &&
    s.matched
      ? (c = r ? s.end.to : s.end.from)
      : (c = r ? n.to : n.from),
    state.EditorSelection.cursor(c, r ? -1 : 1)
  );
}
const cursorSyntaxLeft = (e) => moveSel(e, (t) => moveBySyntax(e.state, t, !ltrAtCursor(e))),
  cursorSyntaxRight = (e) => moveSel(e, (t) => moveBySyntax(e.state, t, ltrAtCursor(e)));
function cursorByLine(e, t) {
  return moveSel(e, (r) => {
    if (!r.empty) return rangeEnd(r, t);
    let n = e.moveVertically(r, t);
    return n.head != r.head ? n : e.moveToLineBoundary(r, t);
  });
}
const cursorLineUp = (e) => cursorByLine(e, !1),
  cursorLineDown = (e) => cursorByLine(e, !0);
function pageInfo(e) {
  let t = e.scrollDOM.clientHeight < e.scrollDOM.scrollHeight - 2,
    r = 0,
    n = 0,
    l;
  if (t) {
    for (let o of e.state.facet(view.EditorView.scrollMargins)) {
      let s = o(e);
      (s?.top && (r = Math.max(s?.top, r)), s?.bottom && (n = Math.max(s?.bottom, n)));
    }
    l = e.scrollDOM.clientHeight - r - n;
  } else l = (e.dom.ownerDocument.defaultView || window).innerHeight;
  return {
    marginTop: r,
    marginBottom: n,
    selfScroll: t,
    height: Math.max(e.defaultLineHeight, l - 5),
  };
}
function cursorByPage(e, t) {
  let r = pageInfo(e),
    { state: n } = e,
    l = updateSel(n.selection, (s) =>
      s.empty ? e.moveVertically(s, t, r.height) : rangeEnd(s, t),
    );
  if (l.eq(n.selection)) return !1;
  let o;
  if (r.selfScroll) {
    let s = e.coordsAtPos(n.selection.main.head),
      c = e.scrollDOM.getBoundingClientRect(),
      i = c.top + r.marginTop,
      a = c.bottom - r.marginBottom;
    s &&
      s.top > i &&
      s.bottom < a &&
      (o = view.EditorView.scrollIntoView(l.main.head, {
        y: "start",
        yMargin: s.top - i,
      }));
  }
  return (
    e.dispatch(setSel(n, l), {
      effects: o,
    }),
    !0
  );
}
const cursorPageUp = (e) => cursorByPage(e, !1),
  cursorPageDown = (e) => cursorByPage(e, !0);
function moveByLineBoundary(e, t, r) {
  let n = e.lineBlockAt(t.head),
    l = e.moveToLineBoundary(t, r);
  if (
    (l.head == t.head &&
      l.head != (r ? n.to : n.from) &&
      (l = e.moveToLineBoundary(t, r, !1)),
    !r && l.head == n.from && n.length)
  ) {
    let o = /^\s*/.exec(e.state.sliceDoc(n.from, Math.min(n.from + 100, n.to)))[0].length;
    o && t.head != n.from + o && (l = state.EditorSelection.cursor(n.from + o));
  }
  return l;
}
const cursorLineBoundaryForward = (e) => moveSel(e, (t) => moveByLineBoundary(e, t, !0)),
  cursorLineBoundaryBackward = (e) => moveSel(e, (t) => moveByLineBoundary(e, t, !1)),
  cursorLineBoundaryLeft = (e) =>
    moveSel(e, (t) => moveByLineBoundary(e, t, !ltrAtCursor(e))),
  cursorLineBoundaryRight = (e) =>
    moveSel(e, (t) => moveByLineBoundary(e, t, ltrAtCursor(e))),
  cursorLineStart = (e) => moveSel(e, (t) => e.moveToLineBoundary(t, !1, !1)),
  cursorLineEnd = (e) => moveSel(e, (t) => e.moveToLineBoundary(t, !0, !1));
function toMatchingBracket(e, t, r) {
  let n = !1,
    l = updateSel(e.selection, (o) => {
      let s =
        language.matchBrackets(e, o.head, -1) ||
        language.matchBrackets(e, o.head, 1) ||
        (o.head > 0 && language.matchBrackets(e, o.head - 1, 1)) ||
        (o.head < e.doc.length && language.matchBrackets(e, o.head + 1, -1));
      if (!s || !s.end) return o;
      n = !0;
      let c = s.start.from == o.head ? s.end.to : s.end.from;
      return r ? state.EditorSelection.range(o.anchor, c) : state.EditorSelection.cursor(c);
    });
  return n ? (t(setSel(e, l)), !0) : !1;
}
const cursorMatchingBracket = ({ state: e, dispatch: t }) => toMatchingBracket(e, t, !1),
  selectMatchingBracket = ({ state: e, dispatch: t }) => toMatchingBracket(e, t, !0);
function extendSel(e, t, r) {
  let n = updateSel(e.state.selection, (l) => {
    l.undirectional &&
      l.head >= l.anchor != t &&
      (l = state.EditorSelection.range(l.head, l.anchor));
    let o = r(l);
    return state.EditorSelection.range(
      l.anchor,
      o.head,
      o.goalColumn,
      o.bidiLevel || void 0,
      o.assoc,
    );
  });
  return n.eq(e.state.selection) ? !1 : (e.dispatch(setSel(e.state, n)), !0);
}
function selectByChar(e, t) {
  return extendSel(e, t, (r) => e.moveByChar(r, t));
}
const selectCharLeft = (e) => selectByChar(e, !ltrAtCursor(e)),
  selectCharRight = (e) => selectByChar(e, ltrAtCursor(e)),
  selectCharForward = (e) => selectByChar(e, !0),
  selectCharBackward = (e) => selectByChar(e, !1),
  selectCharForwardLogical = (e) => extendSel(e, !0, (t) => byCharLogical(e.state, t, !0)),
  selectCharBackwardLogical = (e) => extendSel(e, !1, (t) => byCharLogical(e.state, t, !1));
function selectByGroup(e, t) {
  return extendSel(e, t, (r) => e.moveByGroup(r, t));
}
const selectGroupLeft = (e) => selectByGroup(e, !ltrAtCursor(e)),
  selectGroupRight = (e) => selectByGroup(e, ltrAtCursor(e)),
  selectGroupForward = (e) => selectByGroup(e, !0),
  selectGroupBackward = (e) => selectByGroup(e, !1),
  selectGroupForwardWin = (e) =>
    extendSel(e, !0, (t) => e.moveByChar(t, !0, (r) => toGroupStart(e, t.head, r)));
function selectBySubword(e, t) {
  return extendSel(e, t, (r) => moveBySubword(e, r, t));
}
const selectSubwordForward = (e) => selectBySubword(e, !0),
  selectSubwordBackward = (e) => selectBySubword(e, !1),
  selectSyntaxLeft = (e) => {
    let t = !ltrAtCursor(e);
    return extendSel(e, t, (r) => moveBySyntax(e.state, r, t));
  },
  selectSyntaxRight = (e) => {
    let t = ltrAtCursor(e);
    return extendSel(e, t, (r) => moveBySyntax(e.state, r, t));
  };
function selectByLine(e, t) {
  return extendSel(e, t, (r) => e.moveVertically(r, t));
}
const selectLineUp = (e) => selectByLine(e, !1),
  selectLineDown = (e) => selectByLine(e, !0);
function selectByPage(e, t) {
  return extendSel(e, t, (r) => e.moveVertically(r, t, pageInfo(e).height));
}
const selectPageUp = (e) => selectByPage(e, !1),
  selectPageDown = (e) => selectByPage(e, !0),
  selectLineBoundaryForward = (e) => extendSel(e, !0, (t) => moveByLineBoundary(e, t, !0)),
  selectLineBoundaryBackward = (e) => extendSel(e, !1, (t) => moveByLineBoundary(e, t, !1)),
  selectLineBoundaryLeft = (e) => {
    let t = !ltrAtCursor(e);
    return extendSel(e, t, (r) => moveByLineBoundary(e, r, t));
  },
  selectLineBoundaryRight = (e) => {
    let t = ltrAtCursor(e);
    return extendSel(e, t, (r) => moveByLineBoundary(e, r, t));
  },
  selectLineStart = (e) =>
    extendSel(e, !1, (t) => state.EditorSelection.cursor(e.lineBlockAt(t.head).from)),
  selectLineEnd = (e) =>
    extendSel(e, !0, (t) => state.EditorSelection.cursor(e.lineBlockAt(t.head).to)),
  cursorDocStart = ({ state: e, dispatch: t }) => (
    t(
      setSel(e, {
        anchor: 0,
      }),
    ),
    !0
  ),
  cursorDocEnd = ({ state: e, dispatch: t }) => (
    t(
      setSel(e, {
        anchor: e.doc.length,
      }),
    ),
    !0
  ),
  selectDocStart = ({ state: e, dispatch: t }) => (
    t(
      setSel(e, {
        anchor: e.selection.main.anchor,
        head: 0,
      }),
    ),
    !0
  ),
  selectDocEnd = ({ state: e, dispatch: t }) => (
    t(
      setSel(e, {
        anchor: e.selection.main.anchor,
        head: e.doc.length,
      }),
    ),
    !0
  ),
  selectAll = ({ state: e, dispatch: t }) => (
    t(
      e.update({
        selection: {
          anchor: 0,
          head: e.doc.length,
        },
        userEvent: "select",
      }),
    ),
    !0
  ),
  selectLine = ({ state: e, dispatch: t }) => {
    let r = selectedLineBlocks(e).map(({ from: n, to: l }) =>
      state.EditorSelection.undirectionalRange(n, Math.min(l + 1, e.doc.length)),
    );
    return (
      t(
        e.update({
          selection: state.EditorSelection.create(r),
          userEvent: "select",
        }),
      ),
      !0
    );
  },
  selectParentSyntax = ({ state: e, dispatch: t }) => {
    let r = updateSel(e.selection, (n) => {
      let l = language.syntaxTree(e),
        o = l.resolveStack(n.from, 1);
      if (n.empty) {
        let s = l.resolveStack(n.from, -1);
        s.node.from >= o.node.from && s.node.to <= o.node.to && (o = s);
      }
      for (let s = o; s; s = s.next) {
        let { node: c } = s;
        if (
          ((c.from < n.from && c.to >= n.to) || (c.to > n.to && c.from <= n.from)) &&
          s.next
        )
          return state.EditorSelection.undirectionalRange(c.from, c.to);
      }
      return n;
    });
    return r.eq(e.selection) ? !1 : (t(setSel(e, r)), !0);
  };
function addCursorVertically(e, t) {
  let { state: r } = e,
    n = r.selection,
    l = r.selection.ranges.slice();
  for (let o of r.selection.ranges) {
    let s = r.doc.lineAt(o.head);
    if (t ? s.to < e.state.doc.length : s.from > 0)
      for (let c = o; ;) {
        let i = e.moveVertically(c, t);
        if (i.head < s.from || i.head > s.to) {
          l.some((a) => a.head == i.head) || l.push(i);
          break;
        } else {
          if (i.head == c.head) break;
          c = i;
        }
      }
  }
  return l.length == n.ranges.length
    ? !1
    : (e.dispatch(setSel(r, state.EditorSelection.create(l, l.length - 1))), !0);
}
const addCursorAbove = (e) => addCursorVertically(e, !1),
  addCursorBelow = (e) => addCursorVertically(e, !0),
  simplifySelection = ({ state: e, dispatch: t }) => {
    let r = e.selection,
      n = null;
    return (
      r.ranges.length > 1
        ? (n = state.EditorSelection.create([r.main]))
        : r.main.empty ||
          (n = state.EditorSelection.create([state.EditorSelection.cursor(r.main.head)])),
      n ? (t(setSel(e, n)), !0) : !1
    );
  };
function deleteBy(e, t) {
  if (e.state.readOnly) return !1;
  let r = "delete.selection",
    { state: n } = e,
    l = n.changeByRange((o) => {
      let { from: s, to: c } = o;
      if (s == c) {
        let i = t(o);
        (i < s
          ? ((r = "delete.backward"), (i = skipAtomic(e, i, !1)))
          : i > s && ((r = "delete.forward"), (i = skipAtomic(e, i, !0))),
          (s = Math.min(s, i)),
          (c = Math.max(c, i)));
      } else ((s = skipAtomic(e, s, !1)), (c = skipAtomic(e, c, !0)));
      return s == c
        ? {
            range: o,
          }
        : {
            changes: {
              from: s,
              to: c,
            },
            range: state.EditorSelection.cursor(s, s < o.head ? -1 : 1),
          };
    });
  return l.changes.empty
    ? !1
    : (e.dispatch(
        n.update(l, {
          scrollIntoView: !0,
          userEvent: r,
          effects:
            r == "delete.selection"
              ? view.EditorView.announce.of(n.phrase("Selection deleted"))
              : void 0,
        }),
      ),
      !0);
}
function skipAtomic(e, t, r) {
  if (e instanceof view.EditorView)
    for (let n of e.state.facet(view.EditorView.atomicRanges).map((l) => l(e)))
      n.between(t, t, (l, o) => {
        l < t && o > t && (t = r ? o : l);
      });
  return t;
}
const deleteByChar = (e, t, r) =>
    deleteBy(e, (n) => {
      let l = n.from,
        { state: o } = e,
        s = o.doc.lineAt(l),
        c,
        i;
      if (
        r &&
        !t &&
        l > s.from &&
        l < s.from + 200 &&
        !/[^ \t]/.test((c = s.text.slice(0, l - s.from)))
      ) {
        if (c[c.length - 1] == "	") return l - 1;
        let a = state.countColumn(c, o.tabSize),
          u = a % language.getIndentUnit(o) || language.getIndentUnit(o);
        for (let f = 0; f < u && c[c.length - 1 - f] == " "; f++) l--;
        i = l;
      } else
        ((i = state.findClusterBreak(s.text, l - s.from, t, t) + s.from),
          i == l && s.number != (t ? o.doc.lines : 1)
            ? (i += t ? 1 : -1)
            : !t &&
              /[\ufe00-\ufe0f]/.test(s.text.slice(i - s.from, l - s.from)) &&
              (i = state.findClusterBreak(s.text, i - s.from, !1, !1) + s.from));
      return i;
    }),
  deleteCharBackward = (e) => deleteByChar(e, !1, !0),
  deleteCharBackwardStrict = (e) => deleteByChar(e, !1, !1),
  deleteCharForward = (e) => deleteByChar(e, !0, !1),
  deleteByGroup = (e, t) =>
    deleteBy(e, (r) => {
      let n = r.head,
        { state: l } = e,
        o = l.doc.lineAt(n),
        s = l.charCategorizer(n);
      for (let c = null; ;) {
        if (n == (t ? o.to : o.from)) {
          n == r.head && o.number != (t ? l.doc.lines : 1) && (n += t ? 1 : -1);
          break;
        }
        let i = state.findClusterBreak(o.text, n - o.from, t) + o.from,
          a = o.text.slice(Math.min(n, i) - o.from, Math.max(n, i) - o.from),
          u = s(a);
        if (c != null && u != c) break;
        ((a != " " || n != r.head) && (c = u), (n = i));
      }
      return n;
    }),
  deleteGroupBackward = (e) => deleteByGroup(e, !1),
  deleteGroupForward = (e) => deleteByGroup(e, !0),
  deleteGroupForwardWin = (e) =>
    deleteBy(e, (t) => e.moveByChar(t, !0, (r) => toGroupStart(e, t.head, r)).head),
  deleteToLineEnd = (e) =>
    deleteBy(e, (t) => {
      let r = e.lineBlockAt(t.head).to;
      return t.head < r ? r : Math.min(e.state.doc.length, t.head + 1);
    }),
  deleteToLineStart = (e) =>
    deleteBy(e, (t) => {
      let r = e.lineBlockAt(t.head).from;
      return t.head > r ? r : Math.max(0, t.head - 1);
    }),
  deleteLineBoundaryBackward = (e) =>
    deleteBy(e, (t) => {
      let r = e.moveToLineBoundary(t, !1).head;
      return t.head > r ? r : Math.max(0, t.head - 1);
    }),
  deleteLineBoundaryForward = (e) =>
    deleteBy(e, (t) => {
      let r = e.moveToLineBoundary(t, !0).head;
      return t.head < r ? r : Math.min(e.state.doc.length, t.head + 1);
    }),
  deleteTrailingWhitespace = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let r = [];
    for (let n = 0, l = "", o = e.doc.iter(); ;) {
      if ((o.next(), o.lineBreak || o.done)) {
        let s = l.search(/\s+$/);
        if (
          (s > -1 &&
            r.push({
              from: n - (l.length - s),
              to: n,
            }),
          o.done)
        )
          break;
        l = "";
      } else l = o.value;
      n += o.value.length;
    }
    return r.length
      ? (t(
          e.update({
            changes: r,
            userEvent: "delete",
          }),
        ),
        !0)
      : !1;
  },
  splitLine = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let r = e.changeByRange((n) => ({
      changes: {
        from: n.from,
        to: n.to,
        insert: state.Text.of(["", ""]),
      },
      range: state.EditorSelection.cursor(n.from),
    }));
    return (
      t(
        e.update(r, {
          scrollIntoView: !0,
          userEvent: "input",
        }),
      ),
      !0
    );
  },
  transposeChars = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let r = e.changeByRange((n) => {
      if (!n.empty || n.from == 0 || n.from == e.doc.length)
        return {
          range: n,
        };
      let l = n.from,
        o = e.doc.lineAt(l),
        s = l == o.from ? l - 1 : state.findClusterBreak(o.text, l - o.from, !1) + o.from,
        c = l == o.to ? l + 1 : state.findClusterBreak(o.text, l - o.from, !0) + o.from;
      return {
        changes: {
          from: s,
          to: c,
          insert: e.doc.slice(l, c).append(e.doc.slice(s, l)),
        },
        range: state.EditorSelection.cursor(c),
      };
    });
    return r.changes.empty
      ? !1
      : (t(
          e.update(r, {
            scrollIntoView: !0,
            userEvent: "move.character",
          }),
        ),
        !0);
  };
function selectedLineBlocks(e) {
  let t = [],
    r = -1;
  for (let n of e.selection.ranges) {
    let l = e.doc.lineAt(n.from),
      o = e.doc.lineAt(n.to);
    if ((!n.empty && n.to == o.from && (o = e.doc.lineAt(n.to - 1)), r >= l.number)) {
      let s = t[t.length - 1];
      ((s.to = o.to), s.ranges.push(n));
    } else
      t.push({
        from: l.from,
        to: o.to,
        ranges: [n],
      });
    r = o.number + 1;
  }
  return t;
}
function moveLine(e, t, r) {
  if (e.readOnly) return !1;
  let n = [],
    l = [];
  for (let o of selectedLineBlocks(e)) {
    if (r ? o.to == e.doc.length : o.from == 0) continue;
    let s = e.doc.lineAt(r ? o.to + 1 : o.from - 1),
      c = s.length + 1;
    if (r) {
      n.push(
        {
          from: o.to,
          to: s.to,
        },
        {
          from: o.from,
          insert: s.text + e.lineBreak,
        },
      );
      for (let i of o.ranges)
        l.push(
          state.EditorSelection.range(
            Math.min(e.doc.length, i.anchor + c),
            Math.min(e.doc.length, i.head + c),
          ),
        );
    } else {
      n.push(
        {
          from: s.from,
          to: o.from,
        },
        {
          from: o.to,
          insert: e.lineBreak + s.text,
        },
      );
      for (let i of o.ranges) l.push(state.EditorSelection.range(i.anchor - c, i.head - c));
    }
  }
  return n.length
    ? (t(
        e.update({
          changes: n,
          scrollIntoView: !0,
          selection: state.EditorSelection.create(l, e.selection.mainIndex),
          userEvent: "move.line",
        }),
      ),
      !0)
    : !1;
}
const moveLineUp = ({ state: e, dispatch: t }) => moveLine(e, t, !1),
  moveLineDown = ({ state: e, dispatch: t }) => moveLine(e, t, !0);
function copyLine(e, t, r) {
  if (e.readOnly) return !1;
  let n = [];
  for (let o of selectedLineBlocks(e))
    r
      ? n.push({
          from: o.from,
          insert: e.doc.slice(o.from, o.to) + e.lineBreak,
        })
      : n.push({
          from: o.to,
          insert: e.lineBreak + e.doc.slice(o.from, o.to),
        });
  let l = e.changes(n);
  return (
    t(
      e.update({
        changes: l,
        selection: e.selection.map(l, r ? 1 : -1),
        scrollIntoView: !0,
        userEvent: "input.copyline",
      }),
    ),
    !0
  );
}
const copyLineUp = ({ state: e, dispatch: t }) => copyLine(e, t, !1),
  copyLineDown = ({ state: e, dispatch: t }) => copyLine(e, t, !0),
  deleteLine = (e) => {
    if (e.state.readOnly) return !1;
    let { state: t } = e,
      r = t.changes(
        selectedLineBlocks(t).map(
          ({ from: l, to: o }) => (
            l > 0 ? l-- : o < t.doc.length && o++,
            {
              from: l,
              to: o,
            }
          ),
        ),
      ),
      n = updateSel(t.selection, (l) => {
        let o;
        if (e.lineWrapping) {
          let s = e.lineBlockAt(l.head),
            c = e.coordsAtPos(l.head, l.assoc || 1);
          c && (o = s.bottom + e.documentTop - c.bottom + e.defaultLineHeight / 2);
        }
        return e.moveVertically(l, !0, o);
      }).map(r);
    return (
      e.dispatch({
        changes: r,
        selection: n,
        scrollIntoView: !0,
        userEvent: "delete.line",
      }),
      !0
    );
  },
  insertNewline = ({ state: e, dispatch: t }) => (
    t(
      e.update(e.replaceSelection(e.lineBreak), {
        scrollIntoView: !0,
        userEvent: "input",
      }),
    ),
    !0
  ),
  insertNewlineKeepIndent = ({ state: e, dispatch: t }) => (
    t(
      e.update(
        e.changeByRange((r) => {
          let n = /^\s*/.exec(e.doc.lineAt(r.from).text)[0];
          return {
            changes: {
              from: r.from,
              to: r.to,
              insert: e.lineBreak + n,
            },
            range: state.EditorSelection.cursor(r.from + n.length + 1),
          };
        }),
        {
          scrollIntoView: !0,
          userEvent: "input",
        },
      ),
    ),
    !0
  );
function isBetweenBrackets(e, t) {
  if (/\(\)|\[\]|\{\}/.test(e.sliceDoc(t - 1, t + 1)))
    return {
      from: t,
      to: t,
    };
  let r = language.syntaxTree(e).resolveInner(t),
    n = r.childBefore(t),
    l = r.childAfter(t),
    o;
  return n &&
    l &&
    n.to <= t &&
    l.from >= t &&
    (o = n.type.prop(common.NodeProp.closedBy)) &&
    o.indexOf(l.name) > -1 &&
    e.doc.lineAt(n.to).from == e.doc.lineAt(l.from).from &&
    !/\S/.test(e.sliceDoc(n.to, l.from))
    ? {
        from: n.to,
        to: l.from,
      }
    : null;
}
const insertNewlineAndIndent = newlineAndIndent(!1),
  insertBlankLine = newlineAndIndent(!0);
function newlineAndIndent(e) {
  return ({ state: t, dispatch: r }) => {
    if (t.readOnly) return !1;
    let n = t.changeByRange((l) => {
      let { from: o, to: s } = l,
        c = t.doc.lineAt(o),
        i = !e && o == s && isBetweenBrackets(t, o);
      e && (o = s = (s <= c.to ? c : t.doc.lineAt(s)).to);
      let a = new language.IndentContext(t, {
          simulateBreak: o,
          simulateDoubleBreak: !!i,
        }),
        u = language.getIndentation(a, o);
      for (
        u == null && (u = state.countColumn(/^\s*/.exec(t.doc.lineAt(o).text)[0], t.tabSize));
        s < c.to && /\s/.test(c.text[s - c.from]);
      )
        s++;
      i
        ? ({ from: o, to: s } = i)
        : o > c.from && o < c.from + 100 && !/\S/.test(c.text.slice(0, o)) && (o = c.from);
      let f = ["", language.indentString(t, u)];
      return (
        i && f.push(language.indentString(t, a.lineIndent(c.from, -1))),
        {
          changes: {
            from: o,
            to: s,
            insert: state.Text.of(f),
          },
          range: state.EditorSelection.cursor(o + 1 + f[1].length),
        }
      );
    });
    return (
      r(
        t.update(n, {
          scrollIntoView: !0,
          userEvent: "input",
        }),
      ),
      !0
    );
  };
}
function changeBySelectedLine(e, t) {
  let r = -1;
  return e.changeByRange((n) => {
    let l = [];
    for (let s = n.from; s <= n.to;) {
      let c = e.doc.lineAt(s);
      (c.number > r && (n.empty || n.to > c.from) && (t(c, l, n), (r = c.number)),
        (s = c.to + 1));
    }
    let o = e.changes(l);
    return {
      changes: l,
      range: state.EditorSelection.range(o.mapPos(n.anchor, 1), o.mapPos(n.head, 1)),
    };
  });
}
const indentSelection = ({ state: e, dispatch: t }) => {
    if (e.readOnly) return !1;
    let r = Object.create(null),
      n = new language.IndentContext(e, {
        overrideIndentation: (o) => {
          let s = r[o];
          return s ?? -1;
        },
      }),
      l = changeBySelectedLine(e, (o, s, c) => {
        let i = language.getIndentation(n, o.from);
        if (i == null) return;
        /\S/.test(o.text) || (i = 0);
        let a = /^\s*/.exec(o.text)[0],
          u = language.indentString(e, i);
        (a != u || c.from < o.from + a.length) &&
          ((r[o.from] = i),
          s.push({
            from: o.from,
            to: o.from + a.length,
            insert: u,
          }));
      });
    return (
      l.changes.empty ||
        t(
          e.update(l, {
            userEvent: "indent",
          }),
        ),
      !0
    );
  },
  indentMore = ({ state: e, dispatch: t }) =>
    e.readOnly
      ? !1
      : (t(
          e.update(
            changeBySelectedLine(e, (r, n) => {
              n.push({
                from: r.from,
                insert: e.facet(language.indentUnit),
              });
            }),
            {
              userEvent: "input.indent",
            },
          ),
        ),
        !0),
  indentLess = ({ state: e, dispatch: t }) =>
    e.readOnly
      ? !1
      : (t(
          e.update(
            changeBySelectedLine(e, (r, n) => {
              let l = /^\s*/.exec(r.text)[0];
              if (!l) return;
              let o = state.countColumn(l, e.tabSize),
                s = 0,
                c = language.indentString(e, Math.max(0, o - language.getIndentUnit(e)));
              for (; s < l.length && s < c.length && l.charCodeAt(s) == c.charCodeAt(s);) s++;
              n.push({
                from: r.from + s,
                to: r.from + l.length,
                insert: c.slice(s),
              });
            }),
            {
              userEvent: "delete.dedent",
            },
          ),
        ),
        !0),
  toggleTabFocusMode = (e) => (e.setTabFocusMode(), !0),
  temporarilySetTabFocusMode = (e) => (e.setTabFocusMode(2e3), !0),
  insertTab = ({ state: e, dispatch: t }) =>
    e.selection.ranges.some((r) => !r.empty)
      ? indentMore({
          state: e,
          dispatch: t,
        })
      : (t(
          e.update(e.replaceSelection("	"), {
            scrollIntoView: !0,
            userEvent: "input",
          }),
        ),
        !0),
  emacsStyleKeymap = [
    {
      key: "Ctrl-b",
      run: cursorCharLeft,
      shift: selectCharLeft,
      preventDefault: !0,
    },
    {
      key: "Ctrl-f",
      run: cursorCharRight,
      shift: selectCharRight,
    },
    {
      key: "Ctrl-p",
      run: cursorLineUp,
      shift: selectLineUp,
    },
    {
      key: "Ctrl-n",
      run: cursorLineDown,
      shift: selectLineDown,
    },
    {
      key: "Ctrl-a",
      run: cursorLineStart,
      shift: selectLineStart,
    },
    {
      key: "Ctrl-e",
      run: cursorLineEnd,
      shift: selectLineEnd,
    },
    {
      key: "Ctrl-d",
      run: deleteCharForward,
    },
    {
      key: "Ctrl-h",
      run: deleteCharBackward,
    },
    {
      key: "Ctrl-k",
      run: deleteToLineEnd,
    },
    {
      key: "Ctrl-Alt-h",
      run: deleteGroupBackward,
    },
    {
      key: "Ctrl-o",
      run: splitLine,
    },
    {
      key: "Ctrl-t",
      run: transposeChars,
    },
    {
      key: "Ctrl-v",
      run: cursorPageDown,
    },
  ],
  standardKeymap = [
    {
      key: "ArrowLeft",
      run: cursorCharLeft,
      shift: selectCharLeft,
      preventDefault: !0,
    },
    {
      key: "Mod-ArrowLeft",
      mac: "Alt-ArrowLeft",
      run: cursorGroupLeft,
      shift: selectGroupLeft,
      preventDefault: !0,
    },
    {
      mac: "Cmd-ArrowLeft",
      run: cursorLineBoundaryLeft,
      shift: selectLineBoundaryLeft,
      preventDefault: !0,
    },
    {
      key: "ArrowRight",
      run: cursorCharRight,
      shift: selectCharRight,
      preventDefault: !0,
    },
    {
      key: "Mod-ArrowRight",
      mac: "Alt-ArrowRight",
      run: cursorGroupRight,
      shift: selectGroupRight,
      preventDefault: !0,
    },
    {
      mac: "Cmd-ArrowRight",
      run: cursorLineBoundaryRight,
      shift: selectLineBoundaryRight,
      preventDefault: !0,
    },
    {
      key: "ArrowUp",
      run: cursorLineUp,
      shift: selectLineUp,
      preventDefault: !0,
    },
    {
      mac: "Cmd-ArrowUp",
      run: cursorDocStart,
      shift: selectDocStart,
    },
    {
      mac: "Ctrl-ArrowUp",
      run: cursorPageUp,
      shift: selectPageUp,
    },
    {
      key: "ArrowDown",
      run: cursorLineDown,
      shift: selectLineDown,
      preventDefault: !0,
    },
    {
      mac: "Cmd-ArrowDown",
      run: cursorDocEnd,
      shift: selectDocEnd,
    },
    {
      mac: "Ctrl-ArrowDown",
      run: cursorPageDown,
      shift: selectPageDown,
    },
    {
      key: "PageUp",
      run: cursorPageUp,
      shift: selectPageUp,
    },
    {
      key: "PageDown",
      run: cursorPageDown,
      shift: selectPageDown,
    },
    {
      key: "Home",
      run: cursorLineBoundaryBackward,
      shift: selectLineBoundaryBackward,
      preventDefault: !0,
    },
    {
      key: "Mod-Home",
      run: cursorDocStart,
      shift: selectDocStart,
    },
    {
      key: "End",
      run: cursorLineBoundaryForward,
      shift: selectLineBoundaryForward,
      preventDefault: !0,
    },
    {
      key: "Mod-End",
      run: cursorDocEnd,
      shift: selectDocEnd,
    },
    {
      key: "Enter",
      run: insertNewlineAndIndent,
      shift: insertNewlineAndIndent,
    },
    {
      key: "Mod-a",
      run: selectAll,
    },
    {
      key: "Backspace",
      run: deleteCharBackward,
      shift: deleteCharBackward,
      preventDefault: !0,
    },
    {
      key: "Delete",
      run: deleteCharForward,
      preventDefault: !0,
    },
    {
      key: "Mod-Backspace",
      mac: "Alt-Backspace",
      run: deleteGroupBackward,
      preventDefault: !0,
    },
    {
      key: "Mod-Delete",
      mac: "Alt-Delete",
      run: deleteGroupForward,
      preventDefault: !0,
    },
    {
      mac: "Mod-Backspace",
      run: deleteLineBoundaryBackward,
      preventDefault: !0,
    },
    {
      mac: "Mod-Delete",
      run: deleteLineBoundaryForward,
      preventDefault: !0,
    },
  ].concat(
    emacsStyleKeymap.map((e) => ({
      mac: e.key,
      run: e.run,
      shift: e.shift,
    })),
  ),
  defaultKeymap = [
    {
      key: "Alt-ArrowLeft",
      mac: "Ctrl-ArrowLeft",
      run: cursorSyntaxLeft,
      shift: selectSyntaxLeft,
    },
    {
      key: "Alt-ArrowRight",
      mac: "Ctrl-ArrowRight",
      run: cursorSyntaxRight,
      shift: selectSyntaxRight,
    },
    {
      key: "Alt-ArrowUp",
      run: moveLineUp,
    },
    {
      key: "Shift-Alt-ArrowUp",
      run: copyLineUp,
    },
    {
      key: "Alt-ArrowDown",
      run: moveLineDown,
    },
    {
      key: "Shift-Alt-ArrowDown",
      run: copyLineDown,
    },
    {
      key: "Mod-Alt-ArrowUp",
      run: addCursorAbove,
    },
    {
      key: "Mod-Alt-ArrowDown",
      run: addCursorBelow,
    },
    {
      key: "Escape",
      run: simplifySelection,
    },
    {
      key: "Mod-Enter",
      run: insertBlankLine,
    },
    {
      key: "Alt-l",
      mac: "Ctrl-l",
      run: selectLine,
    },
    {
      key: "Mod-i",
      run: selectParentSyntax,
      preventDefault: !0,
    },
    {
      key: "Mod-[",
      run: indentLess,
    },
    {
      key: "Mod-]",
      run: indentMore,
    },
    {
      key: "Mod-Alt-\\",
      run: indentSelection,
    },
    {
      key: "Shift-Mod-k",
      run: deleteLine,
    },
    {
      key: "Shift-Mod-\\",
      run: cursorMatchingBracket,
    },
    {
      key: "Mod-/",
      run: toggleComment,
    },
    {
      key: "Alt-A",
      mac: "Ctrl-A",
      run: toggleBlockComment,
    },
    {
      key: "Ctrl-m",
      mac: "Shift-Alt-m",
      run: toggleTabFocusMode,
    },
  ].concat(standardKeymap),
  indentWithTab = {
    key: "Tab",
    run: indentMore,
    shift: indentLess,
  };
((exports.addCursorAbove = addCursorAbove),
  (exports.addCursorBelow = addCursorBelow),
  (exports.blockComment = blockComment),
  (exports.blockUncomment = blockUncomment),
  (exports.canRedoSelection = canRedoSelection),
  (exports.canUndoSelection = canUndoSelection),
  (exports.copyLineDown = copyLineDown),
  (exports.copyLineUp = copyLineUp),
  (exports.cursorCharBackward = cursorCharBackward),
  (exports.cursorCharBackwardLogical = cursorCharBackwardLogical),
  (exports.cursorCharForward = cursorCharForward),
  (exports.cursorCharForwardLogical = cursorCharForwardLogical),
  (exports.cursorCharLeft = cursorCharLeft),
  (exports.cursorCharRight = cursorCharRight),
  (exports.cursorDocEnd = cursorDocEnd),
  (exports.cursorDocStart = cursorDocStart),
  (exports.cursorGroupBackward = cursorGroupBackward),
  (exports.cursorGroupForward = cursorGroupForward),
  (exports.cursorGroupForwardWin = cursorGroupForwardWin),
  (exports.cursorGroupLeft = cursorGroupLeft),
  (exports.cursorGroupRight = cursorGroupRight),
  (exports.cursorLineBoundaryBackward = cursorLineBoundaryBackward),
  (exports.cursorLineBoundaryForward = cursorLineBoundaryForward),
  (exports.cursorLineBoundaryLeft = cursorLineBoundaryLeft),
  (exports.cursorLineBoundaryRight = cursorLineBoundaryRight),
  (exports.cursorLineDown = cursorLineDown),
  (exports.cursorLineEnd = cursorLineEnd),
  (exports.cursorLineStart = cursorLineStart),
  (exports.cursorLineUp = cursorLineUp),
  (exports.cursorMatchingBracket = cursorMatchingBracket),
  (exports.cursorPageDown = cursorPageDown),
  (exports.cursorPageUp = cursorPageUp),
  (exports.cursorSubwordBackward = cursorSubwordBackward),
  (exports.cursorSubwordForward = cursorSubwordForward),
  (exports.cursorSyntaxLeft = cursorSyntaxLeft),
  (exports.cursorSyntaxRight = cursorSyntaxRight),
  (exports.defaultKeymap = defaultKeymap),
  (exports.deleteCharBackward = deleteCharBackward),
  (exports.deleteCharBackwardStrict = deleteCharBackwardStrict),
  (exports.deleteCharForward = deleteCharForward),
  (exports.deleteGroupBackward = deleteGroupBackward),
  (exports.deleteGroupForward = deleteGroupForward),
  (exports.deleteGroupForwardWin = deleteGroupForwardWin),
  (exports.deleteLine = deleteLine),
  (exports.deleteLineBoundaryBackward = deleteLineBoundaryBackward),
  (exports.deleteLineBoundaryForward = deleteLineBoundaryForward),
  (exports.deleteToLineEnd = deleteToLineEnd),
  (exports.deleteToLineStart = deleteToLineStart),
  (exports.deleteTrailingWhitespace = deleteTrailingWhitespace),
  (exports.emacsStyleKeymap = emacsStyleKeymap),
  (exports.history = history),
  (exports.historyField = historyField),
  (exports.historyKeymap = historyKeymap),
  (exports.indentLess = indentLess),
  (exports.indentMore = indentMore),
  (exports.indentSelection = indentSelection),
  (exports.indentWithTab = indentWithTab),
  (exports.insertBlankLine = insertBlankLine),
  (exports.insertNewline = insertNewline),
  (exports.insertNewlineAndIndent = insertNewlineAndIndent),
  (exports.insertNewlineKeepIndent = insertNewlineKeepIndent),
  (exports.insertTab = insertTab),
  (exports.invertedEffects = invertedEffects),
  (exports.isolateHistory = isolateHistory),
  (exports.lineComment = lineComment),
  (exports.lineUncomment = lineUncomment),
  (exports.moveLineDown = moveLineDown),
  (exports.moveLineUp = moveLineUp),
  (exports.redo = redo),
  (exports.redoDepth = redoDepth),
  (exports.redoSelection = redoSelection),
  (exports.selectAll = selectAll),
  (exports.selectCharBackward = selectCharBackward),
  (exports.selectCharBackwardLogical = selectCharBackwardLogical),
  (exports.selectCharForward = selectCharForward),
  (exports.selectCharForwardLogical = selectCharForwardLogical),
  (exports.selectCharLeft = selectCharLeft),
  (exports.selectCharRight = selectCharRight),
  (exports.selectDocEnd = selectDocEnd),
  (exports.selectDocStart = selectDocStart),
  (exports.selectGroupBackward = selectGroupBackward),
  (exports.selectGroupForward = selectGroupForward),
  (exports.selectGroupForwardWin = selectGroupForwardWin),
  (exports.selectGroupLeft = selectGroupLeft),
  (exports.selectGroupRight = selectGroupRight),
  (exports.selectLine = selectLine),
  (exports.selectLineBoundaryBackward = selectLineBoundaryBackward),
  (exports.selectLineBoundaryForward = selectLineBoundaryForward),
  (exports.selectLineBoundaryLeft = selectLineBoundaryLeft),
  (exports.selectLineBoundaryRight = selectLineBoundaryRight),
  (exports.selectLineDown = selectLineDown),
  (exports.selectLineEnd = selectLineEnd),
  (exports.selectLineStart = selectLineStart),
  (exports.selectLineUp = selectLineUp),
  (exports.selectMatchingBracket = selectMatchingBracket),
  (exports.selectPageDown = selectPageDown),
  (exports.selectPageUp = selectPageUp),
  (exports.selectParentSyntax = selectParentSyntax),
  (exports.selectSubwordBackward = selectSubwordBackward),
  (exports.selectSubwordForward = selectSubwordForward),
  (exports.selectSyntaxLeft = selectSyntaxLeft),
  (exports.selectSyntaxRight = selectSyntaxRight),
  (exports.simplifySelection = simplifySelection),
  (exports.splitLine = splitLine),
  (exports.standardKeymap = standardKeymap),
  (exports.temporarilySetTabFocusMode = temporarilySetTabFocusMode),
  (exports.toggleBlockComment = toggleBlockComment),
  (exports.toggleBlockCommentByLine = toggleBlockCommentByLine),
  (exports.toggleComment = toggleComment),
  (exports.toggleLineComment = toggleLineComment),
  (exports.toggleTabFocusMode = toggleTabFocusMode),
  (exports.transposeChars = transposeChars),
  (exports.undo = undo),
  (exports.undoDepth = undoDepth),
  (exports.undoSelection = undoSelection));
