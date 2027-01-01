const n=Number(process.argv[2]);
const items=[{v:2,id:4},{v:n,id:3},{v:2,id:2}];const result=items.sort((a,b)=>a.v-b.v||a.id-b.id);
console.log(JSON.stringify(result));
