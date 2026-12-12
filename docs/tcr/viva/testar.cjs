const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{let b=await chromium.launch({executablePath:process.env.E027_BROWSER||'/tmp/chromium'});try{
for(const w of [390,1440,320,768,1024,360]){
 const p=await b.newPage({viewport:{width:w,height:w<768?844:930},hasTouch:w<=768,reducedMotion:w===320?'reduce':'no-preference'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(4000);
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'Equipe027-Viva.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(850);
 assert.equal(await p.locator('.module-card').count(),14);
 if(w===1440||w===390)await p.screenshot({path:'painel-'+w+'.png'});
 await p.click('.v-filters button:nth-child(3)');
 assert.equal(await p.locator('.module-card:visible').count(),3);
 await p.click('.v-filters button:first-child');
 await p.evaluate(()=>scrollTo(0,0));
 if(w<=768)await p.tap('.v-dock [data-jump="search"]');else await p.keyboard.press('Control+k');
 await p.fill('#module-search','exames');
 await p.keyboard.press('Enter');
 await p.selectOption('[name=labMode]','avaliacao');
 await p.fill('#qe-search','glicada 7,2');
 assert.equal(await p.locator('#qe-options [aria-selected=true]').count(),1);
 await p.keyboard.press('Enter');
 assert.match(await p.innerText('#qe-records'),/7,2/);
 assert(await p.evaluate(()=>document.activeElement.id==='qe-search'));
 await p.click('.heading [data-nav=home]');
 await p.click('.v-go');
 if(w<900) await p.click('#mobile-review');else await p.click('#expand-editor');
 await p.fill('#output','Exemplo fictício');
 await p.click('#expand-editor');
 await p.click('.heading [data-nav=home]');
 await p.click('#v-theme');
 await p.click('.v-fast [data-nav=general]');
 if(w<900)await p.click('#mobile-review');
 assert.equal(await p.inputValue('#output'),'Exemplo fictício');
 if(w<900)await p.click('#expand-editor');
 await p.click('.heading [data-nav=home]');
 await p.click('.v-fast [data-nav=rx]');
 await p.frameLocator('#rx-frame').locator('#nome').waitFor({state:'attached'});
 await p.waitForTimeout(200);
 assert.equal(await p.evaluate(()=>document.querySelector('#rx-frame').contentDocument.documentElement.dataset.rxReady),'true');
 await p.click('.heading [data-nav=home]');
 await p.click('.v-fast [data-nav=occupational]');
 await p.waitForFunction(()=>document.querySelector('#ot-embedded-root')?.firstElementChild&&!document.querySelector('#ot-embedded-root > p[role=status],.ot-hub-unavailable'));
 await p.click('[data-ot-view=rapida]');assert.equal(await p.locator('#clinical').count(),1);
 assert.deepEqual(errors,[]);
 console.log(w,'OK');await p.close();
}
}finally{await b.close()}})()
