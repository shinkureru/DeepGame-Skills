import React,{useCallback,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {loadAssets,type SourceAssets} from './assets.ts';
import {createStage} from './stage.ts';
import {Engine,type Settings,type Snapshot} from './engine.ts';
import {SoundBank} from './audio.ts';
import {ACTIONS,type Mode} from './timeline.ts';
import './style.css';

type IconName='play'|'pause'|'prev'|'next'|'replay'|'bolt'|'audio'|'mute'|'layers'|'image'|'wave'|'loop';
const glyph:Record<IconName,React.ReactNode>={
 play:<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>,
 pause:<><path d="M9 5v14M15 5v14" strokeWidth="2.8"/></>,
 prev:<><path d="m16 5-10 7 10 7z" fill="currentColor" stroke="none"/><path d="M5 5v14"/></>,
 next:<><path d="m8 5 10 7-10 7z" fill="currentColor" stroke="none"/><path d="M19 5v14"/></>,
 replay:<><path d="M4 10a8 8 0 1 1 2 8M4 10V4m0 6h6"/></>,
 bolt:<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>,
 audio:<><path d="M4 9v6h4l5 4V5L8 9zM16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></>,
 mute:<><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6m0-6-5 6"/></>,
 layers:<><path d="m12 3 9 5-9 5-9-5zm-9 8 9 5 9-5m-18 4 9 5 9-5"/></>,
 image:<><rect x="4" y="4" width="16" height="16" rx="2"/><path d="m5 16 4-4 4 3 4-5 3 3"/><circle cx="9" cy="8" r="1"/></>,
 wave:<path d="M2 12h4l2-6 4 12 4-12 2 6h4"/>,
 loop:<><path d="m17 2 4 4-4 4m4-4H8a4 4 0 0 0-4 4m3 12-4-4 4-4m-4 4h13a4 4 0 0 0 4-4"/></>,
};
function Icon({name}:{name:IconName}){return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{glyph[name]}</svg>}

const speedList=[.25,.5,.75,1,1.25,1.5,2];
const formatTime=(ms:number)=> (ms/1000).toFixed(2).padStart(5,'0');
const num=(n:number,d=2)=>String(n).padStart(d,'0');
const defaultSettings:Settings={mode:'showcase',playing:true,loop:true,speed:1,showFx:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,source:false};
declare global{ interface Window{ __FORGE_CAPTURE__?: {duration:()=>number; seek:(ms:number)=>void; snapshot:()=>Snapshot|null} } }

function Arena(){
 const engine=useRef<Engine|null>(null), sound=useRef<SoundBank|null>(null);
 const settings=useRef<Settings>({...defaultSettings});
 const [state,setState]=useState(settings.current);
 const [assets,setAssets]=useState<SourceAssets|null>(null);
 const [snap,setSnap]=useState<Snapshot|null>(null);
 const snapRef=useRef<Snapshot|null>(null);
 const [ready,setReady]=useState(false);
 const [audible,setAudible]=useState(false);
 const [audioError,setAudioError]=useState('');
 const [load,setLoad]=useState({n:0,total:0});
 const [error,setError]=useState('');
 const mount=useRef<HTMLDivElement|null>(null);
 const vfx=useRef<HTMLCanvasElement|null>(null);
 const patch=useCallback((change:Partial<Settings>)=>{
    settings.current={...settings.current,...change};setState(settings.current);
 },[]);
 const toggle=useCallback(()=>{
   if(!engine.current)return;
   if(!settings.current.playing&&snapRef.current&&snapRef.current.time>snapRef.current.duration-1)engine.current.rewind();
   patch({playing:!settings.current.playing});
 },[patch]);
 const step=useCallback((dir:-1|1)=>{
   if(!engine.current)return;
   patch({playing:false});engine.current.step(dir);
 },[patch]);
 useEffect(()=>{
    if(!mount.current||!vfx.current)return;
    const controller=new AbortController(); const {signal}=controller;
    const host=mount.current, layer=vfx.current;
    const bank=new SoundBank();sound.current=bank;
    void (async()=>{
      try{
        const a=await loadAssets(signal);
        if(signal.aborted)return;
        setAssets(a);
        const stage=await createStage(host,layer,a,signal,(n,total)=>{if(!signal.aborted)setLoad({n,total})});
        if(signal.aborted){stage.dispose();return;}
        const inst=new Engine(a,stage,bank,()=>settings.current,s=>{
          snapRef.current=s;setSnap(s);
        },()=>patch({playing:false}),e=>{patch({playing:false});setError(e)});
        engine.current=inst;setReady(true);
        if(new URLSearchParams(location.search).has('capture')) {
          patch({playing:false});
          window.__FORGE_CAPTURE__={duration:()=>snapRef.current?.duration??0,
            seek:(ms)=>inst.seek(ms),snapshot:()=>snapRef.current};
        }
      }catch(e){
        if(!signal.aborted)setError(e instanceof Error ? e.message : String(e));
      }
    })();
    const visibility=()=>{
      if(document.hidden){setAudible(false);bank.mute()}
    };
    document.addEventListener('visibilitychange',visibility);
    return ()=>{
      controller.abort();engine.current?.dispose();engine.current=null;
      delete window.__FORGE_CAPTURE__; bank.dispose();
      document.removeEventListener('visibilitychange',visibility);
    };
 },[patch]);
 useEffect(()=>{
   const onKey=(e:KeyboardEvent)=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement)return;
     if(e.code==='Space'){e.preventDefault();toggle()}
     if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
     if(e.key==='ArrowRight'){e.preventDefault();step(1)}
   };
   window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
 },[toggle,step]);
 const choose=(mode:Mode)=>{
   if(!ready)return;
   if(settings.current.mode===mode)engine.current?.rewind();
   patch({mode,playing:true});
 };
 const toggleAudio=async()=>{
   if(!sound.current)return;
   if(audible){sound.current.mute();setAudible(false);return;}
   try{await sound.current.activate();setAudible(true);setAudioError('')}
   catch{setAudioError('裝置未允許播放音效。');setAudible(false)}
 };
 const action=ACTIONS.find(a=>a.id===snap?.frame.action)??ACTIONS[0];
 const nFrames=assets ? Object.values(assets.manifest.clips).reduce((n,c)=>n+c.frames.length,0):0;
 const uniqueFrames=assets?.paths.size??0;
 const currentSrc=snap?assets?.paths.get(snap.frame.file):undefined;
 const ratio=snap ? snap.time/snap.duration:0;
 return <div className="site">
   <header className="masthead">
     <a className="brand" href={location.href.split('#')[0]} aria-label="雷鳴斷界首頁"><span className="brand-mark"><Icon name="bolt"/></span><span>DEEPGAME <b>×</b> SPRITE FORGE<small>COMBAT ANIMATION LAB / 01</small></span></a>
     <div className="mastmeta"><span className="status-lamp"/> <span>2D FRAME STUDY</span><span className="desktop-only meta-divider">／</span><span className="desktop-only">SIDE VIEW</span></div>
   </header>
   <main className="shell">
     <div className="intro">
       <div className="intro-left"><div className="eyebrow"><span>實驗室 01</span><span>•</span><span>純 2D · 逐幀戰鬥</span></div>
       <h1>雷鳴<span>斷界</span><i lang="ja">らいめい</i></h1>
       <p>刀光未至，雷聲先斷。</p></div>
       <div className="intro-meta"><div><b>{ready?num(uniqueFrames):'…'}</b><span>獨立素材格</span></div><div><b>{ACTIONS.length}</b><span>招式</span></div></div>
     </div>
     <div className="layout">
       <section className="theatre" aria-label="動畫展示">
         <div className="theatre-top"><span className="theatre-location"><span className="diamond"/> {assets?.meta.title??'雨祭斷壇'}</span>
           <div className="view-tabs">
             <button className={!state.source?'active':''} aria-pressed={!state.source} onClick={()=>patch({source:false})}><Icon name="layers"/>戰鬥舞台</button>
             <button className={state.source?'active':''} aria-pressed={state.source} onClick={()=>patch({source:true})}><Icon name="image"/>原始格</button>
           </div>
         </div>
         <div className={'stage'+(state.source?' show-source':'')}>
           <div ref={mount} className="render-layer" aria-hidden="true"></div>
           <canvas ref={vfx} className="fx-layer" aria-hidden="true"></canvas>
           {ready&&!error&&<span className="stage-cell">SIDE-ON 2D <span>／</span> {state.source?'ALPHA SOURCE':'LIVE'}</span>}
           {state.source && currentSrc && <div className="source-view"><figure><img src={currentSrc} alt={action.label+'第 '+((snap?.frame.frame??0)+1)+' 格，透明背景實際原始角色圖'}/><i className="pivot" style={{left:(assets!.manifest.pivot[0]/assets!.manifest.width*100)+'%',top:(assets!.manifest.pivot[1]/assets!.manifest.height*100)+'%'}}/></figure></div>}
           {ready&&!error&&<div className="hud">
             <div className="hud-motion"><small>{state.mode==='showcase'?'連段演示':'單招檢視'}</small><b>{action.label}</b></div>
             <div className="hud-frame"><small>FRAME</small><b>{num((snap?.frame.frame??0)+1)} <span>/</span> {num(snap?.frame.frames??0)}</b></div>
           </div>}
           {(!ready||error)&&<div className={'loading'+(error?' error':'')} role="status">
             <span>FORGE / ASSET STREAM</span><b>{error?'畫面無法載入':'正在載入原始素材'}</b>
             <small>{error||(!load.total?'等待舞台與動畫設定…':('素材格 '+load.n+' / '+load.total))}</small>
             {error&&<button onClick={()=>window.location.reload()}>重新載入</button>}
           </div>}
         </div>
         <div className="transport">
           <div className="time-row">
             <time>{formatTime(snap?.time??0)}</time>
             <input aria-label="拖曳播放時間軸" type="range" min="0" max={Math.max(1,(snap?.duration??1)-.02)} step={.01}
              style={{'--progress':(ratio*100)+'%'} as React.CSSProperties} value={Math.min(snap?.time??0,Math.max(1,(snap?.duration??1)-.02))}
              onChange={e=>{patch({playing:false});engine.current?.seek(Number(e.currentTarget.value))}} disabled={!ready}/>
             <time>{formatTime(snap?.duration??0)}</time>
           </div>
           <div className="transport-row">
             <div className="transport-primary">
               <button className="icon-button" type="button" aria-label="回到起點" title="回到起點" onClick={()=>engine.current?.rewind()} disabled={!ready}><Icon name="replay"/></button>
               <button className="icon-button" type="button" aria-label="上一格" title="上一格 (←)" onClick={()=>step(-1)} disabled={!ready}><Icon name="prev"/></button>
               <button className="play-button" type="button" aria-label={state.playing?'暫停播放':'開始播放'} title="播放或暫停 (空白鍵)" onClick={toggle} disabled={!ready}><Icon name={state.playing?'pause':'play'}/></button>
               <button className="icon-button" type="button" aria-label="下一格" title="下一格 (→)" onClick={()=>step(1)} disabled={!ready}><Icon name="next"/></button>
               <button className={'icon-button'+(state.loop?' selected':'')} type="button" aria-label="循環播放" aria-pressed={state.loop} title="循環播放" onClick={()=>patch({loop:!state.loop})}><Icon name="loop"/></button>
             </div>
             <div className="transport-secondary">
               <label className="speed">倍速 <select aria-label="播放速度" value={state.speed} onChange={e=>patch({speed:Number(e.currentTarget.value)})}>
                 {speedList.map(s=><option key={s} value={s}>{s}×</option>)}
               </select></label>
               <button className={'icon-button'+(state.showFx?' selected':'')} type="button" aria-label="戰鬥特效" aria-pressed={state.showFx} title="戰鬥特效" onClick={()=>patch({showFx:!state.showFx})}><Icon name="bolt"/></button>
               <button className={'icon-button'+(audible?' selected':'')} type="button" aria-label="原創音效" aria-pressed={audible} title="原創音效" onClick={()=>void toggleAudio()}><Icon name={audible?'audio':'mute'}/></button>
             </div>
           </div>
           {audioError&&<div className="audio-error" role="status">{audioError}</div>}
         </div>
         <div className="theatre-footer">
           <div><Icon name="wave"/><span><strong>{state.source||!state.playing?'—':(snap?.fps||'—')}</strong> FPS <em>渲染</em></span></div>
           <div><span><strong>{snap?.frame.fps??'—'}</strong> FPS <em>素材基準</em></span></div>
           <div className="renderer">{snap?.renderer??'等待載入'}</div>
         </div>
       </section>
       <aside className="reel" aria-label="招式與素材切換">
         <div className="reel-head"><div><div className="eyebrow">ACTION REEL</div><h2>招式錄</h2></div><span>{state.mode==='showcase'?'ALL':num(ACTIONS.findIndex(x=>x.id===state.mode)+1)} / 10</span></div>
         <button className={'sequence'+(state.mode==='showcase'?' active':'')} type="button" onClick={()=>choose('showcase')} aria-pressed={state.mode==='showcase'} disabled={!ready}>
           <Icon name="play"/><span><b>完整戰鬥演示</b><small>CONTINUOUS SEQUENCE</small></span><i>↗</i>
         </button>
         <div className="clip-list">
           {ACTIONS.map(({id,label,en},i)=><button key={id} type="button" className={state.mode===id?'chosen':''} aria-pressed={state.mode===id}
             onClick={()=>choose(id)} disabled={!ready} aria-label={label+'／'+en}>
               <span className="clip-number">{num(i+1)}</span><span><b>{label}</b><small>{en}</small></span>
           </button>)}
         </div>
         <div className="motion-card">
           <span className="diamond"/> <div><small>{state.mode==='showcase'?'CURRENT BEAT':'FRAME NOTES'}</small><b>{action.en}</b><p>{action.note}</p></div>
         </div>
         <button className="motion-toggle" type="button" aria-pressed={state.reduced} onClick={()=>patch({reduced:!state.reduced})}><span className={'toggle'+(state.reduced?' on':'')}></span>減少閃光與運鏡</button>
       </aside>
     </div>
     <footer className="footer"><span>DEEPGAME <b>×</b> AGENT SPRITE FORGE</span><span>{nFrames? nFrames+' 幀引用 · ':''}人工分鏡與生成角色格／獨立特效層</span></footer>
   </main>
 </div>
}
if(new URLSearchParams(location.search).get('stageOnly')==='1')document.body.dataset.capture='stage';
createRoot(document.getElementById('root')!).render(<Arena/>);
