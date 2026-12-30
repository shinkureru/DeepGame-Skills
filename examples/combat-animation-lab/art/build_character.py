"""Original Tideglass Ronin object rig; Blender 4.3+, no external assets.
blender -b -t 4 --python build_character.py -- --output character.blend --preview beauty.png
"""
from __future__ import annotations
import argparse, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector, Quaternion

HERE=Path(__file__).resolve().parent
def opts():
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,default=HERE/"character.blend")
    p.add_argument("--preview",type=Path)
    p.add_argument("--size",type=int,default=768)
    return p.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
A=opts()
C=json.loads((HERE/"rig-contract.json").read_text())
bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
for data in (bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.cameras,bpy.data.lights):
    for obj in list(data):
        if obj.users==0: data.remove(obj)
scene=bpy.context.scene

def col(name):
    c=bpy.data.collections.new(name); scene.collection.children.link(c); return c
RIG=col("01 ・ Animation joints")
BODY=col("02 ・ Costume, anatomy & lacquer")
HEAD=col("03 ・ Face & wind-cut hair")
BLADE=col("04 ・ Tideglass blade")
SET=col("05 ・ Atlas camera & light")
J={}
def v(x): return Vector(x)
def srgb(x): return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def material(name,hexcode,rough=.6,metal=0):
    m=bpy.data.materials.new(name)
    rgb=tuple(srgb(int(hexcode[i:i+2],16)/255) for i in (0,2,4))
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=(*rgb,1)
    bs.inputs["Metallic"].default_value=metal
    bs.inputs["Roughness"].default_value=rough
    return m
M={k:material(*q) for k,q in {
    "teal":("01 Tide lacquer • sea jade","358B86",.43,.05),
    "tealD":("02 Tide lacquer • dark folds","215457",.62,0),
    "tealL":("03 Jade silk catches","69B9A7",.51,.05),
    "black":("04 Iron-charcoal layers","202433",.67,0),
    "blackL":("05 Night cloth midplane","394053",.64,0),
    "blackD":("06 Umber boots and glove shadow","181E2B",.54,0),
    "ivory":("07 Moon-linen kerchief","F3E2C5",.76,0),
    "ivoryD":("08 Moon-linen soft shadow","B7A5AF",.77,0),
    "gold":("09 Antique brass trim","C78D50",.48,.35),
    "goldL":("10 Brass bright edge","F2C37A",.46,.38),
    "bronze":("11 Brass engraved shadow","80514C",.49,.22),
    "burg":("12 Plum thread & collar lining","75536B",.71,0),
    "skin":("13 Warm alabaster skin","E9B499",.57,0),
    "skinD":("14 Warm ear, nose and jaw shadow","C4877F",.6,0),
    "skinL":("15 Skin cheek plane","F4CAB1",.55,0),
    "hair":("16 Ink-black hair base","1D263B",.48,0),
    "hairD":("17 Ink-black hair shadow","151C2E",.49,0),
    "hairL":("18 Indigo hair facets","39455D",.45,0),
    "hairH":("19 Indigo silk highlight","586880",.46,0),
    "eye":("20 Sea-glass iris","377777",.39,0),
    "steel":("21 Mirror edge • dawn steel","DAF2F1",.31,.42),
    "steelD":("22 Jade steel • blade core","81AAB3",.36,.45),
    "steelH":("23 Deep fuller steel","3C7180",.32,.48),
}.items()}

for name, spec in C["joints"].items():
    obj=bpy.data.objects.new(name,None); RIG.objects.link(obj)
    obj.empty_display_type="CIRCLE"; obj.empty_display_size=.048 if name!="root" else .22
    obj.rotation_mode="XYZ"
    p=spec["parent"]; obj.parent=J.get(p)
    rest=v(spec["rest"])
    obj.location=rest-v(C["joints"][p]["rest"]) if p else rest
    obj["rest_position"]=list(rest)
    obj["lab_pose_contract"]="Local XYZ Euler radians; zero is rest"
    J[name]=obj

def bind(obj,joint,world,collection):
    for collection0 in list(obj.users_collection): collection0.objects.unlink(obj)
    collection.objects.link(obj)
    origin=v(C["joints"][joint]["rest"]) if joint else v((0,0,0))
    obj.parent=J.get(joint)
    obj.location=v(world)-origin if joint else v(world)
    return obj

def assign(obj,ms):
    for k in ms: obj.data.materials.append(M[k])
def bevel(obj,amount,segments=2):
    if amount:
        m=obj.modifiers.new("Small bevels catch the key light","BEVEL")
        m.width=amount; m.segments=segments; m.limit_method="ANGLE"
        m=obj.modifiers.new("Preserve sculpt planes","WEIGHTED_NORMAL"); m.keep_sharp=True
def mesh(name,vs,fs,ms,joint,collection=BODY,inds=None,smooth=False,bevel_amt=0):
    m=bpy.data.meshes.new(name); m.from_pydata(vs,[],fs); m.validate(); m.update()
    o=bpy.data.objects.new(name,m); bind(o,joint,(0,0,0),collection);assign(o,ms)
    if inds is not None:
        for p,i in zip(m.polygons,inds): p.material_index=i
    if smooth:
        for p in m.polygons:p.use_smooth=True
    bevel(o,bevel_amt)
    return o
def ell(name,xyz,scale,mat,joint,collection=BODY,rotation=None,count=20,rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=count,ring_count=rings,location=xyz)
    o=bpy.context.object; o.name=name;bind(o,joint,xyz,collection); o.scale=scale
    if rotation is not None:o.rotation_euler=rotation
    assign(o,[mat])
    for p in o.data.polygons:p.use_smooth=True
    return o
def line(name,ps,r,mat,joint,collection=BODY,cyclic=False):
    c=bpy.data.curves.new(name,"CURVE"); c.dimensions="3D"; c.resolution_u=4
    c.bevel_depth=r; c.bevel_resolution=2; c.use_fill_caps=True
    sp=c.splines.new("POLY");sp.points.add(len(ps)-1)
    for p,co in zip(sp.points,ps):p.co=(*co,1)
    sp.use_cyclic_u=cyclic
    o=bpy.data.objects.new(name,c);bind(o,joint,(0,0,0),collection);assign(o,[mat]);return o

def loft(name,sections,mat,joint,collection=BODY,n=24,facet=None,smooth=True):
    """Elliptical XY cross-sections in world [z,cx,cy,rx,ry]."""
    s=[(x+rx*math.cos(t*2*math.pi/n),y+ry*math.sin(t*2*math.pi/n),z)
       for z,x,y,rx,ry in sections for t in range(n)]
    f=[tuple(reversed(range(n)))]
    ids=[0]
    for row in range(len(sections)-1):
        for a in range(n):
            b=(a+1)%n;k=row*n
            f.append((k+a,k+b,k+n+b,k+n+a));ids.append(facet(row,a,n) if facet else 0)
    f.append(tuple(range((len(sections)-1)*n,len(sections)*n)));ids.append(0)
    return mesh(name,s,f,[mat] if isinstance(mat,str) else mat,joint,collection,ids,smooth=smooth)

def sleeve(name,pt0,pt1,sections,mat,joint,collection=BODY,n=16,facets=None):
    """Swept elliptical rings from two points. radii are in the transverse axes."""
    p0=v(pt0); p1=v(pt1); axis=(p1-p0).normalized()
    u=axis.cross(v((0,1,0)))
    if u.length<.1:u=axis.cross(v((1,0,0)))
    u.normalize();w=axis.cross(u).normalized()
    verts=[]
    for t,rx,ry in sections:
        center=p0.lerp(p1,t)
        for k in range(n):
            a=k*2*math.pi/n
            verts.append(center+rx*math.cos(a)*u+ry*math.sin(a)*w)
    faces=[tuple(reversed(range(n)))];indexes=[0]
    for i in range(len(sections)-1):
        k=i*n
        for a in range(n):
            b=(a+1)%n
            faces.append((k+a,k+b,k+n+b,k+n+a));indexes.append(facets(i,a,n) if facets else 0)
    faces.append(tuple(range(len(verts)-n,len(verts))));indexes.append(0)
    return mesh(name,verts,faces,[mat] if isinstance(mat,str) else mat,joint,collection,indexes,True)

def panel(name,ps,mat,joint,collection=BODY,thick=.012,edge=0,edge_mat="gold"):
    # Triangular fan preserves deliberate material planes and warped panels.
    mid=tuple(sum(p[i] for p in ps)/len(ps) for i in range(3))
    o=mesh(name,[*ps,mid],[(i,(i+1)%len(ps),len(ps)) for i in range(len(ps))],[mat],joint,collection)
    s=o.modifiers.new("Garment or plate thickness","SOLIDIFY");s.thickness=thick
    bevel(o,min(thick*.38,.006))
    if edge: line(name+" embroidered edge",ps,edge,edge_mat,joint,collection,True)
    return o
def jewel(name,c,rx,ry,mat,joint,collection=BODY,axis="x"):
    x,y,z=c
    if axis=="x":
        ps=[(x,y,z+ry),(x,y+rx,z),(x,y,z-ry),(x,y-rx,z)]
        vs=[*ps,(x+.012,y,z)]
    else:
        ps=[(x,y,z+ry),(x+rx,y,z),(x,y,z-ry),(x-rx,y,z)]
        vs=[*ps,(x,y-.009,z)]
    return mesh(name,vs,[(i,(i+1)%4,4) for i in range(4)],[mat,"gold"],joint,collection,[0,1,1,0])
def point(j):return tuple(C["joints"][j]["rest"])

# Torso: geometric torso tapers and asymmetric split coat, not a scaled primitive.
loft("Layered sea-jade haori body",
 [(1.156,-.013,0,.126,.169),(1.240,-.020,0,.131,.168),(1.360,-.012,0,.151,.198),
  (1.488,-.012,0,.158,.226),(1.571,-.018,0,.125,.235),(1.624,-.020,0,.110,.167),
  (1.651,-.014,0,.089,.092)],["teal","tealD","tealL"],"spine",facet=lambda r,a,n:1 if a in range(6,15) else int(a in(20,21))*2)
loft("High underkimono collar",[(1.621,-.006,0,.081,.088),(1.705,.006,0,.069,.073),(1.738,.013,0,.067,.065)],"black","spine")
loft("Nape & neck",[(1.649,.008,0,.057,.057),(1.718,.009,0,.064,.063),(1.774,.011,0,.062,.061)],"skin","head")
# Ivory cross collar as sculpted, overlapping joined faces.
panel("Ivory crossed lapel / left",[(.046,.115,1.642),(.113,.124,1.600),(.166,.042,1.471),(.161,-.019,1.468),(.140,.017,1.529)],"ivory","spine",thick=.020,edge=.004,edge_mat="ivoryD")
panel("Ivory crossed lapel / right",[(.036,-.125,1.642),(.103,-.137,1.600),(.168,.079,1.394),(.155,.102,1.438),(.140,-.049,1.563)],"ivory","spine",thick=.020,edge=.004,edge_mat="ivoryD")
panel("Plum collar liner",[(.112,-.137,1.598),(.127,-.143,1.575),(.166,.051,1.417),(.172,.074,1.414)],"burg","spine",thick=.012)
# Slim chest armor, stepped lower weave accents and original four-ray crest
panel("Asymmetric night lacquer chest",[(.136,-.182,1.541),(.174,-.144,1.517),(.169,-.047,1.437),(.166,.149,1.418),(.140,.160,1.327),(.156,.02,1.255),(.140,-.163,1.298)],"blackL","spine",thick=.025,edge=.006,edge_mat="gold")
for i in range(3):
    z=1.287+.036*i
    line("Lacquer lacing seam "+str(i),[(.155,-.122,z+.034),(.179,-.060,z+.008),(.181,.035,z),(.143,.137,z+.038)],.0034,"bronze","spine")
jewel("Tideglass / chest mark",(.179,-.100,1.409),.035,.055,"tealL","spine")
jewel("Tideglass center pin",(.191,-.100,1.409),.011,.019,"goldL","spine")
# Waist base and segmented sash
loft("Waist under-weave",[(.984,.002,0,.141,.190),(1.078,-.01,0,.158,.201),(1.156,-.006,0,.151,.181),(1.181,-.005,0,.118,.157)],"black","pelvis")
loft("Wrapped plum sash",[(1.103,.001,0,.153,.199),(1.120,.001,0,.161,.197),(1.167,0,0,.150,.184),(1.195,-.004,0,.145,.171)],["burg","blackL"],"pelvis",facet=lambda r,a,n: 1 if r==1 and a in range(8,16) else 0)
for z,dx,dy in [(1.117,.163,.201),(1.181,.15,.180)]:
    line("Woven gold piping",[(dx*math.cos(t*math.tau/40),dy*math.sin(t*math.tau/40),z) for t in range(40)],.0041,"gold","pelvis",cyclic=True)
ell("Sash rope knot",(.166,-.028,1.153),(.033,.058,.034),"ivoryD","pelvis",rotation=(.4,0,.07))
jewel("Brass moon fastening",(.204,-.030,1.153),.041,.039,"tealL","pelvis")

# Divided cloak skirts, individually animated pivots. Side surfaces stay above knee.
for side,sign in [("R",-1),("L",1)]:
    j="coat."+side
    ps=[(.080,.17*sign,1.152),(-.120,.184*sign,1.142),(-.238,.238*sign,.990),
        (-.307,.272*sign,.735),(-.176,.276*sign,.646),(.033,.232*sign,.782),(.107,.194*sign,.995)]
    panel(side+" jade coat skirt",ps,"tealD" if side=="L" else "teal",j,thick=.025,edge=.0053)
    pp=[(-.018,.191*sign,1.104),(-.109,.207*sign,1.022),(-.211,.279*sign,.740),(-.173,.280*sign,.689),(-.090,.259*sign,.768),(.026,.226*sign,.964)]
    panel(side+" shade of inner fold",pp,"tealD",j,thick=.007)
    line(side+" jade trim fold",[(.076,.185*sign,1.111),(.033,.220*sign,.942),(-.039,.242*sign,.831),(-.170,.273*sign,.686)],.006,"tealL",j)
    for i in range(3):
        y=(.253+i*.005)*sign; z=.771-i*.025
        line(side+" embroidered tide "+str(i),[(-.163,y,z),(-.117,y,z+.028),(-.067,y,z+.027),(-.040,y,z+.055)],.003,"goldL",j)

# Anatomical articulated limbs: elbow and knee soft overlap.
for side,sign in [("R",-1),("L",1)]:
    sj,ej,wj=(k+"."+side for k in ("shoulder","elbow","wrist"))
    sh,el,wr=map(point,(sj,ej,wj))
    sleeve(side+" lamellar sleeve",sh,el,[(-.10,.044,.048),(.04,.098,.104),(.27,.090,.094),(.69,.069,.074),(.98,.057,.061),(1.13,.053,.056)],["teal","tealD","tealL"],sj,facets=lambda r,a,n:1 if a in (7,8,9,10,11) else (2 if a in (12,13) else 0))
    ell(side+" elbow self-material joint",el,(.057,.057,.065),"tealD",ej)
    pl=[(.063,.272*sign,1.617),(-.068,.283*sign,1.626),(-.109,.341*sign,1.548),(-.045,.354*sign,1.465),(.060,.335*sign,1.481),(.102,.296*sign,1.553)]
    panel(side+" faceted shoulder plate",pl,"blackL" if side=="R" else "tealD",sj,thick=.023,edge=.006)
    for i in range(2 if side=="R" else 1):
        z=1.477-i*.065; y=(.349-i*.006)*sign
        panel(side+" small articulated shoulder lamella "+str(i),[(.075,y,z+.057),(-.081,y,z+.050),(-.067,y,z-.024),(.058,y,z-.029)],"black",sj,thick=.019,edge=.0043)
    sleeve(side+" wrapped forearm",el,wr,[(-.08,.058,.057),(.09,.062,.059),(.31,.064,.063),(.72,.050,.051),(1.035,.039,.043),(1.10,.039,.042)],["black","blackL"],ej,facets=lambda r,a,n:int(4<a<10))
    p=v(el); q=v(wr)
    for idx,t in enumerate((.40,.54,.68,.82,.96)):
        sleeve(side+" brass-thread wrist wrap "+str(idx),p,q,[(t,.052-(t-.4)*.019,.054-(t-.4)*.020),(t+.023,.052-(t-.4)*.019,.054-(t-.4)*.020)],"gold" if idx in(0,4) else "ivoryD",ej,n=14)
    yy=sign*.368
    panel(side+" lacquer wrist armor",[(.055,yy,1.244),(-.007,yy,1.230),(-.005,yy+sign*.014,1.087),(.053,yy+sign*.008,1.074),(.081,yy,1.135)],"tealD",ej,thick=.013,edge=.0043)
    jewel(side+" wrist inlaid glass",(.025,yy+sign*.015,1.151),.022,.041,"tealL",ej,axis="y")
    x,y,z=wr
    ell(side+" fitted glove palm",(x+.014,y,z-.027),(.047,.031,.056),"blackD",wj,rotation=(.05,-.20,0))
    ell(side+" glove thumb grip",(x+.032,y-sign*.013,z-.053),(.037,.022,.034),"blackL",wj,rotation=(.08,.43,0))
    for i in range(4):
        ell(side+" glove knuckle "+str(i),(x-.018+i*.020,y+sign*.026,z-.033+i*.003),(.013,.012,.029 if side=="L" else .021),"blackL" if i%2==0 else "black",wj,rotation=(0,-.28,0),count=12,rings=8)

    hj,kj,aj=(k+"."+side for k in ("hip","knee","ankle")); h,k,a=map(point,(hj,kj,aj))
    sleeve(side+" folded hakama thigh",h,k,[(-.15,.093,.104),(.03,.120,.120),(.31,.114,.114),(.68,.096,.092),(1.07,.067,.074)],["blackL","black","tealD"],hj,facets=lambda r,a,n:2 if a==3 and r<3 else (1 if a in (9,10,11,12) else 0))
    for i in range(2):
        y=sign*(.198+.020*i)
        line(side+" tailor trouser stitch "+str(i),[(.059,y,1.022),(.085,y-.007*sign,.905),(.100,y-.015*sign,.736),(.068,y-.006*sign,.614)],.0038,"black" if i else "tealD",hj)
    ell(side+" padded knee",k,(.077,.077,.080),"black",kj)
    sleeve(side+" shin and wading boot",k,a,[(-.13,.060,.067),(.02,.083,.079),(.31,.080,.076),(.62,.066,.065),(1.06,.048,.058)],["blackD","blackL"],kj,facets=lambda r,a,n:int(2<a<9))
    yh=sign*.142
    shinline=[(.094,yh, .645),(.112,yh+sign*.060,.589),(.080,yh+sign*.057,.359),(.056,yh,.260),(.069,yh-sign*.052,.366),(.101,yh-sign*.062,.583)]
    panel(side+" fitted tapered shin guard",shinline,"tealD",kj,thick=.030,edge=.0057)
    line(side+" shin gold inlay",[(.104,yh,.588),(.106,yh,.506),(.086,yh,.358),(.063,yh,.282)],.005,"goldL",kj)
    for z in (.316,.269):
        y=yh+sign*.005
        line(side+" boot band",[(.069+.054*math.cos(t*math.tau/24)-.068,y+.062*math.sin(t*math.tau/24),z) for t in range(24)],.0063,"burg",kj,cyclic=True)
    x,y,z=a
    loft(side+" curved sole",[(.001,x+.058,y,.154,.068),(.022,x+.060,y,.163,.073),(.046,x+.056,y,.154,.072)],"blackD",aj,n=24)
    loft(side+" pointed tabi boot",[(.038,x+.056,y,.150,.069),(.072,x+.054,y,.150,.068),(.108,x+.022,y,.119,.063),(.158,x,y,.064,.058),(.195,x-.003,y,.054,.052)],["blackL","black","blackD"],aj,facet=lambda r,a,n:1 if a in range(5,18) else 0)
    line(side+" contrasting tabi toe stitching",[(x+.205,y-.002,.040),(x+.197,y-.003,.071),(x+.168,y-.003,.084),(x+.129,y,.103)],.004,"bronze",aj)
    for u in (.069,.105):
        pts=[(x+u-.028,y-.061,.071),(x+u-.020,y-.039,.101),(x+u,y,.108),(x+u+.020,y+.039,.095),(x+u+.025,y+.061,.067)]
        line(side+" tied armor shoe straps",pts,.008,"ivoryD",aj)

# Head sculpt cross-sections (local front +X); almond eyes sculpted as layered angled fans.
loft("Head / tapered jaw and cheekbone sculpt",
 [(1.735,.065,0,.039,.032),(1.761,.056,0,.072,.064),(1.805,.037,0,.107,.090),
  (1.863,.019,0,.133,.110),(1.926,.001,0,.127,.114),(1.977,-.022,0,.113,.107),
  (2.027,-.029,0,.084,.082),(2.057,-.030,0,.034,.042)],["skin","skinL","skinD"],"head",HEAD,n=32,facet=lambda r,a,n:2 if r<2 and 8<a<24 else (1 if r in(2,3) and a in (1,2,3,29,30,31) else 0))
ell("Sculpted nose bridge",(.145,0,1.848),(.033,.027,.047),"skinL","head",HEAD,rotation=(0,.36,0))
ell("Sculpted nose tip",(.161,0,1.828),(.025,.027,.018),"skin","head",HEAD)
line("Small mouth, relaxed",[(.138,-.031,1.787),(.148,-.010,1.791),(.149,.010,1.790),(.139,.029,1.787)],.0038,"skinD","head",HEAD)
for side,s in [("R",-1),("L",1)]:
    ell(side+" outer ear",(-.017,s*.108,1.849),(.035,.025,.059),"skin","head",HEAD,rotation=(s*.14,.18,0))
    ell(side+" ear fold",(-.012,s*.128,1.852),(.017,.010,.034),"skinD","head",HEAD,rotation=(s*.14,.18,0))
    # The wedge follows the face contour, including eyes' inward front edge.
    shape=[(.142,s*.039,1.882),(.136,s*.060,1.900),(.117,s*.084,1.901),(.095,s*.105,1.894),(.109,s*.099,1.875),(.131,s*.069,1.870)]
    panel(side+" eye lash silhouette",shape,"blackD","head",HEAD,thick=.003)
    inset=[(.146,s*.043,1.881),(.136,s*.062,1.895),(.119,s*.086,1.895),(.101,s*.099,1.891),(.111,s*.094,1.879),(.133,s*.066,1.874)]
    panel(side+" ivory almond eye",inset,"ivory","head",HEAD,thick=.0025)
    ell(side+" jade iris",(.128,s*.078,1.884),(.006,.015,.014),"eye","head",HEAD,rotation=(0,0,s*.56),count=16,rings=8)
    ell(side+" pupil",(.134,s*.079,1.885),(.004,.008,.008),"blackD","head",HEAD,rotation=(0,0,s*.56),count=12,rings=8)
    ell(side+" catchlight",(.139,s*.073,1.89),(.003,.0035,.0035),"steel","head",HEAD,count=8,rings=6)
    line(side+" stern diagonal eyebrow",[(.146,s*.044,1.920),(.129,s*.070,1.924),(.104,s*.101,1.914)],.006,"hair","head",HEAD)
    ell(side+" gold cuff earring",(-.009,s*.132,1.808),(.013,.012,.018),"goldL","head",HEAD)
    line(side+" cuff jade pendant",[(-.011,s*.132,1.805),(-.020,s*.131,1.773),(-.014,s*.134,1.756)],.006,"tealL","head",HEAD)

# Hair: cap with custom hairline, long triangulated overlapping tufts and directional streaks.
n=32
spec=[(1.916,-.041,.109,.120),(1.974,-.028,.133,.126),(2.034,-.037,.118,.113),(2.071,-.055,.090,.096),(2.101,-.069,.043,.051),(2.106,-.08,.016,.021)]
verts=[]
for i,(z,x,rx,ry) in enumerate(spec):
    for j in range(n):
        t=j*math.tau/n
        dz=(.079*max(0,math.cos(t))-.068*max(0,-math.cos(t))) if i==0 else .003*math.sin(t*3)
        verts.append((x+rx*math.cos(t),ry*math.sin(t),z+dz))
fs=[];ids=[]
for row in range(len(spec)-1):
    for i in range(n):
        j=(i+1)%n; a=row*n
        fs.append((a+i,a+j,a+n+j,a+n+i));ids.append(1 if 8<i<23 and row<3 else (2 if i in(1,3,10,28) else 0))
fs.append(tuple(range(len(verts)-n,len(verts))));ids.append(0)
mesh("Sculpted faceted ink hair cap",verts,fs,["hair","hairD","hairL"],"head",HEAD,ids,True)

def lock(name,centres,widths,mat="hair",ridge=.026):
    # Flattened diamond textureless topology with a highlight facet mounted above surface.
    c=[v(p) for p in centres]
    vs=[];fac=[];ids=[]
    for i,p in enumerate(c):
        d=c[min(i+1,len(c)-1)]-c[max(i-1,0)]
        tang=d.normalized()
        norm=v((.58,-.26,.8)) if p.y<0 else v((.48,.32,.83))
        u=tang.cross(norm).normalized()
        normal=u.cross(tang).normalized()
        w=widths[i]
        vs.extend((p+u*w,p+normal*ridge*(.65 if i==0 else 1 if i<len(c)-1 else .1),p-u*w,p-normal*.011))
    for i in range(len(c)-1):
        for k in range(4):
            a=4*i+k;b=4*i+(k+1)%4
            fac.append((a,b,b+4,a+4));ids.append(1 if k==0 else 0)
    fac.append(tuple(range(4)));ids.append(0)
    fac.append(tuple(reversed(range(len(vs)-4,len(vs)))));ids.append(0)
    return mesh(name,vs,fac,[mat,"hairL" if mat=="hair" else "hairH"],"head",HEAD,ids,True)
for idx,(ps,ws) in enumerate([
    ([(-.085,-.026,2.100),(.015,-.022,2.084),(.107,-.043,2.024),(.133,-.073,1.951),(.102,-.109,1.916)],[.041,.043,.043,.029,.001]),
    ([(-.069,.040,2.096),(.007,.068,2.074),(.085,.056,2.017),(.131,.025,1.932),(.120,-.004,1.883)],[.036,.043,.041,.020,.001]),
    ([(-.095,-.051,2.098),(-.018,-.088,2.079),(.050,-.117,2.013),(.087,-.126,1.945),(.052,-.133,1.903)],[.031,.035,.032,.020,.001]),
    ([(-.103,-.056,2.081),(-.078,-.113,2.044),(-.023,-.135,1.975),(-.034,-.134,1.881),(-.064,-.126,1.845)],[.031,.039,.038,.031,.001]),
    ([(-.068,.060,2.091),(-.029,.111,2.059),(-.001,.141,1.988),(-.023,.139,1.909),(-.074,.123,1.868)],[.030,.035,.034,.022,.001]),
    ([(-.055,.034,2.097),(-.157,.060,2.091),(-.236,.073,2.046),(-.297,.079,2.023)],[.039,.055,.033,.001]),
    ([(-.106,-.035,2.073),(-.177,-.071,2.041),(-.242,-.087,1.980),(-.283,-.083,1.950)],[.035,.051,.027,.001]),
    ([(-.111,.043,2.049),(-.182,.079,2.024),(-.227,.090,1.961),(-.274,.095,1.938)],[.037,.051,.029,.001]),
    ([(-.124,-.063,2.015),(-.165,-.105,1.974),(-.214,-.092,1.899),(-.263,-.073,1.866)],[.042,.045,.027,.001]),
    ([(-.140,.006,1.972),(-.169,.005,1.893),(-.205,.008,1.823),(-.266,.023,1.808)],[.044,.056,.038,.001]),
]):
    lock("Ink hair sculpted lock %02d"%idx,ps,ws,"hair" if idx not in (3,6,8) else "hairD",ridge=.019)
# Soft linen scarf with fixed original arc, animatable from cloth pivot.
loft("Overwrapped ivory neck scarf",[(1.653,-.004,0,.087,.082),(1.670,-.006,0,.093,.089),(1.694,.001,0,.085,.082),(1.710,0,0,.073,.072)],["ivory","ivoryD"],"spine",facet=lambda r,a,n:int(a in range(5,19) or r==1))
panel("Trailing moon-linen scarf", [(-.095,.031,1.698),(-.108,.100,1.681),(-.264,.131,1.579),(-.466,.171,1.573),(-.608,.173,1.477),(-.463,.120,1.499),(-.267,.092,1.509)],"ivory","scarf",thick=.016,edge=.003,edge_mat="ivoryD")
line("Trailing scarf shaded fold",[(-.128,.067,1.684),(-.276,.108,1.545),(-.444,.145,1.536),(-.540,.162,1.507)],.007,"ivoryD","scarf")
for z in (1.675,1.699):
    line("Ivory collar hem",[(.086*math.cos(i*math.tau/34),.084*math.sin(i*math.tau/34),z+.003*math.sin(i*math.tau/34)) for i in range(34)],.004,"ivoryD","spine",cyclic=True)

# Sword. Geometry origin is wrist.R, visible blade floats only beyond solid gold guard.
w=v(point("wrist.R"))
def sw(x,y,z):return tuple(w+v((x,y,z)))
sleeve("Sword silk-wrapped grip",sw(-.158,0,-.010),sw(.116,0,.005),[(0,.024,.024),(.24,.028,.027),(.95,.028,.026),(1,.025,.025)],"blackD","wrist.R",BLADE,20)
for i in range(9):
    p=-.141+i*.026
    ps=[sw(p+.010*math.sin(t*math.tau/20),.030*math.cos(t*math.tau/20),.031*math.sin(t*math.tau/20)+p*.065) for t in range(20)]
    line("Sword silk crossed wrapping "+str(i),ps,.0044,"burg" if i%2==0 else "ivoryD","wrist.R",BLADE,True)
ell("Sword inlaid pommel",sw(-.155,0,-.010),(.024,.033,.030),"goldL","wrist.R",BLADE)
sleeve("Eight-lobe brass sword guard",sw(.099,0,.007),sw(.132,0,.009),[(0,.065,.061),(.20,.073,.068),(.65,.071,.067),(1,.061,.055)],["gold","bronze"],"wrist.R",BLADE,16,lambda r,a,n: int(a%4==0))
ell("Sword guard jade collar",sw(.144,0,.009),(.037,.038,.049),"tealD","wrist.R",BLADE)
# Lateral and reflected faces of lightly recurved, beveled blade
sections=[(.150,.011,.051,.019),(.229,.012,.047,.019),(.495,.023,.042,.015),(.784,.043,.033,.012),(.911,.056,.025,.008),(.986,.065,.002,.001)]
verts=[]
for x,c,wide,th in sections:
    verts.extend([sw(x,0,c-wide),sw(x,-th,c-.41*wide),sw(x,-th,c+.61*wide),
                  sw(x,0,c+wide),sw(x,th,c+.61*wide),sw(x,th,c-.41*wide)])
faces=[tuple(reversed(range(6)))];ids=[1]
for row in range(len(sections)-1):
    k=row*6
    for i in range(6):
        j=(i+1)%6
        faces.append((k+i,k+j,k+6+j,k+6+i));ids.append([0,1,2,2,1,0][i])
faces.append(tuple(range(len(verts)-6,len(verts))));ids.append(0)
mesh("Tideglass original beveled recurved blade",verts,faces,["steel","steelD","steelH"],"wrist.R",BLADE,ids)
line("Narrow etched fuller",[sw(x,-th-.0005,c+.22*a) for x,c,a,th in sections[:-1]],.003,"steelH","wrist.R",BLADE)
for i in range(3):
    x=.231+i*.045
    line("Tide mark engraved into blade "+str(i),[sw(x-.007,-.0198,.026),sw(x+.002,-.0198,.012),sw(x+.011,-.0190,.028)],.0024,"tealD","wrist.R",BLADE)

# Fixed 2.5D atlas camera. Rest rig stays unposed in the saved source.
cam_data=bpy.data.cameras.new("LabCamera");cam=bpy.data.objects.new("LabCamera",cam_data);SET.objects.link(cam)
cam.location=C["camera"]["position"];cam.rotation_euler=(v(C["camera"]["target"])-cam.location).to_track_quat("-Z","Y").to_euler()
cam_data.type="ORTHO";cam_data.ortho_scale=C["camera"]["orthographicScale"];scene.camera=cam
def light(name,xyz,target,energy,color,size):
    data=bpy.data.lights.new(name,"AREA");data.energy=energy;data.color=color;data.shape="DISK";data.size=size
    o=bpy.data.objects.new(name,data);SET.objects.link(o);o.location=xyz;o.rotation_euler=(v(target)-o.location).to_track_quat("-Z","Y").to_euler()
light("Honey amber soft key",(3.3,-4.0,5.5),(0,0,1.2),615,(1,.88,.76),4.1)
light("Sea-glass rim",(-3.4,2.3,3.5),(0,0,1.2),510,(.65,.89,1),3.2)
light("Violet subtle fill",(1.7,3.5,4),(0,0,1.4),185,(.81,.77,1),4.5)
scene.world.color=(.24,.24,.24)
scene.render.engine="BLENDER_WORKBENCH"
shade=scene.display.shading
shade.light="STUDIO"; shade.studiolight_rotate_z=math.radians(26);shade.color_type="MATERIAL"
shade.show_shadows=True;shade.show_cavity=True;shade.cavity_type="BOTH"
shade.cavity_ridge_factor=1.1;shade.cavity_valley_factor=.74
shade.curvature_ridge_factor=1.0;shade.curvature_valley_factor=.84
shade.show_specular_highlight=True;shade.show_object_outline=False
scene.display.render_aa="16"
scene.view_settings.view_transform="Standard";scene.view_settings.look="None"
scene.render.resolution_x=384;scene.render.resolution_y=384;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode="RGBA"
scene.render.film_transparent=True
scene["lab_art_title"]="Tideglass Ronin / 潮璃"
scene["lab_authorship"]="Original procedural object rig. No third-party meshes, images, animation, or textures."
bpy.context.view_layer.update()
bpy.ops.object.select_all(action="DESELECT"); J["root"].select_set(True);bpy.context.view_layer.objects.active=J["root"]
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=="VIEW_3D":
            area.spaces.active.region_3d.view_perspective="CAMERA"
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type="MATERIAL"

A.output.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(A.output.resolve()),compress=True)
print(f"LAB_ART_BUILD {len(J)} joints, {sum(o.type=='MESH' for o in bpy.data.objects)} mesh parts, {len(M)} authored materials")
if A.preview:
    # Distinct beauty pose, not baked into rest rig.
    deg=lambda a:tuple(math.radians(x) for x in a)
    pose={"pelvis":(0,-4,5),"spine":(4,6,-11),"head":(-5,-4,13),
          "shoulder.R":(-25,-35,-5),"elbow.R":(4,-27,0),"wrist.R":(-12,43,18),
          "shoulder.L":(17,16,-2),"elbow.L":(0,-21,6),"wrist.L":(-4,-8,-10),
          "hip.R":(-8,10,0),"knee.R":(0,8,0),"ankle.R":(8,-18,0),
          "hip.L":(7,-12,7),"knee.L":(0,16,0),"ankle.L":(-7,-4,0),"scarf":(0,-8,6),
          "coat.R":(-4,-6,0),"coat.L":(4,1,0)}
    for k,r in pose.items():J[k].rotation_euler=deg(r)
    J["pelvis"].location.z-=.025
    scene.render.resolution_x=A.size;scene.render.resolution_y=A.size
    scene.render.filepath=str(A.preview.resolve())
    bpy.ops.render.render(write_still=True)
