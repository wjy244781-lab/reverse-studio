const n = Number(process.argv[2]),
  intervals = [
    [0, 5],
    [2, 6],
    [-8, 2],
  ],
  result = intervals.map(([s, o]) => s <= n && n < o);
console.log(JSON.stringify(result));
