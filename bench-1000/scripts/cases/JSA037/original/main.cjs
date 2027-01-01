const n=Number(process.argv[2]);
const result=Object.entries(["big","small","big",String(n)].reduce((acc,k)=>{acc[k]=(acc[k]||0)+1;return acc},Object.create(null)));
console.log(JSON.stringify(result));
