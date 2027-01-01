const n = Number(process.argv[2]),
  arr = new Int8Array([127 + n, -128 - n, 257 * n]),
  result = Array.from(arr);
console.log(JSON.stringify(result));
