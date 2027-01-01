const n=Number(process.argv[2]);
const events=[];try{if(n<0)throw new RangeError("low");events.push(n)}catch(err){events.push(err.name)}finally{events.push("closed")}const result=events;
console.log(JSON.stringify(result));
