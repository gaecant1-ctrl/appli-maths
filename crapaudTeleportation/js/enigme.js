// ============================================================
//  Téléportation — L'ÉNIGME DU GARDIEN (dans le souterrain) : une phrase à remettre dans l'ordre (RÈGLE : on ne dit pas « du cours » : il suffit qu'elle ait du sens ; l'équateur, par exemple, n'est pas au programme de maths)
//  Une définition ou une propriété est coupée en GROUPES de mots (l'article reste avec son mot : « la latitude »,
//  « d'un nombre », « au nord »), mélangés. On clique les groupes dans l'ordre (un groupe posé se retire d'un clic),
//  ou on les GLISSE : de la réserve vers la phrase, à l'endroit voulu, ou d'une place à l'autre dans la phrase. Une seule validation ; dans les deux cas, le gardien envoie au bon endroit (pas de nouvelle tentative) : juste, sans rien coûter ;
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
// les groupes : la ponctuation reste collée au mot d'avant (« sud. », « hémisphères : ») ; « 10 % » reste entier ;
// les petits mots (articles, prépositions, pronoms) se collent au mot qui suit : on segmente moins
const MOTS_COLLES = new Set(["le", "la", "les", "l'", "un", "une", "des", "du", "de", "d'", "d'un", "d'une", "au", "aux", "à", "en", "par", "sur", "pour", "ce", "cette", "ces", "son", "sa", "ses", "on", "deux"]);
function couperMots(p) {
  const bruts = p.replace(/ +([:;!?%])/g, "\u00a0$1").split(/ +/);
  const groupes = [];
  let attente = "";
  for (const m of bruts) {
    const g = attente ? attente + " " + m : m;
    if (MOTS_COLLES.has(m.toLowerCase())) attente = g; else { groupes.push(g); attente = ""; }
  }
  if (attente) groupes.push(attente);
  return groupes;
}
const dejaVues = new Set();

let enigme = null;     // { mots (dans l'ordre), reserve : [index], pose : [index], fini }
function ouvrirEnigme() {
  let libres = COURS.filter(c => !dejaVues.has(c.phrase)); if (!libres.length) { dejaVues.clear(); libres = COURS; }
  const c = choisir(libres); dejaVues.add(c.phrase);
  const mots = couperMots(c.phrase);
  let ordre; do ordre = melanger(mots.map((m, k) => k)); while (mots.length > 2 && ordre.every((v, k) => v === k));
  enigme = { cours: c, mots, reserve: ordre, pose: [], fini: false };
  panneau("Le gardien des profondeurs", "Une grande tête de pierre barre la galerie. Ses yeux s'allument : elle te pose une énigme.");
  cacherQuestion();
  $("enigmeTheme").textContent = c.theme.charAt(0).toLowerCase() + c.theme.slice(1);      // « une phrase sur la latitude »
  $("enigmeRetour").textContent = ""; $("enigmeRetour").className = "";
  $("btnEnigmeValider").disabled = false; $("btnEnigmeEffacer").disabled = false;
  $("btnEnigmeValider").hidden = false; $("btnEnigmeEffacer").hidden = false; $("btnEnigmeSuite").hidden = true;
  const f = $("fenetreEnigme"); f.hidden = false;
  if (!f.dataset.placee) { const r = $("cadreJeu").getBoundingClientRect(); f.style.left = Math.round(r.left + r.width / 2 - f.offsetWidth / 2) + "px"; f.style.top = Math.round(r.top + 24) + "px"; f.dataset.placee = 1; }
  dessinerEnigme();
}
let justeGlisse = false;       // un glisser-déposer ne doit pas compter aussi comme un clic
function dessinerEnigme() {
  const E = enigme, mot = (k, ou) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "mot"; b.textContent = E.mots[k];
    b.disabled = E.fini;
    brancherGlisser(b, k, ou);
    b.onclick = () => { if (justeGlisse) { justeGlisse = false; return; } if (E.fini) return; if (ou === "reserve") { E.reserve.splice(E.reserve.indexOf(k), 1); E.pose.push(k); } else { E.pose.splice(E.pose.indexOf(k), 1); E.reserve.push(k); } dessinerEnigme(); };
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
  E.fini = true; E.ok = ok; dessinerEnigme();
  // RÈGLE : on prend le temps de lire ; c'est l'élève qui lance la suite avec un bouton (et la perte de 4 points est annoncée)
  $("btnEnigmeValider").hidden = true; $("btnEnigmeEffacer").hidden = true;
  const suite = $("btnEnigmeSuite"); suite.hidden = false;
  if (ok) {
    // RÈGLE : pas de nouvelle tentative sur le globe ; le gardien envoie le crapaud au bon endroit, sans rien lui coûter
    $("enigmeRetour").className = "juste"; $("enigmeRetour").textContent = "« Ta phrase a du sens, c'est bien. Je t'envoie au bon endroit, et il ne t'en coûte rien. »";
    suite.className = "bouton"; suite.textContent = "Passer le portail →";
  } else {
    const fin = partie.points - 4 <= 0;
    $("enigmeRetour").className = "faux";
    $("enigmeRetour").innerHTML = fr(`« Non, ta phrase n'a pas de sens. Il fallait écrire : <i>${E.cours.phrase}</i> Je t'envoie quand même au bon endroit, mais il t'en coûte 4 points. »`) +
      `<span class="annonce">Tu perds 4 points${fin ? " : il ne t'en reste plus… GAME OVER" : ""}.</span>`;
    suite.className = "bouton perte"; suite.textContent = fin ? "Perdre 4 points… →" : "Perdre 4 points et passer le portail →";
  }
  suite.focus();
}
function suiteEnigme() {
  const E = enigme; if (!E || !E.fini) return;
  const ok = E.ok;
  fermerEnigme();
  if (!ok) {
    ajouterPoints(-4, "Le gardien t'envoie au bon endroit, mais il t'en coûte 4 points.");
    if (partie.points <= 0) return gameOver();
  } else message("Le gardien ouvre un portail : il t'envoie au bon endroit.");
  partie.apres = "destination"; changerPhase("sortieSouterrain");
}
// ---------- glisser un groupe de mots ----------
// où le lâcher dans la phrase : avant le premier groupe situé « après » le pointeur, dans l'ordre de lecture
function placeDansPhrase(x, y, sauf) {
  const kids = [...$("enigmePhrase").querySelectorAll(".mot")].filter(b => b !== sauf);
  for (let i = 0; i < kids.length; i++) {
    const r = kids[i].getBoundingClientRect();
    if (y < r.top - 3) return i;
    if (y <= r.bottom + 3 && x < r.left + r.width / 2) return i;
  }
  return kids.length;
}
function brancherGlisser(b, k, ou) {
  let g = null;
  b.addEventListener("pointerdown", e => { if (!enigme || enigme.fini) return; g = { x0: e.clientX, y0: e.clientY, actif: false }; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener("pointermove", e => {
    if (!g) return;
    if (!g.actif) {
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 6) return;
      g.actif = true;
      const r = b.getBoundingClientRect();
      g.fantome = b.cloneNode(true); g.fantome.classList.add("fantome"); g.dx = g.x0 - r.left; g.dy = g.y0 - r.top;
      document.body.append(g.fantome); b.classList.add("enCours");
      g.place = document.createElement("span"); g.place.className = "place";
    }
    g.fantome.style.left = (e.clientX - g.dx) + "px"; g.fantome.style.top = (e.clientY - g.dy) + "px";
    // au-dessus de la phrase : un repère lumineux montre où le groupe va se placer
    const zp = $("enigmePhrase").getBoundingClientRect();
    if (e.clientX >= zp.left - 10 && e.clientX <= zp.right + 10 && e.clientY >= zp.top - 10 && e.clientY <= zp.bottom + 10) {
      const i = placeDansPhrase(e.clientX, e.clientY, b), kids = [...$("enigmePhrase").querySelectorAll(".mot")].filter(x => x !== b);
      $("enigmePhrase").insertBefore(g.place, kids[i] || null);
    } else g.place.remove();
  });
  const finir = e => {
    if (!g) return;
    const G = g; g = null;
    if (!G.actif) return;                                   // pas bougé : c'est un simple clic
    justeGlisse = true; setTimeout(() => { justeGlisse = false; }, 0);
    G.fantome.remove(); G.place.remove(); b.classList.remove("enCours");
    const E = enigme; if (!E || E.fini) return;
    const zp = $("enigmePhrase").getBoundingClientRect(), zr = $("enigmeReserve").getBoundingClientRect();
    const dans = z => e.clientX >= z.left - 10 && e.clientX <= z.right + 10 && e.clientY >= z.top - 10 && e.clientY <= z.bottom + 10;
    if (dans(zp)) {
      const i = placeDansPhrase(e.clientX, e.clientY, b);
      if (ou === "reserve") E.reserve.splice(E.reserve.indexOf(k), 1); else E.pose.splice(E.pose.indexOf(k), 1);
      E.pose.splice(i, 0, k);
    } else if (dans(zr) && ou === "pose") { E.pose.splice(E.pose.indexOf(k), 1); E.reserve.push(k); }
    dessinerEnigme();
  };
  b.addEventListener("pointerup", finir);
  b.addEventListener("pointercancel", finir);
}
function fermerEnigme() { $("fenetreEnigme").hidden = true; enigme = null; }
$("btnEnigmeValider").onclick = validerEnigme;
$("btnEnigmeSuite").onclick = suiteEnigme;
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
