const n=Number(process.argv[2]);
interface Point{x:number;y:number}const dot=(a:Point,b:Point):number=>a.x*b.x+a.y*b.y;const result=dot({x:n,y:4},{x:3,y:-1});
console.log(JSON.stringify(result));
