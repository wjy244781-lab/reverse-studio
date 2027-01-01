const n=Number(process.argv[2]);
const result=Buffer.concat([Buffer.from("ID"),Buffer.from(String(n))]).toString("hex");
console.log(JSON.stringify(result));
