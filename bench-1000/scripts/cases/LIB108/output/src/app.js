(function (h, f) {
  typeof exports == "object" && typeof module < "u"
    ? (module.exports = f())
    : typeof define == "function" && define.amd
      ? define(f)
      : ((h = typeof globalThis < "u" ? globalThis : h || self), (h.resolveURI = f()));
})(this, function () {
  "use strict";

  const h = /^[\w+.-]+:\/\//,
    f = /^([\w+.-]+:)\/\/([^@/#?]*@)?(\[[^\]]+\]|[^:/#?]*)(:\d+)?(\/[^#?]*)?(\?[^#]*)?(#.*)?/,
    U = /^file:(?:\/\/((?![a-z]:)[^/#?]*)?)?(\/?[^#?]*)(\?[^#]*)?(#.*)?/i;
  function W(e) {
    return h.test(e);
  }
  function g(e) {
    return e.startsWith("//");
  }
  function p(e) {
    return e.startsWith("/");
  }
  function R(e) {
    return e.startsWith("file:");
  }
  function m(e) {
    return /^[.?#]/.test(e);
  }
  function l(e) {
    const s = f.exec(e);
    return d(s[1], s[2] || "", s[3], s[4] || "", s[5] || "/", s[6] || "", s[7] || "");
  }
  function v(e) {
    const s = U.exec(e),
      t = s[2];
    return d("file:", "", s[1] || "", "", p(t) ? t : "/" + t, s[3] || "", s[4] || "");
  }
  function d(e, s, t, n, i, r, o) {
    return {
      scheme: e,
      user: s,
      host: t,
      port: n,
      path: i,
      query: r,
      hash: o,
      type: 7,
    };
  }
  function y(e) {
    if (g(e)) {
      const t = l("http:" + e);
      return ((t.scheme = ""), (t.type = 6), t);
    }
    if (p(e)) {
      const t = l("http://foo.com" + e);
      return ((t.scheme = ""), (t.host = ""), (t.type = 5), t);
    }
    if (R(e)) return v(e);
    if (W(e)) return l(e);
    const s = l("http://foo.com/" + e);
    return (
      (s.scheme = ""),
      (s.host = ""),
      (s.type = e ? (e.startsWith("?") ? 3 : e.startsWith("#") ? 2 : 4) : 1),
      s
    );
  }
  function T(e) {
    if (e.endsWith("/..")) return e;
    const s = e.lastIndexOf("/");
    return e.slice(0, s + 1);
  }
  function q(e, s) {
    (x(s, s.type), e.path === "/" ? (e.path = s.path) : (e.path = T(s.path) + e.path));
  }
  function x(e, s) {
    const t = s <= 4,
      n = e.path.split("/");
    let i = 1,
      r = 0,
      o = !1;
    for (let c = 1; c < n.length; c++) {
      const a = n[c];
      if (!a) {
        o = !0;
        continue;
      }
      if (((o = !1), a !== ".")) {
        if (a === "..") {
          r ? ((o = !0), r--, i--) : t && (n[i++] = a);
          continue;
        }
        ((n[i++] = a), r++);
      }
    }
    let u = "";
    for (let c = 1; c < i; c++) u += "/" + n[c];
    ((!u || (o && !u.endsWith("/.."))) && (u += "/"), (e.path = u));
  }
  function w(e, s) {
    if (!e && !s) return "";
    const t = y(e);
    let n = t.type;
    if (s && n !== 7) {
      const r = y(s),
        o = r.type;
      switch (n) {
        case 1:
          t.hash = r.hash;
        case 2:
          t.query = r.query;
        case 3:
        case 4:
          q(t, r);
        case 5:
          ((t.user = r.user), (t.host = r.host), (t.port = r.port));
        case 6:
          t.scheme = r.scheme;
      }
      o > n && (n = o);
    }
    x(t, n);
    const i = t.query + t.hash;
    switch (n) {
      case 2:
      case 3:
        return i;
      case 4: {
        const r = t.path.slice(1);
        return r ? (m(s || e) && !m(r) ? "./" + r + i : r + i) : i || ".";
      }
      case 5:
        return t.path + i;
      default:
        return t.scheme + "//" + t.user + t.host + t.port + t.path + i;
    }
  }
  return w;
});
