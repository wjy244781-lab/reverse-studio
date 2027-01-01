const n=Number(process.argv[2]);
function twice(x:string):string;function twice(x:number):number;function twice(x:string|number){return typeof x==="number"?2*x:x+x}const result=[twice(n),twice("ok")];
console.log(JSON.stringify(result));
