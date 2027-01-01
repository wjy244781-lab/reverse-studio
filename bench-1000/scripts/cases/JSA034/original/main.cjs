const n=Number(process.argv[2]);
const g=[[1,2],[0],[3],[1]];const visited=new Set();function visit(x){if(visited.has(x))return;visited.add(x);for(const next of g[x])visit(next)}visit(Math.abs(n)%4);const result=[...visited];
console.log(JSON.stringify(result));
