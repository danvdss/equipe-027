const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
  try {
    for(const width of [390,1366]){
      const context=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce"});
      await context.route("**/*",route=>{
        const url=new URL(route.request().url());
        if(url.hostname!=="equipe.test")return route.abort();
        return route.fulfill({path:path.join(process.cwd(),url.pathname.slice(1)||"index.html")});
      });
      async function open(seed=false){
        const page=await context.newPage();
        page.setDefaultTimeout(6000);
        await page.goto("http://equipe.test");
        await page.locator("#login input:enabled").first().waitFor();
        await page.evaluate("logged=true;render();navigate('general')");
        if(width<900)await page.locator("#mobile-review").click();
        if(seed)await page.evaluate(()=>localStorage.setItem("equipe027.ui.templates.v1",JSON.stringify({"general/":[{name:"Modelo de teste",sections:["Nota"]}]})));
        await page.getByRole("button",{name:"Modelos",exact:true}).click();
        return page;
      }
      const first=await open(true);
      const dialog=first.locator("dialog.document-tools");
      await dialog.locator("select").selectOption("0");
      const second=await open();
      const stale=second.locator("dialog.document-tools");
      await stale.locator("select").selectOption("0");
      await stale.locator("div textarea").first().fill("Texto temporario");
      first.once("dialog",d=>d.accept());
      await dialog.getByText("Excluir modelo",{exact:true}).click();
      await dialog.locator("select:focus").waitFor();
      await stale.getByText("Acrescentar seções preenchidas",{exact:true}).click();
      await stale.getByText(/outra aba/).waitFor();
      assert.equal(await stale.locator("div textarea").first().inputValue(),"Texto temporario");
      await stale.getByText("Salvar modelo",{exact:true}).click();
      await stale.getByText(/outra aba/).waitFor();
      assert.equal(await stale.locator("div textarea").first().inputValue(),"Texto temporario");
      assert.equal(await second.evaluate(()=>localStorage.getItem("equipe027.ui.templates.v1")),null);
      assert.ok(await stale.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await context.close();
      console.log(width,"duas abas, foco e descarte verificados");
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
