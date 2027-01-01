const n=Number(process.argv[2]),bounds=[-2,6];function clamp(o,[r,s]){return Math.min(s,Math.max(r,o))}const result=clamp(n,bounds);console.log(JSON.stringify(result));
