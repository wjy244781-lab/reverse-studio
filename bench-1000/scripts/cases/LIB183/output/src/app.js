"use strict";

var React = require("react"),
  REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"),
  REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
if (!React.__SERVER_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE)
  throw Error(
    'The "react" package in this environment is not configured correctly. The "react-server" condition must be enabled in any environment that runs React Server Components.',
  );
function jsxProd(s, r, e) {
  var t = null;
  if ((e !== void 0 && (t = "" + e), r.key !== void 0 && (t = "" + r.key), "key" in r)) {
    e = {};
    for (var n in r) n !== "key" && (e[n] = r[n]);
  } else e = r;
  return (
    (r = e.ref),
    {
      $$typeof: REACT_ELEMENT_TYPE,
      type: s,
      key: t,
      ref: r !== void 0 ? r : null,
      props: e,
    }
  );
}
((exports.Fragment = REACT_FRAGMENT_TYPE),
  (exports.jsx = jsxProd),
  (exports.jsxDEV = void 0),
  (exports.jsxs = jsxProd));
