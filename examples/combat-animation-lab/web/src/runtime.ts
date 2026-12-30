import { drawEffects } from '../fx.js';
import { createAudio } from '../audio.js';
import { clamp, sample, validateManifest, makeTimeline, advance, type Manifest, type Selection, type Event } from './timeline';
import { ACTOR_SCALE, actorShadow, HEIGHT, makeBackdrop, paintActor, paintDummy, spriteRect, TARGET, WIDTH } from './stage';

declare global {
  interface Window {
    __LAB_ASSETS__?: Record<string,string>;
    lab?: {
      seek(selection:Selection,frame:number): Snapshot;
      snapshot(): Snapshot;
      settings(opts:{loop?:boolean; fx?:boolean; rate?:number}):Snapshot;
      manifest():Manifest;
    };
  }
}
const quantile=(values:number[], q:number)=>{
  if(!values.length)return 0;
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.floor((sorted.length-1)*q)]!;
};
const resolve = (p:string) => window.__LAB_ASSETS__?.[p] ?? new URL(p,document.baseURI).href;
const getImage=(src:string)=>new Promise<HTMLImageElement>((ok,no)=>{
  const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('無法載入角色圖集'));im.src=src;
});
export async function loadAssets(signal:AbortSignal) {
  const response=await fetch(resolve('assets/character/manifest.json'),{signal});
  if(!response.ok)throw new Error('無法載入角色動畫清單 ('+response.status+')');
  const manifest=validateManifest(await response.json());
  const atlas=await getImage(resolve('assets/character/'+manifest.atlas));
  if(atlas.naturalWidth!==manifest.columns*manifest.frameWidth ||
     atlas.naturalHeight!==manifest.rows*manifest.frameHeight)throw new Error('角色圖集尺寸與清單不符');
  return {manifest,atlas};
}
type Assets=Awaited<ReturnType<typeof loadAssets>>;
export type Snapshot=ReturnType<LabEngine['snapshot']>;

export class LabEngine {
  private ctx:CanvasRenderingContext2D;
  private background=makeBackdrop();
  private canvas:HTMLCanvasElement;
  private assets:Assets;
  private publish:(s:Snapshot)=>void;
  private audio=createAudio(name=>resolve('assets/audio/'+name+'.wav'));
  private playback=0;
  private timeline;
  private playing=false;
  private selection:Selection='combo';
  private enabled=false;
  private audioReady=false;
  private fx=true;
  private loop=false;
  private rate=1;
  private raf=0;
  private last=0;
  private lastPublish=0;
  private fps=0;
  private cadence:number[]=[];
  private frameTimes:number[]=[];
  private began=false;
  private playIntent=0;
  private playPending=false;
  private disposed=false;
  private reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  constructor(canvas:HTMLCanvasElement, assets:Assets, publish:(s:Snapshot)=>void) {
    this.canvas=canvas;this.assets=assets;this.publish=publish;
    this.timeline=makeTimeline(assets.manifest,'combo');
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=WIDTH*dpr; canvas.height=HEIGHT*dpr;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('瀏覽器未開放 Canvas 2D');
    this.ctx=ctx;ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
    this.render();this.emit();
    document.addEventListener('visibilitychange',this.visibility);
    this.raf=requestAnimationFrame(this.tick);
  }
  snapshot(){
    const s=sample(this.timeline,this.assets.manifest,this.playback);
    const n=this.frameTimes.length;
    const meanCost=n?this.frameTimes.reduce((a,b)=>a+b,0)/n:0;
    return {selection:this.selection,frame:s.frame,total:this.timeline.count,action:s.action,local:s.local,
      actionCount:s.segment.count,hitCount:s.hitCount,fps:this.fps,sampleFps:this.assets.manifest.fps,
      playing:this.playing,loop:this.loop,rate:this.rate,fx:this.fx,audio:this.enabled,audioReady:this.audioReady,
      segments:this.timeline.segments,ms:meanCost,
      rafP50:quantile(this.cadence,.5),rafP95:quantile(this.cadence,.95),
      drawP50:quantile(this.frameTimes,.5),drawP95:quantile(this.frameTimes,.95),
      x:s.actorX,y:s.actorY};
  }
  emit(){this.publish(this.snapshot());}
  private fire(events:Event[]){
    if(this.enabled)for(const event of events)this.audio.play(event.name);
  }
  private visibility=()=>{
    this.last=0;this.cadence=[];this.fps=0;
    if(document.hidden)this.audio.stopAll();
  };
  private tick=(now:number)=>{
    if(this.disposed)return;
    if(!document.hidden){
      const dt=this.last?now-this.last:0;
      this.last=now;
      if(dt>0&&dt<300){
        this.cadence.push(dt);
        if(this.cadence.length>60)this.cadence.shift();
      }
      const drawing=this.playing;
      if(drawing&&dt>0&&dt<150) {
        const r=advance(this.timeline,this.playback,dt/1000*this.rate*this.assets.manifest.fps,this.loop);
        this.playback=r.position;this.fire(r.events);
        if(r.ended)this.playing=false;
      }
      if(drawing){
        const t=performance.now();this.render();
        this.frameTimes.push(performance.now()-t);
        if(this.frameTimes.length>60)this.frameTimes.shift();
      }
      if(now-this.lastPublish>90){
        this.fps=this.cadence.length>5?Math.round(1000*this.cadence.length/this.cadence.reduce((a,b)=>a+b,0)):0;
        this.emit();this.lastPublish=now;
      }
    }
    this.raf=requestAnimationFrame(this.tick);
  };
  private render(){
    const {ctx,assets}=this;
    const {manifest,atlas}=assets;
    const s=sample(this.timeline,manifest,this.playback);
    ctx.drawImage(this.background,0,0);
    const jump=s.action==='backstep' ? 26*Math.sin(Math.PI*s.progress) : 0;
    actorShadow(ctx,s.actorX,s.actorY,jump);
    const hit=manifest.hits[s.action];
    const after=hit==null ? -1 : (s.local-hit)/manifest.fps;
    const recoil=after>=0 ? Math.exp(-after*9)*Math.sin(after*24) : 0;
    const shine=this.fx&&after>=0&&after<.14?1-after/.14:0;
    const points=manifest.tracking;
    const bladeTrack=points&&hit!=null ? [] as {guard:[number,number];tip:[number,number]}[] : undefined;
    if(points&&bladeTrack)for(let i=Math.max(0,s.local-4);i<=s.local;i++){
      const point=points[manifest.clips[s.action].start+i];
      if(!point)continue;
      const prev=sample(this.timeline,manifest,s.segment.start+i);
      const r=spriteRect(manifest,prev.actorX,prev.actorY);
      const screen=(v:[number,number]):[number,number]=>[r.x+v[0]*ACTOR_SCALE,r.y+v[1]*ACTOR_SCALE];
      bladeTrack.push({guard:screen(point.guard),tip:screen(point.tip)});
    }
    const contact=hit==null||!points?undefined:points[manifest.clips[s.action].start+hit];
    const contactPose=hit==null?undefined:sample(this.timeline,manifest,s.segment.start+hit);
    const contactRect=contactPose?spriteRect(manifest,contactPose.actorX,contactPose.actorY):undefined;
    const effects={action:s.action,progress:s.progress,elapsed:s.elapsed,duration:s.duration,
      totalTime:s.totalTime,actorX:s.actorX,actorY:s.actorY,targetX:TARGET.x,targetY:TARGET.y,
      contactX:contact&&contactRect?contactRect.x+contact.tip[0]*ACTOR_SCALE:TARGET.x,
      contactY:contact&&contactRect?contactRect.y+contact.tip[1]*ACTOR_SCALE:TARGET.y-101,
      enabled:this.fx,hitProgress:s.hitProgress,bladeTrack,reducedMotion:this.reducedMotion.matches};
    if(this.fx)drawEffects(ctx,effects,'under');
    paintDummy(ctx,recoil,shine);
    paintActor(ctx,atlas,manifest,s.atlasIndex,s.actorX,s.actorY);
    if(this.fx)drawEffects(ctx,effects,'over');
    if(this.canvas.dataset.frame!==String(s.frame))this.canvas.dataset.frame=String(s.frame);
    if(this.canvas.dataset.action!==s.action)this.canvas.dataset.action=s.action;
  }
  select(selection:Selection){
    this.cancelPlay();this.audio.stopAll();this.selection=selection;
    this.timeline=makeTimeline(this.assets.manifest,selection);
    this.playback=0;this.began=false;this.playing=false;
    this.render();this.emit();
  }
  seek(frame:number){
    this.cancelPlay();this.audio.stopAll();this.playing=false;
    this.playback=clamp(Math.trunc(Number.isFinite(frame)?frame:0),0,this.timeline.count-1);
    this.began=this.playback!==0;this.render();this.emit();
    return this.snapshot();
  }
  async play(){
    if (this.playing || this.playPending || this.disposed) return;
    const current=this.timeline, ticket=++this.playIntent;
    if(this.enabled&&(!this.audioReady || this.audio.stats().contextState!=='running')){
      this.playPending=true;
      const ready=await this.audio.unlock();
      if(this.disposed||current!==this.timeline||ticket!==this.playIntent)return;
      this.playPending=false;this.audioReady=ready;
    }
    if(this.playback>=this.timeline.count-1){this.playback=0;this.began=false;}
    if(!this.began)this.fire(this.timeline.events.filter(e=>e.frame===0));
    this.began=true;this.playing=true;this.last=0;this.emit();
  }
  private cancelPlay(){this.playIntent++;this.playPending=false;}
  pause(){this.cancelPlay();this.playing=false;this.audio.stopAll();this.emit();}
  toggle(){if(this.playing||this.playPending)this.pause();else void this.play();}
  setRate(rate:number){this.rate=clamp(rate,.25,2);this.emit();}
  setLoop(loop:boolean){this.loop=loop;this.emit();}
  setFx(enabled:boolean){this.fx=enabled;this.render();this.emit();}
  async setAudio(enabled:boolean){
    this.enabled=enabled;this.audio.setEnabled(enabled);this.emit();
    if(enabled){this.audioReady=await this.audio.unlock();if(!this.disposed)this.emit();}
  }
  enableQA(){
    const m=this.assets.manifest;
    window.lab={
      seek:(sel,frame)=>{if(this.selection!==sel)this.select(sel);return this.seek(frame);},
      snapshot:()=>this.snapshot(),manifest:()=>m,
      settings:({loop,rate,fx})=>{
        if(loop!=null)this.setLoop(loop);if(rate!=null)this.setRate(rate);if(fx!=null)this.setFx(fx);
        return this.snapshot();
      }
    };
  }
  dispose(){
    this.disposed=true;this.cancelPlay();cancelAnimationFrame(this.raf);
    document.removeEventListener('visibilitychange',this.visibility);delete window.lab;void this.audio.dispose();
  }
}
