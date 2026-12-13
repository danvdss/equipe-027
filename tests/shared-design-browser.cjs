/** Sample shared screen tokens and motion, without fetching fonts or using real sessions. */
const {chromium}=require("playwright-core");
const path=require("node:path"),assert=require("node:assert/strict");
const NIGHT={page:"#10171e",card:"#1a252f",surface:"#24333f",field:"#111e27",text:"#eef4f6",muted:"#bfced4",brand:"#a4e5d9",line:"#536571",control:"#849aa4",focus:"#a9d8ff",error:"#ffb8c5",warning:"#f5d99d",action:"#234d49"};
const EXPECT={page:"#f4f9f9",card:"#fff",surface:"#f2f7f8",field:"white",text:"#162f39",muted:"#506771",brand:"#006963",line:"#d4e3e6",control:"#70868d",focus:"#0758c1",error:"#a52043",warning:"#804500",action:"#d7f5ef"};
async function palette(frame,expected=EXPECT){
 const tokens=await frame.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,getComputedStyle(document.documentElement).getPropertyValue("--ui-"+k).trim()])),Object.keys(EXPECT));
 assert.deepEqual(tokens,expected);
 const font=await frame.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--ui-font").trim());
 assert.match(font,/system-ui/);
 return tokens;
}
const rgb=hex=>["white","#fff"].includes(hex)?"rgb(255, 255, 255)":"rgb("+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(", ")+")";
async function property(locator,prop,expected){
 assert.equal(await locator.first().evaluate((e,k)=>getComputedStyle(e)[k],prop),expected,prop+" "+await locator.first().evaluate(e=>e.tagName+"."+e.className));
}
async function systemFont(locator){assert.match(await locator.first().evaluate(e=>getComputedStyle(e).fontFamily),/system-ui/);}
async function motion(frame,reduce){
 return frame.evaluate(reduce=>{
  const errors=[],durations=new Set();
  for(const e of document.querySelectorAll("body *")){
   if(!e.getClientRects().length)continue;
   for(const pseudo of [null,"::before","::after"]){
    const s=getComputedStyle(e,pseudo);
    if(s.animationName!=="none"&&s.animationIterationCount.split(",").some(x=>x.trim()==="infinite"))errors.push("infinite "+e.tagName+"."+e.className);
    for(const raw of (s.transitionDuration+","+s.animationDuration).split(",")){
     const v=Number.parseFloat(raw)*1000;
     if(v>0){durations.add(v);const art=e.closest(".v-art,.v-mast,.v-status"),max=art?550:300;
     if(reduce||v<100||v>max)errors.push("duration "+v+" "+e.tagName);}
    }
   }
  }
  return {durations:[...durations].sort((a,b)=>a-b),errors:[...new Set(errors)]};
 },reduce);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const external=[],reports=[];
   await page.route("**/*",r=>{const u=new URL(r.request().url());if(u.hostname!=="equipe.test"){external.push(u.hostname);return r.abort();}return r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||"index.html")});});
   await page.goto("http://equipe.test");
   await palette(page,NIGHT); await page.click("#v-theme"); await palette(page); await page.click("#v-theme"); await palette(page,NIGHT); await page.click("#v-theme"); await palette(page);
   await property(page.locator(".modern-login"),"backgroundColor",rgb(EXPECT.page));
   await property(page.locator(".modern-login .login-card"),"backgroundColor",rgb(EXPECT.card));
   await systemFont(page.locator(".modern-login input"));
   reports.push({view:"login",...await motion(page,false)});
   await page.evaluate("logged=true;render()");
   await property(page.locator(".v-hero"),"backgroundColor",rgb(EXPECT.card));
   await systemFont(page.locator(".v-hero"));
   reports.push({view:"dashboard",...await motion(page,false)});
   await page.evaluate("navigate('general')");
   await property(page.locator("#clinical > .panel"),"backgroundColor",rgb(EXPECT.card));
   await property(page.locator("#clinical input:visible"),"backgroundColor",rgb(EXPECT.field));
   await systemFont(page.locator("#clinical input:visible"));
   reports.push({view:"general",...await motion(page,false)});
   await page.evaluate("toast('Registro ficticio.')");
   await property(page.locator("#toast"),"backgroundColor",rgb(EXPECT.action));
   await property(page.locator("#toast"),"color",rgb(EXPECT.brand));
   await page.emulateMedia({reducedMotion:"reduce"});
   reports.push({view:"general-reduced",...await motion(page,true)});
   await page.emulateMedia({reducedMotion:"no-preference"});
   await page.evaluate("navigate('controlados')");
   await page.frameLocator("#controlados-frame").locator(".result-card").first().waitFor();
   const catalog=page.frames().find(f=>f.url().includes("controlados.html"));
   await palette(catalog);
   await property(catalog.locator(".hero"),"backgroundColor",rgb(EXPECT.card));
   await property(catalog.locator(".result-card"),"backgroundColor",rgb(EXPECT.card));
   await systemFont(catalog.locator(".hero"));
   assert.ok(await catalog.locator(".recipe-badge").first().textContent());
   reports.push({view:"catalog",...await motion(catalog,false)});
   await page.evaluate("navigate('rx')");
   await page.frameLocator("#rx-frame").locator(".rx-switch").first().waitFor({state:"attached"});
   const rx=page.frames().find(f=>f.url().includes("receituario.html"));
   await palette(rx);
   await property(rx.locator(".layout > .panel"),"backgroundColor",rgb(EXPECT.card));
   await systemFont(rx.locator(".layout > .panel"));
   await page.emulateMedia({media:"print"});
   assert.ok(await rx.locator(".stage-shell").first().isVisible());
   assert.equal(await rx.locator(".layout > .panel").first().isVisible(),false);
   await page.emulateMedia({media:"screen"});
   await page.evaluate("navigate('occupational')");
   const host=page.locator(".projeto-to-host");
   await host.waitFor();
   await property(host,"backgroundColor",rgb(NIGHT.page));
   await systemFont(host);
   await page.emulateMedia({reducedMotion:"reduce"});
   const particle=host.locator(".dna-particle").first();
   assert.equal(await particle.evaluate(e=>getComputedStyle(e).animationName),"none");
   assert.deepEqual(external,[]);
   console.log(JSON.stringify({width,tokens:EXPECT,views:reports,externalRequests:external,printPreserved:true,toReducedMotion:true}));
   for(const x of reports)assert.deepEqual(x.errors,[],width+" "+x.view);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
