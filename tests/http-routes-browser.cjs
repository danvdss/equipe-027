// Run from the checkout being measured. Only local, synthetic sessions are used.
const {chromium} = require("playwright-core");
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");
const {once} = require("node:events");
const {gzipSync} = require("node:zlib");
const mime = {".woff2":"font/woff2",".svg":"image/svg+xml",".js":"application/javascript",".css":"text/css",".html":"text/html",".json":"application/json"};
async function main() {
  if (!process.env.E027_MEASURE_REV) throw Error("Set E027_MEASURE_REV to the measured revision label.");
  const served=[];
  const server = http.createServer(async (req,res) => {
    const pathname = new URL(req.url,"http://localhost").pathname;
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    if (!/^(ot-embedded\/)?[\w.-]+\.(js|css|html|json|woff2|svg)$/.test(file)) {res.writeHead(404).end();return;}
    try {
      const content = gzipSync(await fs.readFile(file));
      res.writeHead(200, {"content-type":mime[path.extname(file)],"content-encoding":"gzip","content-length":content.length,"cache-control":"no-store"});
      res.once("finish",()=>served.push({pathname,bytes:content.length}));
      res.end(content);
    } catch {res.writeHead(404).end();}
  });
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  let browser;
  try {
    const origin = "http://127.0.0.1:"+server.address().port;
    browser = await chromium.launch({executablePath:process.env.E027_BROWSER});
    for (const width of [1440,390]) {
      const page = await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
      let cursor=served.length;
      const transferred=()=>{const entries=served.slice(cursor);cursor=served.length;return {requests:entries.length,gzipBodyBytes:entries.reduce((n,e)=>n+e.bytes,0),paths:entries.map(e=>e.pathname).sort()};};
      const errors = [];
      page.on("pageerror", error=>errors.push(error.name));
      await page.route("**/*", route => new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
      await page.addInitScript(() => {
        window.sample = {lcp:0,layoutShiftSum:0,longTasks:0,interactions:{}};
        for (const type of ["largest-contentful-paint","layout-shift","longtask","event"]) {
          new PerformanceObserver(entries => {
            for(const e of entries.getEntries()){
              if(type==="largest-contentful-paint") window.sample.lcp=e.startTime;
              if(type==="layout-shift" && !e.hadRecentInput) window.sample.layoutShiftSum+=e.value;
              if(type==="longtask") window.sample.longTasks++;
              if(type==="event" && e.interactionId) window.sample.interactions[e.interactionId]=Math.max(window.sample.interactions[e.interactionId]||0,e.duration);
            }
          }).observe({type,buffered:true,durationThreshold:16});
        }
      });
      await page.goto(origin);
      await page.waitForFunction(()=>window.sample.lcp>0, null, {timeout:10000});
      await page.mouse.click(1,1);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const login = await page.evaluate(()=>({lcpMs:window.sample.lcp,resourceTransferBytes:[...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")].reduce((s,e)=>s+e.transferSize,0)}));
      login.http=transferred();
      await page.evaluate("logged=true;render()");
      const ids = await page.locator(".main-nav [data-nav]").evaluateAll(nodes=>nodes.map(n=>n.dataset.nav));
      assert.equal(ids.length,16);
      const dashboard=transferred();
      const routes=[];
      for (const id of ids) {
        await page.coverage.startJSCoverage();
        const start=Date.now();
        await page.evaluate(id=>navigate(id),id);
        if(id==="child") await page.locator("#growth-dock").waitFor({state:"attached"});
        if(id==="occupational") await page.waitForFunction(()=>document.querySelector("#ot-embedded-root")?.firstElementChild && !document.querySelector("#ot-embedded-root > p[role=status]"));
        if(id==="rx") await page.frameLocator("#rx-frame").locator(".rx-switch").first().waitFor({state:"attached"});
        if(id==="controlados") await page.frameLocator("#controlados-frame").locator(".result-card").first().waitFor();
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const elapsed=Date.now()-start;
        if(id==="general") {
          if(width<900) await page.locator("#mobile-review").click();
          await page.locator("#output").pressSequentially("Registro ficticio.",{delay:35});
        }
        const coverage=await page.coverage.stopJSCoverage();
        const executed={};
        for(const entry of coverage.filter(e=>e.url.startsWith(origin+"/"))) {
          const file=new URL(entry.url).pathname;
          executed[file]=(executed[file]||0)+entry.functions.filter(fn=>fn.ranges[0]?.count>0).length;
        }
        routes.push({id,elapsedMs:elapsed,http:transferred(),executedFunctions:executed});
      }
      const observations=await page.evaluate(()=>{const s=window.sample;const durations=Object.values(s.interactions);return {layoutShiftSum:s.layoutShiftSum,longTasks:s.longTasks,sampledInteractions:durations.length,maxSampledInteractionMs:durations.length?Math.max(...durations):null};});
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({revision:process.env.E027_MEASURE_REV,browser:browser.version(),width,login,dashboard,routes,observations}));
      await page.close();
    }
  } finally {
    await browser?.close();
    server.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
