const n = Number(process.argv[2]),
  v = new DataView(new ArrayBuffer(8));
v.setFloat64(0, n / 3, !0);
const result = [v.getFloat64(0, !0), v.getUint8(7)];
console.log(JSON.stringify(result));
