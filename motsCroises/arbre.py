"""Mots croisés « en arbre » : les mots de la liste se croisent entre eux, sans mots de remplissage.

Usage :
  python3 arbre.py angles6e.txt              -> angles6e.html (appli élève) + angles6e.tex (fiche modeleb)
  python3 arbre.py angles6e.txt --nouvelle   -> tire une nouvelle disposition de la grille

La disposition est gardée dans angles6e.grille.json : l'appli et la fiche ont toujours la même grille,
et on peut corriger une définition dans le .txt sans que la grille change.
"""
import html, json, os, random, re, sys, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))


# ---------------------------------------------------------------- lecture

def sans_accent(m):
    m = unicodedata.normalize("NFD", m)
    return "".join(c for c in m if c.isalpha() and not unicodedata.combining(c)).upper()


def lire(chemin):
    titre, mots = "Mots croisés", []
    for ligne in open(chemin, encoding="utf-8"):
        ligne = ligne.strip()
        if not ligne or ligne.startswith("#"):
            continue
        gauche, _, droite = ligne.partition(":")
        if gauche.strip().lower() == "titre":
            titre = droite.strip()
        elif droite:
            mots.append((sans_accent(gauche), droite.strip()))
    return titre, mots


# ---------------------------------------------------------------- placement

def peut_placer(grille, mot, r, c, sens):
    dr, dc = (0, 1) if sens == "H" else (1, 0)
    if (r - dr, c - dc) in grille or (r + dr * len(mot), c + dc * len(mot)) in grille:
        return -1
    croisements = 0
    for k, ch in enumerate(mot):
        p = (r + dr * k, c + dc * k)
        if p in grille:
            lettre, sens_existants = grille[p]
            if lettre != ch or sens in sens_existants:
                return -1
            croisements += 1
        else:
            for v in ((p[0] + dc, p[1] + dr), (p[0] - dc, p[1] - dr)):
                if v in grille:
                    return -1
    return croisements


def poser(grille, mot, r, c, sens):
    dr, dc = (0, 1) if sens == "H" else (1, 0)
    for k, ch in enumerate(mot):
        p = (r + dr * k, c + dc * k)
        _, s = grille.get(p, (ch, ""))
        grille[p] = (ch, s + sens)


def essai(mots):
    ordre = sorted(mots, key=lambda m: -len(m) + random.random() * 3)
    grille, places = {}, []
    poser(grille, ordre[0], 0, 0, "H")
    places.append((ordre[0], 0, 0, "H"))
    attente = ordre[1:]
    for _ in range(3):
        restants = []
        for mot in attente:
            options = []
            for (pr, pc), (lettre, _) in list(grille.items()):
                for k, ch in enumerate(mot):
                    if ch != lettre:
                        continue
                    for sens in "HV":
                        r, c = (pr, pc - k) if sens == "H" else (pr - k, pc)
                        x = peut_placer(grille, mot, r, c, sens)
                        if x > 0:
                            rs = [p[0] for p in grille] + [r, r + (len(mot) - 1) * (sens == "V")]
                            cs = [p[1] for p in grille] + [c, c + (len(mot) - 1) * (sens == "H")]
                            h, w = max(rs) - min(rs) + 1, max(cs) - min(cs) + 1
                            # compact, et pas plus large que haut (fiche A4 en portrait)
                            options.append((x * 40 - h * w - max(0, w - h) * 6 + random.random() * 8, r, c, sens))
            if options:
                _, r, c, sens = max(options)
                poser(grille, mot, r, c, sens)
                places.append((mot, r, c, sens))
            else:
                restants.append(mot)
        attente = restants
        if not attente:
            break
    return grille, places, attente


def disposer(mots, n=600):
    best = None
    for _ in range(n):
        grille, places, rest = essai(mots)
        rs = [p[0] for p in grille]
        cs = [p[1] for p in grille]
        h, w = max(rs) - min(rs) + 1, max(cs) - min(cs) + 1
        crois = sum(len(s) == 2 for _, s in grille.values())
        score = (-len(rest), crois * 6 - h * w - max(0, w - h) * 6)
        if best is None or score > best[0]:
            best = (score, places, rest)
    _, places, rest = best
    r0 = min(min(r, r + len(m) - 1) for m, r, c, s in places)
    c0 = min(c for m, r, c, s in places)
    return [{"mot": m, "r": r - r0, "c": c - c0, "sens": s} for m, r, c, s in places], rest


def numeroter(places):
    departs = sorted({(p["r"], p["c"]) for p in places})
    num = {d: i + 1 for i, d in enumerate(departs)}
    for p in places:
        p["n"] = num[(p["r"], p["c"])]
    R = max(p["r"] + (len(p["mot"]) if p["sens"] == "V" else 1) for p in places)
    C = max(p["c"] + (len(p["mot"]) if p["sens"] == "H" else 1) for p in places)
    return R, C


# ---------------------------------------------------------------- appli élève (HTML)

def appli(titre, R, C, places):
    data = json.dumps({"titre": titre, "R": R, "C": C, "mots": places}, ensure_ascii=False)
    modele = open(os.path.join(ICI, "modele_appli.html"), encoding="utf-8").read()
    return modele.replace("__TITRE__", html.escape(titre)).replace("__DATA__", data)


# ---------------------------------------------------------------- fiche LaTeX (modeleb)

def tex_texte(s):
    s = s.replace("\\", "\\textbackslash{}")
    for a, b in (("&", "\\&"), ("%", "\\%"), ("_", "\\_"), ("#", "\\#"), ("$", "\\$")):
        s = s.replace(a, b)
    s = re.sub(r"\s*°", r"\\,$^\\circ$", s)
    return s.replace("’", "'")


def fiche(titre, R, C, places, nom):
    cote = 0.8 if max(R, C) <= 16 else 0.65
    cases = {}
    for p in places:
        for k, ch in enumerate(p["mot"]):
            rc = (p["r"] + k, p["c"]) if p["sens"] == "V" else (p["r"], p["c"] + k)
            cases[rc] = ch
    lignes = []
    for (r, c), ch in sorted(cases.items()):
        lignes.append(f"\\draw[thick] ({c},{r}) rectangle ({c + 1},{r + 1});")
    for (r, c), ch in sorted(cases.items()):
        lignes.append(f"\\ifcorrige\\node[text=red,font=\\Large\\bfseries] at ({c + 0.5},{r + 0.55}) {{{ch}}};\\fi")
    # flèche + numéro dans la case vide qui précède chaque mot (comme dans les mots fléchés)
    depart = lambda p: (p["r"], p["c"] - 1) if p["sens"] == "H" else (p["r"] - 1, p["c"])
    occupe = {}
    for p in places:
        occupe[depart(p)] = occupe.get(depart(p), 0) + 1
    num = "\\node[font=\\small\\bfseries,inner sep=0pt] at ({x:.2f},{y:.2f}) {{{n}}};"
    fl = "\\draw[-latex,thick] ({x1:.2f},{y1:.2f})--({x2:.2f},{y2:.2f});"
    for p in places:
        r, c, n = p["r"], p["c"], p["n"]
        partage = occupe[depart(p)] > 1
        if p["sens"] == "H":           # case (r, c-1)
            y = r + (0.28 if partage else 0.5)
            lignes.append(num.format(x=c - 0.7, y=y, n=n))
            lignes.append(fl.format(x1=c - 0.48, y1=y, x2=c - 0.06, y2=y))
        else:                          # case (r-1, c)
            if partage:
                lignes.append(num.format(x=c + 0.3, y=r - 0.25, n=n))
                lignes.append(fl.format(x1=c + 0.66, y1=r - 0.45, x2=c + 0.66, y2=r - 0.04))
            else:
                lignes.append(num.format(x=c + 0.3, y=r - 0.5, n=n))
                lignes.append(fl.format(x1=c + 0.68, y1=r - 0.85, x2=c + 0.68, y2=r - 0.06))

    def defs(sens):
        items = sorted((p["n"], p["def"]) for p in places if p["sens"] == sens)
        return "\n".join(f"\\textbf{{{n}.}} {tex_texte(d)}\\par\\smallskip" for n, d in items)

    return f"""\\documentclass[11pt]{{article}}
% Mots croisés produits par arbre.py à partir de {nom}.txt — ne pas modifier à la main :
% corriger le .txt puis relancer  python3 arbre.py {nom}.txt
% Version corrigé :  pdflatex -jobname={nom}-corrige "\\def\\aveccorrige{{}}\\input{{{nom}}}"
\\PassOptionsToPackage{{off}}{{auto-pst-pdf}}
\\input modeleb
\\usepackage{{hyperref}}
\\hypersetup{{pdfprintscaling=None,hidelinks}}
\\def\\b{{$\\bullet$ }}
\\usetikzlibrary{{babel}}
\\newif\\ifcorrige \\corrigefalse
\\ifdefined\\aveccorrige \\corrigetrue \\fi
\\begin{{document}}
\\pagestyle{{empty}}
\\vspace*{{-0.8cm}}

\\fexo{{Mots croisés : {tex_texte(titre).lower() if titre[:1].isupper() and titre[1:2].islower() else tex_texte(titre)}}}{{%
\\begin{{center}}
\\begin{{tikzpicture}}[x={cote}cm,y=-{cote}cm]
{chr(10).join(lignes)}
\\end{{tikzpicture}}
\\end{{center}}
\\medskip
\\begin{{minipage}}[t]{{0.47\\linewidth}}
\\textbf{{\\large Horizontalement $\\rightarrow$}}\\par\\medskip
{defs("H")}
\\end{{minipage}}\\hfill
\\begin{{minipage}}[t]{{0.47\\linewidth}}
\\textbf{{\\large Verticalement $\\downarrow$}}\\par\\medskip
{defs("V")}
\\end{{minipage}}
}}

\\end{{document}}
"""


# ---------------------------------------------------------------- programme

if __name__ == "__main__":
    src = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "angles6e.txt")
    nom = os.path.splitext(src)[0]
    titre, mots = lire(src)
    defs = dict(mots)
    fichier_grille = nom + ".grille.json"

    places = None
    if os.path.exists(fichier_grille) and "--nouvelle" not in sys.argv:
        places = json.load(open(fichier_grille, encoding="utf-8"))
        if sorted(p["mot"] for p in places) != sorted(defs):
            print("La liste de mots a changé : nouvelle disposition.")
            places = None
    oublies = []
    if places is None:
        places, oublies = disposer(list(defs))
        json.dump(places, open(fichier_grille, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for p in places:
        p["def"] = defs[p["mot"]]
    R, C = numeroter(places)

    open(nom + ".html", "w", encoding="utf-8").write(appli(titre, R, C, places))
    open(nom + ".tex", "w", encoding="utf-8").write(fiche(titre, R, C, places, os.path.basename(nom)))
    print(f"{len(places)} mots placés sur {len(mots)}, grille {R} x {C}")
    print(f"-> {os.path.basename(nom)}.html (appli)   {os.path.basename(nom)}.tex (fiche)")
    if oublies:
        print("NON PLACÉS (aucune lettre commune possible) :", ", ".join(oublies))
