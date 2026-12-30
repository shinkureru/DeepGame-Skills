import {type Action,type Manifest,type Timeline,type Sample,frameFraction,sample} from './timeline.ts';
import {VFX_DURATION_MS,type VfxKind} from './vfx.ts';

export type TimedCue={time:number;kind:VfxKind;shot:number;variant:number;sample:Sample;end:number};
const fallback:Partial<Record<Action,{at:number;kind:VfxKind}[]>>={
  charge:[{at:.11,kind:'charge'}],
  dash:[{at:.06,kind:'dash'}],
  attack:[{at:.37,kind:'slash'},{at:.47,kind:'impact'}],
  combo:[{at:.22,kind:'slash'},{at:.30,kind:'impact'},{at:.51,kind:'slash'},{at:.58,kind:'impact'},{at:.77,kind:'slash'},{at:.85,kind:'impact'}],
  jumpHeavy:[{at:.64,kind:'heavy'},{at:.82,kind:'impact'}],
  ultimate:[{at:.38,kind:'ultimate'},{at:.60,kind:'impact'}],
  recover:[{at:.45,kind:'recovery'}],
  backstep:[{at:.16,kind:'backstep'}],
  hurt:[{at:.20,kind:'hurt'}],
};
function kindFor(action:Action,type:string):VfxKind|null{
  const normalized=type.toLowerCase().replaceAll(/[_ .-]/g,'');
  if(action==='hurt'&&/impact|hurt|contact|hit/.test(normalized))return 'hurt';
  if(Object.hasOwn(VFX_DURATION_MS,normalized)) return normalized as VfxKind;
  if(normalized==='tell')return 'charge';
  if(normalized==='strike'&&action==='jumpHeavy')return 'heavy';
  if(normalized==='strike'&&action==='ultimate')return 'ultimate';
  if(/lightning|thunder|rupture|finisher|ultimate/.test(normalized))return 'ultimate';
  if(/land|ground|slam|heavy/.test(normalized))return action==='jumpHeavy'?'heavy':'impact';
  if(/impact|contact|hit/.test(normalized))return action==='hurt'?'hurt':'impact';
  if(/slash|cut|strike|swipe|swing/.test(normalized))return 'slash';
  if(/charge|draw|surge/.test(normalized))return 'charge';
  if(/dash|trail/.test(normalized))return 'dash';
  if(/backstep|retreat|rear/.test(normalized))return 'backstep';
  if(/recover|sheath/.test(normalized))return 'recovery';
  return null;
}
export function cuesFor(m:Manifest,t:Timeline):TimedCue[]{
  return t.shots.flatMap((shot,i)=>{
    const clip=m.clips[shot.action];
    const authored=clip.events.flatMap(event=>{
      const kind=kindFor(shot.action,event.type);
      return kind?[{at:frameFraction(clip,event.frame),kind}]:[];
    });
    const defaults=fallback[shot.action]??[];
    // Respect authored contacts; retain a separate missing cut/charge effect.
    const list=[...authored,...defaults.filter(d=>!authored.some(a=>a.kind===d.kind))];
    return list.map((x,k)=>{
      const time=shot.at+x.at*shot.duration;
      return {time,kind:x.kind,shot:i,variant:k,sample:sample(m,t,time),end:time+VFX_DURATION_MS[x.kind]};
    });
  }).sort((a,b)=>a.time-b.time);
}
