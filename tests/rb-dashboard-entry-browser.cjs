const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const [width,motion,colors] of [[390,'no-preference','none'],[1440,'no-preference','none'],[1440,'reduce','none'],[1440,'no-preference','active']]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:motion,forcedColors:colors});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');
const initial=await p.evaluate(()=>{logged=true;render();const cards=[...document.querySelectorAll('.cards .module-card')];return {count:cards.length,names:cards.map(e=>getComputedStyle(e).animationName),delays:cards.map(e=>parseFloat(getComputedStyle(e).animationDelay))};});
const active=motion==='no-preference'&&colors==='none';
assert.equal(initial.count,14);assert.ok(initial.names.every(n=>n===(active?'dashboard-tile-enter':'none')));
if(active){assert.ok(initial.delays[0]<initial.delays[3]);assert.ok(initial.delays.every(d=>d<=.084));}
await p.waitForFunction(()=>!document.querySelector('.cards').classList.contains('dashboard-enter'));
assert.equal(await p.locator('.module-card').first().evaluate(e=>getComputedStyle(e).animationName),'none');
assert.equal(await p.evaluate(()=>{render();return document.querySelector('.cards').classList.contains('dashboard-enter');}),false);
const card=p.locator('.module-card[data-nav="has"]');
await card.hover();
assert.equal(await card.locator('.part').evaluate(e=>getComputedStyle(e).animationName),active?'tool-needle':'none');
await p.evaluate('navigate("general")');const field=p.locator('#output');if(width<900)await p.locator('#mobile-review').click();await field.fill('Texto ficticio');
assert.equal(await p.evaluate(()=>{navigate("home");return document.querySelector('.cards').classList.contains('dashboard-enter');}),true);
await p.locator('.module-card[data-nav="general"]').focus();await p.keyboard.press('Enter');if(width<900)await p.locator('#mobile-review').click();assert.equal(await field.inputValue(),'Texto ficticio');
console.log(width+' '+motion+' '+colors+': entry, no replay, keyboard and draft OK');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
