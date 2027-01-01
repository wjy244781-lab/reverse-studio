const n=Number(process.argv[2]);
function chunk<T>(values:T[],size:number):T[][]{const out:T[][]=[];for(let i=0;i<values.length;i+=size)out.push(values.slice(i,i+size));return out}const result=chunk([1,2,n,4,5],Math.abs(n)%3+1);
console.log(JSON.stringify(result));
