const n=Number(process.argv[2]),bind=(r,s)=>(...e)=>r(s,...e),result=bind((r,s,e)=>e+String(r*s),n)(6,"count:");console.log(JSON.stringify(result));
