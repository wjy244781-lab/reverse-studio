const n=Number(process.argv[2]);function render(e){return e.kind==="value"?String(e.n):"-"}const result=render(n?{kind:"value",n}:{kind:"empty"});console.log(JSON.stringify(result));
