const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const directory = path.resolve(process.argv[2] || "aviso");
const html = ["index.html", "receituario.html", "controlados.html"];
const target = "https://equipe-027.vercel.app/";

(async () => {
  assert.deepEqual(fs.readdirSync(directory).sort(),
    [...html,"equipe-027.svg","manrope.woff2","MANROPE-OFL.txt"].sort());
  for (const file of html) {
    const source = fs.readFileSync(path.join(directory, file), "utf8");
    assert.equal(source, fs.readFileSync("pages/mudanca.html", "utf8"));
    assert.doesNotMatch(source, /<(script|form|input|iframe)\b|http-equiv=["']refresh/i);
  }
  const browser = await chromium.launch({ executablePath: process.env.E027_BROWSER });
  try {
    for (const width of [320,390,768,1366]) {
      const page = await browser.newPage({
        viewport: {width, height: width===320 ? 568 : 844},
        colorScheme: width===390 || width===1366 ? "light" : "dark",
        hasTouch: width < 1000,
      });
      const urls = [];
      await page.route(/^https?:/, route => {
        urls.push(route.request().url());
        return route.fulfill({contentType:"text/plain",body:"OK"});
      });
      await page.goto(pathToFileURL(path.join(directory,"index.html")).href + "?teste=local#anterior");
      await page.evaluate(() => document.fonts.ready);
      assert.deepEqual(urls, []);
      assert.equal(await page.getByRole("heading", {level:1}).count(), 1);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const link = page.getByRole("link").first();
      assert.equal(await link.getAttribute("href"),target);
      const bounds = await link.boundingBox();
      assert(bounds && bounds.height>=44 && bounds.y+bounds.height<=page.viewportSize().height);
      if (process.env.MOVE_CAPTURE) await page.screenshot({
        path: path.join(process.env.MOVE_CAPTURE,"react-pages-"+width+".png")
      });
      await page.keyboard.press("Tab");
      assert(await link.evaluate(el=>el===document.activeElement));
      if (width < 1000) await link.tap();
      else await page.keyboard.press("Enter");
      await page.waitForURL(target);
      assert.deepEqual(urls, [target]);
      console.log(width, "OK");
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
