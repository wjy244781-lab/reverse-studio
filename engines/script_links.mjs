import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import traversal from "@babel/traverse";

function imports(file, code) {
  const typed = /\.[cm]?tsx?$/i.test(file);
  const plugins = ["decorators-legacy", "importAttributes"];
  if (typed) plugins.push("typescript");
  if (!typed || /tsx$/i.test(file)) plugins.push("jsx");
  const tree = parse(code, {
    plugins,
    sourceType: "unambiguous",
    allowReturnOutsideFunction: true,
  });
  const links = new Map();
  let limited = false;

  function add(node, source, symbols = []) {
    const value =
      source?.type === "StringLiteral" ? source.value.toWellFormed() : null;
    if (typeof value !== "string" || !/^\.{1,2}(\/|$)/.test(value)) return;
    if (value.length > 512 || (!links.has(value) && links.size >= 96)) {
      limited = true;
      return;
    }
    const item = links.get(value) || {
      name: value,
      line: node.loc.start.line,
      symbols: [],
    };
    for (const symbol of symbols) {
      if (item.symbols.length === 32) {
        limited = true;
        break;
      }
      if (symbol && !item.symbols.includes(symbol))
        item.symbols.push(symbol.slice(0, 100).toWellFormed());
    }
    links.set(value, item);
  }

  traversal.default(tree, {
    ImportDeclaration({ node }) {
      add(
        node,
        node.source,
        node.specifiers.map(
          (s) =>
            s.imported?.name ??
            s.imported?.value ??
            (s.type === "ImportDefaultSpecifier" ? "default" : "*"),
        ),
      );
    },
    ExportNamedDeclaration({ node }) {
      add(
        node,
        node.source,
        node.specifiers.map((s) => s.local?.name ?? s.local?.value ?? "*"),
      );
    },
    ExportAllDeclaration({ node }) {
      add(node, node.source, ["*"]);
    },
    CallExpression({ node, scope }) {
      const builtin =
        node.callee.type === "Identifier" &&
        node.callee.name === "require" &&
        !scope.hasBinding("require");
      if (builtin || node.callee.type === "Import")
        add(node, node.arguments[0]);
    },
    TSImportEqualsDeclaration({ node }) {
      add(node, node.moduleReference?.expression);
    },
  });
  return { links: [...links.values()], limited };
}

const results = [];
for (const [file, code] of JSON.parse(readFileSync(0, "utf8"))) {
  try {
    results.push(imports(file, code));
  } catch (error) {
    results.push({ error: String(error.message).slice(0, 180).toWellFormed() });
  }
}
console.log(JSON.stringify(results));
