const n=Number(process.argv[2]);
const intervals=[[0,5],[2,6],[-8,2]];const result=intervals.map(([lo,hi])=>lo<=n&&n<hi);
console.log(JSON.stringify(result));
