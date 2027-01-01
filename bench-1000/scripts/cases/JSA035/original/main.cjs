const n=Number(process.argv[2]);
const dist=[0,Infinity,Infinity,Infinity];for(let i=0;i<3;i++){for(const [u,v,c] of [[0,1,2],[0,2,4],[1,2,n],[2,3,1]])dist[v]=Math.min(dist[v],dist[u]+c)}const result=dist;
console.log(JSON.stringify(result));
