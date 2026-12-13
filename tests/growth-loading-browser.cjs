// Local-only fixture for network failure, retry and navigation during loading.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const retry=Promise.withResolvers(),errors=[];
  let count=0;
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(6500);
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.hostname!=='equipe.test')return route.abort();
    if(url.pathname==='/growth-data.js'){
      count++;
      if(count===1)return route.abort();
      retry.resolve(route);
      return;
    }
    return route.fulfill({path:path.join(process.cwd(),url.pathname.slice(1)||'index.html')});
  });
  await page.goto('http://equipe.test');
  await page.evaluate("logged=true;render();navigate('general')");
  assert.equal(count,0);
  await page.evaluate("navigate('child')");
  const button=page.getByRole('button',{name:'Tentar carregar gráficos novamente'});
  await button.waitFor();
  await page.evaluate(()=>{const el=document.querySelector('[name=pcWeight]');el.value='5';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await button.press('Enter');
  await page.waitForFunction(()=>document.querySelector('script[src*="growth-data.js"]'));
  const route=await retry.promise;
  await page.evaluate("navigate('general')");
  await route.fulfill({path:path.resolve('growth-data.js')});
  await page.waitForFunction(()=>typeof GrowthReference!=='undefined');
  assert.equal(await page.locator('#growth-dock').count(),0);
  await page.evaluate("navigate('child')");
  await page.locator('#growth-dock').waitFor();
  assert.equal(await page.locator('[name=pcWeight]').inputValue(),'5');
  assert.equal(await page.locator('.growth-dialog').count(),1);
  assert.equal(count,2);
  assert.deepEqual(errors,[]);
  console.log('Gráficos sob demanda, falha, nova tentativa e rascunho preservado.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
