const n=Number(process.argv[2]);
type Settings={width:number;height:number};const defaults:Settings={width:3,height:4};const update:Partial<Settings>={width:n};const result={...defaults,...update};
console.log(JSON.stringify(result));
