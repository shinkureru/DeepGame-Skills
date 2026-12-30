/** Record genuine continuously composited game frames (not still-image effects or a title-card video). */
import {mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {launch,waitReady} from './browser-kit.mjs';
import {parseManifest,timeline} from '../src/timeline.ts';
import {cuesFor} from '../src/cues.ts';
import {effect} from '../src/audio.ts';

const base=process.argv[2]??'http://127.0.0.1:4173/';
const out=resolve(process.argv[3]??'.test-output/film');
const manifest=parseManifest(JSON.parse(await readFile(resolve(process.argv[4]??'public/assets/actor/manifest.json'),'utf8')));
const frames=join(out,'frames');await mkdir(frames,{recursive:true});
const fps=24,simulation=timeline(manifest,'showcase'),duration=simulation.duration/1000, count=Math.ceil(duration*fps),hz=44100;
const browser=await launch();
try{
 let page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 await page.goto(base+'?capture=1&stageOnly=1'); await waitReady(page);
 await page.waitForFunction(()=>window.__FORGE_CAPTURE__?.duration()>0);
 for(let f=0;f<count;f++){
  await page.evaluate(t=>window.__FORGE_CAPTURE__.seek(t),f*1000/fps);
  await page.screenshot({path:join(frames,String(f).padStart(5,'0')+'.jpg'),type:'jpeg',quality:95,animations:'disabled'});
 }
}finally{await browser.close()}
const length=Math.ceil(count*hz/fps),L=new Float32Array(length),R=new Float32Array(length);
for(const e of cuesFor(manifest,simulation)){
 const start=Math.round(e.time*hz/1000),fx=effect(hz,e.kind,0x3a4921+e.kind.length*3851+e.variant%3*2963);
 const pan=(e.sample.x/1280-.5)*.8;
 for(let i=0;i<fx.length&&start+i<length;i++){L[start+i]+=fx[i]*.55*(1-pan);R[start+i]+=fx[i]*.55*(1+pan)}
}
const wave=Buffer.alloc(44+length*4);wave.write('RIFF',0);wave.writeUInt32LE(wave.length-8,4);
wave.write('WAVEfmt ',8);wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(2,22);
wave.writeUInt32LE(hz,24);wave.writeUInt32LE(hz*4,28);wave.writeUInt16LE(4,32);wave.writeUInt16LE(16,34);
wave.write('data',36);wave.writeUInt32LE(length*4,40);
for(let i=0;i<length;i++){wave.writeInt16LE(Math.round(32750*Math.tanh(L[i])),44+i*4);wave.writeInt16LE(Math.round(32750*Math.tanh(R[i])),46+i*4)}
const audio=join(out,'original-impact-mix.wav');await writeFile(audio,wave);
const file=join(out,'DeepGame-Sprite-Forge-Combat.mp4');
const result=spawnSync('ffmpeg',['-y','-loglevel','error','-framerate','24','-i',join(frames,'%05d.jpg'),'-i',audio,'-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',file],{stdio:'inherit'});
if(result.status!==0)throw Error('FFmpeg rendering failed');
await writeFile(join(out,'film-evidence.json'),JSON.stringify({browser:await browser.version(),frames:count,fps,durationSeconds:count/fps,renderer:'actual app canvas through Chromium',audio:'synchronized original procedural Web Audio sound-effect algorithm re-rendered to stereo WAV; no music'}));
await rm(frames,{recursive:true,force:true});
console.log(file);
