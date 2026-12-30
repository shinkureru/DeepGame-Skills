/* Capture actual rendered Canvas frames from the QA-only deterministic seek path.
 * Usage: PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_BIN=/path/to/chromium
 * node docs/capture-demo.cjs http://127.0.0.1:4173/ <output-dir>
 * No remote service, no synthetic replacement images. */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [url, outDir] = process.argv.slice(2);
if (!url || !outDir) throw Error('URL and output directory required');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname,'../web/assets/character/manifest.json')));
const total = Object.values(manifest.clips).reduce((n,c)=>n+c.count,0);
const prelude=manifest.clips.idle.count;
fs.mkdirSync(outDir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1440,height:960},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+(url.includes('?')?'&':'?')+'lab=qa',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>typeof window.lab?.seek==='function',{timeout:30000});
 const stage=page.locator('#combat-stage');
 await stage.waitFor({state:'visible'});
 const started=Date.now();
 const measured=[];
 for(let i=0;i<total+prelude;i++){
   await page.evaluate(({i,prelude})=>i<prelude?window.lab.seek('idle',i):window.lab.seek('combo',i-prelude),{i,prelude});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const data=await stage.evaluate(c=>c.toDataURL('image/png').split(',')[1]);
   fs.writeFileSync(path.join(outDir,`frame-${String(i).padStart(4,'0')}.png`),Buffer.from(data,'base64'));
 }
 await page.evaluate(()=>window.lab.seek('combo',0));
 await page.screenshot({path:path.join(outDir,'demo-ui.png'),fullPage:true,animations:'disabled'});
 fs.writeFileSync(path.join(outDir,'capture.json'),JSON.stringify({frames:total+prelude,prelude,comboFrames:total,fps:manifest.fps,wallMs:Date.now()-started,errors,canvas:await stage.evaluate(e=>({width:e.width,height:e.height})),note:'Deterministic seek screenshots; capture elapsed time is not playback FPS.'},null,2));
 await browser.close();
 if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
