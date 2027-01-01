const n=Number(process.argv[2]);
function make(x){return step=>x+=step}const first=make(n),second=make(-n);const result=[first(1),second(2),first(3)];
console.log(JSON.stringify(result));
