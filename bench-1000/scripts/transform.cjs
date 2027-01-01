/* Minify local package modules or our own fixtures without loading them. */
const fs = require("node:fs"), path = require("node:path");
const {transformSync} = require("esbuild");
const {parse} = require("@babel/parser");
const hash = x => require("node:crypto").createHash("sha256").update(x).digest("hex");
function normalise(name) {
  const ast = parse(fs.readFileSync(name,"utf8"), {sourceType:"unambiguous", plugins:["decorators-legacy","importAttributes","jsx"],allowReturnOutsideFunction:true});
  const omit = new Set(["start","end","loc","extra","comments","leadingComments","trailingComments","innerComments","errors","tokens"]);
  return hash(JSON.stringify(ast, (k,v) => omit.has(k) ? undefined : v));
}
const input=JSON.parse(fs.readFileSync(0,"utf8"));
const seen = new Set();
const results = [];
for (const row of input) {
  try {
    if (row.after) {
      results.push({id:row.id, equal: normalise(row.before)===normalise(row.after)});
      continue;
    }
    const text=fs.readFileSync(row.source,"utf8");
    const r=transformSync(text,{loader:row.loader||"js", minify:true, charset:"utf8",
      sourcefile:row.name || path.basename(row.source),legalComments:"none", target:"es2022",
      sourcemap:row.map?"external":false, sourcesContent:!!row.map});
    const digest=hash(r.code);
    if (seen.has(digest)||r.code.length<(row.min||1)) continue;
    seen.add(digest);
    const dest=row.dest || path.join(row.root,"LIB"+String(results.length+1).padStart(3,"0"),"input","app.min.js");
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,r.code);
    if (row.map) fs.writeFileSync(dest+".map",r.map);
    results.push({source:row.source,dest,map:!!row.map,digest});
    if (row.limit && results.length>=row.limit) break;
  } catch (e) {
    if (row.after) results.push({id:row.id, equal:null,error:String(e).slice(0,250)});
    else if (row.dest) throw e;
  }
}
process.stdout.write(JSON.stringify(results));
