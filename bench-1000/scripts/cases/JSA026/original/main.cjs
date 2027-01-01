const n=Number(process.argv[2]);
const data="ab".repeat(2+Math.abs(n));const result=Array.from(data.matchAll(/(?=aba)/g),m=>m.index);
console.log(JSON.stringify(result));
