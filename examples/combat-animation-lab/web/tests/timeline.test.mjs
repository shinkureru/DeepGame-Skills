import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateManifest, makeTimeline, sample, advance, ACTIONS, COMBO } from '../src/timeline.ts';
const raw=JSON.parse(readFileSync(new URL('../assets/character/manifest.json',import.meta.url),'utf8'));
const manifest=validateManifest(raw);
const combo=makeTimeline(manifest,'combo');
test('manifest has all nine clips and exact local hit indices',()=>{
  assert.deepEqual(Object.keys(manifest.clips),ACTIONS);
  assert.deepEqual(manifest.hits,{hit1:6,hit2:5,hit3:8});
  assert.equal(manifest.fps,24);
  assert.equal(combo.count,136);
});
test('complete sequence includes one idle and all requested clips',()=>{
  assert.deepEqual(combo.segments.map(s=>s.action),COMBO);
  assert.equal(combo.segments[0].action,'charge');
  assert.equal(combo.segments.at(-1).action,'idle');
});
test('exact three impact and swing cue frames across full combo',()=>{
  const hits=combo.events.filter(e=>e.hit).map(e=>e.frame);
  assert.deepEqual(hits,[32,45,62]);
  assert.deepEqual(combo.events.filter(e=>e.name.startsWith('swing')).map(e=>e.frame),[28,41,58]);
});
test('frame stepping samples proper pose index and clamps',()=>{
  assert.equal(sample(combo,manifest,-1).action,'charge');
  const x=sample(combo,manifest,32);
  assert.equal(x.action,'hit1');assert.equal(x.local,6);assert.equal(x.atlasIndex,56);
  assert.equal(sample(combo,manifest,1e6).action,'idle');
});
test('each single action remains in its clip; timeline is data-dependent',()=>{
  for(const action of ACTIONS) {
    const x=makeTimeline(manifest,action);
    for(let i=0;i<x.count;i++)assert.equal(sample(x,manifest,i).atlasIndex,manifest.clips[action].start+i);
  }
});
test('playing crosses cues once, seeking is pure and frame-reset is independent',()=>{
  assert.deepEqual(advance(combo,29,4,false).events.map(e=>e.name),['impact1']);
  assert.deepEqual(advance(combo,33,3,false).events,[]);
  assert.equal(sample(combo,manifest,62).hitCount,3);
  assert.equal(sample(combo,manifest,0).hitCount,0);
});
test('loop wraps and fires the next charge; non-loop ends last frame',()=>{
  assert.equal(advance(combo,135,2,false).position,135);
  assert.equal(advance(combo,135,2,false).ended,true);
  const r=advance(combo,135,2,true);
  assert.equal(r.position,1);assert.equal(r.ended,false);
  assert.deepEqual(r.events.map(e=>e.name),['charge']);
});
test('bad atlas, overlapping clips and missing impact metadata reject',()=>{
  assert.throws(()=>validateManifest({...raw,atlas:'https://example.org/frame.png'}));
  assert.throws(()=>validateManifest({...raw,clips:{...raw.clips,dash:{start:raw.clips.idle.start,count:4}}}));
  assert.throws(()=>validateManifest({...raw,hits:{}}));
});
