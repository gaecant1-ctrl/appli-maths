"""Remplit une grille dense (cases noires placées par le programme) avec la liste de mots.
Usage : python3 remplir.py [lignes] [colonnes] [max_noires] [secondes]"""
import random, sys, time, os

ICI = os.path.dirname(os.path.abspath(__file__))


def pluriel(m):
    if m[-1] in "sxz":
        return m
    if m.endswith("al"):
        return m[:-2] + "aux"
    if m.endswith("eau") or m.endswith("au"):
        return m + "x"
    return m + "s"


def charger():
    mots, maths = set(), set()
    for ligne in open(os.path.join(ICI, "mots_maths.txt"), encoding="utf-8"):
        ligne = ligne.strip()
        if not ligne or ligne.startswith("#"):
            continue
        typ, _, reste = ligne.partition(":")
        for m in reste.split():
            m = m.lower()
            if typ in "nc":
                mots |= {m, pluriel(m)}
                if typ == "n":
                    maths |= {m, pluriel(m)}
            elif typ == "a":
                mots.add(m)
                maths.add(m)
            elif typ == "v":
                s = m[:-2]
                ons = s + ("e" if s.endswith("g") else "") + "ons"
                mots |= {m, s + "e", s + "es", s + "ent", s + "ez", ons, s + "ee", s + "ees", s + "ant"}
            elif typ == "i":
                s = m[:-2]
                mots |= {m, s + "is", s + "it", s + "issons", s + "issez", s + "issent", s + "ie", s + "ies"}
            else:
                mots.add(m)
    garde = lambda e: {m.upper() for m in e if m.isalpha() and len(m) >= 2}
    return garde(mots), garde(maths)


class Noeud:
    __slots__ = ("f", "fin", "longs")

    def __init__(self):
        self.f, self.fin, self.longs = {}, False, 0  # longs : bitmask des longueurs restantes possibles


def trie(mots):
    racine = Noeud()
    for m in mots:
        chemin = [racine]
        n = racine
        for c in m:
            n = n.f.setdefault(c, Noeud())
            chemin.append(n)
        n.fin = True
        for d, nd in enumerate(chemin):
            nd.longs |= 1 << (len(m) - d)
    return racine


def remplir(R, C, max_noires, racine, budget, imposes=None):
    imposes = imposes or {}
    g = [[None] * C for _ in range(R)]
    vn = [racine] * C          # noeud du mot vertical en cours par colonne
    vl = [0] * C               # longueur du mot vertical en cours
    utilises = []
    noeuds = [0]

    def run_ok(n, l):  # un mot en cours peut-il se fermer ici ?
        return l <= 1 or n.fin

    def dfs(i, hn, hl, noires):
        noeuds[0] += 1
        if noeuds[0] > budget:
            return False
        if i == R * C:
            return True
        r, c = divmod(i, C)
        if c == 0:
            hn, hl = racine, 0
        rest_h = C - c - 1
        rest_v = R - r - 1
        options = []
        for lettre, nh in hn.f.items() if hl else racine.f.items():
            nv = vn[c].f.get(lettre)
            if nv is None:
                continue
            if not (nh.longs & ((1 << (rest_h + 1)) - 1) and nv.longs & ((1 << (rest_v + 1)) - 1)):
                continue
            options.append((random.random() * (len(nh.f) + 1) * (len(nv.f) + 1), lettre, nh, nv))
        options.sort(reverse=True)
        choix = [(l, nh, nv) for _, l, nh, nv in options]
        if (r, c) in imposes:
            voulu = imposes[(r, c)]
            choix = [ch for ch in choix if ch[0] == voulu]
        # case noire possible ?
        if imposes.get((r, c), "#") == "#" and noires < max_noires and run_ok(hn, hl) and run_ok(vn[c], vl[c]):
            pos = 0 if (r, c) in imposes else min(len(choix), random.randint(1, 4))
            choix.insert(pos, None)
        for ch in choix:
            ancien_vn, ancien_vl = vn[c], vl[c]
            if ch is None:
                # interdit : lettre isolée (1 lettre dans les deux sens) au-dessus
                if hl == 1 and c > 0 and (r == 0 or g[r - 1][c - 1] is None) and vl[c - 1] == 1 and (r == R - 1 or True):
                    pass
                g[r][c] = None
                vn[c], vl[c] = racine, 0
                fin_h = (hn, hl)
                if dfs(i + 1, racine, 0, noires + 1):
                    return True
            else:
                l, nh, nv = ch
                # fin de ligne / fin de colonne : le mot doit être complet
                if rest_h == 0 and not (hl + 1 <= 1 or nh.fin):
                    continue
                if rest_v == 0 and not (vl[c] + 1 <= 1 or nv.fin):
                    continue
                g[r][c] = l
                vn[c], vl[c] = nv, vl[c] + 1
                if dfs(i + 1, nh, hl + 1, noires):
                    return True
            vn[c], vl[c] = ancien_vn, ancien_vl
            g[r][c] = None
        return False

    return g if dfs(0, racine, 0, 0) else None


def mots_de(g):
    R, C = len(g), len(g[0])
    hz, vt = [], []
    for r in range(R):
        hz.append([m for m in "".join(x or "#" for x in g[r]).split("#") if len(m) >= 2])
    for c in range(C):
        vt.append([m for m in "".join(g[r][c] or "#" for r in range(R)).split("#") if len(m) >= 2])
    return hz, vt


def lettres_isolees(g):
    R, C = len(g), len(g[0])
    n = 0
    for r in range(R):
        for c in range(C):
            if g[r][c] is None:
                continue
            h = (c > 0 and g[r][c - 1]) or (c < C - 1 and g[r][c + 1])
            v = (r > 0 and g[r - 1][c]) or (r < R - 1 and g[r + 1][c])
            if not h and not v:
                n += 1
    return n


def imposer(R, C, maths):
    """Place 2 ou 3 longs mots maths horizontaux, sur des lignes espacées."""
    imp = {}
    lignes = random.sample(range(0, R, 2), k=min(3, (R + 1) // 2))
    for r in lignes:
        L = random.randint(max(5, C - 3), C)
        cands = [m for m in maths if len(m) == L]
        if not cands:
            continue
        m = random.choice(cands)
        d = random.randint(0, C - L)
        for k, ch in enumerate(m):
            imp[(r, d + k)] = ch
        if d > 0:
            imp[(r, d - 1)] = "#"
        if d + L < C:
            imp[(r, d + L)] = "#"
    return imp


if __name__ == "__main__":
    R = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    C = int(sys.argv[2]) if len(sys.argv) > 2 else R
    MAXN = int(sys.argv[3]) if len(sys.argv) > 3 else R * C // 5
    DUREE = float(sys.argv[4]) if len(sys.argv) > 4 else 60
    mots, maths = charger()
    racine = trie(mots)
    print(f"{len(mots)} mots dans la liste, dont {len(maths)} mots maths")
    t0, essais, trouvees, meilleure = time.time(), 0, 0, None
    while time.time() - t0 < DUREE:
        essais += 1
        g = remplir(R, C, MAXN, racine, 20000, imposer(R, C, maths))
        if not g:
            continue
        trouvees += 1
        hz, vt = mots_de(g)
        tous = [m for l in hz + vt for m in l]
        if len(tous) != len(set(tous)) or lettres_isolees(g):
            continue
        # richesse : lettres couvertes par des mots maths d'au moins 4 lettres
        score = sum(len(m) for m in tous if m in maths and len(m) >= 4)
        if meilleure is None or score > meilleure[0]:
            meilleure = (score, g)
    print(f"{essais} essais, {trouvees} grilles remplies, en {time.time() - t0:.0f} s")
    if not meilleure:
        print("Aucune grille sans défaut trouvée.")
        sys.exit()
    g = meilleure[1]
    hz, vt = mots_de(g)
    tous = [m for l in hz + vt for m in l]
    print(f"cases noires : {sum(x is None for l in g for x in l)}")
    print("mots maths : " + ", ".join(m for m in tous if m in maths) + "\n")
    print("   " + " ".join(chr(65 + c) for c in range(C)))
    for r in range(R):
        print(f"{r + 1:>2} " + " ".join(x or "■" for x in g[r]))
    print("\nHorizontalement")
    for r, l in enumerate(hz):
        print(f"  {r + 1}. {' / '.join(l)}")
    print("Verticalement")
    for c, l in enumerate(vt):
        print(f"  {chr(65 + c)}. {' / '.join(l)}")
