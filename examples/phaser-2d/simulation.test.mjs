import assert from 'node:assert/strict';
import {test} from 'node:test';
test('B1 headless rules: animation marker dedup, state and collision',()=>{
 const hits=new Set();let hp=10;
 function attack(attackId,active,range){if(active&&range<=2&&!hits.has(attackId)){hits.add(attackId);hp-=3}}
 attack(1,false,1);attack(1,true,3);assert.equal(hp,10);
 attack(1,true,2);attack(1,true,1);assert.equal(hp,7);
 attack(2,true,1);assert.equal(hp,4);
});
test('B2 headless fixed-tick AI and camera clamping',()=>{
 let x=0;for(let i=0;i<60;i++){const goal=5; x+=Math.max(-0.1,Math.min(0.1,goal-x))}
 assert.ok(Math.abs(x-5)<1e-9);
 const camera=Math.max(0,Math.min(100-20,x-10));assert.equal(camera,0);
});
