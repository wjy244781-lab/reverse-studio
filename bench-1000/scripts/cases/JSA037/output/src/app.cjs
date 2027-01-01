const n = Number(process.argv[2]),
  result = Object.entries(
    ["big", "small", "big", String(n)].reduce(
      (e, r) => ((e[r] = (e[r] || 0) + 1), e),
      Object.create(null),
    ),
  );
console.log(JSON.stringify(result));
