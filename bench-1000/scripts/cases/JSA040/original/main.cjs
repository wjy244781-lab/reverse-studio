const n=Number(process.argv[2]);
let pos=null;outer:for(let x=0;x<5;x++){for(let y=0;y<5;y++){if(x+y===n){pos=[x,y];break outer}}}const result=pos;
console.log(JSON.stringify(result));
