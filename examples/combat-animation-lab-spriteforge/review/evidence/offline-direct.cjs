const {chromium}=require('/opt/codex/cua_node/lib/node_modules/playwright-core');
const fs=require('node:fs');const dir=__dirname;
const {pathToFileURL}=require('node:url');
const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{
 const bin='/tmp/deepvault-daily-browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell';
 const b=await chromium.launch({executablePath:bin,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const r={version:b.version(),widths:[],requests:[],errors:[],actions:[]};
 try {
 for(const width of [390,1280]) {
  const p=await b.newPage({offline:true,viewport:{width,height:844},isMobile:width===390,hasTouch:width===390});
  p.setDefaultTimeout(6000);
  p.on('request',q=>{if(/^https?:/.test(q.url()))r.requests.push(q.url());});
  p.on('pageerror',e=>r.errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve(dir,'../../demo/dist/Combat-Lab-Offline.html')).href);
  await p.locator('.render-canvas').waitFor();console.log('render visible',width);
  const real=await p.evaluate(()=>({width:innerWidth,content:document.documentElement.scrollWidth,renderer:document.querySelector('.renderer').textContent}));
  assert.equal(real.width,width);assert.equal(real.content,width);r.widths.push(real);
  if(width===390){await p.locator('.clip-list button').nth(5).tap();await p.locator('.view-tabs button').nth(1).tap();await p.locator('.source-view img').waitFor();await p.screenshot({path:path.join(dir,'offline-mobile.png'),fullPage:true});await p.close();continue;}
  const select=p.locator('.clip-list button');const next=p.locator('[aria-label="下一格"]'),prev=p.locator('[aria-label="上一格"]');
  const asset=p.locator('.source-view img');
  await p.locator('.view-tabs button').nth(1).click();
  for(let i=0;i<10;i++){
   await select.nth(i).click();await p.locator('[aria-label="暫停播放"]').click();await p.locator('[aria-label="回到起點"]').click();
   await p.waitForFunction(()=>{const a=document.querySelector('.source-view img');return a?.complete&&a.naturalWidth===512;});
   const a=await asset.getAttribute('src');assert.ok(a.startsWith('data:image/png;base64,'));
   await next.click();
   const n=await asset.getAttribute('src');assert.ok(a!==n, 'adjacent sprite did not change for action '+i);
   await prev.click();assert.ok((await asset.getAttribute('src'))===a, 'step back did not restore sprite for action '+i);
   r.actions.push(await select.nth(i).getAttribute('aria-label'));console.log(r.actions.at(-1));
  }
  await p.locator('.view-tabs button').nth(0).click();await p.locator('[aria-label="戰鬥特效"]').click();
  assert.equal(await p.locator('[aria-label="戰鬥特效"]').getAttribute('aria-pressed'),'false');
  await p.locator('[aria-label="原創音效"]').click();await p.waitForFunction(()=>document.querySelector('[aria-label="原創音效"]').getAttribute('aria-pressed')==='true');await p.locator('[aria-label="原創音效"]').click();
  assert.equal(await p.locator('[aria-label="原創音效"]').getAttribute('aria-pressed'),'false');
  await p.locator('[aria-label="播放速度"]').selectOption('2');
  const loop=p.locator('[aria-label="循環播放"]');await loop.click();
  assert.equal(await loop.getAttribute('aria-pressed'),'false');
  const sampler=p.evaluate(async()=>{const list=[],ds=[];let last=null,old=performance.now(),start=old;await new Promise(done=>{function t(x){const s=document.querySelector('.hud-motion b')?.textContent;if(s!==last&&s)list.push(s);last=s;ds.push(x-old);old=x;if(x-start>10000||(document.querySelector('[aria-label="開始播放"]')&&x-start>3600))done();else requestAnimationFrame(t);}requestAnimationFrame(t);});ds.shift();return{list,frames:ds.length,meanFps:1000*ds.length/ds.reduce((a,b)=>a+b,0)};});
  await p.locator('.sequence').click();r.sequence=await sampler;assert.equal(new Set(r.sequence.list).size,10);assert.ok(await p.locator('[aria-label="開始播放"]').isVisible());
  assert.deepEqual(r.requests,[]);assert.deepEqual(r.errors,[]);
 }
 r.status='PASS';
 }catch(e){r.status='FAIL';r.error=e.stack;process.exitCode=1}
 finally{await b.close();fs.writeFileSync(path.join(dir,'offline-direct.json'),JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));}
})();
