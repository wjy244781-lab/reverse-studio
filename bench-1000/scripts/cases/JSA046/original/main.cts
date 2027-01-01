const n=Number(process.argv[2]);
type Op={kind:"value",n:number}|{kind:"empty"};function render(x:Op):string{return x.kind==="value"?String(x.n):"-"}const result=render(n?{kind:"value",n}:{kind:"empty"});
console.log(JSON.stringify(result));
