const n=Number(process.argv[2]);
const store=new Proxy({base:n},{get:(obj,key)=>key in obj?obj[key]:9});const result=store.base+store.extra;
console.log(JSON.stringify(result));
