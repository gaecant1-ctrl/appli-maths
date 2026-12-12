import numpy as np, math, random, json, sys
W,H=225,165
def segclear(P,Q,A):
    # P,Q: (n,2) ; A:(m,2) -> (n,) min distance of segment PQ to centres A
    d=Q-P; L=(d**2).sum(1)[:,None]+1e-9
    t=np.clip(((A[None,:,:]-P[:,None,:])*d[:,None,:]).sum(2)/L,0,1)
    C=P[:,None,:]+t[...,None]*d[:,None,:]
    return np.sqrt(((C-A[None])**2).sum(2)).min(1)
g=np.array([(x,y) for x in range(-220,221,10) for y in range(-160,161,10)],float)
def best(S,T,A,k):
    A=np.array(A,float);S=np.array(S,float);T=np.array(T,float)
    n=len(g)
    if k==1: return segclear(S[None],T[None],A)[0]
    cs=segclear(np.repeat(S[None],n,0),g,A)       # S->v
    ct=segclear(g,np.repeat(T[None],n,0),A)       # v->T
    if k==2: return np.minimum(cs,ct).max()
    # pairwise v->w
    best3=0;bestw=None
    M=np.empty((n,n))
    for i in range(n):
        M[i]=segclear(np.repeat(g[i][None],n,0),g,A)
    if k==3:
        V=np.minimum(np.minimum(cs[:,None],M),ct[None,:]); return V.max()
    # k==4 : S->v->w->x->T : best over w of max_v min(cs[v],M[v,w]) and max_x min(M[w,x],ct[x])
    left=np.minimum(cs[:,None],M).max(0); right=np.minimum(M,ct[None,:]).max(1)
    return np.minimum(left,right).max()
if __name__=='__main__':
    lv=json.loads(sys.argv[1])
    for k in (1,2,3,4):
        print(k, round(float(best(lv['start'],lv['target'],lv['ast'],k)),1))
