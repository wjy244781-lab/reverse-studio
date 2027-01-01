const n=Number(process.argv[2]);
const bins=new Map();for(const v of [0,n,3,-2,n]){const key=Math.sign(v);bins.set(key,(bins.get(key)??0)+1)}const result=Array.from(bins);
console.log(JSON.stringify(result));
