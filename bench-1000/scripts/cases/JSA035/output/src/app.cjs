const n = Number(process.argv[2]),
  dist = [0, 1 / 0, 1 / 0, 1 / 0];
for (let t = 0; t < 3; t++)
  for (const [o, i, s] of [
    [0, 1, 2],
    [0, 2, 4],
    [1, 2, n],
    [2, 3, 1],
  ])
    dist[i] = Math.min(dist[i], dist[o] + s);
const result = dist;
console.log(JSON.stringify(result));
