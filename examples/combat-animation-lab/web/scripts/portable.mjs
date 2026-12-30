import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../'+(process.env.LAB_DIST_DIR??'dist')+'/',import.meta.url));
const src=path.join(root,'index.html');
let html=await readFile(src,'utf8');
const manifest=JSON.parse(await readFile(path.join(root,'assets/character/manifest.json'),'utf8'));
const files=['assets/character/manifest.json','assets/character/'+manifest.atlas,
  ...(await readdir(path.join(root,'assets/audio'))).filter(n=>n.endsWith('.wav')).map(n=>'assets/audio/'+n)];
const types={'.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.json':'application/json'};
const assets=Object.fromEntries(await Promise.all(files.map(async f=>[
  f,'data:'+types[path.extname(f)]+';base64,'+(await readFile(path.join(root,f))).toString('base64')
])));
const script=html.match(/<script\s+type="module"[^>]+src="([^"]+)"[^>]*><\/script>/);
const style=html.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/);
if(!script||!style)throw new Error('Cannot locate Vite chunks for portable build');
const code=(await readFile(path.join(root,script[1]),'utf8')).replace(/<\/script/gi,'<\\/script');
const css=(await readFile(path.join(root,style[1]),'utf8')).replace(/<\/style/gi,'<\\/style');
html=html.replace(style[0],()=>'<style>'+css+'</style>').replace(script[0],()=>
  '<script>window.__LAB_ASSETS__='+JSON.stringify(assets)+';</script><script type="module">'+code+'</script>');
const notices=await readFile(new URL('../THIRD_PARTY_NOTICES.txt',import.meta.url),'utf8');
const escaped=notices.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
html=html.replace('</body>',()=>'<template id="third-party-notices"><pre>'+escaped+'</pre></template>\n</body>');
const dest=process.argv[2]??path.join(root,'Combat-Animation-Lab-1.0.html');
await writeFile(dest,html,'utf8');
console.log('Portable build: '+dest+', '+Buffer.byteLength(html)+' bytes, '+files.length+' embedded assets.');
