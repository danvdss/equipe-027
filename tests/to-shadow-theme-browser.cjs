/** Verify the built microfrontend itself, without host CSS masking theme errors. */
const {chromium}=require("playwright-core");
const path=require("node:path"),assert=require("node:assert/strict");
const bundle=path.resolve(process.env.E027_TO_BUNDLE||"ot-embedded/projeto-to-embedded.js");
const fixture='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Fixture</title><main id="fixture"></main><script type="module">import {mountProjetoTo} from "/bundle.js"; window.portal=mountProjetoTo(document.querySelector("#fixture"),{verifyShellIdentity:async()=>({userId:"synthetic-user"})});</script></html>';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [320,390,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
   const errors=[],external=[];
   page.on("pageerror",e=>errors.push(e.name));
   await page.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(u.hostname!=="to.test"){external.push(u.hostname);return r.abort();}
    if(u.pathname==="/bundle.js")return r.fulfill({path:bundle,contentType:"application/javascript"});
    if(u.pathname==="/")return r.fulfill({body:fixture,contentType:"text/html"});
    return r.fulfill({status:404,body:""});
   });
   await page.goto("http://to.test");
   const host=page.locator(".projeto-to-host");
   await host.getByRole("button",{name:"Alto contraste",exact:true}).waitFor();
   const background=()=>host.evaluate(el=>getComputedStyle(el).getPropertyValue("--bg").trim());
   assert.equal(await background(),"#080f0d");
   for(const [label,theme,bg] of [["Alto contraste","contrast","#000"],["Escuro","dark","#080f0d"]]){
    const button=host.getByRole("button",{name:label,exact:true});
    await button.press("Enter");
    await page.waitForFunction(t=>document.querySelector(".projeto-to-host")?.dataset.theme===t,theme);
    assert.equal(await background(),bg);
    assert.equal(await button.getAttribute("aria-pressed"),"true");
   }
   await host.evaluate(el=>el.dataset.theme="light");
   assert.equal(await background(),"#f5f7f4");
   assert.equal(await host.evaluate(el=>getComputedStyle(el).colorScheme),"light");
   await host.evaluate(el=>el.dataset.theme="dark");
   const particle=host.locator(".dna-particle").first();
   assert.equal(await particle.evaluate(el=>getComputedStyle(el).animationName),"none");
   await host.getByRole("button",{name:"Entrar na plataforma"}).click();
   await host.getByText("Nova evolução / Limpar",{exact:false}).first().waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.evaluate(()=>window.portal.unmount(true));
   assert.equal(await host.count(),0);
   assert.deepEqual(errors,[]);
   assert.deepEqual(external,[]);
   console.log(width+"px: dark, light, contrast, reduced motion, local session and unmount OK");
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
