const n=Number(process.argv[2]);
const pipe=(...funcs)=>x=>funcs.reduce((v,f)=>f(v),x);const result=pipe(x=>x+2,Math.abs,x=>x*5)(n);
console.log(JSON.stringify(result));
