export const ACTIONS = ['idle','charge','dash','hit1','hit2','hit3','recover','backstep','return'] as const;
export type Action = typeof ACTIONS[number];
export type Vec2 = [number,number];
export type TrackPoint = {guard: Vec2; tip: Vec2; footR?: Vec2; footL?: Vec2};
export type Clip = {start:number; count:number};
export type Manifest = {
  fps:number; frameWidth:number; frameHeight:number; columns:number; rows:number; atlas:string;
  clips:Record<Action,Clip>; hits:Partial<Record<Action,number>>;
  ground:{x:number; y:number}; tracking?:TrackPoint[];
};

export const NAMES:Record<Action,string> = {
  idle:'待機', charge:'蓄力', dash:'突進', hit1:'一段斬', hit2:'二段斬', hit3:'三段斬',
  recover:'收招', backstep:'後跳', return:'回歸待機',
};
export const EN_NAMES:Record<Action,string> = {
  idle:'IDLE', charge:'CHARGE', dash:'DASH', hit1:'FIRST CUT', hit2:'CROSS CUT', hit3:'FINISHER',
  recover:'RECOVER', backstep:'BACKSTEP', return:'RETURN',
};
export const COMBO = [...ACTIONS.slice(1), 'idle'] as Action[];
export type Selection = Action | 'combo';
export type Segment = {action:Action; start:number; end:number; count:number};
export type Event = {frame:number; name:string; hit:boolean};
export const clamp = (x:number,a:number,b:number) => Math.max(a,Math.min(b,x));
const p = (x:unknown): x is Vec2 => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite);

export function validateManifest(raw: unknown): Manifest {
  if (!raw || typeof raw !== 'object') throw new Error('動畫清單格式不正確');
  const v = raw as Partial<Manifest>;
  const dims = [v.fps,v.frameWidth,v.frameHeight,v.columns,v.rows];
  if (dims.some(x=>!Number.isInteger(x)||Number(x)<1) || v.fps!>120
      || v.frameWidth! * v.columns! > 8192 || v.frameHeight! * v.rows! > 8192
      || !v.atlas || !/^[a-zA-Z0-9_-]+\.(png|webp)$/.test(v.atlas)) throw new Error('不支援此動畫圖集');
  const clips = v.clips;
  if (!clips) throw new Error('缺少動畫片段');
  const seen = new Set<number>();
  for (const action of ACTIONS) {
    const c = clips[action];
    if (!c || !Number.isInteger(c.start) || c.start < 0 || !Number.isInteger(c.count)
        || c.count < 2 || c.start + c.count > v.columns! * v.rows!) throw new Error('片段格式不正確：'+action);
    for (let i=c.start;i<c.start+c.count;i++) {
      if (seen.has(i)) throw new Error('動畫片段索引重疊');
      seen.add(i);
    }
  }
  const hits = v.hits ?? {};
  for (const action of ['hit1','hit2','hit3'] as const) {
    if (!Number.isInteger(hits[action]) || hits[action]!<1 || hits[action]!>=clips[action].count) {
      throw new Error('缺少打擊幀：'+action);
    }
  }
  const ground = v.ground ?? {x:v.frameWidth!/2,y:v.frameHeight!*.83};
  if (![ground.x,ground.y].every(Number.isFinite)) throw new Error('動畫地面定位無效');
  const tracking = v.tracking;
  if (tracking && (!Array.isArray(tracking) || tracking.length<=Math.max(...seen)
      || tracking.some(t=>!t||!p(t.guard)||!p(t.tip)))) throw new Error('武器軌跡格式不正確');
  return {...v,clips,hits,ground,tracking} as Manifest;
}

export function makeTimeline(manifest:Manifest, selection:Selection) {
  let count=0;
  const events:Event[]=[];
  const segments:Segment[]=(selection==='combo'?COMBO:[selection]).map(action=>{
    const start=count;
    count+=manifest.clips[action].count;
    const hit = manifest.hits[action];
    if (hit != null) {
      const idx=action.slice(-1);
      events.push({frame:start+Math.max(0,hit-4),name:'swing'+idx,hit:false});
      events.push({frame:start+hit,name:'impact'+idx,hit:true});
    } else if (['charge','dash','recover','backstep'].includes(action)) {
      events.push({frame:start,name:action,hit:false});
    }
    return {action,start,end:count-1,count:manifest.clips[action].count};
  });
  return {segments,events,count,selection};
}
export type Timeline = ReturnType<typeof makeTimeline>;

const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(x:number)=>x*x*(3-2*x);
// Camera-plane translation is world locomotion, never a substitute for a rendered pose.
const ORIGIN=[238,399] as const, GUARD=[586,425] as const, FOLLOW=[604,426] as const;
const FINISH=[625,428] as const, RETREAT=[370,409] as const;
function trajectory(action:Action, p:number, combo:boolean):Vec2 {
  let a:readonly number[]=ORIGIN, b=a, q=0;
  switch(action) {
    case 'dash': b=GUARD;q=ease(clamp((p-.10)/.69,0,1));break;
    case 'hit1':a=GUARD;b=FOLLOW;q=ease(p);break;
    case 'hit2':a=FOLLOW;b=FOLLOW;break;
    case 'hit3':a=FOLLOW;b=FINISH;q=ease(p);break;
    case 'recover':a=FINISH;b=FINISH;break;
    case 'backstep':a=FINISH;b=RETREAT;q=ease(clamp((p-.24)/.58,0,1));break;
    case 'return':a=RETREAT;b=ORIGIN;q=ease(p);break;
  }
  if (!combo && action==='dash') a=[318,405];
  return [mix(a[0]!,b[0]!,q),mix(a[1]!,b[1]!,q)];
}

export function sample(timeline:Timeline, manifest:Manifest, position:number) {
  const frame=clamp(Math.floor(position),0,timeline.count-1);
  const segment=timeline.segments.find(c=>frame<=c.end)!;
  const local=frame-segment.start;
  const action=segment.action;
  const progress=local/(segment.count-1);
  const pathProgress=clamp((position-segment.start)/(segment.count-1),0,1);
  const [actorX,actorY]=trajectory(action,pathProgress,timeline.selection==='combo');
  const hit=manifest.hits[action];
  const hitProgress=hit==null ? undefined : hit/(segment.count-1);
  const hitCount=timeline.events.filter(e=>e.hit&&e.frame<=frame).length;
  return {frame, local, segment, action, progress, actorX,actorY,hitCount,hitProgress,
    atlasIndex:manifest.clips[action].start+local,
    elapsed: local/manifest.fps, duration: segment.count/manifest.fps,
    totalTime:position/manifest.fps};
}

export function advance(timeline:Timeline, from:number, by:number, loop:boolean) {
  const next=Math.max(0,from+by);
  const end=next>=timeline.count;
  const position=end ? (loop ? next%timeline.count : timeline.count-1) : next;
  const events=timeline.events.filter(e=>e.frame>from && e.frame<=Math.min(next,timeline.count-1));
  if(end&&loop) events.push(...timeline.events.filter(e=>e.frame<=position));
  return {position, ended:end&&!loop, events};
}
