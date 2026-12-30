"""Render an exact scene reference from character.blend without modifying that file.
blender -b character.blend --python render_art_plates.py -- path/to/plates
"""
import bpy,sys,math
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index("--")+1]).resolve();out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
s.render.image_settings.file_format="PNG";s.render.image_settings.color_mode="RGBA"
s.render.film_transparent=True
s.display.render_aa="8"
cam=s.camera; old_loc=cam.location.copy();old_rot=cam.rotation_euler.copy();old_size=cam.data.ortho_scale
def cam_at(pos,target,scale):
    cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.ortho_scale=scale
def render(name,sz):
    s.render.resolution_x=sz;s.render.resolution_y=sz;s.render.resolution_percentage=100
    s.render.filepath=str(out/(name+".png"))
    bpy.ops.render.render(write_still=True)
for name, camera in (("front",(8,0,1.08)),("right",(0,-8,1.08)),("back",(-8,0,1.08))):
    cam_at(camera,(0,0,1.08),2.62)
    render(name,512)
cam.location=old_loc;cam.rotation_euler=old_rot;cam.data.ortho_scale=old_size
pose={"pelvis":(0,-4,5),"spine":(4,6,-11),"head":(-5,-4,13),
      "shoulder.R":(-25,-35,-5),"elbow.R":(4,-27,0),"wrist.R":(-12,43,18),
      "shoulder.L":(17,16,-2),"elbow.L":(0,-21,6),"wrist.L":(-4,-8,-10),
      "hip.R":(-8,10,0),"knee.R":(0,8,0),"ankle.R":(8,-18,0),
      "hip.L":(7,-12,7),"knee.L":(0,16,0),"ankle.L":(-7,-4,0),"scarf":(0,-8,6),
      "coat.R":(-4,-6,0),"coat.L":(4,1,0)}
for k,r in pose.items():bpy.data.objects[k].rotation_euler=tuple(math.radians(a) for a in r)
bpy.data.objects["pelvis"].location.z-=.025
render("beauty",768)
