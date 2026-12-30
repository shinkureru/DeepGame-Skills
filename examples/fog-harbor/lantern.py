"""Original model and sprite lighting. Run in a fresh factory Blender background process."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

if not bpy.app.background or "--" not in sys.argv:
    raise RuntimeError("Use the documented background command in an empty output directory.")
out = Path(sys.argv[sys.argv.index("--")+1]).resolve()
out.mkdir(exist_ok=True, parents=True)
if any(out.iterdir()):
    raise RuntimeError("Output directory must be empty")
scene = bpy.data.scenes.new("Fog Harbor")
bpy.context.window.scene = scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 96
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = False
scene.cycles.seed = 7
scene.render.resolution_percentage = 100
scene.render.resolution_x = scene.render.resolution_y = 192
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Dusk')
scene.world.color = (.14,.19,.32)
pi = math.pi

def paint(name, color, metal=0, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    rgb = tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    bsdf.inputs['Base Color'].default_value=rgb
    bsdf.inputs['Roughness'].default_value=.43
    bsdf.inputs['Metallic'].default_value=metal
    if glow:
        bsdf.inputs['Emission Color'].default_value=rgb
        bsdf.inputs['Emission Strength'].default_value=glow
    return mat

indigo=paint('Deep ocean','213150')
dark=paint('Ink','0d1427')
blue=paint('Dyed canvas','24607a')
teal=paint('Sea glass','28a7a7')
ice=paint('Edge','8ceee0')
leather=paint('Boots','512e32')
hide=paint('Tobacco','9d4f31')
brass=paint('Brass','e2943a',.62)
gold=paint('Polished','ffcc68',.48)
coal=paint('Mask','080c17')
amber=paint('Lamp','ff991f',0,4)
flame=paint('Flame','ffe088',0,6)
eye=paint('Gleam','a5fff9',0,3)
red=paint('Ribbon','d8472a')
rust=paint('Dark fold','8e251c')
body=bpy.data.objects.new("Keeper",None)
scene.collection.objects.link(body)

def finish(mat, bevel=0):
    ob=bpy.context.object
    ob.parent=body
    ob.data.materials.append(mat)
    if bevel:
        m=ob.modifiers.new("Rim","BEVEL")
        m.width=bevel
        m.segments=2
    return ob

def orb(loc,dims,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=loc, rotation=rot)
    ob=finish(mat)
    ob.scale=dims
    for face in ob.data.polygons: face.use_smooth=True
    return ob

def cone(loc,h,base,top,mat,n=24,edge=.012):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=base,radius2=top,depth=h,location=loc)
    return finish(mat,edge)

def bar(a,b,r,mat,top=None,n=12):
    a,b=Vector(a),Vector(b)
    ob=cone((a+b)/2,(b-a).length,r,r if top is None else top,mat,n,min(r*.18,.015))
    ob.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return ob

def loop(loc,r,t,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,major_radius=r,minor_radius=t,location=loc,rotation=rot)
    return finish(mat)

def ribbon(points,mat):
    mesh=bpy.data.meshes.new('Cloth')
    mesh.from_pydata(points,[],[list(range(len(points)))])
    mesh.materials.append(mat)
    ob=bpy.data.objects.new('Fold',mesh)
    scene.collection.objects.link(ob)
    ob.parent=body
    ob.modifiers.new("Cloth","SOLIDIFY").thickness=.018

# Right hand is character-local -X. Never mirror the lantern or the bag.
for side in [-1,1]:
    x=side*.235
    bar((x,0,.17),(x,0,.83),.14,indigo,.18)
    orb((x,-.09,.15),(.19,.275,.15),leather)
    orb((x,-.09,.085),(.20,.282,.084),dark)
    cone((x,0,.31),.18,.16,.19,hide)
    loop((x,0,.375),.176,.022,brass)
cone((0,0,.955),.85,.485,.315,indigo,12)
cone((0,0,.56),.085,.494,.485,teal,12)
loop((0,0,.60),.475,.017,gold)
cone((0,0,.90),.12,.44,.425,leather)
orb((0,-.439,.90),(.1,.045,.082),gold)
orb((.39,-.255,.81),(.194,.15,.21),hide)
orb((.407,-.276,.905),(.186,.151,.115),leather)
orb((.448,-.417,.87),(.037,.02,.038),gold)
# Layered cape with back pleats
for i in range(10):
    a=-.58+i*.43
    b=a+.45
    def hem(theta,r,z):
        return (r*math.cos(theta),r*math.sin(theta),z)
    ribbon([hem(a,.34,1.39),hem(b,.34,1.39),hem(b,.606,.70),hem(a+.215,.666,.59),hem(a,.606,.70)],blue if i%2 else teal)
    bar(hem(a,.61,.70),hem(a+.215,.67,.59),.018,ice)
    bar(hem(a+.215,.67,.59),hem(b,.61,.70),.018,ice)
bar((.39,-.02,1.28),(.58,-.225,.94),.165,blue,.136)
orb((.58,-.24,.90),(.15,.145,.17),leather)
bar((.54,-.18,1.01),(.575,-.23,.96),.15,brass)
orb((.46,-.03,1.29),(.225,.25,.17),teal)
loop((0,0,1.365),.419,.138,rust)
loop((0,0,1.433),.425,.127,red)
ribbon([(.27,.25,1.42),(.66,.36,1.55),(1.0,.56,1.53),(.84,.50,1.41),(.94,.57,1.30),(.64,.38,1.34),(.23,.28,1.26)],red)
ribbon([(.26,.25,1.28),(.65,.39,1.35),(.89,.57,1.31),(.76,.40,1.23),(.83,.52,1.14),(.59,.44,1.15)],rust)
# Hood, inset face, luminous eyes.
orb((0,0,1.91),(.642,.565,.605),blue)
orb((0,-.282,1.881),(.531,.355,.464),dark)
orb((0,-.374,1.898),(.472,.288,.395),coal)
for side in [-1,1]:
    orb((side*.176,-.643,1.872),(.042,.031,.097),eye,(0,side*.08,0))
    orb((side*.578,-.216,1.88),(.09,.138,.155),brass)
    orb((side*.603,-.235,1.875),(.09,.132,.10),indigo)
# Wide brim, layered crown, asymmetrical gold fitting and windblown plume
cone((0,0,2.19),.103,.884,.68,indigo,32)
loop((0,0,2.154),.866,.025,brass)
cone((0,0,2.445),.44,.65,.40,blue,20,.032)
cone((0,0,2.292),.10,.66,.603,leather)
loop((0,0,2.346),.604,.026,gold)
bar((0,0,2.62),(.20,.055,2.879),.435,blue,.19,20)
bar((.18,.05,2.856),(.54,.17,2.917),.205,blue,.04,16)
orb((.553,.17,2.91),(.072,.07,.073),gold)
loop((0,-.645,2.337),.122,.027,gold,(pi/2,0,0))
orb((0,-.646,2.337),(.083,.04,.083),teal)
orb((0,-.676,2.36),(.041,.02,.045),ice)
for a in range(8):
    t=(a+.5)*pi/4
    orb((.635*math.cos(t),.635*math.sin(t),2.296),(.027,.027,.027),gold)
orb((.43,-.31,2.644),(.10,.055,.36),red,(0,.75,0))
orb((.56,-.261,2.55),(.076,.05,.264),gold,(0,.99,0))

def light(name,kind,loc,energy,rgb,size):
    data=bpy.data.lights.new(name,kind)
    data.energy=energy
    data.color=rgb
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.location=loc
    if kind=='AREA':
        data.shape='DISK'
        data.size=size
        ob.rotation_euler=(Vector((0,0,1.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    else:
        data.shadow_soft_size=size
    return ob

light('Softbox','AREA',(-3,-4,6),520,(1,.86,.70),4)
light('Fill','AREA',(4,-3,3),280,(.50,.68,1),4)
light('Moon','AREA',(1,3,4.5),670,(.42,.85,1),3)
camera=bpy.data.cameras.new("Fixed projection")
camera.type='ORTHO'
camera.ortho_scale=4.08
cam=bpy.data.objects.new("Camera",camera)
scene.collection.objects.link(cam)
cam.location=(0,-9,5.6)
cam.rotation_euler=(Vector((0,0,1.50))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.camera=cam

def pose(raised):
    # Two independent key poses. Arm segments use a fixed length, no image warp.
    shoulder=Vector((-.38,-.048,1.295))
    angle=1.21 if raised else -.39
    elbow=shoulder+Vector((-.27,-.30,-.04 if raised else -.19)).normalized()*.43
    wrist=elbow+Vector((-math.cos(angle),-1.28 if raised else -1.55,math.sin(angle))).normalized()*.48
    bar(shoulder,elbow,.192,blue,.147)
    orb(elbow,(.149,.15,.153),blue)
    bar(elbow,wrist,.15,teal,.105)
    bar(elbow.lerp(wrist,.71),elbow.lerp(wrist,.89),.127,brass)
    orb(wrist,(.142,.14,.14),leather)
    x,y,z=wrist
    loop((x,y,z-.135),.151,.023,brass,(pi/2,0,0))
    z-=.50
    cone((x,y,z),.348,.173,.163,amber,6)
    for side in range(6):
        t=pi/6+side*pi/3
        dx,dy=.181*math.cos(t),.181*math.sin(t)
        bar((x+dx,y+dy,z-.18),(x+dx,y+dy,z+.18),.019,leather)
    cone((x,y,z+.232),.122,.235,.074,brass,6)
    cone((x,y,z-.202),.079,.174,.216,brass,6)
    orb((x,y,z-.261),(.049,.049,.059),gold)
    orb((x,y-.151,z),(.071,.028,.131),flame)
    point=light('Lantern','POINT',(x+.18,y-.08,z),17,(1,.32,.047),.23)
    point.parent=body

fixed=set(body.children)
for j,name in enumerate(('rest','lift')):
    pose(j)
    for i,direction in enumerate(('S','SW','W','NW','N','NE','E','SE')):
        body.rotation_euler.z=-i*pi/4
        scene.render.filepath=str(out/f"{name}-{direction}.png")
        bpy.ops.render.render(write_still=True)
    for ob in set(body.children)-fixed:
        bpy.data.objects.remove(ob,do_unlink=True)
print("PASS rendered 16 transparent views")
