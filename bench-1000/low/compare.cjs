/* Input vectors span sign boundaries, signed extremes and representative magnitudes.
 * Compare each stateful invocation plus the full exported memory and mutable globals.
 */
"use strict";
const fs = require("node:fs");
const { isDeepStrictEqual } = require("node:util");
const args = [
  [0, 0],
  [1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [2, 7],
  [10, 3],
  [25, 12],
  [100, 8],
  [-127, 13],
  [256, -42],
  [1000, 1337],
  [1234567, 9876543],
  [2147483647, -2147483648],
  [-2147483648, 2147483647],
];
const instantiate = (path) =>
  new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path)), {
    env: { scale: (value, percent) => Math.trunc((value * percent) / 100) },
  }).exports;
const original = instantiate(process.argv[2]);
const recovered = instantiate(process.argv[3]);
function encode(value) {
  if (Array.isArray(value)) return value.map(encode);
  if (typeof value === "bigint") return value.toString() + "n";
  if (typeof value === "number" && Object.is(value, -0)) return "-0";
  return Number.isFinite(value) ? value : String(value);
}
function run(instance, input) {
  let result;
  try {
    result = { returned: encode(instance.run(...input)) };
  } catch (error) {
    if (!(error instanceof WebAssembly.RuntimeError)) throw error;
    result = { trap: error.message };
  }
  for (const [key, value] of Object.entries(instance)) {
    if (value instanceof WebAssembly.Global) result[key] = encode(value.value);
  }
  const memory = instance.memory && Buffer.from(instance.memory.buffer);
  if (memory)
    result.memory = {
      length: memory.length,
      first96: memory.subarray(0, 96).toString("hex"),
    };
  return { result, memory };
}
const cases = args.map((input) => {
  const left = run(original, input);
  const right = run(recovered, input);
  const matched =
    isDeepStrictEqual(left.result, right.result) &&
    isDeepStrictEqual(left.memory, right.memory);
  return { input, original: left.result, recovered: right.result, matched };
});
console.log(
  JSON.stringify({
    vectors: cases.length,
    valid: cases.filter((c) => Object.hasOwn(c.original, "returned")).length,
    distinct: new Set(cases.map((c) => JSON.stringify(c.original.returned)))
      .size,
    passed: cases.filter((c) => c.matched).length,
    matched: cases.every((c) => c.matched),
    sequence:
      "one instance per module, calls in array order; full memory compared, first 96 bytes recorded",
    cases,
  }),
);
