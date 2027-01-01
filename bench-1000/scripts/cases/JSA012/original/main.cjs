const n=Number(process.argv[2]);
const arr=new Int8Array([127+n,-128-n,257*n]);const result=Array.from(arr);
console.log(JSON.stringify(result));
