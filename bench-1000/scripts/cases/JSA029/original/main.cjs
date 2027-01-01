const n=Number(process.argv[2]);
const d=new Date(Date.UTC(2024,1,28+n,20,30));const result=d.toISOString();
console.log(JSON.stringify(result));
