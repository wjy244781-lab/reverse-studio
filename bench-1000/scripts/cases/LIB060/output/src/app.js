let resp = await fetch(
  "https://www.unicode.org/Public/17.0.0/ucd/auxiliary/GraphemeBreakProperty.txt",
);
if (!resp.ok) throw new Error("Failed to fetch unicode data");
let body = await resp.text(),
  lines = body.split(`
`),
  excluded = new Set([
    4139, 4140, 4152, 4194, 4195, 4196, 4199, 4200, 4201, 4202, 4203, 4204, 4205, 4227, 4231,
    4232, 4233, 4234, 4235, 4236, 4239, 4250, 4251, 4252, 6753, 6755, 6756, 43643, 43645,
    71456, 71457,
  ]),
  max = 196608,
  set = new Uint16Array(max >> 4);
function get(e) {
  return (set[e >> 4] & (1 << (e & 15))) > 0;
}
let m;
for (let e of lines)
  if ((m = /^([\da-f]+)(?:\.\.([\da-f]+))?\s+;\s+(Extend|SpacingMark)\s/i.exec(e))) {
    let x = m[3] == "SpacingMark",
      t = parseInt(m[1], 16),
      r = m[2] ? parseInt(m[2], 16) : t;
    for (let l = t; l <= r; l++) (!x || !excluded.has(l)) && (set[l >> 4] |= 1 << (l & 15));
  }
let result = "";
for (let e = 0; ;) {
  let x = e;
  for (; e < max && !get(e);) e++;
  if (e == max) break;
  x && (result += ",");
  let t = e++;
  for (; e < max && get(e);) e++;
  let r = e;
  (t > x + 1 && (result += (t - x).toString(36)),
    (result += ","),
    r > t + 1 && (result += (r - t).toString(36)));
}
console.log(result);
