const n = Number(process.argv[2]),
  items = [
    {
      v: 2,
      id: 4,
    },
    {
      v: n,
      id: 3,
    },
    {
      v: 2,
      id: 2,
    },
  ],
  result = items.sort((s, i) => s.v - i.v || s.id - i.id);
console.log(JSON.stringify(result));
