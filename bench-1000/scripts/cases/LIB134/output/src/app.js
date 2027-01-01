"use strict";

process.env.NODE_ENV !== "production" &&
  (function () {
    function a() {}
    function f(t) {
      return "" + t;
    }
    function p(t, e, r) {
      var n = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      if (n == null) n = null;
      else if (n === g) n = g;
      else {
        try {
          f(n);
          var c = !1;
        } catch {
          c = !0;
        }
        (c &&
          (console.error(
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            (typeof Symbol == "function" && Symbol.toStringTag && n[Symbol.toStringTag]) ||
              n.constructor.name ||
              "Object",
          ),
          f(n)),
          (n = "" + n));
      }
      return {
        $$typeof: h,
        key: n,
        children: t,
        containerInfo: e,
        implementation: r,
      };
    }
    function u(t, e) {
      if (t === "font") return "";
      if (typeof e == "string") return e === "use-credentials" ? e : "";
    }
    function i(t) {
      return t === null
        ? "`null`"
        : t === void 0
          ? "`undefined`"
          : t === ""
            ? "an empty string"
            : 'something with type "' + typeof t + '"';
    }
    function s(t) {
      return t === null
        ? "`null`"
        : t === void 0
          ? "`undefined`"
          : t === ""
            ? "an empty string"
            : typeof t == "string"
              ? JSON.stringify(t)
              : typeof t == "number"
                ? "`" + t + "`"
                : 'something with type "' + typeof t + '"';
    }
    function y() {
      var t = l.H;
      return (
        t === null &&
          console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),
        t
      );
    }
    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" &&
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart == "function" &&
      __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
    var m = require("react"),
      o = {
        d: {
          f: a,
          r: function () {
            throw Error(
              "Invalid form element. requestFormReset must be passed a form that was rendered by React.",
            );
          },
          D: a,
          C: a,
          L: a,
          m: a,
          X: a,
          S: a,
          M: a,
        },
        p: 0,
        findDOMNode: null,
      },
      h = Symbol.for("react.portal"),
      O = Symbol.for("react.recoverable"),
      g = Symbol.for("react.optimistic_key"),
      l = m.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    ((typeof Map == "function" &&
      Map.prototype != null &&
      typeof Map.prototype.forEach == "function" &&
      typeof Set == "function" &&
      Set.prototype != null &&
      typeof Set.prototype.clear == "function" &&
      typeof Set.prototype.forEach == "function") ||
      console.error(
        "React depends on Map and Set built-in types. Make sure that you load a polyfill in older browsers. https://reactjs.org/link/react-polyfills",
      ),
      (exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o),
      (exports.browser = function (t) {
        return {
          $$typeof: O,
          _reason: t,
        };
      }),
      (exports.createPortal = function (t, e) {
        var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
        if (!e || (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11))
          throw Error("Target container is not a DOM element.");
        return p(t, e, null, r);
      }),
      (exports.flushSync = function (t) {
        var e = l.T,
          r = o.p;
        try {
          if (((l.T = null), (o.p = 2), t)) return t();
        } finally {
          ((l.T = e),
            (o.p = r),
            o.d.f() &&
              console.error(
                "flushSync was called from inside a lifecycle method. React cannot flush when React is already rendering. Consider moving this call to a scheduler task or micro task.",
              ));
        }
      }),
      (exports.preconnect = function (t, e) {
        (typeof t == "string" && t
          ? e != null && typeof e != "object"
            ? console.error(
                "ReactDOM.preconnect(): Expected the `options` argument (second) to be an object but encountered %s instead. The only supported option at this time is `crossOrigin` which accepts a string.",
                s(e),
              )
            : e != null &&
              typeof e.crossOrigin != "string" &&
              console.error(
                "ReactDOM.preconnect(): Expected the `crossOrigin` option (second argument) to be a string but encountered %s instead. Try removing this option or passing a string value instead.",
                i(e.crossOrigin),
              )
          : console.error(
              "ReactDOM.preconnect(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",
              i(t),
            ),
          typeof t == "string" &&
            (e
              ? ((e = e.crossOrigin),
                (e = typeof e == "string" ? (e === "use-credentials" ? e : "") : void 0))
              : (e = null),
            o.d.C(t, e)));
      }),
      (exports.prefetchDNS = function (t) {
        if (typeof t != "string" || !t)
          console.error(
            "ReactDOM.prefetchDNS(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",
            i(t),
          );
        else if (1 < arguments.length) {
          var e = arguments[1];
          typeof e == "object" && e.hasOwnProperty("crossOrigin")
            ? console.error(
                "ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. It looks like the you are attempting to set a crossOrigin property for this DNS lookup hint. Browsers do not perform DNS queries using CORS and setting this attribute on the resource hint has no effect. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",
                s(e),
              )
            : console.error(
                "ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",
                s(e),
              );
        }
        typeof t == "string" && o.d.D(t);
      }),
      (exports.preinit = function (t, e) {
        if (
          (typeof t == "string" && t
            ? e == null || typeof e != "object"
              ? console.error(
                  "ReactDOM.preinit(): Expected the `options` argument (second) to be an object with an `as` property describing the type of resource to be preinitialized but encountered %s instead.",
                  s(e),
                )
              : e.as !== "style" &&
                e.as !== "script" &&
                console.error(
                  'ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) to contain a valid value describing the type of resource to be preinitialized but encountered %s instead. Valid values for `as` are "style" and "script".',
                  s(e.as),
                )
            : console.error(
                "ReactDOM.preinit(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",
                i(t),
              ),
          typeof t == "string" && e && typeof e.as == "string")
        ) {
          var r = e.as,
            n = u(r, e.crossOrigin),
            c = typeof e.integrity == "string" ? e.integrity : void 0,
            d = typeof e.fetchPriority == "string" ? e.fetchPriority : void 0;
          r === "style"
            ? o.d.S(t, typeof e.precedence == "string" ? e.precedence : void 0, {
                crossOrigin: n,
                integrity: c,
                fetchPriority: d,
              })
            : r === "script" &&
              o.d.X(t, {
                crossOrigin: n,
                integrity: c,
                fetchPriority: d,
                nonce: typeof e.nonce == "string" ? e.nonce : void 0,
              });
        }
      }),
      (exports.preinitModule = function (t, e) {
        var r = "";
        if (
          ((typeof t == "string" && t) ||
            (r += " The `href` argument encountered was " + i(t) + "."),
          e !== void 0 && typeof e != "object"
            ? (r += " The `options` argument encountered was " + i(e) + ".")
            : e &&
              "as" in e &&
              e.as !== "script" &&
              (r += " The `as` option encountered was " + s(e.as) + "."),
          r)
        )
          console.error(
            "ReactDOM.preinitModule(): Expected up to two arguments, a non-empty `href` string and, optionally, an `options` object with a valid `as` property.%s",
            r,
          );
        else
          switch (((r = e && typeof e.as == "string" ? e.as : "script"), r)) {
            case "script":
              break;
            default:
              ((r = s(r)),
                console.error(
                  'ReactDOM.preinitModule(): Currently the only supported "as" type for this function is "script" but received "%s" instead. This warning was generated for `href` "%s". In the future other module types will be supported, aligning with the import-attributes proposal. Learn more here: (https://github.com/tc39/proposal-import-attributes)',
                  r,
                  t,
                ));
          }
        typeof t == "string" &&
          (typeof e == "object" && e !== null
            ? (e.as == null || e.as === "script") &&
              ((r = u(e.as, e.crossOrigin)),
              o.d.M(t, {
                crossOrigin: r,
                integrity: typeof e.integrity == "string" ? e.integrity : void 0,
                nonce: typeof e.nonce == "string" ? e.nonce : void 0,
                fetchPriority: typeof e.fetchPriority == "string" ? e.fetchPriority : void 0,
              }))
            : e == null && o.d.M(t));
      }),
      (exports.preload = function (t, e) {
        var r = "";
        if (
          ((typeof t == "string" && t) ||
            (r += " The `href` argument encountered was " + i(t) + "."),
          e == null || typeof e != "object"
            ? (r += " The `options` argument encountered was " + i(e) + ".")
            : (typeof e.as == "string" && e.as) ||
              (r += " The `as` option encountered was " + i(e.as) + "."),
          r &&
            console.error(
              'ReactDOM.preload(): Expected two arguments, a non-empty `href` string and an `options` object with an `as` property valid for a `<link rel="preload" as="..." />` tag.%s',
              r,
            ),
          typeof t == "string" &&
            typeof e == "object" &&
            e !== null &&
            typeof e.as == "string")
        ) {
          r = e.as;
          var n = u(r, e.crossOrigin);
          o.d.L(t, r, {
            crossOrigin: n,
            integrity: typeof e.integrity == "string" ? e.integrity : void 0,
            nonce: typeof e.nonce == "string" ? e.nonce : void 0,
            type: typeof e.type == "string" ? e.type : void 0,
            fetchPriority: typeof e.fetchPriority == "string" ? e.fetchPriority : void 0,
            referrerPolicy: typeof e.referrerPolicy == "string" ? e.referrerPolicy : void 0,
            imageSrcSet: typeof e.imageSrcSet == "string" ? e.imageSrcSet : void 0,
            imageSizes: typeof e.imageSizes == "string" ? e.imageSizes : void 0,
            media: typeof e.media == "string" ? e.media : void 0,
          });
        }
      }),
      (exports.preloadModule = function (t, e) {
        var r = "";
        ((typeof t == "string" && t) ||
          (r += " The `href` argument encountered was " + i(t) + "."),
          e !== void 0 && typeof e != "object"
            ? (r += " The `options` argument encountered was " + i(e) + ".")
            : e &&
              "as" in e &&
              typeof e.as != "string" &&
              (r += " The `as` option encountered was " + i(e.as) + "."),
          r &&
            console.error(
              'ReactDOM.preloadModule(): Expected two arguments, a non-empty `href` string and, optionally, an `options` object with an `as` property valid for a `<link rel="modulepreload" as="..." />` tag.%s',
              r,
            ),
          typeof t == "string" &&
            (e
              ? ((r = u(e.as, e.crossOrigin)),
                o.d.m(t, {
                  as: typeof e.as == "string" && e.as !== "script" ? e.as : void 0,
                  crossOrigin: r,
                  integrity: typeof e.integrity == "string" ? e.integrity : void 0,
                  nonce: typeof e.nonce == "string" ? e.nonce : void 0,
                  fetchPriority:
                    typeof e.fetchPriority == "string" ? e.fetchPriority : void 0,
                }))
              : o.d.m(t)));
      }),
      (exports.requestFormReset = function (t) {
        o.d.r(t);
      }),
      (exports.unstable_batchedUpdates = function (t, e) {
        return t(e);
      }),
      (exports.useFormState = function (t, e, r) {
        return y().useFormState(t, e, r);
      }),
      (exports.useFormStatus = function () {
        return y().useHostTransitionStatus();
      }),
      (exports.version = "19.3.1"),
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" &&
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop == "function" &&
        __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error()));
  })();
