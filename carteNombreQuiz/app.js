import { ModeCartes } from "./ModeCartes.js";
import { ModeFlash } from "./ModeFlash.js";
import { ModeNuage } from "./ModeNuage.js";
import { FichePapier } from "./FichePapier.js";
import { reglages } from "./Generation.js";

/* =========================================================
   REFERENCES DOM
========================================================= */

const vues = {
  nuage: document.getElementById("vueNuage"),
  cartes: document.getElementById("vueCartes"),
  flash: document.getElementById("vueFlash")
};

const ecranQuiz = document.getElementById("ecranQuiz");
const panelQuiz = document.getElementById("panelQuiz");
const headerActions = document.getElementById("headerActions");

/* zones de progression et de score : créées une fois, affichées en Quiz */

const exerciceZone = document.createElement("div");
exerciceZone.id = "exerciceZone";
exerciceZone.className = "panel-info";

const scoreZone = document.createElement("div");
scoreZone.id = "scoreZone";
scoreZone.className = "panel-info panel-score";

/* =========================================================
   INSTANCES DES TROIS MODES
========================================================= */

const modes = {

  nuage: new ModeNuage({
    zone: document.getElementById("zoneNuage"),
    feedback: document.getElementById("feedbackNuage"),
    exerciceZone,
    scoreZone,
    mainBtn: document.getElementById("mainBtnNuage")
  }),

  cartes: new ModeCartes({
    zone: document.getElementById("zoneAffichage"),
    feedback: document.getElementById("feedbackCartes"),
    exerciceZone,
    scoreZone,
    mainBtn: document.getElementById("mainBtnCartes")
  }),

  flash: new ModeFlash({
    donneeZone: document.getElementById("donneeZone"),
    consigneZone: document.getElementById("consigneZone"),
    feedback: document.getElementById("feedbackFlash"),
    input: document.getElementById("reponseInput"),
    exerciceZone,
    scoreZone,
    mainBtn: document.getElementById("mainBtnFlash")
  })

};

/* =========================================================
   ETAT
========================================================= */

let activite = "nuage";        // nuage | cartes | flash
let etatJeu = "atelier";       // atelier | quiz
let quizDemarre = false;
let modeEnCours = null;        // mode actuellement initialisé

/* =========================================================
   DEMARRAGE D'UNE ACTIVITE
========================================================= */

function arreterMode() {
  if (modeEnCours) modeEnCours.destroy();
  modeEnCours = null;
}

function afficherVue(nom) {
  for (const [cle, vue] of Object.entries(vues)) {
    vue.style.display = cle === nom ? "" : "none";
  }
  ecranQuiz.style.display = nom ? "none" : "";
}

function demarrer() {

  arreterMode();

  renderPanneauQuiz();
  majBoutonsActivite();

  // fiche papier : son contenu suit l'activité choisie
  fiche.setType(activite);

  // Quiz pas encore lancé : on attend "Commencer le Quiz"
  if (etatJeu === "quiz" && !quizDemarre) {
    afficherVue(null);
    ecranQuiz.innerHTML = `
      <div class="ecran-quiz">
        <h2>Quiz</h2>
        <p>10 exercices, sans retour en arrière. Clique sur <b>Commencer le Quiz</b> dans le panneau.</p>
      </div>`;
    return;
  }

  afficherVue(activite);

  modeEnCours = modes[activite];
  modeEnCours.init({
    quiz: etatJeu === "quiz",
    onFin: afficherScoreFinal
  });

}

function lancerQuiz() {
  quizDemarre = true;
  demarrer();
}

function afficherScoreFinal(score, total) {

  arreterMode();
  quizDemarre = false;

  afficherVue(null);

  ecranQuiz.innerHTML = `
    <div class="ecran-quiz">
      <h2>🎯 Quiz terminé !</h2>
      <p class="score-final">Ton score final est de : <strong>${score} / ${total}</strong></p>
      <button class="restart-btn" type="button" id="btnRecommencer">Recommencer</button>
    </div>`;

  document.getElementById("btnRecommencer").onclick = lancerQuiz;

  renderPanneauQuiz();
  majBoutonsActivite();

  if (typeof confetti !== "undefined") {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
  }

}

/* =========================================================
   PANNEAU LATERAL
========================================================= */

const boutonsActivite = [...document.querySelectorAll("#modeSelector .panel-btn")];

boutonsActivite.forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.dataset.value === activite) return;
    activite = btn.dataset.value;
    quizDemarre = false;
    demarrer();
  });
});

/* Réglage "Nombres" : tous, ou seulement entre 0 et 1 (probabilités).
   Un changement relance l'activité avec le nouveau réglage. */

const boutonsNombres = [...document.querySelectorAll("#reglageNombres .panel-btn")];

boutonsNombres.forEach(btn => {
  btn.addEventListener("click", () => {
    const inf1 = btn.dataset.value === "inf1";
    if (inf1 === reglages.inferieursA1) return;
    reglages.inferieursA1 = inf1;
    quizDemarre = false;
    demarrer();
  });
});

/* Réglage "Niveau du nuage" : Simple (3 intrus) ou Normal (jusqu'à 7).
   Visible seulement en mode Nuage. */

const groupeNiveau = document.getElementById("groupeNiveau");
const boutonsNiveau = [...document.querySelectorAll("#reglageNiveau .panel-btn")];

boutonsNiveau.forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.dataset.value === reglages.niveauNuage) return;
    reglages.niveauNuage = btn.dataset.value;
    quizDemarre = false;
    demarrer();
  });
});

function majBoutonsActivite() {
  const verrouille = etatJeu === "quiz" && quizDemarre;
  for (const btn of boutonsActivite) {
    btn.classList.toggle("active", btn.dataset.value === activite);
    btn.disabled = verrouille;
  }
  for (const btn of boutonsNombres) {
    btn.classList.toggle("active", (btn.dataset.value === "inf1") === reglages.inferieursA1);
    btn.disabled = verrouille;
  }
  groupeNiveau.style.display = activite === "nuage" ? "" : "none";
  for (const btn of boutonsNiveau) {
    btn.classList.toggle("active", btn.dataset.value === reglages.niveauNuage);
    btn.disabled = verrouille;
  }
}

function renderPanneauQuiz() {

  panelQuiz.innerHTML = "";

  const label = document.createElement("div");
  label.className = "panel-groupe-label";

  const btnRenoncer = document.createElement("button");
  btnRenoncer.type = "button";
  btnRenoncer.className = "panel-renoncer";
  btnRenoncer.textContent = "Renoncer";
  btnRenoncer.onclick = () => modeEnCours?.renoncer();

  if (etatJeu === "atelier") {

    label.textContent = "Question en cours :";
    panelQuiz.append(label, btnRenoncer);

  } else if (!quizDemarre) {

    label.textContent = "Quiz";
    const btnCommencer = document.createElement("button");
    btnCommencer.type = "button";
    btnCommencer.className = "panel-btn active";
    btnCommencer.textContent = "Commencer le Quiz";
    btnCommencer.onclick = lancerQuiz;
    panelQuiz.append(label, btnCommencer);

  } else {

    label.textContent = "Quiz";
    panelQuiz.append(label, exerciceZone, scoreZone, btnRenoncer);

  }

}

/* =========================================================
   HEADER : Atelier / Quiz, Nouvel onglet, Fiche papier, Guide
========================================================= */

function filetHeader() {
  const f = document.createElement("div");
  f.className = "filet-header";
  return f;
}

function boutonHeader(texte) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-header";
  b.textContent = texte;
  return b;
}

/* Atelier / Quiz */

const btnAtelier = boutonHeader("Atelier");
const btnQuiz = boutonHeader("Quiz");

function majEtatJeu() {
  btnAtelier.classList.toggle("active", etatJeu === "atelier");
  btnQuiz.classList.toggle("active", etatJeu === "quiz");
}

function basculer(nouvelEtat) {
  if (etatJeu === nouvelEtat) return;
  etatJeu = nouvelEtat;
  quizDemarre = false;
  majEtatJeu();
  demarrer();
}

btnAtelier.onclick = () => basculer("atelier");
btnQuiz.onclick = () => basculer("quiz");
majEtatJeu();

headerActions.append(btnAtelier, btnQuiz, filetHeader());

/* Nouvel onglet (repli en lien si window.open est bloqué) */

const btnOnglet = boutonHeader("Nouvel onglet");
const repliOnglet = document.createElement("span");
repliOnglet.className = "repli-onglet";
repliOnglet.innerHTML = `Bloqué — <a href="${window.location.href}" target="_blank" rel="noopener">clique ici</a>`;
btnOnglet.onclick = () => {
  if (!window.open(window.location.href, "_blank", "noopener")) repliOnglet.style.display = "inline";
};
headerActions.append(btnOnglet, repliOnglet);

/* Fiche papier (le type suit l'activité : Nuage, Cartes ou Flash) */

const fiche = new FichePapier();
const btnFiche = fiche.installerBouton(headerActions);

/* Guide */

const overlayGuide = document.getElementById("overlayGuide");
const btnGuide = boutonHeader("Guide");
btnGuide.onclick = () => overlayGuide.classList.add("ouvert");
headerActions.append(filetHeader(), btnGuide);

document.getElementById("btnFermerGuide").onclick = () => overlayGuide.classList.remove("ouvert");
overlayGuide.addEventListener("click", e => {
  if (e.target === overlayGuide) overlayGuide.classList.remove("ouvert");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") overlayGuide.classList.remove("ouvert");
});

/* =========================================================
   DEMARRAGE
========================================================= */

demarrer();
