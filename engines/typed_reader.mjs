/** Parse statement-oriented Java, C#, C and C++ into the shared Python AST dialect. */
import { parse, registerDynamicLanguage } from "@ast-grep/napi";
import cpp from "@ast-grep/lang-cpp";
import java from "@ast-grep/lang-java";
import csharp from "@ast-grep/lang-csharp";

registerDynamicLanguage({ cpp, java, csharp });

const ignored = new Set([
  "line_comment",
  "block_comment",
  "comment",
  "empty_statement",
  "preproc_include",
  "package_declaration",
  "import_declaration",
  "using_directive",
  "using_declaration",
  "file_scoped_namespace_declaration",
  "access_specifier",
]);
const blocks = new Set(["compound_statement", "block", "constructor_body"]);
const methods = new Set(["method_declaration", "local_function_statement", "function_definition"]);
const calls = new Set(["method_invocation", "invocation_expression", "call_expression"]);
const updates = new Set(["update_expression", "postfix_unary_expression", "prefix_unary_expression"]);
const reserved = new Set(
  "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(
    " ",
  ),
);
const children = (node) => node.namedChildren().filter((n) => !ignored.has(n.kind()));
const operator = (node) =>
  node.field("operator")?.text() ||
  node
    .children()
    .find((n) => !n.isNamed())
    ?.text();
const value = (code, type) => ({ code, type });
const convertString = (x) => (x.type === "str" ? x.code : "str(" + x.code + ")");
const indent = (lines) => (lines.length ? lines : ["pass"]).map((line) => "    " + line);

function fail(node, reason) {
  const preview = node.text().replace(/\s+/g, " ").slice(0, 64) || "缺少 " + node.kind();
  throw new Error("第 " + (node.range().start.line + 1) + " 行，" + reason + "（" + preview + "）");
}

function only(node) {
  const parts = children(node);
  if (parts.length !== 1) fail(node, "需要单个子表达式");
  return parts[0];
}

function identifier(node) {
  const name = node.text();
  if (!/^[\p{ID_Start}_][\p{ID_Continue}]*$/u.test(name)) fail(node, "标识符需要手动调整");
  return reserved.has(name) ? name + "_" : name;
}

function typeOf(node, spelling = node.text()) {
  const raw = spelling.replace(/\s+/g, " ").trim();
  const sequence = raw.match(/^(.+)\[\]$/) || raw.match(/^(?:std::)?vector<(.+)>$/);
  if (sequence) return "list[" + typeOf(node, sequence[1]) + "]";
  if (
    /^(?:(?:un)?signed )?(?:long long|long|short|unsigned|signed|byte|sbyte|uint|ulong|ushort|size_t|Integer|int|u?int(?:8|16|32|64)_t)(?: int)?$/.test(
      raw,
    )
  )
    return "int";
  if (/^(?:double|float|Double|Float|long double)$/.test(raw)) return "float";
  if (["boolean", "Boolean", "bool", "_Bool"].includes(raw)) return "bool";
  if (["string", "String", "std::string", "char"].includes(raw)) return "str";
  if (raw === "void") return "None";
  if (raw === "auto" || raw === "var") return "";
  fail(node, "内置转换暂不支持此类型");
}

function binding(name, type) {
  if (name.kind() === "array_declarator") {
    const variable = name.field("declarator");
    return { name: identifier(variable), type: "list[" + type + "]", size: name.field("size") };
  }
  if (name.kind() === "pointer_declarator" && type === "str")
    return { name: identifier(only(name)), type };
  return { name: identifier(name), type };
}

function parameters(node, entry = false) {
  if (node.text().replace(/\s/g, "") === "(void)") return [];
  return children(node).map((param) => {
    const name = param.field("name") || param.field("declarator");
    const type = param.field("type");
    if (!type || !name || param.text().includes("=") || /\b(ref|out|params)\b/.test(param.text()))
      fail(param, "需要有名称的普通参数");
    if (
      entry &&
      type.text() === "char" &&
      name.kind() === "pointer_declarator" &&
      name.field("declarator")?.kind() === "pointer_declarator"
    ) {
      return { name: identifier(name.field("declarator").field("declarator")), type: "list[str]" };
    }
    const mapped = typeOf(type);
    if (
      name.kind() === "reference_declarator" &&
      (mapped.startsWith("list[") || children(param).some((n) => n.text() === "const"))
    )
      return binding(only(name), mapped);
    return binding(name, mapped);
  });
}

function declarations(node, className) {
  const declared = node.field("type");
  if (!declared) fail(node, "缺少变量类型");
  const type = className && declared.text() === className ? className : typeOf(declared);
  const vars =
    node.kind() === "declaration"
      ? node.fieldChildren("declarator")
      : children(node).filter((v) => v.kind() === "variable_declarator");
  if (!vars.length) fail(node, "无法识别变量声明");
  return vars.map((v) => {
    const item = v.kind() === "init_declarator" ? v.field("declarator") : v.field("name") || v;
    const initial =
      v.field("value") || (v.kind() === "variable_declarator" ? children(v)[1] : undefined);
    return { ...binding(item, type), initial };
  });
}

function target(node) {
  const obj = node.field("object");
  const method = node.field("function") || node.field("name");
  return ((obj ? obj.text() + "." : "") + method.text().replace(/^std::/, "")).replace(/\s+/g, "");
}

function argumentsOf(node) {
  return children(node.field("arguments")).map((arg) => (arg.kind() === "argument" ? only(arg) : arg));
}

function output(args, newline = true) {
  const parts = [...args];
  if (args.length > 1) parts.push('sep=""');
  if (!newline) parts.push('end=""');
  return "print(" + parts.join(", ") + ")";
}

function number(node, lang) {
  const raw = node.text().replace(/[_']/g, "");
  if (/^0[xXbB]/.test(raw)) return value(raw.replace(/[uUlL]+$/, ""), "int");
  const decimal = /[.eEfFdD]/.test(raw);
  const code = raw.replace(/[uUlLfFdD]+$/, "");
  if (lang === "cs" && /^0\d+$/.test(code)) return value(code.replace(/^0+(?=\d)/, ""), "int");
  if (/^0[0-7]+$/.test(code) && !decimal) return value("0o" + code.slice(1), "int");
  return value(decimal && /^\d+$/.test(code) ? code + ".0" : code, decimal ? "float" : "int");
}

class Reader {
  functions = new Map();
  warnings = new Set();
  top = [];
  classes = new Set();
  variables = new Map();
  math = false;
  instance = false;
  fields = new Map();
  prototypes = [];

  collectClass(node) {
    if (
      children(node).some((c) =>
        ["superclass", "super_interfaces", "base_list", "base_class_clause"].includes(c.kind()),
      )
    )
      fail(node, "暂不支持继承或接口实现");
    if (!node.field("body")) fail(node, "缺少类或命名空间主体");
    const members = children(node.field("body"));
    const stateful =
      node.kind() === "class_declaration" &&
      members.some((m) => ["field_declaration", "constructor_declaration"].includes(m.kind()));
    if (!stateful) {
      if (node.field("name")) this.classes.add(node.field("name").text());
      for (const child of members) this.collect(child);
      return;
    }
    if (this.owner) fail(node, "请按类拆分含实例状态的源码");
    this.owner = identifier(node.field("name"));
    for (const child of members) {
      if (child.kind() === "field_declaration") {
        if (/\b(?:static|const)\b/.test(child.text())) fail(child, "静态字段需要手动适配");
        const field = children(child).find((c) => c.kind() === "variable_declaration") || child;
        for (const item of declarations(field)) this.fields.set(item.name, item);
      } else if (child.kind() === "constructor_declaration") {
        if (this.constructorNode || !child.field("body")) fail(child, "仅支持单个完整构造函数");
        this.constructorNode = child;
      } else {
        const isStatic = children(child).some(
          (c) => c.kind().startsWith("modifier") && /\bstatic\b/.test(c.text()),
        );
        this.collect(child, !isStatic);
      }
    }
  }

  constructorLines() {
    const node = this.constructorNode;
    this.instance = true;
    const args = node ? parameters(node.field("parameters")) : [];
    this.variables = new Map();
    const body = [];
    for (const [name, field] of this.fields) {
      const initial = field.initial
        ? this.expression(field.initial).code
        : this.defaultValue(field.type);
      body.push("self." + name + " = " + initial);
    }
    this.variables = new Map(args.map((p) => [p.name, p.type]));
    if (node) body.push(...this.statement(node.field("body")));
    this.instance = false;
    const signature = ["self", ...args.map((p) => p.name + ": " + p.type)].join(", ");
    return ["def __init__(" + signature + ") -> None:", ...indent(body), ""];
  }

  // Resolve declarations before translating bodies so recursion and forward calls work.
  collect(node, instance = false) {
    const kind = node.kind();
    if (ignored.has(kind)) return;
    if (
      [
        "namespace_declaration",
        "namespace_definition",
        "class_declaration",
        "class_specifier",
        "struct_specifier",
      ].includes(kind)
    ) {
      this.collectClass(node);
    } else if (methods.has(kind)) {
      const decl = node.field("declarator") || node;
      const nameNode = decl.field("name") || decl.field("declarator");
      const returnNode = node.field("returns") || node.field("type");
      const body = node.field("body");
      if (!nameNode || !returnNode || !body || !decl.field("parameters"))
        fail(node, "需要完整的函数定义");
      const name = identifier(nameNode);
      if (this.functions.has(name)) fail(node, "同名重载函数需手动区分");
      const namedEntry = !instance && (name === "main" || name === "Main");
      const args = parameters(decl.field("parameters"), namedEntry);
      const entry =
        namedEntry &&
        [0, 1, 2].includes(args.length) &&
        (!args.length ||
          (args.at(-1).type === "list[str]" && (args.length === 1 || args[0].type === "int")));
      if (entry && args.length) {
        const references = body
          .findAll({ rule: { kind: "identifier" } })
          .some((n) => args.some((a) => a.name === n.text()));
        if (references) fail(node, "入口读取命令行参数，需手动适配");
      }
      this.functions.set(name, {
        name: entry ? "main" : name,
        args: entry ? [] : args,
        entry,
        type: typeOf(returnNode),
        body,
        instance,
      });
    } else if (kind === "global_statement") {
      this.collect(only(node));
    } else if (kind === "declaration" && node.field("declarator")?.kind() === "function_declarator") {
      this.prototypes.push(node);
    } else {
      this.top.push(node);
    }
  }

  convert(root) {
    for (const node of children(root)) this.collect(node);
    for (const proto of this.prototypes) {
      const name = proto.field("declarator").field("declarator");
      if (!this.functions.has(name?.text())) fail(proto, "只有原型，没有对应函数定义");
    }
    const lines = [];
    if (/\b(?:signed|unsigned|short|long|u?int(?:8|16|32|64)_t)\b/.test(root.text()))
      this.warnings.add("固定位宽、符号扩展和整数溢出规则需要复核。");
    const entry = [...this.functions.values()].filter((fn) => fn.entry);
    if (entry.length > 1) fail(root, "只能转换单个程序入口");
    const top = this.top.flatMap((n) => this.statement(n));
    const classLines = this.owner ? this.constructorLines() : [];
    for (const fn of this.functions.values()) {
      this.instance = fn.instance;
      this.variables = new Map(fn.args.map((p) => [p.name, p.type]));
      const args = fn.args.map((p) => p.name + ": " + p.type);
      if (this.instance) args.unshift("self");
      const signature = args.join(", ");
      const body =
        fn.body.kind() === "arrow_expression_clause"
          ? [
              fn.type === "None"
                ? this.action(only(fn.body))
                : "return " + this.expression(only(fn.body)).code,
            ]
          : this.statement(fn.body);
      const targetLines = this.instance ? classLines : lines;
      targetLines.push(
        "def " + fn.name + "(" + signature + ")" + (fn.type ? " -> " + fn.type : "") + ":",
        ...indent(body),
        "",
      );
    }
    if (this.owner) lines.unshift("class " + this.owner + ":", ...indent(classLines));
    if (this.classes.size) this.warnings.add("类与命名空间中的方法已展开为模块函数。");
    if (this.math) lines.unshift("import math", "");
    lines.push(...top);
    if (entry.length) lines.push("main()");
    if (!lines.length) fail(root, "没有找到可转换的语句或函数");
    return { code: lines.join("\n").trimEnd() + "\n", warnings: [...this.warnings] };
  }

  binary(node) {
    const left = this.expression(node.field("left"));
    const right = this.expression(node.field("right"));
    const op = operator(node);
    if (op === "+" && (left.type === "str" || right.type === "str"))
      return value("(" + convertString(left) + " + " + convertString(right) + ")", "str");
    const code = left.code + " " + ({ "&&": "and", "||": "or" }[op] || op) + " " + right.code;
    if (["&&", "||", "<", ">", "<=", ">=", "==", "!="].includes(op))
      return value("(" + code + ")", "bool");
    if (!["+", "-", "*", "/", "%", "&", "|", "^", "<<", ">>"].includes(op))
      fail(node, "暂不支持该运算符");
    const type = left.type === "float" || right.type === "float" ? "float" : "int";
    if (op === "/" && type === "int") {
      this.warnings.add("整数除法按向零截断处理，超大整数请检查精度。");
      return value("int(" + code + ")", type);
    }
    if (op === "%") this.warnings.add("负数取余规则因目标语言而异，请核对负数输入。");
    return value("(" + code + ")", type);
  }

  expression(node) {
    const kind = node.kind();
    const text = node.text();
    if (["parenthesized_expression", "condition_clause", "argument"].includes(kind))
      return this.expression(only(node));
    if (kind === "identifier") {
      const name = identifier(node);
      if (!this.variables.has(name) && this.instance && this.fields.has(name))
        return value("self." + name, this.fields.get(name).type);
      if (!this.variables.has(name)) fail(node, "未找到变量定义或引用了外部状态");
      return value(name, this.variables.get(name));
    }
    if (/(?:integer|floating_point|real|number)_literal$/.test(kind)) return number(node, this.lang);
    if (["boolean_literal", "true", "false"].includes(kind))
      return value(text === "true" ? "True" : "False", "bool");
    if (["null_literal", "null", "nullptr"].includes(kind)) return value("None", "None");
    if (kind === "interpolated_string_expression") {
      if (!text.startsWith('$"') || text.includes("{{") || text.includes("}}"))
        fail(node, "暂不支持此插值字符串格式");
      const parts = [];
      for (const child of children(node)) {
        if (child.kind() === "interpolation_start") continue;
        if (child.kind() === "interpolation") {
          const content = children(child).filter((c) => c.kind() !== "interpolation_brace");
          if (content.length !== 1) fail(child, "插值格式修饰符需要手动转换");
          parts.push(convertString(this.expression(content[0])));
        } else if (["string_content", "escape_sequence"].includes(child.kind())) {
          parts.push('"' + child.text() + '"');
        } else fail(child, "不支持的插值字符串片段");
      }
      return value(parts.length ? "(" + parts.join(" + ") + ")" : '""', "str");
    }
    if (["string_literal", "character_literal", "char_literal"].includes(kind)) {
      if (!/^['"]/.test(text) || /[\r\n]/.test(text)) fail(node, "暂不支持该字符串字面量");
      return value(text, "str");
    }
    if (kind === "binary_expression") return this.binary(node);
    if (["conditional_expression", "ternary_expression"].includes(kind)) {
      const yes = this.expression(node.field("consequence"));
      const no = this.expression(node.field("alternative"));
      return value(
        "(" +
          yes.code +
          " if " +
          this.expression(node.field("condition")).code +
          " else " +
          no.code +
          ")",
        yes.type,
      );
    }
    if (["unary_expression", "prefix_unary_expression"].includes(kind)) {
      const arg = this.expression(only(node));
      const op = operator(node);
      if (!["!", "-", "+", "~"].includes(op)) fail(node, "不支持带副作用或指针的一元表达式");
      return value("(" + (op === "!" ? "not " : op) + arg.code + ")", op === "!" ? "bool" : arg.type);
    }
    if (kind === "cast_expression") {
      const type = typeOf(node.field("type"));
      if (!["int", "float", "bool", "str"].includes(type)) fail(node, "暂不支持该类型转换");
      return value(type + "(" + this.expression(node.field("value")).code + ")", type);
    }
    if (calls.has(kind)) return this.call(node);
    if (
      kind === "object_creation_expression" &&
      this.owner &&
      node.field("type")?.text() === this.owner
    ) {
      const args = argumentsOf(node).map((n) => this.expression(n).code);
      return value(this.owner + "(" + args.join(", ") + ")", this.owner);
    }
    if (
      this.instance &&
      ["field_access", "member_access_expression"].includes(kind) &&
      /^this\./.test(text)
    ) {
      const field = text.slice(5);
      if (this.fields.has(field)) return value("self." + field, this.fields.get(field).type);
    }
    if (["field_access", "member_access_expression"].includes(kind) && /\.(length|Length)$/.test(text)) {
      return value("len(" + this.expression(children(node)[0]).code + ")", "int");
    }
    if (["array_access", "subscript_expression", "element_access_expression"].includes(kind)) {
      const [obj, index] = children(node);
      const sequence = this.expression(obj);
      const subscript = kind === "array_access" ? index : only(index);
      return value(
        sequence.code + "[" + this.expression(subscript).code + "]",
        sequence.type === "str" ? "str" : sequence.type.slice(5, -1),
      );
    }
    if (["array_creation_expression", "implicit_array_creation_expression"].includes(kind)) {
      const init = children(node).find((n) =>
        ["array_initializer", "initializer_expression"].includes(n.kind()),
      );
      if (init) return this.expression(init);
      const declared = node.field("type");
      const type = typeOf(declared.field("type") || declared);
      const dimension =
        node.field("dimensions") ||
        children(node.field("type")).find((n) => n.kind() === "array_rank_specifier");
      if (!dimension) fail(node, "缺少数组长度");
      return value(
        "[" + this.defaultValue(type) + "] * " + this.expression(only(dimension)).code,
        "list[" + type + "]",
      );
    }
    if (["array_initializer", "initializer_list", "initializer_expression"].includes(kind)) {
      const items = children(node).map((item) => this.expression(item));
      return value(
        "[" + items.map((x) => x.code).join(", ") + "]",
        "list[" + (items[0]?.type || "int") + "]",
      );
    }
    fail(node, "暂不支持表达式 " + kind);
  }

  call(node) {
    const name = target(node);
    const args = argumentsOf(node).map((arg) => this.expression(arg));
    const params = "(" + args.map((a) => a.code).join(", ") + ")";
    const [obj, member] = name.split(/\.|::/);
    const instance = this.owner && (obj === "this" || this.variables.get(obj) === this.owner);
    const qualified = this.classes.has(obj) || obj === this.owner || instance;
    const local = this.functions.get(qualified ? member : name);
    if (local) {
      if (local.instance) {
        if (!instance && !this.instance) fail(node, "缺少实例方法的调用对象");
        const receiver = instance && obj !== "this" ? obj : "self";
        return value(receiver + "." + local.name + params, local.type);
      }
      return value(local.name + params, local.type);
    }
    if (!args.length && member && this.variables.has(obj)) {
      if (["length", "size"].includes(member)) return value("len(" + obj + ")", "int");
      if (member === "ToString") return value("str(" + obj + ")", "str");
    }
    const builtin = name
      .replace(/^(?:System\.)?Math\./, "")
      .toLowerCase()
      .replace(/^ceiling$/, "ceil");
    if (["abs", "min", "max", "pow"].includes(builtin)) return value(builtin + params, args[0]?.type);
    if (["sqrt", "sin", "cos", "tan", "exp", "log", "floor", "ceil"].includes(builtin)) {
      this.math = true;
      return value("math." + builtin + params, "float");
    }
    if (["int.Parse", "Integer.parseInt"].includes(name)) return value("int" + params, "int");
    if (["String.valueOf", "to_string"].includes(name)) return value("str" + params, "str");
    if (name === "strlen") return value("len" + params, "int");
    fail(node, "未知函数或外部 API");
  }

  formatted(node) {
    const [pattern, ...values] = argumentsOf(node);
    if (pattern?.kind() !== "string_literal") fail(node, "格式化输出需要常量格式字符串");
    let format;
    try {
      format = JSON.parse(pattern.text());
    } catch {
      fail(node, "无法解析格式化输出字面量");
    }
    const newline = format.endsWith("\n");
    if (newline) format = format.slice(0, -1);
    const args = [];
    const tokens = format.split(/(%(?:hh?|ll?|z)?[diusc%])/);
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (i % 2 === 0) {
        if (token.includes("%")) fail(node, "需要手动转换宽度或精度格式符");
        if (token) args.push(JSON.stringify(token));
      } else if (token === "%%") args.push('"%"');
      else {
        if (!values.length) fail(node, "格式化参数不足");
        const item = this.expression(values.shift());
        args.push(token === "%c" && item.type === "int" ? "chr(" + item.code + ")" : item.code);
      }
    }
    if (values.length) fail(node, "格式化参数过多");
    return output(args, newline);
  }

  stream(node) {
    const parts = [];
    let current = node;
    while (current.kind() === "binary_expression" && operator(current) === "<<") {
      parts.unshift(current.field("right"));
      current = current.field("left");
    }
    if (!/^(?:std::)?cout$/.test(current.text())) fail(node, "无法识别输出流");
    const newline = /^(?:(?:std::)?endl|["']\\n["'])$/.test(parts.at(-1).text());
    if (newline) parts.pop();
    return output(
      parts.map((x) => this.expression(x).code),
      newline,
    );
  }

  action(node) {
    const kind = node.kind();
    if (kind === "binary_expression" && operator(node) === "<<") return this.stream(node);
    if (calls.has(kind)) {
      const name = target(node);
      if (["printf", "System.out.printf"].includes(name)) return this.formatted(node);
      if (this.lang === "cpp" && name === "swap") {
        const items = argumentsOf(node);
        if (
          items.length !== 2 ||
          items.some(
            (n) =>
              !["identifier", "subscript_expression"].includes(n.kind()) ||
              n.find({ rule: { kind: "call_expression" } }),
          )
        )
          fail(node, "需要两个可交换的简单变量或数组下标");
        const [first, second] = items.map((n) => this.expression(n).code);
        return first + ", " + second + " = " + second + ", " + first;
      }
      if (/^(?:System\.out\.print(?:ln)?|(?:System\.)?Console\.Write(?:Line)?|puts)$/.test(name)) {
        const args = argumentsOf(node).map((arg) => this.expression(arg).code);
        if (args.length > 1) fail(node, "格式化模板需要手动转换");
        return output(args, /(?:ln|Line|puts)$/.test(name));
      }
      return this.call(node).code;
    }
    if (kind === "assignment_expression") {
      const left = this.expression(node.field("left"));
      const right = this.expression(node.field("right"));
      const op = operator(node);
      if (!/^(?:[+\-*/%&|^]|<<|>>)?=$/.test(op)) fail(node, "未知赋值运算符");
      if (op === "/=" && left.type === "int")
        return left.code + " = int(" + left.code + " / " + right.code + ")";
      if (op === "+=" && left.type === "str") return left.code + " += " + convertString(right);
      return left.code + " " + op + " " + right.code;
    }
    if (updates.has(kind) && ["++", "--"].includes(operator(node)))
      return this.expression(only(node)).code + (operator(node) === "++" ? " += 1" : " -= 1");
    fail(node, "暂不支持此语句表达式");
  }

  defaultValue(type) {
    return { int: "0", float: "0.0", bool: "False", str: "None" }[type] || "None";
  }

  declare(node) {
    return declarations(node, this.owner).map(({ name, type, initial, size }) => {
      const assigned = initial && this.expression(initial);
      type = type || assigned?.type;
      if (!type) fail(node, "无法推断变量类型");
      this.variables.set(name, type);
      let code = assigned?.code;
      if (size) {
        const length = this.expression(size).code;
        const fill = this.defaultValue(type.slice(5, -1));
        if (!initial) {
          this.warnings.add("未初始化的本地数组已使用默认值填充。");
          code = "[" + fill + "] * " + length;
        } else {
          const count = children(initial).length;
          if (!/^\d+$/.test(length) || Number(length) < count) fail(node, "需要固定且足够的数组长度");
          if (Number(length) > count) {
            if (count === 1 && code === "[" + fill + "]") code += " * " + length;
            else if (Number(length) <= 256)
              code =
                "[" +
                [
                  ...children(initial).map((x) => this.expression(x).code),
                  ...Array(Number(length) - count).fill(fill),
                ].join(", ") +
                "]";
            else fail(node, "数组初始化需补齐过多元素");
          }
        }
      }
      if (type === "float" && assigned?.type === "int") code = "float(" + code + ")";
      if (type === "int" && assigned?.type === "float") code = "int(" + code + ")";
      return name + ": " + type + (code ? " = " + code : "");
    });
  }

  traditionalLoop(node) {
    const init = node.field("init") || node.field("initializer");
    const condition = node.field("condition");
    const update = node.field("update");
    const body = node.field("body");
    if (!init || !condition || !update || children(node).length !== 4)
      fail(node, "需要完整的单变量循环");
    // A predeclared loop counter must retain its post-loop value.
    if (init.kind() === "assignment_expression") {
      if (body.find({ rule: { kind: "continue_statement" } }) || body.kind() === "continue_statement")
        fail(body, "带 continue 的循环请在 for 内声明计数器");
      return [
        this.action(init),
        "while " + this.expression(condition).code + ":",
        ...indent([...this.statement(body), this.action(update)]),
      ];
    }
    const vars = declarations(init);
    if (vars.length !== 1 || !vars[0].initial || condition.kind() !== "binary_expression")
      fail(node, "需要固定步长的计数循环");
    const { name, initial } = vars[0];
    if (vars[0].type && vars[0].type !== "int") fail(node, "计数器需要整数类型");
    const begin = this.expression(initial).code;
    this.variables.set(name, "int");
    const op = operator(condition);
    const step = this.action(update);
    const match = step.match(/^(\S+) ([+-])= ([1-9]\d*)$/);
    if (
      !match ||
      match[1] !== name ||
      identifier(condition.field("left")) !== name ||
      !(match[2] === "+" ? /^<=?$/ : /^>=?$/).test(op)
    )
      fail(node, "需要方向一致且步长固定的计数循环");
    const limitNode = condition.field("right");
    const changed = new Set([name]);
    if (limitNode.kind() === "identifier") changed.add(identifier(limitNode));
    const updated =
      this.lang === "cs"
        ? ["prefix_unary_expression", "postfix_unary_expression"]
        : ["update_expression"];
    const writes = body.findAll({
      rule: { any: ["assignment_expression", ...updated].map((kind) => ({ kind })) },
    });
    const mutates = writes.some((write) => {
      if (write.kind() === "assignment_expression") return changed.has(write.field("left")?.text());
      return ["++", "--"].includes(operator(write)) && changed.has(only(write).text());
    });
    if (mutates) fail(node, "循环体改变了计数器或边界，请改用 while");
    const limit = this.expression(limitNode).code;
    const end = op.endsWith("=") ? limit + " " + match[2] + " 1" : limit;
    const delta = (match[2] === "-" ? "-" : "") + match[3];
    const args = [begin, end];
    if (delta !== "1") args.push(delta);
    return ["for " + name + " in range(" + args.join(", ") + "):", ...indent(this.statement(body))];
  }

  statement(node) {
    const kind = node.kind();
    if (ignored.has(kind)) return [];
    if (blocks.has(kind)) return children(node).flatMap((n) => this.statement(n));
    if (["local_declaration_statement", "else_clause"].includes(kind)) return this.statement(only(node));
    if (["declaration", "local_variable_declaration", "variable_declaration"].includes(kind))
      return this.declare(node);
    if (kind === "expression_statement") return children(node).length ? [this.action(only(node))] : [];
    if (kind === "return_statement")
      return [children(node).length ? "return " + this.expression(only(node)).code : "return"];
    if (["break_statement", "continue_statement"].includes(kind)) {
      if (children(node).length) fail(node, "不支持带标签的跳转");
      return [kind === "break_statement" ? "break" : "continue"];
    }
    if (kind === "if_statement") {
      const condition = this.expression(node.field("condition")).code;
      const result = ["if " + condition + ":", ...indent(this.statement(node.field("consequence")))];
      const other = node.field("alternative");
      if (other) result.push("else:", ...indent(this.statement(other)));
      return result;
    }
    if (kind === "while_statement")
      return [
        "while " + this.expression(node.field("condition")).code + ":",
        ...indent(this.statement(node.field("body"))),
      ];
    if (kind === "for_statement") return this.traditionalLoop(node);
    if (["foreach_statement", "enhanced_for_statement", "for_range_loop"].includes(kind)) {
      const item = node.field("name") || node.field("left") || node.field("declarator");
      const name = identifier(item.kind() === "reference_declarator" ? only(item) : item);
      const seq = this.expression(node.field("value") || node.field("right"));
      this.variables.set(name, typeOf(node.field("type")) || seq.type.slice(5, -1));
      return ["for " + name + " in " + seq.code + ":", ...indent(this.statement(node.field("body")))];
    }
    fail(node, "内置转换暂不支持 " + kind);
  }
}

export function readTyped(source, lang) {
  const language = { java: "java", cs: "csharp", c: "cpp", cpp: "cpp" }[lang];
  if (!language) throw new Error("请选择 Java、C#、C 或 C++ 源码");
  const root = parse(language, source).root();
  // Tree-sitter can recover from a syntax error by inserting e.g. a missing
  // semicolon. Refuse such trees before a partial expression is emitted.
  const stack = [root];
  while (stack.length) {
    const current = stack.pop();
    if (current.kind() === "ERROR" || (!current.isNamed() && !current.text()))
      fail(current, "无法解析输入语法");
    for (const child of current.children()) stack.push(child);
  }
  const reader = new Reader();
  reader.lang = lang;
  try {
    return reader.convert(root);
  } catch (error) {
    if (error instanceof TypeError) throw new Error("暂不支持此源码结构，请尝试转换单个完整函数。");
    throw error;
  }
}
