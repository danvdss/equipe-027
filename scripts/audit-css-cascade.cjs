/** Audit identical selector + media scope declarations. No coverage-based deletion. */
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const postcss=require(process.env.E027_POSTCSS || "postcss");
const files=["style.css","design.css","dashboard-cards.css","controlados.css","rx-workflow.css","theme.css"];
const apply=process.argv.includes("--apply-exact");
const rootDir=process.argv.find(x=>x.startsWith("--root="))?.slice(7)||process.cwd();
const result={method:"Exact selector, media ancestry, property and importance; no layers/keyframes or fallback removal",files:[]};
for(const file of files){
 const f=path.join(rootDir,file), original=fs.readFileSync(f,"utf8"), root=postcss.parse(original,{from:f});
 const seen=new Map(),duplicates=[],overrides=[],remove=[];
 let rules=0,declarations=0;
 root.walkRules(()=>rules++);
 root.walkDecls(d=>{
  declarations++;
  const r=d.parent;
  if(r.type!=="rule")return;
  const scope=[];
  for(let a=r.parent;a&&a.type!=="root";a=a.parent){
   if(a.type!=="atrule"||a.name!=="media")return;
   scope.unshift(a.params.trim());
  }
  const key=JSON.stringify([scope,r.selector,d.prop,!!d.important]);
  const prior=seen.get(key);
  if(prior){
   const item={selector:r.selector,media:scope,property:d.prop,important:!!d.important,earlier:prior.source.start.line,later:d.source.start.line,value:prior.value,next:d.value};
   if(prior.value===d.value){duplicates.push(item);remove.push(prior);}
   else overrides.push(item);
  }
  seen.set(key,d);
 });
 if(apply){
  for(const d of remove){const parent=d.parent;d.remove();if(parent.nodes.length===0)parent.remove();}
  root.walkAtRules("media",a=>{if(a.nodes?.length===0)a.remove();});
  const after=root.toString();
  assert.ok(after.length<=original.length);
  if(after!==original)fs.writeFileSync(f,after);
 }
 result.files.push({file,bytes:Buffer.byteLength(original),rules,declarations,duplicates,overrides});
}
console.log(JSON.stringify(result,null,2));
