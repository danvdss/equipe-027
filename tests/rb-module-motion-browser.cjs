const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const [width,motion,colors] of [[390,'no-preference','none'],[1440,'no-preference','none'],[1440,'reduce','none'],[1440,'no-preference','active']]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:motion,forcedColors:colors});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');await p.evaluate('logged=true;render()');
const inspect=()=>p.evaluate(()=>{const e=document.querySelector('.heading');return {motion:getComputedStyle(e,'::after').animationName,focus:document.activeElement.id,mainOpacity:getComputedStyle(document.querySelector('#workspace-main')).opacity};});
const expected=motion==='no-preference'&&colors==='none'?'module-heading-enter':'none';
await p.evaluate('navigate("general")');
assert.deepEqual(await inspect(),{motion:expected,focus:'workspace-main',mainOpacity:'1'});
const field=p.locator('[name="complaint"]');if(!(await field.isVisible()))await field.locator('xpath=ancestor::section[1]').locator('.section-toggle').click();await field.fill('Queixa ficticia');
await p.evaluate('navigate("lab")');assert.deepEqual(await inspect(),{motion:expected,focus:'workspace-main',mainOpacity:'1'});
await p.evaluate('navigate("general")');assert.equal(await field.inputValue(),'Queixa ficticia');
await p.evaluate('render()');assert.equal((await inspect()).motion,'none');
await p.evaluate('navigate("general")');assert.equal((await inspect()).motion,'none');
await p.evaluate('navigate("rx");navigate("controlados");navigate("history")');
assert.equal(await p.evaluate('page'),'history');assert.equal(await p.locator('.heading').count(),1);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log(width+' '+motion+' '+colors+': immediate navigation, focus, draft, no replay OK');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
