const n=Number(process.argv[2]);
function pick<T,K extends keyof T>(obj:T,key:K):T[K]{return obj[key]}const result=pick({id:n,name:"A"},n>0?"name":"id");
console.log(JSON.stringify(result));
