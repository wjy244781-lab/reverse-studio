"use strict";

process.env.NODE_ENV !== "production" &&
  (function () {
    function l(e) {
      if (e == null) return null;
      if (typeof e == "function")
        return e.$$typeof === V ? null : e.displayName || e.name || null;
      if (typeof e == "string") return e;
      switch (e) {
        case u:
          return "Fragment";
        case I:
          return "Profiler";
        case Y:
          return "StrictMode";
        case D:
          return "Suspense";
        case F:
          return "SuspenseList";
        case U:
          return "Activity";
        case M:
          return "ViewTransition";
      }
      if (typeof e == "object")
        switch (
          (typeof e.tag == "number" &&
            console.error(
              "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue.",
            ),
          e.$$typeof)
        ) {
          case C:
            return "Portal";
          case L:
            return e.displayName || "Context";
          case x:
            return (e._context.displayName || "Context") + ".Consumer";
          case $:
            var r = e.render;
            return (
              (e = e.displayName),
              e ||
                ((e = r.displayName || r.name || ""),
                (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
              e
            );
          case W:
            return ((r = e.displayName || null), r !== null ? r : l(e.type) || "Memo");
          case f:
            ((r = e._payload), (e = e._init));
            try {
              return l(e(r));
            } catch {}
        }
      return null;
    }
    function E(e) {
      return "" + e;
    }
    function _(e) {
      try {
        E(e);
        var r = !1;
      } catch {
        r = !0;
      }
      if (r) {
        r = console;
        var a = r.error,
          n =
            (typeof Symbol == "function" && Symbol.toStringTag && e[Symbol.toStringTag]) ||
            e.constructor.name ||
            "Object";
        return (
          a.call(
            r,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            n,
          ),
          E(e)
        );
      }
    }
    function b(e) {
      if (e === u) return "<>";
      if (typeof e == "object" && e !== null && e.$$typeof === f) return "<...>";
      try {
        var r = l(e);
        return r ? "<" + r + ">" : "<...>";
      } catch {
        return "<...>";
      }
    }
    function S() {
      var e = p.A;
      return e === null ? null : e.getOwner();
    }
    function d() {
      return Error("react-stack-top-frame");
    }
    function w(e) {
      if (O.call(e, "key")) {
        var r = Object.getOwnPropertyDescriptor(e, "key").get;
        if (r && r.isReactWarning) return !1;
      }
      return e.key !== void 0;
    }
    function P(e, r) {
      function a() {
        y ||
          ((y = !0),
          console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            r,
          ));
      }
      ((a.isReactWarning = !0),
        Object.defineProperty(e, "key", {
          get: a,
          configurable: !0,
        }));
    }
    function h() {
      var e = l(this.type);
      return (
        g[e] ||
          ((g[e] = !0),
          console.error(
            "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.",
          )),
        (e = this.props.ref),
        e !== void 0 ? e : null
      );
    }
    function N(e, r, a, n, o, s) {
      var t = a.ref;
      return (
        (e = {
          $$typeof: v,
          type: e,
          key: r,
          props: a,
          _owner: n,
        }),
        (t !== void 0 ? t : null) !== null
          ? Object.defineProperty(e, "ref", {
              enumerable: !1,
              get: h,
            })
          : Object.defineProperty(e, "ref", {
              enumerable: !1,
              value: null,
            }),
        (e._store = {}),
        Object.defineProperty(e._store, "validated", {
          configurable: !1,
          enumerable: !1,
          writable: !0,
          value: 0,
        }),
        Object.defineProperty(e, "_debugInfo", {
          configurable: !1,
          enumerable: !1,
          writable: !0,
          value: null,
        }),
        Object.defineProperty(e, "_debugStack", {
          configurable: !1,
          enumerable: !1,
          writable: !0,
          value: o,
        }),
        Object.defineProperty(e, "_debugTask", {
          configurable: !1,
          enumerable: !1,
          writable: !0,
          value: s,
        }),
        Object.freeze && (Object.freeze(e.props), Object.freeze(e)),
        e
      );
    }
    function j(e, r, a, n, o, s) {
      var t = r.children;
      if (t !== void 0)
        if (n) {
          if (z(t)) {
            for (n = 0; n < t.length; n++) T(t[n]);
            Object.freeze && Object.freeze(t);
          } else
            console.error(
              "React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.",
            );
        } else T(t);
      if (O.call(r, "key")) {
        t = l(e);
        var c = Object.keys(r).filter(function (K) {
          return K !== "key";
        });
        ((n =
          0 < c.length ? "{key: someKey, " + c.join(": ..., ") + ": ...}" : "{key: someKey}"),
          A[t + n] ||
            ((c = 0 < c.length ? "{" + c.join(": ..., ") + ": ...}" : "{}"),
            console.error(
              `A props object containing a "key" prop is being spread into JSX:
  let props = %s;
  <%s {...props} />
React keys must be passed directly to JSX without using spread:
  let props = %s;
  <%s key={someKey} {...props} />`,
              n,
              t,
              c,
              t,
            ),
            (A[t + n] = !0)));
      }
      if (
        ((t = null),
        a !== void 0 && (_(a), (t = "" + a)),
        w(r) && (_(r.key), (t = "" + r.key)),
        "key" in r)
      ) {
        a = {};
        for (var m in r) m !== "key" && (a[m] = r[m]);
      } else a = r;
      return (
        t && P(a, typeof e == "function" ? e.displayName || e.name || "Unknown" : e),
        N(e, t, a, S(), o, s)
      );
    }
    function T(e) {
      R(e)
        ? e._store && (e._store.validated = 1)
        : typeof e == "object" &&
          e !== null &&
          e.$$typeof === f &&
          (e._payload.status === "fulfilled"
            ? R(e._payload.value) &&
              e._payload.value._store &&
              (e._payload.value._store.validated = 1)
            : e._store && (e._store.validated = 1));
    }
    function R(e) {
      return typeof e == "object" && e !== null && e.$$typeof === v;
    }
    var i = require("react"),
      v = Symbol.for("react.transitional.element"),
      C = Symbol.for("react.portal"),
      u = Symbol.for("react.fragment"),
      Y = Symbol.for("react.strict_mode"),
      I = Symbol.for("react.profiler"),
      x = Symbol.for("react.consumer"),
      L = Symbol.for("react.context"),
      $ = Symbol.for("react.forward_ref"),
      D = Symbol.for("react.suspense"),
      F = Symbol.for("react.suspense_list"),
      W = Symbol.for("react.memo"),
      f = Symbol.for("react.lazy"),
      U = Symbol.for("react.activity"),
      M = Symbol.for("react.view_transition"),
      V = Symbol.for("react.client.reference"),
      p = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
      O = Object.prototype.hasOwnProperty,
      z = Array.isArray,
      k = console.createTask
        ? console.createTask
        : function () {
            return null;
          };
    i = {
      react_stack_bottom_frame: function (e) {
        return e();
      },
    };
    var y,
      g = {},
      G = i.react_stack_bottom_frame.bind(i, d)(),
      X = k(b(d)),
      A = {};
    ((exports.Fragment = u),
      (exports.jsxDEV = function (e, r, a, n) {
        var o = 1e4 > p.recentlyCreatedOwnerStacks++;
        if (o) {
          var s = Error.stackTraceLimit;
          Error.stackTraceLimit = 10;
          var t = Error("react-stack-top-frame");
          Error.stackTraceLimit = s;
        } else t = G;
        return j(e, r, a, n, t, o ? k(b(e)) : X);
      }));
  })();
