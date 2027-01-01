const n=Number(process.argv[2]);
const cmp=new Intl.Collator("en",{numeric:true});const result=["item10","item2","item"+n].sort(cmp.compare);
console.log(JSON.stringify(result));
