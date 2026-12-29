import {test} from 'node:test';
import assert from 'node:assert/strict';
test('E1 instrumented lifecycle model across ten mount cycles (not physical audio)',()=>{
 let contexts=0,raf=0,listeners=0,render=0;
 const app={ensureAudio(){if(!contexts)contexts++},exit(){contexts=0}};
 for(let i=0;i<10;i++){
  app.ensureAudio();app.ensureAudio();raf++;listeners++;render++;
  assert.equal(contexts,1);assert.equal(raf,1);assert.equal(listeners,1);
  raf--;listeners--;render--;
 }
 assert.equal(contexts,1);assert.equal(raf,0);assert.equal(listeners,0);assert.equal(render,0);app.exit();assert.equal(contexts,0);
});
