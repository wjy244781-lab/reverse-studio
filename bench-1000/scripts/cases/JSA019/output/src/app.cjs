const n = Number(process.argv[2]);
function* odds(s) {
  for (let o = 1; o <= s; o += 2) yield o;
}
const result = [...odds(Math.abs(n) + 1)];
console.log(JSON.stringify(result));
