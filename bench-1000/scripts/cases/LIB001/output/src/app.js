const { readFileSync } = require("fs");
let nativeBinding = null;
const loadErrors = [],
  isMusl = () => {
    let e = !1;
    return (
      process.platform === "linux" &&
        ((e = isMuslFromFilesystem()),
        e === null && (e = isMuslFromReport()),
        e === null && (e = isMuslFromChildProcess())),
      e
    );
  },
  isFileMusl = (e) => e.includes("libc.musl-") || e.includes("ld-musl-"),
  isMuslFromFilesystem = () => {
    try {
      return readFileSync("/usr/bin/ldd", "utf-8").includes("musl");
    } catch {
      return null;
    }
  },
  isMuslFromReport = () => {
    let e = null;
    return (
      process.report &&
        typeof process.report.getReport == "function" &&
        ((process.report.excludeNetwork = !0), (e = process.report.getReport())),
      e
        ? e.header && e.header.glibcVersionRuntime
          ? !1
          : !!(Array.isArray(e.sharedObjects) && e.sharedObjects.some(isFileMusl))
        : null
    );
  },
  isMuslFromChildProcess = () => {
    try {
      return require("child_process")
        .execSync("ldd --version", {
          encoding: "utf8",
        })
        .includes("musl");
    } catch {
      return !1;
    }
  };
function requireNative() {
  if (process.env.NAPI_RS_NATIVE_LIBRARY_PATH)
    try {
      return require(process.env.NAPI_RS_NATIVE_LIBRARY_PATH);
    } catch (e) {
      loadErrors.push(e);
    }
  else if (process.platform === "android") {
    if (process.arch === "arm64") {
      try {
        return require("./ast-grep-napi.android-arm64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-android-arm64"),
          r = require("@ast-grep/napi-android-arm64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "arm") {
      try {
        return require("./ast-grep-napi.android-arm-eabi.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-android-arm-eabi"),
          r = require("@ast-grep/napi-android-arm-eabi/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else loadErrors.push(new Error(`Unsupported architecture on Android ${process.arch}`));
  } else if (process.platform === "win32") {
    if (process.arch === "x64") {
      if (
        (process.config &&
          process.config.variables &&
          process.config.variables.shlib_suffix === "dll.a") ||
        (process.config &&
          process.config.variables &&
          process.config.variables.node_target_type === "shared_library")
      ) {
        try {
          return require("./ast-grep-napi.win32-x64-gnu.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-win32-x64-gnu"),
            r = require("@ast-grep/napi-win32-x64-gnu/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.win32-x64-msvc.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-win32-x64-msvc"),
            r = require("@ast-grep/napi-win32-x64-msvc/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "ia32") {
      try {
        return require("./ast-grep-napi.win32-ia32-msvc.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-win32-ia32-msvc"),
          r = require("@ast-grep/napi-win32-ia32-msvc/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "arm64") {
      try {
        return require("./ast-grep-napi.win32-arm64-msvc.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-win32-arm64-msvc"),
          r = require("@ast-grep/napi-win32-arm64-msvc/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else loadErrors.push(new Error(`Unsupported architecture on Windows: ${process.arch}`));
  } else if (process.platform === "darwin") {
    try {
      return require("./ast-grep-napi.darwin-universal.node");
    } catch (e) {
      loadErrors.push(e);
    }
    try {
      const e = require("@ast-grep/napi-darwin-universal"),
        r = require("@ast-grep/napi-darwin-universal/package.json").version;
      if (
        r !== "0.45.1" &&
        process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
        process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
      )
        throw new Error(
          `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
        );
      return e;
    } catch (e) {
      loadErrors.push(e);
    }
    if (process.arch === "x64") {
      try {
        return require("./ast-grep-napi.darwin-x64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-darwin-x64"),
          r = require("@ast-grep/napi-darwin-x64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "arm64") {
      try {
        return require("./ast-grep-napi.darwin-arm64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-darwin-arm64"),
          r = require("@ast-grep/napi-darwin-arm64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else loadErrors.push(new Error(`Unsupported architecture on macOS: ${process.arch}`));
  } else if (process.platform === "freebsd") {
    if (process.arch === "x64") {
      try {
        return require("./ast-grep-napi.freebsd-x64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-freebsd-x64"),
          r = require("@ast-grep/napi-freebsd-x64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "arm64") {
      try {
        return require("./ast-grep-napi.freebsd-arm64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-freebsd-arm64"),
          r = require("@ast-grep/napi-freebsd-arm64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else loadErrors.push(new Error(`Unsupported architecture on FreeBSD: ${process.arch}`));
  } else if (process.platform === "linux") {
    if (process.arch === "x64") {
      if (isMusl()) {
        try {
          return require("./ast-grep-napi.linux-x64-musl.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-x64-musl"),
            r = require("@ast-grep/napi-linux-x64-musl/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.linux-x64-gnu.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-x64-gnu"),
            r = require("@ast-grep/napi-linux-x64-gnu/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "arm64") {
      if (isMusl()) {
        try {
          return require("./ast-grep-napi.linux-arm64-musl.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-arm64-musl"),
            r = require("@ast-grep/napi-linux-arm64-musl/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.linux-arm64-gnu.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-arm64-gnu"),
            r = require("@ast-grep/napi-linux-arm64-gnu/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "arm") {
      if (isMusl()) {
        try {
          return require("./ast-grep-napi.linux-arm-musleabihf.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-arm-musleabihf"),
            r = require("@ast-grep/napi-linux-arm-musleabihf/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.linux-arm-gnueabihf.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-arm-gnueabihf"),
            r = require("@ast-grep/napi-linux-arm-gnueabihf/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "loong64") {
      if (isMusl()) {
        try {
          return require("./ast-grep-napi.linux-loong64-musl.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-loong64-musl"),
            r = require("@ast-grep/napi-linux-loong64-musl/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.linux-loong64-gnu.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-loong64-gnu"),
            r = require("@ast-grep/napi-linux-loong64-gnu/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "riscv64") {
      if (isMusl()) {
        try {
          return require("./ast-grep-napi.linux-riscv64-musl.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-riscv64-musl"),
            r = require("@ast-grep/napi-linux-riscv64-musl/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      } else {
        try {
          return require("./ast-grep-napi.linux-riscv64-gnu.node");
        } catch (e) {
          loadErrors.push(e);
        }
        try {
          const e = require("@ast-grep/napi-linux-riscv64-gnu"),
            r = require("@ast-grep/napi-linux-riscv64-gnu/package.json").version;
          if (
            r !== "0.45.1" &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
            process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
          )
            throw new Error(
              `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
            );
          return e;
        } catch (e) {
          loadErrors.push(e);
        }
      }
    } else if (process.arch === "ppc64") {
      try {
        return require("./ast-grep-napi.linux-ppc64-gnu.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-linux-ppc64-gnu"),
          r = require("@ast-grep/napi-linux-ppc64-gnu/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "s390x") {
      try {
        return require("./ast-grep-napi.linux-s390x-gnu.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-linux-s390x-gnu"),
          r = require("@ast-grep/napi-linux-s390x-gnu/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else loadErrors.push(new Error(`Unsupported architecture on Linux: ${process.arch}`));
  } else if (process.platform === "openharmony") {
    if (process.arch === "arm64") {
      try {
        return require("./ast-grep-napi.openharmony-arm64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-openharmony-arm64"),
          r = require("@ast-grep/napi-openharmony-arm64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "x64") {
      try {
        return require("./ast-grep-napi.openharmony-x64.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-openharmony-x64"),
          r = require("@ast-grep/napi-openharmony-x64/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else if (process.arch === "arm") {
      try {
        return require("./ast-grep-napi.openharmony-arm.node");
      } catch (e) {
        loadErrors.push(e);
      }
      try {
        const e = require("@ast-grep/napi-openharmony-arm"),
          r = require("@ast-grep/napi-openharmony-arm/package.json").version;
        if (
          r !== "0.45.1" &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        )
          throw new Error(
            `Native binding package version mismatch, expected 0.45.1 but got ${r}. You can reinstall dependencies to fix this issue.`,
          );
        return e;
      } catch (e) {
        loadErrors.push(e);
      }
    } else
      loadErrors.push(new Error(`Unsupported architecture on OpenHarmony: ${process.arch}`));
  } else
    loadErrors.push(
      new Error(`Unsupported OS: ${process.platform}, architecture: ${process.arch}`),
    );
}
function createLoadErrorChain(e) {
  return e.reduce((r, t) => {
    let o;
    try {
      o = t && typeof t.message == "string" ? t.message : String(t);
    } catch {
      o = "Unknown error";
    }
    const n = new Error(o);
    return ((n.cause = r), n);
  }, null);
}
const __napiWasiFlavors = ["wasm32-wasi"],
  __napiWasiFlavor = process.env.NAPI_RS_WASI_FLAVOR,
  __napiWasiFlavorRequested =
    typeof __napiWasiFlavor == "string" && __napiWasiFlavor.length > 0;
if (__napiWasiFlavorRequested && __napiWasiFlavors.indexOf(__napiWasiFlavor) === -1)
  throw new Error(
    'Unsupported WASI flavor "' +
      __napiWasiFlavor +
      '". Available flavors: ' +
      __napiWasiFlavors.join(", "),
  );
const forceWasiError = process.env.NAPI_RS_FORCE_WASI === "error",
  forceWasi =
    process.env.NAPI_RS_FORCE_WASI === "true" || forceWasiError || __napiWasiFlavorRequested;
if ((forceWasi || (nativeBinding = requireNative()), !nativeBinding || forceWasi)) {
  let e = null,
    r = !1;
  const t = [],
    o = (n, s, i) => {
      try {
        require.resolve(n);
      } catch (a) {
        if (!a || a.code !== "MODULE_NOT_FOUND") throw a;
        if (s) {
          try {
            require.resolve(n + "/package.json");
          } catch (c) {
            if (c && c.code === "MODULE_NOT_FOUND") return a;
            throw a;
          }
          throw a;
        }
        return a;
      }
      if (i) {
        let a = null;
        for (let c = 0; c < i.length; c++)
          try {
            return (require.resolve(i[c]), null);
          } catch (p) {
            if (!p || p.code !== "MODULE_NOT_FOUND") throw p;
            a = p;
          }
        return a;
      }
      return null;
    };
  if (!r && (!__napiWasiFlavorRequested || __napiWasiFlavor === "wasm32-wasi")) {
    let n = null,
      s = !1;
    try {
      ((n = o("./ast-grep-napi.wasi.cjs", !1, [
        "./ast-grep-napi.wasm32-wasi.debug.wasm",
        "./ast-grep-napi.wasm32-wasi.wasm",
      ])),
        (s = n !== null),
        s || ((e = require("./ast-grep-napi.wasi.cjs")), (nativeBinding = e), (r = !0)));
    } catch (i) {
      ((n = i), (s = !0));
    }
    s && (t.push(n), loadErrors.push(n));
  }
  if (!r && (!__napiWasiFlavorRequested || __napiWasiFlavor === "wasm32-wasi")) {
    let n = null,
      s = !1;
    try {
      if (((n = o("@ast-grep/napi-wasm32-wasi", !0, void 0)), (s = n !== null), !s)) {
        if (
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK &&
          process.env.NAPI_RS_ENFORCE_VERSION_CHECK !== "0"
        ) {
          const i = require("@ast-grep/napi-wasm32-wasi/package.json").version;
          if (i !== "0.45.1")
            throw new Error(
              `WASI binding package version mismatch, expected 0.45.1 but got ${i}. You can reinstall dependencies to fix this issue.`,
            );
        }
        ((e = require("@ast-grep/napi-wasm32-wasi")), (nativeBinding = e), (r = !0));
      }
    } catch (i) {
      ((n = i), (s = !0));
    }
    s && (t.push(n), loadErrors.push(n));
  }
  if (
    (!r &&
      forceWasi &&
      !forceWasiError &&
      !__napiWasiFlavorRequested &&
      (nativeBinding = requireNative()),
    (forceWasiError || __napiWasiFlavorRequested) && !r)
  ) {
    const n = new Error(
      __napiWasiFlavorRequested
        ? 'WASI binding for flavor "' + __napiWasiFlavor + '" not found'
        : "WASI binding not found and NAPI_RS_FORCE_WASI is set to error",
    );
    throw ((n.cause = createLoadErrorChain(t)), n);
  }
}
if (!nativeBinding) {
  if (loadErrors.length > 0) {
    const e = new Error(
      "Cannot find native binding. npm has a bug related to optional dependencies (https://github.com/npm/cli/issues/4828). Please try `npm i` again after removing both package-lock.json and node_modules directory.",
    );
    throw ((e.cause = createLoadErrorChain(loadErrors)), e);
  }
  throw new Error("Failed to load native binding");
}
((module.exports = nativeBinding),
  (module.exports.SgNode = nativeBinding.SgNode),
  (module.exports.SgRoot = nativeBinding.SgRoot),
  (module.exports.findInFiles = nativeBinding.findInFiles),
  (module.exports.kind = nativeBinding.kind),
  (module.exports.Lang = nativeBinding.Lang),
  (module.exports.parse = nativeBinding.parse),
  (module.exports.parseAsync = nativeBinding.parseAsync),
  (module.exports.parseFiles = nativeBinding.parseFiles),
  (module.exports.pattern = nativeBinding.pattern),
  (module.exports.registerDynamicLanguage = nativeBinding.registerDynamicLanguage),
  (module.exports.css = nativeBinding.css),
  (module.exports.html = nativeBinding.html),
  (module.exports.js = nativeBinding.js),
  (module.exports.jsx = nativeBinding.jsx),
  (module.exports.ts = nativeBinding.ts),
  (module.exports.tsx = nativeBinding.tsx));
