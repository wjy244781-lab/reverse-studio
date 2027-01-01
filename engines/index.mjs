import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { Lang, parse, registerDynamicLanguage } from "@ast-grep/napi";
import python from "@ast-grep/lang-python";
import java from "@ast-grep/lang-java";
import csharp from "@ast-grep/lang-csharp";
import cpp from "@ast-grep/lang-cpp";

registerDynamicLanguage({ python, java, csharp, cpp });
const languages = {
  js: Lang.JavaScript,
  jsx: Lang.JavaScript,
  mjs: Lang.JavaScript,
  cjs: Lang.JavaScript,
  ts: Lang.TypeScript,
  tsx: Lang.Tsx,
  cts: Lang.TypeScript,
  mts: Lang.TypeScript,
  py: "python",
  java: "java",
  cs: "csharp",
  c: "cpp",
  h: "cpp",
  cpp: "cpp",
};
const functions = new Set([
  "function_definition",
  "function_declaration",
  "method_definition",
  "method_declaration",
  "constructor_declaration",
  "local_function_statement",
  "generator_function_declaration",
]);
const calls = new Set([
  "call",
  "call_expression",
  "invocation_expression",
  "method_invocation",
]);

function functionName(node) {
  const kind = node.kind();
  if (functions.has(kind)) {
    const name = node.field("name");
    if (name) return name.text();
    const decl = node.field("declarator");
    return decl?.field("declarator")?.text();
  }
  if (
    kind === "variable_declarator" &&
    ["arrow_function", "function_expression"].includes(
      node.field("value")?.kind(),
    )
  ) {
    return node.field("name")?.text();
  }
}

function callName(node) {
  const callee = node.field("name") || node.field("function");
  if (!callee) return;
  const name =
    callee.field("property") ||
    callee.field("attribute") ||
    callee.field("field") ||
    callee.field("name") ||
    callee;
  if (name.isNamedLeaf()) return name.text();
}

// Keep the closest lexical function as the caller, including nested declarations.
function scan(file, path, result) {
  const lang = languages[extname(path).slice(1).toLowerCase()];
  if (!lang) return;
  const root = parse(lang, readFileSync(path, "utf8")).root();
  const stack = [[root, null]];
  while (stack.length && result.length < 4000) {
    let [node, owner] = stack.pop();
    const name = functionName(node);
    if (name) {
      owner = {
        name: name.slice(0, 160),
        file,
        line: node.range().start.line + 1,
        calls: [],
      };
      result.push(owner);
    } else if (owner && calls.has(node.kind()) && owner.calls.length < 48) {
      const target = callName(node);
      if (target && target.length <= 160 && !owner.calls.includes(target))
        owner.calls.push(target);
    }
    for (const child of node.namedChildren().reverse())
      stack.push([child, owner]);
  }
}

const result = [];
for (const [file, path] of JSON.parse(readFileSync(0, "utf8"))) {
  if (result.length >= 4000) break;
  scan(file, path, result);
}
console.log(JSON.stringify(result));
