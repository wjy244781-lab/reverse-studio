const n = Number(process.argv[2]),
  data = "ab".repeat(2 + Math.abs(n)),
  result = Array.from(data.matchAll(/(?=aba)/g), (a) => a.index);
console.log(JSON.stringify(result));
