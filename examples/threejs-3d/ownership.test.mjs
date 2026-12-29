import {test} from 'node:test';
import assert from 'node:assert/strict';
test('C1 abstract scene resource ownership (not WebGL or Three.js)',()=>{
 const resources=new Set();const dispose=[];let generation=0;
 function enter(){return ++generation}
 function loaded(g,key){if(g!==generation){dispose.push(key);return;}resources.add(key)}
 function exit(){++generation;for(const x of resources)dispose.push(x);resources.clear()}
 const a=enter();loaded(a,"mesh");exit();loaded(a,"stale");
 const b=enter();loaded(b,"next");exit();exit();
 assert.deepEqual(dispose,["mesh","stale","next"]);assert.equal(resources.size,0);
});
