#!/usr/bin/env python3
"""Register distinct source drawings on a single animation canvas, no inbetweening.

Input files come from Agent Sprite Forge assemble_frames.py ownership slicing.
Single uniform Lanczos scale; align the grounded boot line, and assign explicitly
authored vertical offsets to the independently drawn airborne poses. Nothing is
rotated, stretched or interpolated. Use upstream for atlas and clip validation.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
SIZE=512
PIVOT=(256,437)
SCALE=.88
LIFT={"dash_2":29,"dash_3":17,"backstep_1":24,"backstep_2":42,"jumpHeavy_1":30,
      "jumpHeavy_2":82,"jumpHeavy_3":42,"ultimate_3":19,"hurt_1":9}

def hashfile(p):
    return sha256(p.read_bytes()).hexdigest()

def clean(im):
    """Only low-opacity haze and strongly magenta antialias fringe are changed."""
    px=np.array(im)
    aa=px[...,3]
    solid=Image.fromarray(np.where(aa>=128,255,0).astype(np.uint8))
    near=np.asarray(solid.filter(ImageFilter.MaxFilter(9)))>0
    # The raw illustrations have true native alpha, with sub-1.6% colored haze.
    alpha_cut=(aa<=4)|((aa<=24)&(~near))
    low_removed=int(np.count_nonzero(alpha_cut&(aa>0)))
    px[alpha_cut]=0
    rgb=px[...,:3].astype(np.int16)
    boundary=np.asarray(Image.fromarray(px[...,3]).filter(ImageFilter.MinFilter(5)))<165
    # Remove only unnatural pink edge pixels in the dark navy/cyan costume. Do
    # not blur, desaturate the whole costume, or alter the substantial outline.
    excess=np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]
    fringe=boundary&(px[...,3]>4)&(excess>=40)&(rgb[...,0]>=155)&(rgb[...,2]>=130)
    edge_desat=int(np.count_nonzero(fringe))
    if edge_desat:
        gray=np.rint(.2126*rgb[...,0]+.7152*rgb[...,1]+.0722*rgb[...,2]).astype(np.uint8)
        px[...,0][fringe]=gray[fringe]
        px[...,1][fringe]=gray[fringe]
        px[...,2][fringe]=gray[fringe]
    return Image.fromarray(px),{"alpha_noise_zeroed":low_removed,"magenta_edge_neutralized":edge_desat}

def register(im,name,left_pad):
    cleaned,cleanup=clean(im)
    a=np.asarray(cleaned)[...,3]>127
    rows=np.flatnonzero(a.sum(axis=1)>7)
    if len(rows)<100: raise ValueError(f"{name}: no complete drawing")
    y_bottom=int(rows[-1])+1
    lower=np.where(a[max(0,y_bottom-43):y_bottom,:].sum(axis=0)>8)[0]
    cell_center=209+left_pad
    # Preserve original body composition while correcting minor sheet placement
    # drift, not shifting the character by a whole lunge or travel distance.
    mid=(int(lower[0])+int(lower[-1]))/2 if len(lower)>80 else cell_center
    center=round(cell_center+min(19,max(-19,(mid-cell_center)*.66)))
    scaled=cleaned.resize((round(cleaned.width*SCALE),round(cleaned.height*SCALE)),Image.Resampling.LANCZOS)
    x=round(PIVOT[0]-center*SCALE)
    y=round(PIVOT[1]-y_bottom*SCALE-LIFT.get(name,0))
    # Crop transparent extension of the Forge cell, never visible artwork.
    b=scaled.getchannel("A").getbbox()
    if b is None or min(x+b[0],y+b[1])<0 or x+b[2]>SIZE or y+b[3]>SIZE:
        raise ValueError(f"{name}: unsafe artwork placement {(x,y)} alpha={b}")
    out=Image.new("RGBA",(SIZE,SIZE))
    out.alpha_composite(scaled.crop(b),(x+b[0],y+b[1]))
    v=np.asarray(out)
    bbox=out.getchannel("A").point(lambda x:255 if x>16 else 0).getbbox()
    if bbox is None or min(bbox[0],bbox[1],SIZE-bbox[2],SIZE-bbox[3])<4:
        raise ValueError(f"{name}: alpha subject touches output boundary {bbox}")
    if not (np.any(v[...,3]==0) and np.any(v[...,3]>=128)):
        raise ValueError(f"{name}: invalid alpha")
    return out,dict(cleanup,base_source_xy=[center,y_bottom],foot_lift=LIFT.get(name,0),translation_xy=[x,y],shared_scale=SCALE,alpha_bbox=list(bbox))

def write_json(fn,obj):
    fn.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")

def package(out, allow_partial):
    p=json.loads((ROOT/"choreography.json").read_text())
    (out/"frames").mkdir(parents=True,exist_ok=True); report={}
    for sheet,names in p["sheets"].items():
        src=ROOT/"work"/f"sliced-{sheet}"
        if not (src/"animation.json").exists():
            if allow_partial: continue
            raise ValueError(f"Missing upstream slicing result sheet {sheet}")
        info=json.loads((src/"animation.json").read_text())
        if len(info["frames"])!=9: raise ValueError(f"sheet {sheet} count")
        pad=info["slicing"]["padding"][0]
        for frame,name in zip(info["frames"],names):
            ip=src/frame["file"]
            im=Image.open(ip).convert("RGBA")
            result,data=register(im,name,pad)
            op=out/"frames"/f"{name}.png"
            result.save(op,optimize=True)
            report[name]=dict(data,source_ownership_padding=info["slicing"]["padding"],
              pixels_from_outside_sheet_cell=frame.get("pixels_from_outside_cell",0),
              source_sheet=f"sheet-{sheet}.png",source_cell=frame["crop_id"],
              source_frame_sha256=hashfile(ip),processed_sha256=hashfile(op))
    if len({v["processed_sha256"] for v in report.values()})!=len(report):
        raise ValueError("Exact duplicates in independently drawn source frames")
    clips={}
    for clip,c in p["clips"].items():
        if not all(name in report for name in c["frames"]):
            if allow_partial: continue
            raise ValueError(f"{clip}: missing frames")
        # 60 Hz ticks -> a cumulative boundary rounding (sub-ms accuracy).
        boundaries=[0]
        for n in c["ticks"]: boundaries.append(boundaries[-1]+n)
        q=[round(n*1000/60) for n in boundaries]
        durations=[v-u for u,v in zip(q,q[1:])]
        clips[clip]={"fps":c["fps"],"loop":c["loop"],"frames":[f"frames/{n}.png" for n in c["frames"]],
           "ticks":c["ticks"],"durationsMs":durations,"durationMs":sum(durations),"events":c["events"]}
    meta={"schema":"deepgame.spriteforge.animation.v1","width":SIZE,"height":SIZE,"pivot":list(PIVOT),
       "facing":"right","artSource":"ImageGen reference-conditioned original drawn cells + Agent Sprite Forge native-alpha ownership slicing",
       "uniqueDrawnFrames":len(report),"clips":clips}
    write_json(out/"manifest.json",meta)
    write_json(out/"registration-qa.json",{"frames":report,"notes":["No decoded source frame used to stand in for a different pose via arbitrary image transform.",
      "Single uniform resampling, source ground/pivot registration, and planned vertical displacement for actual drawn air poses. No optical blending, rotation or frames synthesized by interpolation.",
      "All clip timings place the independently drawn frames on a 60 Hz authoring grid. Preview FPS does not create new poses.",
      "Exact PNG uniqueness and transparent bounds are checks, not proof of visual quality."]})
    forge_clips={}
    names=list(report)
    for n,c in clips.items():
        original=p["clips"][n]
        events=[{"at":x["frame"],"name":x["type"] if x["type"] in {"tell","impact","recover"} else "hit"} for x in c["events"]]
        for x in events:
            if x["name"]=="recover": x["name"]="custom:recover"
        forge_clips[n]={"frames":[names.index(Path(f).stem) for f in c["frames"]],
                    "ticks":original["ticks"],"loop_policy":"cycle" if c["loop"] else "oneshot",
                    "role":"player","events":events}
    forge={"schema":"generate2dsprite.animation_clips.v2","frames":[f"frames/{n}.png" for n in names],
           "anchor_px":list(PIVOT),"clips":forge_clips,"sampling":"linear","pixel_art":False,
           "art_source":"host_image","placeholder":False,"states":{"idle":"idle","moving":"dash","attack":"attack"}}
    write_json(out/"forge-input.json",forge)
    panel=Image.new("RGB",(5*190,9*207),(13,22,43))
    dr=ImageDraw.Draw(panel)
    font=ImageFont.load_default()
    for i,(name,data) in enumerate(report.items()):
        c=i%5;r=i//5;x=c*190;y=r*207
        src=Image.open(out/"frames"/f"{name}.png"); src.thumbnail((184,184),Image.Resampling.LANCZOS)
        dr.line((x+8,y+int(PIVOT[1]*184/512),x+181,y+int(PIVOT[1]*184/512)),fill=(40,74,100),width=1)
        panel.paste(src,(x+3,y),src)
        dr.text((x+8,y+185),f"{name}  {data['source_sheet']}:{data['source_cell']}",font=font,fill=(217,230,244))
    panel.save(out/"contact-sheet.png",optimize=True)
    print(json.dumps({"distinct_frames":len(report),"clips":list(clips),"manifest":str(out/"manifest.json")}))
if __name__=="__main__":
    par=argparse.ArgumentParser();par.add_argument("--out",type=Path,default=ROOT/"out");par.add_argument("--allow-partial",action="store_true")
    args=par.parse_args()
    package(args.out,args.allow_partial)
