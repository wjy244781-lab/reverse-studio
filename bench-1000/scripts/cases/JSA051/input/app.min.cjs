const n=Number(process.argv[2]);function isNumber(e){return typeof e=="number"}const data=[1,n,"3",!1],result=data.filter(isNumber).reduce((e,r)=>e+r);console.log(JSON.stringify(result));
