const n=Number(process.argv[2]);
function* odds(stop){for(let i=1;i<=stop;i+=2)yield i}const result=[...odds(Math.abs(n)+1)];
console.log(JSON.stringify(result));
