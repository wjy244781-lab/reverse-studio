const n=Number(process.argv[2]);
const prices=[n,4,1,6,2];const result=prices.slice(2).map((v,i)=>(prices[i]+2*prices[i+1]+3*v)/6);
console.log(JSON.stringify(result));
