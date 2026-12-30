"""Run using Blender 4.3.2 against anim/character-animated.blend; output staged in review only."""
import json
from pathlib import Path
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

review=Path(__file__).resolve().parent
lab=review.parent
manifest=json.loads((lab/'web/assets/character/manifest.json').read_text())
contract=json.loads((lab/'art/rig-contract.json').read_text())
s=bpy.context.scene
assert (s.frame_start,s.frame_end,s.render.fps)==(1,136,24)
assert s.camera.name=='LabCamera' and s.camera.data.type=='ORTHO'
assert s.render.film_transparent and len(bpy.data.libraries)==0
assert not [x for x in bpy.data.images if x.source=='FILE' and x.filepath]
joints={n:bpy.data.objects[n] for n in contract['joints']}
live=[n for n,j in joints.items() if j.animation_data and j.animation_data.action]
assert len(live)==19, live
poses={n:[] for n in joints}
joint_proj_error=0.
for i in range(136):
    s.frame_set(i+1)
    bpy.context.view_layer.update()
    w=joints['wrist.R'].matrix_world
    for k,anchor in [('guard','bladeGuardFromPivot'),('tip','bladeTipFromPivot')]:
        p=world_to_camera_view(s,s.camera,w@Vector(contract['weapon'][anchor]))
        x,y=p.x*manifest['frameWidth'],(1-p.y)*manifest['frameHeight']
        mx,my=manifest['tracking'][i][k]
        joint_proj_error=max(joint_proj_error,abs(mx-x),abs(my-y))
    for n,j in joints.items():
        q=j.matrix_world.to_quaternion()
        if q.w<0:q.negate()
        poses[n].append(tuple(round(v,5) for v in (*q,*j.matrix_world.translation)))
assert joint_proj_error<0.011, joint_proj_error
unique={k:len(set(v)) for k,v in poses.items()}
assert all(unique[k]>6 for k in ['root','spine','elbow.R','elbow.L','knee.R','knee.L','wrist.R','coat.L','scarf'])
for n,c in manifest['clips'].items():
    assert s.timeline_markers.get(n).frame==c['start']+1
    if n in manifest['hits']:assert s.timeline_markers.get('CONTACT '+n).frame==c['start']+1+manifest['hits'][n]
frames=[0,30,45,56,69,86,119,133]
temp=review/'.blender'
temp.mkdir(exist_ok=True)
for frame in frames:
    s.frame_set(frame+1)
    s.render.filepath=str(temp/f'frame-{frame:03}.png')
    bpy.ops.render.render(write_still=True)
(review/'blender-rig.json').write_text(json.dumps({'blender':bpy.app.version_string,'fps':s.render.fps,'keyedPivots':live,
    'uniqueWorldTransforms':unique,'frameNumbers0':frames,'maxProjectedTipGuardErrorPx':round(joint_proj_error,6)},indent=2)+'\n')
