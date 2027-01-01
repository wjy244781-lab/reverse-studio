const n = Number(process.argv[2]),
  seen = new Map();
let left = 0,
  best = 0;
for (const [s, e] of [...("abac" + n + "ca")].entries())
  (seen.has(e) && (left = Math.max(left, seen.get(e) + 1)),
    seen.set(e, s),
    (best = Math.max(best, s - left + 1)));
const result = best;
console.log(JSON.stringify(result));
