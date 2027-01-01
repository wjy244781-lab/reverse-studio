import { createRequire as bt } from "module";
import { fileURLToPath as Vt } from "url";
import { dirname as Bt } from "path";
const xi = bt(import.meta.url),
  zt = Vt(import.meta.url),
  Ti = Bt(zt);
import { once as Kt } from "events";
import { createWriteStream as Yt } from "fs";
import qt from "path";
import { Readable as Ht } from "stream";
import h from "fs";
import { promisify as R } from "util";
var Xt = (e, t) => {
    const { onError: r } = t;
    return function (...o) {
      return e.apply(void 0, o).catch(r);
    };
  },
  P = Xt,
  Zt = (e, t) => {
    const { onError: r } = t;
    return function (...o) {
      try {
        return e.apply(void 0, o);
      } catch (i) {
        return r(i);
      }
    };
  },
  $ = Zt,
  Qt = 250,
  Jt = (e, t) => {
    const { isRetriable: r } = t;
    return function (o) {
      const { timeout: i } = o,
        a = o.interval ?? Qt,
        s = Date.now() + i;
      return function c(...l) {
        return e.apply(void 0, l).catch((u) => {
          if (!r(u) || Date.now() >= s) throw u;
          const f = Math.round(a * Math.random());
          return f > 0
            ? new Promise((m) => setTimeout(m, f)).then(() => c.apply(void 0, l))
            : c.apply(void 0, l);
        });
      };
    };
  },
  N = Jt,
  er = (e, t) => {
    const { isRetriable: r } = t;
    return function (o) {
      const { timeout: i } = o,
        a = Date.now() + i;
      return function (...c) {
        for (;;)
          try {
            return e.apply(void 0, c);
          } catch (l) {
            if (!r(l) || Date.now() >= a) throw l;
            continue;
          }
      };
    };
  },
  A = er;
import Ne from "process";
var z = {
    isChangeErrorOk: (e) => {
      if (!z.isNodeError(e)) return !1;
      const { code: t } = e;
      return t === "ENOSYS" || (!tr && (t === "EINVAL" || t === "EPERM"));
    },
    isNodeError: (e) => e instanceof Error,
    isRetriableError: (e) => {
      if (!z.isNodeError(e)) return !1;
      const { code: t } = e;
      return (
        t === "EMFILE" ||
        t === "ENFILE" ||
        t === "EAGAIN" ||
        t === "EBUSY" ||
        t === "EACCESS" ||
        t === "EACCES" ||
        t === "EACCS" ||
        t === "EPERM"
      );
    },
    onChangeError: (e) => {
      if (!z.isNodeError(e)) throw e;
      if (!z.isChangeErrorOk(e)) throw e;
    },
  },
  Ae = z,
  X = {
    onError: Ae.onChangeError,
  },
  x = {
    onError: () => {},
  },
  tr = Ne.getuid ? !Ne.getuid() : !1,
  _ = {
    isRetriable: Ae.isRetriableError,
  },
  rr = {
    attempt: {
      chmod: P(R(h.chmod), X),
      chown: P(R(h.chown), X),
      close: P(R(h.close), x),
      fsync: P(R(h.fsync), x),
      mkdir: P(R(h.mkdir), x),
      realpath: P(R(h.realpath), x),
      stat: P(R(h.stat), x),
      unlink: P(R(h.unlink), x),
      chmodSync: $(h.chmodSync, X),
      chownSync: $(h.chownSync, X),
      closeSync: $(h.closeSync, x),
      existsSync: $(h.existsSync, x),
      fsyncSync: $(h.fsync, x),
      mkdirSync: $(h.mkdirSync, x),
      realpathSync: $(h.realpathSync, x),
      statSync: $(h.statSync, x),
      unlinkSync: $(h.unlinkSync, x),
    },
    retry: {
      close: N(R(h.close), _),
      fsync: N(R(h.fsync), _),
      open: N(R(h.open), _),
      readFile: N(R(h.readFile), _),
      rename: N(R(h.rename), _),
      stat: N(R(h.stat), _),
      write: N(R(h.write), _),
      writeFile: N(R(h.writeFile), _),
      closeSync: A(h.closeSync, _),
      fsyncSync: A(h.fsyncSync, _),
      openSync: A(h.openSync, _),
      readFileSync: A(h.readFileSync, _),
      renameSync: A(h.renameSync, _),
      statSync: A(h.statSync, _),
      writeSync: A(h.writeSync, _),
      writeFileSync: A(h.writeFileSync, _),
    },
  },
  w = rr;
import k from "process";
var nr = "utf8",
  Le = 438,
  or = 511,
  ir = {},
  De = {},
  ar = k.geteuid ? k.geteuid() : -1,
  sr = k.getegid ? k.getegid() : -1,
  Ce = 200,
  ke = 7500,
  cr = !!k.getuid,
  Ci = k.getuid ? !k.getuid() : !1,
  Fe = 128,
  lr = (e) => e instanceof Error && "code" in e,
  ur = (e) => typeof e == "function",
  ae = (e) => typeof e == "string",
  se = (e) => e === void 0,
  Z = {},
  ce = {
    next: (e) => {
      const t = Z[e];
      if (!t) return;
      t.shift();
      const r = t[0];
      r ? r(() => ce.next(e)) : delete Z[e];
    },
    schedule: (e) =>
      new Promise((t) => {
        let r = Z[e];
        (r || (r = Z[e] = []), r.push(t), !(r.length > 1) && t(() => ce.next(e)));
      }),
  },
  fr = ce;
import dr from "path";
import G from "process";
import je from "process";
var hr = je.platform === "linux",
  Ue = je.platform === "win32",
  le = ["SIGHUP", "SIGINT", "SIGTERM"];
(Ue ||
  le.push(
    "SIGALRM",
    "SIGABRT",
    "SIGVTALRM",
    "SIGXCPU",
    "SIGXFSZ",
    "SIGUSR2",
    "SIGTRAP",
    "SIGSYS",
    "SIGQUIT",
    "SIGIOT",
  ),
  hr && le.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT"));
var mr = le,
  pr = class {
    constructor() {
      ((this.callbacks = new Set()),
        (this.exited = !1),
        (this.exit = (e) => {
          if (!this.exited) {
            this.exited = !0;
            for (const t of this.callbacks) t();
            e &&
              (Ue && e !== "SIGINT" && e !== "SIGTERM" && e !== "SIGKILL"
                ? G.kill(G.pid, "SIGTERM")
                : G.kill(G.pid, e));
          }
        }),
        (this.hook = () => {
          G.once("exit", () => this.exit());
          for (const e of mr)
            try {
              G.once(e, () => this.exit(e));
            } catch {}
        }),
        (this.register = (e) => (
          this.callbacks.add(e),
          () => {
            this.callbacks.delete(e);
          }
        )),
        this.hook());
    }
  },
  gr = new pr(),
  vr = gr.register,
  Er = vr,
  T = {
    store: {},
    create: (e) => {
      const t = `000000${Math.floor(Math.random() * 16777215).toString(16)}`.slice(-6),
        o = `.tmp-${Date.now().toString().slice(-10)}${t}`;
      return `${e}${o}`;
    },
    get: (e, t, r = !0) => {
      const n = T.truncate(t(e));
      return n in T.store ? T.get(e, t, r) : ((T.store[n] = r), [n, () => delete T.store[n]]);
    },
    purge: (e) => {
      T.store[e] && (delete T.store[e], w.attempt.unlink(e));
    },
    purgeSync: (e) => {
      T.store[e] && (delete T.store[e], w.attempt.unlinkSync(e));
    },
    purgeSyncAll: () => {
      for (const e in T.store) T.purgeSync(e);
    },
    truncate: (e) => {
      const t = dr.basename(e);
      if (t.length <= Fe) return e;
      const r = /^(\.?)(.*?)((?:\.[^.]+)?(?:\.tmp-\d{10}[a-f0-9]{6})?)$/.exec(t);
      if (!r) return e;
      const n = t.length - Fe;
      return `${e.slice(0, -t.length)}${r[1]}${r[2].slice(0, -n)}${r[3]}`;
    },
  };
Er(T.purgeSyncAll);
var Q = T;
function J(e, t = ir) {
  if (ae(t))
    return J(e, {
      encoding: t,
    });
  const n = {
    timeout: t.timeout ?? ke,
    interval: Ce,
  };
  return w.retry.readFile(n)(e, t);
}
function Me(e, t, r, n) {
  if (ur(r)) return Me(e, t, De, r);
  const o = Ge(e, t, r);
  return (n && o.then(n, n), o);
}
async function Ge(e, t, r = De) {
  if (ae(r))
    return Ge(e, t, {
      encoding: r,
    });
  const o = {
    timeout: r.timeout ?? ke,
    interval: Ce,
  };
  let i = null,
    a = null,
    s = null,
    c = null,
    l = null;
  try {
    (r.schedule && (i = await r.schedule(e)), (a = await fr.schedule(e)));
    const u = await w.attempt.realpath(e),
      f = !!u;
    ((e = u || e), ([c, s] = Q.get(e, r.tmpCreate || Q.create, r.tmpPurge !== !1)));
    const g = cr && se(r.chown),
      m = se(r.mode);
    if (f && (g || m)) {
      const E = await w.attempt.stat(e);
      E &&
        ((r = {
          ...r,
        }),
        g &&
          (r.chown = {
            uid: E.uid,
            gid: E.gid,
          }),
        m && (r.mode = E.mode));
    }
    if (!f) {
      const E = qt.dirname(e);
      await w.attempt.mkdir(E, {
        mode: or,
        recursive: !0,
      });
    }
    if (
      ((l = await w.retry.open(o)(c, "w", r.mode || Le)),
      r.tmpCreated && r.tmpCreated(c),
      ae(t))
    )
      await w.retry.write(o)(l, t, 0, r.encoding || nr);
    else if (t instanceof Ht) {
      const E = Yt(c, {
          fd: l,
          autoClose: !1,
        }),
        M = Kt(E, "finish");
      (t.pipe(E), await M);
    } else se(t) || (await w.retry.write(o)(l, t, 0, t.length, 0));
    (r.fsync !== !1 && (r.fsyncWait !== !1 ? await w.retry.fsync(o)(l) : w.attempt.fsync(l)),
      await w.retry.close(o)(l),
      (l = null),
      r.chown &&
        (r.chown.uid !== ar || r.chown.gid !== sr) &&
        (await w.attempt.chown(c, r.chown.uid, r.chown.gid)),
      r.mode && r.mode !== Le && (await w.attempt.chmod(c, r.mode)));
    try {
      await w.retry.rename(o)(c, e);
    } catch (E) {
      if (!lr(E) || E.code !== "ENAMETOOLONG") throw E;
      await w.retry.rename(o)(c, Q.truncate(e));
    }
    (s(), (c = null));
  } finally {
    (l && (await w.attempt.close(l)), c && Q.purge(c), i && i(), a && a());
  }
}
import yr from "process";
import * as wr from "../index.mjs";
var Rr = 1,
  _r =
    (e, t) =>
    (r, n, ...o) =>
      r | Rr && n == null ? void 0 : (t.call(n) ?? n[e]).apply(n, o),
  Sr =
    String.prototype.replaceAll ??
    function (e, t) {
      return e.global ? this.replace(e, t) : this.split(e).join(t);
    },
  xr = _r("replaceAll", function () {
    if (typeof this == "string") return Sr;
  }),
  Tr = xr,
  Ir = (e) => {
    let t = !1,
      r;
    return () => (t || ((t = !0), (r = e())), r);
  },
  We = Ir;
import Or from "assert";
import { statSync as be, realpathSync as $r } from "fs";
import F from "process";
import { fileURLToPath as p, pathToFileURL as ue } from "url";
import Ve from "path";
import { builtinModules as Be } from "module";
import { fileURLToPath as Pr } from "url";
import Nr from "fs";
import Ar from "path";
import { fileURLToPath as fe } from "url";
import Lr from "v8";
import j from "assert";
import { format as Dr, inspect as de } from "util";
var Cr = {}.hasOwnProperty,
  kr = /^([A-Z][a-z\d]*)+$/,
  Fr = new Set([
    "string",
    "function",
    "number",
    "object",
    "Function",
    "Object",
    "boolean",
    "bigint",
    "symbol",
  ]),
  S = {};
function he(e, t = "and") {
  return e.length < 3
    ? e.join(` ${t} `)
    : `${e.slice(0, -1).join(", ")}, ${t} ${e[e.length - 1]}`;
}
var ze = new Map(),
  jr = "__node_internal_",
  Ke;
((S.ERR_INVALID_ARG_TYPE = I(
  "ERR_INVALID_ARG_TYPE",
  (e, t, r) => {
    (j.ok(typeof e == "string", "'name' must be a string"), Array.isArray(t) || (t = [t]));
    let n = "The ";
    if (e.endsWith(" argument")) n += `${e} `;
    else {
      const s = e.includes(".") ? "property" : "argument";
      n += `"${e}" ${s} `;
    }
    n += "must be ";
    const o = [],
      i = [],
      a = [];
    for (const s of t)
      (j.ok(typeof s == "string", "All expected entries have to be of type string"),
        Fr.has(s)
          ? o.push(s.toLowerCase())
          : kr.exec(s) === null
            ? (j.ok(s !== "object", 'The value "object" should be written as "Object"'),
              a.push(s))
            : i.push(s));
    if (i.length > 0) {
      const s = o.indexOf("object");
      s !== -1 && (o.slice(s, 1), i.push("Object"));
    }
    return (
      o.length > 0 &&
        ((n += `${o.length > 1 ? "one of type" : "of type"} ${he(o, "or")}`),
        (i.length > 0 || a.length > 0) && (n += " or ")),
      i.length > 0 && ((n += `an instance of ${he(i, "or")}`), a.length > 0 && (n += " or ")),
      a.length > 0 &&
        (a.length > 1
          ? (n += `one of ${he(a, "or")}`)
          : (a[0].toLowerCase() !== a[0] && (n += "an "), (n += `${a[0]}`))),
      (n += `. Received ${br(r)}`),
      n
    );
  },
  TypeError,
)),
  (S.ERR_INVALID_MODULE_SPECIFIER = I(
    "ERR_INVALID_MODULE_SPECIFIER",
    (e, t, r = void 0) => `Invalid module "${e}" ${t}${r ? ` imported from ${r}` : ""}`,
    TypeError,
  )),
  (S.ERR_INVALID_PACKAGE_CONFIG = I(
    "ERR_INVALID_PACKAGE_CONFIG",
    (e, t, r) =>
      `Invalid package config ${e}${t ? ` while importing ${t}` : ""}${r ? `. ${r}` : ""}`,
    Error,
  )),
  (S.ERR_INVALID_PACKAGE_TARGET = I(
    "ERR_INVALID_PACKAGE_TARGET",
    (e, t, r, n = !1, o = void 0) => {
      const i = typeof r == "string" && !n && r.length > 0 && !r.startsWith("./");
      return t === "."
        ? (j.ok(n === !1),
          `Invalid "exports" main target ${JSON.stringify(r)} defined in the package config ${e}package.json${o ? ` imported from ${o}` : ""}${i ? '; targets must start with "./"' : ""}`)
        : `Invalid "${n ? "imports" : "exports"}" target ${JSON.stringify(r)} defined for '${t}' in the package config ${e}package.json${o ? ` imported from ${o}` : ""}${i ? '; targets must start with "./"' : ""}`;
    },
    Error,
  )),
  (S.ERR_MODULE_NOT_FOUND = I(
    "ERR_MODULE_NOT_FOUND",
    (e, t, r = !1) => `Cannot find ${r ? "module" : "package"} '${e}' imported from ${t}`,
    Error,
  )),
  (S.ERR_NETWORK_IMPORT_DISALLOWED = I(
    "ERR_NETWORK_IMPORT_DISALLOWED",
    "import of '%s' by %s is not supported: %s",
    Error,
  )),
  (S.ERR_PACKAGE_IMPORT_NOT_DEFINED = I(
    "ERR_PACKAGE_IMPORT_NOT_DEFINED",
    (e, t, r) =>
      `Package import specifier "${e}" is not defined${t ? ` in package ${t}package.json` : ""} imported from ${r}`,
    TypeError,
  )),
  (S.ERR_PACKAGE_PATH_NOT_EXPORTED = I(
    "ERR_PACKAGE_PATH_NOT_EXPORTED",
    (e, t, r = void 0) =>
      t === "."
        ? `No "exports" main defined in ${e}package.json${r ? ` imported from ${r}` : ""}`
        : `Package subpath '${t}' is not defined by "exports" in ${e}package.json${r ? ` imported from ${r}` : ""}`,
    Error,
  )),
  (S.ERR_UNSUPPORTED_DIR_IMPORT = I(
    "ERR_UNSUPPORTED_DIR_IMPORT",
    "Directory import '%s' is not supported resolving ES modules imported from %s",
    Error,
  )),
  (S.ERR_UNSUPPORTED_RESOLVE_REQUEST = I(
    "ERR_UNSUPPORTED_RESOLVE_REQUEST",
    'Failed to resolve module specifier "%s" from "%s": Invalid relative URL or base scheme is not hierarchical.',
    TypeError,
  )),
  (S.ERR_UNKNOWN_FILE_EXTENSION = I(
    "ERR_UNKNOWN_FILE_EXTENSION",
    (e, t) => `Unknown file extension "${e}" for ${t}`,
    TypeError,
  )),
  (S.ERR_INVALID_ARG_VALUE = I(
    "ERR_INVALID_ARG_VALUE",
    (e, t, r = "is invalid") => {
      let n = de(t);
      return (
        n.length > 128 && (n = `${n.slice(0, 128)}...`),
        `The ${e.includes(".") ? "property" : "argument"} '${e}' ${r}. Received ${n}`
      );
    },
    TypeError,
  )));
function I(e, t, r) {
  return (ze.set(e, t), Ur(r, e));
}
function Ur(e, t) {
  return r;
  function r(...n) {
    const o = Error.stackTraceLimit;
    me() && (Error.stackTraceLimit = 0);
    const i = new e();
    me() && (Error.stackTraceLimit = o);
    const a = Wr(t, n, i);
    return (
      Object.defineProperties(i, {
        message: {
          value: a,
          enumerable: !1,
          writable: !0,
          configurable: !0,
        },
        toString: {
          value() {
            return `${this.name} [${t}]: ${this.message}`;
          },
          enumerable: !1,
          writable: !0,
          configurable: !0,
        },
      }),
      Gr(i),
      (i.code = t),
      i
    );
  }
}
function me() {
  try {
    if (Lr.startupSnapshot.isBuildingSnapshot()) return !1;
  } catch {}
  const e = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
  return e === void 0
    ? Object.isExtensible(Error)
    : Cr.call(e, "writable") && e.writable !== void 0
      ? e.writable
      : e.set !== void 0;
}
function Mr(e) {
  const t = jr + e.name;
  return (
    Object.defineProperty(e, "name", {
      value: t,
    }),
    e
  );
}
var Gr = Mr(function (e) {
  const t = me();
  return (
    t && ((Ke = Error.stackTraceLimit), (Error.stackTraceLimit = Number.POSITIVE_INFINITY)),
    Error.captureStackTrace(e),
    t && (Error.stackTraceLimit = Ke),
    e
  );
});
function Wr(e, t, r) {
  const n = ze.get(e);
  if ((j.ok(n !== void 0, "expected `message` to be found"), typeof n == "function"))
    return (
      j.ok(
        n.length <= t.length,
        `Code: ${e}; The provided arguments length (${t.length}) does not match the required ones (${n.length}).`,
      ),
      Reflect.apply(n, r, t)
    );
  const o = /%[dfijoOs]/g;
  let i = 0;
  for (; o.exec(n) !== null;) i++;
  return (
    j.ok(
      i === t.length,
      `Code: ${e}; The provided arguments length (${t.length}) does not match the required ones (${i}).`,
    ),
    t.length === 0 ? n : (t.unshift(n), Reflect.apply(Dr, null, t))
  );
}
function br(e) {
  if (e == null) return String(e);
  if (typeof e == "function" && e.name) return `function ${e.name}`;
  if (typeof e == "object")
    return e.constructor && e.constructor.name
      ? `an instance of ${e.constructor.name}`
      : `${de(e, {
          depth: -1,
        })}`;
  let t = de(e, {
    colors: !1,
  });
  return (t.length > 28 && (t = `${t.slice(0, 25)}...`), `type ${typeof e} (${t})`);
}
var K = {}.hasOwnProperty,
  { ERR_INVALID_PACKAGE_CONFIG: Vr } = S,
  Ye = new Map();
function qe(e, { base: t, specifier: r }) {
  const n = Ye.get(e);
  if (n) return n;
  let o;
  try {
    o = Nr.readFileSync(Ar.toNamespacedPath(e), "utf8");
  } catch (a) {
    const s = a;
    if (s.code !== "ENOENT") throw s;
  }
  const i = {
    exists: !1,
    pjsonPath: e,
    main: void 0,
    name: void 0,
    type: "none",
    exports: void 0,
    imports: void 0,
  };
  if (o !== void 0) {
    let a;
    try {
      a = JSON.parse(o);
    } catch (s) {
      const c = s,
        l = new Vr(e, (t ? `"${r}" from ` : "") + fe(t || r), c.message);
      throw ((l.cause = c), l);
    }
    ((i.exists = !0),
      K.call(a, "name") && typeof a.name == "string" && (i.name = a.name),
      K.call(a, "main") && typeof a.main == "string" && (i.main = a.main),
      K.call(a, "exports") && (i.exports = a.exports),
      K.call(a, "imports") && (i.imports = a.imports),
      K.call(a, "type") &&
        (a.type === "commonjs" || a.type === "module") &&
        (i.type = a.type));
  }
  return (Ye.set(e, i), i);
}
function pe(e) {
  let t = new URL("package.json", e);
  for (; !t.pathname.endsWith("node_modules/package.json");) {
    const o = qe(fe(t), {
      specifier: e,
    });
    if (o.exists) return o;
    const i = t;
    if (((t = new URL("../package.json", t)), t.pathname === i.pathname)) break;
  }
  return {
    pjsonPath: fe(t),
    exists: !1,
    type: "none",
  };
}
function He(e) {
  return pe(e).type;
}
var { ERR_UNKNOWN_FILE_EXTENSION: Br } = S,
  zr = {}.hasOwnProperty,
  Kr = {
    __proto__: null,
    ".cjs": "commonjs",
    ".js": "module",
    ".json": "json",
    ".mjs": "module",
  };
function Yr(e) {
  return e && /\s*(text|application)\/javascript\s*(;\s*charset=utf-?8\s*)?/i.test(e)
    ? "module"
    : e === "application/json"
      ? "json"
      : null;
}
var Xe = {
  __proto__: null,
  "data:": qr,
  "file:": Xr,
  "http:": Ze,
  "https:": Ze,
  "node:"() {
    return "builtin";
  },
};
function qr(e) {
  const { 1: t } = /^([^/]+\/[^;,]+)[^,]*?(;base64)?,/.exec(e.pathname) || [null, null, null];
  return Yr(t);
}
function Hr(e) {
  const t = e.pathname;
  let r = t.length;
  for (; r--;) {
    const n = t.codePointAt(r);
    if (n === 47) return "";
    if (n === 46) return t.codePointAt(r - 1) === 47 ? "" : t.slice(r);
  }
  return "";
}
function Xr(e, t, r) {
  const n = Hr(e);
  if (n === ".js") {
    const a = He(e);
    return a !== "none" ? a : "commonjs";
  }
  if (n === "") {
    const a = He(e);
    return a === "none" || a === "commonjs" ? "commonjs" : "module";
  }
  const o = Kr[n];
  if (o) return o;
  if (r) return;
  const i = Pr(e);
  throw new Br(n, i);
}
function Ze() {}
function Zr(e, t) {
  const r = e.protocol;
  return (zr.call(Xe, r) && Xe[r](e, t, !0)) || null;
}
var { ERR_INVALID_ARG_VALUE: Qr } = S,
  Qe = Object.freeze(["node", "import"]),
  Jr = new Set(Qe);
function en() {
  return Qe;
}
function tn() {
  return Jr;
}
function rn(e) {
  if (e !== void 0 && e !== en()) {
    if (!Array.isArray(e)) throw new Qr("conditions", e, "expected an array");
    return new Set(e);
  }
  return tn();
}
var ee = RegExp.prototype[Symbol.replace],
  {
    ERR_NETWORK_IMPORT_DISALLOWED: Qi,
    ERR_INVALID_MODULE_SPECIFIER: te,
    ERR_INVALID_PACKAGE_CONFIG: Je,
    ERR_INVALID_PACKAGE_TARGET: nn,
    ERR_MODULE_NOT_FOUND: ge,
    ERR_PACKAGE_IMPORT_NOT_DEFINED: on,
    ERR_PACKAGE_PATH_NOT_EXPORTED: an,
    ERR_UNSUPPORTED_DIR_IMPORT: sn,
    ERR_UNSUPPORTED_RESOLVE_REQUEST: et,
  } = S,
  tt = {}.hasOwnProperty,
  rt =
    /(^|\\|\/)((\.|%2e)(\.|%2e)?|(n|%6e|%4e)(o|%6f|%4f)(d|%64|%44)(e|%65|%45)(_|%5f)(m|%6d|%4d)(o|%6f|%4f)(d|%64|%44)(u|%75|%55)(l|%6c|%4c)(e|%65|%45)(s|%73|%53))?(\\|\/|$)/i,
  nt =
    /(^|\\|\/)((\.|%2e)(\.|%2e)?|(n|%6e|%4e)(o|%6f|%4f)(d|%64|%44)(e|%65|%45)(_|%5f)(m|%6d|%4d)(o|%6f|%4f)(d|%64|%44)(u|%75|%55)(l|%6c|%4c)(e|%65|%45)(s|%73|%53))(\\|\/|$)/i,
  cn = /^\.|%|\\/,
  re = /\*/g,
  ln = /%2f|%5c/i,
  ot = new Set(),
  un = /[/\\]{2}/;
function it(e, t, r, n, o, i, a) {
  if (F.noDeprecation) return;
  const s = p(n),
    c = un.exec(a ? e : t) !== null;
  F.emitWarning(
    `Use of deprecated ${c ? "double slash" : "leading or trailing slash matching"} resolving "${e}" for module request "${t}" ${t === r ? "" : `matched to "${r}" `}in the "${o ? "imports" : "exports"}" field module resolution of the package at ${s}${i ? ` imported from ${p(i)}` : ""}.`,
    "DeprecationWarning",
    "DEP0166",
  );
}
function at(e, t, r, n) {
  if (
    F.noDeprecation ||
    Zr(e, {
      parentURL: r.href,
    }) !== "module"
  )
    return;
  const i = p(e.href),
    a = p(new URL(".", t)),
    s = p(r);
  n
    ? Ve.resolve(a, n) !== i &&
      F.emitWarning(
        `Package ${a} has a "main" field set to "${n}", excluding the full filename and extension to the resolved file at "${i.slice(a.length)}", imported from ${s}.
 Automatic extension resolution of the "main" field is deprecated for ES modules.`,
        "DeprecationWarning",
        "DEP0151",
      )
    : F.emitWarning(
        `No "main" or "exports" field defined in the package.json for ${a} resolving the main entry point "${i.slice(a.length)}", imported from ${s}.
Default "index" lookups for the main are deprecated for ES modules.`,
        "DeprecationWarning",
        "DEP0151",
      );
}
function st(e) {
  try {
    return be(e);
  } catch {}
}
function ve(e) {
  const t = be(e, {
      throwIfNoEntry: !1,
    }),
    r = t ? t.isFile() : void 0;
  return r ?? !1;
}
function fn(e, t, r) {
  let n;
  if (t.main !== void 0) {
    if (((n = new URL(t.main, e)), ve(n))) return n;
    const a = [
      `./${t.main}.js`,
      `./${t.main}.json`,
      `./${t.main}.node`,
      `./${t.main}/index.js`,
      `./${t.main}/index.json`,
      `./${t.main}/index.node`,
    ];
    let s = -1;
    for (; ++s < a.length && ((n = new URL(a[s], e)), !ve(n));) n = void 0;
    if (n) return (at(n, e, r, t.main), n);
  }
  const o = ["./index.js", "./index.json", "./index.node"];
  let i = -1;
  for (; ++i < o.length && ((n = new URL(o[i], e)), !ve(n));) n = void 0;
  if (n) return (at(n, e, r, t.main), n);
  throw new ge(p(new URL(".", e)), p(r));
}
function dn(e, t, r) {
  if (ln.exec(e.pathname) !== null)
    throw new te(e.pathname, 'must not include encoded "/" or "\\" characters', p(t));
  let n;
  try {
    n = p(e);
  } catch (i) {
    const a = i;
    throw (
      Object.defineProperty(a, "input", {
        value: String(e),
      }),
      Object.defineProperty(a, "module", {
        value: String(t),
      }),
      a
    );
  }
  const o = st(n.endsWith("/") ? n.slice(-1) : n);
  if (o && o.isDirectory()) {
    const i = new sn(n, p(t));
    throw ((i.url = String(e)), i);
  }
  if (!o || !o.isFile()) {
    const i = new ge(n || e.pathname, t && p(t), !0);
    throw ((i.url = String(e)), i);
  }
  if (!r) {
    const i = $r(n),
      { search: a, hash: s } = e;
    ((e = ue(i + (n.endsWith(Ve.sep) ? "/" : ""))), (e.search = a), (e.hash = s));
  }
  return e;
}
function hn(e, t, r) {
  return new on(e, t && p(new URL(".", t)), p(r));
}
function Ee(e, t, r) {
  return new an(p(new URL(".", t)), e, r && p(r));
}
function mn(e, t, r, n, o) {
  const i = `request is not a valid match in pattern "${t}" for the "${n ? "imports" : "exports"}" resolution of ${p(r)}`;
  throw new te(e, i, o && p(o));
}
function Y(e, t, r, n, o) {
  return (
    (t = typeof t == "object" && t !== null ? JSON.stringify(t, null, "") : `${t}`),
    new nn(p(new URL(".", r)), e, t, n, o && p(o))
  );
}
function pn(e, t, r, n, o, i, a, s, c) {
  if (t !== "" && !i && e[e.length - 1] !== "/") throw Y(r, e, n, a, o);
  if (!e.startsWith("./")) {
    if (a && !e.startsWith("../") && !e.startsWith("/")) {
      let g = !1;
      try {
        (new URL(e), (g = !0));
      } catch {}
      if (!g) {
        const m = i ? ee.call(re, e, () => t) : e + t;
        return ut(m, n, c);
      }
    }
    throw Y(r, e, n, a, o);
  }
  if (rt.exec(e.slice(2)) !== null)
    if (nt.exec(e.slice(2)) === null) {
      if (!s) {
        const g = i ? r.replace("*", () => t) : r + t,
          m = i ? ee.call(re, e, () => t) : e;
        it(m, g, r, n, a, o, !0);
      }
    } else throw Y(r, e, n, a, o);
  const l = new URL(e, n),
    u = l.pathname,
    f = new URL(".", n).pathname;
  if (!u.startsWith(f)) throw Y(r, e, n, a, o);
  if (t === "") return l;
  if (rt.exec(t) !== null) {
    const g = i ? r.replace("*", () => t) : r + t;
    if (nt.exec(t) === null) {
      if (!s) {
        const m = i ? ee.call(re, e, () => t) : e;
        it(m, g, r, n, a, o, !1);
      }
    } else mn(g, r, n, a, o);
  }
  return i ? new URL(ee.call(re, l.href, () => t)) : new URL(t, l);
}
function gn(e) {
  const t = Number(e);
  return `${t}` !== e ? !1 : t >= 0 && t < 4294967295;
}
function W(e, t, r, n, o, i, a, s, c) {
  if (typeof t == "string") return pn(t, r, n, e, o, i, a, s, c);
  if (Array.isArray(t)) {
    const l = t;
    if (l.length === 0) return null;
    let u,
      f = -1;
    for (; ++f < l.length;) {
      const g = l[f];
      let m;
      try {
        m = W(e, g, r, n, o, i, a, s, c);
      } catch (E) {
        const M = E;
        if (((u = M), M.code === "ERR_INVALID_PACKAGE_TARGET")) continue;
        throw E;
      }
      if (m !== void 0) {
        if (m === null) {
          u = null;
          continue;
        }
        return m;
      }
    }
    if (u == null) return null;
    throw u;
  }
  if (typeof t == "object" && t !== null) {
    const l = Object.getOwnPropertyNames(t);
    let u = -1;
    for (; ++u < l.length;) {
      const f = l[u];
      if (gn(f)) throw new Je(p(e), o, '"exports" cannot contain numeric property keys.');
    }
    for (u = -1; ++u < l.length;) {
      const f = l[u];
      if (f === "default" || (c && c.has(f))) {
        const g = t[f],
          m = W(e, g, r, n, o, i, a, s, c);
        if (m === void 0) continue;
        return m;
      }
    }
    return null;
  }
  if (t === null) return null;
  throw Y(n, t, e, a, o);
}
function vn(e, t, r) {
  if (typeof e == "string" || Array.isArray(e)) return !0;
  if (typeof e != "object" || e === null) return !1;
  const n = Object.getOwnPropertyNames(e);
  let o = !1,
    i = 0,
    a = -1;
  for (; ++a < n.length;) {
    const s = n[a],
      c = s === "" || s[0] !== ".";
    if (i++ === 0) o = c;
    else if (o !== c)
      throw new Je(
        p(t),
        r,
        `"exports" cannot contain some keys starting with '.' and some not. The exports object must either be an object of package subpath keys or an object of main entry condition name keys only.`,
      );
  }
  return o;
}
function En(e, t, r) {
  if (F.noDeprecation) return;
  const n = p(t);
  ot.has(n + "|" + e) ||
    (ot.add(n + "|" + e),
    F.emitWarning(
      `Use of deprecated trailing slash pattern mapping "${e}" in the "exports" field module resolution of the package at ${n}${r ? ` imported from ${p(r)}` : ""}. Mapping specifiers ending in "/" is no longer supported.`,
      "DeprecationWarning",
      "DEP0155",
    ));
}
function ct(e, t, r, n, o) {
  let i = r.exports;
  if (
    (vn(i, e, n) &&
      (i = {
        ".": i,
      }),
    tt.call(i, t) && !t.includes("*") && !t.endsWith("/"))
  ) {
    const u = i[t],
      f = W(e, u, "", t, n, !1, !1, !1, o);
    if (f == null) throw Ee(t, e, n);
    return f;
  }
  let a = "",
    s = "";
  const c = Object.getOwnPropertyNames(i);
  let l = -1;
  for (; ++l < c.length;) {
    const u = c[l],
      f = u.indexOf("*");
    if (f !== -1 && t.startsWith(u.slice(0, f))) {
      t.endsWith("/") && En(t, e, n);
      const g = u.slice(f + 1);
      t.length >= u.length &&
        t.endsWith(g) &&
        lt(a, u) === 1 &&
        u.lastIndexOf("*") === f &&
        ((a = u), (s = t.slice(f, t.length - g.length)));
    }
  }
  if (a) {
    const u = i[a],
      f = W(e, u, s, a, n, !0, !1, t.endsWith("/"), o);
    if (f == null) throw Ee(t, e, n);
    return f;
  }
  throw Ee(t, e, n);
}
function lt(e, t) {
  const r = e.indexOf("*"),
    n = t.indexOf("*"),
    o = r === -1 ? e.length : r + 1,
    i = n === -1 ? t.length : n + 1;
  return o > i
    ? -1
    : i > o || r === -1
      ? 1
      : n === -1 || e.length > t.length
        ? -1
        : t.length > e.length
          ? 1
          : 0;
}
function yn(e, t, r) {
  if (e === "#" || e.startsWith("#/") || e.endsWith("/")) {
    const i = "is not a valid internal imports specifier name";
    throw new te(e, i, p(t));
  }
  let n;
  const o = pe(t);
  if (o.exists) {
    n = ue(o.pjsonPath);
    const i = o.imports;
    if (i)
      if (tt.call(i, e) && !e.includes("*")) {
        const a = W(n, i[e], "", e, t, !1, !0, !1, r);
        if (a != null) return a;
      } else {
        let a = "",
          s = "";
        const c = Object.getOwnPropertyNames(i);
        let l = -1;
        for (; ++l < c.length;) {
          const u = c[l],
            f = u.indexOf("*");
          if (f !== -1 && e.startsWith(u.slice(0, -1))) {
            const g = u.slice(f + 1);
            e.length >= u.length &&
              e.endsWith(g) &&
              lt(a, u) === 1 &&
              u.lastIndexOf("*") === f &&
              ((a = u), (s = e.slice(f, e.length - g.length)));
          }
        }
        if (a) {
          const u = i[a],
            f = W(n, u, s, a, t, !0, !0, !1, r);
          if (f != null) return f;
        }
      }
  }
  throw hn(e, n, t);
}
function wn(e, t) {
  let r = e.indexOf("/"),
    n = !0,
    o = !1;
  e[0] === "@" &&
    ((o = !0), r === -1 || e.length === 0 ? (n = !1) : (r = e.indexOf("/", r + 1)));
  const i = r === -1 ? e : e.slice(0, r);
  if ((cn.exec(i) !== null && (n = !1), !n))
    throw new te(e, "is not a valid package name", p(t));
  const a = "." + (r === -1 ? "" : e.slice(r));
  return {
    packageName: i,
    packageSubpath: a,
    isScoped: o,
  };
}
function ut(e, t, r) {
  if (Be.includes(e)) return new URL("node:" + e);
  const { packageName: n, packageSubpath: o, isScoped: i } = wn(e, t),
    a = pe(t);
  if (a.exists) {
    const u = ue(a.pjsonPath);
    if (a.name === n && a.exports !== void 0 && a.exports !== null) return ct(u, o, a, t, r);
  }
  let s = new URL("./node_modules/" + n + "/package.json", t),
    c = p(s),
    l;
  do {
    const u = st(c.slice(0, -13));
    if (!u || !u.isDirectory()) {
      ((l = c),
        (s = new URL(
          (i ? "../../../../node_modules/" : "../../../node_modules/") + n + "/package.json",
          s,
        )),
        (c = p(s)));
      continue;
    }
    const f = qe(c, {
      base: t,
      specifier: e,
    });
    return f.exports !== void 0 && f.exports !== null
      ? ct(s, o, f, t, r)
      : o === "."
        ? fn(s, f, t)
        : new URL(o, s);
  } while (c.length !== l.length);
  throw new ge(n, p(t), !1);
}
function Rn(e) {
  return (
    e[0] === "." &&
    (e.length === 1 || e[1] === "/" || (e[1] === "." && (e.length === 2 || e[2] === "/")))
  );
}
function _n(e) {
  return e === "" ? !1 : e[0] === "/" ? !0 : Rn(e);
}
function Sn(e, t, r, n) {
  r === void 0 && (r = rn());
  const o = t.protocol,
    a = o === "data:" || o === "http:" || o === "https:";
  let s;
  if (_n(e))
    try {
      s = new URL(e, t);
    } catch (c) {
      const l = new et(e, t);
      throw ((l.cause = c), l);
    }
  else if (o === "file:" && e[0] === "#") s = yn(e, t, r);
  else
    try {
      s = new URL(e);
    } catch (c) {
      if (a && !Be.includes(e)) {
        const l = new et(e, t);
        throw ((l.cause = c), l);
      }
      s = ut(e, t, r);
    }
  return (
    Or.ok(s !== void 0, "expected to be defined"),
    s.protocol !== "file:" ? s : dn(s, t, n)
  );
}
var ye = (e, t) => {
  const r = function (...n) {
    const o = t ? t.apply(this, n) : n[0],
      i = r.cache,
      a = i.get(o);
    if (a !== void 0 || i.has(o)) return a;
    const s = e.apply(this, n);
    return ((r.cache = i.set(o, s) || i), s);
  };
  return ((r.cache = new (ye.Cache || Map)()), r);
};
ye.Cache = Map;
var xn = ye;
import ft from "path";
import we from "process";
import { text as Tn } from "stream/consumers";
import Re from "url";
function In(e, t) {
  return new Promise((r) => {
    e !== 1 / 0 &&
      setTimeout(() => {
        r(typeof t == "function" ? t() : t);
      }, e);
  });
}
var On = In,
  ne = globalThis.process?.env || {},
  dt = globalThis.process?.argv || [],
  $n =
    !("NO_COLOR" in ne) &&
    ne.COLOR !== "0" &&
    ne.TERM !== "dumb" &&
    !dt.includes("--no-color") &&
    !dt.includes("--no-colors") &&
    (ne.COLOR === "1" ||
      !globalThis.process?.stdout ||
      globalThis.process?.stdout?.isTTY === !0),
  ht = (e) =>
    new Proxy(e, {
      get(t, r) {
        return r in _e ? ht((n) => e(_e[r](n))) : t[r];
      },
    }),
  v = (e, t) => ht((r) => ($n ? `\x1B[${e}m${r}\x1B[${t}m` : r)),
  _e = {
    reset: v(0, 0),
    bold: v(1, 22),
    dim: v(2, 22),
    italic: v(3, 23),
    underline: v(4, 24),
    overline: v(53, 55),
    inverse: v(7, 27),
    hidden: v(8, 28),
    strikethrough: v(9, 29),
    black: v(30, 39),
    red: v(31, 39),
    green: v(32, 39),
    yellow: v(33, 39),
    blue: v(34, 39),
    magenta: v(35, 39),
    cyan: v(36, 39),
    white: v(37, 39),
    gray: v(90, 39),
    bgBlack: v(40, 49),
    bgRed: v(41, 49),
    bgGreen: v(42, 49),
    bgYellow: v(43, 49),
    bgBlue: v(44, 49),
    bgMagenta: v(45, 49),
    bgCyan: v(46, 49),
    bgWhite: v(47, 49),
    bgGray: v(100, 49),
  },
  Pn = _e;
import mt from "fs";
import pt from "os";
import gt from "path";
var vt = (e, t) => {
    try {
      return e();
    } catch {
      return t;
    }
  },
  Nn = function (e, t, r, n, o) {
    if (n === "m") throw new TypeError("Private method is not writable");
    if (n === "a" && !o) throw new TypeError("Private accessor was defined without a setter");
    if (typeof t == "function" ? e !== t || !o : !t.has(e))
      throw new TypeError(
        "Cannot write private member to an object whose class did not declare it",
      );
    return (n === "a" ? o.call(e, r) : o ? (o.value = r) : t.set(e, r), r);
  },
  Se = function (e, t, r, n) {
    if (r === "a" && !n) throw new TypeError("Private accessor was defined without a getter");
    if (typeof t == "function" ? e !== t || !n : !t.has(e))
      throw new TypeError(
        "Cannot read private member from an object whose class did not declare it",
      );
    return r === "m" ? n : r === "a" ? n.call(e) : n ? n.value : t.get(e);
  },
  b,
  An = class extends Map {
    constructor(e) {
      (super(), b.set(this, void 0));
      const { id: t, backend: r } = e;
      if (!/^[a-zA-Z0-9_-]+$/.test(t)) throw new Error(`Invalid store id: "${t}"`);
      const n = () => vt(() => r.read(t), []),
        o = () => vt(() => r.write(t, this.entries()), null);
      for (const [i, a] of n()) super.set(i, a);
      return (Nn(this, b, o, "f"), this);
    }
    clear() {
      this.size && (super.clear(), Se(this, b, "f").call(this));
    }
    delete(e) {
      return super.delete(e) ? (Se(this, b, "f").call(this), !0) : !1;
    }
    set(e, t) {
      const r = this.get(e);
      return t === r ? this : (super.set(e, t), Se(this, b, "f").call(this), this);
    }
  };
b = new WeakMap();
var Ln = An,
  Dn = class extends Ln {
    constructor(e) {
      super({
        id: e,
        backend: {
          read: (t) => {
            const r = gt.join(pt.tmpdir(), `ionstore_${t}.json`),
              n = mt.readFileSync(r, "utf8");
            return JSON.parse(n);
          },
          write: (t, r) => {
            const n = gt.join(pt.tmpdir(), `ionstore_${t}.json`),
              o = JSON.stringify(Array.from(r));
            return mt.writeFileSync(n, o);
          },
        },
      });
    }
  },
  Cn = Dn,
  aa = We(() => new Cn("tiny-updater"));
import kn from "process";
var Fn = (e, t = 1) => {
    const r = t === 0 ? console.log : console.error;
    (r(
      t === 0
        ? e
        : `
  ${Pn.red(e)}
`,
    ),
      kn.exit(t));
  },
  jn = Fn,
  Et = (e) => {
    const t = new Set(),
      r = [e];
    for (let n = 0; n < r.length; n++) {
      const o = r[n];
      if (t.has(o)) continue;
      t.add(o);
      const { children: i } = o;
      if (i?.length) for (let a = 0, s = i.length; a < s; a++) r.push(i[a]);
    }
    return Array.from(t);
  },
  Un = (e) => {
    let t = "";
    const r = Et(e);
    for (let n = 0, o = r.length; n < o; n++) {
      const i = r[n];
      if (!i.regex) continue;
      const a = i.regex.flags;
      if ((t || (t = a), t !== a))
        throw new Error(`Inconsistent RegExp flags used: "${t}" and "${a}"`);
    }
    return t;
  },
  yt = (e, t, r) => {
    const n = r.get(e);
    if (n !== void 0) return n;
    const o = e.partial ?? t;
    let i = "";
    if ((e.regex && ((i += o ? "(?:$|" : ""), (i += e.regex.source)), e.children?.length)) {
      const a = Gn(e.children.map((s) => yt(s, t, r)).filter(Boolean));
      if (a?.length) {
        const s = e.children.some((l) => !l.regex || !(l.partial ?? t)),
          c = a.length > 1 || (o && (!i.length || s));
        ((i += c ? (o ? "(?:$|" : "(?:") : ""), (i += a.join("|")), (i += c ? ")" : ""));
      }
    }
    return (e.regex && (i += o ? ")" : ""), r.set(e, i), i);
  },
  Mn = (e, t) => {
    const r = new Map(),
      n = Et(e);
    for (let o = n.length - 1; o >= 0; o--) {
      const i = yt(n[o], t, r);
      if (!(o > 0)) return i;
    }
    return "";
  },
  Gn = (e) => Array.from(new Set(e)),
  xe = (e, t, r) => xe.compile(e, r).test(t);
xe.compile = (e, t) => {
  const r = t?.partial ?? !1,
    n = Mn(e, r),
    o = Un(e);
  return new RegExp(`^(?:${n})$`, o);
};
var Wn = xe,
  bn = (e, t) => {
    const r = Wn.compile(e, t),
      n = `${r.source.slice(0, -1)}[\\\\/]?$`,
      o = r.flags;
    return new RegExp(n, o);
  },
  Vn = bn,
  Bn = (e) => {
    const t = e.map((n) => n.source).join("|") || "$^",
      r = e[0]?.flags;
    return new RegExp(t, r);
  },
  zn = Bn,
  wt = (e) => Array.isArray(e),
  q = (e) => typeof e == "function",
  Kn = (e) => e.length === 0,
  Yn = (() => {
    const { toString: e } = Function.prototype,
      t = /(?:^\(\s*(?:[^,.()]|\.(?!\.\.))*\s*\)\s*=>|^\s*[a-zA-Z$_][a-zA-Z0-9$_]*\s*=>)/;
    return (r) => (r.length === 0 || r.length === 1) && t.test(e.call(r));
  })(),
  qn = (e) => typeof e == "number",
  Hn = (e) => typeof e == "object" && e !== null,
  Xn = (e) => e instanceof RegExp,
  Zn = (() => {
    const e = /\\\(|\((?!\?(?::|=|!|<=|<!))/;
    return (t) => e.test(t.source);
  })(),
  Qn = (() => {
    const e = /^[a-zA-Z0-9_-]+$/;
    return (t) => e.test(t.source) && !t.flags.includes("i");
  })(),
  Rt = (e) => typeof e == "string",
  L = (e) => e === void 0,
  Jn = (e) => {
    const t = new Map();
    return (r) => {
      const n = t.get(r);
      if (n !== void 0) return n;
      const o = e(r);
      return (t.set(r, o), o);
    };
  },
  _t = (e, t, r = {}) => {
    const n = {
        cache: {},
        input: e,
        index: 0,
        indexBacktrackMax: 0,
        options: r,
        output: [],
      },
      o = D(t)(n),
      i = Math.max(n.index, n.indexBacktrackMax);
    if (o && n.index === e.length) return n.output;
    throw new Error(`Failed to parse at index ${i}`);
  },
  d = (e, t) => (wt(e) ? eo(e, t) : Rt(e) ? St(e, t) : to(e, t)),
  eo = (e, t) => {
    const r = {};
    for (const n of e) {
      if (n.length !== 1) throw new Error(`Invalid character: "${n}"`);
      const o = n.charCodeAt(0);
      r[o] = !0;
    }
    return (n) => {
      const o = n.input;
      let i = n.index,
        a = i;
      for (; a < o.length && o.charCodeAt(a) in r;) a += 1;
      if (a > i) {
        if (!L(t) && !n.options.silent) {
          const s = o.slice(i, a),
            c = q(t) ? t(s, o, `${i}`) : t;
          L(c) || n.output.push(c);
        }
        n.index = a;
      }
      return !0;
    };
  },
  to = (e, t) => {
    if (Qn(e)) return St(e.source, t);
    {
      const r = e.source,
        n = e.flags.replace(/y|$/, "y"),
        o = new RegExp(r, n);
      return Zn(e) && q(t) && !Yn(t) ? ro(o, t) : no(o, t);
    }
  },
  ro = (e, t) => (r) => {
    const n = r.index,
      o = r.input;
    e.lastIndex = n;
    const i = e.exec(o);
    if (i) {
      const a = e.lastIndex;
      if (!r.options.silent) {
        const s = t(...i, o, `${n}`);
        L(s) || r.output.push(s);
      }
      return ((r.index = a), !0);
    } else return !1;
  },
  no = (e, t) => (r) => {
    const n = r.index,
      o = r.input;
    if (((e.lastIndex = n), e.test(o))) {
      const a = e.lastIndex;
      if (!L(t) && !r.options.silent) {
        const s = q(t) ? t(o.slice(n, a), o, `${n}`) : t;
        L(s) || r.output.push(s);
      }
      return ((r.index = a), !0);
    } else return !1;
  },
  St = (e, t) => (r) => {
    const n = r.index,
      o = r.input;
    if (o.startsWith(e, n)) {
      if (!L(t) && !r.options.silent) {
        const a = q(t) ? t(e, o, `${n}`) : t;
        L(a) || r.output.push(a);
      }
      return ((r.index += e.length), !0);
    } else return !1;
  },
  Te = (e, t, r, n) => {
    const o = D(e),
      i = t > 1;
    return Oe(
      Ie(
        Tt((a) => {
          let s = 0;
          for (; s < r;) {
            const c = a.index;
            if (!o(a) || ((s += 1), a.index === c)) break;
          }
          return s >= t;
        }, i),
        n,
      ),
    );
  },
  xt = (e, t) => Te(e, 0, 1, t),
  oe = (e, t) => Te(e, 0, 1 / 0, t),
  oo = (e, t) => Te(e, 1, 1 / 0, t),
  V = (e, t) => {
    const r = e.map(D);
    return Oe(
      Ie(
        Tt((n) => {
          for (let o = 0, i = r.length; o < i; o++) if (!r[o](n)) return !1;
          return !0;
        }),
        t,
      ),
    );
  },
  O = (e, t) => {
    const r = e.map(D);
    return Oe(
      Ie((n) => {
        for (let o = 0, i = r.length; o < i; o++) if (r[o](n)) return !0;
        return !1;
      }, t),
    );
  },
  Tt = (e, t = !0, r = !1) => {
    const n = D(e);
    return t
      ? (o) => {
          const i = o.index,
            a = o.output.length,
            s = n(o);
          return (
            !s && !r && (o.indexBacktrackMax = Math.max(o.indexBacktrackMax, o.index)),
            (!s || r) && ((o.index = i), o.output.length !== a && (o.output.length = a)),
            s
          );
        }
      : n;
  },
  Ie = (e, t) => {
    const r = D(e);
    return t
      ? (n) => {
          if (n.options.silent) return r(n);
          const o = n.output.length;
          if (r(n)) {
            const a = n.output.splice(o, 1 / 0),
              s = t(a);
            return (L(s) || n.output.push(s), !0);
          } else return !1;
        }
      : r;
  },
  Oe = (() => {
    let e = 0;
    return (t) => {
      const r = D(t),
        n = (e += 1);
      return (o) => {
        var i;
        if (o.options.memoization === !1) return r(o);
        const a = o.index,
          s =
            (i = o.cache)[n] ||
            (i[n] = {
              indexMax: -1,
              queue: [],
            }),
          c = s.queue;
        if (a <= s.indexMax) {
          const g = s.store || (s.store = new Map());
          if (c.length) {
            for (let E = 0, M = c.length; E < M; E += 2) {
              const Gt = c[E * 2],
                Wt = c[E * 2 + 1];
              g.set(Gt, Wt);
            }
            c.length = 0;
          }
          const m = g.get(a);
          if (m === !1) return !1;
          if (qn(m)) return ((o.index = m), !0);
          if (m)
            return ((o.index = m.index), m.output?.length && o.output.push(...m.output), !0);
        }
        const u = o.output.length,
          f = r(o);
        if (((s.indexMax = Math.max(s.indexMax, a)), f)) {
          const g = o.index,
            m = o.output.length;
          if (m > u) {
            const E = o.output.slice(u, m);
            c.push(a, {
              index: g,
              output: E,
            });
          } else c.push(a, g);
          return !0;
        } else return (c.push(a, !1), !1);
      };
    };
  })(),
  It = (e) => {
    let t;
    return (r) => (t || (t = D(e())), t(r));
  },
  D = Jn((e) => {
    if (q(e)) return Kn(e) ? It(e) : e;
    if (Rt(e) || Xn(e)) return d(e);
    if (wt(e)) return V(e);
    if (Hn(e)) return O(Object.values(e));
    throw new Error("Invalid rule");
  }),
  U = (e) => e,
  io = (e) => typeof e == "string",
  ao = (e) => {
    const t = new WeakMap(),
      r = new WeakMap();
    return (n, o) => {
      const i = o?.partial ? r : t,
        a = i.get(n);
      if (a !== void 0) return a;
      const s = e(n, o);
      return (i.set(n, s), s);
    };
  },
  so = (e) => {
    const t = {},
      r = {};
    return (n, o) => {
      const i = o?.partial ? r : t;
      return i[n] ?? (i[n] = e(n, o));
    };
  },
  co = d(/\\./, U),
  lo = d(/./, U),
  uo = d(/\*\*\*+/, "*"),
  fo = d(/([^/{[(!])\*\*/, (e, t) => `${t}*`),
  ho = d(/(^|.)\*\*(?=[^*/)\]}])/, (e, t) => `${t}*`),
  mo = oe(O([co, uo, fo, ho, lo])),
  po = mo,
  go = (e) =>
    _t(e, po, {
      memoization: !1,
    }).join(""),
  vo = go,
  Ot = "abcdefghijklmnopqrstuvwxyz",
  Eo = (e) => {
    let t = "";
    for (; e > 0;) {
      const r = (e - 1) % 26;
      ((t = Ot[r] + t), (e = Math.floor((e - 1) / 26)));
    }
    return t;
  },
  $t = (e) => {
    let t = 0;
    for (let r = 0, n = e.length; r < n; r++) t = t * 26 + Ot.indexOf(e[r]) + 1;
    return t;
  },
  $e = (e, t) => {
    if (t < e) return $e(t, e);
    const r = [];
    for (; e <= t;) r.push(e++);
    return r;
  },
  yo = (e, t, r) => $e(e, t).map((n) => String(n).padStart(r, "0")),
  Pt = (e, t) => $e($t(e), $t(t)).map(Eo),
  y = (e) => ({
    partial: !1,
    regex: new RegExp(e, "s"),
    children: [],
  }),
  H = (e) => ({
    children: e,
  }),
  B = (() => {
    const e = (t, r, n) => {
      if (n.has(t)) return;
      n.add(t);
      const { children: o } = t;
      if (!o.length) o.push(r);
      else for (let i = 0, a = o.length; i < a; i++) e(o[i], r, n);
    };
    return (t) => {
      if (!t.length) return H([]);
      for (let r = t.length - 1; r >= 1; r--) {
        const n = new Set(),
          o = t[r - 1],
          i = t[r];
        e(o, i, n);
      }
      return t[0];
    };
  })(),
  C = () => ({
    regex: new RegExp("[\\\\/]", "s"),
    children: [],
  }),
  wo = d(/\\./, y),
  Ro = d(/[$.*+?^(){}[\]\|]/, (e) => y(`\\${e}`)),
  _o = d(/[\\\/]/, C),
  So = d(/[^$.*+?^(){}[\]\|\\\/]+/, y),
  xo = d(/^(?:!!)*!(.*)$/, (e, t) => y(`(?!^${ci.compile(t).source}$).*?`)),
  To = d(/^(!!)+/),
  Io = O([xo, To]),
  Oo = d(/\/(\*\*\/)+/, () => H([B([C(), y(".+?"), C()]), C()])),
  $o = d(/^(\*\*\/)+/, () => H([y("^"), B([y(".*?"), C()])])),
  Po = d(/\/(\*\*)$/, () => H([B([C(), y(".*?")]), y("$")])),
  No = d(/\*\*/, () => y(".*?")),
  Nt = O([Oo, $o, Po, No]),
  Ao = d(/\*\/(?!\*\*\/|\*$)/, () => B([y("[^\\\\/]*?"), C()])),
  Lo = d(/\*/, () => y("[^\\\\/]*")),
  At = O([Ao, Lo]),
  Lt = d("?", () => y("[^\\\\/]")),
  Do = d("[", U),
  Co = d("]", U),
  ko = d(/[!^]/, "^\\\\/"),
  Fo = d(/[a-z]-[a-z]|[0-9]-[0-9]/i, U),
  jo = d(/\\./, U),
  Uo = d(/[$.*+?^(){}[\|]/, (e) => `\\${e}`),
  Mo = d(/[\\\/]/, "\\\\/"),
  Go = d(/[^$.*+?^(){}[\]\|\\\/]+/, U),
  Wo = O([jo, Uo, Mo, Fo, Go]),
  Dt = V([Do, xt(ko), oe(Wo), Co], (e) => y(e.join(""))),
  bo = d("{", "(?:"),
  Vo = d("}", ")"),
  Bo = d(/(\d+)\.\.(\d+)/, (e, t, r) => yo(+t, +r, Math.min(t.length, r.length)).join("|")),
  zo = d(/([a-z]+)\.\.([a-z]+)/, (e, t, r) => Pt(t, r).join("|")),
  Ko = d(/([A-Z]+)\.\.([A-Z]+)/, (e, t, r) =>
    Pt(t.toLowerCase(), r.toLowerCase()).join("|").toUpperCase(),
  ),
  Yo = O([Bo, zo, Ko]),
  Ct = V([bo, Yo, Vo], (e) => y(e.join(""))),
  qo = d("{"),
  Ho = d("}"),
  Xo = d(","),
  Zo = d(/\\./, y),
  Qo = d(/[$.*+?^(){[\]\|]/, (e) => y(`\\${e}`)),
  Jo = d(/[\\\/]/, C),
  ei = d(/[^$.*+?^(){}[\]\|\\\/,]+/, y),
  ti = It(() => Ft),
  ri = d("", () => y("(?:)")),
  ni = oo(O([Nt, At, Lt, Dt, Ct, ti, Zo, Qo, Jo, ei]), B),
  kt = O([ni, ri]),
  Ft = V([qo, xt(V([kt, oe(V([Xo, kt]))])), Ho], H),
  oi = oe(O([Io, Nt, At, Lt, Dt, Ct, Ft, wo, Ro, _o, So]), B),
  ii = oi,
  ai = (e) =>
    _t(e, ii, {
      memoization: !1,
    })[0],
  si = ai,
  Pe = (e, t, r) => Pe.compile(e, r).test(t);
Pe.compile = (() => {
  const e = so((r, n) => Vn(si(vo(r)), n)),
    t = ao((r, n) => zn(r.map((o) => e(o, n))));
  return (r, n) => (io(r) ? e(r, n) : t(r, n));
})();
var ci = Pe;
async function li(e) {
  const t = await import(Re.pathToFileURL(e).href);
  return t.default || t.exports || t;
}
function jt(e, t) {
  const r = Re.pathToFileURL(t),
    n = Sn(e, r);
  return Re.fileURLToPath(n);
}
function ui(e) {
  return e;
}
var fi = (e) => {
    const t = mi(e);
    return li(t);
  },
  di = xn(fi);
async function hi(e) {
  try {
    return await di(e);
  } catch {
    jn(`The plugin "${e}" could not be loaded`);
  }
}
function mi(e) {
  const t = ft.join(we.cwd(), "index.js");
  try {
    return jt(`./${e}`, t);
  } catch {
    return jt(e, t);
  }
}
async function pi(e) {
  return e.length ? await Promise.all(e.map((t) => hi(t))) : [];
}
var ca = We(async () => {
  if (!we.stdin.isTTY) {
    const e = Tn(we.stdin),
      t = On(1e3, void 0);
    return Promise.race([e, t]);
  }
});
function gi(e) {
  return typeof e == "function";
}
var la = ft.sep === "\\" ? (e) => Tr(0, e, "\\", "/") : ui;
function vi(e) {
  return gi(e) ? e() : e;
}
async function Ut(e, t, r, n, o, i) {
  const a = await ie(e, t, r, n, o, i);
  return t === a;
}
async function Ei(e, t, r, n, o) {
  const i = await J(e, "utf8");
  return Ut(e, i, t, r, n, o);
}
async function ie(e, t, r, n, o, i) {
  r = await vi(r);
  const a = await pi(r.plugins || []),
    s = {
      ...o,
      ...r,
      ...i,
      ...n,
      filepath: e,
      plugins: a,
    },
    c = await wr.formatWithCursor(t, s);
  return (
    c.cursorOffset >= 0 &&
      yr.stderr.write(`${c.cursorOffset}
`),
    c.formatted
  );
}
async function yi(e, t, r, n, o) {
  const i = await J(e, "utf8");
  return ie(e, i, t, r, n, o);
}
async function Mt(e, t, r, n, o, i) {
  const a = await ie(e, t, r, n, o, i);
  return t === a ? !0 : (await Me(e, a, "utf8"), !1);
}
async function wi(e, t, r, n, o) {
  const i = await J(e, "utf8");
  return Mt(e, i, t, r, n, o);
}
export {
  Ut as check,
  Ei as checkWithPath,
  ie as format,
  yi as formatWithPath,
  Mt as write,
  wi as writeWithPath,
};
