/** Deterministic source-frame index and cinematic blocking; no actor rotation or scaling per frame. */
export const ACTIONS = [
  {id:'idle', label:'待機', en:'Idle', note:'刀尖沉穩，衣襬與呼吸保持細微節奏。'},
  {id:'charge', label:'蓄力', en:'Charge', note:'屈膝壓低重心，力量聚集於刃口。'},
  {id:'dash', label:'突進', en:'Dash', note:'前腳搶位，尾襬拖出加速的方向。'},
  {id:'attack', label:'普攻', en:'Strike', note:'預備、揮出、命中、跟進四拍。'},
  {id:'combo', label:'連擊', en:'Combo', note:'長短節拍交錯，斬擊動作連成一氣。'},
  {id:'jumpHeavy', label:'跳躍重擊', en:'Aerial', note:'離地、停頓、墜斬，落點才爆發。'},
  {id:'ultimate', label:'必殺技', en:'Rupture', note:'收住畫面一拍，再讓一線刀芒斬裂空間。'},
  {id:'recover', label:'收招', en:'Recover', note:'把重心收回至可再次出招的站姿。'},
  {id:'backstep', label:'後跳', en:'Retreat', note:'刀尖維持朝前，步法向後拉開。'},
  {id:'hurt', label:'受傷', en:'Recoil', note:'壓縮、失衡、回步，讓受擊有重量。'},
] as const;
export type Action = typeof ACTIONS[number]['id'];
export type Mode = Action|'showcase';
export type Clip = {frames: string[]; fps: number; loop: boolean; durationMs?:number; ticks?:number[]; durationsMs?:number[]; events: {frame:number;type:string}[]};
export type Manifest = {version?:number;width:number;height:number;pivot:[number,number];facing:'right';clips:Record<Action,Clip>};
export type SceneMeta = {floor?:number;targetX?:number;stage?:string;target?:string;title?:string};
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const DEFAULT_FLOOR = 600;
export const TARGET_X = 952;
export const ACTOR_SCALE = 1.11;

const cleanPath = (path:string) => /^[a-zA-Z\d][a-zA-Z\d/_ .-]*\.(?:png|webp|avif|jpe?g)$/iu.test(path) &&
  !path.split('/').some(s=>s === '.' || s === '..' || !s) && !path.includes('\\');
export function parseManifest(input:unknown):Manifest{
  if(!input || typeof input!=='object')throw Error('Missing actor manifest');
  const m=input as Partial<Manifest>;
  if(!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width!<16||m.height!<16||m.width!>2048||m.height!>2048)
    throw Error('Invalid source frame size');
  if(m.facing!=='right'||!Array.isArray(m.pivot)||m.pivot.length!==2||m.pivot.some((x,i)=>!Number.isFinite(x)||x<0||x>(i===0?m.width!:m.height!))||!m.clips)
    throw Error('Invalid actor pivot or facing');
  for(const {id} of ACTIONS){
    const c=m.clips[id];
    if(!c || !Array.isArray(c.frames)||c.frames.length<1||c.frames.length>240||!c.frames.every(p=>typeof p==='string'&&cleanPath(p))||
      !Number.isFinite(c.fps)||c.fps<1||c.fps>60||typeof c.loop!=='boolean'||
      (c.durationMs!==undefined&&(!Number.isFinite(c.durationMs)||c.durationMs<=0||c.durationMs>30000))||
      (c.durationsMs!==undefined&&(!Array.isArray(c.durationsMs)||c.durationsMs.length!==c.frames.length||c.durationsMs.some(n=>!Number.isFinite(n)||n<=0||n>3000)))||
      (c.ticks!==undefined&&(!Array.isArray(c.ticks)||c.ticks.length!==c.frames.length||c.ticks.some(n=>!Number.isInteger(n)||n<1||n>180)))||
      !Array.isArray(c.events)||c.events.some(e=>!Number.isInteger(e.frame)||e.frame<0||e.frame>=c.frames.length||typeof e.type!=='string'))
      throw Error('Invalid or missing clip: '+id);
  }
  return m as Manifest;
}

export type Shot = {action:Action; at:number; duration:number; from:number; to:number; lift:number; hold?:boolean};
export type Timeline = {shots:Shot[]; duration:number; frameStarts:number[]};
export type Sample = {
 action:Action; shot:number; frame:number; frames:number; file:string;
 time:number; inShot:number; u:number; x:number; lift:number; contact:boolean;
 shotClock:number; fps:number; shotCount:number;
};
const SEQUENCE:{action:Action;from:number;to:number;lift?:number;min?:number;hold?:boolean}[]=[
  {action:'idle',from:354,to:354,min:840},
  {action:'charge',from:354,to:345,min:620},
  {action:'dash',from:345,to:658,min:290},
  {action:'attack',from:658,to:692,min:460},
  {action:'combo',from:692,to:759,min:650},
  {action:'backstep',from:759,to:533,min:390,lift:56},
  {action:'jumpHeavy',from:533,to:762,min:610,lift:158},
  {action:'hurt',from:762,to:615,min:410,lift:24},
  {action:'ultimate',from:615,to:754,min:780},
  {action:'recover',from:754,to:754,min:320},
  {action:'backstep',from:754,to:354,min:390,lift:56},
  {action:'idle',from:354,to:354,min:490,hold:true},
];
const SINGLE:Record<Action,{from:number;to:number;lift?:number}>={
  idle:{from:530,to:530},charge:{from:530,to:520},dash:{from:386,to:733},
  attack:{from:700,to:730},combo:{from:656,to:762},jumpHeavy:{from:533,to:762,lift:158},
  ultimate:{from:589,to:754},recover:{from:696,to:696},
  backstep:{from:688,to:408,lift:55},hurt:{from:650,to:540,lift:20},
};
const centerU=(u:number)=>u*u*(3-2*u);
const paintedLift:Partial<Record<Action,number[]>>={jumpHeavy:[0,30,82,42,0],backstep:[0,24,42,0],dash:[0,29,17,0,0],ultimate:[0,0,19,0,0,0],hurt:[0,9,0,0]};
const dwell=(c:Clip)=>c.durationsMs??c.ticks;
const sumDwell=(c:Clip)=>dwell(c)?.reduce((a,b)=>a+b,0)??0;
const clipMs=(c:Clip)=>c.durationsMs?sumDwell(c):c.ticks?sumDwell(c)*1000/60:c.durationMs??c.frames.length*1000/c.fps;
export function frameFraction(c:Clip, frame:number):number{
  const timing=dwell(c);
  if(!timing) return frame/c.frames.length;
  return timing.slice(0,frame).reduce((a,b)=>a+b,0)/sumDwell(c);
}
function frameAt(c:Clip,u:number):number{
  const timing=dwell(c);
  if(!timing) return Math.min(c.frames.length-1,Math.floor(u*c.frames.length));
  let prev=0, n=u*sumDwell(c);
  for(let i=0;i<timing.length;i++){prev+=timing[i];if(n<prev) return i;}
  return c.frames.length-1;
}
export function timeline(m:Manifest, mode:Mode):Timeline{
  const defs=mode==='showcase'?SEQUENCE:[{action:mode,...SINGLE[mode]}];
  let at=0;
  const shots:Shot[]=[],frameStarts:number[]=[];
  for(const spec of defs){
    const c=m.clips[spec.action],duration=Math.max(clipMs(c),'min' in spec ? (spec.min??0) : 0);
    const hold='hold' in spec && !!spec.hold;
    const count=hold?1:c.frames.length;
    shots.push({action:spec.action,at,duration,from:spec.from,to:spec.to,lift:spec.lift??0,hold});
    for(let f=0;f<count;f++) frameStarts.push(at+duration*frameFraction(c,f));
    at+=duration;
  }
  return {shots,duration:at,frameStarts};
}
export function sample(m:Manifest, t:Timeline, ms:number):Sample{
  const time=Math.max(0,Math.min(t.duration-0.01,Number.isFinite(ms)?ms:0));
  let index=t.shots.findIndex(s=>time<s.at+s.duration);
  if(index<0) index=t.shots.length-1;
  const s=t.shots[index], c=m.clips[s.action], u=Math.max(0,Math.min(1,(time-s.at)/s.duration));
  const frame=s.hold?0:frameAt(c,u);
  const hit=c.events.some(e=>e.frame===frame && /hit|strike|slash|impact|heavy|rupture|ultimate/i.test(e.type));
  const move=s.action==='dash' ? 1-(1-u)**3 : s.action==='ultimate' ? centerU(Math.max(0,(u-.28)/.72)) : centerU(u);
  return {action:s.action,shot:index,frame,frames:c.frames.length,file:c.frames[frame],time,inShot:time-s.at,u,
    x:s.from+(s.to-s.from)*move,lift:paintedLift[s.action]?.[frame]??0,contact:hit,shotClock:s.duration,fps:c.fps,shotCount:t.shots.length};
}
export function stepFrame(t:Timeline, ms:number, dir:-1|1):number{
  // Use an epsilon at floating boundaries so a second step always moves.
  const epsilon=.03;
  if(dir>0) return (t.frameStarts.find(at=>at>ms+epsilon)??Math.max(0,t.duration-.02)) + .001;
  const after=t.frameStarts.findIndex(at=>at>ms+epsilon);
  const current=after<0?t.frameStarts.length-1:Math.max(0,after-1);
  return t.frameStarts[Math.max(0,current-1)]+.001;
}
export function cinematic(hit:number, reduced:boolean, s:Sample){
  const zoom=reduced?1:1+ (s.action==='ultimate'?Math.sin(s.u*Math.PI)*.045:0);
  const j=reduced?0:Math.sin(hit*31)*Math.exp(-hit*34)*9;
  return {x:(1-zoom)*STAGE_WIDTH/2+(560-s.x)*(reduced?.025:.065)+j,
    y:(1-zoom)*STAGE_HEIGHT*.67+j*.3,zoom};
}
