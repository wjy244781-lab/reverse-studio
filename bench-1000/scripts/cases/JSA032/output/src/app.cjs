const n = Number(process.argv[2]),
  rule = "(".repeat(Math.abs(n)) + ")".repeat(4);
let depth = 0;
for (const e of rule) if (((depth += e === "(" ? 1 : -1), depth < 0)) break;
const result = depth === 0;
console.log(JSON.stringify(result));
