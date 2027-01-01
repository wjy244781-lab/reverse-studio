const n = Number(process.argv[2]),
  result = `A:11
B:7
C:0`.replace(/:(\d+)$/gm, (e, r) => ":" + String(Number(r) + n));
console.log(JSON.stringify(result));
