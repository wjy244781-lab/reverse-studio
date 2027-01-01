"use strict";

var ReactSharedInternals = {
  H: null,
  A: null,
};
function formatProdErrorMessage(t) {
  var r = "https://react.dev/errors/" + t;
  if (1 < arguments.length) {
    r += "?args[]=" + encodeURIComponent(arguments[1]);
    for (var n = 2; n < arguments.length; n++)
      r += "&args[]=" + encodeURIComponent(arguments[n]);
  }
  return (
    "Minified React error #" +
    t +
    "; visit " +
    r +
    " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
  );
}
var isArrayImpl = Array.isArray;
function noop() {}
var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_PORTAL_TYPE = Symbol.for("react.portal"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"),
  REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"),
  REACT_PROFILER_TYPE = Symbol.for("react.profiler"),
  REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"),
  REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"),
  REACT_MEMO_TYPE = Symbol.for("react.memo"),
  REACT_LAZY_TYPE = Symbol.for("react.lazy"),
  REACT_ACTIVITY_TYPE = Symbol.for("react.activity"),
  REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"),
  MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
function getIteratorFn(t) {
  return t === null || typeof t != "object"
    ? null
    : ((t = (MAYBE_ITERATOR_SYMBOL && t[MAYBE_ITERATOR_SYMBOL]) || t["@@iterator"]),
      typeof t == "function" ? t : null);
}
var hasOwnProperty = Object.prototype.hasOwnProperty,
  assign = Object.assign;
function ReactElement(t, r, n) {
  var e = n.ref;
  return {
    $$typeof: REACT_ELEMENT_TYPE,
    type: t,
    key: r,
    ref: e !== void 0 ? e : null,
    props: n,
  };
}
function cloneAndReplaceKey(t, r) {
  return ReactElement(t.type, r, t.props);
}
function isValidElement(t) {
  return typeof t == "object" && t !== null && t.$$typeof === REACT_ELEMENT_TYPE;
}
function escape(t) {
  var r = {
    "=": "=0",
    ":": "=2",
  };
  return (
    "$" +
    t.replace(/[=:]/g, function (n) {
      return r[n];
    })
  );
}
var userProvidedKeyEscapeRegex = /\/+/g;
function getElementKey(t, r) {
  return typeof t == "object" && t !== null && t.key != null
    ? escape("" + t.key)
    : r.toString(36);
}
function resolveThenable(t) {
  switch (t.status) {
    case "fulfilled":
      return t.value;
    case "rejected":
      throw t.reason;
    default:
      switch (
        (typeof t.status == "string"
          ? t.then(noop, noop)
          : ((t.status = "pending"),
            t.then(
              function (r) {
                t.status === "pending" && ((t.status = "fulfilled"), (t.value = r));
              },
              function (r) {
                t.status === "pending" && ((t.status = "rejected"), (t.reason = r));
              },
            )),
        t.status)
      ) {
        case "fulfilled":
          return t.value;
        case "rejected":
          throw t.reason;
      }
  }
  throw t;
}
function mapIntoArray(t, r, n, e, u) {
  var o = typeof t;
  (o === "undefined" || o === "boolean") && (t = null);
  var s = !1;
  if (t === null) s = !0;
  else
    switch (o) {
      case "bigint":
      case "string":
      case "number":
        s = !0;
        break;
      case "object":
        switch (t.$$typeof) {
          case REACT_ELEMENT_TYPE:
          case REACT_PORTAL_TYPE:
            s = !0;
            break;
          case REACT_LAZY_TYPE:
            return ((s = t._init), mapIntoArray(s(t._payload), r, n, e, u));
        }
    }
  if (s)
    return (
      (u = u(t)),
      (s = e === "" ? "." + getElementKey(t, 0) : e),
      isArrayImpl(u)
        ? ((n = ""),
          s != null && (n = s.replace(userProvidedKeyEscapeRegex, "$&/") + "/"),
          mapIntoArray(u, r, n, "", function (p) {
            return p;
          }))
        : u != null &&
          (isValidElement(u) &&
            (u = cloneAndReplaceKey(
              u,
              n +
                (u.key == null || (t && t.key === u.key)
                  ? ""
                  : ("" + u.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") +
                s,
            )),
          r.push(u)),
      1
    );
  s = 0;
  var i = e === "" ? "." : e + ":";
  if (isArrayImpl(t))
    for (var f = 0; f < t.length; f++)
      ((e = t[f]), (o = i + getElementKey(e, f)), (s += mapIntoArray(e, r, n, o, u)));
  else if (((f = getIteratorFn(t)), typeof f == "function"))
    for (t = f.call(t), f = 0; !(e = t.next()).done;)
      ((e = e.value), (o = i + getElementKey(e, f++)), (s += mapIntoArray(e, r, n, o, u)));
  else if (o === "object") {
    if (typeof t.then == "function") return mapIntoArray(resolveThenable(t), r, n, e, u);
    throw (
      (r = String(t)),
      Error(
        formatProdErrorMessage(
          31,
          r === "[object Object]"
            ? "object with keys {" + Object.keys(t).join(", ") + "}"
            : r,
        ),
      )
    );
  }
  return s;
}
function mapChildren(t, r, n) {
  if (t == null) return t;
  var e = [],
    u = 0;
  return (
    mapIntoArray(t, e, "", "", function (o) {
      return r.call(n, o, u++);
    }),
    e
  );
}
function lazyInitializer(t) {
  if (t._status === -1) {
    var r = t._result,
      n = r();
    (n.then(
      function (e) {
        (t._status === 0 || t._status === -1) &&
          ((t._status = 1),
          (t._result = e),
          n.status === void 0 && ((n.status = "fulfilled"), (n.value = e)));
      },
      function (e) {
        (t._status === 0 || t._status === -1) &&
          ((t._status = 2),
          (t._result = e),
          n.status === void 0 && ((n.status = "rejected"), (n.reason = e)));
      },
    ),
      t._status === -1 && ((t._status = 0), (t._result = n)));
  }
  if (t._status === 1) return t._result.default;
  throw t._result;
}
function createCacheRoot() {
  return new WeakMap();
}
function createCacheNode() {
  return {
    s: 0,
    v: void 0,
    o: null,
    p: null,
  };
}
var Children = {
  map: mapChildren,
  forEach: function (t, r, n) {
    mapChildren(
      t,
      function () {
        r.apply(this, arguments);
      },
      n,
    );
  },
  count: function (t) {
    var r = 0;
    return (
      mapChildren(t, function () {
        r++;
      }),
      r
    );
  },
  toArray: function (t) {
    return (
      mapChildren(t, function (r) {
        return r;
      }) || []
    );
  },
  only: function (t) {
    if (!isValidElement(t)) throw Error(formatProdErrorMessage(143));
    return t;
  },
};
((exports.Activity = REACT_ACTIVITY_TYPE),
  (exports.Children = Children),
  (exports.Fragment = REACT_FRAGMENT_TYPE),
  (exports.Profiler = REACT_PROFILER_TYPE),
  (exports.StrictMode = REACT_STRICT_MODE_TYPE),
  (exports.Suspense = REACT_SUSPENSE_TYPE),
  (exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE),
  (exports.__SERVER_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE =
    ReactSharedInternals),
  (exports.cache = function (t) {
    return function () {
      var r = ReactSharedInternals.A;
      if (!r) return t.apply(null, arguments);
      var n = r.getCacheForType(createCacheRoot);
      ((r = n.get(t)), r === void 0 && ((r = createCacheNode()), n.set(t, r)), (n = 0));
      for (var e = arguments.length; n < e; n++) {
        var u = arguments[n];
        if (typeof u == "function" || (typeof u == "object" && u !== null)) {
          var o = r.o;
          (o === null && (r.o = o = new WeakMap()),
            (r = o.get(u)),
            r === void 0 && ((r = createCacheNode()), o.set(u, r)));
        } else
          ((o = r.p),
            o === null && (r.p = o = new Map()),
            (r = o.get(u)),
            r === void 0 && ((r = createCacheNode()), o.set(u, r)));
      }
      if (r.s === 1) return r.v;
      if (r.s === 2) throw r.v;
      try {
        var s = t.apply(null, arguments);
        return ((n = r), (n.s = 1), (n.v = s));
      } catch (i) {
        throw ((s = r), (s.s = 2), (s.v = i), i);
      }
    };
  }),
  (exports.cacheSignal = function () {
    var t = ReactSharedInternals.A;
    return t ? t.cacheSignal() : null;
  }),
  (exports.captureOwnerStack = function () {
    return null;
  }),
  (exports.cloneElement = function (t, r, n) {
    if (t == null) throw Error(formatProdErrorMessage(267, t));
    var e = assign({}, t.props),
      u = t.key;
    if (r != null)
      for (o in (r.key !== void 0 && (u = "" + r.key), r))
        !hasOwnProperty.call(r, o) ||
          o === "key" ||
          o === "__self" ||
          o === "__source" ||
          (o === "ref" && r.ref === void 0) ||
          (e[o] = r[o]);
    var o = arguments.length - 2;
    if (o === 1) e.children = n;
    else if (1 < o) {
      for (var s = Array(o), i = 0; i < o; i++) s[i] = arguments[i + 2];
      e.children = s;
    }
    return ReactElement(t.type, u, e);
  }),
  (exports.createElement = function (t, r, n) {
    var e,
      u = {},
      o = null;
    if (r != null)
      for (e in (r.key !== void 0 && (o = "" + r.key), r))
        hasOwnProperty.call(r, e) &&
          e !== "key" &&
          e !== "__self" &&
          e !== "__source" &&
          (u[e] = r[e]);
    var s = arguments.length - 2;
    if (s === 1) u.children = n;
    else if (1 < s) {
      for (var i = Array(s), f = 0; f < s; f++) i[f] = arguments[f + 2];
      u.children = i;
    }
    if (t && t.defaultProps)
      for (e in ((s = t.defaultProps), s)) u[e] === void 0 && (u[e] = s[e]);
    return ReactElement(t, o, u);
  }),
  (exports.createRef = function () {
    return {
      current: null,
    };
  }),
  (exports.forwardRef = function (t) {
    return {
      $$typeof: REACT_FORWARD_REF_TYPE,
      render: t,
    };
  }),
  (exports.isValidElement = isValidElement),
  (exports.lazy = function (t) {
    return {
      $$typeof: REACT_LAZY_TYPE,
      _payload: {
        _status: -1,
        _result: t,
      },
      _init: lazyInitializer,
    };
  }),
  (exports.memo = function (t, r) {
    return {
      $$typeof: REACT_MEMO_TYPE,
      type: t,
      compare: r === void 0 ? null : r,
    };
  }),
  (exports.use = function (t) {
    return ReactSharedInternals.H.use(t);
  }),
  (exports.useCallback = function (t, r) {
    return ReactSharedInternals.H.useCallback(t, r);
  }),
  (exports.useDebugValue = function () {}),
  (exports.useId = function () {
    return ReactSharedInternals.H.useId();
  }),
  (exports.useMemo = function (t, r) {
    return ReactSharedInternals.H.useMemo(t, r);
  }),
  (exports.version = "19.3.1"));
