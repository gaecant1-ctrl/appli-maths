// ==============================================
// app.js — logique de l'appli "Algèbre — deux pesées (facile)"
// ------------------------------------------------------------
// Variante beginner-friendly d'algebre/. Les pesées connues forment un
// tableau (2 colonnes) ; la pesée suivante prend la case suivante :
//  - chemin imposé : sa composition est donnée, étape par étape ;
//  - chemin libre, Construction : l'élève la compose (− / +) ;
//  - chemin libre, Équation : l'élève tape des égalités ("3a+2b=560g").
// Sa masse se donne par un calcul fait avec les masses du tableau ("Avec
// calcul" : l'appli calcule ; "Sans calcul" : l'élève tape le résultat).
// ==============================================

let peseeActuelle = null;
let niveauActuel = 'tresfacile';
let uniteMasse = 'g'; // thème "Masse" : unité d'affichage et de saisie, 'g' ou 'kg'
let themeActuel = 'masse'; // 'masse' | 'point' — exclusif : bascule la banque d'illustrations, l'unité et le vocabulaire
let modeSaisie = 'construction'; // 'construction' (compteurs +/-) | 'equation' (taper directement "3a+2b=560g")
let calculActif = true; // true : l'appli calcule le calcul tapé — false : l'élève tape aussi le résultat
let etapesEnCours = null; // instance EtapesImposees de l'exercice en cours (chemin imposé)
let constructionEnCours = null; // instance ConstructionLibre de l'exercice en cours (chemin libre, saisie Construction)
let cheminImpose = true; // true : l'appli impose les étapes de résolution (composition donnée, l'élève calcule la masse)
let aTrouve = false;
let bTrouve = false;
let cartesSupplementaires = []; // [{n, m, expr}, ...] pesées ajoutées au tableau (n° 3, 4, ...)

let etatJeu = 'atelier';  // 'atelier' | 'quiz' — atelier : illimité, rien n'est compté.
let quizDemarre = false;  // true une fois qu'on a cliqué "Commencer le Quiz"
let questionCount = 0;
let score = 0;

const COMPTEUR_MAX = 20;

/** Remet aTrouve/bTrouve à zéro, sauf pour la variable donnée directement
 *  par la pesée en cours (niveau "Très facile") : elle est déjà connue, pas
 *  à re-découvrir. */
function reinitialiserTrouve() {
  aTrouve = peseeActuelle?.donnee === 'a';
  bTrouve = peseeActuelle?.donnee === 'b';
}

/** Thème courant (voir THEMES dans Pesee.js). */
function theme() {
  return THEMES[themeActuel];
}

/** Construit une vraie Grandeur — masse en grammes (thème "Masse"), ou
 *  nombre nu (thème "Point", sans unité) — évite tout formatage fait main :
 *  l'affichage passe toujours par Grandeur.toString(). */
function valeur(n) {
  if (!theme().unite) return new Grandeur(new Nombre(String(n)), {});
  // Les masses restent des entiers en grammes en interne ; seul
  // l'affichage (et l'unité implicite de saisie) passe en kg.
  if (uniteMasse === 'kg') return new Grandeur(new Nombre(String(n / 1000)), { kg: 1 });
  return new Grandeur(new Nombre(String(n)), { g: 1 });
}

/** Texte affiché pour une valeur (masse ou score), avec le suffixe du
 *  thème courant (ex: " pts" en mode "Point", rien en mode "Masse" — déjà
 *  inclus dans le "g" de Grandeur). */
function formaterValeur(n) {
  // Virgule décimale (convention française), comme le reste des applis.
  return valeur(n).toString().replace('.', ',') + theme().suffixeAffichage;
}

/** Habillage purement visuel d'une expression tapée par l'élève (les
 *  symboles ASCII * et : deviennent × et ÷) — ne change jamais sa valeur.
 *  ":" est le symbole de division reconnu par le moteur (ObjetString),
 *  pas "/". */
function cosmetique(texte) {
  return String(texte).trim().replace(/\*/g, '×').replace(/:/g, '÷').replace(/(\d)\.(\d)/g, '$1,$2');
}

/** Colore systématiquement les occurrences autonomes de "a" (rouge) et "b"
 *  (vert) dans un texte, sans toucher aux lettres faisant partie d'un autre
 *  mot ou d'une unité (ex: le "a" de "dag" reste noir). Échappe le texte
 *  source avant d'y injecter les balises — à utiliser avec innerHTML.
 *  Utilisé par Fiche.js pour l'énoncé papier ("On note a la masse..."). */
function colorerLettres(texte) {
  const echappe = String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return echappe.replace(/(?<![a-zA-Z])([ab])(?![a-zA-Z])/g, (m, lettre) => `<span class="var-${lettre}">${lettre}</span>`);
}

/**
 * Vérifie si le texte tapé par l'élève pour la masse (un nombre, ou une
 * expression comme "500g+50g", "6*80") vaut bien masseAttendueGrammes.
 * Aucune inconnue a/b ici (juste une masse concrète à calculer) : on
 * réutilise directement pretraiterMembre (pour l'injection d'unité
 * implicite) et ObjetString/comparerAtomes (calcul + comparaison) de
 * EgaliteMasses.js, sans réinventer de parseur.
 * Renvoie 'invalide' (syntaxe/unité incorrecte) | 'faux' | 'ok'.
 */
function validerMasseTexte(texte, masseAttendueGrammes) {
  const unite = theme().unite ? uniteMasse : null;

  let pretraite;
  try {
    pretraite = pretraiterMembre(texte, 0, 0, unite).texte;
  } catch (e) {
    return 'invalide';
  }

  try {
    const os = new ObjetString(pretraite, {});
    if (!os.isValid()) return 'invalide';

    const resultat = os.calculer().resultat;
    const attendu = new Atome(valeur(masseAttendueGrammes), {});
    return comparerAtomes(resultat, attendu, unite) ? 'ok' : 'faux';
  } catch (e) {
    return 'invalide';
  }
}

/** Chaque nombre unité de l'expression doit être une des `masses` données
 *  (en grammes) ; les coefficients nus restent libres. */
function utiliseUniquementLesMasses(texte, masses) {
  // Le repérage "nombre unité vs coefficient nu" repose sur la lettre
  // d'unité collée au nombre (ex: "80g") — sans unité (thème "Point"), rien
  // ne les distingue plus : tout est accepté pour ce thème.
  if (!theme().unite) return true;

  let tokens;
  try {
    tokens = tokeniserMembre(texte);
  } catch (e) {
    return false;
  }

  const conversion = Grandeur.conversionTable.Masse.conversion;
  return tokens.every(t => {
    if (t.type !== 'number' || t.sansUnite) return true;

    const m = /^([0-9.]+)([a-zA-Z]*)$/.exec(t.text);
    if (!m || !(m[2] in conversion)) return false;

    const valeurGrammes = parseFloat(m[1]) * (conversion[m[2]] / conversion.g);
    return masses.some(x => Math.abs(valeurGrammes - x) < 1e-6);
  });
}

/** Saisie de l'élève ramenée aux symboles du moteur (× → *, ÷ et / → :). */
function normaliserOperateurs(texte) {
  return String(texte).trim().replace(/[×x]/g, '*').replace(/[÷/]/g, ':');
}

/** Un vrai calcul (au moins un opérateur) dont les masses sont prises dans
 *  le tableau (au moins une, si le thème a une unité). */
function estExpressionDesMasses(texte, masses) {
  let tokens;
  try { tokens = tokeniserMembre(texte); } catch (e) { return false; }
  if (!tokens.some(t => t.type === 'op')) return false;
  if (!theme().unite) return true;
  return tokens.some(t => t.type === 'number' && !t.sansUnite)
    && utiliseUniquementLesMasses(texte, masses);
}

/** Illustration d'une pesée : les objets répétés, ou "🍎 × 27" au-delà
 *  de ILLUSTRATION_MAX (pesées multipliées du chemin imposé). */
const ILLUSTRATION_MAX = 20;
function illustrationPesee(fruitA, nA, fruitB, nB) {
  const bloc = (f, n) => (n > ILLUSTRATION_MAX ? `${f.emoji} × ${n}` : f.emoji.repeat(n));
  return [nA > 0 ? bloc(fruitA, nA) : '', nB > 0 ? bloc(fruitB, nB) : ''].filter(Boolean).join(' ');
}

/* ==============================================
   TABLEAU DES PESÉES — commun à tous les modes
   ----------------------------------------------
   Toutes les pesées connues (1, 2, puis celles ajoutées par l'élève, dans
   cartesSupplementaires) en cartes sur 2 colonnes ; la pesée en cours de
   saisie prend la case suivante, celle qu'elle gardera.
================================================= */

/** Masse (en grammes) de n objets A et m objets B. */
function masseDe(n, m) {
  return n * peseeActuelle.aGrammes + m * peseeActuelle.bGrammes;
}

/** Pesées connues, numérotées : 1, 2, puis les pesées ajoutées. */
function peseesConnues() {
  const p = peseeActuelle;
  return [
    { num: 1, n: p.n1a, m: p.n1b },
    { num: 2, n: p.n2a, m: p.n2b },
    ...cartesSupplementaires.map((c, i) => ({ num: 3 + i, ...c })),
  ];
}

/** Masses (en grammes) de toutes les pesées du tableau. */
function massesConnues() {
  return peseesConnues().map(q => masseDe(q.n, q.m));
}

/** Écriture algébrique d'une pesée ("3a + 2b", "a", ...). */
function ecritureAlgebrique(n, m) {
  const termes = [];
  if (n > 0) termes.push(n === 1 ? 'a' : `${n}a`);
  if (m > 0) termes.push(m === 1 ? 'b' : `${m}b`);
  return termes.join(' + ');
}

/** Ligne d'une sorte de fruit (vide si absente, pour garder les lignes
 *  alignées d'une carte à l'autre) ; comptage au survol. */
function ligneFruit(fruit, n) {
  const ligne = document.createElement('div');
  ligne.className = 'pesee-fruits pesee-ligne-fruit';
  ligne.textContent = illustrationPesee(fruit, n, fruit, 0);
  if (n > 0) ligne.dataset.compte = `${n} ${fruit.emoji}`;
  return ligne;
}

/** Carte : titre + une ligne par sorte de fruit. */
function carteFruits(num, n, m) {
  const { fruitA, fruitB } = peseeActuelle;
  const carte = document.createElement('div');
  carte.className = 'pesee-carte';
  carte.innerHTML = `<div class="pesee-titre">${theme().nomExercice(num)}</div>`;
  carte.append(ligneFruit(fruitA, n), ligneFruit(fruitB, m));
  return carte;
}

/** Carte d'une pesée connue. Rendu final sur une seule ligne : la masse,
 *  précédée du calcul de l'élève s'il y en a un ("2×573g = 1146g"). En
 *  saisie Équation : l'écriture algébrique ("3a + 2b = 560g"). */
function carteConnue(q) {
  const carte = carteFruits(q.num, q.n, q.m);
  const valeurTxt = formaterValeur(masseDe(q.n, q.m));
  const ligne = document.createElement('div');
  ligne.className = 'pesee-masse';
  if (!cheminImpose && modeSaisie === 'equation') {
    ligne.classList.add('pesee-equation');
    ligne.innerHTML = colorerLettres(`${ecritureAlgebrique(q.n, q.m)} = ${valeurTxt}`);
  } else {
    ligne.textContent = q.expr ? `${cosmetique(q.expr)} = ${valeurTxt}` : valeurTxt;
  }
  carte.appendChild(ligne);
  return carte;
}

/** Dessine le tableau ; `cible` (optionnelle) : la pesée en cours de
 *  saisie, ajoutée dans la case suivante. */
function rendreTableau(cible = null) {
  const grille = document.getElementById('peseesGrille');
  if (!grille) return;
  grille.innerHTML = '';
  peseesConnues().forEach(q => grille.appendChild(carteConnue(q)));
  if (cible) grille.appendChild(cible);
}

/** Intro courte (modes Libre et Équation). */
function rendreIntro() {
  const intro = document.getElementById('peseeIntro');
  if (intro) intro.innerHTML = theme().introTexte(peseeActuelle.fruitA, peseeActuelle.fruitB);
}

/* ==============================================
   CHAÎNE D'ÉGALITÉS — saisie, comme dans l'appli evaluation
   ----------------------------------------------
   Chaque ligne commence par son signe ("=", "≠" ou "?") dans une colonne
   fixe, pour que les signes restent alignés. La première ligne n'a pas de
   "=" (rien à sa gauche) mais garde la colonne vide ; son retour passe par
   la bordure du champ.
================================================= */

function creerChaine() {
  const chaine = document.createElement('div');
  chaine.className = 'etape-chaine';
  return chaine;
}

/** Ajoute une ligne "= contenu" (texte ou élément) ; renvoie son signe. */
function ajouterLigne(chaine, contenu) {
  const signe = document.createElement('span');
  signe.className = 'etape-signe';
  if (chaine.children.length === 0) signe.dataset.premier = '1';
  signe.textContent = signe.dataset.premier ? '' : '=';
  const zone = document.createElement('span');
  zone.className = 'etape-membre';
  if (typeof contenu === 'string') zone.textContent = contenu;
  else zone.appendChild(contenu);
  chaine.append(signe, zone);
  return signe;
}

/** Retour sur une ligne en cours de saisie : 'neutre', 'faux' ou 'invalide'. */
function marquerLigne(signe, etat, input) {
  const cible = signe.dataset.premier ? input : signe;
  if (!signe.dataset.premier) signe.textContent = etat === 'faux' ? '≠' : etat === 'invalide' ? '?' : '=';
  cible.classList.toggle('faux', etat === 'faux');
  cible.classList.toggle('invalide', etat === 'invalide');
}

/** Ligne de saisie "= [champ]" ; valider(input, marquer) sur Entrée. */
function ligneSaisie(chaine, placeholder, valider) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'etape-input';
  input.placeholder = placeholder;
  const signe = ajouterLigne(chaine, input);
  const marquer = (etat) => marquerLigne(signe, etat, input);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(input, marquer); });
  input.addEventListener('input', () => marquer('neutre'));
  input.focus();
  return input;
}

/**
 * Saisie de la masse d'une pesée : toujours un calcul fait avec les masses
 * du tableau. "Avec calcul" : l'appli fait le calcul. "Sans calcul" :
 * l'appli valide le calcul, puis une seconde ligne "=" demande le résultat.
 *  - masseAttendue() : masse en grammes, ou null si la pesée n'est pas
 *    acceptable telle quelle (ex: plateau vide) ;
 *  - onCalculValide() : appelé quand le calcul est accepté (Sans calcul,
 *    avant le résultat) ;
 *  - onReussi(expr) : la pesée est trouvée.
 */
function saisieMasse(chaine, { masseAttendue, onCalculValide = () => {}, onReussi }) {
  ligneSaisie(chaine, theme().libelleTotalMin, (input, marquer) => {
    const texte = normaliserOperateurs(input.value);
    if (!texte) return;
    const attendue = masseAttendue();
    if (attendue === null || !estExpressionDesMasses(texte, massesConnues())) { marquer('invalide'); return; }
    if (validerMasseTexte(texte, attendue) !== 'ok') { marquer('faux'); return; }
    if (calculActif) { onReussi(texte); return; }

    onCalculValide();
    input.replaceWith(document.createTextNode(cosmetique(texte)));
    ligneSaisie(chaine, 'résultat', (champ, marquerRes) => {
      const res = normaliserOperateurs(champ.value);
      if (!res) return;
      // Un nombre seul : le résultat, pas un nouveau calcul.
      let tokens = [];
      try { tokens = tokeniserMembre(res); } catch (e) { /* invalide */ }
      if (tokens.length !== 1) { marquerRes('invalide'); return; }
      if (validerMasseTexte(res, attendue) !== 'ok') { marquerRes('faux'); return; }
      onReussi(texte);
    });
  });
}

/** Marque a / b comme trouvés si la pesée (n, m) isole un seul objet. */
function noterTrouve(n, m) {
  if (n === 1 && m === 0) aTrouve = true;
  else if (n === 0 && m === 1) bTrouve = true;
}

/** Fin de l'exercice : tableau complet, saisie retirée, victoire. */
function terminerExercice(container) {
  rendreTableau();
  container.innerHTML = '';
  afficherVictoire(container);
}

/* ==============================================
   CHEMIN IMPOSÉ
================================================= */

/**
 * La résolution est découpée en étapes (voir calculerChemin) : à chaque
 * étape, la pesée suivante (composition donnée) attend sa masse. L'opération
 * à faire n'est pas affichée : c'est à l'élève de la trouver en comparant
 * les pesées du tableau. Chaque étape réussie rejoint cartesSupplementaires
 * (même numérotation que les étapes).
 */
class EtapesImposees {
  constructor(container) {
    this.container = container;
    this.etapes = calculerChemin(peseeActuelle);
    this.index = 0;
    etapesEnCours = this;
    this._afficher();
  }

  /** Redessine l'étape en cours (ex: bouton Avec/Sans calcul). */
  rafraichir() {
    if (this.index < this.etapes.length) this._afficher();
    else rendreTableau();
  }

  _afficher() {
    const etape = this.etapes[this.index];
    document.getElementById('peseeIntro').textContent = `Étape ${this.index + 1} / ${this.etapes.length}`;
    this.container.innerHTML = '';

    const cible = carteFruits(etape.num, etape.n, etape.m);
    cible.classList.add('pesee-carte-cible');
    const chaine = creerChaine();
    cible.appendChild(chaine);
    rendreTableau(cible);

    saisieMasse(chaine, {
      masseAttendue: () => masseDe(etape.n, etape.m),
      onReussi: (expr) => this._etapeReussie(expr),
    });
  }

  _etapeReussie(expr) {
    const etape = this.etapes[this.index];
    cartesSupplementaires.push({ n: etape.n, m: etape.m, expr });
    noterTrouve(etape.n, etape.m);
    this.index++;
    // Chemin terminé : les deux valeurs sont connues (même si l'une était
    // donnée directement par une pesée de départ).
    if (this.index >= this.etapes.length) { aTrouve = true; bTrouve = true; }
    majStatutVariables();

    if (this.index < this.etapes.length) this._afficher();
    else terminerExercice(this.container);
  }
}

/* ==============================================
   CHEMIN LIBRE — saisie Construction
================================================= */

/**
 * L'élève compose lui-même la pesée suivante, directement dans sa case du
 * tableau (− / + sur chaque ligne de fruits), puis donne sa masse par un
 * calcul fait avec les masses du tableau (même saisie que le chemin imposé).
 */
class ConstructionLibre {
  constructor(container) {
    this.container = container;
    this.nA = 0;
    this.nB = 0;
    constructionEnCours = this;
    this._afficher();
  }

  /** Redessine (ex: bouton Avec/Sans calcul) en gardant la composition. */
  rafraichir() {
    if (aTrouve && bTrouve) rendreTableau();
    else this._afficher();
  }

  _afficher() {
    rendreIntro();
    this.container.innerHTML = '';
    const { fruitA, fruitB } = peseeActuelle;

    const cible = document.createElement('div');
    cible.className = 'pesee-carte pesee-carte-cible';
    cible.innerHTML = `<div class="pesee-titre">${theme().nomExercice(3 + cartesSupplementaires.length)}</div>`;
    this.lignes = {};
    [['a', fruitA], ['b', fruitB]].forEach(([lettre, fruit]) => {
      const rangee = document.createElement('div');
      rangee.className = 'compteur-rangee';
      const moins = this._bouton('−', () => this._changer(lettre, -1));
      const plus = this._bouton('+', () => this._changer(lettre, +1));
      const ligne = ligneFruit(fruit, lettre === 'a' ? this.nA : this.nB);
      rangee.append(moins, ligne, plus);
      cible.appendChild(rangee);
      this.lignes[lettre] = { rangee, ligne, fruit };
    });

    const chaine = creerChaine();
    cible.appendChild(chaine);
    rendreTableau(cible);
    this.cible = cible;

    saisieMasse(chaine, {
      masseAttendue: () => {
        if (this.nA === 0 && this.nB === 0) return null;
        // Pesée déjà au tableau : rien de nouveau à trouver.
        if (peseesConnues().some(q => q.n === this.nA && q.m === this.nB)) return null;
        return masseDe(this.nA, this.nB);
      },
      // Sans calcul : la composition est figée une fois le calcul accepté.
      onCalculValide: () => cible.classList.add('compteurs-figes'),
      onReussi: (expr) => this._reussi(expr),
    });
  }

  _bouton(texte, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cpt-btn';
    b.textContent = texte;
    b.onclick = action;
    return b;
  }

  _changer(lettre, delta) {
    if (this.cible.classList.contains('compteurs-figes')) return;
    if (lettre === 'a') this.nA = Math.min(COMPTEUR_MAX, Math.max(0, this.nA + delta));
    else this.nB = Math.min(COMPTEUR_MAX, Math.max(0, this.nB + delta));
    const { rangee, ligne, fruit } = this.lignes[lettre];
    rangee.replaceChild(ligneFruit(fruit, lettre === 'a' ? this.nA : this.nB), ligne);
    this.lignes[lettre].ligne = rangee.children[1];
    this.cible.querySelector('.etape-input')?.focus();
  }

  _reussi(expr) {
    cartesSupplementaires.push({ n: this.nA, m: this.nB, expr });
    noterTrouve(this.nA, this.nB);
    majStatutVariables();
    this.nA = 0;
    this.nB = 0;
    if (aTrouve && bTrouve) terminerExercice(this.container);
    else this._afficher();
  }
}

/* ==============================================
   CHEMIN LIBRE — saisie Équation
================================================= */

/** Détecte si un membre de texte a la forme d'une pesée à un ou deux fruits :
 *  "na+mb"/"mb+na" (deux fruits) ou "na"/"mb" seul (un seul fruit, y compris
 *  "a"/"b" nus — coefficient 1) — coefficients entiers positifs, espaces
 *  ignorés. Renvoie {n, m} (n = coefficient de a, m = coefficient de b), ou
 *  null si le texte ne correspond à aucune de ces formes. */
function detecterFormePesee(texte) {
  const s = String(texte).replace(/\s+/g, '');

  const mAB = /^(\d*)a\+(\d*)b$/i.exec(s);
  if (mAB) {
    const n = mAB[1] === '' ? 1 : parseInt(mAB[1], 10);
    const m = mAB[2] === '' ? 1 : parseInt(mAB[2], 10);
    if (n > 0 && m > 0) return { n, m };
  }

  const mBA = /^(\d*)b\+(\d*)a$/i.exec(s);
  if (mBA) {
    const m = mBA[1] === '' ? 1 : parseInt(mBA[1], 10);
    const n = mBA[2] === '' ? 1 : parseInt(mBA[2], 10);
    if (n > 0 && m > 0) return { n, m };
  }

  const mA = /^(\d*)a$/i.exec(s);
  if (mA) {
    const n = mA[1] === '' ? 1 : parseInt(mA[1], 10);
    if (n > 0) return { n, m: 0 };
  }

  const mB = /^(\d*)b$/i.exec(s);
  if (mB) {
    const m = mB[1] === '' ? 1 : parseInt(mB[1], 10);
    if (m > 0) return { n: 0, m };
  }

  return null;
}

/** true si le membre contient a ou b. */
function contientInconnue(texte) {
  try { return tokeniserMembre(texte).some(t => t.type === 'ident'); } catch (e) { return false; }
}

/**
 * L'élève tape directement des égalités ("3a+2b=560g", "a=546g-423g"...),
 * une par ligne. Une égalité vraie qui a la forme d'une pesée, avec un
 * membre sans inconnue, devient une carte du tableau ; une autre égalité
 * vraie reste en ligne. Retour par la bordure du champ, comme ailleurs :
 * rouge si l'égalité est fausse, orange si elle est invalide. Diagnostic
 * délégué à EgaliteMasses (moteur partagé).
 */
class SaisieEquation {
  constructor(container) {
    this.container = container;
    this.liste = document.createElement('div');
    this.liste.className = 'equation-liste';
    container.appendChild(this.liste);
    this._nouvelleLigne();
  }

  _nouvelleLigne() {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'etape-input equation-input';
    input.placeholder = 'égalité';
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') this._valider(input); });
    input.addEventListener('input', () => input.classList.remove('faux', 'invalide'));
    this.liste.appendChild(input);
    input.focus();
  }

  _valider(input) {
    const marquer = (etat) => {
      input.classList.toggle('faux', etat === 'faux');
      input.classList.toggle('invalide', etat === 'invalide');
    };
    const parts = normaliserOperateurs(input.value).split('=');
    if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) { marquer('invalide'); return; }
    const [lhs, rhs] = parts.map(x => x.trim());

    // Les inconnues sont injectées dans l'unité choisie (g ou kg).
    const unite = theme().unite ? uniteMasse : null;
    const f = unite === 'kg' ? 1000 : 1;
    const diag = new EgaliteMasses(lhs, rhs)
      .diagnostiquer(peseeActuelle.aGrammes / f, peseeActuelle.bGrammes / f, unite);
    if (diag.statut === 'faux') { marquer('faux'); return; }
    if (diag.statut !== 'ok') { marquer('invalide'); return; }

    // Forme de pesée d'un côté, aucune inconnue de l'autre : nouvelle carte.
    let forme = null, autre = null;
    if (detecterFormePesee(lhs) && !contientInconnue(rhs)) { forme = detecterFormePesee(lhs); autre = rhs; }
    else if (detecterFormePesee(rhs) && !contientInconnue(lhs)) { forme = detecterFormePesee(rhs); autre = lhs; }

    if (forme) {
      ajouterCarteSiNouvelle(forme.n, forme.m, autre);
      noterTrouve(forme.n, forme.m);
      input.remove();
    } else {
      const ligne = document.createElement('div');
      ligne.className = 'equation-ligne';
      ligne.innerHTML = colorerLettres(`${cosmetique(lhs)} = ${cosmetique(rhs)}`);
      input.replaceWith(ligne);
    }
    majStatutVariables();

    if (aTrouve && bTrouve) terminerExercice(this.container);
    else this._nouvelleLigne();
  }
}

/** Redessine le tableau (et l'intro) selon le mode en cours. */
function rendrePesees() {
  if (!peseeActuelle) return;
  if (cheminImpose && etapesEnCours) { etapesEnCours.rafraichir(); return; }
  if (!cheminImpose && modeSaisie === 'construction' && constructionEnCours) { constructionEnCours.rafraichir(); return; }
  rendreIntro();
  rendreTableau();
}

/**
 * Ajoute une pesée trouvée par l'élève au tableau (saisie Équation). Rien
 * de nouveau si elle y est déjà (on remplace juste son calcul).
 */
function ajouterCarteSiNouvelle(n, m, expr) {
  const existante = peseesConnues().find(q => q.n === n && q.m === m);
  if (existante) {
    if (existante.num > 2) cartesSupplementaires[existante.num - 3].expr = expr;
  } else {
    cartesSupplementaires.push({ n, m, expr });
  }
  rendrePesees();
}

function majStatutVariables() {
  const zone = document.getElementById('statutVariables');
  if (!zone || !peseeActuelle) return;
  zone.innerHTML = '';

  // Une masse donnée directement par la pesée (niveau "Très facile")
  // n'a jamais été "trouvée" par l'élève : on l'affiche comme "donnée".
  const libelle = (lettre, trouve) => {
    if (peseeActuelle?.donnee === lettre) return '✓ donnée';
    return trouve ? '✓ trouvée' : '?';
  };

  const { fruitA, fruitB } = peseeActuelle;

  const ligneA = document.createElement('div');
  ligneA.className = 'statut-item' + (aTrouve ? ' trouve' : '');
  ligneA.innerHTML = `<span>${fruitA.emoji} ${fruitA.nom}</span><span>${libelle('a', aTrouve)}</span>`;

  const ligneB = document.createElement('div');
  ligneB.className = 'statut-item' + (bTrouve ? ' trouve' : '');
  ligneB.innerHTML = `<span>${fruitB.emoji} ${fruitB.nom}</span><span>${libelle('b', bTrouve)}</span>`;

  zone.append(ligneA, ligneB);
}

function afficherVictoire(container) {
  const { fruitA, fruitB } = peseeActuelle;
  const t = theme();
  const bloc = document.createElement('div');
  bloc.className = 'victoire-bloc';
  bloc.textContent = `🎉 Bien joué ! ${t.article === 'une' ? 'Une' : 'Un'} ${fruitA.emoji} ${fruitA.nom} ${t.verbeValoir} ${formaterValeur(peseeActuelle.aGrammes)} ` +
    `et ${t.article === 'une' ? 'une' : 'un'} ${fruitB.emoji} ${fruitB.nom} ${t.verbeValoir} ${formaterValeur(peseeActuelle.bGrammes)}.`;
  container.appendChild(bloc);

  const div = document.createElement('div');
  div.className = 'center-button';
  const b = document.createElement('button');
  b.textContent = etatJeu === 'quiz' ? 'Suivant (Entrée)' : t.labelNouvelExercice;
  b.onclick = () => {
    if (etatJeu === 'quiz') {
      score++;
      updateScoreDisplay();
    }
    demarrerQuestion();
  };
  div.appendChild(b);
  container.appendChild(div);

  // Une fois la pesée résolue, plus la peine de proposer "Renoncer".
  const skipBtn = document.getElementById('skipButton');
  if (skipBtn) skipBtn.style.display = 'none';
}

/**
 * Point d'aiguillage central :
 *   - etatJeu === 'quiz' && !quizDemarre → rien à afficher avant "Commencer le Quiz".
 *   - etatJeu === 'quiz' && questionCount >= 10 → écran de fin.
 *   - sinon → nouvelle pesée (atelier : illimité, sans comptage).
 */
function demarrerQuestion() {
  if (etatJeu === 'quiz' && !quizDemarre) return;
  if (etatJeu === 'quiz' && questionCount >= 10) { showScore(); return; }

  demarrerExercice(genererPesee(niveauActuel, theme().banque, cheminImpose ? N_MAX_SIMPLE : N_MAX));

  if (etatJeu === 'quiz') {
    questionCount++;
    updateScoreDisplay();
  }
  setupSkipButton();
}

function updateScoreDisplay() {
  const progressElem = document.getElementById('question-progress');
  if (progressElem) progressElem.textContent = `Question ${questionCount}/10`;
  const sElem = document.getElementById('score');
  if (sElem) sElem.textContent = `Score : ${score}`;
}

function setupSkipButton() {
  const skipBtn = document.getElementById('skipButton');
  if (skipBtn) {
    skipBtn.style.display = 'block';
    skipBtn.onclick = (e) => { e.preventDefault(); demarrerQuestion(); };
  }
}

/** Écran de fin de quiz : score final et bouton pour recommencer. */
function showScore() {
  const skipBtn = document.getElementById('skipButton');
  if (skipBtn) skipBtn.style.display = 'none';

  const cont = document.getElementById('inputContainer');
  const grille = document.getElementById('peseesGrille');
  const intro = document.getElementById('peseeIntro');
  const variables = document.getElementById('statutVariables');
  if (grille) grille.innerHTML = '';
  if (intro) intro.textContent = '';
  if (variables) variables.innerHTML = '';
  if (!cont) return;

  cont.innerHTML = '';
  const bloc = document.createElement('div');
  bloc.className = 'fin-quiz';

  const titre = document.createElement('h2');
  titre.className = 'fin-quiz-titre';
  titre.textContent = 'Quiz terminé';

  const scoreFinal = document.createElement('div');
  scoreFinal.className = 'fin-quiz-score';
  scoreFinal.textContent = `${score} / ${questionCount}`;

  const btn = document.createElement('button');
  btn.className = 'restart-btn';
  btn.textContent = 'Recommencer';
  btn.onclick = () => location.reload();

  bloc.append(titre, scoreFinal, btn);
  cont.appendChild(bloc);
}

function construireBoutonsNiveau(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  const niveaux = [
    { id: 'tresfacile', label: 'T.facile' },
    { id: 'facile', label: 'Facile' },
    { id: 'moyen', label: 'Moyen' },
    { id: 'difficile', label: 'Difficile' },
  ];
  niveaux.forEach(n => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + (n.id === niveauActuel ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = n.label;
    btn.onclick = () => {
      niveauActuel = n.id;
      [...conteneur.children].forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      demarrerQuestion();
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

function construireBoutonsCalcul(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  const options = [
    { id: 'avec', label: 'Avec calcul' },
    { id: 'sans', label: 'Sans calcul' },
  ];
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + ((opt.id === 'avec') === calculActif ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = opt.label;
    btn.onclick = () => {
      calculActif = (opt.id === 'avec');
      [...conteneur.children].forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      rendrePesees();
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

/** Bascule exclusive entre les deux modes de saisie : "Construction"
 *  (compteurs +/- sur un plateau, puis masse totale devinée) ou "Équation"
 *  (taper directement une égalité algébrique, ex: "3a+2b=560g"). Redémarre
 *  l'affichage de la pesée en cours dans le nouveau mode, sans en tirer une
 *  nouvelle. */
function construireBoutonsSaisie(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  const options = [
    { id: 'construction', label: 'Construction' },
    { id: 'equation', label: 'Équation' },
  ];
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + (opt.id === modeSaisie ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = opt.label;
    btn.onclick = () => {
      if (modeSaisie === opt.id) return;
      modeSaisie = opt.id;
      renderPanneauLateral();
      if (peseeActuelle) demarrerExercice(peseeActuelle);
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

/** Unité des masses (thème "Masse" seulement) : g ou kg. Change seulement
 *  l'affichage et l'unité implicite des nombres tapés, pas l'exercice. */
function construireBoutonsUnite(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  ['g', 'kg'].forEach(u => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + (u === uniteMasse ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = u;
    btn.onclick = () => {
      if (uniteMasse === u) return;
      uniteMasse = u;
      [...conteneur.children].forEach(c => c.classList.toggle('active', c === btn));
      if (peseeActuelle) rendrePesees();
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

/** Bascule exclusive entre les deux thèmes (Masse / Point) — change la
 *  banque d'illustrations, l'unité et tout le vocabulaire (voir THEMES dans
 *  Pesee.js). Ferme aussi "Expression obligatoire", qui repose sur l'unité
 *  "g" collée aux nombres et n'a pas de sens en mode sans unité. */
function construireBoutonsTheme(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  Object.values(THEMES).forEach(t => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + (t.id === themeActuel ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = t.label;
    btn.onclick = () => {
      if (themeActuel === t.id) return;
      themeActuel = t.id;
      renderPanneauLateral();
      demarrerQuestion();
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

/** Bascule "Libre" (l'élève choisit ses pesées) / "Imposé" (l'appli impose
 *  chaque étape de la résolution, l'élève calcule seulement la masse). Le
 *  chemin imposé passe par les compteurs : il force la saisie Construction. */
function construireBoutonsChemin(disabled = false) {
  const conteneur = document.createElement('div');
  conteneur.className = 'param-buttons';
  const options = [
    { id: 'impose', label: 'Imposé' },
    { id: 'libre', label: 'Libre' },
  ];
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'param-btn' + ((opt.id === 'impose') === cheminImpose ? ' active' : '');
    btn.disabled = disabled;
    btn.textContent = opt.label;
    btn.onclick = () => {
      const impose = opt.id === 'impose';
      if (impose === cheminImpose) return;
      cheminImpose = impose;
      if (impose) modeSaisie = 'construction';
      renderPanneauLateral();
      demarrerQuestion();
    };
    conteneur.appendChild(btn);
  });
  return conteneur;
}

function setupBoutonNouvelOnglet() {
  const conteneur = document.getElementById("topButtonsBar");
  if (!conteneur) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn-header';
  btn.textContent = 'Nouvel onglet';

  const repli = document.createElement('span');
  repli.style.display = 'none';
  repli.style.fontSize = '0.8em';
  repli.style.marginLeft = '8px';
  repli.innerHTML = `Bloqué ici — <a href="${window.location.href}" target="_blank" rel="noopener">clique ici</a>`;

  btn.onclick = () => {
    const nouvelOnglet = window.open(window.location.href, "_blank", "noopener");
    if (!nouvelOnglet) repli.style.display = 'inline';
  };

  conteneur.appendChild(btn);
  conteneur.appendChild(repli);
}

/**
 * Affiche un formulaire permettant de choisir soi-même les deux masses
 * (a, b) et la composition des deux pesées (nombre de chaque fruit), plutôt
 * que de les tirer au hasard. Une fois validé, l'exercice démarre
 * normalement avec ces valeurs.
 */
function demarrerFormulairePersonnalise() {
  const intro = document.getElementById('peseeIntro');
  const grille = document.getElementById('peseesGrille');
  const cont = document.getElementById('inputContainer');
  intro.textContent = '';
  grille.innerHTML = '';
  cont.innerHTML = '';

  const t = theme();
  const [fruitA, fruitB] = tirerFruits(t.banque);

  const bloc = document.createElement('div');
  bloc.className = 'perso-saisie';

  const champ = (id, label, def) => `
    <label class="perso-champ">
      <span>${label}</span>
      <input type="number" id="${id}" value="${def}" min="0" step="1">
    </label>`;

  const NomEx = t.nomExerciceMin[0].toUpperCase() + t.nomExerciceMin.slice(1);

  bloc.innerHTML = `
    <div class="perso-label">
      ${t.persoIntro(fruitA, fruitB)}
    </div>
    <div class="perso-grille">
      ${champ('persoA', t.champValeurLabel(fruitA), 50)}
      ${champ('persoB', t.champValeurLabel(fruitB), 80)}
    </div>
    <div class="perso-grille">
      ${champ('persoN1a', `${NomEx} 1 — nombre de ${fruitA.emoji}`, 3)}
      ${champ('persoN1b', `${NomEx} 1 — nombre de ${fruitB.emoji}`, 2)}
    </div>
    <div class="perso-grille">
      ${champ('persoN2a', `${NomEx} 2 — nombre de ${fruitA.emoji}`, 1)}
      ${champ('persoN2b', `${NomEx} 2 — nombre de ${fruitB.emoji}`, 4)}
    </div>
    <div class="perso-label perso-erreur" id="persoErreur" style="display:none;"></div>
    <button type="button" class="panel-btn accent" id="persoLancer" style="width:auto;">${t.btnCreer}</button>
  `;

  cont.appendChild(bloc);

  const lireEntier = (id) => parseInt(document.getElementById(id).value, 10);

  document.getElementById('persoLancer').onclick = () => {
    const aGrammes = lireEntier('persoA');
    const bGrammes = lireEntier('persoB');
    const n1a = lireEntier('persoN1a');
    const n1b = lireEntier('persoN1b');
    const n2a = lireEntier('persoN2a');
    const n2b = lireEntier('persoN2b');

    const erreurZone = document.getElementById('persoErreur');
    const invalides = [aGrammes, bGrammes, n1a, n1b, n2a, n2b].some(v => !Number.isInteger(v) || v < 0);
    let message = '';
    if (invalides) message = 'Toutes les valeurs doivent être des entiers positifs.';
    else if (aGrammes === 0 || bGrammes === 0) message = t.msgValeursPositives;
    else if (n1a === 0 && n1b === 0) message = `La ${t.nomExerciceMin} 1 doit contenir au moins ${t.articleUn} ${t.nomItemUnique}.`;
    else if (n2a === 0 && n2b === 0) message = `La ${t.nomExerciceMin} 2 doit contenir au moins ${t.articleUn} ${t.nomItemUnique}.`;
    else if (!determinantValide(n1a, n1b, n2a, n2b)) message = `Ces deux ${t.nomExerciceMin}s ne permettent pas de déterminer a et b de façon unique (essaie une composition différente).`;

    if (message) {
      erreurZone.textContent = message;
      erreurZone.style.display = 'block';
      return;
    }

    demarrerExercice(construirePesee({ fruitA, fruitB, n1a, n1b, n2a, n2b, aGrammes, bGrammes }));
  };
}

/** Démarre (ou redémarre) l'exercice à partir d'un objet pesée déjà construit. */
function demarrerExercice(pesee) {
  peseeActuelle = pesee;
  etapesEnCours = null;
  constructionEnCours = null;
  reinitialiserTrouve();
  cartesSupplementaires = [];

  const cont = document.getElementById('inputContainer');
  cont.innerHTML = '';
  rendrePesees();
  majStatutVariables();

  if (cheminImpose) new EtapesImposees(cont);
  else if (modeSaisie === 'equation') new SaisieEquation(cont);
  else new ConstructionLibre(cont);
}

/** Construit le contenu du panneau latéral selon l'état courant (atelier / quiz avant ou après lancement). */
function renderPanneauLateral() {
  const panneau = document.getElementById('panneauLateral');
  if (!panneau) return;
  panneau.innerHTML = '';

  const ajouterFilet = () => {
    const f = document.createElement('div');
    f.className = 'panel-filet';
    panneau.appendChild(f);
  };

  const ajouterGroupe = (label, contenu) => {
    const groupe = document.createElement('div');
    groupe.className = 'panel-groupe';
    const lbl = document.createElement('div');
    lbl.className = 'panel-groupe-label';
    lbl.textContent = label;
    groupe.appendChild(lbl);
    groupe.appendChild(contenu);
    panneau.appendChild(groupe);
  };

  const verrouille = etatJeu === 'quiz' && quizDemarre;

  ajouterGroupe('Thème', construireBoutonsTheme(verrouille));
  ajouterFilet();
  // Unité : seulement pour le thème "Masse" (le thème "Point" n'en a pas).
  if (theme().unite) {
    ajouterGroupe('Unité', construireBoutonsUnite(verrouille));
    ajouterFilet();
  }
  ajouterGroupe('Chemin', construireBoutonsChemin(verrouille));
  ajouterFilet();
  ajouterGroupe('Saisie', construireBoutonsSaisie(verrouille || cheminImpose));
  ajouterFilet();
  ajouterGroupe('Niveau', construireBoutonsNiveau(verrouille));
  ajouterFilet();
  ajouterGroupe('Calcul', construireBoutonsCalcul(verrouille));
  ajouterFilet();

  // Pesée personnalisée : uniquement en atelier — en quiz, les questions
  // doivent suivre le déroulé normal du score. Pour une nouvelle pesée
  // aléatoire, on passe désormais par le bouton "Renoncer".
  if (etatJeu === 'atelier') {
    const btnPerso = document.createElement('button');
    btnPerso.type = 'button';
    btnPerso.className = 'panel-btn';
    btnPerso.textContent = `${theme().nomExerciceMin[0].toUpperCase()}${theme().nomExerciceMin.slice(1)} personnalisée`;
    btnPerso.onclick = () => demarrerFormulairePersonnalise();
    panneau.appendChild(btnPerso);
    ajouterFilet();
  }

  const zoneVariables = document.createElement('div');
  zoneVariables.className = 'statut-variables';
  zoneVariables.id = 'statutVariables';
  ajouterGroupe(theme().labelATrouver, zoneVariables);
  ajouterFilet();

  if (etatJeu === 'atelier') {
    const labelAtelier = document.createElement('div');
    labelAtelier.className = 'panel-groupe-label';
    labelAtelier.textContent = 'Question en cours :';
    panneau.appendChild(labelAtelier);

    const skipBtn = document.createElement('button');
    skipBtn.id = 'skipButton';
    skipBtn.className = 'panel-btn';
    skipBtn.textContent = 'Renoncer';
    panneau.appendChild(skipBtn);
    setupSkipButton();

  } else if (etatJeu === 'quiz' && !quizDemarre) {
    const labelQuiz = document.createElement('div');
    labelQuiz.className = 'panel-groupe-label';
    labelQuiz.textContent = 'Quiz';
    panneau.appendChild(labelQuiz);

    const btnCommencer = document.createElement('button');
    btnCommencer.type = 'button';
    btnCommencer.className = 'panel-btn accent';
    btnCommencer.textContent = 'Commencer le Quiz';
    btnCommencer.onclick = () => {
      quizDemarre = true;
      questionCount = 0;
      score = 0;
      renderPanneauLateral();
      demarrerQuestion();
    };
    panneau.appendChild(btnCommencer);

  } else { // quiz && quizDemarre
    const labelQuiz = document.createElement('div');
    labelQuiz.className = 'panel-groupe-label';
    labelQuiz.textContent = 'Quiz';
    panneau.appendChild(labelQuiz);

    const scoreContainer = document.createElement('div');
    scoreContainer.id = 'score-container';

    const progressDiv = document.createElement('div');
    progressDiv.id = 'question-progress';
    progressDiv.textContent = `Question ${questionCount}/10`;

    const scoreDiv = document.createElement('div');
    scoreDiv.id = 'score';
    scoreDiv.textContent = `Score : ${score}`;

    const skipBtn = document.createElement('button');
    skipBtn.id = 'skipButton';
    skipBtn.className = 'panel-btn';
    skipBtn.textContent = 'Renoncer';

    scoreContainer.append(progressDiv, scoreDiv, skipBtn);
    panneau.appendChild(scoreContainer);
    setupSkipButton();
  }

  majStatutVariables();
}

/** Installe le bouton de bascule Atelier/Quiz dans le header. */
function setupEtatToggle() {
  const conteneur = document.getElementById('topButtonsBar');
  if (!conteneur) return;

  const btnAtelier = document.createElement('button');
  btnAtelier.type = 'button';
  btnAtelier.id = 'btnAtelier';
  btnAtelier.textContent = 'Atelier';

  const btnQuiz = document.createElement('button');
  btnQuiz.type = 'button';
  btnQuiz.id = 'btnQuiz';
  btnQuiz.textContent = 'Quiz';

  const majClasses = () => {
    btnAtelier.className = 'btn-header' + (etatJeu === 'atelier' ? ' active' : '');
    btnQuiz.className = 'btn-header' + (etatJeu === 'quiz' ? ' active' : '');
  };
  majClasses();

  const basculer = (nouvelEtat) => {
    if (etatJeu === nouvelEtat) return;
    etatJeu = nouvelEtat;
    quizDemarre = false;
    questionCount = 0;
    score = 0;
    document.getElementById('inputContainer').innerHTML = '';
    document.getElementById('peseesGrille').innerHTML = '';
    document.getElementById('peseeIntro').textContent = '';
    majClasses();
    renderPanneauLateral();
    demarrerQuestion();
  };

  btnAtelier.onclick = () => basculer('atelier');
  btnQuiz.onclick = () => basculer('quiz');

  const filet = document.createElement('div');
  filet.className = 'filet-header';

  conteneur.append(btnAtelier, btnQuiz, filet);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const nextBtn = document.querySelector(".center-button button");
    if (nextBtn && e.target.tagName !== "INPUT") {
      e.preventDefault();
      nextBtn.click();
    }
  }
});

window.onload = () => {
  setupEtatToggle();
  renderPanneauLateral();
  setupBoutonNouvelOnglet();
  if (typeof FichePapier === 'function') {
    const fiche = new FichePapier();
    fiche.installerBouton(document.getElementById("topButtonsBar"));
  }
  if (typeof GuideAppli === 'function') {
    const guide = new GuideAppli();
    guide.installerBouton(document.getElementById("topButtonsBar"));
  }

  demarrerQuestion();
};
