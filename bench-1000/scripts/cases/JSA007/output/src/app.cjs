const n = Number(process.argv[2]),
  turn = ([s, r]) => [-r, s],
  result = Array.from(
    {
      length: Math.abs(n) + 1,
    },
    (s, r) => turn([r, n]),
  );
console.log(JSON.stringify(result));
