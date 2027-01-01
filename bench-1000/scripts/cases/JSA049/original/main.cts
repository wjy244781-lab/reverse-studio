const n=Number(process.argv[2]);
const bounds=[-2,6] as const;function clamp(x:number,[a,b]:readonly [number,number]){return Math.min(b,Math.max(a,x))}const result=clamp(n,bounds);
console.log(JSON.stringify(result));
