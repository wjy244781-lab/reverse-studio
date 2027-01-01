const n=Number(process.argv[2]);
const sparse=[];sparse.length=5;sparse[Math.abs(n)%5]=n;const result=[Object.keys(sparse),sparse.map(v=>v*2)];
console.log(JSON.stringify(result));
