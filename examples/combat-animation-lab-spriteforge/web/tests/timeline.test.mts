import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ACTIONS,parseManifest,timeline,sample,stepFrame,frameFraction,cinematic} from '../src/timeline.ts';
import {cuesFor} from '../src/cues.ts';

function manifest(){
 return parseManifest({version:1,width:512,height:512,pivot:[256,437],facing:'right',clips:Object.fromEntries(ACTIONS.map(({id})=>[id,
  {fps:10,loop:id==='idle',frames:[id+'/00.png',id+'/01.png',id+'/02.png'],ticks:[6,3,9],events:id==='attack'?[{frame:1,type:'impact'}]:[]}
 ]))});
}
test('ten actions exist and all source frames can be inspected',()=>{
 const m=manifest();
 for(const {id} of ACTIONS){
   const t=timeline(m,id);
   assert.equal(t.frameStarts.length,3);
   assert.equal(sample(m,t,0).file,id+'/00.png');
   assert.equal(sample(m,t,stepFrame(t,0,1)).file,id+'/01.png');
   assert.equal(sample(m,t,stepFrame(t,110,1)).file,id+'/02.png');
   assert.equal(sample(m,t,stepFrame(t,151,-1)).file,id+'/01.png');
 }
});
test('film frames honor variable exposure ticks instead of synthesizing pose changes',()=>{
 const m=manifest(), t=timeline(m,'attack');
 assert.equal(t.duration,300); assert.equal(frameFraction(m.clips.attack,1),1/3); assert.equal(sample(m,t,99.9).frame,0);
 assert.equal(sample(m,t,110).frame,1); assert.equal(sample(m,t,151).frame,2);
 assert.equal(sample(m,t,t.duration).frame,2);
});
test('full sequence stages all ten clips and returns to its idle position',()=>{
 const m=manifest(),t=timeline(m,'showcase');
 assert.deepEqual(new Set(t.shots.map(s=>s.action)),new Set(ACTIONS.map(a=>a.id)));
 assert.equal(sample(m,t,0).x,sample(m,t,t.duration-.1).x);
 assert.ok(t.frameStarts.every((s,i)=>i===0||s>t.frameStarts[i-1]));
});
test('source asset parser refuses path traversal, foreign urls and out-of-range frame events',()=>{
 const m=manifest();m.clips.idle.frames[1]='../other.png';assert.throws(()=>parseManifest(m),/idle/);
 const n=manifest();n.clips.idle.frames[1]='https://site.invalid/other.png';assert.throws(()=>parseManifest(n),/idle/);
 const o=manifest();o.clips.idle.events=[{frame:3,type:'slash'}];assert.throws(()=>parseManifest(o),/idle/);
});
test('authored event is sorted once and replaces duplicate fallback impact on the same shot',()=>{
 const m=manifest(), t=timeline(m,'attack');
 const c=cuesFor(m,t);
 assert.equal(c.filter(x=>x.kind==='impact').length,1);assert.equal(c.find(x=>x.kind==='impact')?.time,100);
 assert.ok(c.every((x,i)=>i===0||x.time>=c[i-1].time&&x.end>x.time));
});
test('reduced motion suppresses cinematography shake and zoom independently of source frame',()=>{
 const m=manifest(),t=timeline(m,'ultimate'),s=sample(m,t,120);
 assert.equal(cinematic(.01,true,s).zoom,1);
 assert.ok(cinematic(.03,false,s).zoom>1);
});
test('exact per-pose milliseconds from Sprite Forge manifest are the first timing authority',()=>{
 const m=manifest(), clip=m.clips.idle;
 clip.durationsMs=[50,100,150];clip.durationMs=9999;
 const t=timeline(m,'idle');
 assert.equal(t.duration,300);
 assert.equal(sample(m,t,52).frame,1);
 assert.equal(sample(m,t,149).frame,1);
 assert.equal(sample(m,t,152).frame,2);
});
