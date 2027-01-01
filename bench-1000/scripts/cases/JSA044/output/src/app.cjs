const n = Number(process.argv[2]),
  pipe =
    (...s) =>
    (e) =>
      s.reduce((o, c) => c(o), e),
  result = pipe(
    (s) => s + 2,
    Math.abs,
    (s) => s * 5,
  )(n);
console.log(JSON.stringify(result));
