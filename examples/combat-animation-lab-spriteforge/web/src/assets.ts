import { parseManifest, type Manifest, type SceneMeta } from './timeline.ts';

declare global {
  interface Window { __FORGE_OFFLINE__?: { manifest:unknown;images:Record<string,string>;scene?:SceneMeta }; }
}
export type SourceAssets = {manifest:Manifest; paths:Map<string,string>; stage:string; target:string|null; meta:SceneMeta};
export async function loadAssets(signal:AbortSignal):Promise<SourceAssets>{
  const base=import.meta.env.BASE_URL+'assets/';
  const embedded=window.__FORGE_OFFLINE__;
  const readJSON=async (name:string,optional=false)=>{
    const r=await fetch(base+name,{signal});
    if(!r.ok) {if(optional&&r.status===404)return undefined;throw Error(name+' ('+r.status+')');}
    const kind=r.headers.get('content-type')??'';
    if(optional&&!kind.includes('json'))return undefined;
    return r.json();
  };
  const manifest=parseManifest(embedded?.manifest??await readJSON('actor/manifest.json'));
  const meta=(embedded?.scene??await readJSON('scene.json',true)??{}) as SceneMeta;
  const path=(p:string)=>embedded?.images[p]??base+p;
  const root=new Map<string,string>();
  for(const c of Object.values(manifest.clips)) for(const file of c.frames) root.set(file,path('actor/'+file));
  return {manifest,paths:root,stage:path(meta.stage??'stage.png'),target:meta.target?path(meta.target):null,meta};
}
export async function loadImage(url:string,signal:AbortSignal):Promise<HTMLImageElement>{
  signal.throwIfAborted();
  const im=new Image();
  im.decoding='async';
  // The files and bundled data URIs remain local; nothing is sent externally.
  return await new Promise((resolve,reject)=>{
    const clean=()=>{im.onload=null;im.onerror=null;signal.removeEventListener('abort',abort)};
    const abort=()=>{clean();im.src='';reject(signal.reason??new DOMException('Aborted','AbortError'))};
    im.onload=()=>{clean();resolve(im)};
    im.onerror=()=>{clean();reject(Error('無法載入動畫素材 '+(url.length<200?url:url.slice(0,22)+'…')))};
    signal.addEventListener('abort',abort,{once:true}); im.src=url;
  });
}
