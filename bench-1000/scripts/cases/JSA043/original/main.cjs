const n=Number(process.argv[2]);
function quote(parts,...args){return parts.reduce((out,p,i)=>out+p+(i<args.length?"["+args[i]+"]":""),"")}const result=quote`qty:${n}, price:${n*5}`;
console.log(JSON.stringify(result));
