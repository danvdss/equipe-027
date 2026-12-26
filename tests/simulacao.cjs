// Somente ensaio local. Não há servidor HTTP nem rota no pacote do Pages.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const check = process.argv.includes("--test");
const output=check?fs.mkdtempSync(path.join(require("os").tmpdir(),"ensaio027-")):
  path.resolve(process.env.E027_ENSAIO || path.join(require("os").homedir(),"Downloads","Ensaio027"));
const saved=[];
const shell = "https://ensaio.test";
const moduleOrigin = "https://modulo.test";
const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8")
  .replace(/<script src="(?:supabase.min|auth)\.js[^"]*"><\/script>/g, "");
const assets = new Set([...index.matchAll(/(?:src|href)="([\w.-]+)(?:\?[^"]*)?"/g)].map(m=>m[1]));
assets.add("manrope.woff2");
function fixture(route) {
  return index.replace("</body>",`<style>
    .top,.main-nav,.mobile-nav,.heading .quick-links,.heading>button,
    #mobile-generate,#copy,#generate,.document-tools,[data-nav],#module-menu {display:none!important}
    @media print{body{display:none!important}}
  </style><script>
    logged=true;
    navigate('${route}');
    document.addEventListener('click',event=>{
      if(event.target.closest('[data-nav],a,#copy,#mobile-generate,#generate,#logout,#module-menu,[data-jump]')){
        event.preventDefault();event.stopImmediatePropagation();
      }
    },true);
    for(const button of document.querySelectorAll('button')){
      if(['Imprimir / exportar','Modelos'].includes(button.textContent))button.remove();
    }
    for(const type of ['copy','cut','dragstart'])document.addEventListener(type,e=>e.preventDefault(),true);
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&['k','p','s','c','x'].includes(e.key.toLowerCase())){
        e.preventDefault();e.stopImmediatePropagation();
      }
    },true);
    window.print=()=>{};
    parent.postMessage(new URLSearchParams(location.search).get('tentativa'),'https://ensaio.test');
  </script></body>`);
}
async function verify(page) {
  const frame=page.frameLocator("iframe");
  for(const id of ["01","02","03"]){
    await page.selectOption("#scenario",id);
    await page.click("#start");
    await page.locator("#finish").waitFor();
    assert(await page.locator("header").isVisible());
    assert.equal(await frame.locator("#copy:visible,#mobile-generate:visible").count(),0);
    const editor=frame.locator("#output");
    if(id==="02"){
      await frame.locator("[name=labMode]").selectOption("avaliacao");
      const field=frame.locator("#qe-search");
      await field.fill("glicada 7,2");
      await field.press("Enter");
      assert.match(await frame.locator("#qe-records").innerText(),/7,2/);
    }else{
      const field=frame.locator('[name="complaint"]');
      assert.equal(await field.inputValue(),"");
      if(!await field.isVisible())await frame.locator('.section-toggle').filter({hasText:'Estado geral'}).first().click();
      await field.fill(id==="01"?"Retorno fictício":"Rascunho fictício");
      await frame.locator("#mobile-review").click();
      await frame.locator('#output:not(:placeholder-shown)').waitFor();
      if(id==="03"){
        await editor.fill("Revisão manual");
        await frame.locator("#expand-editor").click();
        await field.fill("Retorno fictício");
        await frame.locator("#mobile-review").click();
        assert.equal(await editor.inputValue(),"Revisão manual");
      }
    }
    await page.click("#finish");
    await page.click("#download");
    await page.getByText(/Arquivo salvo/).waitFor();
    const data=JSON.parse(fs.readFileSync(saved.at(-1),"utf8"));
    assert.deepEqual(Object.keys(data).sort(),["cenario","duracao_ms","situacao","versao"]);
    assert.equal(data.cenario,id);
    assert.equal(data.situacao,"conclusao_declarada");
    assert(Number.isFinite(data.duracao_ms)&&data.duracao_ms>=0);
    await page.click("#start");
    await page.click("#interrupt");
    await page.click("#exit");
    assert(await page.locator("#download").isHidden());
    console.log(id,"fluxo, exportação mínima e reinício verificados");
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.E027_BROWSER,headless:check});
  try{
    const context=await browser.newContext({viewport:check?{width:390,height:844}:null,serviceWorkers:"block",reducedMotion:check?"reduce":"no-preference"});
    await context.route("**/*",r=>{
      const url=new URL(r.request().url());
      if(r.request().method()!=="GET")return r.abort();
      if(url.origin===shell&&url.pathname==="/")return r.fulfill({path:path.join(__dirname,"simulacao.html")});
      if(url.origin===moduleOrigin&&["/general","/lab"].includes(url.pathname))
        return r.fulfill({contentType:"text/html; charset=utf-8",body:fixture(url.pathname.slice(1))});
      if([shell,moduleOrigin].includes(url.origin)&&assets.has(url.pathname.slice(1)))
        return r.fulfill({path:path.join(root,url.pathname.slice(1))});
      return r.abort();
    });
    const page=await context.newPage();
    await page.exposeBinding("exportMetric",({frame},metric)=>{
      assert.equal(frame,page.mainFrame());
      assert.equal(new URL(frame.url()).origin,shell);
      const {cenario,versao,duracao_ms,situacao}=metric;
      assert(["01","02","03"].includes(cenario)&&versao==="1.0");
      assert(Number.isSafeInteger(duracao_ms)&&duracao_ms>=0);
      assert(["conclusao_declarada","interrompida"].includes(situacao));
      fs.mkdirSync(output,{recursive:true});
      const relative=path.relative(fs.realpathSync(root),fs.realpathSync(output));
      assert(relative===".."||relative.startsWith(".."+path.sep)||path.isAbsolute(relative));
      const name="simulacao-027-"+require("node:crypto").randomUUID()+".json";
      const dest=path.join(output,name);
      fs.writeFileSync(dest,JSON.stringify({cenario,versao,duracao_ms,situacao}),{flag:"wx"});
      saved.push(dest);
      return name;
    });
    page.on("pageerror",()=>page.reload().catch(()=>page.close()));
    page.on("crash",()=>page.close().catch(()=>{}));
    await page.goto(shell);
    if(check){page.setDefaultTimeout(7000);await verify(page)}
    else await page.waitForEvent("close",{timeout:0});
  }finally{await browser.close()}
  if(check){
    assert.equal(saved.length,3);
    for(const file of saved)assert(fs.existsSync(file));
  }
})().catch(error=>{console.error(error.message);process.exitCode=1});
