const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const [width,motion] of [[390,'reduce'],[1120,'reduce'],[1440,'no-preference'],[1440,'reduce']]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:motion});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');await p.evaluate('logged=true;render()');
const toggle=p.locator('.sidebar-toggle'), nav=p.locator('.main-nav'), main=p.locator('#workspace-main');
if(width<1101){assert.equal(await toggle.isVisible(),false);assert.equal(await p.locator('.v-dock [data-jump=search]').isVisible(),true);
await p.evaluate('navigate("general")');
assert.equal(await p.locator('#module-menu').isVisible(),true);}
else{
await p.evaluate('navigate("general")');const field=p.locator('#output');
await field.fill('Texto manual ficticio');await field.evaluate(e=>window.__draftNode=e);
const before=await main.boundingBox();
await toggle.focus();await p.keyboard.press('Enter');
assert.equal(await toggle.getAttribute('aria-expanded'),'false');
await p.waitForFunction(()=>document.querySelector('.main-nav').getBoundingClientRect().width<=77);
assert.equal(await field.evaluate(e=>e===window.__draftNode),true);
assert.equal(await field.inputValue(),'Texto manual ficticio');
assert.ok((await main.boundingBox()).x<before.x);
assert.equal(await toggle.evaluate(e=>document.activeElement===e),true);
assert.ok(await nav.locator('[data-nav="general"]').getAttribute('aria-label'));
assert.equal(await nav.locator('[data-nav="general"]').getAttribute('aria-current'),'page');
if(motion==='reduce')assert.equal(await nav.evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
await nav.locator('.module-search-button').click();assert.equal(await p.locator('.module-dialog').evaluate(e=>e.open),true);await p.keyboard.press('Escape');
await p.evaluate('navigate("history")');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await nav.locator('[data-nav="history"]').getAttribute('aria-current'),'page');
await p.evaluate('navigate("general")');assert.equal(await field.inputValue(),'Texto manual ficticio');
await p.evaluate('navigate("rx")');await p.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('#rx-host')).marginLeft)===124);
await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');
await p.waitForFunction(()=>document.querySelector('.main-nav').getBoundingClientRect().width>180);
}
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log(width+' '+motion+': sidebar, draft, keyboard, palette, layout OK');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
