const n=Number(process.argv[2]);
const result=JSON.stringify({a:n,b:2,hidden:7},(k,v)=>k==="hidden"?undefined:typeof v==="number"?v*2:v);
console.log(JSON.stringify(result));
