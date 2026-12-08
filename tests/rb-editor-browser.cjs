const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const [width,motion,colors] of [[320,'reduce','none'],[390,'no-preference','none'],[1440,'no-preference','none'],[1440,'no-preference','active']]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:motion,forcedColors:colors});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');await p.evaluate('logged=true;navigate("general")');
const editor=p.locator('#output'),mode=p.locator('#editor-mode'),status=p.locator('#live-status'),count=p.locator('#output-status');
assert.equal(await count.evaluate(e=>e.closest('.editor-stack')),null);
assert.equal(await count.getAttribute('role'),null);
assert.equal(await editor.getAttribute('aria-describedby'),'output-status');
const field=p.locator('[name="complaint"]');if(!(await field.isVisible()))await field.locator('xpath=ancestor::section[1]').locator('.section-toggle').click();await field.fill('Relato ficticio inicial');
await p.evaluate('LiveReview.update()');assert.match(await editor.inputValue(),/Relato ficticio inicial/i);
assert.equal(await mode.getAttribute('data-state'),'auto');
await p.locator(width<900?'#mobile-review':'#expand-editor').click();assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
assert.equal(await p.locator('.result').getAttribute('aria-modal'),'true');
const manual='Paragrafo ficticio manual.\n\nSegundo paragrafo.';
await editor.fill(manual);await p.evaluate('LiveReview.update()');assert.equal(await mode.getAttribute('data-state'),'manual');
assert.equal(await count.textContent(),manual.length+' caracteres');
const geometry=await p.evaluate(()=>{const a=document.querySelector('#output').getBoundingClientRect(),b=document.querySelector('#live-preview').getBoundingClientRect();return {a:[a.x,a.y,a.width,a.height],b:[b.x,b.y,b.width,b.height],hidden:getComputedStyle(document.querySelector('#live-preview')).display==='none'};});
if(colors==='active')assert.equal(geometry.hidden,true);else assert.deepEqual(geometry.a,geometry.b);
await p.keyboard.press('Escape');assert.equal(await p.locator('.workspace').getAttribute('data-view'),'form');await field.fill('Relato ficticio atualizado');await p.evaluate('LiveReview.update()');
assert.equal(await editor.inputValue(),manual);assert.equal(await status.getAttribute('data-state'),'stale');assert.match(await status.textContent(),/preservada/);
await p.evaluate('navigate("lab");navigate("general")');assert.equal(await editor.inputValue(),manual);assert.equal(await mode.getAttribute('data-state'),'stale');
await p.locator(width<900?'#mobile-review':'#expand-editor').click();await p.getByRole('button',{name:'Imprimir / exportar',exact:true}).click();
assert.equal(await p.locator('dialog.document-tools pre').textContent(),manual);await p.keyboard.press('Escape');
await p.locator('dialog.document-tools').waitFor({state:'detached'});
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log(width+' '+motion+' '+colors+': mode, stale draft, geometry, character count, keyboard and document preview OK');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
