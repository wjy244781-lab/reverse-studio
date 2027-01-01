const n=Number(process.argv[2]);
const seen=new Map();let left=0,best=0;for(const [i,c] of [...("abac"+n+"ca")].entries()){if(seen.has(c))left=Math.max(left,seen.get(c)+1);seen.set(c,i);best=Math.max(best,i-left+1)}const result=best;
console.log(JSON.stringify(result));
