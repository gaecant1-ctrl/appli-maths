import { Nombre } from "./Nombre.js";

/* =========================================================
   GENERATION DES NOMBRES — commune aux trois modes et à la fiche
   - jamais d'entier : le nombre a toujours une partie fractionnaire
   - autant de nombres décimaux que de non décimaux
   - fraction irréductible dont le dénominateur est choisi dans
     une liste adaptée (décimaux : 2, 4, 5, 8, 10, 20, 25 ;
     non décimaux : 3, 6, 7, 9, 11, 12)
   - partie entière de 0 à 3
   - Tirage : évite de reproposer un nombre déjà vu dans la série
========================================================= */

/* réglages choisis par l'enseignant dans le panneau latéral
   (lus à chaque tirage : modes, fiche papier) */

export const reglages = {
  inferieursA1: false,  // true : seulement des nombres entre 0 et 1 (probabilités)
  niveauNuage: "simple" // "simple" (défaut) : 3 intrus dans le nuage ; "normal" : jusqu'à 7
};

/* nombre maximal d'intrus (pièges) dans un nuage, selon le niveau */

export function maxIntrus() {
  return reglages.niveauNuage === "simple" ? 3 : 7;
}

const DENOMINATEURS_DECIMAUX = [2, 4, 5, 8, 10, 20, 25];
const DENOMINATEURS_NON_DECIMAUX = [3, 6, 7, 9, 11, 12];

export function rand(a, b, alea = Math.random) {
  return Math.floor(alea() * (b - a + 1)) + a;
}

export function choisir(tab, alea = Math.random) {
  return tab[Math.floor(alea() * tab.length)];
}

export function shuffle(tab, alea = Math.random) {
  const t = [...tab];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

function pgcd(x, y) {
  while (y) [x, y] = [y, x % y];
  return Math.abs(x);
}

/* un nombre a/b irréductible, non entier */

export function genererNombre(alea = Math.random) {

  const decimal = alea() < 0.5;
  const b = choisir(decimal ? DENOMINATEURS_DECIMAUX : DENOMINATEURS_NON_DECIMAUX, alea);

  // numérateur de la partie fractionnaire, premier avec b
  const candidats = [];
  for (let r = 1; r < b; r++) if (pgcd(r, b) === 1) candidats.push(r);
  const r = choisir(candidats, alea);

  // partie entière : 0 un peu plus souvent que les autres,
  // toujours 0 si l'enseignant a choisi "plus petits que 1"
  const e = reglages.inferieursA1 || alea() < 0.4 ? 0 : rand(1, 3, alea);

  return Nombre.fromParts(e * b + r, b);

}

/* options communes pour les écritures arrondies et les fractions
   équivalentes (facteur 2 ou 3 seulement) */

export function genererOptions(alea = Math.random) {

  const precisions = [1, 2, 3];
  const precisionDec = choisir(precisions, alea);

  return {
    forceApprox: false,
    precisionDec,
    precisionFracDec: choisir(precisions, alea),
    // pourcentage arrondi au pourcent (2) ou au dixième de pourcent (3),
    // jamais "à 10 % près"
    precisionPourc: rand(2, 3, alea),
    kDenom: rand(2, 3, alea)
  };

}

/* série sans répétition (quiz de 10, ou suite d'exercices en atelier) */

export class Tirage {

  constructor(alea = Math.random) {
    this.alea = alea;
    this.vus = new Set();
  }

  suivant() {

    for (let essai = 0; essai < 50; essai++) {
      const n = genererNombre(this.alea);
      const cle = n.toString("fractionSimp");
      if (this.vus.has(cle)) continue;
      this.vus.add(cle);
      // on ne garde en mémoire que les 30 derniers
      if (this.vus.size > 30) this.vus.delete(this.vus.values().next().value);
      return n;
    }

    return genererNombre(this.alea);

  }

}
