import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "@babel/parser";
import generator from "@babel/generator";
import traversal from "@babel/traverse";
import * as t from "@babel/types";
import prettier from "prettier";

function parseFile(name) {
  const typescript = /\.[cm]?tsx?$/i.test(name);
  const plugins = ["decorators-legacy", "importAttributes"];
  if (typescript) plugins.push("typescript");
  if (!typescript || /tsx$/i.test(name)) plugins.push("jsx");
  return parse(readFileSync(name, "utf8"), {
    sourceType: "unambiguous",
    plugins,
    allowReturnOutsideFunction: true,
  });
}

async function recover(name, output) {
  const ast = parseFile(name);
  let changes = 0;
  traversal.default(ast, {
    StringLiteral(path) {
      if (path.node.extra?.raw.match(/\\(?:x|u)/)) {
        delete path.node.extra;
        changes++;
      }
    },
    MemberExpression: {
      exit({ node }) {
        if (
          node.computed &&
          t.isStringLiteral(node.property) &&
          t.isValidIdentifier(node.property.value, false)
        ) {
          node.property = t.identifier(node.property.value);
          node.computed = false;
          changes++;
        }
      },
    },
    BinaryExpression: {
      exit(path) {
        const { operator, left, right } = path.node;
        if (
          operator !== "+" ||
          !t.isStringLiteral(left) ||
          !t.isStringLiteral(right)
        )
          return;
        if (path.parentPath.isExpressionStatement()) return;
        path.replaceWith(t.stringLiteral(left.value + right.value));
        changes++;
      },
    },
  });
  const { code } = generator.default(ast, { jsescOption: { minimal: true } });
  const formatted = await prettier.format(code, {
    parser: /\.[cm]?tsx?$/i.test(name) ? "babel-ts" : "babel",
    printWidth: 94,
  });
  writeFileSync(output, formatted);
  parseFile(output);
  console.log(changes);
}

try {
  const [operation, ...paths] = process.argv.slice(2);
  if (operation === "check") {
    const failed = [];
    for (const name of JSON.parse(readFileSync(0, "utf8"))) {
      try {
        parseFile(name);
      } catch (error) {
        failed.push(name + "  " + error.message);
      }
    }
    console.log(JSON.stringify(failed));
  } else {
    await recover(...paths);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
