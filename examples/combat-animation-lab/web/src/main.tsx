/// <reference types="vite/client" />
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ACTIONS, EN_NAMES, NAMES, type Action } from './timeline';
import { LabEngine, loadAssets, type Snapshot } from './runtime';
import './styles.css';

type IconName='mark'|'play'|'pause'|'back'|'next'|'reset'|'repeat'|'sound'|'mute'|'spark'|'arrow'|'timeline'|'help';
function Icon({name,size=19}:{name:IconName;size?:number}){
  const paths:Record<IconName,React.ReactNode>={
    mark:<><path d="m5 17 12-12 3-1-1 4L7 20M4 15l5 5M15 6l3 3"/><path d="m4 9 2-2M11 20l3-3" opacity=".4"/></>,
    play:<path d="m9 5 11 7-11 7z" fill="currentColor" strokeWidth="0"/>,
    pause:<><path d="M9 6v12M15 6v12" strokeWidth="2.6"/></>,
    back:<><path d="M6 5v14m13-13-9 6 9 6z"/></>,
    next:<><path d="M18 5v14M5 6l9 6-9 6z"/></>,
    reset:<><path d="M4 12a8 8 0 1 1 2 5.3M4 12V6m0 6h6"/></>,
    repeat:<><path d="m16 4 4 4-4 4M4 12V8h16m-12 4-4 4 4 4m12-8v4H4"/></>,
    sound:<><path d="M4 10h4l5-5v14l-5-5H4zM17 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></>,
    mute:<><path d="M4 10h4l5-5v14l-5-5H4zM17 10l4 4m0-4-4 4"/></>,
    spark:<><path d="M12 2v5m0 10v5M2 12h5m10 0h5m-5-5-5 2-5-2 2 5-2 5 5-2 5 2-2-5z"/></>,
    arrow:<path d="M5 12h14m-5-5 5 5-5 5"/>,
    timeline:<path d="M4 5v14m16-14v14M8 8h3m3 0h3M8 12h9m-9 4h3m3 0h3"/>,
    help:<><circle cx="12" cy="12" r="8"/><path d="M10 9a2.2 2.2 0 1 1 3 2c-1 .4-1 1.2-1 2m0 3h.01"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
const DATES=['I','II','III','IV','V','VI','VII','VIII','IX'];
const speeds=[.25,.5,1,1.5,2];
const fmt=(x:number)=>String(x).padStart(3,'0');
function App(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const runtime=useRef<LabEngine|null>(null);
  const [snap, setSnap]=useState<Snapshot|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    const guard=new AbortController();let instance:LabEngine|undefined;
    loadAssets(guard.signal).then(assets=>{
      if(guard.signal.aborted||!canvas.current)return;
      instance=new LabEngine(canvas.current,assets,setSnap);runtime.current=instance;
      if((import.meta.env.DEV||import.meta.env.MODE==='qa')&&new URLSearchParams(window.location.search).get('lab')==='qa')instance.enableQA();
    }).catch(e=>{if(!guard.signal.aborted)setError(e instanceof Error?e.message:'動畫載入失敗');});
    const keyboard=(e:KeyboardEvent)=>{
      const x=runtime.current;if(!x||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
      const el=e.target;
      if(el instanceof HTMLElement&&(el.closest('button,input,select,textarea,a,summary,[contenteditable]')))return;
      const s=x.snapshot();
      switch(e.code){
        case 'Space': e.preventDefault();x.toggle();break;
        case 'ArrowLeft': e.preventDefault();x.seek(s.frame-1);break;
        case 'ArrowRight': e.preventDefault();x.seek(s.frame+1);break;
        case 'Home': e.preventDefault();x.seek(0);break;
      }
    };
    window.addEventListener('keydown',keyboard);
    return ()=>{guard.abort();window.removeEventListener('keydown',keyboard);instance?.dispose();runtime.current=null;};
  },[]);
  const act=(sel:'combo'|Action,play=false)=>{
    const x=runtime.current;if(!x)return;
    x.select(sel);if(play)void x.play();
  };
  const s=snap;
  const combo=s?.selection==='combo';
  const frame=s?.frame ?? 0, max=(s?.total??1)-1;
  return <main className="lab-shell" data-ready={!!s}>
    <header className="top">
      <div className="brand"><span className="brand-icon"><Icon name="mark" size={25}/></span>
        <div><div className="brand-title">DEEPGAME <span>SKILLS</span></div><div className="micro brand-sub">ART & MOTION SERIES</div></div>
      </div>
      <div className="top-meta"><span className="badge muted">MOTION STUDY <b>01</b></span><span className="badge golden">LAB v1.0</span></div>
    </header>
    <section className="intro" aria-label="展示資訊">
      <div><div className="micro eyebrow"><i/> 2.5D MOTION LAB <span> / </span> ORIGINAL CHARACTER</div>
        <h1>Combat Animation <em>Lab</em></h1>
        <p>原創劍士「潮璃」。從蓄力到收刀，逐幀拆解一套完整連擊。</p>
      </div>
      <div className="rig-tag"><span className="rig-dot"/><div className="micro">BLENDER RIG</div><b>骨架取樣 · {s?.sampleFps??24} fps</b></div>
    </section>
    <div className="workbench">
      <section className="theater" aria-label="戰鬥展示與播放">
        <div className="stage">
          <canvas ref={canvas} id="combat-stage" aria-label="2.5D 劍士戰鬥演示"/>
          <span className="corner tl"/><span className="corner tr"/><span className="corner br"/><span className="corner bl"/>
          <div className="stage-head"><span className="micro stage-kicker">ARENA 01 / TIDEGLASS RONIN</span><h2>暮色演武場</h2></div>
          <div className="telemetry" aria-label="畫面更新率"><span className="indicator"/><strong data-testid="fps">{s?.fps||'––'}</strong><span>FPS</span></div>
          <div className="stage-foot"><span><span className="pill-dot"/>{s?.playing?'演示中':'檢視模式'}</span>
            <b data-testid="stage-action">{s?NAMES[s.action]:'動畫載入'}</b></div>
          <div className="hit-count" aria-label="命中數"><span className="micro">HITS</span><strong data-testid="hit-count">{s?.hitCount??0}</strong></div>
          {!s&&<div className="loading" role={error?'alert':'status'}><Icon name="mark" size={32}/><span>{error||'正在讀取角色圖集…'}</span>
            {error&&<small>請使用單檔版 HTML，或以本機 HTTP 開啟目錄版。</small>}</div>}
        </div>
        <div className="transport">
          <div className="time-head">
            <span className="micro"><Icon name="timeline" size={14}/> MOTION TIMELINE</span>
            <span className="frame-readout" data-testid="frame-label">{fmt(frame+1)} <i>/</i> {fmt(s?.total??0)} <small>FRAME</small></span>
          </div>
          <div className="timeline-bar">
            <div className="segments" aria-hidden="true">{s?.segments.map(seg=><span key={seg.action} className={seg.action===s.action?'focused':''} style={{flex:seg.count}} title={NAMES[seg.action]}/>)}</div>
            <input data-testid="scrubber" aria-label="動畫逐幀時間軸" type="range" min={0} max={max} step={1} value={frame} disabled={!s}
              aria-valuetext={''+(frame+1)+' / '+(s?.total??0)}
              onChange={e=>runtime.current?.seek(Number(e.currentTarget.value))}/>
          </div>
          <div className="deck-row">
            <div className="transport-buttons">
              <button type="button" className="square" data-testid="reset" aria-label="回到第一幀" title="回到第一幀 · Home" disabled={!s}
                onClick={()=>runtime.current?.seek(0)}><Icon name="reset" size={16}/></button>
              <button type="button" className="square" data-testid="step-prev" aria-label="上一幀" title="上一幀 · ←" disabled={!s||frame===0}
                onClick={()=>runtime.current?.seek((runtime.current?.snapshot().frame??frame)-1)}><Icon name="back" size={16}/></button>
              <button type="button" className="play-button" data-testid="play" aria-label={s?.playing?'暫停':'播放'} title="播放／暫停 · Space" disabled={!s}
                onClick={()=>runtime.current?.toggle()}><Icon name={s?.playing?'pause':'play'} size={20}/><span>{s?.playing?'暫停':'播放'}</span></button>
              <button type="button" className="square" data-testid="step-next" aria-label="下一幀" title="下一幀 · →" disabled={!s||frame>=max}
                onClick={()=>runtime.current?.seek((runtime.current?.snapshot().frame??frame)+1)}><Icon name="next" size={16}/></button>
            </div>
            <div className="transport-buttons transport-options">
              <button type="button" className="square" data-testid="loop" aria-pressed={s?.loop??false} aria-label="循環播放" title="循環播放" disabled={!s}
                onClick={()=>{const x=runtime.current;if(x)x.setLoop(!x.snapshot().loop);}}><Icon name="repeat" size={16}/></button>
              <label className="speed"><span>速度</span><select data-testid="speed" aria-label="播放速度" disabled={!s} value={s?.rate??1}
                onChange={e=>runtime.current?.setRate(Number(e.currentTarget.value))}>
                {speeds.map(n=><option key={n} value={n}>{n}×</option>)}</select></label>
            </div>
          </div>
        </div>
      </section>
      <aside className="control" aria-label="動作選擇與圖層控制">
        <div className="side-header"><div className="micro eyebrow">ACTION INDEX</div><h2>動作選擇</h2><p>單段檢視或串接完整連擊。</p></div>
        <button type="button" data-testid="combo" className={'combo'+(combo?' selected':'')} disabled={!s} aria-pressed={combo}
          onClick={()=>act('combo',true)}>
          <span className="combo-icon"><Icon name="mark" size={22}/></span><span><b>完整三段連擊</b><small>FULL COMBO</small></span><Icon name="arrow" size={17}/>
        </button>
        <div className="action-grid" role="group" aria-label="單一動作">
          {ACTIONS.map((action,index)=><button type="button" className={'action'+(s?.selection===action?' selected':'')}
            key={action} data-action={action} data-testid={'action-'+action} disabled={!s} aria-pressed={s?.selection===action} onClick={()=>act(action)}>
            <span>{DATES[index]}</span><b>{NAMES[action]}</b><small>{EN_NAMES[action]}</small>
          </button>)}
        </div>
        <div className="layers"><div className="micro layers-title">PRESENTATION LAYERS</div>
          <button type="button" data-testid="sound" aria-pressed={s?.audio??false} disabled={!s} onClick={()=>{const x=runtime.current;if(x)void x.setAudio(!x.snapshot().audio);}}>
            <Icon name={s?.audio?'sound':'mute'} size={16}/><span>打擊音效</span><i className="switch"/>
          </button>
          <button type="button" data-testid="fx" aria-pressed={s?.fx??true} disabled={!s} onClick={()=>{const x=runtime.current;if(x)x.setFx(!x.snapshot().fx);}}>
            <Icon name="spark" size={16}/><span>戰鬥特效</span><i className="switch"/>
          </button>
        </div>
        <div className="keyboard-help"><Icon name="help" size={14}/><span><kbd>Space</kbd> 播放 <kbd>←</kbd> <kbd>→</kbd> 逐幀</span></div>
      </aside>
    </div>
    <footer className="footer"><span>DEEPGAME SKILLS · COMBAT ANIMATION LAB / 01</span><span>ORIGINAL ART · LOCAL DEMO</span></footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
