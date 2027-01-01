const n=Number(process.argv[2]);
type Branch={v:number,left?:Branch,right?:Branch};function total(b?:Branch):number{return b?b.v+total(b.left)+total(b.right):0}const result=total({v:n,left:{v:5}});
console.log(JSON.stringify(result));
