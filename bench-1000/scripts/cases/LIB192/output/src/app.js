import {
  ScriptText as A,
  StyleText as O,
  TextareaText as j,
  Element as k,
  TagName as E,
  Attribute as b,
  AttributeName as S,
  CloseTag as V,
  AttributeValue as y,
  UnquotedAttributeValue as x,
} from "./parser.terms.js";
import { parseMixed as q } from "@lezer/common";
function T(n, a) {
  let r = Object.create(null);
  for (let f of n.getChildren(b)) {
    let l = f.getChild(S),
      o = f.getChild(y) || f.getChild(x);
    l &&
      (r[a.read(l.from, l.to)] = o
        ? o.type.id == y
          ? a.read(o.from + 1, o.to - 1)
          : a.read(o.from, o.to)
        : "");
  }
  return r;
}
function v(n, a) {
  let r = n.getChild(E);
  return r ? a.read(r.from, r.to) : " ";
}
function C(n, a, r) {
  let f;
  for (let l of r)
    if (!l.attrs || l.attrs(f || (f = T(n.node.parent.firstChild, a))))
      return {
        parser: l.parser,
        bracketed: !0,
      };
  return null;
}
export function configureNesting(n = [], a = []) {
  let r = [],
    f = [],
    l = [],
    o = [];
  for (let t of n)
    (t.tag == "script" ? r : t.tag == "style" ? f : t.tag == "textarea" ? l : o).push(t);
  let h = a.length ? Object.create(null) : null;
  for (let t of a) (h[t.name] || (h[t.name] = [])).push(t);
  return q((t, s) => {
    let u = t.type.id;
    if (u == A) return C(t, s, r);
    if (u == O) return C(t, s, f);
    if (u == j) return C(t, s, l);
    if (u == k && o.length) {
      let m = t.node,
        i = m.firstChild,
        g = i && v(i, s),
        d;
      if (g) {
        for (let e of o)
          if (e.tag == g && (!e.attrs || e.attrs(d || (d = T(i, s))))) {
            let p = m.lastChild,
              c = p.type.id == V ? p.from : m.to;
            if (c > i.to)
              return {
                parser: e.parser,
                overlay: [
                  {
                    from: i.to,
                    to: c,
                  },
                ],
              };
          }
      }
    }
    if (h && u == b) {
      let m = t.node,
        i;
      if ((i = m.firstChild)) {
        let g = h[s.read(i.from, i.to)];
        if (g)
          for (let d of g) {
            if (d.tagName && d.tagName != v(m.parent, s)) continue;
            let e = m.lastChild;
            if (e.type.id == y) {
              let p = e.from + 1,
                c = e.lastChild,
                N = e.to - (c && c.isError ? 0 : 1);
              if (N > p)
                return {
                  parser: d.parser,
                  overlay: [
                    {
                      from: p,
                      to: N,
                    },
                  ],
                  bracketed: !0,
                };
            } else if (e.type.id == x)
              return {
                parser: d.parser,
                overlay: [
                  {
                    from: e.from,
                    to: e.to,
                  },
                ],
              };
          }
      }
    }
    return null;
  });
}
