"use strict";

process.env.NODE_ENV !== "production" &&
  (function () {
    function Ee(e, t) {
      Object.defineProperty(d.prototype, e, {
        get: function () {
          console.warn(
            "%s(...) is deprecated in plain JavaScript React classes. %s",
            t[0],
            t[1],
          );
        },
      });
    }
    function we(e) {
      return e === null || typeof e != "object"
        ? null
        : ((e = (ue && e[ue]) || e["@@iterator"]), typeof e == "function" ? e : null);
    }
    function x(e, t) {
      e = ((e = e.constructor) && (e.displayName || e.name)) || "ReactClass";
      var r = e + "." + t;
      ae[r] ||
        (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          t,
          e,
        ),
        (ae[r] = !0));
    }
    function d(e, t, r) {
      ((this.props = e), (this.context = t), (this.refs = W), (this.updater = r || ie));
    }
    function z() {}
    function P(e, t, r) {
      ((this.props = e), (this.context = t), (this.refs = W), (this.updater = r || ie));
    }
    function v() {}
    function q(e) {
      return "" + e;
    }
    function w(e) {
      try {
        q(e);
        var t = !1;
      } catch {
        t = !0;
      }
      if (t) {
        t = console;
        var r = t.error,
          n =
            (typeof Symbol == "function" && Symbol.toStringTag && e[Symbol.toStringTag]) ||
            e.constructor.name ||
            "Object";
        return (
          r.call(
            t,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            n,
          ),
          q(e)
        );
      }
    }
    function T(e) {
      if (e == null) return null;
      if (typeof e == "function")
        return e.$$typeof === Ce ? null : e.displayName || e.name || null;
      if (typeof e == "string") return e;
      switch (e) {
        case D:
          return "Fragment";
        case ee:
          return "Profiler";
        case J:
          return "StrictMode";
        case ne:
          return "Suspense";
        case Ae:
          return "SuspenseList";
        case oe:
          return "Activity";
        case se:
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
          case Z:
            return "Portal";
          case te:
            return e.displayName || "Context";
          case Y:
            return (e._context.displayName || "Context") + ".Consumer";
          case re:
            var t = e.render;
            return (
              (e = e.displayName),
              e ||
                ((e = t.displayName || t.name || ""),
                (e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef")),
              e
            );
          case U:
            return ((t = e.displayName || null), t !== null ? t : T(e.type) || "Memo");
          case _:
            ((t = e._payload), (e = e._init));
            try {
              return T(e(t));
            } catch {}
        }
      return null;
    }
    function H(e) {
      if (e === D) return "<>";
      if (typeof e == "object" && e !== null && e.$$typeof === _) return "<...>";
      try {
        var t = T(e);
        return t ? "<" + t + ">" : "<...>";
      } catch {
        return "<...>";
      }
    }
    function G() {
      var e = a.A;
      return e === null ? null : e.getOwner();
    }
    function Q() {
      return Error("react-stack-top-frame");
    }
    function B(e) {
      if (O.call(e, "key")) {
        var t = Object.getOwnPropertyDescriptor(e, "key").get;
        if (t && t.isReactWarning) return !1;
      }
      return e.key !== void 0;
    }
    function Te(e, t) {
      function r() {
        pe ||
          ((pe = !0),
          console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            t,
          ));
      }
      ((r.isReactWarning = !0),
        Object.defineProperty(e, "key", {
          get: r,
          configurable: !0,
        }));
    }
    function be() {
      var e = T(this.type);
      return (
        he[e] ||
          ((he[e] = !0),
          console.error(
            "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.",
          )),
        (e = this.props.ref),
        e !== void 0 ? e : null
      );
    }
    function j(e, t, r, n, o, c) {
      var s = r.ref;
      return (
        (e = {
          $$typeof: $,
          type: e,
          key: t,
          props: r,
          _owner: n,
        }),
        (s !== void 0 ? s : null) !== null
          ? Object.defineProperty(e, "ref", {
              enumerable: !1,
              get: be,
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
          value: c,
        }),
        Object.freeze && (Object.freeze(e.props), Object.freeze(e)),
        e
      );
    }
    function Re(e, t) {
      return (
        (t = j(e.type, t, e.props, e._owner, e._debugStack, e._debugTask)),
        e._store && (t._store.validated = e._store.validated),
        t
      );
    }
    function K(e) {
      h(e)
        ? e._store && (e._store.validated = 1)
        : typeof e == "object" &&
          e !== null &&
          e.$$typeof === _ &&
          (e._payload.status === "fulfilled"
            ? h(e._payload.value) &&
              e._payload.value._store &&
              (e._payload.value._store.validated = 1)
            : e._store && (e._store.validated = 1));
    }
    function h(e) {
      return typeof e == "object" && e !== null && e.$$typeof === $;
    }
    function ke(e) {
      var t = {
        "=": "=0",
        ":": "=2",
      };
      return (
        "$" +
        e.replace(/[=:]/g, function (r) {
          return t[r];
        })
      );
    }
    function N(e, t) {
      return typeof e == "object" && e !== null && e.key != null
        ? (w(e.key), ke("" + e.key))
        : t.toString(36);
    }
    function Oe(e) {
      switch (e.status) {
        case "fulfilled":
          return e.value;
        case "rejected":
          throw e.reason;
        default:
          switch (
            (typeof e.status == "string"
              ? e.then(v, v)
              : ((e.status = "pending"),
                e.then(
                  function (t) {
                    e.status === "pending" && ((e.status = "fulfilled"), (e.value = t));
                  },
                  function (t) {
                    e.status === "pending" && ((e.status = "rejected"), (e.reason = t));
                  },
                )),
            e.status)
          ) {
            case "fulfilled":
              return e.value;
            case "rejected":
              throw e.reason;
          }
      }
      throw e;
    }
    function m(e, t, r, n, o) {
      var c = typeof e;
      (c === "undefined" || c === "boolean") && (e = null);
      var s = !1;
      if (e === null) s = !0;
      else
        switch (c) {
          case "bigint":
          case "string":
          case "number":
            s = !0;
            break;
          case "object":
            switch (e.$$typeof) {
              case $:
              case Z:
                s = !0;
                break;
              case _:
                return ((s = e._init), m(s(e._payload), t, r, n, o));
            }
        }
      if (s) {
        ((s = e), (o = o(s)));
        var u = n === "" ? "." + N(s, 0) : n;
        return (
          le(o)
            ? ((r = ""),
              u != null && (r = u.replace(ye, "$&/") + "/"),
              m(o, t, r, "", function (p) {
                return p;
              }))
            : o != null &&
              (h(o) &&
                (o.key != null && ((s && s.key === o.key) || w(o.key)),
                (r = Re(
                  o,
                  r +
                    (o.key == null || (s && s.key === o.key)
                      ? ""
                      : ("" + o.key).replace(ye, "$&/") + "/") +
                    u,
                )),
                n !== "" &&
                  s != null &&
                  h(s) &&
                  s.key == null &&
                  s._store &&
                  !s._store.validated &&
                  (r._store.validated = 2),
                (o = r)),
              t.push(o)),
          1
        );
      }
      if (((s = 0), (u = n === "" ? "." : n + ":"), le(e)))
        for (var i = 0; i < e.length; i++)
          ((n = e[i]), (c = u + N(n, i)), (s += m(n, t, r, c, o)));
      else if (((i = we(e)), typeof i == "function"))
        for (
          i === e.entries &&
            (me ||
              console.warn(
                "Using Maps as children is not supported. Use an array of keyed ReactElements instead.",
              ),
            (me = !0)),
            e = i.call(e),
            i = 0;
          !(n = e.next()).done;
        )
          ((n = n.value), (c = u + N(n, i++)), (s += m(n, t, r, c, o)));
      else if (c === "object") {
        if (typeof e.then == "function") return m(Oe(e), t, r, n, o);
        throw (
          (t = String(e)),
          Error(
            "Objects are not valid as a React child (found: " +
              (t === "[object Object]"
                ? "object with keys {" + Object.keys(e).join(", ") + "}"
                : t) +
              "). If you meant to render a collection of children, use an array instead.",
          )
        );
      }
      return s;
    }
    function b(e, t, r) {
      if (e == null) return e;
      var n = [],
        o = 0;
      return (
        m(e, n, "", "", function (c) {
          return t.call(r, c, o++);
        }),
        n
      );
    }
    function Se(e) {
      if (e._status === -1) {
        var t = null,
          r = null,
          n = e._ioInfo;
        (n != null &&
          ((n.start = n.end = performance.now()),
          (n.value = new Promise(function (s, u) {
            ((t = s), (r = u));
          }))),
          (n = e._result));
        var o = n();
        if (
          (o.then(
            function (s) {
              if (e._status === 0 || e._status === -1) {
                ((e._status = 1), (e._result = s));
                var u = e._ioInfo;
                if (u != null) {
                  u.end = performance.now();
                  var i = s?.default;
                  (t(i), (u.value.status = "fulfilled"), (u.value.value = i));
                }
                o.status === void 0 && ((o.status = "fulfilled"), (o.value = s));
              }
            },
            function (s) {
              if (e._status === 0 || e._status === -1) {
                ((e._status = 2), (e._result = s));
                var u = e._ioInfo;
                (u != null &&
                  ((u.end = performance.now()),
                  u.value.then(v, v),
                  r(s),
                  (u.value.status = "rejected"),
                  (u.value.reason = s)),
                  o.status === void 0 && ((o.status = "rejected"), (o.reason = s)));
              }
            },
          ),
          (n = e._ioInfo),
          n != null)
        ) {
          var c = o.displayName;
          typeof c == "string" && (n.name = c);
        }
        e._status === -1 && ((e._status = 0), (e._result = o));
      }
      if (e._status === 1)
        return (
          (n = e._result),
          n === void 0 &&
            console.error(
              `lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))

Did you accidentally put curly braces around the import?`,
              n,
            ),
          "default" in n ||
            console.error(
              `lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))`,
              n,
            ),
          n.default
        );
      throw e._result;
    }
    function l() {
      var e = a.H;
      return (
        e === null &&
          console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),
        e
      );
    }
    function F() {
      a.asyncTransitions--;
    }
    function X(e) {
      var t = a.T,
        r = {};
      ((r.types = t !== null ? t.types : null), (r._updatedFibers = new Set()), (a.T = r));
      try {
        var n = e(),
          o = a.S;
        (o !== null && o(r, n),
          typeof n == "object" &&
            n !== null &&
            typeof n.then == "function" &&
            (a.asyncTransitions++, n.then(F, F), n.then(v, ve)));
      } catch (c) {
        ve(c);
      } finally {
        (t === null &&
          r._updatedFibers &&
          ((e = r._updatedFibers.size),
          r._updatedFibers.clear(),
          10 < e &&
            console.warn(
              "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.",
            )),
          t !== null &&
            r.types !== null &&
            (t.types !== null &&
              t.types !== r.types &&
              console.error(
                "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React.",
              ),
            (t.types = r.types)),
          (a.T = t));
      }
    }
    function V(e) {
      var t = a.T;
      if (t !== null) {
        var r = t.types;
        r === null ? (t.types = [e]) : r.indexOf(e) === -1 && r.push(e);
      } else
        (a.asyncTransitions === 0 &&
          console.error(
            "addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition.",
          ),
          X(V.bind(null, e)));
    }
    function R(e) {
      if (S === null)
        try {
          var t = ("require" + Math.random()).slice(0, 7);
          S = (module && module[t]).call(module, "timers").setImmediate;
        } catch {
          S = function (n) {
            ge === !1 &&
              ((ge = !0),
              typeof MessageChannel > "u" &&
                console.error(
                  "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning.",
                ));
            var o = new MessageChannel();
            ((o.port1.onmessage = n), o.port2.postMessage(void 0));
          };
        }
      return S(e);
    }
    function g(e) {
      return 1 < e.length && typeof AggregateError == "function"
        ? new AggregateError(e)
        : e[0];
    }
    function k(e, t) {
      (t !== A - 1 &&
        console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ",
        ),
        (A = t));
    }
    function M(e, t, r) {
      var n = a.actQueue;
      if (n !== null)
        if (n.length !== 0)
          try {
            (L(n),
              R(function () {
                return M(e, t, r);
              }));
            return;
          } catch (o) {
            a.thrownErrors.push(o);
          }
        else a.actQueue = null;
      0 < a.thrownErrors.length
        ? ((n = g(a.thrownErrors)), (a.thrownErrors.length = 0), r(n))
        : t(e);
    }
    function L(e) {
      if (!I) {
        I = !0;
        var t = 0;
        try {
          for (; t < e.length; t++) {
            var r = e[t];
            do {
              a.didUsePromise = !1;
              var n = r(!1);
              if (n !== null) {
                if (a.didUsePromise) {
                  ((e[t] = r), e.splice(0, t));
                  return;
                }
                r = n;
              } else break;
            } while (!0);
          }
          e.length = 0;
        } catch (o) {
          (e.splice(0, t + 1), a.thrownErrors.push(o));
        } finally {
          I = !1;
        }
      }
    }
    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" &&
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart == "function" &&
      __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
    var $ = Symbol.for("react.transitional.element"),
      Z = Symbol.for("react.portal"),
      D = Symbol.for("react.fragment"),
      J = Symbol.for("react.strict_mode"),
      ee = Symbol.for("react.profiler"),
      Y = Symbol.for("react.consumer"),
      te = Symbol.for("react.context"),
      re = Symbol.for("react.forward_ref"),
      ne = Symbol.for("react.suspense"),
      Ae = Symbol.for("react.suspense_list"),
      U = Symbol.for("react.memo"),
      _ = Symbol.for("react.lazy"),
      oe = Symbol.for("react.activity"),
      se = Symbol.for("react.view_transition"),
      ue = Symbol.iterator,
      ae = {},
      ie = {
        isMounted: function () {
          return !1;
        },
        enqueueForceUpdate: function (e) {
          x(e, "forceUpdate");
        },
        enqueueReplaceState: function (e) {
          x(e, "replaceState");
        },
        enqueueSetState: function (e) {
          x(e, "setState");
        },
      },
      ce = Object.assign,
      W = {};
    (Object.freeze(W),
      (d.prototype.isReactComponent = {}),
      (d.prototype.setState = function (e, t) {
        if (typeof e != "object" && typeof e != "function" && e != null)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables.",
          );
        this.updater.enqueueSetState(this, e, t, "setState");
      }),
      (d.prototype.forceUpdate = function (e) {
        this.updater.enqueueForceUpdate(this, e, "forceUpdate");
      }));
    var f = {
      isMounted: [
        "isMounted",
        "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks.",
      ],
      replaceState: [
        "replaceState",
        "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236).",
      ],
    };
    for (E in f) f.hasOwnProperty(E) && Ee(E, f[E]);
    ((z.prototype = d.prototype),
      (f = P.prototype = new z()),
      (f.constructor = P),
      ce(f, d.prototype),
      (f.isPureReactComponent = !0));
    var le = Array.isArray,
      Ce = Symbol.for("react.client.reference"),
      a = {
        H: null,
        A: null,
        T: null,
        S: null,
        actQueue: null,
        asyncTransitions: 0,
        isBatchingLegacy: !1,
        didScheduleLegacyUpdate: !1,
        didUsePromise: !1,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0,
      },
      O = Object.prototype.hasOwnProperty,
      fe = console.createTask
        ? console.createTask
        : function () {
            return null;
          };
    f = {
      react_stack_bottom_frame: function (e) {
        return e();
      },
    };
    var pe,
      de,
      he = {},
      xe = f.react_stack_bottom_frame.bind(f, Q)(),
      Pe = fe(H(Q)),
      me = !1,
      ye = /\/+/g,
      ve =
        typeof reportError == "function"
          ? reportError
          : function (e) {
              if (typeof window == "object" && typeof window.ErrorEvent == "function") {
                var t = new window.ErrorEvent("error", {
                  bubbles: !0,
                  cancelable: !0,
                  message:
                    typeof e == "object" && e !== null && typeof e.message == "string"
                      ? String(e.message)
                      : String(e),
                  error: e,
                });
                if (!window.dispatchEvent(t)) return;
              } else if (typeof process == "object" && typeof process.emit == "function") {
                process.emit("uncaughtException", e);
                return;
              }
              console.error(e);
            },
      ge = !1,
      S = null,
      A = 0,
      C = !1,
      I = !1,
      _e =
        typeof queueMicrotask == "function"
          ? function (e) {
              queueMicrotask(function () {
                return queueMicrotask(e);
              });
            }
          : R;
    f = Object.freeze({
      __proto__: null,
      c: function (e) {
        return l().useMemoCache(e);
      },
    });
    var E = {
      map: b,
      forEach: function (e, t, r) {
        b(
          e,
          function () {
            t.apply(this, arguments);
          },
          r,
        );
      },
      count: function (e) {
        var t = 0;
        return (
          b(e, function () {
            t++;
          }),
          t
        );
      },
      toArray: function (e) {
        return (
          b(e, function (t) {
            return t;
          }) || []
        );
      },
      only: function (e) {
        if (!h(e))
          throw Error(
            "React.Children.only expected to receive a single React element child.",
          );
        return e;
      },
    };
    ((exports.Activity = oe),
      (exports.Children = E),
      (exports.Component = d),
      (exports.Fragment = D),
      (exports.Profiler = ee),
      (exports.PureComponent = P),
      (exports.StrictMode = J),
      (exports.Suspense = ne),
      (exports.ViewTransition = se),
      (exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = a),
      (exports.__COMPILER_RUNTIME = f),
      (exports.act = function (e) {
        var t = a.actQueue,
          r = A;
        A++;
        var n = (a.actQueue = t !== null ? t : []),
          o = !1;
        try {
          var c = e();
        } catch (i) {
          a.thrownErrors.push(i);
        }
        if (0 < a.thrownErrors.length)
          throw (k(t, r), (e = g(a.thrownErrors)), (a.thrownErrors.length = 0), e);
        if (c !== null && typeof c == "object" && typeof c.then == "function") {
          var s = c;
          return (
            _e(function () {
              o ||
                C ||
                ((C = !0),
                console.error(
                  "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);",
                ));
            }),
            {
              then: function (i, p) {
                ((o = !0),
                  s.then(
                    function (y) {
                      if ((k(t, r), r === 0)) {
                        try {
                          (L(n),
                            R(function () {
                              return M(y, i, p);
                            }));
                        } catch (Ne) {
                          a.thrownErrors.push(Ne);
                        }
                        if (0 < a.thrownErrors.length) {
                          var je = g(a.thrownErrors);
                          ((a.thrownErrors.length = 0), p(je));
                        }
                      } else i(y);
                    },
                    function (y) {
                      (k(t, r),
                        0 < a.thrownErrors.length &&
                          ((y = g(a.thrownErrors)), (a.thrownErrors.length = 0)),
                        p(y));
                    },
                  ));
              },
            }
          );
        }
        var u = c;
        if (
          (k(t, r),
          r === 0 &&
            (L(n),
            n.length !== 0 &&
              _e(function () {
                o ||
                  C ||
                  ((C = !0),
                  console.error(
                    "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)",
                  ));
              }),
            (a.actQueue = null)),
          0 < a.thrownErrors.length)
        )
          throw ((e = g(a.thrownErrors)), (a.thrownErrors.length = 0), e);
        return {
          then: function (i, p) {
            ((o = !0),
              r === 0
                ? ((a.actQueue = n),
                  R(function () {
                    return M(u, i, p);
                  }))
                : i(u));
          },
        };
      }),
      (exports.addTransitionType = V),
      (exports.cache = function (e) {
        return function () {
          return e.apply(null, arguments);
        };
      }),
      (exports.cacheSignal = function () {
        return null;
      }),
      (exports.captureOwnerStack = function () {
        var e = a.getCurrentStack;
        return e === null ? null : e();
      }),
      (exports.cloneElement = function (e, t, r) {
        if (e == null)
          throw Error("The argument must be a React element, but you passed " + e + ".");
        var n = ce({}, e.props),
          o = e.key,
          c = e._owner;
        if (t != null) {
          var s;
          e: {
            if (
              O.call(t, "ref") &&
              (s = Object.getOwnPropertyDescriptor(t, "ref").get) &&
              s.isReactWarning
            ) {
              s = !1;
              break e;
            }
            s = t.ref !== void 0;
          }
          (s && (c = G()), B(t) && (w(t.key), (o = "" + t.key)));
          for (u in t)
            !O.call(t, u) ||
              u === "key" ||
              u === "__self" ||
              u === "__source" ||
              (u === "ref" && t.ref === void 0) ||
              (n[u] = t[u]);
        }
        var u = arguments.length - 2;
        if (u === 1) n.children = r;
        else if (1 < u) {
          s = Array(u);
          for (var i = 0; i < u; i++) s[i] = arguments[i + 2];
          n.children = s;
        }
        for (
          n = j(e.type, o, n, c, e._debugStack, e._debugTask), o = 2;
          o < arguments.length;
          o++
        )
          K(arguments[o]);
        return n;
      }),
      (exports.createContext = function (e) {
        return (
          (e = {
            $$typeof: te,
            _currentValue: e,
            _currentValue2: e,
            _threadCount: 0,
            Provider: null,
            Consumer: null,
          }),
          (e.Provider = e),
          (e.Consumer = {
            $$typeof: Y,
            _context: e,
          }),
          (e._currentRenderer = null),
          (e._currentRenderer2 = null),
          e
        );
      }),
      (exports.createElement = function (e, t, r) {
        for (var n = 2; n < arguments.length; n++) K(arguments[n]);
        var o;
        n = {};
        var c = null;
        if (t != null)
          for (o in (de ||
            !("__self" in t) ||
            "key" in t ||
            ((de = !0),
            console.warn(
              "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform",
            )),
          B(t) && (w(t.key), (c = "" + t.key)),
          t))
            O.call(t, o) &&
              o !== "key" &&
              o !== "__self" &&
              o !== "__source" &&
              (n[o] = t[o]);
        var s = arguments.length - 2;
        if (s === 1) n.children = r;
        else if (1 < s) {
          for (var u = Array(s), i = 0; i < s; i++) u[i] = arguments[i + 2];
          (Object.freeze && Object.freeze(u), (n.children = u));
        }
        if (e && e.defaultProps)
          for (o in ((s = e.defaultProps), s)) n[o] === void 0 && (n[o] = s[o]);
        return (
          c && Te(n, typeof e == "function" ? e.displayName || e.name || "Unknown" : e),
          (o = 1e4 > a.recentlyCreatedOwnerStacks++)
            ? ((u = Error.stackTraceLimit),
              (Error.stackTraceLimit = 10),
              (s = Error("react-stack-top-frame")),
              (Error.stackTraceLimit = u))
            : (s = xe),
          j(e, c, n, G(), s, o ? fe(H(e)) : Pe)
        );
      }),
      (exports.createRef = function () {
        var e = {
          current: null,
        };
        return (Object.seal(e), e);
      }),
      (exports.forwardRef = function (e) {
        (e != null && e.$$typeof === U
          ? console.error(
              "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).",
            )
          : typeof e != "function"
            ? console.error(
                "forwardRef requires a render function but was given %s.",
                e === null ? "null" : typeof e,
              )
            : e.length !== 0 &&
              e.length !== 2 &&
              console.error(
                "forwardRef render functions accept exactly two parameters: props and ref. %s",
                e.length === 1
                  ? "Did you forget to use the ref parameter?"
                  : "Any additional parameter will be undefined.",
              ),
          e != null &&
            e.defaultProps != null &&
            console.error(
              "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?",
            ));
        var t = {
            $$typeof: re,
            render: e,
          },
          r;
        return (
          Object.defineProperty(t, "displayName", {
            enumerable: !1,
            configurable: !0,
            get: function () {
              return r;
            },
            set: function (n) {
              ((r = n),
                e.name ||
                  e.displayName ||
                  (Object.defineProperty(e, "name", {
                    value: n,
                  }),
                  (e.displayName = n)));
            },
          }),
          t
        );
      }),
      (exports.isValidElement = h),
      (exports.lazy = function (e) {
        e = {
          _status: -1,
          _result: e,
        };
        var t = {
            $$typeof: _,
            _payload: e,
            _init: Se,
          },
          r = {
            name: "lazy",
            start: -1,
            end: -1,
            value: null,
            owner: null,
            debugStack: Error("react-stack-top-frame"),
            debugTask: console.createTask ? console.createTask("lazy()") : null,
          };
        return (
          (e._ioInfo = r),
          (t._debugInfo = [
            {
              awaited: r,
            },
          ]),
          t
        );
      }),
      (exports.memo = function (e, t) {
        (e == null &&
          console.error(
            "memo: The first argument must be a component. Instead received: %s",
            e === null ? "null" : typeof e,
          ),
          (t = {
            $$typeof: U,
            type: e,
            compare: t === void 0 ? null : t,
          }));
        var r;
        return (
          Object.defineProperty(t, "displayName", {
            enumerable: !1,
            configurable: !0,
            get: function () {
              return r;
            },
            set: function (n) {
              ((r = n),
                e.name ||
                  e.displayName ||
                  (Object.defineProperty(e, "name", {
                    value: n,
                  }),
                  (e.displayName = n)));
            },
          }),
          t
        );
      }),
      (exports.startTransition = X),
      (exports.unstable_useCacheRefresh = function () {
        return l().useCacheRefresh();
      }),
      (exports.use = function (e) {
        return l().use(e);
      }),
      (exports.useActionState = function (e, t, r) {
        return l().useActionState(e, t, r);
      }),
      (exports.useCallback = function (e, t) {
        return l().useCallback(e, t);
      }),
      (exports.useContext = function (e) {
        var t = l();
        return (
          e.$$typeof === Y &&
            console.error(
              "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?",
            ),
          t.useContext(e)
        );
      }),
      (exports.useDebugValue = function (e, t) {
        return l().useDebugValue(e, t);
      }),
      (exports.useDeferredValue = function (e, t) {
        return l().useDeferredValue(e, t);
      }),
      (exports.useEffect = function (e, t) {
        return (
          e == null &&
            console.warn(
              "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?",
            ),
          l().useEffect(e, t)
        );
      }),
      (exports.useEffectEvent = function (e) {
        return l().useEffectEvent(e);
      }),
      (exports.useId = function () {
        return l().useId();
      }),
      (exports.useImperativeHandle = function (e, t, r) {
        return l().useImperativeHandle(e, t, r);
      }),
      (exports.useInsertionEffect = function (e, t) {
        return (
          e == null &&
            console.warn(
              "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?",
            ),
          l().useInsertionEffect(e, t)
        );
      }),
      (exports.useLayoutEffect = function (e, t) {
        return (
          e == null &&
            console.warn(
              "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?",
            ),
          l().useLayoutEffect(e, t)
        );
      }),
      (exports.useMemo = function (e, t) {
        return l().useMemo(e, t);
      }),
      (exports.useOptimistic = function (e, t) {
        return l().useOptimistic(e, t);
      }),
      (exports.useReducer = function (e, t, r) {
        return l().useReducer(e, t, r);
      }),
      (exports.useRef = function (e) {
        return l().useRef(e);
      }),
      (exports.useState = function (e) {
        return l().useState(e);
      }),
      (exports.useSyncExternalStore = function (e, t, r) {
        return l().useSyncExternalStore(e, t, r);
      }),
      (exports.useTransition = function () {
        return l().useTransition();
      }),
      (exports.version = "19.3.1"),
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" &&
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop == "function" &&
        __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error()));
  })();
