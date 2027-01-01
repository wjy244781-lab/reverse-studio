const n = Number(process.argv[2]);
let x = n,
  y = n,
  z = n;
((x ||= 11), (y &&= 5), (z ??= 4));
const result = [x, y, z];
console.log(JSON.stringify(result));
