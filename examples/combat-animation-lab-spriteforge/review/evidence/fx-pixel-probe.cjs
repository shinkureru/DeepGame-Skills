const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const {chromium}=require('/opt/codex/cua_node/lib/node_modules/playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const r={status:'RUN',errors:[],externalRequests:[]};
 const b=await chromium.launch({executablePath:'/tmp/deepvault-daily-browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-gpu']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:800,height:780}});
  p.setDefaultTimeout(8000);p.on('pageerror',e=>r.errors.push(e.message));p.on('request',q=>{if(/^https?:/.test(q.url()))r.externalRequests.push(q.url());});
  const u=pathToFileURL(path.resolve(__dirname,'../../demo/dist/Combat-Lab-Offline.html'));u.searchParams.set('capture','1');
  await p.goto(u.href);await p.waitForFunction(()=>window.__FORGE_CAPTURE__?.snapshot()?.duration);
  const countFx=()=>p.locator('.fx-layer').evaluate(el=>{const d=el.getContext('2d').getImageData(0,0,el.width,el.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;});
  await p.evaluate(()=>window.__FORGE_CAPTURE__.seek(5120));
  const snap=()=>p.evaluate(()=>{const {frame,time,duration}=window.__FORGE_CAPTURE__.snapshot();return {action:frame.action,file:frame.file,time,duration};});
  r.frameOn=await snap();r.fxPixelsOn=await countFx();assert.ok(r.fxPixelsOn>100);
  await p.screenshot({path:path.join(__dirname,'offline-ultimate.png')});
  await p.locator('[aria-label="戰鬥特效"]').click();
  await p.waitForFunction(()=>{const el=document.querySelector('.fx-layer');const d=el.getContext('2d').getImageData(0,0,el.width,el.height).data;return !d.some((v,i)=>(i%4===3)&&v);});
  r.frameOff=await snap();r.fxPixelsOff=await countFx();assert.equal(r.frameOn.file,r.frameOff.file);assert.equal(r.fxPixelsOff,0);
  await p.screenshot({path:path.join(__dirname,'offline-ultimate-vfx-off.png')});
  const loop=p.locator('[aria-label="循環播放"]');
  await p.evaluate(()=>{const w=window.__FORGE_CAPTURE__;w.seek(w.duration()-75);});await p.locator('[aria-label="開始播放"]').click();
  await p.waitForFunction(()=>window.__FORGE_CAPTURE__.snapshot().time<1000);await p.locator('[aria-label="暫停播放"]').click();
  r.loopWrapped=await snap();
  await loop.click();
  await p.evaluate(()=>{const w=window.__FORGE_CAPTURE__;w.seek(w.duration()-85);});await p.locator('[aria-label="開始播放"]').click();await p.locator('[aria-label="開始播放"]').waitFor();
  r.loopOffStops=await snap();assert.ok(r.loopOffStops.time>r.loopOffStops.duration-1);
  r.status='PASS';
 }catch(e){r.status='FAIL';r.error=e.stack;process.exitCode=1;}finally{await b.close();fs.writeFileSync(path.join(__dirname,'fx-pixel-review.json'),JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));}
})();
