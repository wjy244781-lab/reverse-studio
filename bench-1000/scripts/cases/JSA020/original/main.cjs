const n=Number(process.argv[2]);
const range={*[Symbol.iterator](){yield n;yield n+2;yield -n}};const result=[...range].reverse();
console.log(JSON.stringify(result));
