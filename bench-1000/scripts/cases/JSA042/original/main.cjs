const n=Number(process.argv[2]);
let count=0;const size=3+Math.abs(n);for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(r===0||r===size-1||c===0||c===size-1)count++;const result=count;
console.log(JSON.stringify(result));
