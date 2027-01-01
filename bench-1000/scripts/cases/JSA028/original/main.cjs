const n=Number(process.argv[2]);
function edit(x,y){let row=Array.from({length:y.length+1},(_,i)=>i);for(let i=0;i<x.length;i++){let next=[i+1];for(let j=0;j<y.length;j++){next[j+1]=Math.min(row[j]+(x[i]!==y[j]),row[j+1]+1,next[j]+1)}row=next}return row.at(-1)}const result=edit("id"+n,"id7");
console.log(JSON.stringify(result));
