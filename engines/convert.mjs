import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import traversal from "@babel/traverse";
import generator from "@babel/generator";
import * as t from "@babel/types";
import prettier from "prettier";

async function format(code, lang) {
  return prettier.format(code, {
    parser: lang === "ts" ? "babel-ts" : "babel",
    printWidth: 94,
  });
}

function literalType(value) {
  if (t.isNumericLiteral(value)) return t.tsNumberKeyword();
  if (t.isStringLiteral(value) || t.isTemplateLiteral(value))
    return t.tsStringKeyword();
  if (t.isBooleanLiteral(value)) return t.tsBooleanKeyword();
}

async function annotate(source) {
  const ast = parse(source, {
    sourceType: "unambiguous",
    plugins: ["jsx", "decorators-legacy", "importAttributes"],
  });
  let unknown = 0;
  traversal.default(ast, {
    Function(path) {
      for (const param of path.node.params) {
        if (t.isIdentifier(param)) {
          param.typeAnnotation = t.tsTypeAnnotation(t.tsAnyKeyword());
          unknown++;
        } else if (t.isRestElement(param)) {
          param.typeAnnotation = t.tsTypeAnnotation(
            t.tsArrayType(t.tsAnyKeyword()),
          );
          unknown++;
        } else if (t.isAssignmentPattern(param) && t.isIdentifier(param.left)) {
          const type = literalType(param.right);
          if (type) param.left.typeAnnotation = t.tsTypeAnnotation(type);
        }
      }
    },
    VariableDeclarator(path) {
      const { id, init } = path.node;
      const type = literalType(init);
      if (
        type &&
        t.isIdentifier(id) &&
        path.scope.getBinding(id.name)?.constant
      ) {
        id.typeAnnotation = t.tsTypeAnnotation(type);
      }
    },
  });
  const code = await format(generator.default(ast).code, "ts");
  return {
    code,
    warnings: unknown ? [unknown + " 个参数缺少可靠类型，已标为 any。"] : [],
  };
}

async function convert({ source, target, code, filename, action }) {
  if (action === "format")
    return { code: await format(code, target), warnings: [] };
  if (action === "check") {
    const { registerDynamicLanguage, parse: parseTree } =
      await import("@ast-grep/napi");
    const { default: cpp } = await import("@ast-grep/lang-cpp");
    registerDynamicLanguage({ cpp });
    const stack = [parseTree("cpp", code).root()];
    const errors = [];
    while (stack.length && errors.length < 10) {
      const item = stack.pop();
      if (item.kind() === "ERROR" || (!item.isNamed() && !item.text())) {
        errors.push(
          "第 " + (item.range().start.line + 1) + " 行附近存在语法问题",
        );
      } else stack.push(...item.children().reverse());
    }
    return errors;
  }
  if (source === "ts" && target === "js") {
    const { transform } = await import("esbuild");
    const result = await transform(code, {
      loader: /\.tsx$/i.test(filename) ? "tsx" : "ts",
      target: "es2022",
      jsx: "automatic",
      charset: "utf8",
      logLevel: "silent",
    });
    if (!result.code.trim())
      throw new Error("此文件只有类型声明，没有可生成的运行时代码。");
    const warnings = result.warnings.map((w) => w.text);
    if (/^\s*(import|export).*?from\s+/m.test(result.code))
      warnings.push("此文件引用外部模块，运行前需准备相应依赖。");
    return { code: await format(result.code, target), warnings };
  }
  if (source === "js" && target === "ts") return annotate(code);
  if (source === "js" || source === "ts") {
    const { readScript } = await import("./js_reader.mjs");
    return readScript(code, source);
  }
  const { readTyped } = await import("./typed_reader.mjs");
  return readTyped(code, source);
}

try {
  const data = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify(await convert(data)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
