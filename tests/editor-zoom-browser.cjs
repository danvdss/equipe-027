const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function tabTo(page, target) {
  await target.waitFor({state: "visible"});
  for (let i = 0; i < 100; i++) {
    if (await target.evaluate(el => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw Error("Controle fora da sequência de Tab: " + target);
}

async function check(windowWidth) {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), "e027-zoom-"));
  let context;
  try {
    await fs.mkdir(path.join(profile, "Default"));
    const preferences = {partition: {default_zoom_level: {"x": Math.log(2) / Math.log(1.2)}}};
    await fs.writeFile(path.join(profile, "Default", "Preferences"), JSON.stringify(preferences));
    context = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.E027_BROWSER, viewport: null,
      args: ["--window-size=" + windowWidth + ",900", "--force-device-scale-factor=1"]
    });
    const page = context.pages()[0];
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.hostname === "equipe.test"
        ? route.fulfill({path: path.join(process.cwd(), url.pathname.slice(1) || "index.html")})
        : route.abort();
    });
    await page.goto("http://equipe.test");
    const geometry = await page.evaluate(() => ({dpr: devicePixelRatio, width: innerWidth, outer: outerWidth}));
    console.log("Zoom:", geometry);
    assert.equal(geometry.dpr, 2);
    assert.ok(Math.abs(geometry.width - windowWidth / 2) < 16);
    await page.evaluate('logged=true;render();navigate("general")');
    const candidate = "Relato fictício para comparação.";
    const field = page.locator('#clinical [name="complaint"]');
    await page.locator("#form-search").fill("Queixa principal");
    await field.fill(candidate);
    await tabTo(page, page.locator("#mobile-review"));
    await page.keyboard.press("Enter");
    const editor = page.getByRole("textbox", {name:"Texto do atendimento",exact:true});
    await tabTo(page, editor);
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText("Parágrafo manual fictício.");
    const merge = page.getByRole("button", {name:"Atualizar trechos",exact:true});
    await tabTo(page, merge);
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", {name:"Atualizar trechos da evolução"});
    const selection = dialog.getByRole("combobox").first();
    await tabTo(page, selection);
    const cdp = await context.newCDPSession(page);
    const ax = await cdp.send("Accessibility.getFullAXTree");
    const combo = ax.nodes.find(n => n.role?.value === "combobox" && n.name?.value === "Destino do trecho 1");
    assert.ok(combo?.description?.value);
    assert.equal(combo.description.value,await dialog.locator(".block-choice p").first().textContent());
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth+1));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
    await page.keyboard.press("Escape");
    await page.locator("dialog.block-review").waitFor({state:"detached"});
    assert.equal(await editor.inputValue(),"Parágrafo manual fictício.");
    assert.ok(await editor.evaluate(el => el === document.activeElement));
    await tabTo(page,merge);
    await page.keyboard.press("Enter");
    await tabTo(page,selection);
    await page.keyboard.press("ArrowDown");
    assert.equal(await selection.inputValue(),"append");
    await tabTo(page,dialog.getByRole("button",{name:"Aplicar seleção"}));
    await page.keyboard.press("Enter");
    await page.locator("dialog.block-review").waitFor({state:"detached"});
    const applied = await editor.inputValue();
    assert.ok(applied.startsWith("Parágrafo manual fictício.\n\n"));
    const preview = page.getByRole("button",{name:"Imprimir / exportar"});
    await tabTo(page,preview);
    await page.keyboard.press("Enter");
    const documentPreview = page.getByRole("dialog",{name:"Prévia do documento"});
    assert.equal(await documentPreview.locator("pre").textContent(), applied);
    assert.ok(await documentPreview.evaluate(el => el.scrollWidth <= el.clientWidth+1));
    await page.keyboard.press("Escape");
    await page.locator("dialog.document-tools").waitFor({state:"detached"});
    assert.ok(await preview.evaluate(el => el === document.activeElement));
    console.log("200%: edição, Escape, aplicação por teclado, descrição acessível e prévia OK");
  } finally {
    if (context) await context.close();
    await fs.rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
  }
}
async function main() {
  for (const width of [1440, 800]) await check(width);
}
main().catch(error => { console.error(error); process.exitCode=1; });
