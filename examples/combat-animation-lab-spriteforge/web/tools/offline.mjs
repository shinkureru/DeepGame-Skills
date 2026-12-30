/** Generate an actually local, double-clickable HTML using only the built asset files. */
import {readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';

const dist=resolve(process.argv[2]??'dist');
const script=join(dist,'index.html');
const read=async (p)=> await readFile(p,'utf8');
const imageRoots=join(dist,'assets');
const getFile=(base,p)=>{
  if(typeof p!=='string'|| !/^[a-zA-Z\d][a-zA-Z\d/_ .-]*$/.test(p)||
      p.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Invalid asset path '+p);
  const path=resolve(base,p);
  if(!path.startsWith(base+sep))throw Error('Asset path escapes root');
  return path;
};
const manifest=JSON.parse(await read(join(imageRoots,'actor','manifest.json')));
const ids=['idle','charge','dash','attack','combo','jumpHeavy','ultimate','recover','backstep','hurt'];
if(!Number.isInteger(manifest.width)||!Number.isInteger(manifest.height)||!Array.isArray(manifest.pivot)||
    !ids.every(id=>Array.isArray(manifest.clips[id]?.frames)&&manifest.clips[id].frames.length))throw Error('Missing final actor assets');
const scene=JSON.parse(await read(join(imageRoots,'scene.json')));
const entries=new Set([scene.stage??'stage.png',...(scene.target?[scene.target]:[])]);
for(const clip of Object.values(manifest.clips))for(const frame of clip.frames){
  getFile(join(imageRoots,'actor'),frame);entries.add('actor/'+frame);
}
const images={};
const types={'.png':'png','.webp':'webp','.jpg':'jpeg','.jpeg':'jpeg','.avif':'avif'};
for(const name of entries){
  const path=getFile(imageRoots,name),type=types[extname(path).toLowerCase()];
  if(!type)throw Error('Unsupported source image '+name);
  images[name]='data:image/'+type+';base64,'+(await readFile(path)).toString('base64');
}
let html=await read(script);
const js=html.match(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/);
if(!js)throw Error('No built module bundle');
const css=html.match(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/);
if(!css)throw Error('No built stylesheet');
const data=JSON.stringify({manifest,images,scene}).replace(/</g,'\\u003c');
const module=(await read(getFile(dist,js[1]))).replace(/<\/script/gi,'<\\/script');
const style=(await read(getFile(dist,css[1]))).replace(/<\/style/gi,'<\\/style');
html=html.replace(js[0],()=>'<script>window.__FORGE_OFFLINE__='+data+';</script><script type="module">'+module+'</script>');
html=html.replace(css[0],()=>'<style>'+style+'</style>');
const notices=(await read(join(dist,'THIRD_PARTY_NOTICES.txt'))).replace(/<\/script/gi,'<\\/script');
html=html.replace('</body>',()=>'<script type="text/plain" id="third-party-notices">'+notices+'</script></body>');
const out=resolve(process.argv[3]??join(dist,'Combat-Lab-Offline.html'));
await writeFile(out,html);
console.log('Offline file:',out,(await stat(out)).size,'bytes',entries.size,'embedded assets; no active server required.');
