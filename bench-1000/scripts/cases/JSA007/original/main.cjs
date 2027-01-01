const n=Number(process.argv[2]);
const turn=([x,y])=>[-y,x];const result=Array.from({length:Math.abs(n)+1},(_,i)=>turn([i,n]));
console.log(JSON.stringify(result));
