const n=Number(process.argv[2]);
const memo=new Map();function calc(x){if(x<=1)return 1;if(!memo.has(x))memo.set(x,calc(x-1)+calc(x-2));return memo.get(x)}const result=[calc(Math.abs(n)+2),memo.size];
console.log(JSON.stringify(result));
