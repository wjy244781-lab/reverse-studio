const n = Number(process.argv[2]);
function edit(i, o) {
  let l = Array.from(
    {
      length: o.length + 1,
    },
    (e, r) => r,
  );
  for (let e = 0; e < i.length; e++) {
    let r = [e + 1];
    for (let t = 0; t < o.length; t++)
      r[t + 1] = Math.min(l[t] + (i[e] !== o[t]), l[t + 1] + 1, r[t] + 1);
    l = r;
  }
  return l.at(-1);
}
const result = edit("id" + n, "id7");
console.log(JSON.stringify(result));
