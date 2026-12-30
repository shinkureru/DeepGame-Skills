import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'
const basedir=dirname(fileURLToPath(import.meta.url))
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.DEEPGAME_PLAYWRIGHT_CORE || 'playwright-core')
const serve=new Map([['/', ['preview.html','text/html; charset=utf-8']],['/vfx.js',['vfx.js','text/javascript']]])
const server=createServer(async (req,res)=>{
  const info=serve.get(req.url)
  if(!info){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':info[1], 'cache-control':'no-store'}).end(await readFile(join(basedir,info[0])))
})
let browser
try {
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 browser=await chromium.launch({executablePath: process.env.DEEPGAME_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 const page=await browser.newPage({viewport:{width:1360,height:860},deviceScaleFactor:1})
 await page.goto(`http://127.0.0.1:${server.address().port}/`)
 await page.waitForFunction(()=>window.ready)
 const report=await page.evaluate(()=>{
  const cv=Object.assign(document.createElement('canvas'),{width:780,height:430})
  const c=cv.getContext('2d',{willReadFrequently:true})
  const draw=window.drawVfx, kinds=window.kinds
  const stats=()=> {
    const p=c.getImageData(0,0,cv.width,cv.height).data
    let visible=0, opaque=0, alpha=0, checksum=2166136261
    for(let i=3;i<p.length;i+=4){
      if(p[i])visible++
      if(p[i]>=245)opaque++
      alpha+=p[i]
      checksum=Math.imul(checksum^p[i-3],16777619)
      checksum=Math.imul(checksum^p[i-2],16777619)
      checksum=Math.imul(checksum^p[i-1],16777619)
      checksum=Math.imul(checksum^p[i],16777619)
    }
    return {visible,opaque,alpha,checksum:checksum>>>0}
  }
  const cue=(kind,t,seed=417,facing=1)=>({kind,progress:t,x:355,y:210,scale:1,seed,variant:2,facing})
  const trials=kinds.map(kind=>{
    function run(p,seed,face,options){c.clearRect(0,0,cv.width,cv.height);draw(c,cue(kind,p,seed,face),options);return stats()}
    const a=run(.36),b=run(.36),advanced=run(.57),seedVariant=run(.36,418),mirrored=run(.36,417,-1), reduced=run(.36,417,1,{reducedMotion:true})
    return {kind,visible:a.visible,opaque:a.opaque,
      deterministic:a.checksum===b.checksum, animated:a.checksum!==advanced.checksum, seeded:a.checksum!==seedVariant.checksum,
      facingChanges:a.checksum!==mirrored.checksum, alphaReduction:(1-reduced.alpha/a.alpha),
      noEffectAtEnd:run(1).visible===0}
  })
  c.clearRect(0,0,cv.width,cv.height)
  draw(c,cue('slash',NaN));draw(c,{...cue('slash',.2),scale:Infinity});draw(c,cue('__proto__',.5))
  const invalidIgnored=stats().visible===0
  c.globalAlpha=.43;c.globalCompositeOperation='multiply';c.lineWidth=3.1;c.translate(3,5)
  draw(c,cue('ultimate',.39))
  const tr=c.getTransform();const state={alpha:c.globalAlpha,mode:c.globalCompositeOperation,lineWidth:c.lineWidth,e:tr.e,f:tr.f}
  const contextRestored=Math.abs(c.globalAlpha-.43)<.0001&&c.globalCompositeOperation==='multiply'&&Math.abs(c.lineWidth-3.1)<.00001&&tr.e===3&&tr.f===5
  // Exercise 3 overlapping cues at every sampling point. CPU submission + one
  // pixel synchronization is not screen refresh / full-game FPS.
  const bench=(quality, ratio=1)=>{
   const perfCanvas=Object.assign(document.createElement('canvas'),{width:Math.round(1280*ratio),height:Math.round(720*ratio)})
   const pctx=perfCanvas.getContext('2d',{willReadFrequently:true})
   pctx.scale(ratio,ratio)
   const timings=[]
   for(let i=0;i<100;i++){
     const t=performance.now(), progress=.24+(i%51)/100
     pctx.clearRect(0,0,1280,720)
     draw(pctx,{...cue('ultimate',progress),x:400,y:375,scale:1.1},{quality})
     draw(pctx,{...cue('impact',progress),x:763,y:410},{quality})
     draw(pctx,{...cue('slash',progress),x:530,y:420},{quality})
     // Synchronizing a pixel measures execution, not deferred API calls alone.
     pctx.getImageData(Math.floor(700*ratio),Math.floor(390*ratio),1,1)
     if(i>11)timings.push(performance.now()-t)
   }
   timings.sort((a,b)=>a-b)
   return {width:perfCanvas.width,height:perfCanvas.height,samples:timings.length,p50Ms:timings[Math.floor(timings.length*.5)],p95Ms:timings[Math.floor(timings.length*.95)],maxMs:timings.at(-1)}
  }
  return {trials,invalidIgnored,contextRestored,state,bench:{high:bench('high'),low:bench('low'),lowOverlay625:bench('low',.625)},browser:navigator.userAgent}
 })
 assert.equal(report.trials.length,9)
 report.trials.forEach(t=>{
   assert(t.visible>300&&t.opaque<t.visible*.22,`${t.kind}: drawn footprint/opacity`)
   assert(t.deterministic&&t.animated&&t.seeded&&t.facingChanges&&t.noEffectAtEnd,`${t.kind}: selected invariant`)
   assert(t.alphaReduction>.32,`${t.kind}: reduced cue alpha budget`)
 })
 assert(report.invalidIgnored&&report.contextRestored,JSON.stringify(report.state))
 await page.screenshot({path:join(basedir,'vfx-plates.png'),fullPage:true})
 await writeFile(join(basedir,'vfx-checks.json'),JSON.stringify(report,null,2)+'\n')
 console.log(JSON.stringify(report,null,2))
} finally { await browser?.close(); server.close() }
