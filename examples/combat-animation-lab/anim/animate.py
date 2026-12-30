"""Blender 4.3+ choreography compiler and projected contact export.

blender -b art/character.blend -t 4 -P anim/animate.py -- \\
    --output /tmp/ronin-frames --size 320 --save anim/character-animated.blend
"""
from __future__ import annotations
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Vector, Matrix

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from choreography import CLIPS, HITS, RATE, sample

def options():
    a = argparse.ArgumentParser()
    a.add_argument("--output", type=Path, required=True)
    a.add_argument("--size", type=int, default=320)
    a.add_argument("--save", type=Path)
    a.add_argument("--start", type=int, default=1)
    a.add_argument("--end", type=int)
    a.add_argument("--skip-render", action="store_true")
    a.add_argument("--workbench", action="store_true",
        help="Override renderer with material-colour workbench, for available CPU/headless testing")
    a.add_argument("--rig-contract", type=Path, default=HERE.parent/"art"/"rig-contract.json")
    return a.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])

def quat_deg(angles):
    return Euler(tuple(math.radians(a) for a in angles), "XYZ").to_quaternion()

def apply_q(obj, quat):
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = quat

def world_q(obj, quat):
    parent = obj.parent.matrix_world.to_quaternion() if obj.parent else Matrix.Identity(3).to_quaternion()
    apply_q(obj, parent.inverted() @ quat)

def update():
    bpy.context.view_layer.update()

def limb(o, a, b, c, target, pole, end_orientation, stats):
    first, mid, end = o[a], o[b], o[c]
    base = first.matrix_world.translation
    offset = Vector(target) - base
    distance = offset.length
    U = offset.normalized()
    # Rest translations are invariant; the relative pivot offsets are the IK segment lengths.
    l1, l2 = mid.location.length, end.location.length
    d = max(abs(l1-l2)+.0001, min(l1+l2-.0001, distance))
    side = Vector(pole)-base
    side = side - U*side.dot(U)
    if side.length < 1e-5:
        side = Vector((0,1,0)) - U*U.y
    if side.length < 1e-5:
        side = Vector((1,0,0)) - U*U.x
    side.normalize()
    proj = (l1*l1+d*d-l2*l2)/(2*d)
    height = math.sqrt(max(0.0,l1*l1-proj*proj))
    middle = base+U*proj+side*height
    reached = base+U*d
    for obj, child, aim in [(first,mid,middle-base),(mid,end,reached-middle)]:
        parent = obj.parent.matrix_world.to_quaternion() if obj.parent else Matrix.Identity(3).to_quaternion()
        rest = parent @ child.location.normalized()
        q = rest.rotation_difference(aim.normalized()) @ parent
        world_q(obj,q)
        update()
    world_q(end,end_orientation)
    update()
    stats[a] = round((end.matrix_world.translation-Vector(target)).length,5)

def blade_rotation(angles):
    az, el, roll = (math.radians(a) for a in angles)
    # Local sword +X maps to authored direction, with wrist roll around blade axis.
    return (Euler((roll,-el,az),"XYZ").to_quaternion())

def pose(o, x):
    o["root"].location = x["body"]
    for key, obj in [("pelvis","pelvis"),("chest","spine"),("head","head")]:
        apply_q(o[obj],quat_deg(x[key]))
    for i,side in enumerate("RL"):
        if "coat."+side in o:
            a = x["cloth"][i]
            apply_q(o["coat."+side], quat_deg((a*.39*(1 if side=="R" else -1), -a, a*.61)))
    if "scarf" in o:
        apply_q(o["scarf"],quat_deg(x["scarf"]))
    update()
    stats={}
    for side,foot,key,pole in [("R","rf","rb",(1.32,-.37,.55)),("L","lf","lb",(1.32,.39,.54))]:
        limb(o,"hip."+side,"knee."+side,"ankle."+side,x[foot],pole,quat_deg(x[key]),stats)
    limb(o,"shoulder.R","elbow.R","wrist.R",x["rh"],x["re"],blade_rotation(x["blade"]),stats)
    left_aim=quat_deg((7,-17,-22))
    limb(o,"shoulder.L","elbow.L","wrist.L",x["lh"],x["le"],left_aim,stats)
    return stats

def main():
    cfg=options()
    cfg.output=cfg.output.resolve()
    cfg.output.mkdir(parents=True,exist_ok=True)
    contract=json.loads(cfg.rig_contract.read_text())
    scene=bpy.context.scene
    scene.frame_set(1)
    objects={}
    for name,joint in contract["joints"].items():
        obj=bpy.data.objects.get(name)
        if obj is None:
            raise ValueError(f"missing contracted joint {name}")
        if (obj.parent.name if obj.parent else None) != joint["parent"]:
            raise ValueError(f"mismatched parent for {name}")
        if (obj.matrix_world.translation-Vector(joint["rest"])).length > 0.003:
            raise ValueError(f"bind position mismatch for {name}: {list(obj.matrix_world.translation)}")
        obj.animation_data_clear()
        objects[name]=obj
    cam=bpy.data.objects.get("LabCamera")
    if not cam or cam.type!="CAMERA":
        raise ValueError("LabCamera not found")
    if cam.data.type != "ORTHO" or abs(cam.data.ortho_scale-contract["camera"]["orthographicScale"]) > .001:
        raise ValueError("Camera orthographic scale mismatch")
    if (cam.location - Vector(contract["camera"]["position"])).length > .001:
        raise ValueError("Camera position mismatch")
    scene.camera=cam
    scene.render.resolution_x=scene.render.resolution_y=cfg.size
    scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGBA"
    scene.render.image_settings.color_depth="8"
    scene.render.image_settings.compression=28
    scene.render.fps=RATE
    scene.render.fps_base=1.0
    if cfg.workbench:
        scene.render.engine="BLENDER_WORKBENCH"
        s=scene.display.shading
        s.light="STUDIO"
        s.studiolight_rotate_z=0.4
        s.color_type="MATERIAL"
        s.show_shadows=True
        s.show_cavity=True
        s.cavity_type="BOTH"
        s.curvature_ridge_factor=1.45
        s.curvature_valley_factor=1.1
        s.show_specular_highlight=True
        scene.display.render_aa="8"
    frames=sum(count for count,_ in CLIPS.values())
    scene.frame_start=1
    scene.frame_end=frames
    def screen(v):
        co=world_to_camera_view(scene,cam,v)
        return [round(co.x*cfg.size,2),round((1-co.y)*cfg.size,2)]
    tracking=[]
    qa=[]
    manifest={"fps": RATE, "frameWidth": cfg.size,"frameHeight":cfg.size,"atlas":"atlas.png",
              "ground":dict(zip(["x","y"],screen(Vector((0,0,0))))), "clips":{},"hits":HITS,
              "tracking":tracking, "source":"Blender articulated offline render"}
    scene.timeline_markers.clear()
    idx=0
    previous_quats={}
    for name,(count,keys) in CLIPS.items():
        manifest["clips"][name]={"start":idx,"count":count}
        scene.timeline_markers.new(name,frame=idx+1)
        if name in HITS:
            scene.timeline_markers.new("CONTACT "+name,frame=idx+HITS[name]+1)
        for k in range(count):
            scene.frame_set(idx+1)
            err=pose(objects,sample(keys,k))
            for n,obj in objects.items():
                if n=="root":
                    obj.keyframe_insert("location",frame=idx+1)
                if obj.rotation_mode=="QUATERNION":
                    current=obj.rotation_quaternion.copy()
                    previous=previous_quats.get(n)
                    # q and -q pose identically, but scalar Blender channels
                    # must stay in one hemisphere to interpolate subframes.
                    if previous is not None and previous.dot(current) < 0:
                        current.negate()
                        obj.rotation_quaternion=current
                    previous_quats[n]=current
                    obj.keyframe_insert("rotation_quaternion",frame=idx+1)
            wrist=objects["wrist.R"].matrix_world
            pts={
                "guard":wrist@Vector(contract["weapon"]["bladeGuardFromPivot"]),
                "tip":wrist@Vector(contract["weapon"]["bladeTipFromPivot"]),
                "footR":objects["ankle.R"].matrix_world@Vector((0,0,-.148)),
                "footL":objects["ankle.L"].matrix_world@Vector((0,0,-.148)),
            }
            tracking.append({k:screen(v) for k,v in pts.items()})
            qa.append({
                "clip":name,"frame":k,"ikError":err,
                "world":{k:[round(el,4) for el in value] for k,value in pts.items()},
                "pose":[[round(q,5) for q in obj.rotation_quaternion] for obj in objects.values()
                        if obj.rotation_mode=="QUATERNION"],
            })
            idx+=1
    for obj in objects.values():
        if not obj.animation_data or not obj.animation_data.action: continue
        for fcurve in obj.animation_data.action.fcurves:
            # Store authored 24 Hz keys; no implicit overshoot between keys.
            for point in fcurve.keyframe_points:
                point.interpolation="LINEAR"

    (cfg.output/"manifest-unpacked.json").write_text(json.dumps(manifest,ensure_ascii=False)+"\n")
    (cfg.output/"pose-validation.json").write_text(json.dumps(qa,ensure_ascii=False)+"\n")
    scene.render.filepath="//frame-"
    scene.frame_set(1)
    if cfg.save:
        cfg.save.parent.mkdir(parents=True,exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(cfg.save.resolve()),compress=True)
    print(f"COMPILED {frames} frames; projected ground {manifest['ground']}; renderer {scene.render.engine}",flush=True)
    if cfg.skip_render:
        return
    scene.frame_start=cfg.start
    scene.frame_end=cfg.end or frames
    scene.render.filepath=str(cfg.output/"frame-")
    bpy.ops.render.render(animation=True)

if __name__=="__main__":
    main()
