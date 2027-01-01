const n=Number(process.argv[2]);
type Item={name:string}&{count:number};const item:Item={name:"tape",count:n};const result=Object.values(item);
console.log(JSON.stringify(result));
