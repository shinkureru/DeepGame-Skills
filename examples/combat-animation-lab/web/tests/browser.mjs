import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=process.env.LAB_OUTPUT??'../../work/browser-evidence';
const url=process.env.LAB_URL??'http://127.0.0.1:4179/?lab=qa';
const representativeAtlas=process.env.LAB_QA_ATLAS;
const browser=await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),
  headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
});
await fs.mkdir(output,{recursive:true});
let results=[];const keep=(a,b)=>results.push({check:a,status:'PASS',detail:b});
let errors=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:940},deviceScaleFactor:1});
  page.on('pageerror',err=>errors.push(String(err)));let network=[];
  page.on('request',req=>network.push(req.url()));
  if(representativeAtlas)await page.route('**/assets/character/atlas.png',r=>r.fulfill({path:representativeAtlas,contentType:'image/png'}));
  await page.goto(url,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>!!window.lab,{timeout:20000});
  const shot=async (name)=>page.screenshot({path:path.join(output,name),animations:'disabled'});
  const get=()=>page.evaluate(()=>window.lab.snapshot());
  const seek=(selection,frame)=>page.evaluate(([selection,frame])=>window.lab.seek(selection,frame),[selection,frame]);
  const img=()=>page.locator('#combat-stage').evaluate(c=>c.toDataURL());
  const button=(s)=>page.getByTestId(s);
  assert.equal((await get()).total,136);
  assert.equal((await get()).sampleFps,24);
  await shot('desktop-initial.png');
  keep('desktop start','136 source samples; 9 clips; 24 fps raster sampling');
  for(const a of ['idle','charge','dash','hit1','hit2','hit3','recover','backstep','return']){
    await button('action-'+a).click();
    assert.equal((await get()).action,a);assert.equal((await get()).frame,0);
    await button('step-next').click();assert.equal((await get()).frame,1);
    await button('step-prev').click();assert.equal((await get()).frame,0);
  }
  keep('single clips and frame stepping','Each of the 9 action buttons and next/previous frame verified');
  await seek('combo',32);
  assert.equal((await get()).hitCount,1);
  const enabled=await img();
  await shot('desktop-impact.png');
  await button('fx').click();
  const disabled=await img();
  assert.notEqual(enabled,disabled);
  assert.equal((await get()).frame,32);assert.equal((await get()).hitCount,1);
  await shot('desktop-motion-without-fx.png');
  await button('fx').click();
  for(const [f,k] of [[31,0],[32,1],[44,1],[45,2],[61,2],[62,3]]) {
    await seek('combo',f);assert.equal((await get()).hitCount,k);
  }
  keep('impact timing and separate FX','hits 32/45/62; disabling overlay changes pixels, not frame or Hit count');
  await seek('combo',62);
  await shot('desktop-finisher.png');
  await button('speed').selectOption('2');
  await button('combo').click();
  await page.waitForFunction(()=>window.lab.snapshot().playing&&window.lab.snapshot().frame>14);
  await button('play').click();
  const frozen=(await get()).frame;
  await page.waitForTimeout(250);assert.equal((await get()).frame,frozen);
  await button('reset').click();assert.equal((await get()).frame,0);
  await seek('combo',0);
  await page.locator('h1').click();await page.keyboard.press('ArrowRight');assert.equal((await get()).frame,1);
  await page.keyboard.press('ArrowLeft');assert.equal((await get()).frame,0);
  await page.keyboard.press('Space');await page.waitForFunction(()=>window.lab.snapshot().frame>1);
  await page.keyboard.press('Space');assert.equal((await get()).playing,false);
  keep('transport controls','2×, combo play, pause, first frame and keyboard arrows/Space');
  await page.evaluate(()=>window.lab.settings({loop:true,rate:2}));
  await seek('idle',19);await button('play').click();
  await page.waitForFunction(()=>window.lab.snapshot().frame<19 && window.lab.snapshot().playing);
  await button('play').click();await page.evaluate(()=>window.lab.settings({loop:false,rate:1}));
  keep('loop','Short Idle clip wraps without switching actions');
  await button('sound').click();
  await page.waitForFunction(()=>window.lab.snapshot().audioReady,{timeout:15000});
  await seek('combo',0);
  await button('combo').click();await page.waitForFunction(()=>window.lab.snapshot().frame>=70);
  const stats=await get();
  assert.ok(stats.fps>0);assert.ok(stats.ms>0);
  keep('runtime and audio','Actual Chromium playback ~'+stats.fps+' RAF fps and '+stats.ms.toFixed(2)+' ms mean Canvas dispatch; RAF P50/P95 '+stats.rafP50.toFixed(1)+'/'+stats.rafP95.toFixed(1)+' ms; dispatch P50/P95 '+stats.drawP50.toFixed(2)+'/'+stats.drawP95.toFixed(2)+' ms; Web Audio decoded');
  await page.waitForFunction(()=>!window.lab.snapshot().playing,{timeout:15000});
  assert.equal((await get()).frame,135);
  assert.equal((await get()).hitCount,3);
  await button('sound').click();
  await page.setViewportSize({width:390,height:844});
  await seek('combo',14);await shot('mobile-390.png');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  const mobile=await page.locator('[data-testid=combo]').boundingBox();
  assert.ok(mobile.width>120);
  keep('responsive 390 px','Actual Chromium portrait viewport no horizontal overflow');
  assert.deepEqual(errors,[]);
  assert.equal(network.filter(x=>!x.startsWith('data:')&&!x.startsWith('file:')&&!x.startsWith('http://127.0.0.1:')).length,0);
  keep('isolation','No external requests or page errors');
  const out={mode:representativeAtlas?'representative source atlas integration preview':'final project atlas',url,results,browser:browser.version(),viewport:'1440×940 + 390×844'};
  await fs.writeFile(path.join(output,'browser-results.json'),JSON.stringify(out,null,2)+'\n');
  console.log(JSON.stringify(out,null,2));
} finally { await browser.close(); }
