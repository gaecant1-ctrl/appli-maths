let questionCount = 0;
let score = 0;
let piocheEnCours = [];
let etatJeu = 'atelier';   // 'atelier' | 'quiz' — atelier : rien n'est compté, questions illimitées.
let quizDemarre = false;
let exerciceCourant = null;   // true une fois qu'on a cliqué "Commencer le Quiz"
const NB_QUESTIONS_QUIZ = 10;

// ============================================================
// FRACTIONS ET POURCENTAGES — même principe que l'appli "evaluation" :
// l'élève écrit son calcul ÉTAPE PAR ÉTAPE ; chaque ligne est parsée par
// calcul-mv.js et comparée (égalité de valeur, jamais de texte) au résultat
// attendu. La question n'est réussie que quand la dernière ligne est sous
// FORME FINALE :
//   - cible 'frac' : fraction irréductible "a/b" (ou entier si le résultat
//     est entier) → "12/18" juste mais pas finie : « À simplifier ».
//   - cible 'pct'  : un pourcentage "N %" → "75/100" juste mais pas finie :
//     « Écris-le en pourcentage ».
// ============================================================

// ==================== Outils ====================
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
const ppcm = (a, b) => a * b / pgcd(a, b);
const fracTex = (n, d) => `\\frac{${n}}{${d}}`;

/** Fraction irréductible n/d (d entre dmin et dmax), propre (n < d) ou non. */
function irr(dmin, dmax, propre = true) {
    let n, d;
    do { d = R(dmin, dmax); n = R(1, propre ? d - 1 : 2 * d - 1); } while (pgcd(n, d) !== 1 || n === d);
    return [n, d];
}

// ==================== RÉGLAGES (panneau latéral) ====================
const EXERCICES = { simplifier: 'Simplifier', operation: 'Additionner / soustraire',
    fractionNombre: "Fraction d'un nombre", pourcentage: 'Pourcentages', reducAug: 'Réduction / augmentation' };
const exercicesActifs = new Set(['simplifier', 'operation', 'fractionNombre', 'pourcentage', 'reducAug']);

// Additionner / Soustraire : toutes les sortes de dénominateurs sont tirées
// (égaux, multiples, quelconques, avec un entier).
const SORTES_DENOMINATEURS = ['meme', 'multiple', 'quelconque', 'entier'];

const LABEL_CALCUL = 'Calcule (fraction irréductible) :';

// ==================== GÉNÉRATEURS ====================
// Chacun renvoie { label, latex, ref, cible, correction } :
//   label      : consigne affichée au-dessus de l'énoncé
//   latex      : énoncé
//   ref        : calcul (texte lisible par calcul-mv.js) dont la valeur est le résultat
//   cible      : 'frac' | 'pct' | 'nombre' (forme finale attendue)
//   correction : étapes de calcul (LaTeX), affichées si l'élève renonce

const fois = (x, k) => `${x} \\times ${k}`;
const divise = (x, k) => `${x} : ${k}`;
const pctTex = p => `${p}\\,\\%`;

/** Étapes de simplification de n/d : [] si déjà irréductible, sinon (n:g)/(d:g) puis a/b. */
function etapesSimplif(n, d) {
    const g = pgcd(n, d);
    if (g === 1) return [];
    const a = n / g, b = d / g;
    // Par division : (n : g)/(d : g)
    return [fracTex(divise(n, g), divise(d, g)), b === 1 ? String(a) : fracTex(a, b)];
}

function genSimplifier() {                       // 12/18 → 2/3
    const [n, d] = irr(2, 12, Math.random() < 0.8);
    let k; do k = R(2, 9); while (d * k > 100 || n * k > 120);
    return { label: 'Simplifie la fraction :', latex: fracTex(n * k, d * k), ref: `${n * k}/${d * k}`, cible: 'frac',
        correction: etapesSimplif(n * k, d * k) };
}

// Paires de dénominateurs "quelconques" (ni égaux, ni l'un multiple de l'autre)
const PAIRES = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [4, 6], [6, 8], [4, 10], [6, 9], [6, 10], [8, 12], [9, 12], [10, 15], [6, 15]];

/** Correction de a/d1 op b/d2 : même dénominateur, regroupement, calcul, simplification. */
function correctionOperation(a, d1, op, b, d2) {
    const L = ppcm(d1, d2), m1 = L / d1, m2 = L / d2, A = a * m1, B = b * m2;
    const N = op === '+' ? A + B : A - B;
    const etapes = [];
    if (m1 !== 1 || m2 !== 1) {
        const f1 = m1 === 1 ? fracTex(a, d1) : fracTex(fois(a, m1), fois(d1, m1));
        const f2 = m2 === 1 ? fracTex(b, d2) : fracTex(fois(b, m2), fois(d2, m2));
        etapes.push(`${f1} ${op} ${f2}`, `${fracTex(A, L)} ${op} ${fracTex(B, L)}`);
    }
    etapes.push(fracTex(`${A} ${op} ${B}`, L), fracTex(N, L), ...etapesSimplif(N, L));
    return etapes;
}

function genOperation(op, sorte) {
    if (sorte === 'entier') return genEntier(op);
    for (let essai = 0; essai < 500; essai++) {
        let a, b, d1, d2;
        if (sorte === 'meme') { d1 = d2 = R(3, 12); a = R(1, d1 - 1); b = R(1, d1 - 1); }
        else {
            if (sorte === 'multiple') {
                const p = pick([2, 3, 4, 5, 6]), m = pick([2, 3, 4]);
                if (p * m > 24) continue;
                [d1, d2] = melange([p, p * m]);
            } else [d1, d2] = melange(pick(PAIRES).slice());
            a = R(1, d1 - 1); b = R(1, d2 - 1);
            if (pgcd(a, d1) !== 1 || pgcd(b, d2) !== 1) continue;
        }
        // Soustraction : résultat strictement positif
        if (op === '-') { if (a * d2 === b * d1) continue; if (a * d2 < b * d1) [a, b, d1, d2] = [b, a, d2, d1]; }
        const L = ppcm(d1, d2), N = op === '+' ? a * L / d1 + b * L / d2 : a * L / d1 - b * L / d2;
        if (N % L === 0) continue; // résultat entier : peu intéressant
        return { label: LABEL_CALCUL, latex: `${fracTex(a, d1)} ${op} ${fracTex(b, d2)}`, ref: `${a}/${d1}${op}${b}/${d2}`, cible: 'frac',
            correction: correctionOperation(a, d1, op, b, d2) };
    }
}

function genEntier(op) {                        // 2 + 3/4 ; 2 - 3/4
    const e = R(1, 4), [a, b] = irr(2, 9);
    const N = op === '+' ? e * b + a : e * b - a;
    return { label: LABEL_CALCUL, latex: `${e} ${op} ${fracTex(a, b)}`, ref: `${e}${op}${a}/${b}`, cible: 'frac',
        correction: [`${fracTex(fois(e, b), fois(1, b))} ${op} ${fracTex(a, b)}`, `${fracTex(e * b, b)} ${op} ${fracTex(a, b)}`,
            fracTex(`${e * b} ${op} ${a}`, b), fracTex(N, b)] };
}

/** a/b × N = (N : b) × a (sans détailler), parenthésé pour ne pas dépendre des priorités. */
const etapeDivFois = (a, b, N) => a === 1 ? `${N} : ${b}` : `(${N} : ${b}) \\times ${a}`;

/**
 * Calcul de tête : N = b × q, où le quotient q = N : b est un nombre de table
 * (2 à 12), éventuellement suivi de zéros (20, 30, …, 120, 200, …, 1200).
 * Ainsi N : b et q × a (a ≤ 9) se font de tête.
 */
const QUOTIENTS_FACILES = [1, 10, 100].flatMap(z => Array.from({ length: 11 }, (_, i) => (i + 2) * z))
    .filter((q, i, t) => t.indexOf(q) === i);

function genFractionNombre() {                   // 3/4 × 20 → 15
    const [n, d] = irr(2, 10);
    const N = d * pick(QUOTIENTS_FACILES.filter(q => q <= 12 || (q <= 50 && q % 10 === 0)));
    return { label: 'Calcule :', latex: `${fracTex(n, d)} \\times ${N}`, ref: `${n}/${d}*${N}`, cible: 'nombre',
        correction: [etapeDivFois(n, d, N), `${n * N / d}`] };
}

// Pourcentages simples : ceux qui s'écrivent sur 2, 4 ou 10
// (50 %, 25 %, 75 %, 10 %, 20 %, …, 90 %) → dénominateurs irréductibles 2, 4, 5 ou 10.
const DEN100 = [2, 4, 5, 10];
function fracCent() { const d = pick(DEN100); let n; do n = R(1, d - 1); while (pgcd(n, d) !== 1); return { n, d, p: n * 100 / d }; }

/** Correction de N/D → % : simplification, puis dénominateur 100, puis pourcentage. */
function correctionVersPct(N, D) {
    const g = pgcd(N, D), n = N / g, d = D / g, c = 100 / d, p = n * c;
    const etapes = [...etapesSimplif(N, D)];
    if (d !== 100) etapes.push(fracTex(fois(n, c), fois(d, c)), fracTex(p, 100));
    etapes.push(pctTex(p));
    return etapes;
}

function genFracPct() {                          // 3/4 → 75 %  (parfois non simplifiée : 6/8)
    const { n, d } = fracCent();
    let k = pick([1, 1, 2, 3]); if (d * k > 60) k = 1;
    return { label: 'Exprime en pourcentage :', latex: fracTex(n * k, d * k), ref: `${n * k}/${d * k}`, cible: 'pct',
        correction: correctionVersPct(n * k, d * k) };
}

// Petits énoncés de proportion : a = la partie, b = le total.
const CONTEXTES_PROPORTION = [
    { texte: (a, b) => `Dans une classe de ${b} élèves, ${a} sont demi-pensionnaires. Quel pourcentage des élèves est demi-pensionnaire ?` },
    { texte: (a, b) => `Au basket, Léa a tenté ${b} tirs et en a réussi ${a}. Quel pourcentage de ses tirs a-t-elle réussi ?` },
    { texte: (a, b) => `Un sac contient ${b} billes, dont ${a} sont rouges. Quel pourcentage des billes est rouge ?` },
    { texte: (a, b) => `Un club de sport compte ${b} adhérents ; ${a} d'entre eux font de la natation. Quel pourcentage des adhérents fait de la natation ?` },
    { texte: (a, b) => `À un quiz de ${b} questions, Tom a donné ${a} bonnes réponses. Quel pourcentage de bonnes réponses a-t-il obtenu ?` },
    { texte: (a, b) => `Pour élire le délégué, ${b} élèves ont voté et ${a} ont choisi Inès. Quel pourcentage des voix Inès a-t-elle obtenu ?` },
    { texte: (a, b) => `Un verger compte ${b} arbres, dont ${a} pommiers. Quel pourcentage des arbres sont des pommiers ?` },
    { texte: (a, b) => `Sur ${b} élèves interrogés, ${a} viennent au collège à vélo. Quel pourcentage des élèves vient à vélo ?` },
];

function genProportion() {                       // "18 élèves sur 24…" → 75 %
    for (;;) {
        const { n, d } = fracCent();
        const ks = []; for (let k = 2; k <= 15; k++) if (d * k >= 6 && d * k <= 60) ks.push(k);
        if (!ks.length) continue;
        const k = pick(ks), a = n * k, b = d * k;
        const ctx = pick(CONTEXTES_PROPORTION);
        return { label: ctx.texte(a, b), latex: '', ref: `${a}/${b}`, cible: 'pct', quotientDAbord: true,
            correction: [fracTex(a, b), ...correctionVersPct(a, b)] };
    }
}

function genPctFrac() {                          // 35 % → 7/20
    const { p } = fracCent();
    return { label: 'Écris sous forme de fraction irréductible :', latex: pctTex(p), ref: `${p}/100`, cible: 'frac',
        correction: [fracTex(p, 100), ...etapesSimplif(p, 100)] };
}

// Pourcentage d'un nombre / réduction / augmentation : taux t et nombre N
// choisis pour que t % de N soit un entier.
const TAUX = [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90];
/** Dénominateur de t/100 simplifiée sur 2, 4 ou 10 (40 % → 4/10, 25 % → 1/4). */
const denomTaux = t => [2, 4].includes(100 / pgcd(t, 100)) ? 100 / pgcd(t, 100) : 10;
function tauxEtNombre(min, max) {
    for (;;) {
        const t = pick(TAUX), b = denomTaux(t);   // N = b × q : N : b tombe juste, de tête
        const possibles = QUOTIENTS_FACILES.map(q => b * q).filter(N => N >= min && N <= max);
        if (!possibles.length) continue;
        const N = pick(possibles);
        return { t, N, m: t * N / 100 };
    }
}

/**
 * t % × N → t/100 × N = a/b × N = N : b × a = m : passe par la fraction
 * simplifiée a/b de t/100, sur 2, 4 ou 10 (40 % → 4/10, 25 % → 1/4, 50 % → 1/2).
 */
function etapesPctNombre(t, N, u = '') {        // u : unité (ex : €) ajoutée aux montants
    const b = denomTaux(t), a = t * b / 100, Nu = `${N}${u}`;
    return [`${fracTex(t, 100)} \\times ${Nu}`, `${fracTex(divise(t, 100 / b), divise(100, 100 / b))} \\times ${Nu}`, `${fracTex(a, b)} \\times ${Nu}`, etapeDivFois(a, b, Nu), `${a * N / b}${u}`];
}

function genPctNombre() {                        // 30 % × 80 → 24
    const { t, N, m } = tauxEtNombre(20, 300);
    return { label: 'Calcule :', latex: `${pctTex(t)} \\times ${N}`, ref: `${t}/100*${N}`, cible: 'nombre',
        correction: etapesPctNombre(t, N) };
}

// Énoncés : P = valeur de départ (entre min et max), t = taux.
const CONTEXTES_REDUCTION = [
    { min: 20, max: 80, texte: (P, t) => `Un pull coûte ${P} €. Pendant les soldes, son prix baisse de ${t} %. Quel est son nouveau prix (en €) ?` },
    { min: 150, max: 600, texte: (P, t) => `Un vélo à ${P} € bénéficie d'une réduction de ${t} %. Combien coûte-t-il après la réduction (en €) ?` },
    { min: 40, max: 160, texte: (P, t) => `Une paire de baskets vendue ${P} € est soldée à −${t} %. Quel est son prix soldé (en €) ?` },
    { min: 20, max: 80, texte: (P, t) => `Un jeu vidéo coûte ${P} €. Le magasin fait une remise de ${t} %. Combien paie-t-on (en €) ?` },
];
const CONTEXTES_AUGMENTATION = [
    { min: 20, max: 300, texte: (P, t) => `Un abonnement coûte ${P} € par an. Son prix augmente de ${t} %. Quel est son nouveau prix (en €) ?` },
    { min: 20, max: 120, texte: (P, t) => `Le prix d'un billet de concert, ${P} €, augmente de ${t} %. Quel est son nouveau prix (en €) ?` },
    { min: 200, max: 3000, sansUnite: true, texte: (P, t) => `Un village compte ${P} habitants. Sa population augmente de ${t} %. Combien d'habitants compte-t-il maintenant ?` },
    { min: 1200, max: 3000, texte: (P, t) => `Un salarié gagne ${P} € par mois. Son salaire augmente de ${t} %. Quel est son nouveau salaire (en €) ?` },
];

/**
 * Multiplication posée N × coef (coef décimal, ex : 1,7 ou 0,75), en tableau HTML :
 * on multiplie comme des entiers (N × 17), puis on place la virgule
 * (autant de chiffres après la virgule que dans coef).
 */
function multiplicationPosee(N, p) {
    let k = p, dp = 2;
    while (dp > 0 && k % 10 === 0) { k /= 10; dp--; }        // 170 % → 1,7 : 170 → 17 (1 décimale) ; 75 → 75 (2) ; 50 → 5 (1)
    const coefTxt = String(k).padStart(dp + 1, '0');          // "17", "75", "05"
    const chiffres = coefTxt.split('').reverse();             // unités d'abord
    const partiels = chiffres.map((c, i) => ({ v: N * +c, decal: i })).filter(x => x.v !== 0);
    const total = N * k;
    const totalTxt = String(total).padStart(dp + 1, '0');

    // Une ligne = tableau de cellules {t, virgule, gris}, alignées à droite.
    const lignes = [];
    const nombre = (txt, virgPos = -1, zerosGris = 0) => txt.split('').map((t, i) => ({
        t, virgule: i === virgPos, gris: i >= txt.length - zerosGris }));
    lignes.push({ cells: nombre(String(N)) });
    lignes.push({ op: '×', cells: nombre(coefTxt, coefTxt.length - dp - 1) });
    if (partiels.length > 1) {
        partiels.forEach((x, i) => lignes.push({ op: i === partiels.length - 1 ? '+' : '', trait: i === 0,
            cells: nombre(String(x.v) + '0'.repeat(x.decal), -1, x.decal) }));
    }
    lignes.push({ trait: true, cells: nombre(totalTxt, totalTxt.length - dp - 1) });

    const largeur = Math.max(...lignes.map(l => l.cells.length));
    const html = lignes.map(l => {
        const vides = Array(largeur - l.cells.length).fill('<td></td>').join('');
        const cases = l.cells.map(c => `<td${c.gris ? ' class="gris"' : ''}>${c.t}${c.virgule ? '<span class="virg">,</span>' : ''}</td>`).join('');
        return `<tr${l.trait ? ' class="posee-trait"' : ''}><td class="op">${l.op || ''}</td>${vides}${cases}</tr>`;
    }).join('');
    return `<table class="posee">${html}</table>`;
}

function genReducAug() {                         // 40 € −25 % → 30 € ; 60 € +10 % → 66 €
    const hausse = Math.random() < 0.5;
    const ctx = pick(hausse ? CONTEXTES_AUGMENTATION : CONTEXTES_REDUCTION);
    const { t, N, m } = tauxEtNombre(ctx.min, ctx.max);
    const op = hausse ? '+' : '-', res = hausse ? N + m : N - m;
    const u = ctx.sansUnite ? '' : '\\text{ €}', Nu = `${N}${u}`;   // prix : avec l'unité
    // Méthode 1 : on calcule la variation puis on l'ajoute / la retire
    // (variation parenthésée, crochets si elle contient déjà des parenthèses).
    const methode1 = [...etapesPctNombre(t, N, u).slice(0, -1).map(e => `${Nu} ${op} ${e.includes('(') ? `[${e}]` : `(${e})`}`),
        `${Nu} ${op} ${m}${u}`, `${res}${u}`];
    // Méthode 2 : il reste 70 % (ou on arrive à 130 %) du départ.
    const p = hausse ? 100 + t : 100 - t;
    const methode2 = etapesPctNombre(p, N, u);
    // Méthode 3 : coefficient multiplicateur 0,7 (ou 1,3).
    const coef = String(p / 100).replace('.', '{,}');
    const methode3 = [`${coef} \\times ${Nu}`, `${res}${u}`];
    const titres = hausse
        ? [`On calcule l'augmentation de ${t} %, puis on l'ajoute.`,
           `Après l'augmentation, on a 100 % + ${t} % = ${p} %.`,
           `On écrit ${p} % en nombre décimal : \\(${p}\\,\\% = \\frac{${p}}{100} = ${coef}\\)`]
        : [`On calcule la réduction de ${t} %, puis on la retire.`,
           `Après la réduction, il reste 100 % − ${t} % = ${p} %.`,
           `On écrit ${p} % en nombre décimal : \\(${p}\\,\\% = \\frac{${p}}{100} = ${coef}\\)`];
    titres.forEach((x, i) => { titres[i] = x.replace(/ %/g, '\u00a0%'); });   // pas de coupure avant %
    return { label: ctx.texte(N, t), latex: '', ref: `${N}${op}${t}/100*${N}`, cible: 'nombre', unite: ctx.sansUnite ? '' : '€',
        correction: methode1,
        methodes: [methode1, methode2, methode3].map((etapes, i) => ({ titre: titres[i], etapes,
            posee: i === 2 ? multiplicationPosee(N, p) : '' })) };
}

// Pourcentages : tous ces types sont tirés (Réduction / augmentation est un exercice à part).
const GEN_POURCENTAGES = [genFracPct, genProportion, genPctFrac, genPctNombre];

// Sous-types d'un même exercice : tirés à tour de rôle (chacun une fois avant de recommencer).
const GEN_OPERATIONS = ['+', '-'].flatMap(op => SORTES_DENOMINATEURS.map(s => () => genOperation(op, s)));
const sousPioches = {};
function tirerSousType(cle, gens) {
    if (!sousPioches[cle] || sousPioches[cle].length === 0) sousPioches[cle] = melange([...gens]);
    return sousPioches[cle].shift()();
}

/** Banque des générateurs selon les réglages actifs : une entrée par exercice, pour un tirage équilibré. */
function construireBanque() {
    // Rien de coché (fiche papier) : tous les exercices.
    const actifs = exercicesActifs.size ? exercicesActifs : new Set(Object.keys(EXERCICES));
    const banque = [];
    if (actifs.has('simplifier')) banque.push(genSimplifier);
    if (actifs.has('operation')) banque.push(() => tirerSousType('operation', GEN_OPERATIONS));
    if (actifs.has('fractionNombre')) banque.push(genFractionNombre);
    if (actifs.has('pourcentage')) banque.push(() => tirerSousType('pourcentage', GEN_POURCENTAGES));
    if (actifs.has('reducAug')) banque.push(genReducAug);
    return banque;
}

// ==================== LECTURE DE LA SAISIE ====================
/**
 * Normalise ce que tape l'élève : virgule décimale, ×, ÷, :, signe moins
 * typographique. "N %" devient "(N/100)" pour le calcul de la valeur.
 * Renvoie { calcul, pourcentSeul } ou { erreur }.
 */
function lireSaisie(brut) {
    let t = brut.trim()
        .replace(/[\s  ]+/g, '')
        .replace(/,/g, '.')
        .replace(/[×xX]/g, '*')
        .replace(/[÷:]/g, '/')
        .replace(/[−–]/g, '-')
        .replace(/\[/g, '(').replace(/\]/g, ')');
    const aUnite = t.includes('€');
    // Pour l'affichage : quels nombres (dans l'ordre du calcul) sont suivis de €.
    const avecPct = t.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
    const euros = [...avecPct.matchAll(/\d+(?:\.\d+)?(€?)/g)].map(m => m[1] === '€');
    t = t.replace(/€/g, '');
    if (t === '') return { erreur: 'Vide' };
    if (/[a-zA-Z]/.test(t)) return { erreur: 'Invalide (pas de lettres)' };
    const pourcentSeul = /^\d+(\.\d+)?%$/.test(t);
    const calcul = avecPct.replace(/€/g, '');
    if (calcul.includes('%')) return { erreur: 'Invalide' };
    return { texte: t, calcul, pourcentSeul, aUnite, euros };
}

/**
 * Dans un \frac{…}{…}, la barre de fraction joue déjà le rôle de parenthèse :
 * "(2*6)/(3*6)" s'affiche \frac{2 \times 6}{3 \times 6}, sans \left( \right)
 * autour du numérateur ni du dénominateur.
 */
function sansParenthesesFrac(latex) {
    // Contenu de l'accolade ouvrante en position i (gère l'imbrication).
    const accolade = (s, i) => {
        let prof = 0;
        for (let j = i; j < s.length; j++) {
            if (s[j] === '{') prof++;
            else if (s[j] === '}' && --prof === 0) return j;
        }
        return -1;
    };
    // "\left(X\right)" englobant TOUT le bloc (et pas "\left(a\right)+\left(b\right)") → "X"
    const deballer = bloc => {
        if (!bloc.startsWith('\\left(') || !bloc.endsWith('\\right)')) return bloc;
        const interieur = bloc.slice(6, -7);
        let prof = 0;
        for (let j = 0; j < interieur.length; j++) {
            if (interieur.startsWith('\\left(', j)) prof++;
            else if (interieur.startsWith('\\right)', j) && --prof < 0) return bloc;
        }
        return interieur.trim();
    };
    let s = latex, i = 0;
    while ((i = s.indexOf('\\frac{', i)) !== -1) {
        const a = i + 5, fa = accolade(s, a);
        if (fa < 0 || s[fa + 1] !== '{') { i += 6; continue; }
        const fb = accolade(s, fa + 1);
        if (fb < 0) { i += 6; continue; }
        const num = deballer(s.slice(a + 1, fa)), den = deballer(s.slice(fa + 2, fb));
        s = s.slice(0, a) + `{${num}}{${den}}` + s.slice(fb + 1);
        i += 6;
    }
    return s;
}

/**
 * « \left(\frac{a}{b}\right) » → « \frac{a}{b} » : une fraction seule n'a pas besoin
 * de parenthèses (ex : 30 % lu comme (30/100), ou (60 : 10) tapé par l'élève).
 */
function sansParenthesesAutourFrac(latex) {
    const fin = (s, i) => {           // indice de l'accolade fermante de celle ouverte en i
        let prof = 0;
        for (let j = i; j < s.length; j++) {
            if (s[j] === '{') prof++;
            else if (s[j] === '}' && --prof === 0) return j;
        }
        return -1;
    };
    const G = '\\left(', D = '\\right)';
    let s = latex, i = 0;
    while ((i = s.indexOf(G + '\\frac{', i)) !== -1) {
        const a = i + G.length + 5, fa = fin(s, a);
        const fb = fa > 0 && s[fa + 1] === '{' ? fin(s, fa + 1) : -1;
        if (fb > 0 && s.startsWith(D, fb + 1)) {
            s = s.slice(0, i) + s.slice(i + G.length, fb + 1) + s.slice(fb + 1 + D.length);
            i = 0;                    // recommencer : des parenthèses doubles peuvent se défaire
        } else i++;
    }
    return s;
}

/** Remet « € » après les nombres que l'élève a tapés avec l'unité (même ordre dans le LaTeX). */
function avecEuros(latex, euros) {
    if (!euros.some(Boolean)) return latex;
    const re = /\d+(?:\{,\}\d+)?/g;
    if ((latex.match(re) || []).length !== euros.length) return latex;
    let i = 0;
    return latex.replace(re, m => euros[i++] ? `${m}\\text{ €}` : m);
}

// ============================================================
// ExerciceFraction — un énoncé + la valeur attendue + la forme finale attendue.
// ============================================================
class ExerciceFraction {
    constructor({ label, latex, ref, cible, correction = [], methodes = null, quotientDAbord = false, unite = '' }) {
        this.methodes = methodes;     // plusieurs façons de faire : [{ titre, etapes }] (affichées dans la correction)
        this.unite = unite;           // ex : '€' → la réponse finale doit porter l'unité
        this.label = label;
        this.latex = latex;
        this.ref = ref;
        this.cible = cible;
        this.correction = correction;
        this.quotientDAbord = quotientDAbord; // proportion : l'élève écrit d'abord le quotient
        this.quotientDonne = false;
        this.ligneJuste = false;      // une ligne égale au résultat a déjà été écrite
        this.resultatPoly = evalMV(ref);
    }
    enonceLatex() { return this.latex; }
    texteValeursLabel() { return this.label; }
}

// ============================================================
// 🖥️ INTERFACE
// ============================================================
class InputWrapper {
    constructor(exercice, container, isQuestion = false) {
        this.status = isQuestion ? 'done' : null;
        this.exercice = exercice;
        this.container = container;
        this.wrapper = document.createElement('div');
        this.wrapper.className = 'expression capsule-wrapper';
        this.wrapper.style.display = "flex";
        this.wrapper.style.alignItems = "center";

        this.symbolSpan = document.createElement('span');
        this.symbolSpan.className = 'symbol-zone';
        // Sans énoncé à calculer (ex : proportion), la réponse initiale s'écrit
        // sans "=" ; les lignes de calcul suivantes commencent par "=".
        this.premiere = !isQuestion && !exercice.latex && !exercice.ligneJuste;
        this.symbolSpan.textContent = (isQuestion || this.premiere) ? '' : '=';

        this.inputPart = document.createElement('div');
        this.inputPart.className = 'input-part';

        this.comment = document.createElement('div');
        this.comment.className = 'feedback-zone';
        this.comment.style.marginLeft = "auto";
        this.comment.style.display = "flex";
        this.comment.style.alignItems = "center";

        this.wrapper.appendChild(this.symbolSpan);
        this.wrapper.appendChild(this.inputPart);
        this.wrapper.appendChild(this.comment);
        this.container.appendChild(this.wrapper);

        if (isQuestion) {
            this.renderQuestion();
        } else {
            this.input = document.createElement('input');
            this.input.type = "text";
            this.input.placeholder = (exercice.quotientDAbord && !exercice.quotientDonne) ? "Proportion en quotient (ex : 18/24)"
                : exercice.cible === 'pct' ? "Calcul ou pourcentage (ex : 75 %)"
                : exercice.unite ? `Calcul ou nombre avec l'unité (ex : 40 ${exercice.unite} - 10 ${exercice.unite})`
                : exercice.cible === 'nombre' ? "Calcul ou nombre (ex : 40 - 10)" : "Calcul ou fraction (ex : 3/4)";
            this.input.style.width = "300px";
            this.input.autocomplete = "off";
            this.inputPart.appendChild(this.input);
            this.input.focus();
            this.input.addEventListener("keydown", (e) => this.handleInput(e));
        }
    }

    renderQuestion() {
        this.inputPart.innerHTML = `<div style="font-size:24px;">\\(${this.exercice.enonceLatex()}\\)</div>`;
        if (window.MathJax) MathJax.typesetPromise([this.inputPart]);
    }

    handleInput(e) {
        if (e.key === "Enter") {
            e.stopPropagation();
            if (this.status === null && this.input.value.trim() !== "") this.validate();
        }
    }

    updateUI(type, msg) {
        const symbols = { 'success': '=', 'error': '≠', 'neutral': '?' };
        this.wrapper.className = `expression capsule-wrapper state-${type}`;
        this.symbolSpan.textContent = this.premiere && type !== 'neutral' ? '' : symbols[type];
        this.comment.innerHTML = `<span>${msg}</span>`;

        if (msg !== "✅ Bravo !") {
            const btnX = document.createElement('button');
            btnX.className = 'delete-btn';
            btnX.onclick = () => this.wrapper.remove();
            this.comment.appendChild(btnX);

            this.status = 'processed';
            new InputWrapper(this.exercice, this.container);
        }
    }

    /**
     * Toute écriture égale au résultat est acceptée comme étape (ex :
     * "5/20+8/20", "(2*6)/(3*6)", "75/100") ; la question n'est terminée que
     * sur la forme finale attendue (fraction irréductible ou pourcentage).
     */
    validate() {
        const lu = lireSaisie(this.input.value);
        if (lu.erreur) { this.freeze(this.input.value.trim(), null); return this.updateUI('neutral', lu.erreur); }

        const os = parseMV(lu.calcul);
        const polySaisi = os.isValid() ? os.arbre.evaluer() : null;
        this.freeze(lu.texte, os.isValid() ? os : null, lu.pourcentSeul, lu.euros);

        if (!polySaisi || polySaisi.monomes.some(m => Object.keys(m.degres).length)) return this.updateUI('neutral', "Invalide");
        if (!this.exercice.resultatPoly || !polySaisi.equal(this.exercice.resultatPoly)) {
            return this.updateUI('error', this.premiere ? "Faux" : "Pas égal");
        }
        // Prix : une ligne sans l'unité n'est pas validée (pas de vert).
        if (this.exercice.unite && !lu.aUnite) return this.updateUI('error', `N'oublie pas l'unité (${this.exercice.unite})`);
        this.exercice.ligneJuste = true;

        const t = lu.texte;
        const fraction = t.match(/^(\d+)\/(\d+)$/);
        const entier = /^\d+$/.test(t);
        const decimal = /^\d+\.\d+$/.test(t);

        if (this.exercice.cible === 'pct') {
            if (fraction) this.exercice.quotientDonne = true;
            if (lu.pourcentSeul) {
                if (this.exercice.quotientDAbord && !this.exercice.quotientDonne) return this.updateUI('success', "Écris d'abord la proportion en quotient");
                return this.bravo();
            }
            // Atelier : si le dénominateur ne divise pas 100 (ex : 18/24), il faut
            // d'abord simplifier la fraction avant de pouvoir la mettre sur 100.
            if (fraction && etatJeu === 'atelier' && 100 % +fraction[2] !== 0) {
                return this.updateUI('success', "Simplifie la fraction");
            }
            if (fraction || entier || decimal) return this.updateUI('success', "Écris-le en pourcentage");
            return this.updateUI('success', "À calculer");
        }

        if (this.exercice.cible === 'nombre') {
            if (entier || decimal) return this.bravo();
            return this.updateUI('success', "À calculer");
        }

        // cible 'frac'
        if (entier) return this.bravo();
        if (fraction) {
            const n = +fraction[1], d = +fraction[2];
            if (pgcd(n, d) === 1 && d !== 1) return this.bravo();
            return this.updateUI('success', "À simplifier");
        }
        if (decimal || lu.pourcentSeul) return this.updateUI('success', "Écris-le en fraction");
        return this.updateUI('success', "À calculer");
    }

    bravo() {
        this.updateUI('success', "✅ Bravo !");
        this.status = 'done';
        createNextBtn(this.container);
    }

    freeze(texte, os, pourcentSeul = false, euros = []) {
        if (!this.input) return;
        this.input.remove();
        let display;
        if (pourcentSeul) display = `${texte.slice(0, -1).replace('.', '{,}')}\\,\\%`;
        else if (os) display = avecEuros(sansParenthesesAutourFrac(sansParenthesesFrac(os.arbre.toLatex({ brut: true }))).replace(/(\d)\.(\d)/g, '$1{,}$2'), euros);
        else display = `\\text{${texte.replace(/[\\{}$%&#_^~]/g, '')}}`;
        this.inputPart.innerHTML = `<div style="font-size:24px;">\\(${display}\\)</div>`;
        if (window.MathJax) MathJax.typesetPromise([this.inputPart]);
    }
}

// ==================== PANNEAU LATÉRAL ====================

/**
 * Groupe de boutons à sélection multiple (au moins un toujours actif),
 * rangés par paires. Tout changement régénère la question (en atelier).
 */
function construireToggles(options, actifs, disabled) {
    const wrap = document.createElement('div');
    wrap.className = 'panel-type-list';
    const cles = Object.keys(options);
    for (let i = 0; i < cles.length; i += 2) {
        const ligne = document.createElement('div');
        ligne.className = 'panel-groupe-paire';
        cles.slice(i, i + 2).forEach(cle => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'panel-btn panel-btn-half' + (actifs.has(cle) ? ' active' : '');
            btn.textContent = options[cle];
            btn.disabled = disabled;
            btn.addEventListener('click', () => {
                if (actifs.has(cle)) {
                    actifs.delete(cle);         // on peut tout désélectionner
                    btn.classList.remove('active');
                } else {
                    actifs.add(cle);
                    btn.classList.add('active');
                }
                piocheEnCours = [];
                if (etatJeu === 'atelier') demarrerQuestion();
            });
            ligne.appendChild(btn);
        });
        wrap.appendChild(ligne);
    }
    return wrap;
}

function groupePanneau(titre, contenu) {
    const groupe = document.createElement('div');
    groupe.className = 'panel-groupe';
    const label = document.createElement('div');
    label.className = 'panel-groupe-label';
    label.textContent = titre;
    groupe.append(label, contenu);
    return groupe;
}

/** Installe le bouton "Nouvel onglet" dans le bandeau. */
function setupBoutonNouvelOnglet() {
    const conteneur = document.getElementById("topButtonsBar");
    if (!conteneur) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnNouvelOnglet';
    btn.className = 'btn-header';
    btn.textContent = 'Nouvel onglet';

    const repli = document.createElement('span');
    repli.style.cssText = 'display:none; font-size:0.8em; margin-left:8px;';
    repli.innerHTML = `Bloqué — <a href="${window.location.href}" target="_blank" rel="noopener">clique ici</a>`;

    btn.onclick = () => {
        const w = window.open(window.location.href, "_blank", "noopener");
        if (!w) repli.style.display = 'inline';
    };

    conteneur.appendChild(btn);
    conteneur.appendChild(repli);
}

// ==================== GÉNÉRATION ====================

/** Exercice tiré dans la pioche (chaque type sort une fois avant de recommencer). */
function generateRandomExpression() {
    for (let tentative = 0; tentative < 20; tentative++) {
        if (piocheEnCours.length === 0) piocheEnCours = melange(construireBanque());
        const gen = piocheEnCours.shift();
        const donnees = gen && gen();
        if (donnees) {
            const ex = new ExerciceFraction(donnees);
            if (ex.resultatPoly) return ex;
        }
    }
    return new ExerciceFraction(genSimplifier());
}

/**
 * Point d'aiguillage central :
 *   - quiz pas encore commencé → rien à afficher.
 *   - quiz terminé → écran de fin.
 *   - sinon → nouvelle question (atelier : illimité, sans comptage).
 */
/** Aucun exercice coché : message à la place de la question. */
function afficherAucunExercice() {
    exerciceCourant = null;
    fermerCorrection();
    document.getElementById("inputContainer").innerHTML =
        `<div class="aucun-exercice">Choisis au moins un exercice dans le panneau de gauche.</div>`;
    const skipBtn = document.getElementById("skipButton");
    if (skipBtn) skipBtn.style.display = "none";
}

function demarrerQuestion() {
    if (exercicesActifs.size === 0 && !(etatJeu === 'quiz' && !quizDemarre)) { afficherAucunExercice(); return; }
    if (etatJeu === 'quiz' && !quizDemarre) return;
    if (etatJeu === 'quiz' && questionCount >= NB_QUESTIONS_QUIZ) { showScore(); return; }

    fermerCorrection();
    const cont = document.getElementById("inputContainer");
    if (cont) cont.innerHTML = "";

    const obj = generateRandomExpression();
    exerciceCourant = obj;

    const label = document.createElement('div');
    label.className = 'valeurs-label';
    label.textContent = obj.texteValeursLabel();
    cont.appendChild(label);

    if (obj.latex) new InputWrapper(obj, cont, true); // pas de case de départ sans énoncé à calculer
    new InputWrapper(obj, cont, false);

    if (etatJeu === 'quiz') {
        questionCount++;
        updateScoreDisplay();
    }
    setupSkipButton();
}

/**
 * "Renoncer" : la question est perdue (pas de point en quiz). La correction
 * s'ouvre dans un overlay clair, une étape par ligne ; on peut le fermer pour
 * revoir son propre travail, puis passer à la suite.
 */
function afficherCorrection() {
    const cont = document.getElementById("inputContainer");
    if (!cont || !exerciceCourant || cont.querySelector('.center-button')) return;

    // La ligne de saisie vide en cours disparaît ; les étapes déjà tapées restent.
    const enCours = cont.querySelector('input');
    if (enCours) enCours.closest('.capsule-wrapper').remove();
    createNextBtn(cont, false);

    const ex = exerciceCourant;
    // Première ligne sans "=" (l'énoncé, ou la réponse initiale s'il n'y a pas d'énoncé à calculer)
    const blocLignes = etapes => `<div class="corr-lignes">${etapes.map((e, i) =>
        `<span class="corr-egal">${i ? '=' : ''}</span><span class="corr-math">\\(${e}\\)</span>`).join('')}</div>`;
    const contenu = ex.methodes
        ? ex.methodes.map((m, i) => `<div class="corr-methode"><b>Méthode ${i + 1}</b> — <span class="corr-titre"></span></div>${blocLignes(m.etapes)}${m.posee
            ? `<div class="corr-posee"><span class="corr-posee-label">Multiplication posée :</span>${m.posee}</div>` : ''}`).join('')
        : blocLignes(ex.latex ? [ex.latex, ...ex.correction] : ex.correction);

    const overlay = document.createElement('div');
    overlay.id = 'overlayCorrection';
    overlay.innerHTML = `
      <div id="correctionCarte" role="dialog" aria-label="Correction">
        <button type="button" id="btnFermerCorrection" aria-label="Fermer">×</button>
        <h2>Correction</h2>
        <p class="corr-consigne"></p>
        ${contenu}
        <div class="corr-actions"><button type="button" id="btnCorrSuivant">Question suivante (Entrée)</button></div>
      </div>`;
    overlay.querySelector('.corr-consigne').textContent = ex.texteValeursLabel();
    if (ex.methodes) overlay.querySelectorAll('.corr-titre').forEach((el, i) => { el.textContent = ex.methodes[i].titre; });
    (document.querySelector('main') || document.body).appendChild(overlay);

    const fermer = () => overlay.remove();
    overlay.querySelector('#btnFermerCorrection').onclick = fermer;
    overlay.addEventListener('click', e => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#btnCorrSuivant').onclick = () => {
        const suivant = document.querySelector('.center-button button');
        if (suivant) suivant.click();
    };
    if (window.MathJax) MathJax.typesetPromise([overlay]);
}

function fermerCorrection() {
    const o = document.getElementById('overlayCorrection');
    if (o) o.remove();
}

function updateScoreDisplay() {
    const progressElem = document.getElementById("question-progress");
    if (progressElem) progressElem.textContent = `Question ${questionCount}/${NB_QUESTIONS_QUIZ}`;
    const sElem = document.getElementById("score");
    if (sElem) sElem.textContent = `Score : ${score}`;
}

function setupSkipButton() {
    const skipBtn = document.getElementById("skipButton");
    if (skipBtn) {
        skipBtn.style.display = "block";
        skipBtn.onclick = (e) => { e.preventDefault(); afficherCorrection(); };
    }
}

function createNextBtn(cont, compte = true) {
    const div = document.createElement('div');
    div.className = 'center-button';
    const b = document.createElement('button');
    b.textContent = "Suivant (Entrée)";
    b.onclick = () => {
        if (etatJeu === 'quiz' && compte) { score++; updateScoreDisplay(); }
        demarrerQuestion();
    };
    div.appendChild(b);
    cont.appendChild(div);
    const skipBtn = document.getElementById("skipButton");
    if (skipBtn) skipBtn.style.display = "none";
}

function showScore() {
    if (document.getElementById("skipButton")) document.getElementById("skipButton").style.display = "none";
    document.getElementById("inputContainer").innerHTML = `<div style="text-align:center; margin-top:50px;">
        <h2>🎯 Quiz Terminé !</h2>
        <p style="font-size:24px;">Ton score final est de : <strong>${score} / ${questionCount}</strong></p>
        <button class="restart-btn" onclick="location.reload()">Recommencer</button>
    </div>`;
    if (typeof confetti !== 'undefined') confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
}

function construireLabelQuiz() {
    const label = document.createElement('div');
    label.className = 'panel-groupe-label';
    label.textContent = 'Quiz';
    return label;
}

/** Contenu du panneau latéral selon l'état courant (atelier / quiz avant ou après lancement). */
function renderPanneauLateral() {
    const panneau = document.getElementById("panneauLateral");
    if (!panneau) return;
    panneau.innerHTML = '';

    const ajouterFilet = () => {
        const f = document.createElement('div');
        f.className = 'panel-filet';
        panneau.appendChild(f);
    };

    const verrouille = etatJeu === 'quiz' && quizDemarre;

    panneau.appendChild(groupePanneau('Exercices', construireToggles(EXERCICES, exercicesActifs, verrouille)));
    ajouterFilet();

    if (etatJeu === 'atelier') {
        const groupeAtelier = document.createElement('div');
        groupeAtelier.className = 'panel-groupe';
        const labelAtelier = document.createElement('div');
        labelAtelier.className = 'panel-groupe-label';
        labelAtelier.textContent = 'Question en cours :';
        groupeAtelier.appendChild(labelAtelier);
        panneau.appendChild(groupeAtelier);

        const skipBtn = document.createElement('button');
        skipBtn.id = 'skipButton';
        skipBtn.className = 'panel-btn';
        skipBtn.textContent = 'Renoncer';
        groupeAtelier.appendChild(skipBtn);
        setupSkipButton();

    } else if (etatJeu === 'quiz' && !quizDemarre) {
        panneau.appendChild(construireLabelQuiz());

        const btnCommencer = document.createElement('button');
        btnCommencer.type = 'button';
        btnCommencer.className = 'panel-btn active';
        btnCommencer.textContent = 'Commencer le Quiz';
        btnCommencer.onclick = () => {
            if (exercicesActifs.size === 0) { afficherAucunExercice(); return; }
            quizDemarre = true;
            questionCount = 0;
            score = 0;
            piocheEnCours = [];
            renderPanneauLateral();
            demarrerQuestion();
        };
        panneau.appendChild(btnCommencer);

    } else { // quiz && quizDemarre
        panneau.appendChild(construireLabelQuiz());

        const scoreContainer = document.createElement('div');
        scoreContainer.id = 'score-container';

        const progressDiv = document.createElement('div');
        progressDiv.id = 'question-progress';
        progressDiv.textContent = `Question ${questionCount}/${NB_QUESTIONS_QUIZ}`;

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
}

/** Bascule Atelier/Quiz dans le header. */
function setupEtatToggle() {
    const conteneur = document.getElementById("topButtonsBar");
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
        document.getElementById("inputContainer").innerHTML = '';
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
    if (e.key === "Escape") fermerCorrection();
    if (e.key === "Enter") {
        if (e.target.tagName === "INPUT") return;
        const nextBtn = document.querySelector(".center-button button");
        if (nextBtn) { e.preventDefault(); nextBtn.click(); }
    }
});

window.onload = () => {
    setupEtatToggle();
    renderPanneauLateral();
    setupBoutonNouvelOnglet();
    if (typeof FichePapier !== 'undefined') {
        const fiche = new FichePapier();
        fiche.installerBouton(document.getElementById("topButtonsBar"));
    }
    if (typeof GuideAppli !== 'undefined') {
        const guide = new GuideAppli();
        guide.installerBouton(document.getElementById("topButtonsBar"));
    }
    demarrerQuestion();
};
