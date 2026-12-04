/* ================================================================
   decimaux.js — thème "Nombres décimaux" (6e)

   Suit le cours 6e « Les nombres décimaux » (Dropbox, 5.Nombres
   décimaux/cours/cours-decimaux.tex) partie par partie :
     I.   écritures d'un décimal (fraction décimale, écriture décimale,
          nombre mixte, décompositions, rang / chiffre / nombre de...)
     II.  comparaison entre écritures différentes
          (rangée dans le thème "comparaison", pas "decimaux")
     III. encadrement : valeurs approchées par défaut / par excès
          (rangées dans le thème "arrondis", pas "decimaux")
     IV.  addition / soustraction
     V.   multiplication : décimal × entier, × 10/100/1000, × 0,1/0,01/0,001

   Arithmétique exacte : un décimal est manipulé comme un couple
   (n, k) = n / 10^k avec n entier — jamais de calcul flottant pour
   produire une valeur attendue. Affichage à la française (virgule {,}
   et espace fine des milliers), contrairement au reste de l'appli.

   Pas de tag decimal:"oui" : le thème EST les décimaux, il doit rester
   visible quel que soit le bouton "Avec décimaux" (qui ne sert qu'à
   ajouter des variantes décimales aux thèmes de calcul entiers).
================================================================ */

import { Nombre } from "./nombre.js";
import { Grandeur } from "./calcul-grandeur.js";
import * as reponse from "./reponse.js";
import { rouge, rougeTexte } from "./trou.js";

/* ---------- outils ---------- */

function rand(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function choisir(liste) {
  return liste[rand(0, liste.length - 1)];
}

const P10 = [1, 10, 100, 1000, 10000, 100000, 1000000];

// Groupes de 3 chiffres séparés par une espace fine (partie entière à
// partir de la droite, partie décimale à partir de la gauche).
function grouperEntier(s) {
  return s.length < 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");
}
function grouperDecimales(s) {
  return s.length < 4 ? s : s.replace(/(\d{3})(?=\d)/g, "$1\\,");
}

// (n, k) → chaîne "point" sans zéro inutile, ex: (2748, 2) → "27.48"
function versPoint(n, k) {
  const signe = n < 0 ? "-" : "";
  const s = String(Math.abs(n)).padStart(k + 1, "0");
  const ent = s.slice(0, s.length - k);
  const dec = s.slice(s.length - k).replace(/0+$/, "");
  return signe + ent + (dec ? "." + dec : "");
}

// (n, k) → LaTeX français, ex: (2748, 2) → "27{,}48"
function tex(n, k) {
  const [ent, dec] = versPoint(n, k).split(".");
  return grouperEntier(ent) + (dec ? "{,}" + grouperDecimales(dec) : "");
}

// Nombre réduit à sa forme minimale (n, k) — k le plus petit possible.
function reduire(n, k) {
  while (k > 0 && n % 10 === 0) { n /= 10; k--; }
  return [n, k];
}

// Ramène deux décimaux au même nombre de décimales.
function memeEchelle([n1, k1], [n2, k2]) {
  const k = Math.max(k1, k2);
  return [n1 * P10[k - k1], n2 * P10[k - k2], k];
}

function frac(a, b) {
  return `\\dfrac{${grouperEntier(String(a))}}{${grouperEntier(String(b))}}`;
}

// Décimal tiré au hasard : partie entière dans [eMin, eMax], exactement
// k décimales, dernière décimale non nulle (pas de "2,70").
function tirerDecimal(eMin, eMax, k) {
  const ent = rand(eMin, eMax);
  let dec = 0;
  for (let i = 0; i < k; i++) dec = dec * 10 + (i === k - 1 ? rand(1, 9) : rand(0, 9));
  return [ent * P10[k] + dec, k];
}

function verifierDecimal(n, k, input) {
  const attendu = new Grandeur(new Nombre(versPoint(n, k)), {});
  const r = reponse.verifier("grandeur", attendu, input);
  // affichage à la française (le moteur commun rend un point décimal)
  r.attendu = tex(n, k);
  if (r.saisieLatex) r.saisieLatex = r.saisieLatex.replace(/(\d)\.(\d)/g, "$1{,}$2");
  return r;
}

/* ---------- vérification "fraction décimale" ----------
   La réponse doit être une fraction a/b avec b = 1, 10, 100, 1000…
   et de même valeur — pas forcément irréductible (27/10 comme 270/100),
   contrairement au type "grandeur" qui exige l'irréductible. */
function verifierFractionDecimale(n, k, input) {
  const attenduLatex = frac(n, P10[k]);
  const m = String(input ?? "").replace(/\s+/g, "").match(/^(\d+)\/(\d+)$/);
  if (!m) return { ok: false, invalide: true, attendu: attenduLatex };
  const a = parseInt(m[1], 10);
  const b = parseInt(m[2], 10);
  const saisieLatex = frac(a, b);
  const kb = P10.indexOf(b);
  if (kb < 0) return { ok: false, attendu: attenduLatex, saisieLatex };
  const [x, y] = memeEchelle([a, kb], [n, k]);
  return { ok: x === y, attendu: attenduLatex, saisieLatex };
}

const RANGS = [
  // exposant : valeur du rang = 10^exposant
  { nom: "centaines", e: 2 },
  { nom: "dizaines", e: 1 },
  { nom: "unités", e: 0 },
  { nom: "dixièmes", e: -1 },
  { nom: "centièmes", e: -2 },
  { nom: "millièmes", e: -3 }
];

// Chiffre de rang 10^e dans (n, k).
function chiffreDeRang(n, k, e) {
  const pos = k + e; // position depuis la droite dans n
  if (pos < 0) return 0;
  return Math.floor(n / P10[pos]) % 10;
}

const NIVEAU = "6";
const THEME = "decimaux";

/* =====================================================
   BANQUE
   ===================================================== */

const decimaux = [

  /* ---------- I. Fraction décimale → écriture décimale ---------- */
  {
    id: "dec_fraction_vers_decimal",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const k = rand(1, 3);
      const n = rand(1, 3) === 1 ? rand(1, P10[k] - 1) : rand(P10[k] + 1, 50 * P10[k]);
      const [nr, kr] = reduire(n, k);
      return {
        latex: `\\text{Donner l'écriture décimale de } \\,\\, ${frac(n, P10[k])}`,
        correction: `${frac(n, P10[k])} = ${rouge(tex(nr, kr))}`,
        verifier(input) { return verifierDecimal(nr, kr, input); }
      };
    }
  },

  /* ---------- I. Écriture décimale → fraction décimale ---------- */
  {
    id: "dec_decimal_vers_fraction",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const [n, k] = tirerDecimal(0, 60, rand(1, 3));
      return {
        latex: `\\text{Écrire sous forme de fraction décimale : } \\,\\, ${tex(n, k)}`,
        correction: `${tex(n, k)} = ${rouge(frac(n, P10[k]))}`,
        verifier(input) { return verifierFractionDecimale(n, k, input); }
      };
    }
  },

  /* ---------- I. Nombre mixte → écriture décimale ---------- */
  {
    id: "dec_mixte_vers_decimal",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const k = rand(1, 3);
      const ent = rand(1, 50);
      // fraction décimale < 1 dont le numérateur peut avoir moins de k
      // chiffres (ex: 7 + 4/100 = 7,04) — le piège classique.
      const num = rand(1, P10[k] - 1);
      const [n, kr] = reduire(ent * P10[k] + num, k);
      const enonce = `${ent} + ${frac(num, P10[k])}`;
      return {
        latex: `\\text{Donner l'écriture décimale de } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(n, kr))}`,
        verifier(input) { return verifierDecimal(n, kr, input); }
      };
    }
  },

  /* ---------- I. Décomposition (fractions décimales) → décimal ---------- */
  {
    id: "dec_decomposition_vers_decimal",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      // chiffres des dizaines, unités, dixièmes, centièmes, millièmes ;
      // un rang peut manquer (chiffre 0) pour forcer le zéro intercalé.
      const k = rand(2, 3);
      const chiffres = { 1: rand(0, 9), 0: rand(1, 9) };
      for (let e = -1; e >= -k; e--) chiffres[e] = rand(0, 9);
      chiffres[-k] = rand(1, 9);
      if (Math.random() < 0.5) chiffres[-rand(1, k - 1)] = 0;

      let n = 0;
      [1, 0, -1, -2, -3].forEach(e => { if (e >= -k) n += (chiffres[e] || 0) * P10[k + e]; });

      // ordre des termes mélangé une fois sur deux
      const termes = [];
      if (chiffres[1]) termes.push(`(${chiffres[1]} \\times 10)`);
      termes.push(`${chiffres[0]}`);
      for (let e = -1; e >= -k; e--) if (chiffres[e]) termes.push(frac(chiffres[e], P10[-e]));
      if (Math.random() < 0.5) termes.sort(() => Math.random() - 0.5);
      const enonce = termes.join(" + ");

      return {
        latex: `\\text{Écrire en écriture décimale : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(n, k))}`,
        verifier(input) { return verifierDecimal(n, k, input); }
      };
    }
  },

  /* ---------- I. Chiffre des … ---------- */
  {
    id: "dec_chiffre_des",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      // chiffres tous distincts pour qu'aucune confusion de rang ne
      // tombe juste par hasard
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
      const c = pool.slice(0, 6); // centaines … millièmes
      const n = c.reduce((acc, d) => acc * 10 + d, 0);
      const k = 3;
      const rang = choisir(RANGS);
      const chiffre = chiffreDeRang(n, k, rang.e);
      return {
        latex: `\\text{Dans } ${tex(n, k)} \\text{, quel est le chiffre des ${rang.nom} ?}`,
        correction: `\\text{Le chiffre des ${rang.nom} de } ${tex(n, k)} \\text{ est } ${rouge(chiffre)}`,
        verifier(input) { return verifierDecimal(chiffre, 0, input); }
      };
    }
  },

  /* ---------- I. Nombre de … (≠ chiffre des …) ---------- */
  {
    id: "dec_nombre_de",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const [n, k] = tirerDecimal(10, 99, 3);
      const rang = choisir([
        { nom: "dizaines", e: 1 },
        { nom: "unités", e: 0 },
        { nom: "dixièmes", e: -1 },
        { nom: "centièmes", e: -2 }
      ]);
      const nombre = Math.floor(n / P10[k + rang.e]);
      return {
        latex: `\\text{Quel est le nombre de ${rang.nom} dans } ${tex(n, k)} \\text{ ?}`,
        correction: `\\text{Il y a } ${rouge(nombre)} \\text{ ${rang.nom} dans } ${tex(n, k)}`,
        verifier(input) { return verifierDecimal(nombre, 0, input); }
      };
    }
  },

  /* ---------- I. Valeur d'un chiffre ---------- */
  {
    id: "dec_valeur_chiffre",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
      const c = pool.slice(0, 5); // dizaines … millièmes, tous distincts
      const n = c.reduce((acc, d) => acc * 10 + d, 0);
      const k = 3;
      const e = choisir([-1, -2, -3]);
      const chiffre = chiffreDeRang(n, k, e);
      // valeur = chiffre × 10^e = chiffre / 10^-e
      return {
        latex: `\\text{Dans } ${tex(n, k)} \\text{, que vaut le chiffre } ${chiffre} \\text{ ? (écriture décimale)}`,
        correction: `\\text{Le chiffre } ${chiffre} \\text{ vaut } ${frac(chiffre, P10[-e])} = ${rouge(tex(chiffre, -e))}`,
        verifier(input) { return verifierDecimal(chiffre, -e, input); }
      };
    }
  },

  /* ---------- I. Partie entière / partie décimale ---------- */
  {
    id: "dec_partie_entiere_decimale",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const [n, k] = tirerDecimal(1, 300, rand(1, 3));
      const ent = Math.floor(n / P10[k]);
      const dec = n % P10[k];
      if (Math.random() < 0.5) {
        return {
          latex: `\\text{Quelle est la partie entière de } ${tex(n, k)} \\text{ ?}`,
          correction: `\\text{La partie entière de } ${tex(n, k)} \\text{ est } ${rouge(tex(ent, 0))}`,
          verifier(input) { return verifierDecimal(ent, 0, input); }
        };
      }
      return {
        latex: `\\text{Quelle est la partie décimale de } ${tex(n, k)} \\text{ ?}`,
        correction: `\\text{La partie décimale de } ${tex(n, k)} \\text{ est } ${rouge(tex(dec, k))}`,
        verifier(input) { return verifierDecimal(dec, k, input); }
      };
    }
  },

  /* ---------- I. Est-ce un nombre décimal ? ---------- */
  {
    id: "dec_est_decimal",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      // dénominateur de la forme 2^a·5^b → décimal ; sinon (3, 6, 7, 9…) non,
      // numérateur premier avec le dénominateur pour que la réponse ne
      // dépende pas d'une simplification cachée.
      const den = choisir([2, 4, 5, 8, 20, 25, 50, 3, 6, 7, 9, 11, 12, 15]);
      let num;
      const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
      do { num = rand(1, 2 * den); } while (pgcd(num, den) !== 1 || num % den === 0);
      let d = den;
      while (d % 2 === 0) d /= 2;
      while (d % 5 === 0) d /= 5;
      const estDecimal = d === 1;
      const rep = estDecimal ? "oui" : "non";
      let justif = "";
      if (estDecimal) {
        // on cherche la fraction décimale égale
        let k = 0;
        while (P10[k] % den !== 0) k++;
        const nd = num * (P10[k] / den);
        justif = `\\quad ${frac(num, den)} = ${frac(nd, P10[k])} = ${tex(nd, k)}`;
      }
      return {
        latex: `${frac(num, den)} \\text{ est-il un nombre décimal ? (oui / non)}`,
        correction: `${rougeTexte(rep)}${justif}`,
        verifier(input) { return reponse.verifier("texte", rep, input); }
      };
    }
  },

  /* ---------- II. Comparer deux écritures différentes ---------- */
  // Rangée dans le thème "comparaison" (avec comparer_decimaux,
  // comparer_fractions… de comparaison.js) : pas de redite entre thèmes.
  {
    id: "dec_comparer_ecritures",
    theme: "comparaison",
    niveau: NIVEAU,
    gen() {
      // a en écriture décimale ou mixte, b en fraction décimale, valeurs
      // proches (même partie entière) pour que la comparaison demande
      // vraiment de passer à la même écriture.
      const ent = rand(0, 20);
      const ka = rand(1, 2), kb = rand(1, 3);
      const na = ent * P10[ka] + rand(1, P10[ka] - 1);
      const nb = ent * P10[kb] + rand(1, P10[kb] - 1);
      const [x, y, k] = memeEchelle([na, ka], [nb, kb]);
      const signe = x < y ? "<" : x > y ? ">" : "=";

      let gauche;
      if (ent > 0 && Math.random() < 0.5) {
        gauche = `${ent} + ${frac(na - ent * P10[ka], P10[ka])}`;
      } else {
        gauche = tex(na, ka);
      }
      const droite = frac(nb, P10[kb]);
      const justif = `\\quad (${tex(x, k)} \\text{ et } ${tex(y, k)})`;

      return {
        latex: `\\text{Comparer : } \\,\\, ${gauche} \\, \\ldots \\, ${droite}`,
        correction: `${gauche} \\mathrel{${rouge(signe)}} ${droite}${justif}`,
        verifier(input) { return reponse.verifier("texte", signe, input, { mode: "identique" }); }
      };
    }
  },

  /* ---------- III. Valeur approchée par défaut / par excès ----------
     Rangée dans le thème "arrondis" (et non "decimaux") : encadrement,
     valeurs approchées et arrondi forment un seul thème, sans redite. */
  {
    id: "dec_valeur_approchee",
    theme: "arrondis",
    niveau: NIVEAU,
    gen() {
      const [n, k] = tirerDecimal(10, 99, 3);
      const precision = choisir([
        { label: "à la dizaine", e: 1 },
        { label: "à l'unité", e: 0 },
        { label: "au dixième", e: -1 },
        { label: "au centième", e: -2 }
      ]);
      const pas = P10[k + precision.e]; // taille du pas en unités de 10^-k
      const defaut = Math.floor(n / pas) * pas;
      const exces = defaut + pas;
      const parDefaut = Math.random() < 0.5;
      const [rn, rk] = reduire(parDefaut ? defaut : exces, k);
      const [dn, dk] = reduire(defaut, k);
      const [en, ek] = reduire(exces, k);
      return {
        latex: `\\text{Valeur approchée par ${parDefaut ? "défaut" : "excès"} ${precision.label} près de } ${tex(n, k)}`,
        correction: `${tex(dn, dk)} < ${tex(n, k)} < ${tex(en, ek)} \\quad \\text{par ${parDefaut ? "défaut" : "excès"} : } ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- IV. Addition ---------- */
  {
    id: "dec_addition",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const a = tirerDecimal(0, 20, rand(1, 2));
      const b = tirerDecimal(0, 20, rand(1, 2));
      const [x, y, k] = memeEchelle(a, b);
      const [rn, rk] = reduire(x + y, k);
      const enonce = `${tex(...a)} + ${tex(...b)}`;
      return {
        latex: `\\text{Calculer : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- IV. Soustraction (résultat positif) ---------- */
  {
    id: "dec_soustraction",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      let a, b, x, y, k;
      do {
        a = tirerDecimal(1, 20, rand(1, 2));
        b = tirerDecimal(0, 15, rand(1, 2));
        [x, y, k] = memeEchelle(a, b);
      } while (x <= y);
      const [rn, rk] = reduire(x - y, k);
      const enonce = `${tex(...a)} - ${tex(...b)}`;
      return {
        latex: `\\text{Calculer : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- IV. Complément à l'unité / à la dizaine ---------- */
  {
    id: "dec_complement",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const cible = choisir([1, 10]);
      const k = rand(1, 2);
      const n = rand(1, cible * P10[k] - 1);
      const [an, ak] = reduire(n, k);
      const [rn, rk] = reduire(cible * P10[k] - n, k);
      return {
        latex: `${tex(an, ak)} + \\ldots = ${cible}`,
        correction: `${tex(an, ak)} + ${rouge(tex(rn, rk))} = ${cible}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- V. Multiplier par 10, 100, 1000 ---------- */
  {
    id: "dec_fois_puissance_10",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const [n, k] = tirerDecimal(0, 99, rand(1, 3));
      const p = rand(1, 3);
      const [rn, rk] = k >= p ? reduire(n, k - p) : [n * P10[p - k], 0];
      const enonce = `${tex(n, k)} \\times ${tex(P10[p], 0)}`;
      return {
        latex: `\\text{Calculer : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- V. Multiplier par 0,1 / 0,01 / 0,001 ---------- */
  {
    id: "dec_fois_0_1",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      const k = rand(0, 2);
      const [n] = k === 0 ? [rand(1, 999)] : tirerDecimal(0, 999, k);
      const p = rand(1, 3);
      const [rn, rk] = reduire(n, k + p);
      const enonce = `${tex(n, k)} \\times ${tex(1, p)}`;
      return {
        latex: `\\text{Calculer : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${tex(n, k)} : ${tex(P10[p], 0)} = ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* ---------- V. Décimal × entier (calcul mental) ---------- */
  {
    id: "dec_fois_entier",
    theme: THEME,
    niveau: NIVEAU,
    gen() {
      // 0,4 × 7 ; 0,08 × 30 ; 1,2 × 3 …
      const k = rand(1, 2);
      const n = Math.random() < 0.5 ? rand(1, 9) : rand(11, 25);
      const m = choisir([rand(2, 9), rand(2, 9) * 10]);
      const [rn, rk] = reduire(n * m, k);
      const enonce = Math.random() < 0.5
        ? `${tex(n, k)} \\times ${m}`
        : `${m} \\times ${tex(n, k)}`;
      return {
        latex: `\\text{Calculer : } \\,\\, ${enonce}`,
        correction: `${enonce} = ${rouge(tex(rn, rk))}`,
        verifier(input) { return verifierDecimal(rn, rk, input); }
      };
    }
  },

  /* =====================================================
     QUESTIONS DE COURS (cours:"oui")
     ===================================================== */

  {
    id: "dec_cours_rangs",
    theme: THEME,
    niveau: NIVEAU,
    cours: "oui",
    gen() {
      const q = choisir([
        { debut: "La virgule se place juste après le chiffre des", rep: "unités" },
        { debut: "Le premier chiffre après la virgule est le chiffre des", rep: "dixièmes" },
        { debut: "Le deuxième chiffre après la virgule est le chiffre des", rep: "centièmes" },
        { debut: "Le troisième chiffre après la virgule est le chiffre des", rep: "millièmes" },
        { debut: "Un dixième, c'est une unité partagée en", rep: "10", presque: ["dix"] },
        { debut: "Un centième, c'est un dixième partagé en", rep: "10", presque: ["dix"] },
        { debut: "Dans l'écriture décimale, chaque rang vaut ... fois moins que celui de gauche :", rep: "10", presque: ["dix"] }
      ]);
      return {
        latex: `\\text{${q.debut} ...}`,
        correction: `\\text{${q.debut} }${rougeTexte(q.rep)}`,
        verifier(input) {
          return reponse.verifier("texte", [q.rep, ...(q.presque || [])], input);
        }
      };
    }
  },

  // Vocabulaire de l'encadrement : thème "arrondis" (voir dec_valeur_approchee).
  {
    id: "dec_cours_encadrement",
    theme: "arrondis",
    niveau: NIVEAU,
    cours: "oui",
    gen() {
      const q = choisir([
        { debut: "Dans un encadrement, le nombre inférieur est une valeur approchée par", rep: "défaut" },
        { debut: "Dans un encadrement, le nombre supérieur est une valeur approchée par", rep: "excès" },
        { debut: "La plus proche des deux valeurs approchées s'appelle l'", rep: "arrondi" },
      ]);
      return {
        latex: `\\text{${q.debut} ...}`,
        correction: `\\text{${q.debut} }${rougeTexte(q.rep)}`,
        verifier(input) { return reponse.verifier("texte", q.rep, input); }
      };
    }
  },

  {
    id: "dec_cours_vocabulaire",
    theme: THEME,
    niveau: NIVEAU,
    cours: "oui",
    gen() {
      const q = choisir([
        { debut: "Une fraction dont le dénominateur est 1, 10, 100, 1000… est une fraction", rep: "décimale" },
        { debut: "La virgule sépare la partie entière et la partie", rep: "décimale" },
        { debut: "Multiplier par 0,1 revient à diviser par", rep: "10", presque: ["dix"] },
        { debut: "Multiplier par 0,01 revient à diviser par", rep: "100", presque: ["cent"] },
        { debut: "En multipliant un nombre par 10, on obtient un nombre 10 fois plus", rep: "grand" }
      ]);
      return {
        latex: `\\text{${q.debut} ...}`,
        correction: `\\text{${q.debut} }${rougeTexte(q.rep)}`,
        verifier(input) {
          return reponse.verifier("texte", [q.rep, ...(q.presque || [])], input);
        }
      };
    }
  }
];

export default decimaux;
