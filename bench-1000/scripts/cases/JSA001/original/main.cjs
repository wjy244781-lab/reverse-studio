const n=Number(process.argv[2]);
const offers=[12.5,19.4,6.1,22.7];const result=Math.min(...offers.filter(x=>x>n));
console.log(JSON.stringify(result));
