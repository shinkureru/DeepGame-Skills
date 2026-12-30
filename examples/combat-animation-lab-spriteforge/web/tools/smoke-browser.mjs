/** Real local browser verification. Provide PLAYWRIGHT_CORE_PATH & CHROME_BIN if not in PATH. */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch,waitReady} from './browser-kit.mjs';

const out=resolve(process.argv[3]??'.test-output/actual-browser');
const screenshot=async (page,name)=>{if(process.env.SAVE_SCREENSHOTS!=='0')await page.screenshot({path:out+'/'+name,fullPage:true,timeout:90000})};
const base=process.argv[2]??'http://127.0.0.1:4173/';
const rendererArg=process.env.FORGE_RENDERER?'&renderer='+encodeURIComponent(process.env.FORGE_RENDERER):'';
await mkdir(out,{recursive:true});
const browser=await launch();
const failures=[],browserErrors=[];
const probes=[];
let standalone=null;
const events=[];
function observe(p) {
 p.on('request',r=>{const u=r.url();if(/^https?:/i.test(u)&&!u.startsWith(base))failures.push(u)});
 p.on('pageerror',error=>browserErrors.push(error.message));
}
try{
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:width===1280?900:844},deviceScaleFactor:1});
  observe(page);await page.goto(base+'?capture=1'+rendererArg,{waitUntil:'load'});await waitReady(page);
  await page.waitForFunction(()=>typeof window.__FORGE_CAPTURE__?.seek==='function');
  await page.evaluate(()=>window.__FORGE_CAPTURE__.seek(800));
  await page.waitForTimeout(100);
  const fit=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  assert.equal(fit,true,'document overflow at '+width);
  const renderer=await page.locator('.renderer').textContent();
  await screenshot(page,width+'-stage.png');
  if(width===1280){
   await page.evaluate(()=>window.__FORGE_CAPTURE__.seek(Math.min(window.__FORGE_CAPTURE__.duration()-10,5120)));
   await screenshot(page,'cinematic-ultimate.png');
   const clipButtons=page.locator('.clip-list button');
   assert.equal(await clipButtons.count(),10);
   for(let id=0;id<10;id++){
    await clipButtons.nth(id).click();
    await page.waitForFunction(i=>{const a=['idle','charge','dash','attack','combo','jumpHeavy','ultimate','recover','backstep','hurt'];return window.__FORGE_CAPTURE__?.snapshot()?.frame.action===a[i];},id);
    await page.getByRole('button',{name:'暫停播放'}).click();
    await page.getByRole('button',{name:'回到起點'}).click();
    const before=await page.evaluate(()=>window.__FORGE_CAPTURE__.snapshot().frame.file);
    await page.getByRole('button',{name:'下一格'}).click();
    const after=await page.evaluate(()=>window.__FORGE_CAPTURE__.snapshot().frame.file);
    assert.notEqual(before,after,'no new pose for clip '+id);
    await page.getByRole('button',{name:'上一格'}).click();
    assert.equal(await page.evaluate(()=>window.__FORGE_CAPTURE__.snapshot().frame.file),before);
   }
   await page.getByRole('button',{name:'原始格'}).click();
   const img=page.locator('.source-view img');
   assert.ok(await img.isVisible());
   assert.equal(await img.evaluate(i=>i.complete&&i.naturalWidth===512),true);
   await screenshot(page,'source-preview.png');
   await page.getByRole('button',{name:'戰鬥舞台'}).click();
   await page.getByLabel('播放速度').selectOption('1.5');
   assert.equal(await page.getByLabel('播放速度').inputValue(),'1.5');
   await page.getByRole('button',{name:'戰鬥特效'}).click();
   assert.equal(await page.getByRole('button',{name:'戰鬥特效'}).getAttribute('aria-pressed'),'false');
   await page.getByRole('button',{name:'戰鬥特效'}).click();
   await page.getByRole('button',{name:'原創音效'}).click();
   await page.waitForFunction(()=>document.querySelector('[aria-label="原創音效"]')?.getAttribute('aria-pressed')==='true');
   await page.getByRole('button',{name:'循環播放'}).click();
   assert.equal(await page.getByRole('button',{name:'循環播放'}).getAttribute('aria-pressed'),'false');
   await page.getByRole('button',{name:'循環播放'}).click();
   await page.getByLabel('播放速度').selectOption('1');
   await page.getByRole('button',{name:'完整戰鬥演示'}).click();
   const metric=await page.evaluate(async()=>{
      const start=performance.now(),ds=[]; let prev=start;
      await new Promise(resolve=>{function tick(now){ds.push(now-prev);prev=now;if(now-start>7900)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)});
      ds.shift();ds.sort((a,b)=>a-b);
      const q=(p)=>Number(ds[Math.min(ds.length-1,Math.floor(p*ds.length))].toFixed(2));
      const mean=ds.reduce((a,b)=>a+b,0)/ds.length;
      return {samples:ds.length,fpsMean:Number((1000/mean).toFixed(2)),p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99),maxMs:q(1)};
   });
   events.push({renderer,configuration:'Chromium headless, shared host; software rasterizer only, audio/VFX enabled, 1280×900 page; no screenshots during metric capture', ...metric});
  }
  probes.push({widthPixels:width,renderer,documentFits:true});
  await page.close();
 }
 if(process.env.OFFLINE_HTML){
  const page=await browser.newPage({viewport:{width:1260,height:870}});
  observe(page);await page.goto(pathToFileURL(resolve(process.env.OFFLINE_HTML)).href);await waitReady(page);
  assert.ok(await page.getByRole('button',{name:'完整戰鬥演示'}).isEnabled());standalone='PASS file://, no local server';
  await page.close();
 }
 assert.equal(browserErrors.length,0,browserErrors.join('\n'));
 assert.equal(failures.length,0,failures.join('\n'));
 const result={status:'PASS',chrome:await browser.version(),probes,interaction:'10 clips, stepping both ways, both view tabs, speed, VFX/audio toggles and loop',metrics:events,standalone,externalRequests:failures,errors:browserErrors};
 await writeFile(out+'/report.json',JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result,null,2));
}finally{await browser.close()}
