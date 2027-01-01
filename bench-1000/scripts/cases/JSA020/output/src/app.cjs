const n = Number(process.argv[2]),
  range = {
    *[Symbol.iterator]() {
      (yield n, yield n + 2, yield -n);
    },
  },
  result = [...range].reverse();
console.log(JSON.stringify(result));
