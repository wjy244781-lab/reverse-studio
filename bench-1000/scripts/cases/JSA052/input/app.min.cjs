const n=Number(process.argv[2]);function pick(e,o){return e[o]}const result=pick({id:n,name:"A"},n>0?"name":"id");console.log(JSON.stringify(result));
