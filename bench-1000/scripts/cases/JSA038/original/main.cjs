const n=Number(process.argv[2]);
const from={list:[{v:n}]};const clone=structuredClone(from);clone.list[0].v++;const result=[from,clone];
console.log(JSON.stringify(result));
