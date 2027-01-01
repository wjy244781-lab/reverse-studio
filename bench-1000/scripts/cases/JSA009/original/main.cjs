const n=Number(process.argv[2]);
const index=11+n;const result={year:2024+Math.floor(index/12),quarter:Math.floor(index%12/3)+1};
console.log(JSON.stringify(result));
