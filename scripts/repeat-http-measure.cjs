/** Alternate runs of the same local HTTP benchmark in two checkouts, sequentially. */
const {spawnSync}=require("node:child_process");
const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
const baseline=process.env.E027_BASE_DIR;
const baseRev=process.env.E027_BASE_REV;
const currentRev=process.env.E027_MEASURE_REV;
if(!baseline||!baseRev||!currentRev)throw Error("Set E027_BASE_DIR, E027_BASE_REV and E027_MEASURE_REV.");
const current=path.resolve(process.env.E027_INCREMENT_DIR||process.cwd());
const runner=path.join(__dirname,"..","tests","http-routes-browser.cjs");
const output=process.env.E027_REPEAT_OUT;
if(!output||fs.existsSync(output))throw Error("Set E027_REPEAT_OUT to a new output file.");
const variants={base:{dir:path.resolve(baseline),revision:baseRev},increment:{dir:current,revision:currentRev}};
for(let pair=1;pair<=3;pair++){
 for(const variant of pair%2?["base","increment"]:["increment","base"]){
  const cfg=variants[variant];
  const child=spawnSync(process.execPath,[runner],{cwd:cfg.dir,env:{...process.env,E027_MEASURE_REV:cfg.revision},encoding:"utf8",timeout:120000,maxBuffer:16*1024*1024});
  if(child.status!==0){console.error(child.stderr);throw Error("Measurement failed: "+variant+" pair "+pair);}
  const rows=child.stdout.trim().split(/\r?\n/).map(JSON.parse);
  assert.deepEqual(rows.map(x=>x.width),[1440,390]);
  for(const x of rows){
   assert.equal(x.routes.length,16);
   assert.equal(x.revision,cfg.revision);
   fs.appendFileSync(output,JSON.stringify({...x,pair,variant})+"\n");
  }
  console.log("pair",pair,variant,"16 routes at both widths");
 }
}
