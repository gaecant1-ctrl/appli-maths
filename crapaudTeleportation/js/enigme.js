// ============================================================
//  Téléportation — L'ÉNIGME DU GARDIEN (dans le souterrain) : une phrase du cours à remettre dans l'ordre
//  Une définition ou une propriété est coupée en mots, mélangés. On clique les mots dans l'ordre
//  (un mot posé se retire d'un clic). Une seule validation : juste, on remonte au portail (2e essai) ;
//  faux, −4 points et le portail emmène quand même à destination (ou GAME OVER).
//  La fenêtre se déplace (on la prend par son titre) et se redimensionne (coin en bas à droite).
// ============================================================
const COURS = [
  { theme: "La densité", phrase: "La densité de population est le nombre moyen d'habitants par km²." },
  { theme: "Le pourcentage", phrase: "Un pourcentage est une proportion exprimée sur cent." },
  { theme: "10 %", phrase: "Pour prendre 10 % d'un nombre, on le divise par 10." },
  { theme: "La proportionnalité", phrase: "Deux grandeurs sont proportionnelles si on passe de l'une à l'autre en multipliant toujours par le même nombre." },
  { theme: "L'arrondi", phrase: "Arrondir un nombre, c'est le remplacer par la valeur la plus proche à la précision demandée." },
  { theme: "La latitude", phrase: "La latitude repère un point au nord ou au sud de l'équateur." },
  { theme: "La longitude", phrase: "La longitude repère un point à l'est ou à l'ouest du méridien de Greenwich." },
  { theme: "L'équateur", phrase: "L'équateur partage la Terre en deux hémisphères : le nord et le sud." },
  { theme: "La recette", phrase: "Pour une recette, les quantités sont proportionnelles au nombre de personnes." }
];
// les mots : la ponctuation reste collée au mot d'avant (« sud. ») ; « : » aussi
const couperMots = p => p.replace(/\s+([:;!?])/g, " $1").split(/\s+/);
const dejaVues = new Set();

let enigme = null;     // { mots (dans l'ordre), reserve : [index], pose : [index], fini }
function ouvrirEnigme() {
  let libres = COURS.filter(c => !dejaVues.has(c.phrase)); if (!libres.length) { dejaVues.clear(); libres = COURS; }
  const c = choisir(libres); dejaVues.add(c.phrase);
  const mots = couperMots(c.phrase);
  let ordre; do ordre = melanger(mots.map((m, k) => k)); while (mots.length > 2 && ordre.every((v, k) => v === k));
  enigme = { cours: c, mots, reserve: ordre, pose: [], fini: false };
  panneau("Le gardien des profondeurs", "Une grande tête de pierre barre la galerie. Ses yeux s'allument : elle te pose une énigme sur le cours. (La fenêtre se déplace par son titre et s'agrandit par son coin.)");
  cacherQuestion();
  $("enigmeTheme").textContent = c.theme;
  $("enigmeRetour").textContent = ""; $("enigmeRetour").className = "";
  $("btnEnigmeValider").disabled = false; $("btnEnigmeEffacer").disabled = false;
  const f = $("fenetreEnigme"); f.hidden = false;
  if (!f.dataset.placee) { const r = $("cadreJeu").getBoundingClientRect(); f.style.left = Math.round(r.left + r.width / 2 - f.offsetWidth / 2) + "px"; f.style.top = Math.round(r.top + 24) + "px"; f.dataset.placee = 1; }
  dessinerEnigme();
}
function dessinerEnigme() {
  const E = enigme, mot = (k, ou) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "mot"; b.textContent = E.mots[k];
    b.disabled = E.fini;
    b.onclick = () => { if (E.fini) return; if (ou === "reserve") { E.reserve.splice(E.reserve.indexOf(k), 1); E.pose.push(k); } else { E.pose.splice(E.pose.indexOf(k), 1); E.reserve.push(k); } dessinerEnigme(); };
    return b;
  };
  $("enigmePhrase").replaceChildren(...E.pose.map(k => mot(k, "pose")));
  $("enigmeReserve").replaceChildren(...E.reserve.map(k => mot(k, "reserve")));
  $("enigmePhrase").classList.toggle("vide", !E.pose.length);
  $("btnEnigmeValider").disabled = E.fini || E.reserve.length > 0;
}
function validerEnigme() {
  const E = enigme; if (!E || E.fini || E.reserve.length) return;
  // deux mots identiques (« le », « de »…) peuvent être échangés : on compare les textes
  const ok = E.pose.every((k, i) => E.mots[k] === E.mots[i]);
  E.fini = true; dessinerEnigme(); $("btnEnigmeEffacer").disabled = true;
  if (ok) {
    $("enigmeRetour").className = "juste"; $("enigmeRetour").textContent = "« C'est bien la phrase du cours. Remonte, et retente ta chance. »";
    setTimeout(() => { fermerEnigme(); partie.essai = 2; changerPhase("remontee"); }, 2000);
  } else {
    $("enigmeRetour").className = "faux"; $("enigmeRetour").innerHTML = fr(`« Non. La phrase était : <i>${E.cours.phrase}</i> »`);
    setTimeout(() => {
      fermerEnigme(); ajouterPoints(-4);
      if (partie.points <= 0) return gameOver();
      message("Le gardien ouvre un portail : il t'emmène quand même à destination.");
      partie.apres = "destination"; changerPhase("sortieSouterrain");
    }, 4200);
  }
}
function fermerEnigme() { $("fenetreEnigme").hidden = true; enigme = null; }
$("btnEnigmeValider").onclick = validerEnigme;
$("btnEnigmeEffacer").onclick = () => { if (!enigme || enigme.fini) return; enigme.reserve.push(...enigme.pose); enigme.pose = []; dessinerEnigme(); };

// ---------- la fenêtre se déplace en la tenant par son titre ----------
(() => {
  const f = $("fenetreEnigme"), barre = $("enigmeBarre"); let prise = null;
  barre.addEventListener("pointerdown", e => { prise = { x: e.clientX - f.offsetLeft, y: e.clientY - f.offsetTop }; try { barre.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  barre.addEventListener("pointermove", e => {
    if (!prise) return;
    const x = Math.max(0, Math.min(innerWidth - 80, e.clientX - prise.x)), y = Math.max(0, Math.min(innerHeight - 40, e.clientY - prise.y));
    f.style.left = x + "px"; f.style.top = y + "px";
  });
  barre.addEventListener("pointerup", () => { prise = null; });
})();
