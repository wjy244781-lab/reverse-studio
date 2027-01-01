const n=Number(process.argv[2]);
const result="A:11\nB:7\nC:0".replace(/:(\d+)$/gm,(_,s)=>":"+String(Number(s)+n));
console.log(JSON.stringify(result));
