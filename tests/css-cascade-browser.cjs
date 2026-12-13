const {chromium}=require("playwright-core");
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const baseline=process.env.E027_CSS_BASE;
if(!baseline)throw Error("Informe E027_CSS_BASE com style.css da revisão anterior.");
const sourceDir=process.env.E027_CSS_ORIGINAL;
const directory=fs.statSync(baseline).isDirectory();
const old=directory?null:fs.readFileSync(baseline);
const keys=["display","visibility","position","width","height","marginTop","marginBottom","paddingTop","paddingLeft","gap","gridTemplateColumns","gridRowStart","fontFamily","fontSize","fontWeight","lineHeight","color","backgroundColor","backgroundImage","borderTopColor","borderTopWidth","borderTopLeftRadius","outlineColor","outlineWidth","outlineOffset","boxShadow","overflowX","overflowY","transform","animationName","transitionDuration"];
async function snapshot(frame){
 await frame.evaluate(()=>document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
 return frame.evaluate(keys=>{
  const entries=[];
  for(const el of document.querySelectorAll("body *")){
   if(el.matches("script,style,link,meta")||!el.getClientRects().length)continue;
   const s=getComputedStyle(el);
   if(s.visibility==="hidden")continue;
   const r=el.getBoundingClientRect();
   entries.push([el.tagName,el.id,el.getAttribute("class")||"",...keys.map(k=>s[k]),...["x","y","width","height"].map(k=>Math.round(r[k]*100)/100)]);
  }
  return entries;
 },keys);
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [320,390,768,1440]){
   const a=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
   const b=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
   async function setup(page,useOld){
    await page.route("**/*",r=>{
     const u=new URL(r.request().url());
     if(u.hostname!=="equipe.test")return r.abort();
     if(directory&&(!useOld||sourceDir)&&/^\/[a-z-]+\.css$/.test(u.pathname))
       return r.fulfill({path:path.join(useOld?sourceDir:baseline,path.basename(u.pathname))});
     if(!directory&&useOld&&u.pathname==="/style.css")return r.fulfill({body:old,contentType:"text/css"});
     return r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||"index.html")});
    });
    await page.goto("http://equipe.test");
   }
   await Promise.all([setup(a,true),setup(b,false)]);
   const results=[];
   async function compare(label,frames=[a,b]){
    const [x,y]=await Promise.all(frames.map(snapshot));
    assert.deepEqual(y,x,width+" "+label+" computed cascade");
    const sha=crypto.createHash("sha256").update(JSON.stringify(x)).digest("hex");
    results.push({label,elements:x.length,sha256:sha});
   }
   await compare("login");
   for(const p of [a,b])await p.evaluate("logged=true;render()");
   const ids=await a.locator(".main-nav [data-nav]").evaluateAll(es=>es.map(e=>e.dataset.nav));
   assert.equal(ids.length,16);
   for(const id of ids){
    for(const p of [a,b]){
     await p.evaluate(id=>navigate(id),id);
     if(id==="child")await p.locator("#growth-dock").waitFor({state:"attached"});
     if(id==="occupational")await p.locator("#ot-embedded-root .projeto-to-host").waitFor();
     if(id==="rx")await p.frameLocator("#rx-frame").locator(".rx-switch").first().waitFor({state:"attached"});
     if(id==="controlados")await p.frameLocator("#controlados-frame").locator(".result-card").first().waitFor();
     if(id==="lab")await p.locator('[name="labMode"]').selectOption("avaliacao");
     await p.locator('.section-toggle[aria-expanded="false"]:visible').evaluateAll(es=>es.forEach(e=>e.click()));
     if(id==="lab")await p.locator(".lab-group").evaluateAll(es=>es.forEach(e=>e.open=true));
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    }
    await compare(id);
    if(id==="general"){
     for(const p of [a,b]){await p.locator(width<900?"#mobile-review":"#expand-editor").click();await p.locator("#output").fill("Registro ficticio.");await p.waitForFunction(()=>document.querySelector("#editor-mode").dataset.state==="manual");}
     await compare("editor");
     for(const p of [a,b])await p.emulateMedia({forcedColors:"active"});
     await compare("editor-forced-colors");
     for(const p of [a,b]){await p.emulateMedia({forcedColors:"none"});await p.keyboard.press("Escape");}
    }
   }
   for(const p of [a,b]){await p.goto("http://equipe.test/receituario.html");await p.emulateMedia({media:"print"});}
   await compare("prescription-print");
   console.log(JSON.stringify({width,comparisons:results}));
   await a.close();await b.close();
  }
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1});
