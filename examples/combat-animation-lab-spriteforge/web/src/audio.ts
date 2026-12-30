/** Short original procedural sound effects, no music or third-party recordings. */
export type SoundCue='charge'|'dash'|'slash'|'heavy'|'ultimate'|'impact'|'backstep'|'hurt'|'recovery';
function seedNoise(seed:number){
  let s=seed>>>0;
  return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/2147483648-1};
}
const TAU=2*Math.PI;
const schedules:Record<SoundCue,{base:number;drop:number;seconds:number;noise:number;decay:number;highpass:number;gain:number}>={
  charge:{base:205,drop:-100,seconds:.25,noise:.35,decay:3,highpass:2700,gain:.28},
  dash:{base:92,drop:55,seconds:.14,noise:.82,decay:4,highpass:880,gain:.48},
  slash:{base:440,drop:365,seconds:.17,noise:.62,decay:5,highpass:1100,gain:.62},
  heavy:{base:112,drop:68,seconds:.29,noise:.58,decay:5,highpass:480,gain:.75},
  ultimate:{base:72,drop:33,seconds:.78,noise:.80,decay:4,highpass:760,gain:.90},
  impact:{base:79,drop:38,seconds:.16,noise:.41,decay:6,highpass:620,gain:.55},
  backstep:{base:113,drop:45,seconds:.115,noise:.61,decay:5,highpass:850,gain:.35},
  hurt:{base:92,drop:51,seconds:.17,noise:.50,decay:5,highpass:620,gain:.45},
  recovery:{base:300,drop:151,seconds:.12,noise:.39,decay:6,highpass:1900,gain:.27},
};
export function effect(rate:number,kind:SoundCue,seed:number){
  const {base,drop,seconds,noise,decay,highpass,gain}=schedules[kind];
  const N=Math.ceil(seconds*rate), data=new Float32Array(N), rand=seedNoise(seed);
  let phase=0, lp=0;
  const cut=1-Math.exp(-TAU*highpass/rate);
  for(let i=0;i<N;i++){
    const t=i/rate,u=i/N,n=rand();
    lp+=cut*(n-lp); phase+=TAU*Math.max(15,base-drop*(1-Math.exp(-u*4)))/rate;
    const env=Math.min(1,t/.004)*Math.exp(-decay*u)*Math.min(1,(1-u)*16);
    const sweep=Math.sin(phase)+Math.sin(phase*2.43)*.22;
    const grit=(n-lp)*(.48+.36*Math.sin(phase*.13)**2);
    const sub=(kind==='ultimate'||kind==='heavy')?Math.sin(phase*.46)*.35:0;
    data[i]=Math.tanh((sweep*(1-noise)*.68+grit*noise+sub)*env)*gain;
  }
  return data;
}
export class SoundBank {
  private context:AudioContext|null=null;
  private bus:GainNode|null=null;
  private live=new Set<AudioBufferSourceNode>();
  private bank=new Map<string,AudioBuffer>();
  private enabled=false;
  private revision=0;
  async activate(){
    const token=++this.revision;
    if(!this.context){
      this.context=new AudioContext();
      this.bus=this.context.createGain();
      this.bus.gain.value=.43;
      const comp=this.context.createDynamicsCompressor();
      comp.threshold.value=-16; comp.ratio.value=3; this.bus.connect(comp).connect(this.context.destination);
    }
    await this.context.resume();
    if(this.revision===token)this.enabled=true;
  }
  mute(){
    ++this.revision;this.enabled=false;
    for(const n of this.live){try{n.stop();}catch{}n.disconnect();}
    this.live.clear();
  }
  play(kind:SoundCue,u=.5,variant=0){
    const ctx=this.context,bus=this.bus;
    if(!this.enabled||!ctx||!bus||ctx.state!=='running'||this.live.size>=12)return;
    const key=kind+(variant%3);
    let buf=this.bank.get(key);
    if(!buf){
      const data=effect(ctx.sampleRate,kind,0x3a4921+kind.length*3851+variant%3*2963);
      buf=ctx.createBuffer(1,data.length,ctx.sampleRate);buf.copyToChannel(data,0);this.bank.set(key,buf);
    }
    const src=ctx.createBufferSource();
    src.buffer=buf;
    const pan=ctx.createStereoPanner();pan.pan.value=(u-.5)*.8;
    src.connect(pan).connect(bus);this.live.add(src);
    src.onended=()=>{this.live.delete(src);src.disconnect();pan.disconnect()};
    src.start();
  }
  dispose(){this.mute();this.bus?.disconnect();void this.context?.close().catch(()=>{});this.context=null;this.bus=null;this.bank.clear()}
}
