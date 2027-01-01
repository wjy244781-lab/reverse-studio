const n=Number(process.argv[2]),input=JSON.parse(JSON.stringify({count:n})),result=typeof input=="object"&&input&&"count"in input?input.count+9:0;console.log(JSON.stringify(result));
