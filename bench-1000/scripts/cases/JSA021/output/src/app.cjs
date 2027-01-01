const n = Number(process.argv[2]);
function* leaves(e) {
  for (const s of e) Array.isArray(s) ? yield* leaves(s) : yield s;
}
const result = [...leaves([[n], [1, [2, 3]], 4])];
console.log(JSON.stringify(result));
