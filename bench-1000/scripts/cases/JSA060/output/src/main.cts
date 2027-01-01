const n=Number(process.argv[2]);
const bind=<T extends unknown[],R>(fn:(a:number,...xs:T)=>R,a:number)=>(...xs:T)=>fn(a,...xs);const result=bind((x:number,y:number,z:string)=>z+String(x*y),n)(6,"count:");
console.log(JSON.stringify(result));
