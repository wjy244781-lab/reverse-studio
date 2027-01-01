/** Read an intentionally bounded JS/TS subset into ordinary Python source. */
import { parse } from "@babel/parser";
import traversal from "@babel/traverse";

const keywords = new Set(
  (
    "False None True and as assert async await break class continue def del elif else except " +
    "finally for from global if import in is lambda nonlocal not or pass raise return try while " +
    "with yield"
  ).split(" "),
);
const protectedNames = new Set([
  ...keywords,
  ...(
    "abs bool dict enumerate float format int len list map math max min pow print " +
    "range re reduce str any all zip isinstance ValueError TypeError TypedDict NotRequired"
  ).split(" "),
]);
const types = {
  TSNumberKeyword: "float",
  TSBigIntKeyword: "int",
  TSStringKeyword: "str",
  TSBooleanKeyword: "bool",
  TSVoidKeyword: "None",
  TSNullKeyword: "None",
  TSUndefinedKeyword: "None",
  TSTypeLiteral: "dict",
  TSObjectKeyword: "dict",
};
const operators = {
  "===": "==",
  "!==": "!=",
  "&&": "and",
  "||": "or",
  "!": "not ",
};
const methods = {
  trim: "strip",
  trimStart: "lstrip",
  trimEnd: "rstrip",
  toLowerCase: "lower",
  toUpperCase: "upper",
  startsWith: "startswith",
  endsWith: "endswith",
  padStart: "rjust",
  padEnd: "ljust",
  split: "split",
};
const casts = new Map([
  ["Number", "float"],
  ["String", "str"],
  ["Boolean", "bool"],
  ["parseInt", "int"],
  ["parseFloat", "float"],
  ["BigInt", "int"],
]);
const isFunction = (node) => ["ArrowFunctionExpression", "FunctionExpression"].includes(node?.type);
const literal = (node) =>
  ["NumericLiteral", "BooleanLiteral", "NullLiteral", "StringLiteral"].includes(node?.type);
const quote = (value) => JSON.stringify(value);
const keyName = (node) => node.name ?? node.value;

function fail(node, feature = node.type) {
  throw new Error(`第 ${node.loc?.start.line ?? 1} 行暂不支持${feature}，请简化相关代码。`);
}

function clean(name) {
  const id = name.replace(/\$/g, "_dollar_");
  return protectedNames.has(id) || id.startsWith("_js_") ? id + "_" : id;
}

// JavaScript has block scopes. Assign each binding a stable name in its Python
// function and record captured writes before emitting global/nonlocal statements.
function bindings(ast) {
  const identifiers = new WeakMap(),
    captured = new WeakMap(),
    unbound = new WeakSet();
  const owners = new Map(),
    renamed = new Map();
  function resolve(path, name) {
    const binding = path.scope.getBinding(name);
    if (!binding) return clean(name);
    if (!renamed.has(binding)) {
      const scope = binding.scope.getFunctionParent() ?? binding.scope.getProgramParent();
      if (!owners.has(scope)) owners.set(scope, new Set());
      const used = owners.get(scope);
      let id = clean(name);
      while (used.has(id) || binding.scope.parent?.hasBinding(id, true)) id += "_";
      used.add(id);
      renamed.set(binding, id);
    }
    return renamed.get(binding);
  }
  traversal.default(ast, {
    Identifier(path) {
      identifiers.set(path.node, resolve(path, path.node.name));
      if (!path.scope.getBinding(path.node.name)) unbound.add(path.node);
    },
    "AssignmentExpression|UpdateExpression"(path) {
      const target = path.node.left ?? path.node.argument;
      if (target.type !== "Identifier") return;
      const owner = path.scope.getFunctionParent();
      const binding = path.scope.getBinding(target.name);
      if (!owner || !binding) return;
      const outer = binding.scope.getFunctionParent();
      if (outer === owner) return;
      if (!captured.has(owner.block)) captured.set(owner.block, new Map());
      captured.get(owner.block).set(resolve(path, target.name), outer ? "nonlocal" : "global");
    },
  });
  return { identifiers, captured, unbound };
}

class Reader {
  constructor(ast) {
    const { identifiers, captured, unbound } = bindings(ast);
    this.identifiers = identifiers;
    this.captured = captured;
    this.unbound = unbound;
    this.lines = [];
    this.warnings = new Set();
    this.imports = new Set();
    this.indent = 0;
    this.temporary = 0;
    this.updates = [];
  }

  id(node) {
    if (node?.type !== "Identifier") fail(node, "该解构形式");
    return this.identifiers.get(node) ?? clean(node.name);
  }

  warn(message) {
    this.warnings.add(message);
  }

  emit(text) {
    this.lines.push("    ".repeat(this.indent) + text);
  }

  block(callback) {
    const start = this.lines.length;
    this.indent++;
    callback();
    if (start === this.lines.length) this.emit("pass");
    this.indent--;
  }

  type(node) {
    if (!node) return "";
    if (types[node.type]) return types[node.type];
    if (node.type === "TSTypeAnnotation") return this.type(node.typeAnnotation);
    if (
      node.type === "TSArrayType" ||
      (node.type === "TSTypeReference" && ["Array", "ReadonlyArray"].includes(node.typeName.name))
    ) {
      const item = this.type(node.elementType ?? node.typeParameters?.params[0]);
      return item ? `list[${item}]` : "list";
    }
    if (node.type === "TSUnionType") {
      const alternatives = node.types.map((item) => this.type(item));
      if (alternatives.every(Boolean)) return alternatives.join(" | ");
    }
    if (node.type === "TSTypeReference" && node.typeName.name === "Record") return "dict";
    this.warn("已省略无法直接映射的 TypeScript 类型，请复核类型约束。");
    return "";
  }

  typed(node) {
    const annotation = this.type(node.typeAnnotation);
    return this.id(node) + (annotation ? ": " + annotation : "");
  }

  function(node, name) {
    if (node.async || node.generator) fail(node, "异步函数或生成器");
    if (node.type === "FunctionExpression" && node.id && this.id(node.id) !== name)
      fail(node, "具名函数表达式");
    const defaults = [],
      patterns = [];
    const args = node.params.map((param) => {
      if (param.type === "RestElement") return "*" + this.id(param.argument);
      const value = param.type === "AssignmentPattern" ? param.right : null;
      const target = value ? param.left : param;
      const pattern = ["ObjectPattern", "ArrayPattern"].includes(target.type);
      const id = pattern ? this.temp("arg") : this.id(target);
      if (pattern) patterns.push({ target, id });
      const arg = pattern ? id : this.typed(target);
      if (value) {
        if (literal(value)) return arg + " = " + this.expr(value);
        defaults.push({ id, value });
        return arg + " = None";
      }
      return arg + (param.optional ? " = None" : "");
    });
    const result = this.type(node.returnType);
    if (this.indent === 0 && this.lines.length) this.lines.push("");
    this.emit(`def ${name}(${args.join(", ")})${result ? " -> " + result : ""}:`);
    this.block(() => {
      for (const [variable, kind] of this.captured.get(node) ?? []) this.emit(kind + " " + variable);
      for (const { id, value } of defaults) {
        this.emit(`if ${id} is None:`);
        this.block(() => this.emit(`${id} = ${this.expr(value)}`));
      }
      for (const { target, id } of patterns) this.destructure(target, id);
      if (node.body.type === "BlockStatement") this.statements(node.body.body);
      else this.emit("return " + this.expr(node.body));
    });
    return name;
  }

  temp(stem) {
    return `_js_${stem}_${++this.temporary}`;
  }

  expressionList(nodes) {
    return nodes
      .map((item) => {
        if (item.type === "SpreadElement") return "*" + this.expr(item.argument);
        return this.expr(item);
      })
      .join(", ");
  }

  string(node) {
    if (node.type === "BooleanLiteral") return quote(String(node.value));
    if (node.type === "NullLiteral") return '"null"';
    return this.isString(node) ? this.expr(node) : `str(${this.expr(node)})`;
  }

  isString(node) {
    if (node.type === "BinaryExpression" && node.operator === "+")
      return this.isString(node.left) || this.isString(node.right);
    return node.type === "StringLiteral" || node.type === "TemplateLiteral";
  }

  expr(node) {
    switch (node.type) {
      case "Identifier":
        if (!this.unbound.has(node)) return this.id(node);
        if (node.name === "undefined") return "None";
        if (node.name === "Infinity") return 'float("inf")';
        if (node.name === "NaN") return 'float("nan")';
        return this.id(node);
      case "NullLiteral":
        return "None";
      case "BooleanLiteral":
        return node.value ? "True" : "False";
      case "StringLiteral":
        return quote(node.value);
      case "NumericLiteral":
        if (!Number.isFinite(node.value)) fail(node, "非有限数值");
        return String(node.value);
      case "BigIntLiteral":
        return node.value;
      case "TSAsExpression":
      case "TSTypeAssertion":
      case "TSNonNullExpression":
      case "TSSatisfiesExpression":
        return this.expr(node.expression);
      case "TemplateLiteral": {
        const parts = [];
        node.quasis.forEach((part, i) => {
          if (part.value.cooked) parts.push(quote(part.value.cooked));
          if (node.expressions[i]) parts.push(this.string(node.expressions[i]));
        });
        return parts.length ? "(" + parts.join(" + ") + ")" : '""';
      }
      case "UnaryExpression":
        if (!["+", "-", "!", "~"].includes(node.operator)) fail(node, node.operator);
        return `(${operators[node.operator] ?? node.operator}${this.expr(node.argument)})`;
      case "LogicalExpression":
      case "BinaryExpression": {
        const { operator, left, right } = node;
        if (["instanceof", ">>>", "in"].includes(operator)) fail(node, operator);
        if (operator === "??") {
          if (left.type !== "Identifier") fail(node, "复杂空值合并表达式");
          return `(${this.id(left)} if ${this.id(left)} is not None else ${this.expr(right)})`;
        }
        if (operator === "+" && this.isString(node)) {
          return `(${this.string(left)} + ${this.string(right)})`;
        }
        if (["==", "!="].includes(operator)) this.warn("宽松相等按值比较，混合类型时请复核。");
        if (operator === "%") this.warn("取余采用目标语言规则，负数结果可能存在差异。");
        return `(${this.expr(left)} ${operators[operator] ?? operator} ${this.expr(right)})`;
      }
      case "ConditionalExpression":
        return `(${this.expr(node.consequent)} if ${this.expr(node.test)} else ${this.expr(node.alternate)})`;
      case "ArrayExpression":
        if (node.elements.some((item) => !item)) fail(node, "稀疏数组");
        return "[" + this.expressionList(node.elements) + "]";
      case "ObjectExpression":
        return (
          "{" +
          node.properties
            .map((prop) => {
              if (prop.type === "SpreadElement") return "**" + this.expr(prop.argument);
              if (prop.type !== "ObjectProperty") fail(prop, "对象方法");
              const key = prop.computed ? this.expr(prop.key) : quote(keyName(prop.key));
              return key + ": " + this.expr(prop.value);
            })
            .join(", ") +
          "}"
        );
      case "MemberExpression": {
        const object = this.expr(node.object);
        if (node.computed) return `${object}[${this.expr(node.property)}]`;
        const key = node.property.name;
        if (key === "length") return `len(${object})`;
        if (this.unbound.has(node.object) && object === "Math" && ["PI", "E"].includes(key)) {
          this.imports.add("import math");
          return "math." + key.toLowerCase();
        }
        return `${object}[${quote(key)}]`;
      }
      case "CallExpression":
        return this.call(node);
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        return this.function(node, this.temp("callback"));
      default:
        fail(node);
    }
  }

  math(node, method) {
    const args = this.expressionList(node.arguments);
    if (["abs", "min", "max", "pow"].includes(method)) {
      if (
        ["min", "max"].includes(method) &&
        node.arguments.length < 2 &&
        node.arguments[0]?.type !== "SpreadElement"
      )
        fail(node, "单参数 Math." + method);
      if (node.arguments.length === 1 && node.arguments[0].type === "SpreadElement")
        return method + "(" + args.slice(1) + ")";
      return method + "(" + args + ")";
    }
    this.imports.add("import math");
    if (method === "round" && node.arguments.length === 1) return `math.floor(${args} + 0.5)`;
    if (
      ![
        "sqrt",
        "floor",
        "ceil",
        "sin",
        "cos",
        "tan",
        "log",
        "log2",
        "log10",
        "exp",
        "trunc",
        "atan2",
        "asin",
        "acos",
        "atan",
        "hypot",
      ].includes(method)
    )
      fail(node, "Math." + method);
    return `math.${method}(${args})`;
  }

  callback(node, object, method) {
    const [fn, initial] = node.arguments;
    if (!fn || !(isFunction(fn) || fn.type === "Identifier")) fail(node, "数组回调");
    const callback = this.expr(fn);
    if (method === "reduce") {
      if (node.arguments.length > 2 || fn.params?.length > 2) fail(node, "复杂 reduce");
      this.imports.add("from functools import reduce");
      return `reduce(${callback}, ${object}${initial ? ", " + this.expr(initial) : ""})`;
    }
    if (initial || fn.params?.length > 2) fail(node, "多参数数组回调");
    const item = this.temp("item");
    const index = this.temp("index");
    const two = fn.params?.length === 2;
    const values = two ? `${index}, ${item} in enumerate(${object})` : `${item} in ${object}`;
    const args = two ? `${item}, ${index}` : fn.params?.length === 0 ? "" : item;
    const call = `${callback}(${args})`;
    if (method === "forEach") {
      this.emit(`for ${values}:`);
      this.block(() => this.emit(call));
      return;
    }
    if (method === "map") return `[${call} for ${values}]`;
    if (method === "filter") return `[${item} for ${values} if ${call}]`;
    return `${method === "some" ? "any" : "all"}(${call} for ${values})`;
  }

  arrayFrom(node) {
    const [source, fn] = node.arguments;
    if (!source || node.arguments.length > 2) fail(node, "Array.from");
    if (source.type !== "ObjectExpression") {
      if (!fn) return `list(${this.expr(source)})`;
      return this.callback({ ...node, arguments: [fn] }, this.expr(source), "map");
    }
    const prop = source.properties[0];
    if (source.properties.length !== 1 || prop.type !== "ObjectProperty" || keyName(prop.key) !== "length")
      fail(source, "非长度对象 Array.from");
    const length = `int(${this.expr(prop.value)})`;
    if (!fn) return `([None] * ${length})`;
    if (!isFunction(fn) || fn.params.length > 2) fail(fn, "Array.from 回调");
    const name = this.expr(fn);
    const index = this.temp("index");
    const args = ["None", index].slice(0, fn.params.length).join(", ");
    return `[${name}(${args}) for ${index} in range(${length})]`;
  }

  regex(node) {
    if (/[^ims]/.test(node.flags)) fail(node, "该正则表达式标志");
    this.warn("正则表达式已改为 Python re 语法，需复核兼容性。");
    this.imports.add("import re");
    return quote((node.flags ? "(?" + node.flags + ")" : "") + node.pattern);
  }

  call(node, standalone = false) {
    const { callee, arguments: args } = node;
    if (callee.type === "Identifier") {
      let name = this.id(callee);
      if (this.unbound.has(callee)) {
        if (["eval", "Function", "require", "setTimeout", "setInterval"].includes(callee.name))
          fail(callee, callee.name);
        if (["parseInt", "parseFloat"].includes(callee.name))
          this.warn("数值解析要求输入为完整有效的数字字符串。");
        if (!casts.has(callee.name)) this.warn("存在未在文件内定义的函数，运行前请补充对应实现或导入。");
        name = casts.get(callee.name) ?? name;
      }
      return `${name}(${this.expressionList(args)})`;
    }
    if (isFunction(callee)) return `${this.expr(callee)}(${this.expressionList(args)})`;
    if (callee.type !== "MemberExpression" || callee.computed) fail(callee, "动态调用");
    const method = callee.property.name;
    if (callee.object.type === "RegExpLiteral" && method === "test" && args.length === 1)
      return `(re.search(${this.regex(callee.object)}, ${this.expr(args[0])}) is not None)`;
    const object = this.expr(callee.object);
    if (this.unbound.has(callee.object)) {
      if (object === "Math") return this.math(node, method);
      if (object === "Array" && method === "from") return this.arrayFrom(node);
      if (object === "Array" && method === "isArray" && args.length === 1)
        return `isinstance(${this.expr(args[0])}, list)`;
      if (object === "console" && method === "log") return `print(${this.expressionList(args)})`;
    }
    if (method === "forEach" && standalone) return this.callback(node, object, method);
    if (["map", "filter", "reduce", "some", "every"].includes(method))
      return this.callback(node, object, method);
    if (method === "slice" && args.length <= 2) {
      return `${object}[${args[0] ? this.expr(args[0]) : ""}:${args[1] ? this.expr(args[1]) : ""}]`;
    }
    if (method === "replace" && args.length === 2 && args[0].type === "RegExpLiteral")
      return `re.sub(${this.regex(args[0])}, ${this.expr(args[1])}, ${object}, count=1)`;
    const params = this.expressionList(args);
    if (method === "push" && standalone && args.length)
      return args.length === 1 && args[0].type !== "SpreadElement"
        ? `${object}.append(${params})`
        : `${object}.extend([${params}])`;
    if (method === "pop" && !args.length) {
      this.warn("对空列表调用 pop 会抛出异常。");
      return `${object}.pop()`;
    }
    if (method === "reverse" && !args.length && standalone) return `${object}.reverse()`;
    if (method === "includes" && args.length === 1) return `(${params} in ${object})`;
    if (method === "join" && args.length <= 1) return `${params || '","'}.join(map(str, ${object}))`;
    if (method === "split" && !args.length) return `[${object}]`;
    if (method === "split" && args.length === 1 && args[0].value === "") return `list(${object})`;
    if (method === "split" && args.length > 1) fail(node, "带数量限制的 split");
    if (method === "replace" && args.length === 2) return `${object}.replace(${params}, 1)`;
    if (method === "replaceAll" && args.length === 2) return `${object}.replace(${params})`;
    if (method === "toString") {
      if (!args.length) return `str(${object})`;
      const radix = { 2: "b", 8: "o", 10: "d", 16: "x" }[args[0].value];
      if (radix) return `format(${object}, "${radix}")`;
    }
    if (Object.hasOwn(methods, method)) return `${object}.${methods[method]}(${params})`;
    fail(node, "方法 " + method);
  }

  declaration({ id, init }) {
    if (id.type === "Identifier" && isFunction(init)) {
      this.function(init, this.id(id));
      return;
    }
    const value = init ? this.expr(init) : "None";
    if (id.type === "Identifier") {
      this.emit(`${this.typed(id)} = ${value}`);
    } else this.destructure(id, value);
  }

  destructure(id, value) {
    if (
      id.type === "ArrayPattern" &&
      id.elements.length &&
      id.elements.every((el) => el?.type === "Identifier")
    ) {
      const names = id.elements.map((el) => this.id(el));
      this.emit(`${names.join(", ")}${names.length === 1 ? "," : ""} = ${value}`);
      this.warn("数组解构要求输入长度与变量数相同。");
    } else if (id.type === "ObjectPattern") {
      const tmp = this.temp("object");
      this.emit(`${tmp} = ${value}`);
      for (const prop of id.properties) {
        if (prop.type !== "ObjectProperty" || prop.computed) fail(prop, "动态属性解构");
        const key = quote(keyName(prop.key));
        if (prop.value.type === "AssignmentPattern") {
          if (!literal(prop.value.right)) fail(prop, "动态默认值解构");
          this.emit(`${this.id(prop.value.left)} = ${tmp}.get(${key}, ${this.expr(prop.value.right)})`);
        } else this.emit(`${this.id(prop.value)} = ${tmp}[${key}]`);
      }
    } else fail(id);
  }

  assign(node) {
    if (node.type === "SequenceExpression") {
      node.expressions.forEach((expr) => this.assign(expr));
      return;
    }
    if (node.type === "CallExpression") {
      const call = this.call(node, true);
      if (call) this.emit(call);
      return;
    }
    const update = node.type === "UpdateExpression";
    if (!update && node.type !== "AssignmentExpression") fail(node, "独立表达式 " + node.type);
    const target = update ? node.argument : node.left;
    if (!["Identifier", "MemberExpression"].includes(target.type)) fail(target, "该赋值目标");
    if (target.type === "MemberExpression" && !target.computed && target.property.name === "length")
      fail(target, "给 length 属性赋值");
    if (
      target.object?.name === "module" &&
      this.unbound.has(target.object) &&
      target.property.name === "exports" &&
      node.operator === "="
    ) {
      this.emit("default_export = " + this.expr(node.right));
      this.warn("已将 module.exports 转换为模块变量 default_export。");
      return;
    }
    if (
      target.object?.name === "exports" &&
      this.unbound.has(target.object) &&
      !target.computed &&
      node.operator === "="
    ) {
      const key = clean(target.property.name);
      if (isFunction(node.right)) this.function(node.right, key);
      else this.emit(key + " = " + this.expr(node.right));
      return;
    }
    if (["??=", "||=", "&&=", ">>>="].includes(node.operator)) fail(node, node.operator);
    const assignment = update
      ? node.operator === "++"
        ? "+= 1"
        : "-= 1"
      : node.operator + " " + this.expr(node.right);
    this.emit(this.expr(target) + " " + assignment);
  }

  counting(node) {
    const { init, test, update } = node;
    if (
      init?.type !== "VariableDeclaration" ||
      init.declarations.length !== 1 ||
      test?.type !== "BinaryExpression" ||
      !["<", "<=", ">", ">="].includes(test.operator) ||
      !["UpdateExpression", "AssignmentExpression"].includes(update?.type)
    )
      return false;
    const { id, init: start } = init.declarations[0];
    const counter = update.argument ?? update.left;
    if (!start || id.type !== "Identifier" || test.left.name !== id.name || counter.name !== id.name)
      return false;
    let step;
    if (update.type === "UpdateExpression") step = update.operator === "++" ? 1 : -1;
    else if (
      ["+=", "-="].includes(update.operator) &&
      update.right.type === "NumericLiteral" &&
      Number.isInteger(update.right.value)
    )
      step = update.right.value * (update.operator === "+=" ? 1 : -1);
    if (!step || test.operator.startsWith("<") !== step > 0) return false;
    const end = test.right;
    const isLength = end.type === "MemberExpression" && !end.computed && end.property.name === "length";
    if (!isLength && !["NumericLiteral", "Identifier"].includes(end.type)) return false;
    if (!["NumericLiteral", "Identifier"].includes(start.type)) return false;
    if ([start, end].some((n) => n.type === "NumericLiteral" && !Number.isInteger(n.value))) return false;
    const bound = (n) => (n.type === "Identifier" ? `int(${this.id(n)})` : this.expr(n));
    let stop = bound(end);
    if (test.operator.endsWith("=")) stop += step > 0 ? " + 1" : " - 1";
    const args = [bound(start), stop];
    if (step !== 1) args.push(String(step));
    this.emit(`for ${this.id(id)} in range(${args.join(", ")}):`);
    this.loopBody(node.body);
    this.warn("计数循环按固定整数边界生成，若循环体会修改边界或计数器，请手动核对。");
    return true;
  }

  loopBody(body, update = null) {
    this.updates.push(update);
    this.block(() => {
      this.statement(body);
      if (update) this.assign(update);
    });
    this.updates.pop();
  }

  importsFrom(node) {
    if (node.importKind === "type" || node.exportKind === "type") {
      this.warn("纯类型导入或导出已省略。");
      return;
    }
    const source = node.source.value;
    if (!source.startsWith("./") || !node.specifiers.length) fail(node, "外部包、上级路径或副作用导入");
    const parts = source
      .slice(2)
      .replace(/\.[jt]s$/, "")
      .split("/");
    if (parts.some((part) => !/^[A-Za-z_]\w*$/.test(part) || keywords.has(part)))
      fail(node, "不符合 Python 命名规则的模块路径");
    const fields = [];
    for (const item of node.specifiers) {
      if (!["ImportSpecifier", "ExportSpecifier"].includes(item.type)) fail(item, "默认或命名空间导入");
      if (item.importKind === "type") {
        this.warn("纯类型导入或导出已省略。");
        continue;
      }
      const before = clean((item.imported ?? item.local).name);
      const after = item.exported ? clean(item.exported.name) : this.id(item.local);
      fields.push(before === after ? before : before + " as " + after);
    }
    if (fields.length) {
      this.imports.add(`from ${parts.join(".")} import ${fields.join(", ")}`);
      this.warn("相对导入依赖需放在对应目录，请从源码根目录运行。");
    }
  }

  statement(node) {
    switch (node.type) {
      case "EmptyStatement":
        return;
      case "BlockStatement":
        return this.statements(node.body);
      case "VariableDeclaration":
        if (!["let", "const", "var"].includes(node.kind)) fail(node, node.kind);
        node.declarations.forEach((item) => this.declaration(item));
        return;
      case "FunctionDeclaration":
        this.function(node, node.id ? this.id(node.id) : "default_export");
        return;
      case "ExpressionStatement":
        return this.assign(node.expression);
      case "ReturnStatement":
        this.emit(node.argument ? "return " + this.expr(node.argument) : "return");
        return;
      case "IfStatement":
        this.emit("if " + this.expr(node.test) + ":");
        this.block(() => this.statement(node.consequent));
        if (node.alternate) {
          this.emit("else:");
          this.block(() => this.statement(node.alternate));
        }
        return;
      case "WhileStatement":
        this.emit("while " + this.expr(node.test) + ":");
        this.loopBody(node.body);
        return;
      case "ForStatement":
        if (this.counting(node)) return;
        if (node.init?.type === "VariableDeclaration") this.statement(node.init);
        else if (node.init) this.assign(node.init);
        this.emit("while " + (node.test ? this.expr(node.test) : "True") + ":");
        this.loopBody(node.body, node.update);
        return;
      case "ForOfStatement": {
        if (node.await) fail(node, "异步迭代");
        const target = node.left.declarations?.[0].id ?? node.left;
        this.emit(`for ${this.id(target)} in ${this.expr(node.right)}:`);
        this.loopBody(node.body);
        return;
      }
      case "BreakStatement":
      case "ContinueStatement":
        if (node.label) fail(node, "带标签的循环控制");
        if (node.type === "ContinueStatement" && this.updates.at(-1)) this.assign(this.updates.at(-1));
        this.emit(node.type === "BreakStatement" ? "break" : "continue");
        return;
      case "ThrowStatement": {
        const err = node.argument;
        if (err.type === "NewExpression" && ["Error", "RangeError", "TypeError"].includes(err.callee.name)) {
          this.emit(
            `raise ${err.callee.name === "TypeError" ? "TypeError" : "ValueError"}(${this.expressionList(err.arguments)})`,
          );
        } else this.emit(`raise ValueError(${this.expr(err)})`);
        return;
      }
      case "TSInterfaceDeclaration":
        if (node.extends?.length || node.typeParameters) fail(node, "泛型或继承接口");
        this.imports.add("from typing import TypedDict, NotRequired");
        this.emit(`class ${this.id(node.id)}(TypedDict):`);
        this.block(() => {
          for (const item of node.body.body) {
            if (
              item.type !== "TSPropertySignature" ||
              item.key.type !== "Identifier" ||
              item.computed ||
              clean(item.key.name) !== item.key.name
            )
              fail(item, "复杂接口属性");
            const type = this.type(item.typeAnnotation) || "object";
            this.emit(item.key.name + ": " + (item.optional ? `NotRequired[${type}]` : type));
          }
        });
        return;
      case "ImportDeclaration":
        return this.importsFrom(node);
      case "ExportNamedDeclaration":
        if (node.source) return this.importsFrom(node);
        if (node.declaration) return this.statement(node.declaration);
        for (const item of node.specifiers) {
          if (item.type !== "ExportSpecifier" || item.exported.type !== "Identifier") fail(item, "动态导出");
          const exported = clean(item.exported.name);
          const local = this.id(item.local);
          if (exported !== local) this.emit(`${exported} = ${local}`);
        }
        return;
      case "ExportDefaultDeclaration":
        if (node.declaration.type === "FunctionDeclaration") {
          this.statement(node.declaration);
          if (!node.declaration.id) return;
          this.emit("default_export = " + this.id(node.declaration.id));
        } else if (isFunction(node.declaration)) this.function(node.declaration, "default_export");
        else this.emit("default_export = " + this.expr(node.declaration));
        return;
      default:
        fail(node);
    }
  }

  statements(nodes) {
    // JavaScript function declarations are callable before their textual definition.
    const hoisted = (item) =>
      item.type === "FunctionDeclaration" ||
      (item.type === "ExportNamedDeclaration" && item.declaration?.type === "FunctionDeclaration");
    for (const node of nodes.filter(hoisted)) this.statement(node);
    for (const node of nodes) if (!hoisted(node)) this.statement(node);
  }
}

export function readScript(source, lang) {
  let ast;
  try {
    ast = parse(source, { sourceType: "unambiguous", plugins: lang === "ts" ? ["typescript"] : ["jsx"] });
  } catch (error) {
    throw new Error(`第 ${error.loc?.line ?? 1} 行脚本解析失败，${error.message}`);
  }
  const reader = new Reader(ast);
  reader.statements(ast.program.body);
  const sections = [[...reader.imports].join("\n"), reader.lines.join("\n")].filter(Boolean);
  if (!sections.length) throw new Error("该脚本没有可转换的声明或语句。");
  return { code: sections.join("\n\n") + "\n", warnings: [...reader.warnings] };
}
