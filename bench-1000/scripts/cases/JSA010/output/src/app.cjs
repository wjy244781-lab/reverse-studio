const n = Number(process.argv[2]),
  amount = BigInt(n) * 9007199254740997n,
  result = (amount + 11n).toString();
console.log(JSON.stringify(result));
