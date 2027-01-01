const n=Number(process.argv[2]);
const [head,...tail]=[n,3,8];function render([a,b,c=9]){return a*b+c}const result=render([head,...tail.slice(0,1)]);
console.log(JSON.stringify(result));
