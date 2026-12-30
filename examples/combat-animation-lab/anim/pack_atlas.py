"""Pack Blender RGBA samples, verify decoded atlas, and write QC evidence.

Requires Python >=3.10 and Pillow. No generated samples are invented.

python anim/pack_atlas.py --frames /tmp/ronin-frames \\
  --destination web/assets/character --evidence anim
"""
from __future__ import annotations
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

EXPECTED=("idle","charge","dash","hit1","hit2","hit3","recover","backstep","return")

def txt(path,value,compact=False):
    tmp=path.with_suffix(path.suffix+".tmp")
    tmp.write_text(json.dumps(value,ensure_ascii=False,
        **({"separators":(",",":")} if compact else {"indent":2}))+"\n",encoding="utf-8")
    tmp.replace(path)

def save_png(image,path,compress=6):
    tmp=path.with_suffix(path.suffix+".tmp")
    image.save(tmp,format="PNG",compress_level=compress)
    tmp.replace(path)

def sha(b):
    return hashlib.sha256(b).hexdigest()

def box(i,cols,w,h):
    return (i%cols*w, i//cols*h, (i%cols+1)*w, (i//cols+1)*h)

def assert_close(x,y,tol,prefix):
    if len(x)!=len(y) or any(abs(a-b)>tol for a,b in zip(x,y)):
        raise ValueError(f"{prefix} mismatch: {x} vs {y}")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--frames",type=Path,required=True)
    p.add_argument("--destination",type=Path,required=True)
    p.add_argument("--evidence",type=Path,required=True)
    a=p.parse_args()
    m=json.loads((a.frames/"manifest-unpacked.json").read_text())
    data=json.loads((a.frames/"pose-validation.json").read_text())
    clips=m["clips"]; count=sum(c["count"] for c in clips.values())
    w,h=m["frameWidth"],m["frameHeight"]
    cols=12
    rows=math.ceil(count/cols)
    assert tuple(clips)==EXPECTED and len(m["tracking"])==len(data)==count==136
    assert m["fps"]==24 and m["atlas"]=="atlas.png"
    assert max(cols*w,rows*h)<=4096, "Atlas exceeds 4096 edge"
    assert all(0<=m["ground"][k]<s for k,s in [("x",w),("y",h)])
    frames=sorted(a.frames.glob("frame-*.png"))
    assert [p.name for p in frames]==[f"frame-{i:04}.png" for i in range(1,count+1)]
    a.destination.mkdir(parents=True,exist_ok=True)
    a.evidence.mkdir(parents=True,exist_ok=True)
    m.update(columns=cols,rows=rows)
    atlas=Image.new("RGBA",(cols*w,rows*h))
    hashes=[]; bounds=[]; motion_stats={}; src=[]
    for i,source in enumerate(frames):
        x=Image.open(source)
        x.load()
        assert x.size==(w,h) and x.mode=="RGBA",f"bad format {source}"
        b=x.getchannel("A").getbbox()
        assert b and b[0]>2 and b[1]>2 and b[2]<w-2 and b[3]<h-2,f"clipped or empty {source}: {b}"
        for k,(sx,sy) in m["tracking"][i].items():
            assert 2<sx<w-2 and 2<sy<h-2,f"tracking outside source {source}, {k}: {sx},{sy}"
        bounds.append(b)
        hashes.append(sha(x.tobytes()))
        atlas.paste(x,box(i,cols,w,h))
        src.append(x)
    # Verify exact decoded atlas bytes, without assuming the PNG encoder or paths.
    mp=a.destination/m["atlas"]
    save_png(atlas,mp,9)
    encoded=Image.open(mp)
    encoded.load()
    for i,key in enumerate(hashes):
        assert sha(encoded.crop(box(i,cols,w,h)).tobytes())==key,f"atlas decode mismatch frame {i}"
    prev=None
    offset=0
    seam_diffs=[]
    for name,c in clips.items():
        first,length=c["start"],c["count"]
        assert first==offset
        seq=data[first:first+length]
        assert [d["frame"] for d in seq]==list(range(length)) and all(d["clip"]==name for d in seq)
        uniq=len(set(hashes[first:first+length]))
        assert uniq>=5, f"Suspicious repeated pose images: {name} ({uniq})"
        angles={sha(json.dumps(x["pose"],separators=(",",":")).encode()) for x in seq}
        assert len(angles)>=5,f"No sustained articulated motion: {name}"
        feet=[x["world"][k][2] for x in seq for k in ("footL","footR")]
        ik=[(v,x["frame"],joint) for x in seq for joint,v in x["ikError"].items()]
        assert min(feet) >= -.035, [name,min(feet)]
        mstats={"frames":length,"distinctRenderedFrames":uniq,"distinctArticulatedPoseSamples":len(angles),
                "minProjectedSoleZ_m":round(min(feet),4),"maxProjectedSoleZ_m":round(max(feet),4),
                "maxTargetClamp_m":max(ik)[0],"maxTargetClampAt":{"frame":max(ik)[1],"joint":max(ik)[2]}}
        if name in m["hits"]:
            j=m["hits"][name]
            assert 0<j<length-1
            pts=m["tracking"]
            mstats["contact"]={"clipFrame0":j,"seconds":round(j/m["fps"],6),"guard":pts[first+j]["guard"],
                "tip":pts[first+j]["tip"],"tipStepBeforeContactPx":round(math.dist(pts[first+j-1]["tip"],pts[first+j]["tip"]),2)}
            assert mstats["contact"]["tipStepBeforeContactPx"]>=4, [name,"contact ray barely moves"]
        motion_stats[name]=mstats
        if prev:
            for k in ("guard","tip","footR","footL"):
                assert_close(m["tracking"][first][k],m["tracking"][first-1][k],.03,(prev,name,k))
            same=hashes[first-1]==hashes[first]
            seam_diffs.append({"from":prev,"to":name,"exactRGBA":same,"alignedJoints":True})
        prev=name
        offset+=length
    for k in ("guard","tip","footR","footL"):
        assert_close(m["tracking"][len(hashes)-1][k],m["tracking"][0][k],.03,("return","idle",k))
    seam_diffs.append({"from":"return","to":"idle","exactRGBA":hashes[-1]==hashes[0],"alignedJoints":True})
    txt(a.destination/"manifest.json",m,True)
    dump={"checks":"PASS","renderer":"Blender 4.3.2 Workbench original art lighting/materials",
          "sourceFrameCount":count,"fps":m["fps"],"encodedAtlasSHA256":sha(mp.read_bytes()),
          "encodedAtlasBytes":mp.stat().st_size,"decodedAtlasBytes":cols*rows*w*h*4,
          "atlasSize":list(atlas.size),"sourceRGBAReadbackMatches":count,
          "distinctRenderedTotal":len(set(hashes)),
          "minimumTransparentBorderPx":min(min(b[0],b[1],w-b[2],h-b[3]) for b in bounds),
          "ground":m["ground"],"clips":motion_stats,"clipSeams":seam_diffs,
          "sha256DecodedFrames":hashes}
    txt(a.evidence/"animation-validation.json",dump)
    # Two representative samples per clip, in presentation order and with no FX.
    tile_w,tile_h=295,264
    chart=Image.new("RGBA",(tile_w*6,tile_h*3+52),(13,22,29,255))
    draw=ImageDraw.Draw(chart)
    def font(size):
        try: return ImageFont.truetype("DejaVuSans.ttf",size)
        except OSError: return ImageFont.load_default()
    title,lab,small=font(23),font(15),font(12)
    draw.text((18,14),"TIDEGLASS RONIN   /   ARTICULATED POSE READBACK     24 HZ   •   FX OFF",
              fill=(229,237,234),font=title)
    picks=[]
    for name,c in clips.items():
        frames_to_plot=sorted(set([max(1,c["count"]//4),m["hits"].get(name, c["count"]*3//4)]))
        for k in frames_to_plot:
            picks.append((name,k,c["start"]+k))
    for j,(name,k,idx) in enumerate(picks):
        x,y=j%6*tile_w,j//6*tile_h+52
        draw.rounded_rectangle((x+6,y+4,x+tile_w-6,y+tile_h-4),radius=8,fill=(26,39,46),outline=(52,75,80))
        im=src[idx].resize((237,237),Image.Resampling.LANCZOS)
        chart.alpha_composite(im,(x+(tile_w-237)//2,y+3))
        draw.text((x+16,y+tile_h-32),f"{name.upper():9} {k+1:02}/{clips[name]['count']:02}",
                  fill=(209,235,226),font=lab)
        if k==m["hits"].get(name):
            draw.text((x+197,y+tile_h-29),"CONTACT",fill=(241,189,113),font=small)
    save_png(chart.convert("RGB"),a.evidence/"pose-contact-sheet.png",6)
    print(json.dumps({k:v for k,v in dump.items() if k!="sha256DecodedFrames"}, indent=2))

if __name__=="__main__":
    main()
