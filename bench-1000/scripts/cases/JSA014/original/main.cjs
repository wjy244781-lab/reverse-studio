const n=Number(process.argv[2]);
const item={base:n};Object.defineProperty(item,"total",{get(){return this.base*6}});const result=[Object.keys(item),item.total];
console.log(JSON.stringify(result));
