const n=Number(process.argv[2]);function total(r){return r?r.v+total(r.left)+total(r.right):0}const result=total({v:n,left:{v:5}});console.log(JSON.stringify(result));
