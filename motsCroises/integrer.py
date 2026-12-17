#!/usr/bin/env python3
"""Intègre les contributions des collègues dans la banque commune de index.html.

Usage :
    python3 integrer.py contribution.txt [autre.txt ...]           -> rapport seul, rien n'est modifié
    python3 integrer.py contribution.txt [autre.txt ...] --ecrire  -> intègre (copie de sauvegarde avant)
    pbpaste | python3 integrer.py -                                 -> lit le texte collé (presse-papiers)

Le fichier .txt est celui que produit le bouton « Exporter ma contribution » de l'appli.

Le rapport signale :
  - les doublons exacts (déjà dans la banque, ou en double dans les fichiers) : ignorés ;
  - les nouvelles définitions d'un mot déjà présent ;
  - les définitions qui contiennent la réponse (le mot lui-même) ;
  - les niveaux ou natures inconnus, les mots invalides.
La relecture du sens reste à faire à la main. Les définitions sont des DEVINETTES de mots croisés :
une part d'obscurité est voulue. On ne signale que ce qui est faux, ce qui donne la réponse,
ou ce qui reste insoluble même avec les lettres croisées.
"""
import json
import re
import shutil
import sys
import unicodedata
from datetime import datetime
from pathlib import Path

ICI = Path(__file__).resolve().parent
APPLI = ICI / "index.html"
NIVEAUX = ["6e", "5e", "4e", "3e"]
NATURES = {"nom", "nom propre", "adjectif", "verbe", "autre"}
LIM_DICO = 16383   # taille maximale du dictionnaire que retient un code de grille fixe (14 bits)


def sans_accent(t):
    t = t.replace("œ", "oe").replace("Œ", "OE").replace("æ", "ae").replace("Æ", "AE")
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")


def en_grille(t):
    """Le mot tel qu'il est dans la grille : majuscules, sans accent, lettres seulement."""
    return re.sub(r"[^A-Z]", "", sans_accent(t).upper())


def def_cle(d):
    """Définition comparée sans tenir compte des accents, majuscules, espaces et ponctuation."""
    return re.sub(r"[^a-z0-9]", "", sans_accent(d).lower())


# ---------------------------------------------------------------- lecture d'un export
R_SECTION = re.compile(r"^##\s+(.+?)\s+—\s+(.+?)\s+—\s+(.+?)\s*$")
R_MOT = re.compile(r"^(\S[^:\[]*?)(?:\s+\[([^\]]+)\])?\s+:\s+(.+)$")
R_FORME = re.compile(r"^\s+forme\s+(\S+)\s+\((.*?)\)\s+:\s+(.*)$")


def lire_export(texte, source):
    prof, entrees, erreurs = "", [], []
    section, derniere = None, None
    for n, ligne in enumerate(texte.splitlines(), 1):
        if not ligne.strip() or ligne.startswith("==="):
            continue
        if ligne.startswith("Prof :"):
            prof = ligne.split(":", 1)[1].strip()
            continue
        if re.match(r"^(Matière|Date|Nombre de mots) :", ligne):
            continue
        m = R_SECTION.match(ligne)
        if m:
            mat, niv, th = m.groups()
            section = (mat, niv, "" if th == "sans thème" else th)
            continue
        m = R_FORME.match(ligne)
        if m:
            if derniere is None:
                erreurs.append(f"{source}:{n} forme sans mot : {ligne.strip()}")
                continue
            f, t, d = m.groups()
            derniere["formes"] = (derniere["formes"] or []) + [[en_grille(f), t, "" if d == "(même définition)" else d]]
            continue
        if ligne.strip() == "(aucune autre forme)":
            if derniere is not None:
                derniere["formes"] = []
            continue
        m = R_MOT.match(ligne)
        if m and section:
            mot, nature, d = m.groups()
            derniere = {"mot": mot.strip(), "matiere": section[0], "niveau": section[1], "theme": section[2],
                        "def": d.strip(), "nature": (nature or "nom").strip(), "formes": None,
                        "prof": prof, "source": f"{source}:{n}"}
            entrees.append(derniere)
            continue
        erreurs.append(f"{source}:{n} ligne non comprise : {ligne.strip()}")
    for e in entrees:
        e["prof"] = prof
    return prof, entrees, erreurs


# ---------------------------------------------------------------- banque actuelle
def lire_banque(html):
    debut = html.index("const BANQUE = [")
    fin = html.index("\n];", debut)
    lignes = []
    for l in html[debut:fin].splitlines()[1:]:
        l = l.strip()
        if l.startswith("["):
            lignes.append(json.loads(l.rstrip(",")))
    return lignes, fin


def lire_profs(html):
    m = re.search(r"^const PROFS = (\[.*?\]);", html, re.M)
    return json.loads(m.group(1)), m


# ---------------------------------------------------------------- contrôles
def controler(e):
    alertes = []
    mot = en_grille(e["mot"])
    if len(mot) < 2:
        alertes.append("mot invalide (moins de 2 lettres)")
    if e["niveau"] not in NIVEAUX:
        alertes.append(f"niveau inconnu « {e['niveau']} »")
    if e["nature"] not in NATURES:
        alertes.append(f"nature inconnue « {e['nature']} »")
    d = e["def"]
    # la définition donne-t-elle la réponse ? (le mot ou une de ses formes, en mot entier)
    mots_def = set(en_grille(x) for x in re.findall(r"[\w'’-]+", d))
    formes = {mot} | {f[0] for f in (e["formes"] or [])}
    if mots_def & formes:
        alertes.append("la définition contient la réponse")
    for f in e["formes"] or []:
        if f[2]:
            mots_f = set(en_grille(x) for x in re.findall(r"[\w'’-]+", f[2]))
            if mots_f & formes:
                alertes.append(f"la définition de la forme {f[0]} contient la réponse")
    return alertes


def ligne_banque(e):
    l = [en_grille(e["mot"]), e["matiere"], e["niveau"], e["theme"], e["def"]]
    if e["nature"] != "nom" or e["formes"] is not None:
        l.append(e["nature"])
    if e["formes"] is not None:
        l.append(e["formes"])
    return "  " + json.dumps(l, ensure_ascii=False) + ","


# ---------------------------------------------------------------- programme
def main(args):
    ecrire = "--ecrire" in args
    fichiers = [a for a in args if a != "--ecrire"]
    if not fichiers:
        print(__doc__)
        return 1
    html = APPLI.read_text(encoding="utf-8")
    banque, fin_banque = lire_banque(html)
    profs, m_profs = lire_profs(html)
    connus = {(en_grille(b[0]), b[1], def_cle(b[4])) for b in banque}
    nb_defs = {}
    for b in banque:
        nb_defs[(en_grille(b[0]), b[1])] = nb_defs.get((en_grille(b[0]), b[1]), 0) + 1

    nouvelles, profs_nouveaux, erreurs_lecture = [], [], []
    rapport = {"doublon": [], "alerte": [], "ok": []}
    for f in fichiers:
        texte = sys.stdin.read() if f == "-" else Path(f).read_text(encoding="utf-8")
        prof, entrees, erreurs = lire_export(texte, "collé" if f == "-" else Path(f).name)
        erreurs_lecture += erreurs
        if prof and prof not in profs and prof not in profs_nouveaux:
            profs_nouveaux.append(prof)
        for e in entrees:
            cle = (en_grille(e["mot"]), e["matiere"], def_cle(e["def"]))
            if cle in connus:
                rapport["doublon"].append(e)
                continue
            connus.add(cle)
            k = (cle[0], e["matiere"])
            nb_defs[k] = nb_defs.get(k, 0) + 1
            e["rang"] = nb_defs[k]
            e["alertes"] = controler(e)
            nouvelles.append(e)
            rapport["alerte" if e["alertes"] else "ok"].append(e)

    # ------------------------------------------------------------ rapport
    def desc(e):
        r = f"{en_grille(e['mot'])} ({e['matiere']}, {e['niveau']}, {e['theme'] or 'sans thème'})"
        if e.get("rang", 1) > 1:
            r += f" — {e['rang']}e définition"
        return r + f" : {e['def']}"

    print(f"Banque actuelle : {len(banque)} définitions.")
    print(f"À intégrer : {len(nouvelles)}  ·  doublons ignorés : {len(rapport['doublon'])}"
          + (f"  ·  nouveaux profs : {', '.join(profs_nouveaux)}" if profs_nouveaux else ""))
    if erreurs_lecture:
        print("\n❌ Lignes non comprises (à vérifier à la main) :")
        for x in erreurs_lecture:
            print("   ", x)
    if rapport["alerte"]:
        print("\n⚠ À relire :")
        for e in rapport["alerte"]:
            print(f"   {desc(e)}\n      → {' ; '.join(e['alertes'])}")
    if rapport["ok"]:
        print("\n✓ Sans alerte :")
        for e in rapport["ok"]:
            print("  ", desc(e))
    if rapport["doublon"]:
        print("\n= Déjà dans la banque (ignorés) :")
        for e in rapport["doublon"]:
            print("  ", desc(e))

    if not ecrire:
        print("\n(Rapport seul : rien n'a été modifié. Ajouter --ecrire pour intégrer.)")
        return 0
    if not nouvelles and not profs_nouveaux:
        print("\nRien à intégrer.")
        return 0

    # ------------------------------------------------------------ écriture
    (ICI / "sauvegardes").mkdir(exist_ok=True)
    sauvegarde = ICI / "sauvegardes" / f"index.avant-integration-{datetime.now():%Y%m%d-%H%M%S}.html"
    shutil.copy2(APPLI, sauvegarde)
    bloc = ""
    for prof in sorted({e["prof"] for e in nouvelles}):
        bloc += f"\n  // contribution de {prof or 'prof inconnu'} — intégrée le {datetime.now():%d/%m/%Y}\n"
        bloc += "\n".join(ligne_banque(e) for e in nouvelles if e["prof"] == prof)
    html = html[:fin_banque] + bloc + html[fin_banque:]
    if profs_nouveaux:
        tous = sorted(set(profs) | set(profs_nouveaux), key=lambda x: sans_accent(x).lower())
        html = re.sub(r"^const PROFS = \[.*?\];", "const PROFS = " + json.dumps(tous, ensure_ascii=False) + ";",
                      html, count=1, flags=re.M)
    APPLI.write_text(html, encoding="utf-8")
    print(f"\n✅ {len(nouvelles)} définition(s) intégrée(s) dans index.html. Sauvegarde : {sauvegarde.name}")
    # Les codes de grille fixe (18 caractères) retiennent la taille du dictionnaire sur 14 bits.
    total = len(banque) + len(nouvelles)
    if total > LIM_DICO:
        print(f"\n⛔ Le dictionnaire ({total} définitions) dépasse la limite des codes de grille fixe ({LIM_DICO}) : "
              "il faut allonger le code dans index.html (coderGraine / decoder).")
    elif total > LIM_DICO * 0.9:
        print(f"\n⚠ Le dictionnaire ({total} définitions) approche de la limite des codes de grille fixe ({LIM_DICO}).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
