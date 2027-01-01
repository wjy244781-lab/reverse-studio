const n=Number(process.argv[2]);
const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,n/3,true);const result=[v.getFloat64(0,true),v.getUint8(7)];
console.log(JSON.stringify(result));
