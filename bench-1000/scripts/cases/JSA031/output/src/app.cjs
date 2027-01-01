const n = Number(process.argv[2]),
  result = JSON.stringify(
    {
      a: n,
      b: 2,
      hidden: 7,
    },
    (s, e) => (s === "hidden" ? void 0 : typeof e == "number" ? e * 2 : e),
  );
console.log(JSON.stringify(result));
