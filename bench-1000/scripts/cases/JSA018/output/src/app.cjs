const n = Number(process.argv[2]),
  memo = new Map();
function calc(s) {
  return s <= 1 ? 1 : (memo.has(s) || memo.set(s, calc(s - 1) + calc(s - 2)), memo.get(s));
}
const result = [calc(Math.abs(n) + 2), memo.size];
console.log(JSON.stringify(result));
