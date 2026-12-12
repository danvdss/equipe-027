/** Interface em ambiente isolado com dados fictícios e sem credenciais. */
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [1440,390,320,360,768,880,900,1024,1101,1280]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width<900});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(5500);
   await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();
   });
   await page.goto('http://equipe.test');
   const capture=async label=>{
    await page.evaluate(()=>document.fonts.ready);
    if(process.env.VIVA_CAPTURE && [1440,390,320,900].includes(width)){
     await page.waitForTimeout(780);
     await page.screenshot({path:path.join(process.env.VIVA_CAPTURE,label+'-'+width+'.png')});
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+label);
   };
   await page.locator('#login').waitFor();
   await capture('Acesso');
   assert(await page.locator('#v-project').isVisible());
   assert.match(await page.innerText('.v-description'),/Trabalho de Conclusão de Residência/);
   await page.click('#access-secondary');await capture('Recuperacao');
   assert(await page.locator('[name=email]').evaluate(e=>document.activeElement===e));
   await page.click('#access-secondary');
   await page.click('#v-theme');await capture('Noturno');
   await page.evaluate('Access.screen("password")');
   await capture('Senha');
   assert.equal(await page.locator('input[type=password]').count(),2);
   await page.click('#v-theme');
   await page.evaluate('logged=true;render()');
   await capture('Painel');
   const dock=page.locator('.v-dock');
   assert.equal(await dock.isVisible(),width<=1000);
   await page.click('.v-filters button:nth-child(3)');
   assert.equal(await page.locator('.module-card:visible').count(),3);
   await page.click('.v-filters button:first-child');
   assert.equal(await page.locator('.module-card:visible').count(),14);
   if(width<=1000)await page.click('.v-dock [data-jump=search]');
   else await page.keyboard.press('Control+k');
   await page.fill('#module-search','exames');await page.keyboard.press('Enter');
   assert.equal(await dock.count(),0);
   await page.selectOption('[name=labMode]','avaliacao');
   await page.fill('#qe-search','glicada 7,2');await page.keyboard.press('Enter');
   assert.match(await page.innerText('#qe-records'),/7,2/);
   assert(await page.evaluate(()=>document.activeElement.id==='qe-search'));
   await page.evaluate('navigate("general")');
   await capture('Evolucao');
   if(width<900)await page.click('#mobile-review');
   await page.fill('#output','Texto de demonstração');
   if(width<900)await page.click('#expand-editor');
   await page.click('#v-theme');
   await page.evaluate('navigate("home");navigate("general")');
   assert.equal(await page.inputValue('#output'),'Texto de demonstração');
   for(const reduced of [false,true]){
    await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
    const actual=await page.evaluate(()=>{
      navigate('home');navigate('lab');
      return getComputedStyle(document.querySelector('.v-badge svg')).animationName;
    });
    assert.equal(actual,reduced?'none':'v-icon');
   }
   assert.deepEqual(errors,[]);
   console.log(width,'OK');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
