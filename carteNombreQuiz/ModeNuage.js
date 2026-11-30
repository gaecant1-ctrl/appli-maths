import { Nombre } from "./Nombre.js";
import { Ecriture } from "./Ecriture.js";

/* =========================================================
   MODE NUAGE — un nuage d'écritures, en trois étapes
   1. Une écriture est donnée (en vert) ; l'élève sélectionne
      toutes les autres écritures du même nombre, parmi des
      écritures d'autres nombres (pièges).
   2. Il dit si ce nombre est décimal ou non.
   3. S'il n'est pas décimal : de nouvelles bulles (valeurs
      approchées) entrent dans le nuage ; il sélectionne un
      arrondi, colorié en magenta.
========================================================= */

export class ModeNuage {

  constructor({ zone, feedback, exerciceZone, scoreZone, mainBtn }) {

    this.zone = zone;
    this.feedback = feedback;
    this.exerciceZone = exerciceZone;
    this.scoreZone = scoreZone;
    this.mainBtn = mainBtn;

    this.MAX_EXERCICES = 10;

    this.score = 0;
    this.total = 0;
    this.modeBouton = "valider";
    this.etape = "nuage";      // nuage | decimal | arrondi | fini
    this.bulles = [];
    this.reussi = true;

    this._onClick = () => {
      if (this.modeBouton === "suivant") return this.nouvelExercice();
      if (this.etape === "nuage") this.validerNuage();
      else if (this.etape === "arrondi") this.validerArrondi();
    };

    this._onResize = () => this.placerBulles();

  }

  /* =========================
  CYCLE DE VIE
  ========================= */

  init({ quiz = false, onFin = null } = {}) {

    this.quiz = quiz;
    this.onFin = onFin;

    this.score = 0;
    this.total = 0;

    this.mainBtn.disabled = false;
    this.mainBtn.addEventListener("click", this._onClick);
    window.addEventListener("resize", this._onResize);

    this.majScore();
    this.nouvelExercice();

  }

  destroy() {

    this.mainBtn.removeEventListener("click", this._onClick);
    window.removeEventListener("resize", this._onResize);

  }

  /* =========================
  OUTILS
  ========================= */

  setFeedback(texte, type = "") {
    this.feedback.textContent = texte;
    this.feedback.className = "cartes-feedback" + (type ? ` ${type}` : "");
  }

  majBouton(mode) {
    this.modeBouton = mode;
    this.mainBtn.textContent = mode === "valider" ? "Valider" : "Exercice suivant";
    this.mainBtn.classList.toggle("is-suivant", mode === "suivant");
  }

  majScore() {
    this.scoreZone.textContent = `Score : ${this.score} / ${this.total}`;
  }

  /* =========================
  NOUVEL EXERCICE
  ========================= */

  nouvelExercice() {

    if (this.quiz && this.total >= this.MAX_EXERCICES) {
      this.onFin?.(this.score, this.total);
      return;
    }

    this.majBouton("valider");
    this.mainBtn.style.display = "";
    this.setFeedback("");
    this.etape = "nuage";
    this.reussi = true;
    this.exerciceZone.textContent = `Exercice ${this.total + 1} / ${this.MAX_EXERCICES}`;

    /* nombre cible et ses écritures exactes */

    let cible, bonnes;

    do {
      cible = genererNombre();
      bonnes = ecrituresExactes(cible);
    } while (bonnes.length < 3);

    const donnee = bonnes[rand(0, bonnes.length - 1)];

    this.cible = cible;

    /* pièges : écritures d'autres nombres proches */

    const dejaVu = new Set(bonnes.map(e => e.string));
    const pieges = [];

    // erreurs classiques d'élèves, toujours présentes (3,8 ≠ 3 + 1/8)
    for (const e of piegesClassiques(cible)) {
      if (dejaVu.has(e.string)) continue;
      dejaVu.add(e.string);
      pieges.push(e);
    }

    for (const n of shuffle(nombresPieges(cible))) {

      if (pieges.length >= 7) break;

      const ecr = shuffle(ecrituresExactes(n, { avecDenominateur: false })).slice(0, rand(1, 2));

      for (const e of ecr) {
        if (dejaVu.has(e.string)) continue;
        dejaVu.add(e.string);
        pieges.push(e);
      }

    }

    /* construction du nuage */

    const items = [
      { ecriture: donnee, correcte: true, donnee: true },
      ...shuffle([
        ...bonnes.filter(e => e !== donnee).map(e => ({ ecriture: e, correcte: true, donnee: false })),
        ...pieges.slice(0, 7).map(e => ({ ecriture: e, correcte: false, donnee: false }))
      ])
    ];

    this.zone.innerHTML = `
      <p class="nuage-consigne">Sélectionne toutes les autres écritures du nombre en vert.</p>
      <div class="nuage-bulles"></div>
      <div class="nuage-legende"></div>
      <div class="nuage-question"></div>
    `;

    this.consigneEl = this.zone.querySelector(".nuage-consigne");
    this.legendeEl = this.zone.querySelector(".nuage-legende");
    this.questionEl = this.zone.querySelector(".nuage-question");

    this.bulles = [];
    this.positions = [];
    this.largeurCalcul = null;

    this.ajouterBulles(items, (item, el) => {
      if (item.donnee) {
        el.disabled = true;
        return;
      }
      el.addEventListener("click", () => {
        if (this.etape !== "nuage" || this.modeBouton !== "valider") return;
        el.classList.toggle("selected");
      });
    });

  }

  /* crée les bulles, les place dans le nuage (les anciennes restent fixes) */

  ajouterBulles(items, brancher) {

    const nuage = this.zone.querySelector(".nuage-bulles");
    const nouvelles = [];

    for (const item of items) {

      const el = document.createElement("button");
      el.type = "button";
      el.className = "bulle" + (item.donnee ? " donnee" : "") + (item.nouvelle ? " entree" : "");
      el.innerHTML = `<span class="bulle-contenu">\\(${item.ecriture.latex}\\)</span>`;

      brancher(item, el);

      nuage.appendChild(el);
      nouvelles.push(el);
      this.bulles.push({ ...item, el });

    }

    const W = nuage.clientWidth;
    const D = this.bulles[0].el.offsetWidth || 104;

    if (this.largeurCalcul === W && this.positions.length) {
      // on garde les positions existantes, on ajoute autour
      this.positions = calculerNuage(this.bulles.length, D, W / 2 - 16 - D / 2, this.positions);
    } else {
      this.largeurCalcul = null;
    }

    this.placerBulles();

    if (window.MathJax) {
      MathJax.typesetPromise(nouvelles).then(() => ajusterContenus(nouvelles));
    } else {
      ajusterContenus(nouvelles);
    }

  }

  /* =========================
  PLACEMENT DANS LE NUAGE
  ========================= */

  placerBulles() {

    const nuage = this.zone.querySelector(".nuage-bulles");
    if (!nuage || !this.bulles.length) return;

    const D = this.bulles[0].el.offsetWidth || 104;
    const W = nuage.clientWidth;
    const MARGE = 16;

    // recalcul seulement si la largeur disponible a changé
    if (this.largeurCalcul !== W) {
      this.largeurCalcul = W;
      this.positions = calculerNuage(this.bulles.length, D, W / 2 - MARGE - D / 2);
    }

    const ys = this.positions.map(p => p.y);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    nuage.style.height = `${maxY - minY + D + 2 * MARGE}px`;

    this.bulles.forEach((b, i) => {
      const p = this.positions[i];
      b.el.style.left = `${W / 2 + p.x - D / 2}px`;
      b.el.style.top = `${p.y - minY + MARGE}px`;
    });

  }

  /* =========================
  ETAPE 1 — VALIDATION DU NUAGE
  ========================= */

  validerNuage() {

    let bonnes = 0, erreurs = 0, oublis = 0;

    for (const b of this.bulles) {

      if (b.donnee) continue;

      const choisie = b.el.classList.contains("selected");
      b.el.classList.remove("selected");

      if (choisie && b.correcte) { b.el.classList.add("ok"); bonnes++; }
      else if (choisie && !b.correcte) { b.el.classList.add("faux"); erreurs++; }
      else if (!choisie && b.correcte) { b.el.classList.add("oubli"); oublis++; }
      else b.el.classList.add("neutre");

    }

    this.legendeEl.innerHTML = `
      <span class="bulle ok">trouvée</span>
      <span class="bulle faux">erreur</span>
      <span class="bulle oubli">oubliée</span>
    `;

    if (erreurs === 0 && oublis === 0) {
      this.setFeedback("Parfait ! Toutes les écritures sont trouvées.", "success");
    } else {
      this.reussi = false;
      const morceaux = [];
      morceaux.push(`${bonnes} trouvée${bonnes > 1 ? "s" : ""}`);
      if (erreurs) morceaux.push(`${erreurs} erreur${erreurs > 1 ? "s" : ""}`);
      if (oublis) morceaux.push(`${oublis} oubli${oublis > 1 ? "s" : ""}`);
      this.setFeedback(morceaux.join(" · "), "error");
    }

    this.poserQuestionDecimal();

  }

  /* =========================
  ETAPE 2 — DECIMAL OU NON ?
  ========================= */

  poserQuestionDecimal() {

    this.etape = "decimal";
    this.mainBtn.style.display = "none";

    this.questionEl.innerHTML = `
      <p>Le nombre en vert est-il un nombre décimal ?</p>
      <div class="nuage-choix">
        <button type="button" data-rep="oui">Décimal</button>
        <button type="button" data-rep="non">Non décimal</button>
      </div>
    `;

    for (const btn of this.questionEl.querySelectorAll("button")) {
      btn.addEventListener("click", () => this.repondreDecimal(btn.dataset.rep === "oui"));
    }

  }

  repondreDecimal(repOui) {

    if (this.etape !== "decimal") return;

    const estDecimal = this.cible.isDecimal();
    const ok = repOui === estDecimal;

    for (const btn of this.questionEl.querySelectorAll("button")) {
      btn.disabled = true;
      const estBonne = (btn.dataset.rep === "oui") === estDecimal;
      if (estBonne) btn.classList.add("ok");
      else if ((btn.dataset.rep === "oui") === repOui) btn.classList.add("faux");
    }

    if (!ok) this.reussi = false;

    const explication = estDecimal
      ? "Ce nombre est décimal : il s'écrit avec un nombre fini de chiffres après la virgule."
      : "Ce nombre n'est pas décimal : son écriture décimale ne s'arrête jamais.";

    this.setFeedback((ok ? "Bonne réponse. " : "Non. ") + explication, ok ? "success" : "error");

    if (estDecimal) this.finirExercice();
    else this.demanderArrondi();

  }

  /* =========================
  ETAPE 3 — CHOISIR UN ARRONDI
  ========================= */

  demanderArrondi() {

    this.etape = "arrondi";

    const { demande, items: approchees } = valeursApprochees(this.cible);
    this.precisionDemandee = demande;

    this.consigneEl.innerHTML = `Ce nombre n'est pas décimal : sélectionne son <strong class="txt-magenta">arrondi ${demande.nom}</strong> parmi les nouvelles bulles.`;

    // les bulles de l'étape 1 ne sont plus cliquables
    for (const b of this.bulles) b.el.disabled = true;

    const deja = new Set(this.bulles.map(b => b.ecriture.string));
    const items = approchees
      .filter(v => !deja.has(v.ecriture.string))
      .map(v => ({ ...v, nouvelle: true }));

    this.ajouterBulles(items, (item, el) => {
      el.addEventListener("click", () => {
        if (this.etape !== "arrondi" || this.modeBouton !== "valider") return;
        for (const b of this.bulles) b.el.classList.remove("selected-arrondi");
        el.classList.add("selected-arrondi");
      });
    });

    this.mainBtn.style.display = "";
    this.majBouton("valider");

  }

  validerArrondi() {

    const choisie = this.bulles.find(b => b.el.classList.contains("selected-arrondi"));

    if (!choisie) {
      this.setFeedback("Sélectionne une bulle avant de valider.", "info");
      return;
    }

    for (const b of this.bulles) {
      if (!b.nouvelle) continue;
      b.el.classList.remove("selected-arrondi", "entree");
      b.el.disabled = true;
      if (b.arrondi) b.el.classList.add("arrondi");
      else if (b === choisie) b.el.classList.add("faux");
      else b.el.classList.add("neutre");
    }

    this.legendeEl.insertAdjacentHTML("beforeend", `<span class="bulle arrondi">arrondi</span>`);

    const demande = this.precisionDemandee.nom;

    if (choisie.arrondi) {
      this.setFeedback(`Oui, c'est l'arrondi ${demande}.`, "success");
    } else {
      this.reussi = false;
      const raison = choisie.sens === "arrondi"
        ? `c'est l'arrondi ${choisie.prec.nom}, pas ${demande}`
        : `c'est une valeur approchée ${choisie.prec.nom}, mais pas l'arrondi`;
      this.setFeedback(`Non : ${raison}. L'arrondi ${demande} est en magenta.`, "error");
    }

    this.finirExercice();

  }

  /* =========================
  RENONCER : exercice suivant, sans point
  ========================= */

  renoncer() {

    if (this.etape !== "fini") this.total++;
    this.majScore();
    this.nouvelExercice();

  }

  /* =========================
  FIN D'EXERCICE
  ========================= */

  finirExercice() {

    this.etape = "fini";
    this.total++;
    if (this.reussi) this.score++;
    this.majScore();

    this.mainBtn.style.display = "";
    this.majBouton("suivant");

  }

}

/* =========================
GENERATION
========================= */

function genererNombre() {

  const b = rand(2, 11);
  let a = rand(1, b - 1);

  if (Math.random() < 0.5) a += rand(1, 3) * b;

  return Nombre.fromParts(a, b).simplify();

}

/* toutes les écritures exactes (sans doublon) d'un nombre */

function ecrituresExactes(nombre, { avecDenominateur = true } = {}) {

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
  if (avecDenominateur) {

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

  }

  return res;

}

/* écriture mixte "e + r/den" sans simplifier r/den
   (rien si le nombre est < 1, entier, ou si r/den est déjà irréductible) */

function mixteNonSimplifiee(num, den) {

  const e = Math.floor(num / den);
  const r = num % den;

  if (e === 0 || r === 0 || pgcd(r, den) === 1) return null;

  return {
    string: `${e}+${r}/${den}`,
    latex: `${e}+\\dfrac{${r}}{${den}}`,
    statut: "exact"
  };

}

function pgcd(x, y) {
  while (y) [x, y] = [y, x % y];
  return x;
}

/* valeurs approchées d'un nombre non décimal.
   Une précision est demandée ; une seule bulle est correcte
   (l'arrondi à cette précision). Pièges : la valeur approchée
   dans l'autre sens, et des arrondis à d'autres précisions.
   On reste dans la même famille (décimal ou pourcentage). */

const PRECISIONS = [
  { k: 1, pct: false, nom: "au dixième" },
  { k: 2, pct: false, nom: "au centième" },
  { k: 3, pct: false, nom: "au millième" },
  { k: 2, pct: true, nom: "au pourcent" },
  { k: 3, pct: true, nom: "au dixième de pourcent" }
];

function valeursApprochees(nombre) {

  const { a: p, b: q } = nombre.valeurNum;

  const demande = PRECISIONS[rand(0, PRECISIONS.length - 1)];
  const autres = shuffle(PRECISIONS.filter(x => x !== demande && x.pct === demande.pct));

  const fabriquer = (prec, sens) => {

    const x = p * 10 ** prec.k / q;
    const arr = Math.round(x);
    const N = sens === "arrondi" ? arr : (arr === Math.floor(x) ? Math.ceil(x) : Math.floor(x));

    const decimales = prec.pct ? prec.k - 2 : prec.k;
    const str = formaterEntierDecale(N, decimales) + (prec.pct ? "%" : "");

    return {
      ecriture: { string: str, latex: prec.pct ? str.replace("%", "\\%") : str },
      correcte: false,
      donnee: false,
      arrondi: sens === "arrondi" && prec === demande,
      sens,
      prec
    };

  };

  const pieges = [fabriquer(demande, "autre")];

  for (const prec of autres) pieges.push(fabriquer(prec, "arrondi"));
  for (const prec of autres) pieges.push(fabriquer(prec, "autre"));

  return {
    demande,
    items: shuffle([fabriquer(demande, "arrondi"), ...pieges.slice(0, 3)])
  };

}

/* 1234 avec 2 décimales → "12.34" (zéros conservés : 0.60) */

function formaterEntierDecale(N, decimales) {
  if (decimales <= 0) return String(N);
  const s = String(N).padStart(decimales + 1, "0");
  return `${s.slice(0, -decimales)}.${s.slice(-decimales)}`;
}

/* erreurs classiques : confondre les chiffres après la virgule
   avec un dénominateur, et inversement.
     3,8  → 3 + 1/8      0,4  → 1/4      0,25 → 1/25
     3 + 1/8 → 3,8       1/4  → 0,4
   On vérifie que le piège n'est pas égal au nombre. */

function piegesClassiques(cible) {

  const { a, b } = cible.valeurNum;
  const res = [];

  const ajouter = (string, latex, pa, pb) => {
    if (pa * b === a * pb) return;   // égal au nombre : pas un piège
    res.push({ string, latex, statut: "exact" });
  };

  const e = Math.floor(a / b);

  // décimal avec 1 ou 2 chiffres après la virgule → e + 1/(chiffres)
  if (cible.isDecimal() && b !== 1) {
    const dec = cible.getValDec(12, false);
    const chiffres = dec.split(".")[1];
    if (chiffres && chiffres.length <= 2) {
      const d = Number(chiffres);
      if (d >= 2) {
        if (e === 0) ajouter(`1/${d}`, `\\dfrac{1}{${d}}`, 1, d);
        else ajouter(`${e}+1/${d}`, `${e}+\\dfrac{1}{${d}}`, e * d + 1, d);
      }
    }
  }

  // e + 1/q (ou 1/q) → e,q
  const r = a - e * b;
  if (r === 1 && b >= 2 && b <= 99) {
    const den = b < 10 ? 10 : 100;
    const str = `${e}.${String(b).padStart(String(den).length - 1, "0")}`;
    ajouter(str, str, e * den + b, den);
  }

  return res;

}

/* nombres "proches" pour fabriquer des pièges */

function nombresPieges(cible) {

  const { a: p, b: q } = cible.valeurNum;
  const candidats = [];

  const essayer = (a, b) => {
    if (a <= 0 || b <= 0) return;
    const n = Nombre.fromParts(a, b).simplify();
    if (n.equalExact(cible)) return;
    if (candidats.some(c => c.equalExact(n))) return;
    candidats.push(n);
  };

  essayer(p + 1, q);
  essayer(p - 1, q);
  essayer(p, q + 1);
  if (q > 2) essayer(p, q - 1);
  essayer(q, p);

  // pièges "chiffres collés" : 3/4 → 3,4 ou 0,34
  if (p < 10 && q < 10) {
    essayer(p * 10 + q, 10);
    essayer(p * 10 + q, 100);
  }

  // écart d'un facteur 10
  essayer(p * 10, q);
  essayer(p, q * 10);

  return candidats;

}

/* =========================
CALCUL DU NUAGE
Positions (centres, en unités de diamètre = 1) : la première
bulle au centre, les autres en spirale puis écartées les unes
des autres jusqu'à ne plus se chevaucher, avec une légère
attraction vers le centre pour garder une forme de nuage.
========================= */

function calculerNuage(n, D = 104, maxX = 400, fixes = null, ecart = 16) {

  const dist = D + ecart;
  const ANGLE_OR = Math.PI * (3 - Math.sqrt(5));

  // points déjà placés : ils ne bougent plus (sinon seul le centre est fixe)
  const pts = fixes ? fixes.map(p => ({ ...p })) : [{ x: 0, y: 0 }];
  const nFixes = pts.length;

  for (let i = pts.length; i < n; i++) {
    const r = dist * 0.75 * Math.sqrt(i + 0.5);
    const a = i * ANGLE_OR + Math.random() * 0.6;
    pts.push({ x: r * Math.cos(a) * 1.5, y: r * Math.sin(a) * 0.75 });
  }

  for (let iter = 0; iter < 300; iter++) {

    // attraction douce vers le centre (ellipse aplatie)
    for (let i = nFixes; i < n; i++) {
      pts[i].x *= 0.995;
      pts[i].y *= 0.98;
    }

    // répulsion : aucune bulle ne se chevauche
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {

        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        const d = Math.hypot(dx, dy) || 0.01;

        if (d >= dist) continue;

        const pousse = (dist - d) / 2;
        const ux = dx / d, uy = dy / d;

        const iFixe = i < nFixes, jFixe = j < nFixes;

        if (iFixe && jFixe) continue;

        if (iFixe) {
          pts[j].x += ux * pousse * 2;
          pts[j].y += uy * pousse * 2;
        } else if (jFixe) {
          pts[i].x -= ux * pousse * 2;
          pts[i].y -= uy * pousse * 2;
        } else {
          pts[i].x -= ux * pousse;
          pts[i].y -= uy * pousse;
          pts[j].x += ux * pousse;
          pts[j].y += uy * pousse;
        }

      }
    }

    // le nuage reste dans la largeur disponible
    for (let i = nFixes; i < n; i++) {
      pts[i].x = Math.max(-maxX, Math.min(maxX, pts[i].x));
    }

  }

  return pts;

}

/* =========================
AJUSTEMENT DU CONTENU
Tous les disques ont la même taille : on réduit le contenu
pour qu'il tienne dans le cercle (sa diagonale ≤ 85 % du diamètre).
========================= */

function ajusterContenus(bulles) {

  for (const bulle of bulles) {

    const contenu = bulle.querySelector(".bulle-contenu");
    if (!contenu) continue;

    contenu.style.transform = "";

    const diametre = bulle.clientWidth;
    const { offsetWidth: w, offsetHeight: h } = contenu;
    const diagonale = Math.hypot(w, h);

    const echelle = Math.min(1.4, (0.85 * diametre) / diagonale);

    contenu.style.transform = `scale(${echelle.toFixed(3)})`;

  }

}

/* =========================
OUTILS
========================= */

function rand(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function shuffle(tab) {
  const t = [...tab];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}
