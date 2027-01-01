const n = Number(process.argv[2]),
  [head, ...tail] = [n, 3, 8];
function render([e, r, s = 9]) {
  return e * r + s;
}
const result = render([head, ...tail.slice(0, 1)]);
console.log(JSON.stringify(result));
