let questionCount = 0;
let score = 0;
let piocheEnCours = [];
let etatJeu = 'atelier';   // 'atelier' | 'quiz' — atelier : rien n'est compté, questions illimitées.
let quizDemarre = false;   // true une fois qu'on a cliqué "Commencer le Quiz"
let exerciceCourant = null;
const NB_QUESTIONS_QUIZ = 10;

// ============================================================
// NOMBRES DÉCIMAUX — comparer, ranger, encadrer, arrondir (6e).
// Même interface que l'appli fractions (Atelier / Quiz / Fiche / Guide).
//   - Atelier : en cas d'erreur, un indice s'affiche et l'élève réessaie.
//   - Quiz    : une seule réponse par question ; si elle est fausse, la
//               correction s'affiche et la question ne rapporte pas de point.
// Les nombres sont manipulés en entiers (valeur × 10 000, au plus 4
// décimales) pour éviter les erreurs d'arrondi des nombres à virgule.
// ============================================================

// ==================== Outils ====================
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const S = 10000;   // 1 = 10 000 unités internes

/** Nombre de décimales utiles (sans zéro final). */
function nbDecimales(n) {
    const d = String(n % S).padStart(4, '0').replace(/0+$/, '');
    return d.length;
}

/** "3,45" ; avec nbDec, exactement nbDec décimales ("3,50"). */
function fmt(n, nbDec = null) {
    const e = Math.floor(n / S);
    let d = String(n % S).padStart(4, '0');
    d = nbDec === null ? d.replace(/0+$/, '') : d.slice(0, nbDec);
    return d ? `${e},${d}` : String(e);
}
const fmtTex = (n, nbDec = null) => fmt(n, nbDec).replace(',', '{,}');

/** Lit un nombre tapé par l'élève ("3,45", "3.45", " 12 ") → valeur interne, ou null. */
function lireNombre(txt) {
    const t = String(txt).replace(/[\s  ]/g, '').replace('.', ',');
    const m = t.match(/^(\d+)(?:,(\d{1,4}))?$/);
    if (!m) return null;
    return (+m[1]) * S + +(m[2] || '').padEnd(4, '0');
}

/**
 * Tableau des nombres alignés sur la virgule, complétés par des zéros (en gris)
 * pour avoir tous le même nombre de décimales : la méthode pour comparer.
 */
function tableAlignee(nombres) {
    const nd = Math.max(...nombres.map(nbDecimales));
    const lignes = nombres.map(n => {
        const reel = nbDecimales(n);
        const dec = String(n % S).padStart(4, '0').slice(0, nd).split('')
            .map((c, i) => i < reel ? c : `<span class="zero-ajoute">${c}</span>`).join('');
        return `<tr><td class="ent">${Math.floor(n / S)}</td><td class="dec">${nd ? ',' + dec : ''}</td></tr>`;
    });
    return `<table class="alignes">${lignes.join('')}</table>`;
}

// ==================== RÉGLAGES (panneau latéral) ====================
const EXERCICES = { comparer: 'Comparer', ranger: 'Ranger', encadrer: 'Encadrer', arrondir: 'Arrondir' };
const exercicesActifs = new Set(Object.keys(EXERCICES));

// Précisions : 0 = unité, 1 = dixième, 2 = centième.
const PRECISIONS = [
    { nom: "à l'unité", pas: S, chiffreSuivant: 'des dixièmes', nbDec: 0, explication: 'par deux nombres entiers qui se suivent' },
    { nom: 'au dixième', pas: S / 10, chiffreSuivant: 'des centièmes', nbDec: 1, explication: 'par deux nombres à 1 chiffre après la virgule qui se suivent (écart de 0,1)' },
    { nom: 'au centième', pas: S / 100, chiffreSuivant: 'des millièmes', nbDec: 2, explication: 'par deux nombres à 2 chiffres après la virgule qui se suivent (écart de 0,01)' },
];

// ==================== GÉNÉRATEURS ====================
// Chacun renvoie { type, label, latex, correction, ... } :
//   label      : consigne affichée (et reprise dans la fiche papier)
//   latex      : énoncé pour la fiche papier
//   correction : lignes HTML affichées si l'élève renonce (ou se trompe en quiz)

/** Décimal E,abc… à partir d'une partie entière et d'une chaîne de chiffres décimaux. */
const dec = (E, chiffres = '') => E * S + +(chiffres.padEnd(4, '0').slice(0, 4));

function genComparer() {
    const E = R(0, 20), a = R(2, 9), b = R(0, a - 1), c = R(1, 9);
    // Surtout des comparaisons fines (même partie entière) ; parties entières différentes : rare.
    const cas = pick(['longueur', 'longueur', 'longueur', 'proches', 'proches', 'proches', 'prefixe', 'prefixe',
        'neuf', 'neuf', 'zero', 'zero', 'egaux', 'entiers']);
    let x, y;
    if (cas === 'longueur') { x = dec(E, `${a}`); y = dec(E, `${b}${c}`); }                 // 3,5 et 3,45
    else if (cas === 'zero') { x = dec(E, `0${R(1, 9)}`); y = dec(E, `${R(1, 9)}`); }        // 0,09 et 0,1
    else if (cas === 'entiers') { const E2 = E + R(1, 9); x = dec(E, `${a}${b}${c}`); y = dec(E2, `${R(1, 9)}`); } // 9,87 et 12,3
    else if (cas === 'proches') { x = dec(E, `${a}${b}${c}`); y = dec(E, `${a}${b + 1}`); }  // 4,527 et 4,53
    else if (cas === 'prefixe') { x = dec(E, `${a}${b}`); y = dec(E, `${a}${b}${c}`); }       // 4,52 et 4,527
    else if (cas === 'neuf') { const d = R(1, 8); x = dec(E, `${d}9${R(0, 1) ? c : ''}`); y = dec(E, `${d + 1}`); } // 3,49 et 3,5
    else { x = dec(E, `${a}`); y = dec(E, `${a}0`); }                                     // 2,7 et 2,70
    if (Math.random() < 0.5) [x, y] = [y, x];
    // 2,7 et 2,70 : on garde l'écriture avec le zéro final pour le second
    const xTxt = fmt(x), yTxt = cas === 'egaux' ? fmt(y, nbDecimales(y) + 1) : fmt(y);
    const signe = x < y ? '<' : x > y ? '>' : '=';
    return { type: 'comparer', label: 'Compare avec <, > ou = :', x, y, xTxt, yTxt, signe,
        latex: `${xTxt.replace(',', '{,}')} \\quad\\ldots\\ldots\\quad ${yTxt.replace(',', '{,}')}`,
        correction: correctionComparer(x, y, xTxt, yTxt, signe) };
}

function correctionComparer(x, y, xTxt, yTxt, signe) {
    const ex = Math.floor(x / S), ey = Math.floor(y / S);
    const lignes = [];
    if (ex !== ey) {
        lignes.push(`On compare d'abord les parties entières : ${Math.min(ex, ey)} &lt; ${Math.max(ex, ey)}.`);
    } else if (x === y) {
        lignes.push(`Même partie entière (${ex}). Un zéro à la fin de la partie décimale ne change pas le nombre :`);
        lignes.push(tableAlignee([x, y]));
    } else {
        const nd = Math.max(nbDecimales(x), nbDecimales(y));
        lignes.push(`Même partie entière (${ex}). On écrit les deux nombres avec ${nd} chiffre${nd > 1 ? 's' : ''} après la virgule :`);
        lignes.push(tableAlignee([x, y]));
        const dx = fmt(x, nd).split(',')[1], dy = fmt(y, nd).split(',')[1];
        lignes.push(`On compare les parties décimales : ${dx} ${signe === '<' ? '&lt;' : '&gt;'} ${dy}.`);
    }
    lignes.push(`<span class="corr-final">${xTxt} ${signe === '<' ? '&lt;' : signe === '>' ? '&gt;' : '='} ${yTxt}</span>`);
    return lignes;
}

function genRanger() {
    const E = R(0, 15), a = R(1, 7), b = R(1, 9), c = R(1, 9);
    const candidats = [
        dec(E, `${a}`), dec(E, `0${a}`), dec(E, `${a}${b}`), dec(E, `${a + 1}`),
        dec(E, `${a}0${c}`), dec(E, `0${a}${c}`), dec(E), dec(E + 1), dec(E, `${a}${b}${c}`),
    ];
    const valeurs = melange([...new Set(candidats)]).slice(0, 5);
    const croissant = Math.random() < 0.5;
    const trie = [...valeurs].sort((p, q) => croissant ? p - q : q - p);
    const sym = croissant ? '&lt;' : '&gt;';
    return { type: 'ranger', croissant, valeurs, trie,
        label: `Range dans l'ordre ${croissant ? 'croissant' : 'décroissant'} :`,
        latex: valeurs.map(v => fmtTex(v)).join(' \\;;\\; '),
        correction: [
            'On écrit tous les nombres avec autant de chiffres après la virgule, puis on compare :',
            tableAlignee(trie),
            `<span class="corr-final">${trie.map(v => fmt(v)).join(` ${sym} `)}</span>`,
        ] };
}

/** Nombre à encadrer / arrondir à la précision p, avec plus de décimales que p. */
function nombrePourPrecision(p, cas = 'normal') {
    const E = p === 0 ? R(1, 99) : R(0, 99);
    const k = R(p + 1, 3);                          // nombre de décimales du nombre
    const ch = Array.from({ length: k }, () => R(0, 9));
    ch[k - 1] = R(1, 9);                            // dernier chiffre non nul : le nombre n'est pas "rond"
    if (cas === 'cinq') { ch.length = p + 1; ch[p] = 5; }                          // 7,35 au dixième
    if (cas === 'retenue') { if (p > 0) ch[p - 1] = 9; ch[p] = R(5, 9); }           // 9,96 au dixième → 10,0
    return dec(E, ch.join(''));
}

function bornes(n, p) {
    const pas = PRECISIONS[p].pas;
    const inf = Math.floor(n / pas) * pas;
    return { inf, sup: inf + pas, suivant: Math.floor((n - inf) / (pas / 10)) };
}

function genEncadrer() {
    const p = R(0, 2), n = nombrePourPrecision(p, Math.random() < 0.2 ? 'retenue' : 'normal');
    const { inf, sup } = bornes(n, p), P = PRECISIONS[p];
    return { type: 'encadrer', p, n, inf, sup,
        label: `Encadre ${P.nom} près :`,
        latex: `\\ldots\\ldots < ${fmtTex(n)} < \\ldots\\ldots`,
        correction: [
            `Encadrer ${P.nom} près, c'est encadrer ${P.explication}.`,
            `<span class="corr-final">${fmt(inf, P.nbDec)} &lt; ${fmt(n)} &lt; ${fmt(sup, P.nbDec)}</span>`,
        ] };
}

function genArrondir() {
    const p = R(0, 2);
    const cas = pick(['normal', 'normal', 'normal', 'cinq', 'retenue']);
    const n = nombrePourPrecision(p, cas);
    const { inf, sup, suivant } = bornes(n, p), P = PRECISIONS[p];
    const arrondi = suivant >= 5 ? sup : inf;
    // Chiffre qui décide, en couleur dans le nombre
    const txt = fmt(n), pos = txt.indexOf(',') + 1 + p;
    const nombreColore = `${txt.slice(0, pos)}<span class="chiffre-cle">${txt[pos]}</span>${txt.slice(pos + 1)}`;
    return { type: 'arrondir', p, n, inf, sup, arrondi, suivant,
        label: `Donne l'arrondi ${P.nom} de ${fmt(n)} :`,
        latex: `${fmtTex(n)} \\approx \\ldots\\ldots`,
        correction: [
            `On encadre ${P.nom} près : ${fmt(inf, P.nbDec)} &lt; ${fmt(n)} &lt; ${fmt(sup, P.nbDec)}.`,
            `On regarde le chiffre ${P.chiffreSuivant} : ${nombreColore}.`,
            suivant >= 5
                ? `${suivant} ≥ 5 : on prend la valeur supérieure.`
                : `${suivant} &lt; 5 : on garde la valeur inférieure.`,
            `<span class="corr-final">${fmt(n)} ≈ ${fmt(arrondi, P.nbDec)}</span>`
                + (nbDecimales(arrondi) < P.nbDec ? ` <span class="corr-note">(on peut aussi écrire ${fmt(arrondi)})</span>` : ''),
        ] };
}

const GENERATEURS = { comparer: genComparer, ranger: genRanger, encadrer: genEncadrer, arrondir: genArrondir };

/**
 * Banque des générateurs selon les réglages actifs : une entrée par exercice,
 * pour un tirage équilibré. Rien de coché (fiche papier) : tous les exercices.
 */
function construireBanque() {
    const cles = exercicesActifs.size ? [...exercicesActifs] : Object.keys(EXERCICES);
    return cles.map(k => GENERATEURS[k]);
}

/** Aucun exercice coché : message à la place de la question. */
function afficherAucunExercice() {
    const cont = document.getElementById("inputContainer");
    exerciceCourant = null;
    fermerCorrection();
    cont.innerHTML = `<div class="aucun-exercice">Choisis au moins un exercice dans le panneau de gauche.</div>`;
    const skipBtn = document.getElementById("skipButton");
    if (skipBtn) skipBtn.style.display = "none";
}

class Exercice {
    constructor(donnees) { Object.assign(this, donnees); }
    enonceLatex() { return this.latex; }
    texteValeursLabel() { return this.label; }
}

// ============================================================
// 🖥️ INTERFACE — une zone de réponse par type d'exercice
// ============================================================

/** Ajoute une ligne "tentative" (réponse de l'élève + message) au-dessus de la zone de réponse. */
function ajouterTentative(zone, html, etat, message) {
    const ligne = document.createElement('div');
    ligne.className = `capsule-wrapper tentative state-${etat}`;
    ligne.innerHTML = `<div class="input-part tentative-reponse">${html}</div><div class="feedback-zone"><span></span></div>`;
    ligne.querySelector('.feedback-zone span').textContent = message;
    zone.parentNode.insertBefore(ligne, zone);
}

const signeHtml = s => s === '<' ? '&lt;' : s === '>' ? '&gt;' : '=';

/**
 * Résultat d'une réponse :
 *   juste            → Bravo, bouton Suivant.
 *   fausse, atelier  → indice, on peut réessayer.
 *   fausse, quiz     → la réponse compte : correction affichée, pas de point.
 *   'neutre'         → saisie incomplète ou illisible : on redemande, sans pénalité.
 */
function conclure(zone, html, etat, message) {
    ajouterTentative(zone, html, etat === 'juste' ? 'success' : etat === 'neutre' ? 'neutral' : 'error',
        etat === 'juste' ? '✅ Bravo !' : message);
    if (etat === 'neutre') return;
    if (etat === 'juste') {
        // Réponse juste : la zone de réponse disparaît, il reste la ligne validée.
        const cont = zone.parentNode;
        zone.remove();
        createNextBtn(cont);
    } else if (etatJeu === 'quiz') {
        figer(zone);
        afficherCorrection();
    }
}

/** Plus de réponse possible : champs, boutons et cartes bloqués. */
function figer(zone) {
    zone.querySelectorAll('input, button').forEach(el => { el.disabled = true; });
    zone.querySelectorAll('.cartes-rangee').forEach(r => r.classList.add('fige'));
}

function creerZone(cont) {
    const zone = document.createElement('div');
    zone.className = 'zone-reponse';
    cont.appendChild(zone);
    return zone;
}

function boutonValider(action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-valider';
    b.textContent = 'Valider';
    b.onclick = action;
    return b;
}

function champNombre(placeholder = '') {
    const i = document.createElement('input');
    i.type = 'text';
    i.className = 'champ-nombre';
    i.autocomplete = 'off';
    i.placeholder = placeholder;
    return i;
}

/**
 * Carte déplaçable dans sa rangée : elle suit le pointeur et prend la place
 * de sa voisine dès qu'elle en dépasse le milieu. Au clavier : flèches.
 */
function rendreDeplacable(carte, rangee) {
    let decalage = 0;                          // position du pointeur dans la carte
    const gaucheNaturelle = () => {
        const t = carte.style.transform;
        carte.style.transform = '';
        const g = carte.getBoundingClientRect().left;
        carte.style.transform = t;
        return g;
    };
    const centre = el => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };

    carte.addEventListener('pointerdown', e => {
        if (rangee.classList.contains('fige')) return;
        e.preventDefault();
        carte.setPointerCapture(e.pointerId);
        decalage = e.clientX - carte.getBoundingClientRect().left;
        carte.classList.add('en-deplacement');
        rangee.classList.add('deplacement');
    });
    carte.addEventListener('pointermove', e => {
        if (!carte.classList.contains('en-deplacement')) return;
        const gauche = e.clientX - decalage, milieu = gauche + carte.offsetWidth / 2;
        const prec = carte.previousElementSibling, suiv = carte.nextElementSibling;
        if (suiv && milieu > centre(suiv)) rangee.insertBefore(suiv, carte);
        else if (prec && milieu < centre(prec)) rangee.insertBefore(carte, prec);
        carte.style.transform = `translateX(${gauche - gaucheNaturelle()}px)`;
    });
    const lacher = () => {
        carte.classList.remove('en-deplacement');
        rangee.classList.remove('deplacement');
        carte.style.transform = '';
    };
    carte.addEventListener('pointerup', lacher);
    carte.addEventListener('pointercancel', lacher);

    carte.addEventListener('keydown', e => {
        if (rangee.classList.contains('fige')) return;
        if (e.key === 'ArrowLeft' && carte.previousElementSibling) rangee.insertBefore(carte, carte.previousElementSibling);
        else if (e.key === 'ArrowRight' && carte.nextElementSibling) rangee.insertBefore(carte.nextElementSibling, carte);
        else return;
        e.preventDefault();
        carte.focus();
    });
}

const AFFICHAGE = {
    comparer(ex, cont) {
        const zone = creerZone(cont);
        const ligne = document.createElement('div');
        ligne.className = 'ligne-saisie';
        const nb = t => { const s = document.createElement('span'); s.className = 'nb'; s.textContent = t; return s; };
        const champ = champNombre('?');
        champ.classList.add('champ-signe');
        champ.maxLength = 2;
        const valider = () => {
            const t = champ.value.trim();
            if (!t) return;
            const html = `${ex.xTxt} ${t.replace(/</g, '&lt;').replace(/>/g, '&gt;')} ${ex.yTxt}`;
            if (!['<', '>', '='].includes(t)) return conclure(zone, html, 'neutre', 'Tape le symbole <, > ou =');
            if (t === ex.signe) return conclure(zone, html, 'juste');
            const indice = ex.signe === '=' ? 'Faux : un zéro à la fin change-t-il le nombre ?'
                : Math.floor(ex.x / S) !== Math.floor(ex.y / S) ? 'Faux : compare les parties entières'
                : 'Faux : écris-les avec autant de décimales';
            conclure(zone, html, 'faux', indice);
            champ.select();
        };
        champ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); valider(); } });
        ligne.append(nb(ex.xTxt), champ, nb(ex.yTxt), boutonValider(valider));
        zone.appendChild(ligne);
        champ.focus();
    },

    /**
     * Ranger : des cartes à déplacer (souris ou doigt ; au clavier, flèches
     * gauche / droite sur la carte sélectionnée), puis « Valider ».
     */
    ranger(ex, cont) {
        const zone = creerZone(cont);
        const rangee = document.createElement('div');
        rangee.className = `cartes-rangee ${ex.croissant ? 'croissant' : 'decroissant'}`;
        ex.valeurs.forEach(v => {
            const c = document.createElement('div');
            c.className = 'carte-nombre';
            c.tabIndex = 0;
            c.dataset.v = v;
            c.textContent = fmt(v);
            rendreDeplacable(c, rangee);
            rangee.appendChild(c);
        });
        const aide = document.createElement('div');
        aide.className = 'aide-rangee';
        aide.textContent = `Fais glisser les nombres pour les ranger du ${ex.croissant ? 'plus petit au plus grand' : 'plus grand au plus petit'}.`;
        const s = ex.croissant ? '<' : '>';
        const valider = () => {
            const nombres = [...rangee.children].map(c => +c.dataset.v);
            const html = nombres.map(v => fmt(v)).join(` ${signeHtml(s)} `);
            for (let i = 0; i + 1 < nombres.length; i++) {
                const ok = ex.croissant ? nombres[i] < nombres[i + 1] : nombres[i] > nombres[i + 1];
                if (!ok) return conclure(zone, html, 'faux', `Faux : ${fmt(nombres[i])} et ${fmt(nombres[i + 1])} ne sont pas dans l'ordre`);
            }
            conclure(zone, html, 'juste');
        };
        const ligne = document.createElement('div');
        ligne.className = 'ligne-saisie';
        ligne.appendChild(boutonValider(valider));
        zone.append(aide, rangee, ligne);
    },

    encadrer(ex, cont) {
        const zone = creerZone(cont);
        const P = PRECISIONS[ex.p];
        const gauche = champNombre(), droite = champNombre();
        const nb = document.createElement('span');
        nb.className = 'nb';
        nb.textContent = fmt(ex.n);
        const lt = () => { const s = document.createElement('span'); s.className = 'signe'; s.innerHTML = '&lt;'; return s; };
        const valider = () => {
            const a = lireNombre(gauche.value), b = lireNombre(droite.value);
            if (!gauche.value.trim() || !droite.value.trim()) return;
            const html = `${gauche.value.trim()} &lt; ${fmt(ex.n)} &lt; ${droite.value.trim()}`;
            if (a === null || b === null) return conclure(zone, html, 'neutre', 'Écris des nombres (ex : 7,3)');
            if (a >= ex.n) return conclure(zone, html, 'faux', `Faux : ${fmt(a)} n'est pas plus petit que ${fmt(ex.n)}`);
            if (b <= ex.n) return conclure(zone, html, 'faux', `Faux : ${fmt(b)} n'est pas plus grand que ${fmt(ex.n)}`);
            if (a !== ex.inf || b !== ex.sup) return conclure(zone, html, 'faux', `Encadrement juste, mais pas ${P.nom} près`);
            conclure(zone, html, 'juste');
        };
        [gauche, droite].forEach(c => c.addEventListener('keydown', e => {
            if (e.key !== 'Enter') return;
            e.stopPropagation();
            if (c === gauche && !droite.value.trim()) droite.focus(); else valider();
        }));
        const ligne = document.createElement('div');
        ligne.className = 'ligne-saisie';
        ligne.append(gauche, lt(), nb, lt(), droite, boutonValider(valider));
        zone.appendChild(ligne);
        gauche.focus();
    },

    arrondir(ex, cont) {
        const zone = creerZone(cont);
        const P = PRECISIONS[ex.p];
        const champ = champNombre();
        const valider = () => {
            if (!champ.value.trim()) return;
            const v = lireNombre(champ.value);
            const html = `${fmt(ex.n)} ≈ ${champ.value.trim()}`;
            if (v === null) return conclure(zone, html, 'neutre', 'Écris un nombre (ex : 7,4)');
            if (v === ex.arrondi) return conclure(zone, html, 'juste');
            if (v === ex.inf || v === ex.sup) return conclure(zone, html, 'faux', `Faux : regarde le chiffre ${P.chiffreSuivant}`);
            if (v === ex.n) return conclure(zone, html, 'faux', `Il faut arrondir ${P.nom}`);
            if (nbDecimales(v) > P.nbDec) return conclure(zone, html, 'faux', `Ce n'est pas un arrondi ${P.nom}`);
            conclure(zone, html, 'faux', 'Faux : encadre d\'abord le nombre');
        };
        champ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); valider(); } });
        const ligne = document.createElement('div');
        ligne.className = 'ligne-saisie';
        const nb = document.createElement('span');
        nb.className = 'nb';
        nb.textContent = `${fmt(ex.n)} ≈`;
        ligne.append(nb, champ, boutonValider(valider));
        zone.appendChild(ligne);
        champ.focus();
    },
};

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
    if (piocheEnCours.length === 0) piocheEnCours = melange(construireBanque());
    return new Exercice(piocheEnCours.shift()());
}

/**
 * Point d'aiguillage central :
 *   - quiz pas encore commencé → rien à afficher.
 *   - quiz terminé → écran de fin.
 *   - sinon → nouvelle question (atelier : illimité, sans comptage).
 */
function demarrerQuestion() {
    if (exercicesActifs.size === 0 && !(etatJeu === 'quiz' && !quizDemarre)) { afficherAucunExercice(); return; }
    if (etatJeu === 'quiz' && !quizDemarre) return;
    if (etatJeu === 'quiz' && questionCount >= NB_QUESTIONS_QUIZ) { showScore(); return; }

    fermerCorrection();
    const cont = document.getElementById("inputContainer");
    if (cont) cont.innerHTML = "";

    const ex = generateRandomExpression();
    exerciceCourant = ex;

    const label = document.createElement('div');
    label.className = 'valeurs-label';
    label.textContent = ex.texteValeursLabel();
    cont.appendChild(label);

    AFFICHAGE[ex.type](ex, cont);

    if (etatJeu === 'quiz') {
        questionCount++;
        updateScoreDisplay();
    }
    setupSkipButton();
}

/**
 * "Renoncer" (ou réponse fausse en quiz) : la question est perdue (pas de
 * point en quiz). La correction s'ouvre dans un overlay ; on peut le fermer
 * pour revoir son travail, puis passer à la suite.
 */
function afficherCorrection() {
    const cont = document.getElementById("inputContainer");
    if (!cont || !exerciceCourant || cont.querySelector('.center-button')) return;

    cont.querySelectorAll('.zone-reponse').forEach(figer);
    createNextBtn(cont, false);

    const ex = exerciceCourant;
    const overlay = document.createElement('div');
    overlay.id = 'overlayCorrection';
    overlay.innerHTML = `
      <div id="correctionCarte" role="dialog" aria-label="Correction">
        <button type="button" id="btnFermerCorrection" aria-label="Fermer">×</button>
        <h2>Correction</h2>
        <p class="corr-consigne"></p>
        <div class="corr-texte">${ex.correction.map(l => `<div class="corr-ligne">${l}</div>`).join('')}</div>
        <div class="corr-actions"><button type="button" id="btnCorrSuivant">Question suivante (Entrée)</button></div>
      </div>`;
    overlay.querySelector('.corr-consigne').textContent = ex.texteValeursLabel()
        + (ex.type === 'ranger' ? ' ' + ex.valeurs.map(v => fmt(v)).join(' ; ')
        : ex.type === 'comparer' ? ` ${ex.xTxt} … ${ex.yTxt}`
        : ex.type === 'encadrer' ? ` … < ${fmt(ex.n)} < …` : '');
    (document.querySelector('main') || document.body).appendChild(overlay);

    const fermer = () => overlay.remove();
    overlay.querySelector('#btnFermerCorrection').onclick = fermer;
    overlay.addEventListener('click', e => { if (e.target === overlay) fermer(); });
    overlay.querySelector('#btnCorrSuivant').onclick = () => {
        const suivant = document.querySelector('.center-button button');
        if (suivant) suivant.click();
    };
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

    const verrouille = etatJeu === 'quiz' && quizDemarre;

    panneau.appendChild(groupePanneau('Exercices', construireToggles(EXERCICES, exercicesActifs, verrouille)));
    const filet = document.createElement('div');
    filet.className = 'panel-filet';
    panneau.appendChild(filet);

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
    if (e.target.tagName === "INPUT") return;
    if (e.key === "Enter") {
        const nextBtn = document.querySelector(".center-button button");
        if (nextBtn) { e.preventDefault(); nextBtn.click(); }
        return;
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
