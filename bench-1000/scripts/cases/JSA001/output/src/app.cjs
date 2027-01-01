const n = Number(process.argv[2]),
  offers = [12.5, 19.4, 6.1, 22.7],
  result = Math.min(...offers.filter((s) => s > n));
console.log(JSON.stringify(result));
