import {type SourceAssets} from './assets.ts';
import {cuesFor,type TimedCue} from './cues.ts';
import {SoundBank} from './audio.ts';
import {type Stage} from './stage.ts';
import {sample,stepFrame,timeline,type Mode,type Sample} from './timeline.ts';

export type Settings={mode:Mode;playing:boolean;loop:boolean;speed:number;showFx:boolean;reduced:boolean;source:boolean};
export type Snapshot={frame:Sample;duration:number;time:number;fps:number;renderer:Stage['renderer']};
type Change=(value:Snapshot)=>void;
export class Engine {
  current=0;
  private reels;
  private cues:TimedCue[];
  private raf=0;
  private last: number|null=null;
  private sent=0;
  private stageFps=0;
  private tick=0;
  private tickStart=0;
  private alive=true;
  private dirty=true;
  private previous:Settings;
  private resize=()=>{this.dirty=true};
  private stopped=false;

  constructor(private src:SourceAssets,private stage:Stage,private sound:SoundBank,private state:()=>Settings,
    private notify:Change,private complete:()=>void, private fail:(message:string)=>void){
    this.previous={...state()};
    this.reels=timeline(src.manifest,this.previous.mode);
    this.cues=cuesFor(src.manifest,this.reels);
    document.addEventListener('visibilitychange',this.visibility);
    window.addEventListener('resize',this.resize);
    this.paint(0,true);
    this.raf=requestAnimationFrame(this.animate);
  }
  private visibility=()=>{
    this.last=null;this.tickStart=0;this.tick=0;
    if(document.hidden)this.sound.mute();
    this.dirty=true;
  };
  seek(ms:number){
    this.current=Math.max(0,Math.min(this.reels.duration-.01,Number.isFinite(ms)?ms:0));
    this.dirty=true;this.paint(performance.now(),true);
  }
  step(dir:-1|1){this.seek(stepFrame(this.reels,this.current,dir))}
  rewind(){this.seek(0)}
  private advance(ms:number){
    const old=this.current;
    this.current+=ms;
    const next=this.current;
    for(const cue of this.cues)if(cue.time>=old&&cue.time<next)
      this.sound.play(cue.kind,cue.sample.x/1280,cue.variant);
    if(this.current>=this.reels.duration){
      if(this.state().loop){this.current%=this.reels.duration}
      else{
        this.current=this.reels.duration-.01;this.complete();
      }
    }
    this.dirty=true;
  }
  private paint(now:number,force=false){
    const s=this.state(),frame=sample(this.src.manifest,this.reels,this.current);
    if((this.dirty||force)&&!s.source&&!document.hidden){
      try{
        if(this.stage.unrendered())throw Error('WebGL 裝置上下文已中止。請重新載入，或關閉其它使用 GPU 的分頁。');
        this.stage.draw({frame,cues:this.cues.filter(e=>e.time<=frame.time&&frame.time<e.end).slice(-3),
          showFx:s.showFx,reduced:s.reduced,quality:innerWidth<720?'low':'high'});
        this.dirty=false;
        if(this.tickStart===0)this.tickStart=now;
        this.tick++;
        if(now-this.tickStart>=900){this.stageFps=Math.round(this.tick*1000/(now-this.tickStart));this.tick=0;this.tickStart=now}
      }catch(error){
        this.stopped=true;this.fail(error instanceof Error?error.message:String(error));
      }
    }
    if(force||now-this.sent>=39){
      this.sent=now;
      this.notify({frame,duration:this.reels.duration,time:this.current,
        fps:s.source||!s.playing?0:this.stageFps,renderer:this.stage.renderer});
    }
  }
  private animate=(ms:number)=>{
    if(!this.alive||this.stopped)return;
    const s=this.state();
    if(s.mode!==this.previous.mode){
      this.reels=timeline(this.src.manifest,s.mode);this.cues=cuesFor(this.src.manifest,this.reels);this.current=0;
      this.dirty=true;
    }
    const delta=this.last===null?0:Math.min(50,Math.max(0,ms-this.last));
    this.last=ms;
    if(s.showFx!==this.previous.showFx||s.reduced!==this.previous.reduced||s.source!==this.previous.source)this.dirty=true;
    const changed=Object.keys(s).some(k=>s[k as keyof Settings]!==this.previous[k as keyof Settings]);
    this.previous={...s};
    if(s.playing&&!document.hidden)this.advance(delta*s.speed);
    if(s.playing||this.dirty||changed)this.paint(ms,changed);
    this.raf=requestAnimationFrame(this.animate);
  };
  dispose(){
    this.alive=false;cancelAnimationFrame(this.raf);
    document.removeEventListener('visibilitychange',this.visibility);
    window.removeEventListener('resize',this.resize);
    this.stage.dispose();
  }
}
