const n = Number(process.argv[2]),
  result = Array.from("订单🌱" + n)
    .reverse()
    .join("");
console.log(JSON.stringify(result));
