const n = Number(process.argv[2]),
  prices = [n, 4, 1, 6, 2],
  result = prices.slice(2).map((c, s) => (prices[s] + 2 * prices[s + 1] + 3 * c) / 6);
console.log(JSON.stringify(result));
