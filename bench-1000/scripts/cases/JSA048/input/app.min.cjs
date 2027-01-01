const n=Number(process.argv[2]),dot=(o,t)=>o.x*t.x+o.y*t.y,result=dot({x:n,y:4},{x:3,y:-1});console.log(JSON.stringify(result));
