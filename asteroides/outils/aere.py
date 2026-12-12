# Placement « aéré » : on garde les trajets retenus, mais sans couloirs.
# Astéroïdes aux virages (intérieur et extérieur), un obstacle par segment, les raccourcis bouchés, puis un peu de remplissage épars.
import json, math, random, sys
import numpy as np
from trajet import SPECS, sommets, dist_chemin, simule, COLL
from ceinture import meilleur

def place_aere(spec, P, rnd, total):
    m, r = spec["m"], spec["r"]; S, T = P[0], P[-1]; A = []
    def ok(p, loin=0, ecart=34):
        return (abs(p[0]) <= 228 and abs(p[1]) <= 168 and dist_chemin(p, P) >= COLL + m + loin - 1e-6
                and all(math.dist(p, a) >= ecart for a in A) and math.dist(p, S) >= 40 and math.dist(p, T) >= r + 20)
    def ajoute(p, loin=0, ecart=34):
        p = (round(p[0]), round(p[1]))
        if ok(p, loin, ecart): A.append(p); return True
        return False
    for i in range(1, len(P) - 1):                       # les virages
        a, o, b = P[i - 1], P[i], P[i + 1]
        u = np.array(a) - o; u /= np.linalg.norm(u); v = np.array(b) - o; v /= np.linalg.norm(v)
        bis = u + v; nb = np.linalg.norm(bis); theta = math.acos(max(-1, min(1, float(u @ v))))
        if nb > 1e-6:
            bis /= nb
            ajoute(np.array(o) + bis * (COLL + m + .8) / math.sin(theta / 2))
            ajoute(np.array(o) - bis * (COLL + m + .8))
    cote = rnd.choice([1, -1])
    for a, b in zip(P, P[1:]):                           # un obstacle par segment, d'un côté puis de l'autre
        a = np.array(a); b = np.array(b); L = np.linalg.norm(b - a); u = (b - a) / L; n = np.array([-u[1], u[0]])
        if L > 120: ajoute(a + u * L * rnd.uniform(.4, .6) + n * cote * (COLL + m + .8))
        cote = -cote
    k = len(P) - 1                                       # les raccourcis
    for _ in range(25):
        val, Q = meilleur(S, T, A, k - 1, pasg=5 if k - 1 <= 2 else 10)
        if val < COLL - 3: break
        cands = []
        for qa, qb in zip(Q, Q[1:]):
            for f in np.linspace(.1, .9, 33):
                p = (qa[0] + f * (qb[0] - qa[0]), qa[1] + f * (qb[1] - qa[1]))
                if ok(p, loin=6): cands.append((abs(f - .5), p))
        if not cands: return None, val
        cands.sort(); ajoute(cands[0][1], loin=6)
    else: return None, val
    for _ in range(6000):                                # du remplissage épars, loin du trajet
        if len(A) >= total: break
        ajoute((rnd.uniform(-225, 225), rnd.uniform(-165, 165)), loin=24, ecart=75)
    val, _ = meilleur(S, T, A, k - 1, pasg=5 if k - 1 <= 2 else 10)
    return A, val

if __name__ == "__main__":
    niv = int(sys.argv[1]); total = int(sys.argv[2]); spec = SPECS[niv]
    J = json.load(open(f"final{niv}.json")); prog = [tuple(x) for x in J["prog"]]
    P, _ = sommets(spec["S"], spec["d0"], prog); T = tuple(J["cible"])
    best = None
    for g in range(30):
        rnd = random.Random(g)
        A, val = place_aere(spec, P, rnd, total)
        if A is None or val >= COLL - 3: continue
        issue, mini = simule(spec["S"], spec["d0"], T, spec["r"], A, prog)
        if issue != "dans le cercle": continue
        cand = (len(A), -val, g, A, mini, val)
        if best is None or cand[:2] < best[:2]: best = cand
    n, _, g, A, mini, val = best
    out = dict(niv=niv, graine=g, prog=prog, cible=T, ast=A, n=n, marge_mm=round((mini - COLL) / 3, 1), raccourci=round(val, 1), plus_large_mm=0)
    json.dump(out, open(f"niv{niv}.json", "w")); print(json.dumps({k: v for k, v in out.items() if k != "ast"}))
