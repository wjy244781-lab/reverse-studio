const n = Number(process.argv[2]);
let count = 0;
const size = 3 + Math.abs(n);
for (let o = 0; o < size; o++)
  for (let s = 0; s < size; s++)
    (o === 0 || o === size - 1 || s === 0 || s === size - 1) && count++;
const result = count;
console.log(JSON.stringify(result));
