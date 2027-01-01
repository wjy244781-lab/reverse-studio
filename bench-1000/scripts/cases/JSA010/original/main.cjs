const n=Number(process.argv[2]);
const amount=BigInt(n)*9007199254740997n;const result=(amount+11n).toString();
console.log(JSON.stringify(result));
