// ============================================================
// Pesee.js — génération d'un exercice "deux pesées" : deux égalités
// linéaires indépendantes en (a, b), à partir d'objets illustrés par des
// emoji (équivalent du \peseeExo du LaTeX de référence).
// a et b désignent les valeurs (entiers) des deux objets — une masse en
// grammes (thème "Masse"), ou un score sans unité (thème "Point").
// ============================================================

const FRUITS = [
  { id: 'orange', emoji: '🍊', nom: 'orange' },
  { id: 'pasteque', emoji: '🍉', nom: 'pastèque' },
  { id: 'pomme', emoji: '🍎', nom: 'pomme' },
  { id: 'banane', emoji: '🍌', nom: 'banane' },
  { id: 'raisin', emoji: '🍇', nom: 'grappe de raisin' },
  { id: 'cerise', emoji: '🍒', nom: 'cerise' },
  { id: 'ananas', emoji: '🍍', nom: 'ananas' },
  { id: 'fraise', emoji: '🍓', nom: 'fraise' },
];

// Banque du thème "Point" : objets de jeu vidéo, tous masculins (accord
// "un X" uniforme dans les textes, comme FRUITS utilise "une X" partout).
const JEUX = [
  { id: 'alien', emoji: '👾', nom: 'alien' },
  { id: 'joystick', emoji: '🎮', nom: 'joystick' },
  { id: 'trophee', emoji: '🏆', nom: 'trophée' },
  { id: 'diamant', emoji: '💎', nom: 'diamant' },
  { id: 'bonus', emoji: '⭐', nom: 'bonus' },
  { id: 'champignon', emoji: '🍄', nom: 'champignon' },
  { id: 'eclair', emoji: '⚡', nom: 'éclair' },
  { id: 'bouclier', emoji: '🛡️', nom: 'bouclier' },
];

/**
 * Deux thèmes habillant le même moteur de génération : seuls la banque
 * d'illustrations, l'unité et le vocabulaire changent — jamais le calcul
 * (voir genererPesee/construirePesee, identiques pour les deux).
 * "point" : sans unité (comparerAtomes/pretraiterMembre avec unite=null,
 * même mécanisme que le mode "sans unité" de l'appli algebre/).
 */
const THEMES = {
  masse: {
    id: 'masse',
    label: 'Masse',
    banque: FRUITS,
    unite: true,
    suffixeAffichage: '',
    nomExercice: (n) => `Pesée ${n}`,
    nomExerciceMin: 'pesée',
    libelleTotal: 'Masse totale',
    article: 'une',
    articleUn: 'un',
    nomItemUnique: 'fruit',
    libelleTotalMin: 'masse',
    verbeValoir: 'pèse',
    labelNouvelExercice: 'Nouvelle pesée (Entrée)',
    labelATrouver: 'Masses à trouver',
    btnCreer: 'Créer cette pesée',
    introTexte: (a, b) => `Trouve la masse d'une ${a.emoji} et d'une ${b.emoji}.`,
    persoIntro: (a, b) => `Choisis la masse d'une ${a.emoji} ${a.nom} et d'une ${b.emoji} ${b.nom}, ` +
      `puis la composition des deux pesées.`,
    champValeurLabel: (f) => `Masse d'une ${f.emoji} ${f.nom} (en g)`,
    msgValeursPositives: 'Les deux masses doivent être strictement positives.',
  },
  point: {
    id: 'point',
    label: 'Point',
    banque: JEUX,
    unite: false,
    suffixeAffichage: '',
    nomExercice: (n) => `Manche ${n}`,
    nomExerciceMin: 'manche',
    libelleTotal: 'Score total',
    article: 'un',
    articleUn: 'un',
    nomItemUnique: 'objet',
    libelleTotalMin: 'score',
    verbeValoir: 'vaut',
    labelNouvelExercice: 'Nouvelle manche (Entrée)',
    labelATrouver: 'Scores à trouver',
    btnCreer: 'Créer cette manche',
    introTexte: (a, b) => `Trouve le score d'un ${a.emoji} et d'un ${b.emoji}.`,
    persoIntro: (a, b) => `Choisis le score d'un ${a.emoji} ${a.nom} et d'un ${b.emoji} ${b.nom}, ` +
      `puis la composition des deux manches.`,
    champValeurLabel: (f) => `Score d'un ${f.emoji} ${f.nom}`,
    msgValeursPositives: 'Les deux scores doivent être strictement positifs.',
  },
};

// Le niveau règle la MÉTHODE nécessaire pour combiner les deux pesées, pas
// la taille des nombres : masses et coefficients restent dans les mêmes
// plages à tous les niveaux.
const MASSE_MIN = 10, MASSE_MAX = 200;
const N_MIN = 1, N_MAX = 9;
const N_MAX_SIMPLE = 4; // chemin imposé : pesées de départ plus courtes
const FACTEUR_MIN = 2, FACTEUR_MAX = 3; // niveau "moyen" : multiplicateur d'une seule pesée
const PRODUIT_MAX = 18; // niveau "moyen" : plafond du coefficient obtenu par multiplication (base × facteur)
const NIVEAUX_PESEE = ['tresfacile', 'facile', 'moyen', 'difficile'];

function entierAleatoire(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Tire deux objets distincts au hasard dans une banque (FRUITS ou JEUX). */
function tirerFruits(banque = FRUITS) {
  const indices = [...Array(banque.length).keys()];
  const iA = indices.splice(Math.floor(Math.random() * indices.length), 1)[0];
  const iB = indices.splice(Math.floor(Math.random() * indices.length), 1)[0];
  return [banque[iA], banque[iB]];
}

/** Le système (n1a,n1b / n2a,n2b) a-t-il une solution (a,b) unique ? */
function determinantValide(n1a, n1b, n2a, n2b) {
  return (n1a * n2b - n1b * n2a) !== 0;
}

/**
 * Si une des deux pesées affiche un seul fruit en quantité 1 (ex: "a = 7g"),
 * elle donne directement la valeur de cette masse : ce n'est plus quelque
 * chose que l'élève doit "trouver", juste lire. Renvoie 'a', 'b', ou null.
 */
function detecterVariableDonnee({ n1a, n1b, n2a, n2b }) {
  const estDonneeA = (na, nb) => na === 1 && nb === 0;
  const estDonneeB = (na, nb) => na === 0 && nb === 1;
  if (estDonneeA(n1a, n1b) || estDonneeA(n2a, n2b)) return 'a';
  if (estDonneeB(n1a, n1b) || estDonneeB(n2a, n2b)) return 'b';
  return null;
}

/** Construit l'objet "pesée" complet (masses dérivées de a, b — jamais l'inverse). */
function construirePesee({ fruitA, fruitB, n1a, n1b, n2a, n2b, aGrammes, bGrammes }) {
  const mass1 = n1a * aGrammes + n1b * bGrammes;
  const mass2 = n2a * aGrammes + n2b * bGrammes;
  const donnee = detecterVariableDonnee({ n1a, n1b, n2a, n2b });
  return { fruitA, fruitB, n1a, n1b, mass1, n2a, n2b, mass2, aGrammes, bGrammes, donnee };
}

/** true si x et y sont des entiers strictement positifs distincts avec l'un multiple exact de l'autre. */
function estMultipleExact(x, y) {
  if (x === y) return false;
  const [petit, grand] = x < y ? [x, y] : [y, x];
  return grand % petit === 0;
}

/**
 * Tire (n1a,n1b,n2a,n2b) pour un niveau donné, où le niveau fixe la MÉTHODE
 * requise pour combiner les deux pesées (indépendamment de la taille des
 * nombres, tirés dans les mêmes plages N_MIN..N_MAX à tous les niveaux) :
 *  - tresfacile : lecture directe — une pesée isole déjà a ou b (n=1, 0).
 *  - facile     : soustraction directe — même coefficient pour a (ou b)
 *                 dans les deux pesées, donc on soustrait sans rien
 *                 multiplier.
 *  - moyen      : il faut multiplier UNE seule pesée par un entier pour
 *                 aligner les coefficients d'une variable, puis soustraire.
 *  - difficile  : cas général — aucune variable n'a de coefficients égaux
 *                 ni multiples, il faut multiplier les DEUX pesées
 *                 (combinaison croisée).
 */
function tirerCoefficients(niveauId, nMax = N_MAX) {
  if (niveauId === 'tresfacile') {
    const n1a = entierAleatoire(N_MIN, nMax);
    const n1b = entierAleatoire(N_MIN, nMax);
    const [n2a, n2b] = Math.random() < 0.5 ? [1, 0] : [0, 1];
    return { n1a, n1b, n2a, n2b };
  }

  if (niveauId === 'facile') {
    let n1a, n1b, n2a, n2b;
    do {
      const surA = Math.random() < 0.5;
      const commun = entierAleatoire(N_MIN, nMax);
      const autre1 = entierAleatoire(N_MIN, nMax);
      const autre2 = entierAleatoire(N_MIN, nMax);
      if (surA) { n1a = commun; n2a = commun; n1b = autre1; n2b = autre2; }
      else { n1b = commun; n2b = commun; n1a = autre1; n2a = autre2; }
    } while (n1b === n2b && n1a === n2a); // pesées identiques : à retirer
    return { n1a, n1b, n2a, n2b };
  }

  if (niveauId === 'moyen') {
    let n1a, n1b, n2a, n2b, autre1, autre2;
    do {
      const surA = Math.random() < 0.5;
      const facteur = entierAleatoire(FACTEUR_MIN, FACTEUR_MAX);
      const base = entierAleatoire(N_MIN, Math.min(nMax, Math.floor(PRODUIT_MAX / facteur)));
      autre1 = entierAleatoire(N_MIN, nMax);
      autre2 = entierAleatoire(N_MIN, nMax);
      if (surA) { n1a = base; n2a = base * facteur; n1b = autre1; n2b = autre2; }
      else { n1b = base; n2b = base * facteur; n1a = autre1; n2a = autre2; }
    } while (
      !determinantValide(n1a, n1b, n2a, n2b) ||
      autre1 === autre2 // sinon l'autre variable serait, elle aussi, résoluble par simple soustraction (niveau "facile")
    );
    return { n1a, n1b, n2a, n2b };
  }

  // difficile : cas général, ni égalité ni multiple exact sur aucune variable.
  let n1a, n1b, n2a, n2b;
  do {
    n1a = entierAleatoire(N_MIN, nMax);
    n1b = entierAleatoire(N_MIN, nMax);
    n2a = entierAleatoire(N_MIN, nMax);
    n2b = entierAleatoire(N_MIN, nMax);
  } while (
    !determinantValide(n1a, n1b, n2a, n2b) ||
    n1a === n2a || n1b === n2b ||
    estMultipleExact(n1a, n2a) || estMultipleExact(n1b, n2b)
  );
  return { n1a, n1b, n2a, n2b };
}

function pgcd(x, y) {
  while (y) [x, y] = [y, x % y];
  return x;
}

function ppcm(x, y) {
  return (x / pgcd(x, y)) * y;
}

/**
 * Mode "Chemin imposé" : chemin de résolution par combinaison, sous forme
 * d'une liste d'étapes. Chaque étape produit une nouvelle pesée (n fruits A,
 * m fruits B), numérotée à la suite des pesées 1 et 2 (3, 4, ...) — dans le
 * même ordre que les cartes ajoutées par l'élève.
 *
 * Une seule opération simple par étape (champs en plus de type, n, m, num) :
 *  - multiplier : {k, source}             — k fois la pesée `source`
 *  - soustraire : {de, retire, elimine}   — pesée `de` moins pesée `retire`
 *  - partager   : {source, parts, v}      — pesée `source` divisée en `parts`
 * Pour retirer plusieurs objets connus d'une pesée, on fait d'abord la pesée
 * de ces objets (multiplier), puis la soustraction.
 *
 * Variable éliminée en premier : celle qui demande le moins de
 * multiplications (0 au niveau "facile", 1 au niveau "moyen"), puis celle
 * qui donne les plus petites pesées multipliées. Une pesée à une seule sorte d'objet (niveau "Très facile")
 * dispense de l'élimination.
 */
function calculerChemin({ n1a, n1b, n2a, n2b }) {
  const pesees = [{ num: 1, n: n1a, m: n1b }, { num: 2, n: n2a, m: n2b }];
  const etapes = [];
  let prochain = 3;

  const coef = (q, v) => (v === 'a' ? q.n : q.m);
  const autre = (v) => (v === 'a' ? 'b' : 'a');
  const compo = (v, k) => (v === 'a' ? { n: k, m: 0 } : { n: 0, m: k });
  const trouver = (n, m) => [...pesees, ...etapes].find(q => q.n === n && q.m === m);
  const ajouter = (type, { n, m }, infos) => {
    const e = { type, n, m, num: prochain++, ...infos };
    etapes.push(e);
    return e;
  };

  // 1. Obtenir une pesée avec une seule sorte d'objet (variable v1).
  let seule = pesees.find(q => q.n === 0 || q.m === 0);
  let v1;
  if (seule) {
    v1 = seule.n === 0 ? 'b' : 'a';
  } else {
    const choix = ['a', 'b'].map(v => {
      const c1 = coef(pesees[0], v), c2 = coef(pesees[1], v);
      const L = ppcm(c1, c2);
      const k1 = L / c1, k2 = L / c2;
      const o = autre(v);
      const taille = Math.max(L, k1 * coef(pesees[0], o), k2 * coef(pesees[1], o));
      return { v, k1, k2, taille, nbMult: (k1 > 1) + (k2 > 1) };
    }).sort((x, y) => x.nbMult - y.nbMult || x.taille - y.taille)[0];

    v1 = autre(choix.v);
    const alignees = [choix.k1, choix.k2].map((k, i) => {
      const q = pesees[i];
      if (k === 1) return q;
      return ajouter('multiplier', { n: k * q.n, m: k * q.m }, { k, source: q.num });
    });
    const [grand, petit] = coef(alignees[0], v1) > coef(alignees[1], v1)
      ? alignees : [alignees[1], alignees[0]];
    const d = coef(grand, v1) - coef(petit, v1);
    seule = ajouter('soustraire', compo(v1, d), { de: grand.num, retire: petit.num, elimine: choix.v });
  }

  // 2. Partager pour obtenir un seul objet v1.
  let unite1 = seule;
  const c = coef(seule, v1);
  if (c > 1) unite1 = ajouter('partager', compo(v1, 1), { source: seule.num, parts: c, v: v1 });

  // 3. Remonter : dans une pesée de départ contenant v2, retirer les v1.
  const v2 = autre(v1);
  const base = pesees
    .filter(q => coef(q, v2) > 0)
    .sort((x, y) => coef(x, v1) - coef(y, v1))[0];
  let seule2 = base;
  const nb = coef(base, v1);
  if (nb > 0) {
    // Pesée des nb objets v1 (déjà connue, ou nb fois l'objet seul)...
    const aRetirer = trouver(compo(v1, nb).n, compo(v1, nb).m)
      || ajouter('multiplier', compo(v1, nb), { k: nb, source: unite1.num });
    // ...puis on la retire de la pesée de départ.
    seule2 = ajouter('soustraire', compo(v2, coef(base, v2)), {
      de: base.num, retire: aRetirer.num, elimine: v1,
    });
  }
  if (coef(seule2, v2) > 1) {
    ajouter('partager', compo(v2, 1), { source: seule2.num, parts: coef(seule2, v2), v: v2 });
  }

  return etapes;
}

function genererPesee(niveauId = 'moyen', banque = FRUITS, nMax = N_MAX) {
  if (!NIVEAUX_PESEE.includes(niveauId)) niveauId = 'moyen';

  const { n1a, n1b, n2a, n2b } = tirerCoefficients(niveauId, nMax);
  const aGrammes = entierAleatoire(MASSE_MIN, MASSE_MAX);
  const bGrammes = entierAleatoire(MASSE_MIN, MASSE_MAX);
  const [fruitA, fruitB] = tirerFruits(banque);

  return construirePesee({ fruitA, fruitB, n1a, n1b, n2a, n2b, aGrammes, bGrammes });
}
