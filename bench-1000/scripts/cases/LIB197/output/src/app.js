"use strict";
"use client";

import { forwardRef as f, useState as a, useEffect as l, createElement as c } from "react";
import e from "./dynamicIconImports.js";
import m from "./Icon.js";
const d = Object.keys(e);
async function I(o) {
  if (!(o in e)) throw new Error("[lucide-react]: Name in Lucide DynamicIcon not found");
  return (await e[o]()).__iconNode;
}
const N = f(({ name: o, fallback: n, ...r }, i) => {
  const [t, s] = a();
  return (
    l(() => {
      I(o)
        .then(s)
        .catch((u) => {
          console.error(u);
        });
    }, [o]),
    t == null
      ? n == null
        ? null
        : c(n)
      : c(m, {
          ref: i,
          ...r,
          iconNode: t,
        })
  );
});
export { N as default, d as iconNames };
