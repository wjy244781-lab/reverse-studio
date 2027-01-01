const n=Number(process.argv[2]);
const rule="(".repeat(Math.abs(n))+")".repeat(4);let depth=0;for(const c of rule){depth+=c==="("?1:-1;if(depth<0)break}const result=depth===0;
console.log(JSON.stringify(result));
