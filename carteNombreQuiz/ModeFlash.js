import { Nombre } from "./Nombre.js";
import { Ecriture } from "./Ecriture.js";
import { genererConsigne } from "./Consigne.js";
import { Tirage, genererOptions, rand } from "./Generation.js";

/* =========================================================
   MODE FLASH — une écriture à la fois
========================================================= */

export class ModeFlash {

  constructor({ donneeZone, consigneZone, feedback, input, exerciceZone, scoreZone, mainBtn }) {

    this.donneeZone = donneeZone;
    this.consigneZone = consigneZone;
    this.feedback = feedback;
    this.input = input;
    this.exerciceZone = exerciceZone;
    this.scoreZone = scoreZone;
    this.mainBtn = mainBtn;

    this.MAX_QUESTIONS = 10;

    this.score = 0;
    this.total = 0;
    this.questionCourante = null;
    this.modeBouton = "valider";
    this.etat = "attente";

    this._onClick = () => {
      if (this.modeBouton === "valider") {
        this.valider();
      } else {
        this.nouvelleQuestion();
      }
    };

    this._onKeydown = e => {
      if (e.key === "Enter") {
        e.preventDefault();
        this._onClick();
      }
    };

    // l'élève modifie sa réponse : le champ n'est plus rouge
    this._onInput = () => {
      if (this.etat !== "attente") return;
      this.input.classList.remove("incorrect");
    };

    // après la correction, le champ est désactivé : Entrée (n'importe où
    // dans la page) passe à la question suivante
    this._onKeydownPage = e => {
      if (e.key !== "Enter" || e.defaultPrevented) return;
      if (e.target === this.input || e.target === this.mainBtn) return;
      if (this.modeBouton !== "suivant" || this.mainBtn.disabled) return;
      e.preventDefault();
      this.nouvelleQuestion();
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
    this.input.disabled = false;
    this.input.style.display = "";

    this.mainBtn.addEventListener("click", this._onClick);
    this.input.addEventListener("keydown", this._onKeydown);
    this.input.addEventListener("input", this._onInput);
    document.addEventListener("keydown", this._onKeydownPage);

    this.majScore();
    this.nouvelleQuestion();

  }

  destroy() {

    this.mainBtn.removeEventListener("click", this._onClick);
    this.input.removeEventListener("keydown", this._onKeydown);
    this.input.removeEventListener("input", this._onInput);
    document.removeEventListener("keydown", this._onKeydownPage);

  }

  /* =========================
  OUTILS
  ========================= */

  majBouton(mode) {
    this.modeBouton = mode;
    this.mainBtn.textContent = mode === "valider" ? "Valider" : "Question suivante (Entrée)";
    this.mainBtn.classList.toggle("is-suivant", mode === "suivant");
  }

  majScore() {
    this.scoreZone.textContent = `Score : ${this.score} / ${this.total}`;
  }

  majEntete() {
    this.exerciceZone.textContent = `Question ${this.total + 1} / ${this.MAX_QUESTIONS}`;
  }

  /* =========================
  NOUVELLE QUESTION
  ========================= */

  nouvelleQuestion() {

    if (this.quiz && this.total >= this.MAX_QUESTIONS) {

      this.onFin?.(this.score, this.total);

      return;

    }

    this.majEntete();
    this.majBouton("valider");

    this.etat = "attente";
    this.feedback.textContent = "";
    this.feedback.className = "flash-feedback";
    this.input.value = "";
    this.input.disabled = false;
    this.input.classList.remove("correct", "incorrect");

    const optionsExercice = genererOptions();

    const nombre = this.tirage.suivant();

    const ecritures = Ecriture.genererTout(nombre, optionsExercice);

    const donneeEcriture = ecritures.find(e => e.forme === "decimal" && e.statut === "exact")
      ?? ecritures.find(e => e.forme === "fractionSimp");

    const candidates = ecritures.filter(e => e !== donneeEcriture && e.string !== donneeEcriture.string);

    if (candidates.length === 0) {
      this.nouvelleQuestion();
      return;
    }

    const ecritureDemandee = candidates[rand(0, candidates.length - 1)];

    this.questionCourante = { nombre, ecritureDemandee };

    this.donneeZone.innerHTML = `$$${donneeEcriture.latex}$$`;

    this.consigneZone.innerHTML = genererConsigne(ecritureDemandee, donneeEcriture.latex);

    if (window.MathJax) {
      MathJax.typesetPromise([this.donneeZone, this.consigneZone]);
    }

    this.input.focus();

  }

  /* =========================
  RENONCER : question suivante, sans point
  ========================= */

  renoncer() {

    // Atelier : Renoncer affiche la réponse ; un second clic passe à la suite
    if (!this.quiz && this.etat === "attente") {

      this.etat = "revele";
      this.feedback.innerHTML = `Réponse attendue : $${this.questionCourante.ecritureDemandee.latex}$`;
      this.feedback.className = "flash-feedback info";
      this.input.disabled = true;
      this.majBouton("suivant");

      if (window.MathJax) MathJax.typesetPromise([this.feedback]);

      return;

    }

    if (this.etat === "attente") this.total++;
    this.majScore();
    this.nouvelleQuestion();

  }

  /* =========================
  VALIDATION
  ========================= */

  valider() {

    if (this.etat !== "attente") return;

    const txt = this.input.value.trim().replace(",", ".");

    if (txt === "") return;

    const nb = new Nombre(txt);

    if (nb.statut !== "valide") {

      this.feedback.textContent = "❓ Écriture incorrecte";
      this.feedback.className = "flash-feedback incorrect";
      this.input.classList.add("incorrect");

      return;

    }

    const { ecritureDemandee } = this.questionCourante;

    const verdict = ecritureDemandee.verifier(txt);
    const ok = verdict === "ok";

    // Atelier : on signale l'erreur sans donner la réponse, l'élève réessaie
    if (!ok && !this.quiz) {

      this.feedback.textContent = verdict === "forme"
        ? "❌ La valeur est juste, mais ce n'est pas l'écriture demandée. Essaie encore."
        : "❌ Faux, essaie encore.";
      this.feedback.className = "flash-feedback incorrect";
      this.input.classList.add("incorrect");
      this.input.select();

      return;

    }

    this.total++;

    if (ok) {

      this.etat = "correct";
      this.score++;

      this.feedback.textContent = "✅ Correct";
      this.feedback.className = "flash-feedback correct";
      this.input.classList.add("correct");

    } else {

      this.etat = "incorrect";

      this.feedback.innerHTML = `❌ Faux — réponse attendue : $${ecritureDemandee.latex}$. Point perdu.`;
      this.feedback.className = "flash-feedback incorrect";
      this.input.classList.add("incorrect");

      if (window.MathJax) {
        MathJax.typesetPromise([this.feedback]);
      }

    }

    this.input.disabled = true;
    this.majScore();
    this.majBouton("suivant");

  }

}
