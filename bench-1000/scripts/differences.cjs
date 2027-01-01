/* Locate the first syntactic difference without executing package code. */
const fs=require("node:fs"),path=require("node:path"),{parse}=require("@babel/parser");
const ignored=new Set(["start","end","loc","extra","comments","leadingComments","trailingComments","innerComments","errors","tokens"]);
const code=p=>fs.readFileSync(path.join(__dirname,p),"utf8");
const ast=text=>parse(text,{sourceType:"unambiguous",plugins:["decorators-legacy","importAttributes","jsx"],allowReturnOutsideFunction:true});
const show=(src,node)=>src.slice(node.start,Math.min(node.end,node.start+140));
function compare(old,newer,a,b,route="",left=a,right=b){
  if(a===b)return null;
  if(a&&b&&typeof a==="object"&&typeof b==="object"){
    if(a.type&&b.type){left=a;right=b;}
    for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
      if(ignored.has(key)) continue;
      const diff=compare(old,newer,a[key],b[key],route+"."+key,left,right);
      if(diff)return diff;
    }
    return null;
  }
  return {route,from:left.type,to:right.type,before:show(old,left),after:show(newer,right)};
}
let changes={};
for(const r of JSON.parse(code("js-results.json")).filter(x=>x.astEqual===false)){
  const a=code(r.input),b=code(path.join(r.output,r.primary));
  changes[r.id]=compare(a,b,ast(a),ast(b));
}
fs.writeFileSync(path.join(__dirname,"ast-diff.json"),JSON.stringify(changes,null,2));
console.log("AST first-difference checks", Object.keys(changes).length,Object.values(changes).filter(Boolean).length);
