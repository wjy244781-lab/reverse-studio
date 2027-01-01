const n = Number(process.argv[2]),
  g = [[1, 2], [0], [3], [1]],
  visited = new Set();
function visit(s) {
  if (!visited.has(s)) {
    visited.add(s);
    for (const t of g[s]) visit(t);
  }
}
visit(Math.abs(n) % 4);
const result = [...visited];
console.log(JSON.stringify(result));
