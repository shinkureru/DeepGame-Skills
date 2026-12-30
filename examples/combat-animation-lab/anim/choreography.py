"""Tideglass Ronin choreography, in authored metres/deg and 24 Hz samples.

Pelvis and spine are FK; arms/legs use analytic two-link IK. Wrist absolute
aim is authored as sword azimuth/elevation/roll. No screen-space sprite pose
substitution: every frame is rendered from articulated geometry.
"""

RATE = 24
HITS = {"hit1": 6, "hit2": 5, "hit3": 8}

def p(base=None, **override):
    return {**(base or {}), **override}

# R = near/camera side. Z values for feet are ankle pivots, not soles.
guard = p(
    body=(-.035, 0, -.105), pelvis=(0, 3, -4), chest=(0, 5, -9), head=(0, -5, 3),
    rf=(.31, -.188, .148), lf=(-.31, .208, .148), rb=(0, 0, -8), lb=(0, 0, 15),
    rh=(.29, -.36, 1.21), lh=(.1, .367, 1.075),
    re=(-.38, -.65, .98), le=(-.34, .61, .98), blade=(-5, 29, 13),
    cloth=(0, 0), scarf=(0, 0, 0),
)
breath = p(guard, body=(-.033,.002,-.086), chest=(-1,4,-8),
           rh=(.291,-.357,1.234), lh=(.098,.367,1.09), blade=(-4,31,15), scarf=(1,2,3))
coil = p(guard,
    body=(-.15,.015,-.229), pelvis=(1,12,-19), chest=(2,7,-20), head=(-1,-12,28),
    rh=(-.216,-.30,1.39), lh=(.32,.23,1.235), re=(-.55,-.67,1.16), le=(-.10,.56,.96),
    blade=(-144,21,19), cloth=(7,14), scarf=(9,20,15),
)
crouch = p(coil, body=(-.169,.012,-.254), chest=(3,10,-25),
    rh=(-.242,-.315,1.37), lh=(.346,.24,1.22), blade=(-153,18,23), scarf=(10,17,18))
push = p(crouch, body=(.092,.004,-.089), pelvis=(1,17,-14), chest=(2,22,-15),
    rh=(-.09,-.365,1.26), lh=(.40,.29,1.35), rf=(.46,-.20,.36), lf=(-.50,.206,.165),
    rb=(0,-9,-6), lb=(0,24,13), blade=(-156,9,12), scarf=(8,38,26), cloth=(20,25))
launch = p(push, body=(.167,-.008,-.116), pelvis=(1,19,-10), chest=(0,17,-13),
    rh=(-.064,-.363,1.309), lh=(.407,.281,1.35), rf=(.49,-.2,.222), lf=(-.409,.205,.251),
    rb=(0,5,-6), lb=(0,22,17), blade=(-143,12,17))
plant = p(launch, body=(.077,-.012,-.179), pelvis=(0,12,-7), chest=(1,10,-16),
    rh=(-.09,-.364,1.39), lh=(.304,.328,1.27), rf=(.39,-.20,.148), lf=(-.35,.212,.148),
    rb=(0,0,-5), lb=(0,0,14), blade=(-131,31,19), scarf=(6,24,18), cloth=(11,14))

w1 = p(plant, body=(.008,-.02,-.16), pelvis=(1,9,-15), chest=(-1,4,-27),
    rh=(-.20,-.392,1.49), lh=(.34,.34,1.26),
    re=(-.48,-.65,1.08), blade=(-122,38,28), cloth=(10,12), scarf=(7,14,18))
a1 = p(plant, body=(.139,-.006,-.132), pelvis=(-4,16,8), chest=(-3,13,12), head=(2,-13,-18),
    rh=(.468,-.313,1.32), lh=(-.065,.354,1.18), re=(-.18,-.58,.99),
    blade=(-42,12,17), cloth=(13,17), scarf=(10,34,-3))
i1 = p(a1, body=(.17,-.008,-.164), pelvis=(-3,14,17), chest=(-2,11,15),
    rh=(.596,-.247,1.274), lh=(-.15,.36,1.16), re=(-.06,-.65,1.01),
    blade=(-7,3,9), scarf=(1,29,-17))
f1 = p(i1, body=(.14,-.004,-.19), pelvis=(-4,10,25), chest=(1,13,22), head=(1,-11,-23),
    rh=(.47,-.035,1.18), lh=(-.20,.38,1.19), re=(-.12,-.56,.97),
    blade=(39,-6,-5), cloth=(11,14), scarf=(-5,23,-39))
e1 = p(f1, body=(.078,.009,-.171), pelvis=(0,9,17), chest=(4,7,22), head=(0,-9,-18),
    rh=(.32,.064,1.247), lh=(-.12,.371,1.16), re=(-.08,-.48,.96),
    blade=(64,11,-18), cloth=(7,10), scarf=(2,9,-19))

w2 = p(e1, body=(.026,.013,-.205), pelvis=(3,5,19), chest=(5,8,21),
    rh=(.36,.028,1.115), lh=(-.12,.30,1.22), blade=(61,-20,-22),
    scarf=(5,4,-10), cloth=(5,7))
a2 = p(w2, body=(.108,-.018,-.169), pelvis=(1,11,10), chest=(1,12,13),
    rh=(.48,-.105,1.21), lh=(-.11,.36,1.18), blade=(31,-12,-7))
i2 = p(a2, body=(.146,-.018,-.123), pelvis=(-3,12,-1), chest=(-7,12,-6), head=(3,-15,12),
    rh=(.596,-.287,1.397), lh=(-.01,.412,1.18), re=(-.10,-.62,1.02), blade=(-2,10,12),
    scarf=(4,18,7), cloth=(19,13))
f2 = p(i2, body=(.095,-.026,-.086), pelvis=(-5,8,-16), chest=(-5,4,-17), head=(1,-5,18),
    rh=(.289,-.477,1.681), lh=(.17,.394,1.21), blade=(-55,47,23), scarf=(16,10,27),
    cloth=(13,19))
e2 = p(f2, body=(.026,-.014,-.107), pelvis=(-3,3,-15), chest=(-3,0,-20),
    rh=(.006,-.423,1.745), lh=(.27,.33,1.24), re=(-.42,-.63,1.27),
    blade=(-125,51,29), scarf=(10,1,29), cloth=(8,14))

w3 = p(e2, body=(-.072,-.012,-.172), pelvis=(-2,6,-14), chest=(-4,-6,-22),
    rh=(-.116,-.353,1.755), lh=(.18,.292,1.45), re=(-.42,-.67,1.36),
    blade=(-153,36,47), scarf=(8,-1,25))
r3 = p(w3, body=(.05,-.008,-.081), pelvis=(-1,12,-6), chest=(-3,13,-9),
    rh=(.22,-.326,1.845), lh=(.28,.271,1.48), re=(-.25,-.62,1.32),
    blade=(-47,72,25), scarf=(7,30,-7))
a3 = p(r3, body=(.136,-.011,-.124), pelvis=(-2,16,3), chest=(-3,20,6),
    rh=(.47,-.273,1.528), lh=(.185,.351,1.386), re=(-.12,-.55,1.22),
    blade=(-10,32,15), scarf=(3,34,-11), cloth=(18,25))
i3 = p(a3, body=(.188,-.011,-.226), pelvis=(-3,23,13), chest=(-1,23,11), head=(0,-17,-12),
    rh=(.594,-.29,1.13), lh=(-.032,.434,1.2), re=(-.17,-.63,.99),
    blade=(-4,-18,18), scarf=(9,37,-18), cloth=(23,33))
f3 = p(i3, body=(.183,-.006,-.282), pelvis=(-2,20,15), chest=(2,23,16), head=(0,-21,-14),
    rh=(.464,-.238,.822), lh=(-.16,.34,1.13), re=(-.25,-.51,.96),
    blade=(13,-42,7), scarf=(6,20,-18), cloth=(14,18))
e3 = p(f3, body=(.13,.004,-.242), pelvis=(1,15,10), chest=(4,13,8),
    rh=(.381,-.293,.874), lh=(-.09,.36,1.09), blade=(-3,-22,15),
    scarf=(3,12,-11), cloth=(8,10))

res1 = p(e3, body=(.062,.007,-.179), pelvis=(1,8,5), chest=(1,8,-4), head=(0,-9,5),
    rh=(.309,-.358,1.06), lh=(.05,.362,1.08), blade=(-8,11,18),
    scarf=(2,7,-4), cloth=(4,6))
res2 = p(guard, body=(.021,.006,-.129), rf=plant["rf"], lf=plant["lf"],
    rb=plant["rb"], lb=plant["lb"], rh=(.279,-.36,1.23), blade=(-14,36,12),
    scarf=(2,4,3), cloth=(2,3))
bprep = p(res2, body=(.043,.01,-.25), pelvis=(2,12,-10), chest=(2,5,-11), head=(0,-9,6),
    rh=(.233,-.375,1.16), lh=(-.033,.392,1.035),
    blade=(-15,28,20), scarf=(-3,-6,-12), cloth=(-7,-12))
bpush = p(bprep, body=(-.075,.014,.015), pelvis=(0,-11,-11), chest=(1,-8,-8), head=(0,9,8),
    rh=(.182,-.37,1.29), lh=(-.264,.395,1.26), blade=(-4,29,16),
    rf=(.262,-.19,.25), lf=(-.39,.2,.3), rb=(0,13,-10), lb=(0,-14,16),
    cloth=(-21,-24), scarf=(3,-30,-19))
bapex = p(bpush, body=(-.15,.008,.069), pelvis=(1,-12,-9), chest=(0,-11,-13),
    rh=(.153,-.411,1.38), lh=(-.32,.365,1.32), blade=(5,27,11),
    rf=(.221,-.18,.411), lf=(-.411,.219,.329), rb=(0,-8,-11), lb=(0,4,17),
    cloth=(-26,-34), scarf=(1,-39,-5))
bland = p(bapex, body=(-.096,.005,-.168), pelvis=(0,-3,-5), chest=(0,-1,-10), head=(1,2,5),
    rh=(.264,-.37,1.19), lh=(-.021,.358,1.093), blade=(0,24,17),
    rf=(.282,-.188,.21), lf=(-.371,.208,.148), rb=(0,-9,-9), lb=(0,0,15),
    cloth=(-11,-14), scarf=(4,-18,6))
bend = p(guard, body=(-.065,.004,-.223), pelvis=(0,4,-4), chest=(0,8,-9),
    rh=(.251,-.372,1.134), lh=(.062,.37,1.031),
    rf=(.34,-.188,.148), lf=(-.372,.208,.148), blade=(-6,24,17),
    cloth=(-6,-7), scarf=(4,-9,5))
return_step = p(guard, body=(-.029,.004,-.109),
    rf=(.337,-.188,.148), lf=(-.337,.208,.205), blade=(-4,32,14),
    rb=(0,0,-8), lb=(0,-8,15), scarf=(0,3,2))
return_step2 = p(guard, body=(-.028,.003,-.098),
    rf=(.316,-.188,.167), lf=guard["lf"], blade=(-5,29,13),
    rb=(0,-5,-8), lb=guard["lb"], scarf=(0,1,0))

# Each tuple is (zero-based frame index, pose, ingress easing).
# Frame 0 of a clip is identical to the preceding clip's terminal pose.
CLIPS = {
    "idle": (24, [(0, guard, "smooth"),(11, breath, "smooth"),(23, guard, "smooth")]),
    "charge": (16, [(0, guard, "smooth"),(6, coil, "out"),(14, crouch, "smooth"),(15, crouch, "linear")]),
    "dash": (10, [(0, crouch, "linear"),(2, push, "in"),(5, launch, "smooth"),(9, plant, "out")]),
    "hit1": (14, [(0, plant, "linear"),(3,w1,"out"),(5,a1,"in"),(6,i1,"linear"),(9,f1,"out"),(13,e1,"smooth")]),
    "hit2": (14, [(0, e1, "linear"),(2,w2,"smooth"),(4,a2,"in"),(5,i2,"linear"),(8,f2,"out"),(13,e2,"smooth")]),
    "hit3": (18, [(0, e2, "linear"),(4,w3,"out"),(6,r3,"in"),(7,a3,"linear"),(8,i3,"linear"),(11,f3,"out"),(17,e3,"smooth")]),
    "recover": (16, [(0,e3,"smooth"),(6,res1,"out"),(15,res2,"smooth")]),
    "backstep": (12, [(0,res2,"linear"),(2,bprep,"in"),(4,bpush,"out"),(6,bapex,"smooth"),(9,bland,"in"),(11,bend,"out")]),
    "return": (12, [(0,bend,"linear"),(4,return_step,"out"),(8,return_step2,"smooth"),(11,guard,"smooth")])
}

def interpolate(a,b,t):
    return {k: tuple(x + (y-x)*t for x,y in zip(a[k], b[k])) for k in a}

def sample(keys, frame):
    for (i,a,_), (j,b,mode) in zip(keys, keys[1:]):
        if i <= frame <= j:
            t = (frame-i)/(j-i)
            if mode == "smooth": t = t*t*(3-2*t)
            if mode == "in": t = t*t
            if mode == "out": t = 1-(1-t)**2
            return interpolate(a,b,t)
    return keys[-1][1]
