import { Tirage, rand, shuffle, maxIntrus } from "./Generation.js";
import { ecrituresExactes, piegesNuage } from "./Pieges.js";

/* =========================================================
   MODE NUAGE — un nuage d'écritures, en deux étapes
   1. Une écriture est donnée (en vert) ; l'élève sélectionne
      toutes les autres écritures du même nombre, parmi des
      écritures d'autres nombres (pièges).
   2. Il dit si ce nombre est décimal ou non.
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
    this.etape = "nuage";      // nuage | decimal | fini
    this.bulles = [];
    this.reussi = true;

    this._onClick = () => {
      if (this.modeBouton === "suivant") return this.nouvelExercice();
      if (this.etape === "nuage") this.validerNuage();
    };

    this._onResize = () => this.placerBulles();

    // Entrée (n'importe où dans la page) passe à l'exercice suivant
    // quand le bouton propose "Exercice suivant (Entrée)"
    this._onKeydownPage = e => {
      if (e.key !== "Enter" || e.defaultPrevented) return;
      if (e.target === this.mainBtn || e.target.tagName === "INPUT") return;
      if (document.querySelector("#overlayGuide.ouvert")) return;
      if (this.modeBouton !== "suivant" || this.mainBtn.disabled) return;
      if (this.mainBtn.offsetParent === null) return;   // vue cachée
      e.preventDefault();
      this.nouvelExercice();
    };

  }

  /* =========================
  CYCLE DE VIE
  ========================= */

  init({ quiz = false, onFin = null } = {}) {

    this.quiz = quiz;
    this.onFin = onFin;

    this.score = 0;
    this.total = 0;
    this.tirage = new Tirage();

    this.mainBtn.disabled = false;
    this.mainBtn.addEventListener("click", this._onClick);
    document.addEventListener("keydown", this._onKeydownPage);
    window.addEventListener("resize", this._onResize);

    this.majScore();
    this.nouvelExercice();

  }

  destroy() {

    this.mainBtn.removeEventListener("click", this._onClick);
    document.removeEventListener("keydown", this._onKeydownPage);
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
    this.mainBtn.textContent = mode === "valider" ? "Valider" : "Exercice suivant (Entrée)";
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
      cible = this.tirage.suivant();
      bonnes = ecrituresExactes(cible);
    } while (bonnes.length < 3);

    const donnee = bonnes[rand(0, bonnes.length - 1)];

    this.cible = cible;

    /* pièges : une erreur d'élève chacun (voir Pieges.js),
       les erreurs classiques en premier */

    const dejaVu = new Set(bonnes.map(e => e.string));
    const pieges = [];

    for (const e of piegesNuage(cible)) {
      if (pieges.length >= maxIntrus()) break;
      if (dejaVu.has(e.string)) continue;
      dejaVu.add(e.string);
      pieges.push(e);
    }

    /* construction du nuage */

    const items = [
      { ecriture: donnee, correcte: true, donnee: true },
      ...shuffle([
        ...bonnes.filter(e => e !== donnee).map(e => ({ ecriture: e, correcte: true, donnee: false })),
        ...pieges.map(e => ({ ecriture: e, correcte: false, donnee: false }))
      ])
    ];

    this.zone.innerHTML = `
      <p class="nuage-consigne">Clique sur toutes les autres écritures du nombre en vert, puis sur <b>Valider</b> quand il n'y en a plus.</p>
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
      el.addEventListener("click", () => this.cliquerBulle(el));
    });

  }

  /* crée les bulles et les place dans le nuage */

  ajouterBulles(items, brancher) {

    const nuage = this.zone.querySelector(".nuage-bulles");
    const elements = [];

    for (const item of items) {

      const el = document.createElement("button");
      el.type = "button";
      el.className = "bulle" + (item.donnee ? " donnee" : "");
      el.innerHTML = `<span class="bulle-contenu">\\(${item.ecriture.latex}\\)</span>`;

      brancher(item, el);

      nuage.appendChild(el);
      elements.push(el);
      this.bulles.push({ ...item, el });

    }

    this.largeurCalcul = null;
    this.placerBulles();

    if (window.MathJax) {
      MathJax.typesetPromise(elements).then(() => ajusterContenus(elements));
    } else {
      ajusterContenus(elements);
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

  /* chaque clic est corrigé tout de suite :
     bonne écriture → verte ; mauvaise → rouge, l'exercice est perdu */

  cliquerBulle(el) {

    if (this.etape !== "nuage" || this.modeBouton !== "valider") return;

    const b = this.bulles.find(x => x.el === el);
    if (!b || b.donnee || el.classList.contains("ok")) return;

    if (b.correcte) {
      el.classList.add("ok");
      el.disabled = true;
      this.setFeedback("");
      return;
    }

    this.reussi = false;

    // Atelier : la bulle clignote en rouge puis redevient normale ;
    // rien ne reste marqué, c'est à l'élève de retenir (sinon il
    // suffirait de cliquer les bulles une à une)
    if (!this.quiz) {
      el.classList.add("faux");
      clearTimeout(el._timerFaux);
      el._timerFaux = setTimeout(() => el.classList.remove("faux"), 700);
      this.setFeedback("Faux : cette écriture ne correspond pas au nombre en vert. Continue.", "error");
      return;
    }

    // Quiz : l'erreur reste marquée, le point est perdu, on passe au suivant
    el.classList.add("faux");
    for (const x of this.bulles) x.el.disabled = true;

    this.setFeedback("Faux : cette écriture ne correspond pas au nombre en vert. Point perdu.", "error");
    this.finirExercice();

  }

  /* "Valider" = l'élève pense qu'il n'y en a plus */

  validerNuage() {

    const oubliees = this.bulles.filter(b => b.correcte && !b.donnee && !b.el.classList.contains("ok"));
    const restantes = oubliees.length;

    // Atelier : on dit combien il en reste, l'élève continue
    if (restantes > 0 && !this.quiz) {
      this.setFeedback(
        `Il reste ${restantes} écriture${restantes > 1 ? "s" : ""} à trouver. Continue !`,
        "info"
      );
      return;
    }

    // Quiz : valider trop tôt est une erreur ; on corrige seulement
    // cette erreur (les écritures oubliées en jaune), point perdu
    if (restantes > 0) {

      this.reussi = false;

      for (const b of this.bulles) {
        b.el.disabled = true;
        if (oubliees.includes(b)) b.el.classList.add("oubli");
      }

      this.legendeEl.innerHTML = `
        <span class="bulle ok">trouvée</span>
        <span class="bulle oubli">oubliée</span>
      `;

      this.setFeedback(
        `Il manquait ${restantes} écriture${restantes > 1 ? "s" : ""} (en jaune). Point perdu.`,
        "error"
      );
      this.finirExercice();
      return;

    }

    for (const b of this.bulles) {
      b.el.disabled = true;
      if (!b.correcte) b.el.classList.add("neutre");
    }

    this.setFeedback("Bravo, toutes les écritures sont trouvées !", "success");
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
    const boutons = [...this.questionEl.querySelectorAll("button")];
    const choisi = boutons.find(btn => (btn.dataset.rep === "oui") === repOui);

    if (!ok) {

      // question à deux réponses : "essaie encore" n'aurait pas de sens.
      // Atelier comme Quiz : on donne la bonne réponse avec l'explication
      // et l'exercice se termine (en Quiz, le point est perdu).
      this.reussi = false;
      choisi.classList.add("faux");

      for (const btn of boutons) {
        btn.disabled = true;
        if (btn !== choisi) btn.classList.add("ok");
      }

      const explication = estDecimal
        ? "Ce nombre est décimal : il s'écrit avec un nombre fini de chiffres après la virgule."
        : "Ce nombre n'est pas décimal : son écriture décimale ne s'arrête jamais.";

      this.setFeedback(`Faux. ${explication}${this.quiz ? " Point perdu." : ""}`, "error");
      this.finirExercice();
      return;

    }

    for (const btn of boutons) btn.disabled = true;
    choisi.classList.add("ok");

    this.setFeedback("Bonne réponse.", "success");

    this.finirExercice();

  }

  /* =========================
  RENONCER : exercice suivant, sans point
  ========================= */

  renoncer() {

    // Atelier : Renoncer affiche toute la correction ; un second clic
    // (ou "Exercice suivant") passe au nombre suivant
    if (!this.quiz && this.etape !== "fini") {
      this.corrigerTout();
      return;
    }

    if (this.etape !== "fini") this.total++;
    this.majScore();
    this.nouvelExercice();

  }

  /* =========================
  CORRECTION COMPLETE (Atelier, bouton Renoncer)
  - écritures du nombre pas encore trouvées : en jaune
  - pièges : grisés
  - décimal ou non : la bonne réponse
  ========================= */

  corrigerTout() {

    this.etape = "fini";

    for (const b of this.bulles) {

      b.el.disabled = true;
      if (b.donnee) continue;

      const trouvee = b.el.classList.contains("ok");
      const fausse = b.el.classList.contains("faux");

      if (b.correcte && !trouvee) b.el.classList.add("oubli");
      else if (!b.correcte && !fausse) b.el.classList.add("neutre");

    }

    const estDecimal = this.cible.isDecimal();

    // boutons décimal / non décimal s'ils sont affichés
    for (const btn of this.questionEl.querySelectorAll("button")) {
      btn.disabled = true;
      if ((btn.dataset.rep === "oui") === estDecimal) btn.classList.add("ok");
    }

    this.legendeEl.innerHTML = `
      <span class="bulle ok">trouvée</span>
      <span class="bulle oubli">à trouver</span>
    `;

    const morceaux = ["Correction : les écritures du nombre sont en vert et en jaune."];
    morceaux.push(estDecimal ? "Le nombre est décimal." : "Le nombre n'est pas décimal.");

    this.setFeedback(morceaux.join(" "), "info");

    this.mainBtn.style.display = "";
    this.majBouton("suivant");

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
CALCUL DU NUAGE
Positions (centres, en unités de diamètre = 1) : la première
bulle au centre, les autres en spirale puis écartées les unes
des autres jusqu'à ne plus se chevaucher, avec une légère
attraction vers le centre pour garder une forme de nuage.
========================= */

function calculerNuage(n, D = 104, maxX = 400, ecart = 16) {

  const dist = D + ecart;
  const ANGLE_OR = Math.PI * (3 - Math.sqrt(5));

  // le centre (nombre donné) est fixe
  const pts = [{ x: 0, y: 0 }];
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

  // dernière passe : contre le bord, la largeur bloque les bulles ;
  // on sépare les chevauchements restants uniquement à la verticale
  for (let iter = 0; iter < 300; iter++) {

    let chevauchement = false;

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {

        const iFixe = i < nFixes, jFixe = j < nFixes;
        if (iFixe && jFixe) continue;

        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        if (Math.abs(dx) >= dist || Math.hypot(dx, dy) >= dist) continue;

        chevauchement = true;

        // écart vertical nécessaire pour ne plus se toucher
        const manque = Math.sqrt(dist * dist - dx * dx) - Math.abs(dy) + 0.5;
        const sens = dy >= 0 ? 1 : -1;

        if (iFixe) pts[j].y += sens * manque;
        else if (jFixe) pts[i].y -= sens * manque;
        else {
          pts[i].y -= sens * manque / 2;
          pts[j].y += sens * manque / 2;
        }

      }
    }

    if (!chevauchement) break;

  }

  return pts;

}

/* =========================
AJUSTEMENT DU CONTENU
Tous les disques ont la même taille, et toutes les écritures la
même taille de texte : on cherche l'échelle qui fait tenir la plus
longue écriture dans son cercle (diagonale ≤ 85 % du diamètre),
puis on applique cette même échelle à tous les disques.
========================= */

function ajusterContenus(bulles) {

  const contenus = bulles
    .map(bulle => ({ bulle, contenu: bulle.querySelector(".bulle-contenu") }))
    .filter(x => x.contenu);

  if (!contenus.length) return;

  // échelle maximale possible pour chaque écriture ; on garde la plus petite
  let echelle = 1.4;

  for (const { bulle, contenu } of contenus) {
    const diametre = bulle.clientWidth;
    const diagonale = Math.hypot(contenu.offsetWidth, contenu.offsetHeight);
    if (diametre && diagonale) echelle = Math.min(echelle, (0.85 * diametre) / diagonale);
  }

  for (const { contenu } of contenus) {
    contenu.style.transform = `scale(${echelle.toFixed(3)})`;
  }

}
