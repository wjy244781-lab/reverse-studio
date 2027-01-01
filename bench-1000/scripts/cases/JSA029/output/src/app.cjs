const n = Number(process.argv[2]),
  d = new Date(Date.UTC(2024, 1, 28 + n, 20, 30)),
  result = d.toISOString();
console.log(JSON.stringify(result));
