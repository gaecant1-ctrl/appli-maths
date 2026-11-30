import { Ecriture } from "./Ecriture.js";
import { Tirage, genererOptions } from "./Generation.js";
import { Carte } from "./Carte.js";

/* =========================================================
   MODE CARTES — cartes à compléter, rangées en deux colonnes
   (Fraction / Le nombre est décimal ou non)
========================================================= */

export class ModeCartes {

  constructor({ zone, feedback, exerciceZone, scoreZone, mainBtn }) {

    this.zone = zone;
    this.feedback = feedback;
    this.exerciceZone = exerciceZone;
    this.scoreZone = scoreZone;
    this.mainBtn = mainBtn;

    this.MAX_EXERCICES = 10;

    this.nombre = null;
    this.ecritures = null;
    this.ecrituresDemandees = null;
    this.donnee = null;

    this.cartes = [];

    this.score = 0;
    this.total = 0;
    this.exerciceValide = false;
    this.modeBouton = "correction";

    this._onClick = () => this._handleClick();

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
  FEEDBACK
  ========================= */

  setFeedback(texte, type = "") {

    this.feedback.textContent = texte;
    this.feedback.className = "cartes-feedback" + (type ? ` ${type}` : "");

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

    this.majScore();
    this.nouvelExercice();

  }

  destroy() {

    this.mainBtn.removeEventListener("click", this._onClick);
    document.removeEventListener("keydown", this._onKeydownPage);
    this.mainBtn.style.display = "";

  }

  _handleClick() {

    if (this.modeBouton === "correction") {

      this.corriger();
      this.majBouton("suivant");

    } else if (this.modeBouton === "suivant") {

      this.nouvelExercice();

    }

  }

  /* =========================
  BOUTON PRINCIPAL
  ========================= */

  majBouton(mode) {

    this.modeBouton = mode;

    if (mode === "correction") {
      this.mainBtn.textContent = "Correction";
      this.mainBtn.classList.remove("is-suivant");
      // pas de correction globale : en Atelier les erreurs sont seulement
      // signalées, en Quiz seule la carte fausse est corrigée.
      // Pour abandonner une question : "Renoncer" dans le panneau.
      this.mainBtn.style.display = "none";
    }

    if (mode === "suivant") {
      this.mainBtn.textContent = "Exercice suivant (Entrée)";
      this.mainBtn.classList.add("is-suivant");
      this.mainBtn.style.display = "";
    }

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

    this.majBouton("correction");

    this.exerciceValide = false;
    this.setFeedback("");
    this.zone.innerHTML = "";
    this.cartes = [];

    if (this.exerciceZone) {
      this.exerciceZone.textContent = `Exercice ${this.total + 1} / ${this.MAX_EXERCICES}`;
    }

    /* génération nombre */

    this.nombre = this.tirage.suivant();

    /* écritures possibles */

    const optionsExercice = genererOptions();

    this.ecritures = Ecriture.genererTout(this.nombre, optionsExercice);

    /* choisir écriture donnée */

    this.donnee =
      this.ecritures[Math.floor(Math.random() * this.ecritures.length)];

    // si le nombre n'est pas décimal, les écritures de la colonne décimale
    // sont des arrondis : on ne peut pas les donner au départ
    if (this.donnee.type === "decimal" && this.donnee.statut !== "exact") {

      const rationnelles = this.ecritures.filter(e => e.type === "rationnel");

      this.donnee =
        rationnelles[Math.floor(Math.random() * rationnelles.length)];

    }

    /* écritures demandées */

    this.ecrituresDemandees =
      this.ecritures.filter(e => e !== this.donnee);

    /* construction interface */

    let titreDecimal;

    if (this.nombre.isDecimal()) {
      titreDecimal = "Le nombre est décimal";
    } else {
      titreDecimal = "Le nombre n'est pas décimal";
    }

    this.zone.innerHTML = `
<div class="resultats">

<div class="col rationnel">
<h2>Fraction</h2>
<div class="zone-cartes rationnel-zone"></div>
</div>

<div class="col decimal">
<h2>${titreDecimal}</h2>
<div class="zone-cartes decimal-zone"></div>
</div>

</div>
`;

    const rationnelZone = this.zone.querySelector(".rationnel-zone");
    const decimalZone = this.zone.querySelector(".decimal-zone");

    /* carte donnée */

    const carteDonnee = new Carte(this.donnee);

    const zoneDonnee =
      this.donnee.type === "rationnel" ? rationnelZone : decimalZone;

    carteDonnee.renderInto(zoneDonnee, "domino");

    this.cartes.push(carteDonnee);

    /* cartes input */

    this.ecrituresDemandees.forEach(e => {

      const carte = new Carte(e);

      const target = e.type === "rationnel" ? rationnelZone : decimalZone;

      carte.renderInto(target, "dominoInput");
      carte.renderInput(this.feedback, {
        corrigerErreur: this.quiz,
        onErreur: () => this.terminerSurErreur(),
        onJuste: () => this.verifierExercice()
      });

      this.cartes.push(carte);

    });

    /* focus premier input */

    const firstInput = this.zone.querySelector(".domino-input-field");

    if (firstInput) firstInput.focus();

    if (window.MathJax) {
      MathJax.typesetPromise();
    }

  }

  /* =========================
  RENONCER : exercice suivant, sans point
  ========================= */

  renoncer() {

    // Atelier : Renoncer affiche toute la correction ; un second clic
    // (ou "Exercice suivant") passe au nombre suivant
    if (!this.quiz && !this.exerciceValide) {
      this.corriger();
      this.majBouton("suivant");
      return;
    }

    if (!this.exerciceValide) {
      this.exerciceValide = true;
      this.total++;
    }

    this.majScore();
    this.nouvelExercice();

  }

  /* =========================
  QUIZ : PREMIERE ERREUR
  la carte fausse est corrigée (par Carte.js), les autres
  ne le sont pas ; le point est perdu, on passe au nombre suivant
  ========================= */

  terminerSurErreur() {

    if (this.exerciceValide) return;

    this.exerciceValide = true;
    this.total++;
    this.majScore();

    for (const input of this.zone.querySelectorAll(".domino-input-field")) {
      input.disabled = true;
    }

    this.majBouton("suivant");
    this.mainBtn.focus();

  }

  /* =========================
  EXERCICE REUSSI ?
  ========================= */

  exerciceReussi() {

    const inputs = this.cartes.filter(c => c.state === "input" || c.state === "true");

    return inputs.every(c => c.state === "true");

  }

  /* =========================
  EXERCICE TERMINE ?
  appelé par chaque carte quand sa réponse est juste
  ========================= */

  verifierExercice() {

    if (this.exerciceValide) return;

    const reussi = this.exerciceReussi();

    if (reussi) {

      this.exerciceValide = true;
      this.total++;

      // en Quiz, une seule erreur pendant l'exercice fait perdre le point
      const sansErreur = !this.cartes.some(c => c.aEuErreur);

      if (sansErreur || !this.quiz) {
        if (sansErreur) this.score++;
        this.setFeedback("Exercice réussi !", "success");
      } else {
        this.setFeedback("Exercice terminé, mais avec une erreur : pas de point pour cette question.", "error");
      }

      this.majBouton("suivant");

      this.majScore();

    }

  }

  /* =========================
  CORRECTION
  ========================= */

  corriger() {

    if (!this.exerciceValide) {
      this.total++;
      this.majScore();
      this.exerciceValide = true;
    }

    this.cartes.forEach(c => {

      if (c.state === "input" || c.state === "false") {

        const container = c.el.querySelector(".domino-input-field");

        if (!container) return;

        const span = document.createElement("span");

        span.className = "domino-result revele";

        span.innerHTML = `\\(${c.data.latex}\\)`;

        container.replaceWith(span);

        if (window.MathJax) {
          MathJax.typesetPromise([span]);
        }

        c.state = "true";

      }

    });

    this.setFeedback("Correction affichée : les réponses attendues sont en orange.", "info");

  }

}
