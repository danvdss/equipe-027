/** Exercise offline/reconnected notices without changing the authenticated session. */
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [320,360,390,768,1024,1440]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
   const page=await context.newPage();
   const errors=[];
   page.on("pageerror",e=>errors.push(e.name));
   await page.route("**/*",r=>{
    const u=new URL(r.request().url());
    return u.hostname==="equipe.test"?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||"index.html")}):r.abort();
   });
   await page.goto("http://equipe.test");
   const notice=page.locator("#connection-status");
   await notice.waitFor({state:"attached"});
   await page.waitForFunction(()=>document.querySelector("#login")&&!document.querySelector("#error").textContent.includes("Carregando"));
   await context.setOffline(true);
   await page.waitForFunction(()=>navigator.onLine===false);
   await notice.getByText(/sem conex/i).waitFor();
   assert.match(await notice.innerText(),/acesso/i);
   assert.equal(await page.evaluate(()=>logged),false);
   assert.equal(await page.getByRole("button",{name:"Entrar",exact:true}).isEnabled(),true);
   await context.setOffline(false);
   await notice.getByText(/conex.o restabelecida/i).waitFor();
   await page.evaluate("logged=true;render();navigate('general')");
   if(width<900)await page.locator("#mobile-review").click();
   const editor=page.locator("#output");
   await editor.fill("Registro exclusivamente ficticio.");
   await editor.focus();
   await context.setOffline(true);
   await notice.getByText(/sem conex/i).waitFor();
   assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
   assert.equal(await editor.inputValue(),"Registro exclusivamente ficticio.");
   assert.equal(await page.evaluate(()=>logged),true);
   assert.match(await notice.innerText(),/n.o recarregue/i);
   await page.evaluate("navigate('history')");
   await notice.getByText(/sem conex/i).waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.evaluate("navigate('general')");
   if(width<900)await page.locator("#mobile-review").click();
   assert.equal(await editor.inputValue(),"Registro exclusivamente ficticio.");
   await context.setOffline(false);
   await notice.getByText(/conex.o restabelecida/i).waitFor();
   assert.equal(await editor.inputValue(),"Registro exclusivamente ficticio.");
   assert.equal(await page.evaluate(()=>localStorage.length===0&&sessionStorage.length===0),true);
   await page.emulateMedia({media:"print"});
   assert.equal(await notice.isVisible(),false);
   await page.emulateMedia({media:"screen"});
   await page.evaluate("Access.screen('login')");
   assert.equal(await notice.innerText(),"");
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({width,offlineLogin:true,offlineDraft:true,focusPreserved:true,reconnect:true,printHidden:true}));
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
