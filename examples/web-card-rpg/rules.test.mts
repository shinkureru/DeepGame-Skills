import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {step,parseSave,type State} from './rules.ts';
test('A1 card costs, guards, deterministic command replay and no-op',()=>{
 const initial:State={version:1,revision:0,hp:4,energy:2,log:[]};
 const a=step(initial,{type:"cast",card:"strike"});assert.equal(a.hp,1);assert.equal(a.energy,1);
 const b=step(a,{type:"cast",card:"guard"});assert.equal(b.energy,0);
 assert.strictEqual(step(b,{type:"cast",card:"strike"}),b);
 assert.deepEqual(step(step(initial,{type:"cast",card:"strike"}),{type:"cast",card:"guard"}),b);
 assert.deepEqual(initial,{version:1,revision:0,hp:4,energy:2,log:[]});
});
test('A2 synthetic persistence bytes readback and unknown version fail closed',()=>{
 const dir=mkdtempSync(join(tmpdir(),"dgs-save-"));
 try{const file=join(dir,'synthetic.json');const s:State={version:1,revision:2,hp:1,energy:0,log:["strike","guard"]};
 const json=JSON.stringify(s);writeFileSync(file,json,{flag:"wx"});
 assert.deepEqual(parseSave(readFileSync(file,"utf8")),s);assert.throws(()=>parseSave('{"version":2}'));assert.equal(readFileSync(file,"utf8"),json);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('A3 runtime malformed inputs, prototype keys, and revision ceiling fail closed',()=>{
 const initial:State={version:1,revision:0,hp:4,energy:2,log:[]};
 for(const command of [{type:"cast",card:"__proto__"},{type:"cast",card:"constructor"},{type:"unknown",card:"strike"},null]){
  assert.strictEqual(step(initial,command as any),initial);
 }
 const ceiling={...initial,revision:Number.MAX_SAFE_INTEGER};
 assert.strictEqual(step(ceiling,{type:"turn"}),ceiling);
 assert.throws(()=>parseSave("null"));
});
