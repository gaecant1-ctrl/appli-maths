# Niveaux « trajet d'abord » : on choisit un trajet (angles entiers, longueurs entières en km),
# puis on place les astéroïdes autour pour qu'il passe, en serrant plus ou moins selon la difficulté,
# et on bouche les raccourcis (chemins avec un segment de moins).
# Échelle de l'appli : 1 km = 3 px ; collision quand les centres sont à moins de 30 px.
import math, random, json, sys
import numpy as np
from gen import segclear
from ceinture import meilleur

COLL = 30

def sommets(S, d0, prog):
    """prog : liste de (virage en degrés, longueur en km) ; virage > 0 = à droite."""
    x, y = S; d = d0; P = [(x, y)]
    for t, L in prog:
        d += t; r = math.radians(d)
        x += math.sin(r) * 3 * L; y += math.cos(r) * 3 * L; P.append((x, y))
    return P, d

def dist_seg(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay
    L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L))
    return math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)

def dist_chemin(p, P):
    return min(dist_seg(p, a, b) for a, b in zip(P, P[1:]))

def croise(P):
    def inter(a, b, c, d):
        o = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        return o(a, b, c) * o(a, b, d) < 0 and o(c, d, a) * o(c, d, b) < 0
    segs = list(zip(P, P[1:]))
    return any(inter(*segs[i], *segs[j]) for i in range(len(segs)) for j in range(i + 2, len(segs)))

def tire_trajet(spec, rnd):
    for _ in range(20000):
        prog = []
        t0 = rnd.randint(*spec["t0"]) * rnd.choice(spec.get("s0", [1]))
        prog.append((t0, rnd.randint(*spec["L"])))
        signes = spec["signes"](rnd)
        for s in signes:
            prog.append((s * rnd.randint(*spec["t"]), rnd.randint(*spec["L"])))
        P, _ = sommets(spec["S"], spec["d0"], prog)
        if any(abs(x) > 205 or abs(y) > 148 for x, y in P[1:]): continue
        T = P[-1]
        if abs(T[0]) > 222 - spec["r"] or abs(T[1]) > 162 - spec["r"]: continue
        if croise(P): continue
        if min(math.dist(P[i], P[j]) for i in range(len(P)) for j in range(i + 2, len(P))) < 90: continue
        if math.dist(P[0], T) < 260: continue          # l'arrivée est loin du départ
        return prog, P
    raise RuntimeError("pas de trajet")

def place(spec, P, rnd):
    m, r = spec["m"], spec["r"]; S, T = P[0], P[-1]
    A = []
    def ok(p, loin=0):
        return (abs(p[0]) <= 228 and abs(p[1]) <= 168 and dist_chemin(p, P) >= COLL + m + loin - 1e-6
                and all(math.dist(p, a) >= 34 for a in A) and math.dist(p, S) >= 40 and math.dist(p, T) >= r + 20)
    def ajoute(p, loin=0):
        p = (round(p[0]), round(p[1]))
        if ok(p, loin): A.append(p); return True
        return False
    # 1) aux sommets : un astéroïde à l'intérieur du virage, collé aux deux segments, et un à l'extérieur
    for i in range(1, len(P) - 1):
        a, o, b = P[i - 1], P[i], P[i + 1]
        u = np.array(a) - o; u /= np.linalg.norm(u); v = np.array(b) - o; v /= np.linalg.norm(v)
        bis = u + v; nb = np.linalg.norm(bis)
        theta = math.acos(max(-1, min(1, float(u @ v))))
        if nb > 1e-6:
            bis /= nb
            ajoute(np.array(o) + bis * (COLL + m + .8) / math.sin(theta / 2))
            ajoute(np.array(o) - bis * (COLL + m + .8))
    # 2) le long des segments : des deux côtés (un couloir), les deux rangées décalées d'un demi-pas
    for i, (a, b) in enumerate(zip(P, P[1:])):
        a = np.array(a); b = np.array(b); L = np.linalg.norm(b - a); u = (b - a) / L; n = np.array([-u[1], u[0]])
        for cote, s0 in ((1, 40), (-1, 40 + spec["pas"] / 2)):
            s = s0
            while s < L - 30:
                ajoute(a + u * s + n * cote * (COLL + m + .8))   # + 0,8 px : l'arrondi à l'entier ne doit pas le rapprocher
                s += spec["pas"]
    # 3) on bouche les raccourcis : un segment de moins ne doit pas passer
    k = len(P) - 1
    for _ in range(40):
        pasg = 5 if k - 1 <= 2 else 10
        val, Q = meilleur(S, T, A, k - 1, pasg=pasg)
        if val < COLL - 3: break
        # un point du raccourci, assez loin du trajet prévu
        cands = []
        for qa, qb in zip(Q, Q[1:]):
            for f in np.linspace(.1, .9, 33):
                p = (qa[0] + f * (qb[0] - qa[0]), qa[1] + f * (qb[1] - qa[1]))
                if ok(p): cands.append((abs(f - .5), p))
        if not cands: return None, val
        cands.sort(); ajoute(cands[0][1])
    else:
        return None, val
    # 3 bis) pas d'itinéraire plus large que le trajet prévu, avec le même nombre de segments
    for _ in range(30):
        val2, Q = meilleur(S, T, A, k, pasg=10)
        if val2 <= COLL + m + spec.get("tol", 6): break
        cands = []
        for qa, qb in zip(Q, Q[1:]):
            for f in np.linspace(.1, .9, 33):
                p = (qa[0] + f * (qb[0] - qa[0]), qa[1] + f * (qb[1] - qa[1]))
                if ok(p, loin=4): cands.append((-dist_chemin(p, P), p))
        if not cands: return None, val
        cands.sort(); ajoute(cands[0][1])
        if len(A) > spec["max"]: return None, val
    else:
        return None, val
    # 4) du remplissage loin du trajet, pour que le champ paraisse plein
    for _ in range(4000):
        if len(A) >= spec["n"]: break
        p = (rnd.uniform(-225, 225), rnd.uniform(-165, 165))
        if all(math.dist(p, a) >= 48 for a in A): ajoute(p, loin=15)
    val, _ = meilleur(S, T, A, k - 1, pasg=5 if k - 1 <= 2 else 10)
    return A, val

def simule(S, d0, T, r, A, prog):
    x, y = S; d = d0; mini = 1e9
    for t, L in prog:
        d += t; rad = math.radians(d); px = 3 * L
        for s in np.linspace(0, px, int(px * 2) + 2):
            qx, qy = x + math.sin(rad) * s, y + math.cos(rad) * s
            mini = min(mini, min(math.hypot(qx - a[0], qy - a[1]) for a in A))
            if abs(qx) > 240 or abs(qy) > 180: return "dehors", mini
        x, y = x + math.sin(rad) * px, y + math.cos(rad) * px
    return ("dans le cercle" if math.hypot(x - T[0], y - T[1]) <= r else "raté"), mini

def zigzag(rnd): s = rnd.choice([1, -1]); return [s, -s]
def crochet(rnd): s = rnd.choice([1, -1]); return [s, s] if rnd.random() < .5 else [s, -s]
def melange(rnd):
    while True:
        L = [rnd.choice([1, -1]) for _ in range(3)]
        if 1 in L and -1 in L: return L

SPECS = {
    2: dict(S=(-190, -150), d0=0, r=18, m=12, t0=(15, 50), t=(50, 80), L=(55, 95), signes=zigzag, pas=70, n=20, max=26),
    3: dict(S=(-205, 140), d0=120, r=16, m=9, t0=(5, 40), s0=[1, -1], t=(95, 130), L=(50, 95), signes=crochet, pas=64, n=22, max=28),
    4: dict(S=(-205, -150), d0=0, r=15, m=8, t0=(0, 30), t=(55, 115), L=(40, 80), signes=melange, pas=60, n=24, max=30),
}

if __name__ == "__main__":
    niv = int(sys.argv[1]); graine = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    spec = SPECS[niv]
    for essai in range(40):
        rnd = random.Random(graine * 1000 + essai)
        prog, P = tire_trajet(spec, rnd)
        A, val = place(spec, P, rnd)
        if A is None: continue
        T = (round(P[-1][0]), round(P[-1][1]))
        issue, mini = simule(spec["S"], spec["d0"], T, spec["r"], A, prog)
        if issue != "dans le cercle" or val >= COLL - 3: continue
        large, _ = meilleur(spec["S"], T, A, len(prog), pasg=10)
        print(json.dumps(dict(niv=niv, essai=essai, plus_large_mm=round((large - COLL) / 3, 1), prog=prog, cible=T, ast=A, n=len(A),
                              marge_mm=round((mini - COLL) / 3, 1), raccourci=round(val, 1))))
        break
