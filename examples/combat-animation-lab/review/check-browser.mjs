/* Independent functional test through the actual portable production DOM.
   Run from review/: CHROMIUM_EXECUTABLE=... PLAYWRIGHT_MODULE=... node check-browser.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,
  args:['--no-sandbox','--disable-dev-shm-usage']});
const out = { browser:browser.version(), checks:[], requests:[], errors:[], stats:{} };
const found=(name,detail)=>out.checks.push({name,detail});
const image=async (page, filename)=>fs.writeFile(filename,Buffer.from((await page.locator('canvas').evaluate(c=>c.toDataURL())).split(',')[1],'base64'));
try {
  const page=await browser.newPage({viewport:{width:1440,height:940},deviceScaleFactor:1,offline:true});
  page.on('pageerror',e=>out.errors.push(e.message));
  page.on('request',r=>{
    const url=new URL(r.url()); if(!['data:','file:'].includes(url.protocol))out.requests.push(url.origin);
  });
  await page.addInitScript(()=>{
    window.audioCalls = [];
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(...args){
      window.audioCalls.push({length:this.buffer?.length,offset:performance.now()});
      return original.apply(this,args);
    };
  });
  const url=pathToFileURL(path.resolve('../web/dist/Combat-Animation-Lab-1.0.html')).href;
  await page.goto(url+'?lab=qa');
  await page.locator('main[data-ready=true]').waitFor();
  assert.equal(await page.evaluate(()=>window.lab),undefined);
  assert.equal(await page.getByTestId('sound').getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>window.audioCalls.length),0);
  found('Offline portable bootstrap','Loaded from file:// in offline context; no QA hook even with query; default muted.');
  const w=page.getByTestId.bind(page);
  const idx=()=>page.locator('canvas').getAttribute('data-frame').then(Number);
  const action=()=>page.locator('canvas').getAttribute('data-action');
  const hit=()=>w('hit-count').innerText().then(Number);
  for(const [name,n] of Object.entries({idle:24,charge:16,dash:10,hit1:14,hit2:14,hit3:18,recover:16,backstep:12,return:12})){
    await w('action-'+name).click();
    assert.equal(await idx(),0); assert.equal(await action(),name); assert.equal(Number(await w('scrubber').getAttribute('max')),n-1);
    await w('step-next').click();assert.equal(await idx(),1);await w('step-prev').click();assert.equal(await idx(),0);
    await w('scrubber').fill(String(n-1));assert.equal(await idx(),n-1);
    await w('reset').click();assert.equal(await idx(),0);
  }
  found('All nine actions','Selection/step/last-frame seek/reset via user controls had expected frame counts.');
  await w('combo').click(); await w('play').click();
  assert.equal(Number(await w('scrubber').getAttribute('max')),135);
  let lastHit;
  for(const [f,h] of [[31,0],[32,1],[44,1],[45,2],[61,2],[62,3],[111,3],[112,3],[135,3]]){
    await w('scrubber').fill(String(f));assert.equal(await hit(),h);
    if([32,45,62].includes(f)){
      await image(page,'contact-'+h+'-fx.png');
      const on=await page.locator('canvas').evaluate(c=>c.toDataURL());
      await w('fx').click();assert.equal(await idx(),f);assert.equal(await hit(),h);
      const off=await page.locator('canvas').evaluate(c=>c.toDataURL());
      assert.notEqual(on,off);await image(page,'contact-'+h+'-clean.png');await w('fx').click();
      lastHit=f;
    }
  }
  found('Contacts and layer isolation','Hit count steps at 32/45/62 of the 136-frame combo. User FX toggle changes pixels but not frame/marker.');
  await w('sound').click();
  await w('speed').selectOption('2');
  await w('combo').click();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.frame>=10);
  const fastStart=Date.now();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.frame>=80);
  const fast=Date.now()-fastStart;
  await w('play').click();const paused=await idx();await page.waitForTimeout(200);assert.equal(await idx(),paused);
  await w('speed').selectOption('1');
  await w('combo').click();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.frame>=10);
  const normalStart=Date.now();
  await page.waitForFunction(()=>document.querySelector('canvas').dataset.frame>=80);
  const normal=Date.now()-normalStart;
  assert.ok(normal>fast*1.5);
  await page.waitForFunction(()=>document.querySelector('[data-testid=play]').getAttribute('aria-label')==='播放'&&document.querySelector('canvas').dataset.frame==='135');
  assert.equal(await hit(),3);
  const sounds=await page.evaluate(()=>window.audioCalls);
  assert.ok(sounds.length>=10);assert.ok(sounds.every(s=>s.length>1000));
  await w('sound').click();
  await w('action-idle').click();
  await w('loop').click();
  assert.equal(await w('loop').getAttribute('aria-pressed'),'true');
  await w('scrubber').fill('22');await w('play').click();
  await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.frame)<22);
  await w('play').click();await w('loop').click();
  assert.equal((await page.evaluate(()=>window.audioCalls)).length,sounds.length);
  found('Play/stop/loop/speeds/audio','Real gesture decoded and scheduled '+sounds.length+' source starts; mute prevented new starts. Frame-10-to-80 wall times '+fast+'ms (2×) / '+normal+'ms (1×).');
  await page.evaluate(()=>document.activeElement.blur());
  await page.keyboard.press('Home');assert.equal(await idx(),0);
  await page.keyboard.press('ArrowRight');assert.equal(await idx(),1);
  await page.keyboard.press('ArrowLeft');assert.equal(await idx(),0);
  await page.keyboard.press('Space');await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.frame)>1);
  await page.keyboard.press('Space');
  assert.equal(await w('play').getAttribute('aria-label'),'播放');
  found('Navigation keyboard','Home, arrows and Space work without stealing focused native controls.');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.ok((await w('combo').boundingBox()).width>=120);
  await page.screenshot({path:'portrait.png',fullPage:true});
  found('390×844 viewport','No horizontal overflow, combo button reachable. Physical devices not tested.');
  await page.setViewportSize({width:1440,height:940});
  await w('loop').click();await w('combo').click();
  for(const fxOn of [true,false]){
    if(!fxOn)await w('fx').click();
    const prof=await page.evaluate(async()=>{
      const stamps=[];let ct=0,prior='';
      const canvas=document.querySelector('canvas');
      await new Promise(resolve=>{function tick(t){stamps.push(t);const v=canvas.dataset.frame;
        if(v!==prior)++ct;prior=v;
        if(stamps.length>1&&t-stamps[0]>=3500)resolve();
        else requestAnimationFrame(tick);
      } requestAnimationFrame(tick);});
      const d=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b);
      return {rate:Number(((stamps.length-1)*1000/(stamps.at(-1)-stamps[0])).toFixed(2)),
        rafP50:Number(d[Math.floor(d.length*.50)].toFixed(2)),rafP95:Number(d[Math.floor(d.length*.95)].toFixed(2)),
        frameChanges:ct,intervals:d.length,uiFps:document.querySelector('[data-testid=fps]').innerText};
    });
    out.stats[fxOn?'withFx':'withoutFx']=prof;
  }
  await page.close();
  assert.deepEqual(out.errors,[]);assert.deepEqual(out.requests,[]);
} catch(error){out.failure=String(error);process.exitCode=1;}
finally { await browser.close();await fs.writeFile('independent-browser.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2)); }
