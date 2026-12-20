# l'effet ibis = lecture x1,24 puis coupe-graves à 260 Hz. On le défait peu à peu : vitesse 1 -> 1/1,24, coupe-graves 260 -> 80 Hz (voix naturelle)
import wave,array,math
SR=48000; TAUX=1.24; DEB,FIN=1.3,15.2      # en secondes de la prise : avant, l'ibis ; après, la voix naturelle
w=wave.open("archives/voix-decembre-2026/ibis-voeux-16s.wav"); a=[x/32768 for x in array.array('h',w.readframes(w.getnframes()))]
def m(t): u=max(0,min(1,(t-DEB)/(FIN-DEB))); return u**1.6          # part lentement, et n'arrive au bout que sur les derniers mots
Q=10**(1/20)
def hp(f):
    k=2*math.pi*f/SR; al=math.sin(k)/(2*Q); c=math.cos(k); a0=1+al; return (1+c)/2/a0,-2*c/a0,(1-al)/a0
g0,p1,p2=hp(260); y=[0.0]*len(a); z1=z2=0.0; co=None
for i,x in enumerate(a):
    if i%64==0: u=m(i/SR); g,q1,q2=hp(260*(80*TAUX/260)**u); G=g/g0; b0,b1,b2=G,G*p1,G*p2
    o=b0*x+z1; z1=b1*x-q1*o+z2; z2=b2*x-q2*o; y[i]=o
# relecture de plus en plus lente, donc de plus en plus grave (interpolation à 16 points)
N=256; T=[[ (lambda d:(1 if d==0 else math.sin(math.pi*d)/(math.pi*d))*(.5+.5*math.cos(math.pi*d/8.5)))(j-7-k/N) for j in range(16)] for k in range(N)]
out=[]; pos=0.0; n=len(y); reperes=[0,.04,1.34,3.18,3.76,5.72,6.26,8.42,8.94,9.66,10.72,13.18,13.9,15.96]; carte={}; ri=0
while pos<n-1:
    i=int(pos); h=T[int((pos-i)*N)]; s=0.0
    if 7<=i<n-9:
        for j in range(16): s+=y[i-7+j]*h[j]
    out.append(s)
    while ri<len(reperes) and pos/SR>=reperes[ri]: carte[reperes[ri]]=round(len(out)/SR,2); ri+=1
    pos+=(1/TAUX)**m(pos/SR)
# même force de voix du début à la fin : on suit le niveau de la parole sur 1,5 s et on compense doucement
def rms(l): return math.sqrt(sum(v*v for v in l)/max(1,len(l)))
cr=max(abs(v) for v in out); out=[v*.8/cr for v in out]
array_=array.array('h',[int(max(-1,min(1,v))*32767) for v in out]); o=wave.open("sons/ibis-voeux.wav","wb"); o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes(array_.tobytes());o.close()
print("durée",round(len(out)/SR,2)); print("repères",carte)
def hauteur(l):                             # la note de la voix, par autocorrélation
    l=l[::6]; sr=SR/6; best=(0,0); e=sum(v*v for v in l)
    for lag in range(int(sr/420),int(sr/65)):
        c=sum(l[i]*l[i+lag] for i in range(0,len(l)-lag))/(e+1e-9)*len(l)/(len(l)-lag)
        if c>best[0]: best=(c,sr/lag)
    return best
def suite(sig,t0,t1):
    r=[]; t=t0
    while t<t1-.06:
        seg=sig[int(t*SR):int((t+.06)*SR)]
        if rms(seg)>.02:
            c,f=hauteur(seg)
            if c>.6: r.append(f)
        t+=.06
    r.sort(); return round(r[len(r)//2]) if r else None
for x0,x1 in [(1.34,3.18),(3.76,5.72),(6.26,8.42),(10.72,13.18),(13.9,15.96)]: print("morceau",x0,"hauteur avant",suite(a,x0,x1),"Hz -> après",suite(out,carte[x0],carte[x1]),"Hz ; niveau",round(rms(out[int(carte[x0]*SR):int(carte[x1]*SR)]),3))

print("devoile a", {x:str(round(100*m(x)))+" %" for x in (1.34,3.76,6.26,8.94,10.72,13.9,15.2)})
