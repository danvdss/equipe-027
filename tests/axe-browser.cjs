const {chromium}=require("playwright-core");
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
async function main(){
 const axePath=process.env.E027_AXE;
 if(!axePath)throw Error("Informe E027_AXE");
 const source=fs.readFileSync(axePath,"utf8");
 const revision=process.env.E027_AUDIT_REV;
 if(!revision)throw Error("Informe E027_AUDIT_REV");
 let violations=0;
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [1440,390]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
   await page.route("**/*",route=>{const u=new URL(route.request().url());return u.hostname==="equipe.test"?route.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||"index.html")}):route.abort()});
   await page.goto("http://equipe.test");
   async function audit(frame,label){
    await frame.evaluate(source);
    const result=await frame.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]},iframes:false});return {version:axe.version,passes:r.passes.length,violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))}});
    violations+=result.violations.length;
    console.log(JSON.stringify({revision,width,label,...result}));
   }
   await audit(page,"login");
   await page.evaluate("logged=true;render()");
   const ids=await page.locator(".main-nav [data-nav]").evaluateAll(es=>es.map(e=>e.dataset.nav));
   assert.equal(ids.length,16);
   for(const id of ids){
    await page.evaluate(id=>navigate(id),id);
    if(id==="child")await page.locator("#growth-dock").waitFor({state:"attached"});
    if(id==="occupational")await page.locator("#ot-embedded-root .projeto-to-host").waitFor();
    if(id==="rx")await page.frameLocator("#rx-frame").locator(".rx-switch").first().waitFor({state:"attached"});
    if(id==="controlados")await page.frameLocator("#controlados-frame").locator(".result-card").first().waitFor();
    if(id==="lab")await page.locator('[name="labMode"]').selectOption("avaliacao");
    await page.locator('.section-toggle[aria-expanded="false"]:visible').evaluateAll(es=>es.forEach(e=>e.click()));
    if(id==="lab")await page.locator(".lab-group").evaluateAll(es=>es.forEach(e=>e.open=true));
    await audit(page,id);
    if(id==="rx"||id==="controlados"){
     const frame=page.frames().find(f=>f.url().includes(id==="rx"?"receituario.html":"controlados.html"));
     assert.ok(frame);
     await audit(frame,id+"-iframe");
    }
   }
   await page.close();
  }
 }finally{await browser.close()}
 if(process.env.E027_AXE_STRICT==="1")assert.equal(violations,0,"Violações automatizadas restantes");
}
main().catch(e=>{console.error(e);process.exitCode=1});
