"""Verify the original neutral rig under Blender without mutating the source file."""
import json, math
from pathlib import Path
import bpy
from mathutils import Vector
contract=json.loads(Path(__file__).with_name("rig-contract.json").read_text())
joint=contract["joints"]
bpy.context.view_layer.update()
for n,spec in joint.items():
    obj=bpy.data.objects[n]
    assert obj.type=="EMPTY", n
    assert (obj.parent.name if obj.parent else None)==spec["parent"], n
    assert obj.rotation_mode=="XYZ" and all(abs(a)<1e-8 for a in obj.rotation_euler), n
    assert (obj.matrix_world.translation-Vector(spec["rest"])).length<1e-6,n
    assert obj.animation_data is None,n
camera=bpy.context.scene.camera
assert camera.name=="LabCamera" and camera.data.type=="ORTHO"
assert (camera.location-Vector(contract["camera"]["position"])).length<1e-6
assert abs(camera.data.ortho_scale-contract["camera"]["orthographicScale"])<1e-6
assert len(bpy.data.libraries)==0
assert not any(data.filepath for data in bpy.data.images if data.source=="FILE")
assert bpy.context.scene.render.film_transparent
assert bpy.context.scene.render.image_settings.color_mode=="RGBA"
weapon=bpy.data.objects["Tideglass original beveled recurved blade"]
wrist=bpy.data.objects["wrist.R"]
assert weapon.parent==wrist
def weapon_tip():
    w=wrist.matrix_world
    expected=w@Vector(contract["weapon"]["bladeTipFromPivot"])
    actual=min((weapon.matrix_world@pt.co for pt in weapon.data.vertices),key=lambda p:(p-expected).length)
    assert (actual-expected).length<.003
    return actual
start=weapon_tip()
elbow=bpy.data.objects["elbow.R"]
left=bpy.data.objects["wrist.L"].matrix_world.translation.copy()
elbow.rotation_euler.y=math.radians(-70)
bpy.context.view_layer.update()
end=weapon_tip()
assert (start-end).length>.75
assert (bpy.data.objects["wrist.L"].matrix_world.translation-left).length<1e-6
print(json.dumps({
 "status":"PASS","joints":len(joint),"meshes":sum(o.type=="MESH" for o in bpy.data.objects),
 "curves":sum(o.type=="CURVE" for o in bpy.data.objects),"materials":len(bpy.data.materials),
 "camera":camera.name,"external_libraries":len(bpy.data.libraries),
 "right_sword_tip_motion_m":round((start-end).length,5),
 "left_arm_delta_m":0.0
},ensure_ascii=False,indent=2))
