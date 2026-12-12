import math, json, sys
import numpy as np
from gen import segclear
COLL=30
def ceinture(c, theta, gap_s, gap=70, pas=54):
    """astéroïdes le long de la droite passant par c, de direction theta (degrés),
    avec un passage de largeur gap centré à l'abscisse curviligne gap_s."""
    u=(math.cos(math.radians(theta)),math.sin(math.radians(theta)))
    pts=[]
    def ajoute(s):
        p=(c[0]+u[0]*s,c[1]+u[1]*s)
        if abs(p[0])<=228 and abs(p[1])<=168: pts.append((round(p[0]),round(p[1]))); return True
        return False
    def bord(s0, sgn):
        # avance jusqu'au bord, puis place un dernier astéroïde à moins de 20 px du bord
        s=s0
        while ajoute(s): s+=sgn*pas
        s-=sgn*pas
        for _ in range(200):
            s+=sgn*1
            p=(c[0]+u[0]*s,c[1]+u[1]*s)
            if abs(p[0])>225 or abs(p[1])>165:
                q=(round(p[0]),round(p[1]))
                if min(math.dist(q,r) for r in pts)>12: pts.append(q)
                break
    bord(gap_s+gap/2, 1)
    bord(gap_s-gap/2, -1)
    return pts
def bout_bouche(pts):
    return pts
def meilleur(S,T,A,k,vert=False,pasg=5):
    A=np.array(A,float);S=np.array(S,float);T=np.array(T,float)
    g=np.array([(x,y) for x in range(-235,236,pasg) for y in range(-175,176,pasg)],float)
    n=len(g)
    if vert: V1=np.array([(S[0],S[1]+t) for t in range(5,int(175-S[1])+1,5)],float)
    else: V1=g
    c1=segclear(np.repeat(S[None],len(V1),0),V1,A)
    ct=segclear(g,np.repeat(T[None],n,0),A)
    if k==2:
        cc=segclear(V1,np.repeat(T[None],len(V1),0),A); v=np.minimum(c1,cc); i=v.argmax(); return v[i],[tuple(S),tuple(V1[i]),tuple(T)]
    M=np.array([segclear(np.repeat(V1[i][None],n,0),g,A) for i in range(len(V1))])
    if k==3:
        V=np.minimum(np.minimum(c1[:,None],M),ct[None,:]); i,j=np.unravel_index(V.argmax(),V.shape)
        return V.max(),[tuple(S),tuple(V1[i]),tuple(g[j]),tuple(T)]
    MM=np.array([segclear(np.repeat(g[i][None],n,0),g,A) for i in range(n)])
    lm=np.minimum(c1[:,None],M); left=lm.max(0); arg=lm.argmax(0)
    val=np.minimum(left[:,None],np.minimum(MM,ct[None,:])); w,x=np.unravel_index(val.argmax(),val.shape)
    return val.max(),[tuple(S),tuple(V1[arg[w]]),tuple(g[w]),tuple(g[x]),tuple(T)]
