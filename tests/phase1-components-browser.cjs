// Synthetic visual component regression; no clinical data or external requests.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
try{for(const width of [320,360,390,768,1024,1440]){
const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='equipe.test'?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||'index.html')}):r.abort();});
await page.goto('http://equipe.test');await page.evaluate('logged=true;render()');
const cards = page.locator(".cards .module-card");
assert.equal(await cards.count(), 14);
const firstCard = cards.first();
const secondCard = cards.nth(1);
if (width <= 600) {
  const first = await firstCard.boundingBox();
  const second = await secondCard.boundingBox();
  assert.equal(first.x, second.x);
  assert.ok(second.y >= first.y + first.height);
}
await firstCard.hover();
assert.equal(await firstCard.evaluate(el => getComputedStyle(el).transform), "none");
await page.emulateMedia({ forcedColors: "active" });
await firstCard.focus();
await page.keyboard.press("Tab");
assert.ok(await secondCard.evaluate(el => el.matches(":focus-visible") &&
  getComputedStyle(el).outlineStyle === "solid" && parseFloat(getComputedStyle(el).outlineWidth) >= 3));
await page.emulateMedia({ forcedColors: "none" });
const search = page.locator(".dashboard-search");
const shortcuts = page.locator(".quick-links");
assert.ok((await search.boundingBox()).y < (await shortcuts.boundingBox()).y);
await search.focus();
await page.keyboard.press("Tab");
assert.ok(await page.locator(".v-fast button").first().evaluate(button => button === document.activeElement));
assert.equal(await shortcuts.locator("a").count(),4);
await page.keyboard.press("Shift+Tab");
await page.keyboard.press("Enter");
assert.ok(await page.locator("#module-search").evaluate(input => input === document.activeElement));
const favorite = page.locator('[data-favorite="general"]');
await favorite.click();
assert.equal(await favorite.getAttribute("aria-pressed"), "true");
await favorite.click();
assert.equal(await favorite.getAttribute("aria-pressed"), "false");
await page.keyboard.press("Escape");
assert.ok(await search.evaluate(button => button === document.activeElement));
await page.evaluate('navigate("general")');
if(width<900)await page.locator('#mobile-review').click();
const editor=page.locator('#output');await editor.fill('Registro fictício para teste visual.\nSegunda linha.');
const geometry=await page.evaluate(()=>{const a=document.querySelector('#output'),b=document.querySelector('#live-preview'),x=getComputedStyle(a),y=getComputedStyle(b);return {same:['fontFamily','fontSize','lineHeight','paddingTop','paddingLeft','borderTopWidth','boxSizing'].every(k=>x[k]===y[k]),widthDelta:Math.abs(a.getBoundingClientRect().width-b.getBoundingClientRect().width),heightDelta:Math.abs(a.getBoundingClientRect().height-b.getBoundingClientRect().height)}});
assert.ok(geometry.same&&geometry.widthDelta<1&&geometry.heightDelta<1,JSON.stringify(geometry));
await page.evaluate('navigate("controlados")');const catalog=page.frameLocator('#controlados-frame');await catalog.locator('.result-card').first().waitFor();await catalog.locator('#search').fill('clonazepam');assert.ok(await catalog.locator('.result-card').count()>0);await catalog.locator('#clearFilters').click();assert.equal(await catalog.locator('#search').inputValue(),'');
assert.ok(await catalog.locator('#clearFilters').evaluate(e=>e.getBoundingClientRect().height>=44));
assert.ok(await catalog.locator('.recipe-badge').first().textContent());
await page.evaluate('navigate("general")');if(width<900)await page.locator('#mobile-review').click();assert.equal(await page.locator('#output').inputValue(),'Registro fictício para teste visual.\nSegunda linha.');
await page.goto('http://equipe.test/receituario.html');await page.locator('.stage-shell').waitFor({state:'attached'});
await page.emulateMedia({media:'print'});assert.ok(await page.locator('.stage-shell').isVisible());assert.equal(await page.locator('.layout > .panel').isVisible(),false);
await page.close();console.log(width+'px: editor overlay, draft, catalogue controls and prescription print OK');
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
