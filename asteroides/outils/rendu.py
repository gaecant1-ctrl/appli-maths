import json, sys
from PIL import Image, ImageDraw
from trajet import SPECS, sommets
ims=[]
for n in (2,3,4):
    J=json.load(open(f"niv{n}.json")); sp=SPECS[n]
    P,_=sommets(sp["S"],sp["d0"],J["prog"])
    S=1.2; im=Image.new("RGB",(int(480*S),int(360*S)),(8,12,32)); d=ImageDraw.Draw(im)
    f=lambda p:((p[0]+240)*S,(180-p[1])*S)
    for a in J["ast"]:
        x,y=f(a); d.ellipse([x-30*S,y-30*S,x+30*S,y+30*S],outline=(70,60,60)); d.ellipse([x-15*S,y-15*S,x+15*S,y+15*S],fill=(160,150,140))
    x,y=f(J["cible"]); r=sp["r"]*S; d.ellipse([x-r,y-r,x+r,y+r],outline=(120,255,170),width=2)
    d.line([f(p) for p in P],fill=(140,220,255),width=2)
    x,y=f(sp["S"]); d.polygon([(x,y-12),(x-7,y+8),(x+7,y+8)],fill=(255,255,255))
    d.text((6,6),f"niveau {n} : {J['n']} asteroides, marge {J['marge_mm']} mm, autre {J['plus_large_mm']} mm",fill=(255,255,255))
    ims.append(im)
W=sum(i.width for i in ims)+20; o=Image.new("RGB",(W,ims[0].height),"white"); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save(sys.argv[1] if len(sys.argv)>1 else "trajets3.png")
