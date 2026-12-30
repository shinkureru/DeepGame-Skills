#!/usr/bin/env python3
"""Verify that the delivery actually contains the authored frames, not placeholders."""
import json, math
from hashlib import sha256
from pathlib import Path
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
o=ROOT/"out"
m=json.loads((o/"manifest.json").read_text())
assert sorted(m["clips"])==sorted(["idle","charge","dash","attack","combo","jumpHeavy","ultimate","recover","backstep","hurt"])
assert m["pivot"]==[256,437] and m["facing"]=="right"
assert m["width"]==m["height"]==512
media={}
for f in sorted((o/"frames").glob("*.png")):
    im=Image.open(f)
    assert im.mode=="RGBA" and im.size==(512,512)
    px=np.asarray(im)
    ys,xs=np.where(px[...,3]>=24)
    assert xs.min()>3 and xs.max()<508 and ys.min()>3 and ys.max()<508
    assert int(px[...,3].max())==255 and np.count_nonzero(px[...,3]==0)>512*512/3
    media[f"frames/{f.name}"]=(sha256(px.tobytes()).hexdigest(),(px[...,:3].astype(np.float32)/255)*(px[...,3:4].astype(np.float32)/255))
assert len(media)==m["uniqueDrawnFrames"]==45
assert len({d[0] for d in media.values()})==45
a=[]
for name,r in m["clips"].items():
    fs=r["frames"]
    assert all(f in media for f in fs)
    assert len(fs)==len(r["durationsMs"])==len(r["ticks"])
    assert min(r["durationsMs"])>0 and sum(r["durationsMs"])==r["durationMs"]
    assert all(0<=e["frame"]<len(fs) for e in r["events"])
    assert math.isclose(r["durationMs"],sum(r["ticks"])*1000/60,abs_tol=.5)
    pairs=zip(fs,fs[1:]+fs[:1] if r["loop"] else fs[1:])
    mae=[float(np.mean(np.abs(media[x][1]-media[y][1]))*255) for x,y in pairs]
    assert min(mae)>0
    a.append({"clip":name,"played_positions":len(fs),"unique_frames":len(set(fs)),"duration_ms":r["durationMs"],
       "adjacent_premultiplied_rgb_mae_min_nonzero":round(min(mae),4),
       "adjacent_premultiplied_rgb_mae_max":round(max(mae),4),"events":r["events"]})
out={"status":"pass","native_sheet_count":5,"decoded_unique_rgba_frames":len(media),"canvas":[512,512],"anchor":[256,437],
     "visibility":"RGBA pixel exact uniqueness, fully opaque coverage, true alpha, no boundary clipping, timeline/event bounds",
     "clips":a,"limit":"Difference statistics do not prove ideal drawing anatomy, smoothness or exact identity. Visual check per clip required."}
(o/"delivery-qa.json").write_text(json.dumps(out,indent=2,ensure_ascii=False)+"\n")
print(json.dumps({"status":"pass","frames":len(media),"clips":len(a)}))
