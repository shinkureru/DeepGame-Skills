// Optional integration probe. Requires Playwright and installed Chromium/Chromium path.
// This is a Canvas module probe, not a substitute for running the shipped demo.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const payload = await readFile(new URL('../web/fx.js', import.meta.url));
const server = createServer((request,response)=>{
  response.setHeader('Cache-Control', 'no-store');
  if (request.url === '/fx.js') {
    response.writeHead(200, {'Content-Type':'text/javascript; charset=utf-8'});
    return response.end(payload);
  }
  if (request.url === '/') {
    response.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
    return response.end('<!doctype html><html><meta charset="utf-8"><title>Combat Lab FX probe</title><canvas width="960" height="540"></canvas></html>');
  }
  response.writeHead(404);
  response.end();
});
await new Promise((ok,err)=>{server.once('error',err);server.listen(0,'127.0.0.1',ok);});
let browser;
try {
  browser=await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {}),
    args:['--no-sandbox','--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width:960,height:540}});
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  const probe=await page.evaluate(async()=>{
    const {drawEffects}=await import('/fx.js');
    const canvas=document.querySelector('canvas');
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const base = {
      action:'hit3', progress:8/17, hitProgress:8/17, actorX:590, actorY:424, targetX:739,targetY:436,
      contactX:727,contactY:380,enabled:true,
      bladeTrack:[
        {guard:[605,336],tip:[670,273]},
        {guard:[620,332],tip:[701,312]},
        {guard:[632,345],tip:[727,379]},
      ],
    };
    const reset=()=>ctx.clearRect(0,0,960,540);
    function check(input,layer) {
      reset();
      drawEffects(ctx,input,layer);
      const d=ctx.getImageData(0,0,960,540).data;
      let count=0, x0=960, y0=540, x1=-1, y1=-1, sum=0;
      for(let i=3;i<d.length;i+=4) if(d[i]>0){
        const k=(i-3)/4, x=k%960,y=Math.floor(k/960);
        count++; x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y);
        sum = ((Math.imul(sum,16777619) ^ (d[i]+k)) >>> 0);
      }
      return {count,bounds: count>0 ? [x0,y0,x1,y1] : [], checksum: sum};
    }
    const out = {
      off:check({...base,enabled:false}),
      before:check({...base,progress:8/17-0.001},'over'),
      under:check(base,'under'),
      contact:check(base,'over'),
      reduced:check({...base,reducedMotion:true},'all'),
      replay:check(base,'over'),
    };
    reset();
    ctx.lineCap='square';
    ctx.globalAlpha=0.4;
    ctx.globalCompositeOperation='destination-over';
    drawEffects(ctx,base);
    out.restored=ctx.lineCap==='square' && Math.abs(ctx.globalAlpha-0.4)<1e-5 &&
      ctx.globalCompositeOperation==='destination-over';
    out.ua=navigator.userAgent;
    return out;
  });
  assert.equal(probe.off.count,0);
  assert.equal(probe.before.count,0);
  assert.ok(probe.under.count>50 && probe.under.count<3200, JSON.stringify(probe.under));
  assert.ok(probe.contact.count>15 && probe.contact.count<500, JSON.stringify(probe.contact));
  assert.deepEqual(probe.replay,probe.contact);
  assert.ok(probe.reduced.count>0 && probe.reduced.count<probe.contact.count);
  assert.ok(probe.restored);
  console.log(JSON.stringify({status:'PASS',scope:'Real headless Chromium Canvas test fixture, not full demo/GPU/FPS',...probe},null,2));
} finally {
  await browser?.close();
  await new Promise(ok=>server.close(ok));
}
