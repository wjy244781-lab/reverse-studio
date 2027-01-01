const n=Number(process.argv[2]);
let qty=8;const result=[n,-4,7,3].map(order=>{qty-=order;return {qty,backorder:qty<0}});
console.log(JSON.stringify(result));
