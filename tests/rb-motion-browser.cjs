const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await page.goto('http://equipe.test');await page.evaluate('logged=true;render()');
const card=page.locator('.cards .module-card[data-nav="general"]');assert.equal(await page.locator('.cards .module-card').count(),14);
await card.hover();
await page.waitForFunction(()=>{const e=document.querySelector('.cards .module-card[data-nav="general"]');return e.matches(":hover")&&Number(getComputedStyle(e,"::before").opacity)>.999&&getComputedStyle(e).animationName==="none";});
const style=await card.evaluate(el=>({spot:getComputedStyle(el,'::before').opacity,transform:getComputedStyle(el).transform,anim:getComputedStyle(el).animationName,arrow:getComputedStyle(el.querySelector('.arrow')).transform}));
assert.ok(Number(style.spot)>.999);assert.notEqual(style.transform,'none');assert.equal(style.anim,'none');assert.notEqual(style.arrow,'none');
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await card.evaluate(el=>getComputedStyle(el).transform),'none');assert.equal(await card.evaluate(el=>getComputedStyle(el.querySelector('.arrow')).transform),'none');
await page.emulateMedia({forcedColors:'active'});assert.equal(await card.evaluate(el=>getComputedStyle(el,'::before').content),'none');
await page.emulateMedia({forcedColors:'none'});await card.focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate('page'),'general');
console.log('RB-motion: hover, spotlight, arrow, reduced motion, forced colors, Enter OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});