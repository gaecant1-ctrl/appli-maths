import { Nombre, virguleLatex } from "./Nombre.js";
import { Ecriture } from "./Ecriture.js";
import { rand, shuffle } from "./Generation.js";

/* =========================================================
   ECRITURES ET PIEGES DU MODE NUAGE
   - ecrituresExactes : les bonnes réponses du nuage
   - piegesNuage      : des écritures d'AUTRES nombres, chacune
     correspondant à une erreur d'élève précise, montrée sous
     la forme où l'erreur se produit
========================================================= */

function pgcd(x, y) {
  while (y) [x, y] = [y, x % y];
  return Math.abs(x);
}

/* ---------- briques d'écriture ---------- */

const frac = (a, b) => ({ string: `${a}/${b}`, latex: `\\dfrac{${a}}{${b}}` });

const mixte = (e, a, b) => e === 0
  ? frac(a, b)
  : { string: `${e}+${a}/${b}`, latex: `${e}+\\dfrac{${a}}{${b}}` };

function decimal(num, den) {
  const n = Nombre.fromParts(num, den);
  if (!n.isDecimal()) return null;
  const s = n.getValDec(12, false);
  return { string: s, latex: virguleLatex(s) };
}

// pourcentage d'une valeur num/den : (num/den × 100) %
function pourcent(num, den) {
  const d = decimal(num * 100, den);
  if (!d) return null;
  return { string: `${d.string}%`, latex: `${d.latex}\\%` };
}

/* =========================================================
   BONNES REPONSES
========================================================= */

/* écriture mixte "e + r/den" sans simplifier r/den
   (rien si le nombre est < 1, entier, ou si r/den est déjà irréductible) */

function mixteNonSimplifiee(num, den) {

  const e = Math.floor(num / den);
  const r = num % den;

  if (e === 0 || r === 0 || pgcd(r, den) === 1) return null;

  return { ...mixte(e, r, den), statut: "exact" };

}

export function ecrituresExactes(nombre) {

  const res = [];
  const deja = new Set();

  const ajouter = e => {
    if (!e || !e.string || e.statut !== "exact") return;
    if (deja.has(e.string)) return;
    deja.add(e.string);
    res.push(e);
  };

  for (const forme of ["decimal", "fractionSimp", "fractionMixte", "fractionDecimale", "pourcentage"]) {
    ajouter(Ecriture.generer(nombre, forme, {}));
  }

  // une seule fraction équivalente, avec un petit facteur (×2 ou ×3)
  const k = rand(2, 3);
  ajouter(Ecriture.generer(nombre, "fractionDenominateur", { kDenom: k }));

  // écriture mixte NON simplifiée :
  //   décimal     → à partir de la fraction décimale (3,8 → 3 + 8/10)
  //   non décimal → à partir de la fraction équivalente (8/3 → 2 + 4/6)
  const { a, b } = nombre.valeurNum;
  let num, den;

  if (nombre.isDecimal()) {
    const dec = nombre.getValDec(12, false);
    const d = dec.includes(".") ? dec.split(".")[1].length : 0;
    den = 10 ** d;
    num = Math.round(a * den / b);
  } else {
    num = a * k;
    den = b * k;
  }

  ajouter(mixteNonSimplifiee(num, den));

  // nombre non décimal < 1 : seulement 2 écritures (2/3 et 4/6) ;
  // on ajoute une seconde fraction équivalente pour avoir un vrai nuage
  if (res.length < 3) {
    ajouter(Ecriture.generer(nombre, "fractionDenominateur", { kDenom: k === 2 ? 3 : 2 }));
  }

  return res;

}

/* =========================================================
   PIEGES
   Chaque piège = une erreur d'élève, sous la forme où elle se produit.
   Exemple pour 3,8 = 19/5 = 3 + 4/5 :
     virgule mal placée      0,38 · 38 · 38 % · 3,8 % · 3 800 %
     chiffres → dénominateur 3 + 1/8
     inversion               5/19
     décalage d'une unité    20/5 · 19/6 · 3 + 3/5 · 4 + 4/5
     mixte mal convertie     7/5   (3 + 4/5 lu comme (3+4)/5)
   Un piège n'est jamais égal au nombre ; les pièges en fraction
   ou en écriture mixte restent proches (partie entière à ±1) et
   ne valent jamais un entier (pas de 4/4 ni de 20/1).
========================================================= */

export function piegesNuage(cible) {

  const { a: p, b: q } = cible.simplify().valeurNum;
  const e = Math.floor(p / q);
  const r = p - e * q;

  const familles = {};

  const ajouter = (famille, ecr, num, den, proche = false) => {
    if (!ecr || num <= 0 || den <= 0) return;
    if (num * q === p * den) return;                       // égal au nombre : pas un piège
    if (ecr.string.includes("/") && num % den === 0) return; // 4/4, 20/1 : trop visible
    if (proche && Math.abs(Math.floor(num / den) - e) > 1) return;
    (familles[famille] ??= []).push({ ...ecr, statut: "exact", erreur: famille });
  };

  /* 1. chiffres après la virgule lus comme un dénominateur (et inversement) */

  if (cible.isDecimal()) {
    const chiffres = cible.getValDec(12, false).split(".")[1];
    // un seul chiffre après la virgule (0,84 → 1/84 ne piège personne)
    if (chiffres && chiffres.length === 1 && Number(chiffres) >= 2) {
      const d = Number(chiffres);
      ajouter("chiffres", mixte(e, 1, d), e * d + 1, d);
    }
  }

  if (r === 1 && q <= 99) {
    // e + 1/q → e,q
    const den = q < 10 ? 10 : 100;
    ajouter("chiffres", decimal(e * den + q, den), e * den + q, den);
  }

  if (e === 0 && p < 10 && q < 10) {
    // 3/4 → 3,4 ou 0,34
    ajouter("chiffres", decimal(p * 10 + q, 10), p * 10 + q, 10);
    ajouter("chiffres", decimal(p * 10 + q, 100), p * 10 + q, 100);
  }

  /* 2. virgule mal placée (nombres décimaux) : décimal et pourcentage */

  if (cible.isDecimal()) {
    ajouter("virgule", decimal(p * 10, q), p * 10, q);          // ×10
    ajouter("virgule", decimal(p, q * 10), p, q * 10);          // ÷10
    ajouter("virgule", pourcent(p, q * 100), p, q * 100);       // 3,8 → 3,8 %
    ajouter("virgule", pourcent(p, q * 10), p, q * 10);         // 3,8 → 38 %
    ajouter("virgule", pourcent(p * 10, q), p * 10, q);         // 3,8 → 3 800 %
  }

  /* 3. mixte mal convertie : e + r/q lu comme (e + r)/q */

  if (e > 0) ajouter("mixte", frac(e + r, q), e + r, q);

  /* 4. inversion numérateur / dénominateur */

  ajouter("inversion", frac(q, p), q, p);

  /* 5. décalage d'une unité (valeur proche) */

  ajouter("decalage", frac(p + 1, q), p + 1, q, true);
  if (p > 1) ajouter("decalage", frac(p - 1, q), p - 1, q, true);
  ajouter("decalage", frac(p, q + 1), p, q + 1, true);
  if (q > 2) ajouter("decalage", frac(p, q - 1), p, q - 1, true);

  if (e > 0) {
    if (r + 1 < q) ajouter("decalage", mixte(e, r + 1, q), e * q + r + 1, q, true);
    if (r > 1) ajouter("decalage", mixte(e, r - 1, q), e * q + r - 1, q, true);
    ajouter("decalage", mixte(e + 1, r, q), (e + 1) * q + r, q, true);
    if (e > 1) ajouter("decalage", mixte(e - 1, r, q), (e - 1) * q + r, q, true);
  }

  /* choix : les erreurs classiques d'abord, puis un peu de chaque famille */

  const pris = (famille, n) => shuffle(familles[famille] ?? []).slice(0, n);

  const ordre = [
    ...pris("chiffres", 2),
    ...pris("mixte", 1),
    ...shuffle([
      ...pris("virgule", 2),
      ...pris("inversion", 1),
      ...pris("decalage", 3)
    ])
  ];

  // sans doublon d'écriture
  const vus = new Set();
  return ordre.filter(x => !vus.has(x.string) && vus.add(x.string));

}
