const n=Number(process.argv[2]);
const input:unknown=JSON.parse(JSON.stringify({count:n}));const result=typeof input==="object"&&input&&"count" in input?(input.count as number)+9:0;
console.log(JSON.stringify(result));
