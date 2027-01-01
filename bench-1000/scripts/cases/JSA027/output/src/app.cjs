const n = Number(process.argv[2]),
  cmp = new Intl.Collator("en", {
    numeric: !0,
  }),
  result = ["item10", "item2", "item" + n].sort(cmp.compare);
console.log(JSON.stringify(result));
