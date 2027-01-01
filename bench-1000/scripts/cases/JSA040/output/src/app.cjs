const n = Number(process.argv[2]);
let pos = null;
o: for (let o = 0; o < 5; o++)
  for (let e = 0; e < 5; e++)
    if (o + e === n) {
      pos = [o, e];
      break o;
    }
const result = pos;
console.log(JSON.stringify(result));
