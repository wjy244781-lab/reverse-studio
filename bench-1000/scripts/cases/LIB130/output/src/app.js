"use strict";

var __create = Object.create,
  __defProp = Object.defineProperty,
  __getOwnPropDesc = Object.getOwnPropertyDescriptor,
  __getOwnPropNames = Object.getOwnPropertyNames,
  __getProtoOf = Object.getPrototypeOf,
  __hasOwnProp = Object.prototype.hasOwnProperty,
  __copyProps = (e, r, n, i) => {
    if ((r && typeof r == "object") || typeof r == "function")
      for (let t of __getOwnPropNames(r))
        !__hasOwnProp.call(e, t) &&
          t !== n &&
          __defProp(e, t, {
            get: () => r[t],
            enumerable: !(i = __getOwnPropDesc(r, t)) || i.enumerable,
          });
    return e;
  },
  __toESM = (e, r, n) => (
    (n = e != null ? __create(__getProtoOf(e)) : {}),
    __copyProps(
      r || !e || !e.__esModule
        ? __defProp(n, "default", {
            value: e,
            enumerable: !0,
          })
        : n,
      e,
    )
  ),
  fs = require("fs"),
  os = require("os"),
  path = require("path"),
  ESBUILD_BINARY_PATH = process.env.ESBUILD_BINARY_PATH || ESBUILD_BINARY_PATH,
  isValidBinaryPath = (e) => !!e && e !== "/usr/bin/esbuild",
  knownWindowsPackages = {
    "win32 arm64 LE": "@esbuild/win32-arm64",
    "win32 ia32 LE": "@esbuild/win32-ia32",
    "win32 x64 LE": "@esbuild/win32-x64",
  },
  knownUnixlikePackages = {
    "aix ppc64 BE": "@esbuild/aix-ppc64",
    "android arm64 LE": "@esbuild/android-arm64",
    "darwin arm64 LE": "@esbuild/darwin-arm64",
    "darwin x64 LE": "@esbuild/darwin-x64",
    "freebsd arm64 LE": "@esbuild/freebsd-arm64",
    "freebsd x64 LE": "@esbuild/freebsd-x64",
    "linux arm LE": "@esbuild/linux-arm",
    "linux arm64 LE": "@esbuild/linux-arm64",
    "linux ia32 LE": "@esbuild/linux-ia32",
    "linux mips64el LE": "@esbuild/linux-mips64el",
    "linux ppc64 LE": "@esbuild/linux-ppc64",
    "linux riscv64 LE": "@esbuild/linux-riscv64",
    "linux s390x BE": "@esbuild/linux-s390x",
    "linux x64 LE": "@esbuild/linux-x64",
    "linux loong64 LE": "@esbuild/linux-loong64",
    "netbsd arm64 LE": "@esbuild/netbsd-arm64",
    "netbsd x64 LE": "@esbuild/netbsd-x64",
    "openbsd arm64 LE": "@esbuild/openbsd-arm64",
    "openbsd x64 LE": "@esbuild/openbsd-x64",
    "sunos x64 LE": "@esbuild/sunos-x64",
  },
  knownWebAssemblyFallbackPackages = {
    "android arm LE": "@esbuild/android-arm",
    "android x64 LE": "@esbuild/android-x64",
    "openharmony arm64 LE": "@esbuild/openharmony-arm64",
  };
function pkgAndSubpathForCurrentPlatform() {
  let e,
    r,
    n = !1,
    i = `${process.platform} ${os.arch()} ${os.endianness()}`;
  if (i in knownWindowsPackages) ((e = knownWindowsPackages[i]), (r = "esbuild.exe"));
  else if (i in knownUnixlikePackages) ((e = knownUnixlikePackages[i]), (r = "bin/esbuild"));
  else if (i in knownWebAssemblyFallbackPackages)
    ((e = knownWebAssemblyFallbackPackages[i]), (r = "bin/esbuild"), (n = !0));
  else throw new Error(`Unsupported platform: ${i}`);
  return {
    pkg: e,
    subpath: r,
    isWASM: n,
  };
}
function downloadedBinPath(e, r) {
  const n = path.dirname(require.resolve("esbuild"));
  return path.join(n, `downloaded-${e.replace("/", "-")}-${path.basename(r)}`);
}
var fs2 = require("fs"),
  os2 = require("os"),
  path2 = require("path"),
  zlib = require("zlib"),
  https = require("https"),
  child_process = require("child_process"),
  versionFromPackageJSON = require(path2.join(__dirname, "package.json")).version,
  toPath = path2.join(__dirname, "bin", "esbuild"),
  isToPathJS = !0;
function validateBinaryVersion(...e) {
  e.push("--version");
  let r;
  try {
    r = child_process
      .execFileSync(e.shift(), e, {
        stdio: "pipe",
      })
      .toString()
      .trim();
  } catch (n) {
    if (os2.platform() === "darwin" && /_SecTrustEvaluateWithError/.test(n + "")) {
      let i = "this version of macOS";
      try {
        i =
          "macOS " +
          child_process.execFileSync("sw_vers", ["-productVersion"]).toString().trim();
      } catch {}
      throw new Error(`The "esbuild" package cannot be installed because ${i} is too outdated.

The Go compiler (which esbuild relies on) no longer supports ${i},
which means the "esbuild" binary executable can't be run. You can either:

  * Update your version of macOS to one that the Go compiler supports
  * Use the "esbuild-wasm" package instead of the "esbuild" package
  * Build esbuild yourself using an older version of the Go compiler
`);
    }
    throw n;
  }
  if (r !== versionFromPackageJSON)
    throw new Error(
      `Expected ${JSON.stringify(versionFromPackageJSON)} but got ${JSON.stringify(r)}`,
    );
}
function isYarn() {
  const { npm_config_user_agent: e } = process.env;
  return e ? /\byarn\//.test(e) : !1;
}
function fetch(e) {
  return new Promise((r, n) => {
    https
      .get(e, (i) => {
        if ((i.statusCode === 301 || i.statusCode === 302) && i.headers.location)
          return fetch(i.headers.location).then(r, n);
        if (i.statusCode !== 200)
          return n(new Error(`Server responded with ${i.statusCode}`));
        let t = [];
        (i.on("data", (a) => t.push(a)), i.on("end", () => r(Buffer.concat(t))));
      })
      .on("error", n);
  });
}
function extractFileFromTarGzip(e, r) {
  try {
    e = zlib.unzipSync(e);
  } catch (t) {
    throw new Error(`Invalid gzip data in archive: ${(t && t.message) || t}`);
  }
  let n = (t, a) => String.fromCharCode(...e.subarray(t, t + a)).replace(/\0.*$/, ""),
    i = 0;
  for (r = `package/${r}`; i < e.length;) {
    let t = n(i, 100),
      a = parseInt(n(i + 124, 12), 8);
    if (((i += 512), !isNaN(a))) {
      if (t === r) return e.subarray(i, i + a);
      i += (a + 511) & -512;
    }
  }
  throw new Error(`Could not find ${JSON.stringify(r)} in archive`);
}
function installUsingNPM(e, r, n) {
  const i = {
      ...process.env,
      npm_config_global: void 0,
    },
    t = path2.dirname(require.resolve("esbuild")),
    a = path2.join(t, "npm-install");
  fs2.mkdirSync(a);
  try {
    (fs2.writeFileSync(path2.join(a, "package.json"), "{}"),
      child_process.execSync(
        `npm install --loglevel=error --prefer-offline --no-audit --progress=false ${e}@${versionFromPackageJSON}`,
        {
          cwd: a,
          stdio: "pipe",
          env: i,
        },
      ));
    const s = path2.join(a, "node_modules", e, r);
    fs2.renameSync(s, n);
  } finally {
    try {
      removeRecursive(a);
    } catch {}
  }
}
function removeRecursive(e) {
  for (const r of fs2.readdirSync(e)) {
    const n = path2.join(e, r);
    let i;
    try {
      i = fs2.lstatSync(n);
    } catch {
      continue;
    }
    i.isDirectory() ? removeRecursive(n) : fs2.unlinkSync(n);
  }
  fs2.rmdirSync(e);
}
function applyManualBinaryPathOverride(e) {
  const r = JSON.stringify(e);
  fs2.writeFileSync(
    toPath,
    `#!/usr/bin/env node
require('child_process').execFileSync(${r}, process.argv.slice(2), { stdio: 'inherit' });
`,
  );
  const n = path2.join(__dirname, "lib", "main.js"),
    i = fs2.readFileSync(n, "utf8");
  fs2.writeFileSync(
    n,
    `var ESBUILD_BINARY_PATH = ${r};
${i}`,
  );
}
function maybeOptimizePackage(e) {
  const { isWASM: r } = pkgAndSubpathForCurrentPlatform();
  if (os2.platform() !== "win32" && !isYarn() && !r) {
    const n = path2.join(__dirname, "bin-esbuild");
    try {
      (fs2.linkSync(e, n), fs2.renameSync(n, toPath), (isToPathJS = !1), fs2.unlinkSync(n));
    } catch {}
  }
}
async function downloadDirectlyFromNPM(e, r, n) {
  const i = `https://registry.npmjs.org/${e}/-/${e.replace("@esbuild/", "")}-${versionFromPackageJSON}.tgz`;
  console.error(`[esbuild] Trying to download ${JSON.stringify(i)}`);
  try {
    (fs2.writeFileSync(n, extractFileFromTarGzip(await fetch(i), r)), fs2.chmodSync(n, 493));
  } catch (t) {
    throw (
      console.error(
        `[esbuild] Failed to download ${JSON.stringify(i)}: ${(t && t.message) || t}`,
      ),
      t
    );
  }
}
async function checkAndPreparePackage() {
  if (isValidBinaryPath(ESBUILD_BINARY_PATH))
    if (!fs2.existsSync(ESBUILD_BINARY_PATH))
      console.warn(
        `[esbuild] Ignoring bad configuration: ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH}`,
      );
    else {
      applyManualBinaryPathOverride(ESBUILD_BINARY_PATH);
      return;
    }
  const { pkg: e, subpath: r } = pkgAndSubpathForCurrentPlatform();
  let n;
  try {
    n = require.resolve(`${e}/${r}`);
  } catch {
    (console.error(`[esbuild] Failed to find package "${e}" on the file system

This can happen if you use the "--no-optional" flag. The "optionalDependencies"
package.json feature is used by esbuild to install the correct binary executable
for your current platform. This install script will now attempt to work around
this. If that fails, you need to remove the "--no-optional" flag to use esbuild.
`),
      (n = downloadedBinPath(e, r)));
    try {
      (console.error(`[esbuild] Trying to install package "${e}" using npm`),
        installUsingNPM(e, r, n));
    } catch (t) {
      console.error(
        `[esbuild] Failed to install package "${e}" using npm: ${(t && t.message) || t}`,
      );
      try {
        await downloadDirectlyFromNPM(e, r, n);
      } catch {
        throw new Error(`Failed to install package "${e}"`);
      }
    }
  }
  maybeOptimizePackage(n);
}
checkAndPreparePackage().then(() => {
  isToPathJS
    ? validateBinaryVersion(process.execPath, toPath)
    : validateBinaryVersion(toPath);
});
