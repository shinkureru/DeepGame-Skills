import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js';
import {loadImage,type SourceAssets} from './assets.ts';
import {ACTOR_SCALE,DEFAULT_FLOOR,STAGE_WIDTH as W,STAGE_HEIGHT as H,TARGET_X,cinematic,type Sample} from './timeline.ts';
import {drawVfx,VFX_DURATION_MS} from './vfx.ts';
import {type TimedCue} from './cues.ts';

type Presentation = {frame:Sample; cues:TimedCue[]; showFx:boolean; reduced:boolean; quality:'high'|'low'};
export type Stage = {draw(d:Presentation):void; dispose():void; renderer:'PixiJS / WebGL'|'Canvas2D'; unrendered():boolean};

const stageBounds=(src:SourceAssets)=>{
  const floor=Number.isFinite(src.meta.floor)?Math.max(440,Math.min(665,src.meta.floor!)):DEFAULT_FLOOR;
  const tx=Number.isFinite(src.meta.targetX)?Math.max(805,Math.min(1150,src.meta.targetX!)):TARGET_X;
  return {floor,tx};
};
const pose=(d:Presentation)=>{
  let impact:TimedCue|undefined;
  for(let i=d.cues.length-1;i>=0;i--){
    const e=d.cues[i];if(e.kind==='impact'||e.kind==='heavy'||e.kind==='ultimate'){impact=e;break;}
  }
  const dt=impact?(d.frame.time-impact.time)/1000:1;
  return {impact,dt,camera:cinematic(dt,d.reduced||!d.showFx,d.frame)};
};
function drawEffects(context:CanvasRenderingContext2D,fx:HTMLCanvasElement,d:Presentation,src:SourceAssets,DPR:number){
  context.setTransform(DPR,0,0,DPR,0,0);
  context.clearRect(0,0,W,H);
  if(!d.showFx)return;
  const {floor,tx}=stageBounds(src),{camera}=pose(d);
  context.save();
  context.translate(camera.x,camera.y);context.scale(camera.zoom,camera.zoom);
  for(const e of d.cues){
    const u=(d.frame.time-e.time)/VFX_DURATION_MS[e.kind];
    let x=e.sample.x,y=floor-e.sample.lift-133;
    if(e.kind==='impact') {x=tx-24;y=floor-126}
    if(e.kind==='slash'){x+=92;y-=16}
    if(e.kind==='heavy'){x+=90;y=floor-54}
    if(e.kind==='ultimate'){x+=102;y-=54}
    if(e.kind==='hurt'){x+=30;y+=8}
    drawVfx(context,{kind:e.kind,progress:u,x,y,facing:1,scale:1.26,seed:619+e.shot*821+e.variant*137,variant:e.variant},{quality:d.quality,reducedMotion:d.reduced});
  }
  context.restore();
}
export async function createStage(host:HTMLDivElement,fx:HTMLCanvasElement,src:SourceAssets,signal:AbortSignal,progress:(n:number,total:number)=>void):Promise<Stage>{
  // Limit canvas backing pixels on mobile, without changing original sprite frames.
  const width=Math.max(320,host.clientWidth);
  const DPR=Math.min(1.35,Math.max(.75,width/W*(window.devicePixelRatio||1)));
  const fxDPR=DPR*(innerWidth<800?.64:.82);
  fx.width=Math.round(W*fxDPR);fx.height=Math.round(H*fxDPR);
  const effectsCtx=fx.getContext('2d',{alpha:true});
  if(!effectsCtx)throw Error('無法啟動獨立特效圖層。');
  const frames=new Map<string,HTMLImageElement>();
  const urls=[...src.paths.entries()];
  let n=0;
  const stage=await loadImage(src.stage,signal);
  const target=src.target?await loadImage(src.target,signal):null;
  for(let batch=0;batch<urls.length;batch+=6){
    await Promise.all(urls.slice(batch,batch+6).map(async([key,url])=>{
      const image=await loadImage(url,signal);
      if(image.naturalWidth!==src.manifest.width||image.naturalHeight!==src.manifest.height)
        throw Error('素材格尺寸不一致：'+key);
      frames.set(key,image);progress(++n,urls.length);
    }));
  }
  signal.throwIfAborted();
  const preference=new URLSearchParams(location.search).get('renderer');
  if(preference==='canvas')
    return canvasStage(host,fx,src,stage,target,frames,effectsCtx,DPR,fxDPR);
  const app=new Application();
  try{
    await app.init({width:W,height:H,resolution:DPR,backgroundAlpha:0,antialias:true,autoStart:false,sharedTicker:false,preference:'webgl',powerPreference:'low-power'});
  }catch{
    try{app.destroy()}catch{}
    return canvasStage(host,fx,src,stage,target,frames,effectsCtx,DPR,fxDPR);
  }
  if(signal.aborted){app.destroy(true,{children:true});signal.throwIfAborted()}
  // A hardware Pixi renderer is preferred. Emulated WebGL often queues a
  // software GPU process and costs more than compositing the same RGBA poses
  // in Canvas2D. This local check has no persistence or telemetry.
  if(preference!=='webgl'){
    try{
      const gl=(app.renderer as unknown as {gl?:WebGL2RenderingContext}).gl;
      const dbg=gl?.getExtension('WEBGL_debug_renderer_info');
      if(gl&&dbg&&/swiftshader|llvmpipe|software rasterizer|mesa offscreen/i.test(String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))){
        app.destroy(true,{children:true});
        return canvasStage(host,fx,src,stage,target,frames,effectsCtx,DPR,fxDPR);
      }
    }catch{}
  }
  const canvas=app.canvas as HTMLCanvasElement;
  canvas.className='render-canvas';canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  const textures=new Map<string,Texture>();
  const texture=(f:string)=>{let t=textures.get(f);if(!t){t=Texture.from(frames.get(f)!);textures.set(f,t)}return t};
  const backTex=Texture.from(stage),bg=new Sprite(backTex);
  bg.width=W;bg.height=H;app.stage.addChild(bg);
  const world=new Container();
  app.stage.addChild(world);
  const shadow=new Graphics().ellipse(0,0,68,11).fill({color:0x050916,alpha:.47});
  const targetShadow=new Graphics().ellipse(0,0,68,9).fill({color:0x050916,alpha:.38});
  const {floor,tx}=stageBounds(src);
  const interim=Texture.from(frames.values().next().value!);
  const character=new Sprite(interim);
  character.anchor.set(src.manifest.pivot[0]/src.manifest.width,src.manifest.pivot[1]/src.manifest.height);
  character.scale.set(ACTOR_SCALE);
  const targetTex=target?Texture.from(target):null;
  const opponent=targetTex?new Sprite(targetTex):null;
  world.addChild(targetShadow);
  if(opponent){
    opponent.anchor.set(.455,.973);
    opponent.scale.set(346/opponent.texture.height);
    world.addChild(opponent);
  }else{
    const stand=new Graphics().roundRect(-14,-137,28,137,5).fill(0x323b52)
      .ellipse(0,-121,44,48).fill(0x1b2738).ellipse(0,-121,39,42).stroke({color:0x73808a,width:2})
      .ellipse(0,-121,28,29).stroke({color:0xc5905b,width:2}).ellipse(0,-121,8,9).fill(0xeeb777)
      .roundRect(-34,-11,68,11,2).fill(0x161c2a);
    stand.position.set(tx,floor);world.addChild(stand);
  }
  world.addChild(shadow,character);
  targetShadow.position.set(tx,floor+4);
  let lastFile='',dead=false,contextGone=false;
  const lost=()=>{contextGone=true};
  canvas.addEventListener('webglcontextlost',lost);
  return {
    renderer:'PixiJS / WebGL',
    unrendered:()=>contextGone,
    draw(d){
      if(dead||contextGone)return;
      if(d.frame.file!==lastFile){character.texture=texture(d.frame.file);lastFile=d.frame.file}
      // Airborne displacement is baked into each painted frame, not transformed a second time.
      character.position.set(d.frame.x,floor);
      shadow.position.set(d.frame.x,floor+3);shadow.scale.set(1-d.frame.lift/420);
      shadow.alpha=1-d.frame.lift/390;
      const {camera,impact,dt}=pose(d);
      world.position.set(camera.x,camera.y);world.scale.set(camera.zoom);
      if(opponent){
        const recoil=impact && dt<.18 ? (1-dt/.18):0;
        opponent.position.set(tx+recoil*(d.reduced?2:10),floor+1);
        opponent.tint=recoil>.7&&d.showFx&&!d.reduced?0xd5e8ff:0xffffff;
      }
      app.render();drawEffects(effectsCtx,fx,d,src,fxDPR);
    },
    dispose(){
      if(dead)return;dead=true;
      canvas.removeEventListener('webglcontextlost',lost);
      app.destroy(true,{children:true,texture:false,textureSource:false});
      const unique=new Set([...textures.values(),interim,backTex,...(targetTex?[targetTex]:[])]);
      for(const t of unique)t.destroy(true);
      for(const im of frames.values())im.src='';
      canvas.remove();
    }
  };
}
function canvasStage(host:HTMLDivElement,fx:HTMLCanvasElement,src:SourceAssets,bg:HTMLImageElement,target:HTMLImageElement|null,
 frames:Map<string,HTMLImageElement>,fxCtx:CanvasRenderingContext2D,DPR:number,fxDPR:number):Stage{
  const c=document.createElement('canvas');c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);
  c.className='render-canvas';c.setAttribute('aria-hidden','true');
  const ctx=c.getContext('2d',{alpha:false});if(!ctx)throw Error('裝置不支援 WebGL 或 Canvas2D。');
  host.append(c);
  const {floor,tx}=stageBounds(src);
  let dead=false;
  return {renderer:'Canvas2D',unrendered:()=>false,draw(d){
    if(dead)return;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    ctx.drawImage(bg,0,0,W,H);
    const {camera,impact,dt}=pose(d);
    ctx.save();ctx.translate(camera.x,camera.y);ctx.scale(camera.zoom,camera.zoom);
    ctx.fillStyle='rgba(3,6,16,.42)';ctx.beginPath();ctx.ellipse(d.frame.x,floor+3,68-d.frame.lift*.18,10,0,0,Math.PI*2);ctx.fill();
    if(target){
      const h=346,w=target.naturalWidth/target.naturalHeight*h;
      const r=impact&&dt<.18?(1-dt/.18):0;
      ctx.drawImage(target,tx-w*.455+r*(d.reduced?2:10),floor-h*.973,w,h);
    }else{
      ctx.fillStyle='#303752';ctx.fillRect(tx-8,floor-136,16,136);ctx.fillStyle='#1b2536';ctx.strokeStyle='#d4a779';
      ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(tx,floor-119,40,43,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(tx,floor-119,8,8,0,0,Math.PI*2);ctx.fillStyle='#d4a779';ctx.fill();
    }
    const im=frames.get(d.frame.file)!;
    ctx.drawImage(im,d.frame.x-src.manifest.pivot[0]*ACTOR_SCALE,
      floor-src.manifest.pivot[1]*ACTOR_SCALE,src.manifest.width*ACTOR_SCALE,src.manifest.height*ACTOR_SCALE);
    ctx.restore();drawEffects(fxCtx,fx,d,src,fxDPR);
  },dispose(){if(dead)return;dead=true;c.remove();frames.clear()}};
}
