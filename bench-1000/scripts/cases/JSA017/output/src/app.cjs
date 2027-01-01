const n = Number(process.argv[2]);
function make(s) {
  return (o) => (s += o);
}
const first = make(n),
  second = make(-n),
  result = [first(1), second(2), first(3)];
console.log(JSON.stringify(result));
