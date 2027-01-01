const n = Number(process.argv[2]),
  store = new Proxy(
    {
      base: n,
    },
    {
      get: (s, e) => (e in s ? s[e] : 9),
    },
  ),
  result = store.base + store.extra;
console.log(JSON.stringify(result));
