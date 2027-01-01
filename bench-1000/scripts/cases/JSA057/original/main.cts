const n=Number(process.argv[2]);
const fields:Record<string,number|null>={low:-1,normal:n,none:null};const result=Object.entries(fields).map(([k,v])=>[k,v??8]);
console.log(JSON.stringify(result));
