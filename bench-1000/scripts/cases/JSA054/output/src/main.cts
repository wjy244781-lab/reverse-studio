const n=Number(process.argv[2]);
function apply(x:number,cb?:(x:number)=>number):number{return cb?.(x)??x}const result=apply(n,n<0?Math.abs:undefined);
console.log(JSON.stringify(result));
