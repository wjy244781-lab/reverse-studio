const n = Number(process.argv[2]),
  m = /^(?<tag>[a-z]+)_(?<id>-?\d+)\.txt$/u.exec("item_" + n + ".txt"),
  result = m?.groups;
console.log(JSON.stringify(result));
