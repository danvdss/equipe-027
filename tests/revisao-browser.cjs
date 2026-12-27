/** Interface em ambiente isolado com dados fictícios e sem credenciais. */
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  for(const width of [320,360,390,768,1024,1440]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width<900});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(5500);
   await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();
   });
   await page.goto('http://equipe.test');
   await page.locator('#login').waitFor();
   await page.evaluate("logged=true;render();navigate('both')");
   const editor=page.locator('#output');
   assert.equal(await editor.getAttribute('spellcheck'),'false');
   assert.equal(await editor.getAttribute('autocomplete'),'off');
   assert.equal(await editor.getAttribute('autocorrect'),'off');
   const referral=page.locator('input[value="Encaminhamento realizado"]');
   const other=page.locator('input[value="Retorno orientado"]');
   await page.evaluate(()=>document.querySelectorAll('#clinical h2 button[aria-expanded=false]').forEach(b=>b.click()));
   await other.evaluate(el=>el.click());
   await referral.evaluate(el=>el.click());
   await page.locator('[name="referralStatus"]').selectOption('Planejado');
   await page.waitForFunction(()=>document.querySelector('#live-issues').textContent.includes('incompatíveis'));
   await page.evaluate(()=>{Flow.view('text');document.querySelector('#review-details').open=true;});
   const jump=page.getByRole('button',{name:'Ir ao campo: Encaminhamento realizado',exact:true});
   await jump.focus();
   await page.keyboard.press('Enter');
   assert(await referral.evaluate(el=>el===document.activeElement),'foco '+width);
   assert(await other.isChecked());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'largura '+width);
   await page.evaluate(()=>{Flow.view('text');document.querySelector('#review-details').open=true;});
   const remove=page.getByRole('button',{name:'Desmarcar “Encaminhamento realizado”',exact:true});
   await remove.focus();
   await page.keyboard.press('Enter');
   assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Desfazer: Encaminhamento realizado');
   await page.keyboard.press('Enter');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'live-heading');
   assert(await referral.isChecked() && await other.isChecked());
   assert.deepEqual(errors,[]);
   console.log(width,'OK');
   await page.close();
  }
 }finally{await browser.close()}
})();
