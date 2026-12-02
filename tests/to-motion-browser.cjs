// Compare normal motion with the user's pause control in the shipped TO module.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");

async function observe(page, session) {
  const metrics = async () => Object.fromEntries((await session.send("Performance.getMetrics")).metrics.map(m => [m.name,m.value]));
  const before = await metrics();
  const sample = await page.evaluate(async () => {
    const host = document.querySelector(".projeto-to-host");
    const animations = host.shadowRoot.getAnimations().filter(a => a.effect?.target?.closest(".particle-brand"));
    const start = performance.now();
    const frames = [];
    let last = start;
    while (last - start < 1500) {
      const tick = await new Promise(requestAnimationFrame);
      if (tick > last) frames.push(tick-last);
      last = tick;
    }
    frames.sort((a,b)=>a-b);
    return {elapsedMs:Math.round(last-start),frames:frames.length,p95FrameMs:+frames[Math.floor(frames.length*.95)].toFixed(2),
      running:animations.filter(a=>a.playState==="running").length,pausedAnimations:animations.filter(a=>a.playState==="paused").length};
  });
  const after = await metrics();
  return {...sample,mainThreadTaskMs:Math.round((after.TaskDuration-before.TaskDuration)*1000)};
}
async function check(browser,width) {
  const page = await browser.newPage({viewport:{width,height:900},reducedMotion:"no-preference"});
  try {
    await page.route("**/*",r=>{
      const u=new URL(r.request().url());
      return u.hostname==="equipe.test"?r.fulfill({path:path.join(process.cwd(),u.pathname.slice(1)||"index.html")}):r.abort();
    });
    await page.goto("http://equipe.test");
    await page.evaluate('logged=true;render();navigate("occupational")');
    const button=page.locator(".projeto-to-host .brand-motion");
    await button.scrollIntoViewIfNeeded();
    const session=await page.context().newCDPSession(page);
    await session.send("Performance.enable");
    const initial=await observe(page,session);
    if(process.env.E027_MOTION_BASELINE==="1") assert.ok(initial.running>0);
    else assert.equal(initial.running,0);
    const observations=[];
    for(let round=0;round<3;round++){
      for(const paused of (round===1?[true,false]:[false,true])){
        if((await button.getAttribute("aria-pressed")==="true")!==paused) await button.press("Enter");
        const sample=await observe(page,session);
        if(paused) assert.equal(sample.running,0);
        else assert.ok(sample.running>0);
        observations.push({round:round+1,paused,...sample});
      }
    }
    if(await button.getAttribute("aria-pressed")==="true") await button.press("Enter");
    await page.emulateMedia({reducedMotion:"reduce"});
    const reduced=await observe(page,session);
    assert.equal(reduced.running,0);
    await page.evaluate('navigate("home")');
    assert.equal(await page.locator(".projeto-to-host").count(),0);
    console.log(JSON.stringify({browser:browser.version(),width,initial,observations,reduced}));
  } finally {await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.E027_BROWSER});
  try {for(const width of [390,1440])await check(browser,width);}
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
