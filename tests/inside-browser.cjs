/** Fluxos fictícios. O roteamento local bloqueia acesso externo. */
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [390,1440,320]){
   const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<900,reducedMotion:width===320?'reduce':'no-preference'});
   p.setDefaultTimeout(4500);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();
   });
   await p.goto('http://equipe.test');
   await p.locator('#login').waitFor();
   await p.evaluate('logged=true;render()');
   const ids=await p.locator('.module-card').evaluateAll(es=>es.map(e=>e.dataset.nav));
   assert.equal(ids.length,14);
   for(const id of ids){
    await p.evaluate(id=>navigate(id),id);
    assert(await p.locator('.heading .v-badge svg').isVisible(),id);
    await p.evaluate(()=>document.querySelector('.heading .quick-links').open=true);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' atalhos');
    await p.evaluate(()=>document.querySelector('.heading .quick-links').open=false);
    if(id==='controlados'){
     const frame=p.frameLocator('#controlados-frame');
     await frame.locator('.catalog-help summary').click();
     await frame.locator('#legend-title').waitFor();
     assert(await frame.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    }
    if(id==='occupational') await p.click('[data-ot-view=rapida]');
    if(['lab','rx','controlados'].includes(id))continue;
    const jumps=p.locator('.v-jumps button');
    assert.equal(await jumps.count(),3,id);
    if(id==='diu'){
     const middle=jumps.nth(1);
     assert.equal(await middle.textContent(),'Decisão');
     await p.selectOption('#clinical [name=mode]','Inserção');
     assert.equal(await middle.textContent(),'Inserção');
     await middle.click();
     assert(await p.locator('#clinical [name=outcome]').isVisible());
     await p.selectOption('#clinical [name=mode]','Avaliação/solicitação');
     assert.equal(await middle.textContent(),'Decisão');
     assert(!(await p.locator('#clinical [name=outcome]').isVisible()));
    }
    const draft=p.locator('[data-e027=complaint]');
    await draft.fill('Exemplo fictício');
    for(const button of await jumps.all()){
     const target=await button.getAttribute('aria-controls');
     await button.click();
     assert(await p.evaluate(key=>document.getElementById(key).contains(document.activeElement),target),id+' '+target);
     assert.equal(await draft.inputValue(),'Exemplo fictício');
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' seção');
    }
    if(id==='child'){
     const dock=p.locator('#growth-dock');
     if(width<900) assert.equal(await dock.evaluate(e=>getComputedStyle(e).position),'static');
     await dock.locator('[data-minimize]').click();
     await dock.locator('.growth-mini-body').waitFor();
     await dock.locator('[data-expand]').click();
     await p.locator('.growth-dialog[open]').waitFor();
     await p.keyboard.press('Escape');
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width,'px · 14 módulos, 33 atalhos, rascunhos, catálogo e gráficos OK');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
