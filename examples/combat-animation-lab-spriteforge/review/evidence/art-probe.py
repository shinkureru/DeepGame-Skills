from pathlib import Path
import hashlib,json
from PIL import Image
root=Path(__file__).resolve().parents[2]
r=lambda f:json.loads(f.read_text())
source=root/'animation/out'
m=r(source/'manifest.json')
rg=r(source/'registration-qa.json')['frames']
atlas_dir=root/'integration/delivery/forge-export/aseprite'
aj=r(atlas_dir/'silver-tempest.json')
img=Image.open(atlas_dir/'silver-tempest.png')
pages={t['name']:t for t in aj['meta']['frameTags']}
seen=set()
margin=[512]*4
registration_error={}
for clip, rec in m['clips'].items():
    tag=pages[clip]
    for i, f in enumerate(rec['frames']):
        fn=source/f
        with Image.open(fn) as im:
            assert im.mode=='RGBA' and im.size==(512,512),f
            alpha=im.getchannel('A')
            assert alpha.getextrema()==(0,255), f
            l,t,ri,b=alpha.getbbox()
            assert min(l,t,512-ri,512-b)>0,(f,alpha.getbbox())
            margin=[min(k,n) for k,n in zip(margin,[l,t,512-ri,512-b])]
            info=rg[fn.stem]
            footlift=info['foot_lift']
            if footlift==0:
                registration_error[f]=b-1-m['pivot'][1]
            seen.add(hashlib.sha256(im.tobytes()).hexdigest())
            h=aj['frames'][tag['from']+i]
            x,y,w,hh=(h['frame'][k] for k in ('x','y','w','h'))
            assert im.tobytes()==img.crop((x,y,x+w,y+hh)).tobytes(),f
            delivery=root/'demo/dist/assets/actor'/f
            assert delivery.read_bytes()==fn.read_bytes()
            assert h['duration']==rec['durationsMs'][i]
sheets=[]
for sheet in sorted((root/'animation/raw').glob('*.png')):
    with Image.open(sheet) as im:
        assert im.mode=='RGBA',sheet.name
        hist=im.getchannel('A').histogram()
        assert hist[0]>im.width*im.height*.20 and sum(hist[249:])>10000
        sheets.append(dict(name=sheet.name,size=im.size,alpha0=hist[0],alpha255=hist[255],highAlpha249To255=sum(hist[249:])))
raw=r(root/'integration/evidence/codex-skill-discovery-raw.json')
names=[x['name'] for grp in raw['result']['data'] for x in grp['skills']]
decl=r(root/'integration/delivery/evidence/codex-skill-discovery.json')
assert len(decl['foundDeepGame'])==45
assert len(decl['foundForge'])==5
assert set(decl['foundDeepGame']+decl['foundForge']).issubset(set(names))
assert len(set(rg))==len(seen)==45 and len(sheets)==5 and len(pages)==10
print(json.dumps(dict(status='PASS',clipCount=len(pages),decodeUnique=len(seen),playedPositions=sum(len(x['frames']) for x in m['clips'].values()),events=sum(len(x['events']) for x in m['clips'].values()),alphaEdgeMinPixels=margin,groundPoseLowestPixelMinusPivotMinMax=[min(registration_error.values()),max(registration_error.values())],rawSheets=sheets,isolatedCodexSkillDefinitions=dict(deepgame=len(decl['foundDeepGame']),forge=len(decl['foundForge']),recognized=len(set(decl['foundDeepGame']+decl['foundForge'])&set(names)))),indent=2))
