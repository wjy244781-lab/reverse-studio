const n = Number(process.argv[2]),
  bins = new Map();
for (const o of [0, n, 3, -2, n]) {
  const s = Math.sign(o);
  bins.set(s, (bins.get(s) ?? 0) + 1);
}
const result = Array.from(bins);
console.log(JSON.stringify(result));
