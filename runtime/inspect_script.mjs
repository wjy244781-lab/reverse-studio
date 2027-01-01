/* Studio-only entry analysis. Parse saved sources without evaluating their imports. */
import { readFileSync, statSync } from "node:fs";
import { isBuiltin } from "node:module";
import { posix as path } from "node:path";
import { parse } from "@babel/parser";
import traversal from "@babel/traverse";

const browser = new Set([
  "window",
  "document",
  "HTMLElement",
  "XMLHttpRequest",
  "customElements",
  "alert",
  "prompt",
  "confirm",
  "requestAnimationFrame",
  "MutationObserver",
]);
const extensions = [".ts", ".js", ".mts", ".mjs", ".cts", ".cjs"];
const aliases = new Map([
  [".js", ".ts"],
  [".mjs", ".mts"],
  [".cjs", ".cts"],
]);

function resolveLocal(owner, specifier, files) {
  const name = specifier.split(/[?#]/, 1)[0];
  const target = path.normalize(path.join(path.dirname(owner), name));
  if (files.has(target)) return target;
  const suffix = path.extname(target);
  const candidates = [];
  if (aliases.has(suffix))
    candidates.push(target.slice(0, -suffix.length) + aliases.get(suffix));
  if (!suffix) {
    for (const extension of extensions) {
      candidates.push(
        target + extension,
        path.join(target, "index" + extension),
      );
    }
  }
  const matches = candidates.filter((file) => files.has(file));
  if (matches.length === 1) return matches[0];
  const reason = matches.length ? "存在多个候选文件" : "缺少对应的本地文件";
  throw new Error(
    owner + " 引用的 " + specifier + " " + reason + "，请检查导入路径。",
  );
}

function inspect(file, code, add) {
  const typed = /\.[cm]?ts$/i.test(file);
  const plugins = [
    "decorators-legacy",
    "importAttributes",
    typed ? "typescript" : "jsx",
  ];
  const tree = parse(code, { sourceType: "unambiguous", plugins });
  const browserUses = [];
  const called = new Set();
  const guarded = new Set();
  let runs = false;
  function action(p) {
    if (!p.getFunctionParent()) runs = true;
  }
  function load(p) {
    const { node } = p;
    if (node.importKind === "type" || node.exportKind === "type") return;
    const list = node.specifiers;
    if (
      list?.length &&
      list.every((spec) => (spec.importKind ?? spec.exportKind) === "type")
    )
      return;
    if (node.source) add(node.source.value);
    if (p.isImportDeclaration() && !list.length) runs = true;
  }
  traversal.default(tree, {
    ImportDeclaration: load,
    ExportAllDeclaration: load,
    ExportNamedDeclaration: load,
    TSImportEqualsDeclaration({ node }) {
      if (node.importKind !== "type" && node.moduleReference.expression)
        add(node.moduleReference.expression.value);
    },
    CallExpression(p) {
      const { node, scope } = p;
      const fn = node.callee;
      // CommonJS transpilers add export descriptors to otherwise pure libraries.
      if (
        p.get("callee").matchesPattern("Object.defineProperty") &&
        (p.get("arguments.0").isIdentifier({ name: "exports" }) ||
          p.get("arguments.0").matchesPattern("module.exports"))
      )
        return;
      const requireCall =
        fn.type === "Identifier" &&
        fn.name === "require" &&
        !scope.getBinding("require");
      if (requireCall || fn.type === "Import") {
        const specifier = node.arguments[0];
        if (specifier?.type === "StringLiteral") add(specifier.value);
        if (requireCall && !p.parentPath.isExpressionStatement()) return;
      }
      if (!p.getFunctionParent() && fn.type === "Identifier") {
        const binding = scope.getBinding(fn.name)?.path;
        if (binding)
          called.add(
            binding.isVariableDeclarator() ? binding.node.init : binding.node,
          );
      }
      action(p);
    },
    OptionalCallExpression: action,
    ThrowStatement: action,
    NewExpression: action,
    AwaitExpression: action,
    AssignmentExpression(p) {
      const left = p.get("left");
      if (
        left.isMemberExpression() &&
        !left.matchesPattern("exports", true) &&
        !left.matchesPattern("module.exports", true)
      )
        action(p);
    },
    JSXElement() {
      throw new Error("JSX 需要前端构建工具。");
    },
    JSXFragment() {
      throw new Error("JSX 需要前端构建工具。");
    },
    ReferencedIdentifier(p) {
      const name = p.node.name;
      if (!browser.has(name) || p.scope.getBinding(name)) return;
      if (p.parentPath.isUnaryExpression({ operator: "typeof" })) {
        guarded.add(name);
        return;
      }
      const fn = p.getFunctionParent();
      if (
        fn?.parentPath.isCallExpression() &&
        fn.parentPath.node.callee === fn.node
      )
        called.add(fn.node);
      browserUses.push({ name, fn: fn?.node });
    },
  });
  for (const { name, fn } of browserUses) {
    if (guarded.has(name) || guarded.has("window")) continue;
    if (!fn || called.has(fn))
      throw new Error(
        "使用浏览器全局对象 " + name + "，需要浏览器或相应宿主环境。",
      );
  }
  return runs;
}

function analyze({ entry, sources, dependencies }) {
  const files = new Map(sources);
  const queue = new Set([entry]);
  const unknown = new Set();
  let size = 0;
  let runs;
  for (const file of queue) {
    const absolute = files.get(file);
    const bytes = statSync(absolute).size;
    size += bytes;
    if (bytes > 2 * 1024 ** 2 || size > 16 * 1024 ** 2 || queue.size > 256)
      throw new Error(
        "可达脚本超出启动分析上限（单文件 2 MiB、共 16 MiB 或 256 个文件）。",
      );
    try {
      const code = readFileSync(absolute, "utf8").replace(/^\uFEFF/, "");
      if (/\.json$/i.test(file)) {
        JSON.parse(code);
        continue;
      }
      const executable = inspect(file, code, (specifier) => {
        if (specifier.length > 512) throw new Error("导入路径过长。");
        if (/^\.{1,2}(\/|$)/.test(specifier)) {
          if (
            /\.(?:css|less|scss|svg|png|html|jsx|tsx|vue|svelte)$/i.test(
              specifier,
            )
          )
            throw new Error("引用 " + specifier + "，需要前端构建工具。");
          queue.add(resolveLocal(file, specifier, files));
        } else if (!isBuiltin(specifier)) {
          const name = specifier
            .split("/")
            .slice(0, specifier.startsWith("@") ? 2 : 1)
            .join("/");
          if (!Object.hasOwn(dependencies, name) && unknown.size < 12)
            unknown.add(name.toWellFormed());
        }
      });
      if (file === entry) runs = executable;
    } catch (error) {
      throw new Error(file + " · " + error.message);
    }
  }
  if (!runs)
    throw new Error(
      entry + " 只有定义、导入或导出，请选择包含启动逻辑的脚本。",
    );
  return [...unknown];
}

try {
  const unknown = analyze(JSON.parse(readFileSync(0, "utf8")));
  console.log(JSON.stringify({ unknown }));
} catch (error) {
  console.log(
    JSON.stringify({
      error: String(error.message).slice(0, 500).toWellFormed(),
    }),
  );
}
