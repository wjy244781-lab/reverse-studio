/* Resolve source-level relative imports after TypeScript or Source Map recovery. */
const { registerHooks } = require("node:module");
if (!registerHooks) throw new Error("Please install Node.js 24 or later.");
const aliases = { ".js": [".ts"], ".mjs": [".mts"], ".cjs": [".cts"] };
const extensions = [".ts", ".js", ".mts", ".mjs", ".cts", ".cjs"];
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (!/^\.\.?\//.test(specifier) || context.parentURL?.includes("/node_modules/"))
        throw error;
      const suffix = require("node:path").extname(specifier);
      const options = suffix
        ? (aliases[suffix] || []).map(ext => specifier.slice(0, -suffix.length) + ext)
        : extensions.flatMap(ext => [specifier + ext, specifier + "/index" + ext]);
      for (const candidate of options) {
        try {
          return next(candidate, context);
        } catch { /* Try the next supported local extension. */ }
      }
      throw error;
    }
  },
});
