/** Merge the unambiguous static subset of a C# project before normal conversion. */
import { readFileSync } from "node:fs";
import { parse, registerDynamicLanguage } from "@ast-grep/napi";
import csharp from "@ast-grep/lang-csharp";

registerDynamicLanguage({ csharp });

const children = (node) => node.namedChildren().filter((child) => child.kind() !== "comment");
const mods = (node) =>
  children(node)
    .filter((child) => child.kind() === "modifier")
    .map((child) => child.text());
const external =
  /^(?:System\.)?(?:Console\.Write(?:Line)?|Math\.(?:Max|Min|Abs|Pow|Sqrt|Sin|Cos|Tan|Exp|Log|Floor|Ceiling))$/;

function fail(file, node, message) {
  throw new Error(file + " 第 " + (node.range().start.line + 1) + " 行，" + message);
}

function ident(file, node) {
  const name = node.text();
  if (!/^[\p{ID_Start}_][\p{ID_Continue}]*$/u.test(name)) fail(file, node, "需要普通标识符");
  return name;
}

function requireStatic(file, node) {
  const modifiers = mods(node);
  if (
    !modifiers.includes("static") ||
    modifiers.some((m) => !["public", "private", "internal", "static"].includes(m))
  )
    fail(file, node, "合并模式仅支持普通静态类与静态成员");
}

function parseFile({ name, code }) {
  const root = parse("csharp", code.replace(/^\uFEFF/, "")).root();
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    if (node.kind() === "ERROR" || (!node.isNamed() && !node.text())) fail(name, node, "C# 语法不完整");
    for (const child of node.children()) stack.push(child);
  }
  const items = children(root);
  const top = items.filter((node) => node.kind() !== "using_directive");
  if (
    top.length &&
    top.every((n) => n.kind() === "global_attribute" && /^\[\s*assembly\s*:/.test(n.text()))
  )
    return null;
  for (const node of items) {
    if (node.kind() === "using_directive" && !/^using\s+[\w.]+\s*;$/.test(node.text()))
      fail(name, node, "不支持 using 别名、全局或静态引入");
  }
  let namespace = "";
  let classes = top;
  if (top[0]?.kind() === "file_scoped_namespace_declaration") {
    namespace = top[0].field("name").text();
    classes = top.slice(1);
  } else if (top.length === 1 && top[0].kind() === "namespace_declaration") {
    namespace = top[0].field("name").text();
    classes = children(top[0].field("body"));
  }
  if (!classes.length) fail(name, root, "找不到静态类定义");
  return { name, namespace, classes };
}

function collect(file, node, types, generated) {
  if (
    node.kind() !== "class_declaration" ||
    children(node).some((n) => !["modifier", "identifier", "declaration_list"].includes(n.kind()))
  )
    fail(file, node, "仅支持不含继承、泛型、特性或嵌套类型的静态类");
  requireStatic(file, node);
  const owner = ident(file, node.field("name"));
  if (types.has(owner) || ["System", "Console", "Math"].includes(owner))
    fail(file, node, "类型名称冲突 " + owner);
  const members = new Map();
  types.set(owner, members);
  for (const member of children(node.field("body"))) {
    const property = member.kind() === "property_declaration";
    if (!property && member.kind() !== "method_declaration")
      fail(file, member, "仅支持静态方法和表达式只读属性");
    requireStatic(file, member);
    const name = ident(file, member.field("name"));
    const output = name === "Main" ? "Main" : owner + "_" + name;
    if (members.has(name) || generated.has(output))
      fail(file, member, "方法重载或合并名称冲突 " + output);
    const body = member.field(property ? "value" : "body");
    const returns = member.field(property ? "type" : "returns");
    const params = member.field("parameters");
    if (
      !body ||
      !returns ||
      (!property && !params) ||
      children(member).some((n) =>
        [
          "attribute_list",
          "type_parameter_list",
          "accessor_list",
          "explicit_interface_specifier",
        ].includes(n.kind()),
      )
    )
      fail(file, member, "需要完整静态方法或表达式只读属性");
    if (property && body.kind() !== "arrow_expression_clause") fail(file, member, "属性需要 => 表达式");
    const parameters = params ? children(params) : [];
    if (
      name === "Main" &&
      (property ||
        !["void", "int"].includes(returns.text()) ||
        parameters.length > 1 ||
        (parameters.length && parameters[0].field("type")?.text() !== "string[]"))
    )
      fail(file, member, "无效的 Main 入口签名");
    const item = {
      file,
      owner,
      name,
      output,
      body,
      property,
      parameters,
      params,
      returns,
      private: !mods(member).some((m) => m === "public" || m === "internal"),
    };
    generated.add(output);
    members.set(name, item);
  }
  if (!members.size) fail(file, node, "静态类中没有可转换的成员");
}

function rewrite(item, types, generated) {
  const { file, owner, body, output, params, parameters, returns } = item;
  const local = new Set();
  const edits = [];
  const declarations = [
    ...parameters,
    ...body.findAll({ rule: { any: [{ kind: "variable_declarator" }, { kind: "foreach_statement" }] } }),
  ];
  for (const decl of declarations) {
    const id = decl.field("name") || decl.field("left");
    if (!id || (decl.kind() === "parameter" && decl.text().includes("=")))
      fail(file, decl, "不支持该参数或局部声明");
    const name = ident(file, id);
    if (
      types.has(name) ||
      generated.has(name) ||
      types.get(owner).has(name) ||
      local.has(name) ||
      ["Console", "System", "Math"].includes(name)
    )
      fail(file, id, "局部名称遮蔽或重复 " + name);
    local.add(name);
  }

  function refer(node, type, name, invocation) {
    const entry = types.get(type)?.get(name);
    if (!entry) fail(file, node, "未解析的静态成员 " + type + "." + name);
    if (entry.private && type !== owner) fail(file, node, "跨类型调用了私有成员 " + type + "." + name);
    if (entry.property === Boolean(invocation))
      fail(file, node, "成员用法与声明不匹配 " + type + "." + name);
    if (invocation && children(invocation.field("arguments")).length !== entry.parameters.length)
      fail(file, node, "参数个数与声明不符 " + type + "." + name);
    if (
      entry.property &&
      ["assignment_expression", "prefix_unary_expression", "postfix_unary_expression"].includes(
        node.parent()?.kind(),
      )
    ) {
      const parent = node.parent();
      if (parent.field("left")?.id() === node.id() || /(\+\+|--)/.test(parent.text()))
        fail(file, node, "无法修改只读属性");
    }
    edits.push(node.replace(entry.output + (entry.property ? "()" : "")));
  }

  function visit(node) {
    const kind = node.kind();
    if (kind === "invocation_expression") {
      const fn = node.field("function");
      const name = fn.text().replace(/\s+/g, "");
      if (fn.kind() === "identifier") refer(fn, owner, name, node);
      else if (!external.test(name)) {
        const obj = fn.field("expression");
        const method = fn.field("name");
        if (!obj || obj.kind() !== "identifier" || !method) fail(file, fn, "不支持的跨文件调用 " + name);
        refer(fn, ident(file, obj), ident(file, method), node);
      }
      visit(node.field("arguments"));
      return;
    }
    if (kind === "member_access_expression") {
      const obj = node.field("expression");
      const name = node.field("name");
      if (!obj || obj.kind() !== "identifier" || !name) fail(file, node, "无法确定成员所属类型");
      const id = ident(file, obj);
      if (local.has(id) && name.text() === "Length") return;
      refer(node, id, ident(file, name), null);
      return;
    }
    if (kind === "identifier") {
      const name = ident(file, node);
      if (!local.has(name)) refer(node, owner, name, null);
      return;
    }
    if (
      [
        "local_function_statement",
        "lambda_expression",
        "object_creation_expression",
        "this_expression",
        "base_expression",
      ].includes(kind)
    )
      fail(file, node, "合并模式不支持实例、局部函数或闭包");
    for (const child of children(node)) visit(child);
  }
  visit(body);
  const content = body.commitEdits(edits);
  const ending = body.kind() === "arrow_expression_clause" ? ";" : "";
  return (
    "    public static " +
    returns.text() +
    " " +
    output +
    (params?.text() || "()") +
    " " +
    content +
    ending
  );
}

function merge(files) {
  const used = [],
    ignored = [],
    types = new Map(),
    generated = new Set(),
    seen = new Set();
  let namespace;
  for (const file of files) {
    if (seen.has(file.name)) throw new Error("源文件名称重复 " + file.name);
    seen.add(file.name);
    const parsed = parseFile(file);
    if (!parsed) {
      ignored.push(file.name);
      continue;
    }
    if (namespace !== undefined && parsed.namespace !== namespace)
      throw new Error(file.name + " 所属命名空间不同，请分开转换。");
    namespace = parsed.namespace;
    for (const node of parsed.classes) collect(file.name, node, types, generated);
    used.push(file.name);
  }
  if (!used.length) throw new Error("未找到可合并的 C# 静态类");
  const methods = [];
  for (const members of types.values()) {
    for (const member of members.values()) methods.push(rewrite(member, types, generated));
  }
  const code =
    "using System;\n\npublic static class MergedProgram\n{\n" + methods.join("\n\n") + "\n}\n";
  return { code, used, ignored };
}

try {
  const { files } = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify(merge(files)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
