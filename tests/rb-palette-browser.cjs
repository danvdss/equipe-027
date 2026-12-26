const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});try{
for(const width of [390,1440]){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:width===390?'reduce':'no-preference'});
await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await p.goto('http://equipe.test');await p.evaluate('logged=true;render()');
const search=p.locator('#module-search'),dialog=p.locator('.module-dialog');
await p.locator('.dashboard-search').focus();await p.keyboard.press(width===390?'Control+k':'Meta+k');
assert.equal(await dialog.evaluate(e=>e.open),true);assert.equal(await search.evaluate(e=>e===document.activeElement),true);
assert.equal(await dialog.evaluate(e=>getComputedStyle(e).animationName),width===390?'none':'palette-enter'); await search.fill('hipertensao diabetes');assert.equal(await dialog.locator('[data-module]').first().getAttribute('data-module'),'both');
await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate('document.activeElement.dataset.module'),'both');await p.keyboard.press('ArrowUp');assert.equal(await search.evaluate(e=>e===document.activeElement),true);
await search.fill('zzzzzzzz');assert.equal(await dialog.locator('[data-module]').count(),0);await p.keyboard.press('Enter');assert.equal(await dialog.evaluate(e=>e.open),true);
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('.module-dialog').open&&document.activeElement.classList.contains('dashboard-search'));
await p.keyboard.press('Control+k');await search.fill('ferritina');assert.equal(await dialog.locator('[data-module]').count(),1);await p.keyboard.press('Enter');assert.equal(await p.evaluate('page'),'lab');
await p.evaluate("navigate('home')");
await p.click('[data-jump=fav]:visible');
await p.click('[data-favorite=lab]');
assert(await p.evaluate(async()=>{
  const dialog=document.querySelector('.module-dialog');
  const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
  dialog.close();
  const organize=document.querySelector('[data-organize]');
  organize.focus();
  await closed;
  return document.activeElement===organize;
}),'O fechamento pendente não deve tirar o foco de Organizar');
await p.evaluate('navigate("general")');const field=p.locator('#output');if(width<900)await p.locator('#mobile-review').click();await field.fill('Texto manual ficticio');await field.focus();await p.keyboard.press('Control+k');await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='output');assert.equal(await field.inputValue(),'Texto manual ficticio');
console.log(width+'px: Ctrl+K, ranking, arrows, no results, Escape, Enter, draft and focus OK');await p.close();}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});