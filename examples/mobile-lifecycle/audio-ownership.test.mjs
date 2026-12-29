import {test} from 'node:test';
import assert from 'node:assert/strict';
function runCycles(fixed){
 const state={contexts:0,raf:0,listeners:0,render:0,gpu:0};
 for(let i=0;i<10;i++){
  // Isolate model of audio graph ownership: two calls per mount.
  for(let n=0;n<2;n++)if(!fixed||state.contexts===0)state.contexts++;
  state.raf++;state.listeners++;state.render++;state.gpu++;
  // Intentionally leaking baseline keeps duplicate work after transition.
  if(fixed){state.raf--;state.listeners--;state.render--;state.gpu--}
 }
 return state;
}
test('E1 synthetic A/B injected duplicate audio, RAF, event, render and GPU ownership leak',()=>{
 const bad=runCycles(false),good=runCycles(true);
 assert.deepEqual(bad,{contexts:20,raf:10,listeners:10,render:10,gpu:10});
 assert.deepEqual(good,{contexts:1,raf:0,listeners:0,render:0,gpu:0});
 good.contexts=0; // app exit owns final context cleanup.
 assert.deepEqual(good,{contexts:0,raf:0,listeners:0,render:0,gpu:0});
});
test('E2 isolated factor comparison: no audio context when disabled vs one vs duplicated',()=>{
 const count=(calls,enabled,reuse)=>enabled?(reuse?Math.min(calls,1):calls):0;
 assert.equal(count(20,false,false),0);assert.equal(count(20,true,true),1);assert.equal(count(20,true,false),20);
 // This is bookkeeping only; not an AudioContext, timing, GPU, physical device or FPS measurement.
});

test('E3 explicit model phases distinguish idle, muted graph, playback, disabled and stale callback',()=>{
 const modes={disabled:{context:0,graph:0,voices:0},idle:{context:1,graph:0,voices:0},muted:{context:1,graph:1,voices:1},playing:{context:1,graph:1,voices:1}};
 assert.equal(modes.disabled.context,0);assert.equal(modes.idle.graph,0);
 assert.deepEqual(modes.muted,modes.playing); // muted gain does not imply graph closed.
 let generation=1,updates=0;
 const pending={generation:1};
 generation++;if(pending.generation===generation)updates++;
 assert.equal(updates,0);
 // Intentionally stale logic would increment once; model is not actual audio or GPU.
 assert.equal(pending.generation===generation?0:1,1);
});
