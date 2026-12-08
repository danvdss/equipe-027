const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const [width,motion,colors] of [[320,'reduce','none'],[390,'no-preference','none'],[1440,'no-preference','none'],[1440,'no-preference','active']]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:motion,forcedColors:colors});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');await p.evaluate("logged=true;navigate('lab')");await p.locator('[name=labMode]').selectOption('avaliacao');
const q=p.locator('#qe-search');await q.fill('glicada 7,2');const option=p.locator('#qe-options [aria-selected=true]');assert.equal(await option.count(),1);
assert.equal(await q.getAttribute('aria-activedescendant'),await option.getAttribute('id'));
assert.ok((await option.boundingBox()).height>=44);await q.press('Enter');
const row=p.locator('#qe-records .qe-record');assert.equal(await row.count(),1);
assert.match(await row.innerText(),/7,2/);
const description=row.locator('.qe-record-text');const id=await description.getAttribute('id');
for(const b of await row.getByRole('button').all()){assert.equal(await b.getAttribute('aria-describedby'),id);assert.ok((await b.boundingBox()).height>=44);}
assert.equal(await p.locator('#quickexam [role=status]').getAttribute('data-state'),'success');assert.equal(await q.evaluate(e=>e===document.activeElement),true);
await row.getByText('Remover',{exact:true}).click();assert.equal(await row.count(),0);
await p.locator('#qe-actions').getByText('Desfazer',{exact:true}).click();assert.equal(await row.count(),1);
await q.fill('creat');await q.press('Enter');
const entry=p.locator('#qe-entry');assert.equal(await entry.isVisible(),true);await entry.locator('input').first().press('Enter');
assert.equal(await p.locator('#quickexam [role=status]').getAttribute('data-state'),'error');
await p.keyboard.press('Escape');assert.equal(await entry.isVisible(),false);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log(width+' '+motion+' '+colors+': selected option, targets, record context, success/error, undo and keyboard OK');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
