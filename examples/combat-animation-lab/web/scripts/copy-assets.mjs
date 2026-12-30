import {cp, access} from 'node:fs/promises';
await access(new URL('../assets/character/manifest.json', import.meta.url));
await cp(new URL('../assets/', import.meta.url), new URL('../'+(process.argv[2]??'dist')+'/assets/', import.meta.url), {recursive:true});

await cp(new URL('../THIRD_PARTY_NOTICES.txt',import.meta.url),new URL('../'+(process.argv[2]??'dist')+'/THIRD_PARTY_NOTICES.txt',import.meta.url));
