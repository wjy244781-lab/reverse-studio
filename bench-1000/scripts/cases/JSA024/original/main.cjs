const n=Number(process.argv[2]);
const m=/^(?<tag>[a-z]+)_(?<id>-?\d+)\.txt$/u.exec("item_"+n+".txt");const result=m?.groups;
console.log(JSON.stringify(result));
