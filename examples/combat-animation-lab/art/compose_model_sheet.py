"""Read the rendered model plates; compose illustrated QA sheet (Pillow)."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
ap=ArgumentParser()
ap.add_argument("plates", type=Path);ap.add_argument("out",type=Path)
args=ap.parse_args()
W,H=1720,1100
img=Image.new("RGB",(W,H),"#111B21")
d=ImageDraw.Draw(img)
fontdir=Path("/usr/share/fonts/truetype/dejavu")
def f(name,s):
    try:return ImageFont.truetype(fontdir/name,s)
    except OSError:return ImageFont.load_default()
serif=lambda n:f("DejaVuSerif.ttf",n)
sans=lambda n:f("DejaVuSans.ttf",n)
mono=lambda n:f("DejaVuSansMono.ttf",n)
white="#F2E6CD"; faded="#9BAFB0";gold="#D9A664";line="#405358"; teal="#65B7AA"
d.line((60,53,W-60,53),fill=gold,width=2)
d.text((60,69),"D E E P G A M E   /   C O M B A T   A N I M A T I O N   L A B",font=mono(16),fill=gold)
d.text((58,95),"Tideglass Ronin",font=serif(65),fill=white)
d.text((60,177),"Original character  •  Fixed orthographic plates  •  Model & animation joint reference",font=sans(21),fill=faded)
d.text((W-270,101),"ART PLATE 01",font=mono(17),fill=gold)
d.text((W-270,130),"MODEL / V1.0",font=mono(15),fill=faded)
x0=62;y0=242
panels=[("front","01  FACE  /  +X"),("right","02  RIGHT  /  -Y"),("back","03  BACK  /  -X"),("beauty","04  LAB CAMERA  /  2.5D")]
for i,(name,label) in enumerate(panels):
    x=x0+i*404
    d.rounded_rectangle((x,y0,x+385,y0+548),radius=15,fill="#263940" if i==3 else "#203038",outline=line,width=1)
    d.text((x+20,y0+17),label,font=mono(15),fill=gold)
    d.line((x+16,y0+472,x+369,y0+472),fill="#476168",width=1)
    d.line((x+192,y0+56,x+192,y0+485),fill="#30464E",width=1)
    for k in range(1,6):
        g=y0+69+k*69
        d.line((x+16,g,x+28,g),fill=teal,width=1)
    p=Image.open(args.plates/(name+".png")).convert("RGBA")
    bb=p.getchannel("A").getbbox()
    p=p.crop(bb)
    p.thumbnail((349,416),Image.Resampling.LANCZOS)
    img.paste(p,(x+(385-p.width)//2,y0+472-p.height),p)
    d.text((x+20,y0+505),("ORTHO · PRIMARY GRIP","ORTHO · CAPE & SOLE","ORTHO · COAT SPLIT","HERO POSE · NO VFX")[i],font=mono(13),fill=faded)
d.text((60,835),"IDENTITY LOCK",font=mono(15),fill=gold)
d.text((60,864),"Ink crest  /  split jade coat  /  moon-linen scarf",font=serif(24),fill=white)
d.text((60,904),"Right-hand blade. Asymmetric shoulder plate and drape. +Z up.",font=sans(16),fill=faded)
swatches=[("#358B86","TIDE JADE"),("#202433","IRON CLOTH"),("#F3E2C5","MOON LINEN"),("#C78D50","ANTIQUE BRASS"),("#81AAB3","DAWN STEEL")]
for i,(hexcode,label) in enumerate(swatches):
    x=60+139*i
    d.rounded_rectangle((x,948,x+83,977),radius=5,fill=hexcode)
    d.text((x,986),label,font=mono(12),fill=faded)
d.line((825,830,825,1028),fill=line,width=1)
d.text((855,835),"NATIVE-SCALE & SILHOUETTE",font=mono(15),fill=gold)
p=Image.open(args.plates/"beauty.png").convert("RGBA"); p=p.resize((192,192),Image.Resampling.LANCZOS)
variants=[
    (p,"#111B21","DARK"),(p,"#E4D7C0","LIGHT"),
    (Image.merge("RGBA",(*[ImageOps.grayscale(p.convert("RGB"))]*3,p.getchannel("A"))),"#708183","VALUE"),
    (Image.merge("RGBA",(*[Image.new("L",p.size,14)]*3,p.getchannel("A"))),"#E4D7C0","SILHOUETTE")]
for i,(variant,bg,label) in enumerate(variants):
    x=855+i*199
    d.rounded_rectangle((x,862,x+182,1027),radius=8,fill=bg,outline=line,width=1)
    content=variant.crop(variant.getchannel("A").getbbox())
    img.paste(content,(x+(182-content.width)//2,876+(120-content.height)//2),content)
    d.text((x+12,1005),label,font=mono(12),fill="#28353A" if i in(1,2,3) else faded)
d.line((60,1052,W-60,1052),fill=line,width=1)
d.text((60,1065),"BLENDER 4.3   /   AUTHORED GEOMETRY   /   ORIGINAL DESIGN   /   19 JOINT PIVOTS",font=mono(12),fill=faded)
img.save(args.out,optimize=True)
