"use strict";

function checkDCE() {
  if (!(
    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
  )) {
    if (process.env.NODE_ENV !== "production") throw new Error("^_^");
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
    } catch (e) {
      console.error(e);
    }
  }
}
process.env.NODE_ENV === "production"
  ? (checkDCE(), (module.exports = require("./cjs/react-dom-client.production.js")))
  : (module.exports = require("./cjs/react-dom-client.development.js"));
