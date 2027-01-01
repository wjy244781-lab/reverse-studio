const n = Number(process.argv[2]),
  result = Buffer.concat([Buffer.from("ID"), Buffer.from(String(n))]).toString("hex");
console.log(JSON.stringify(result));
