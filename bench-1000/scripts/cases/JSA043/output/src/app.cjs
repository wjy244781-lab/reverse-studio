const n = Number(process.argv[2]);
function quote(o, ...e) {
  return o.reduce((r, c, t) => r + c + (t < e.length ? "[" + e[t] + "]" : ""), "");
}
const result = quote`qty:${n}, price:${n * 5}`;
console.log(JSON.stringify(result));
