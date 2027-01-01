const n = Number(process.argv[2]),
  from = {
    list: [
      {
        v: n,
      },
    ],
  },
  clone = structuredClone(from);
clone.list[0].v++;
const result = [from, clone];
console.log(JSON.stringify(result));
