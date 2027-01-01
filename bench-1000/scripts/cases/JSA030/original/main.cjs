const n=Number(process.argv[2]);
const params=new URLSearchParams();params.append("q","a b");params.append("q",n+"");params.append("tag","茶");const result=[params.toString(),params.getAll("q")];
console.log(JSON.stringify(result));
