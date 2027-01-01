const n=Number(process.argv[2]),fields={low:-1,normal:n,none:null},result=Object.entries(fields).map(([e,o])=>[e,o??8]);console.log(JSON.stringify(result));
