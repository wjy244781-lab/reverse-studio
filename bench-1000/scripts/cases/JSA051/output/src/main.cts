const n=Number(process.argv[2]);
function isNumber(x:unknown):x is number{return typeof x==="number"}const data:unknown[]=[1,n,"3",false];const result=data.filter(isNumber).reduce((x,y)=>x+y);
console.log(JSON.stringify(result));
