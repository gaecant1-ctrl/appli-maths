// ============================================================
//  Téléportation — LE MOTEUR : la partie, les phases, les points, les écrans, la souris
//  Barème : départ 5 points ; plateau jusqu'à +5 (+1 par énigme réussie sans erreur, +1 de bonus si les 4 le sont) ;
//  téléportation réussie +2 ; ratée : souterrain, puis le gardien envoie au bon endroit (pas de nouvelle tentative) ;
//  énigme du souterrain ratée −4 ; 0 point ou moins : GAME OVER, tout recommence.
// ============================================================
const TEST = new URLSearchParams(location.search).has("test");
// accès direct à un lieu, pour tester : index.html?test&lieu=bigBen (ou tourEiffel, pyramides)
let LIEU_TEST = TEST ? new URLSearchParams(location.search).get("lieu") : null;
const PAS_GAIN_TELEPORT = [0, 2, 1];          // selon l'essai
const partie = { phase: "accueil", t: 0, ph: 0, points: 5, etape: 0, lieu: null, deja: [], resolu: false,
  enigmes: {}, enCours: null, eclatJauge: 0, essai: 1, mode: null, prochainLieu: null, chute: null, apres: null };
// LES ÉNIGMES DU PLATEAU : plusieurs éléments du décor en cachent une. Chacune réussie allume un repère du disque
// du vortex (N, E, S, O) ; quand les 4 sont allumés, le portail s'ouvre. Chaque élément garde son énigme et son avancement.
const REPERES = 4;
// LA LIGNE DIRECTRICE : les énigmes se révèlent une par une, dans l'ordre de lieu().chaine ; une énigme pas encore
// révélée ne réagit ni au survol ni au clic. Les éléments « info » restent toujours visitables.
const chaine = () => lieu().chaine || lieu().zones.filter(z => z.sorte === "maths").map(z => z.id);
const zoneParId = id => lieu().zones.find(z => z.id === id);
const nbRequis = () => Math.min(REPERES, chaine().length);
function zoneActive(z) {
  if (z.sorte === "info") return true;
  const i = chaine().indexOf(z.id);
  return i >= 0 && i <= nbResolues();
}
const nbResolues = () => Object.values(partie.enigmes).filter(e => e.resolue).length;
const enigmeEnCours = () => partie.enigmes[partie.enCours];
let flash = 0, zoneSurvol = null, souris = null;

const destination = () => PAYS[VOYAGE[partie.etape + 1]];
const lieu = () => LIEUX[partie.lieu];
function changerPhase(p) { partie.phase = p; partie.ph = 0; }

// ---------- les points ----------
// les points peuvent avoir une demi (une goutte du souterrain coûte 0,5) : on les écrit à la française
const ecrirePoints = n => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
// Les points, comme dans le Viking : pour un GAIN, des pièces d'or jaillissent du jeu (ou du crapaud) et volent jusqu'au
// compteur, qui monte d'un cran à chaque pièce qui arrive ; pour une PERTE, le compteur baisse, tremble, et des pièces
// s'en échappent et tombent.
let pointsAffiches = 5;
function ajouterPoints(n, pourquoi, depuis) {
  partie.points = Math.round((partie.points + n) * 10) / 10;
  if (pourquoi) message(pourquoi);
  majDanger();
  animerPoints(n, depuis);
}
function animerPoints(delta, depuis) {
  const p = $("points"), badge = p.parentElement, d = $("deltaPoints");
  d.className = ""; d.textContent = "";
  if (!delta) { pointsAffiches = partie.points; p.textContent = ecrirePoints(partie.points); return; }
  d.textContent = (delta > 0 ? "+" : "−") + ecrirePoints(Math.abs(delta)); void d.offsetWidth; d.className = (delta > 0 ? "gain" : "perte") + " anime";
  const cible = badge.querySelector(".piece").getBoundingClientRect(), ex = cible.left + cible.width / 2, ey = cible.top + cible.height / 2;
  const piece = perdue => { const e = document.createElement("span"); e.className = "piece-vol" + (perdue ? " perdue" : ""); e.setAttribute("aria-hidden", "true"); document.body.append(e); return e; };
  if (delta > 0) {
    const cr = cv.getBoundingClientRect(), n = Math.min(Math.ceil(delta), 6);
    for (let k = 0; k < n; k++) {
      const [ax, ay] = depuis || [cr.left + cr.width * (.42 + .16 * Math.random()), cr.top + cr.height * (.45 + .15 * Math.random())];
      const x0 = ax + (depuis ? (Math.random() - .5) * 30 : 0), y0 = ay + (depuis ? (Math.random() - .5) * 20 : 0);
      const mx = (x0 + ex) / 2 + (Math.random() - .5) * 160, my = Math.min(y0, ey) - 90 - Math.random() * 60;
      const e = piece(false), pts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16, x = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * ex, y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * ey;
        pts.push({ transform: `translate(${x - 11}px, ${y - 11}px) scale(${i === 0 ? .2 : 1.6 - .6 * u}) rotate(${u * 360}deg)`, opacity: i === 0 ? 0 : 1 });
      }
      e.animate(pts, { duration: 900, delay: k * 140, easing: "cubic-bezier(.3,.1,.5,1)", fill: "both" }).onfinish = () => {
        e.remove();
        pointsAffiches = Math.min(partie.points, pointsAffiches + (k === n - 1 ? delta - (n - 1) : 1)); p.textContent = ecrirePoints(pointsAffiches);
        badge.classList.remove("tinte"); void badge.offsetWidth; badge.classList.add("tinte");
      };
    }
  } else {
    pointsAffiches = partie.points; p.textContent = ecrirePoints(partie.points);
    badge.classList.remove("secoue"); void badge.offsetWidth; badge.classList.add("secoue");
    const n = Math.min(Math.ceil(-delta), 6);
    for (let k = 0; k < n; k++) {
      const e = piece(true), dx = (k - (n - 1) / 2) * 40 + (Math.random() - .5) * 30, pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push({ transform: `translate(${ex - 11 + dx * u}px, ${ey - 11 - 40 * u + 220 * u * u}px) rotate(${dx * 4 * u}deg)`, opacity: 1 - u * u }); }
      e.animate(pts, { duration: 1100, delay: k * 120, easing: "linear", fill: "both" }).onfinish = () => e.remove();
    }
  }
}
function majDanger() { document.body.classList.toggle("danger", partie.points <= 2 && partie.phase !== "accueil"); }

// ---------- le panneau de droite ----------
function panneau(titre, html) { $("titrePanneau").textContent = titre; $("textePanneau").innerHTML = fr(html); }
function message(html) { $("message").innerHTML = fr(html); $("message").classList.remove("anime"); void $("message").offsetWidth; $("message").classList.add("anime"); }
// ---------- le zoom sur un détail du décor : une fenêtre par-dessus le jeu, ouverte avec l'énigme ----------
function ouvrirZoom({ titre, image }) {
  const z = $("zoom"), dejaOuvert = !z.hidden;
  $("zoomTitre").textContent = "🔍 " + titre; $("zoomImage").src = image; $("zoomImage").alt = titre;
  z.hidden = false;
  if (!dejaOuvert) { const r = $("cadreJeu").getBoundingClientRect(); z.style.left = Math.round(r.left + 16) + "px"; z.style.top = Math.round(r.top + 16) + "px"; }
}
function fermerZoom() { $("zoom").hidden = true; }
$("btnZoomFermer").addEventListener("click", fermerZoom);
(() => {
  const f = $("zoom"), barre = $("zoomBarre"); let prise = null;
  barre.addEventListener("pointerdown", e => { if (e.target.id === "btnZoomFermer") return; prise = { x: e.clientX - f.offsetLeft, y: e.clientY - f.offsetTop }; try { barre.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  barre.addEventListener("pointermove", e => { if (!prise) return; f.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - prise.x)) + "px"; f.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - prise.y)) + "px"; });
  barre.addEventListener("pointerup", () => { prise = null; });
})();
function cacherQuestion() { fermerZoom(); $("zoneQuestion").hidden = true; $("consigne").hidden = true; if (typeof afficherCalc === "function") afficherCalc(); }

// ---------- une partie ----------
function nouvellePartie() {
  Object.assign(partie, { points: 5, etape: 0, deja: [], resolu: false, essai: 1 });
  if (typeof BIGBEN_HEURE !== "undefined") BIGBEN_HEURE = null;          // une nouvelle heure à Big Ben à chaque partie
  $("points").textContent = 5; pointsAffiches = 5; $("ecran").hidden = true;
  if (typeof fermerEnigme === "function") fermerEnigme();
  melangerVoyage();                                                      // RÈGLE : les étapes ne viennent jamais dans le même ordre
  if (LIEU_TEST && LIEUX[LIEU_TEST]) {
    // on se place à l'étape du voyage où l'on arrive dans ce pays
    partie.etape = Math.max(0, VOYAGE.indexOf(LIEUX[LIEU_TEST].pays));
    chargerLieu(LIEU_TEST);
  } else chargerLieu(choisirLieu("france"));
  majDanger();
}
function choisirLieu(code) {
  const libres = PAYS[code].lieux.filter(l => !partie.deja.includes(l));
  return choisir(libres.length ? libres : PAYS[code].lieux);
}
function chargerLieu(id) {
  partie.lieu = id; partie.deja.push(id); partie.resolu = false; partie.enigmes = {}; partie.enCours = null; partie.eclatJauge = 0;
  $("lieuNom").textContent = `${PAYS[lieu().pays].court} · ${lieu().nom}`;
  cacherQuestion();
  panneau(lieu().nom, `Le vortex se referme derrière toi… Chaque énigme résolue recharge le disque du vortex et te met sur la piste de la suivante. Quand ses ${nbRequis()} repères sont allumés, le portail s'ouvre.<br><br><i>${lieu().depart || ""}</i>`);
  $("message").textContent = "";
  changerPhase("arrivee");
}

// ---------- la souris ----------
function versMonde(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * H]; }
const dansZone = (z, x, y) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
let glisse = null;
cv.addEventListener("pointerdown", e => {
  const [x, y] = versMonde(e);
  if (partie.phase === "globe" && Math.hypot(x - globe.cx, y - globe.cy) <= globe.R) { glisse = { x, y, lon0: globe.lon0, lat0: globe.lat0, bouge: false }; try { cv.setPointerCapture(e.pointerId); } catch {} }
});
cv.addEventListener("pointermove", e => {
  const [x, y] = versMonde(e);
  if (partie.phase === "globe") {
    globe.survol = Math.hypot(x - globe.cx, y - globe.cy) <= globe.R ? [x, y] : null;
    if (glisse) {
      const dx = x - glisse.x, dy = y - glisse.y;
      if (Math.hypot(dx, dy) > 1.5) glisse.bouge = true;
      if (glisse.bouge) { globe.lon0 = glisse.lon0 - dx / globe.R / RAD; globe.lat0 = Math.max(-70, Math.min(70, glisse.lat0 + dy / globe.R / RAD)); }
    }
    cv.style.cursor = glisse && glisse.bouge ? "grabbing" : globe.survol ? "none" : "default";   // sur le globe, le jeu dessine son curseur (pas de croix)
    return;
  }
  souris = [x, y];
  zoneSurvol = partie.phase === "plateau" ? lieu().zones.find(z => zoneActive(z) && dansZone(z, x, y)) || null : null;
  cv.style.cursor = zoneSurvol ? "none" : "default";          // au survol, c'est le jeu qui dessine le curseur
});
cv.addEventListener("pointerleave", () => { globe.survol = null; zoneSurvol = null; souris = null; });
cv.addEventListener("pointerup", e => {
  const [x, y] = versMonde(e);
  if (partie.phase === "globe") { const g = glisse; glisse = null; if (g && !g.bouge) cliquerGlobe(x, y); return; }
  if (partie.phase === "plateau") { const z = lieu().zones.find(z => zoneActive(z) && dansZone(z, x, y)); if (z) agir(z); }      // vue de crapaud : on clique, on regarde (le crapaud n'est pas à l'écran)
});

// ---------- le plateau : on clique sur un élément, on regarde ----------
function agir(z) {
  if (z.sorte === "info") { cacherQuestion(); panneau(z.nom, typeof z.texte === "function" ? z.texte() : z.texte); return; }
  if (z.sorte === "maths") {
    let e = partie.enigmes[z.id];
    if (e && e.resolue) { cacherQuestion(); panneau(z.nom, "Énigme déjà résolue : son repère du disque est allumé."); return; }
    if (partie.resolu) { cacherQuestion(); panneau(z.nom, "Le disque est chargé : clique sur <b>« Ouvrir le portail »</b>, sous le disque du vortex !"); return; }
    if (!e) e = partie.enigmes[z.id] = { question: QUESTIONS[choisir(z.themes)](), etapeQ: 0, erreurs: 0, erreursEtape: 0, resolue: false };
    partie.enCours = z.id;
    afficherQuestion(); return;
  }
}

// ---------- la question de maths, étape par étape ----------
function afficherQuestion() {
  $("btnFermerQ").hidden = false;
  const en = enigmeEnCours(), q = en.question, e = q.etapes[en.etapeQ];
  // RÈGLE : quand on change d'énigme, la calculatrice se ferme et s'efface
  if (typeof fermerCalc === "function" && calc.enigme !== partie.enCours) { fermerCalc(); Object.assign(calc, { expr: "", res: null, fini: false, enigme: partie.enCours }); }
  panneau(q.titre, q.intro);
  if (q.zoom) ouvrirZoom(q.zoom); else fermerZoom();
  $("consigne").hidden = true; $("zoneQuestion").hidden = false; $("choix").hidden = true; $("saisie").hidden = false; $("btnCalcQ").hidden = false;
  if (typeof afficherCalc === "function") afficherCalc();
  $("etapeQ").textContent = q.etapes.length > 1 ? `Étape ${en.etapeQ + 1} sur ${q.etapes.length}` : "";
  $("enonce").innerHTML = fr(e.html);
  $("reponse").value = ""; $("retour").textContent = ""; $("retour").className = "";
  $("reponse").placeholder = e.heure ? "l'heure, par exemple 4 h 35" : e.duree ? "une durée, par exemple 3 h + 20 min" : "ta réponse et son unité";
  $("reponse").disabled = false; $("btnValider").hidden = false; $("btnSuivant").hidden = true;
  if (en.attente) return montrerAttente(en);
  setTimeout(() => $("reponse").focus(), 0);
}
// ---------- après une réponse juste (ou la correction) : on s'arrête pour bien voir, puis « Question suivante » ----------
// La réponse validée est réécrite proprement : paquets de trois chiffres, virgule, et son unité.
function reponseMiseEnForme(v, e, symbole = e.unite) {
  const n = v.toLocaleString("fr-FR", { maximumFractionDigits: 10 }).replace(/[\u202f\u00a0]/g, " ");
  return uniteJuste("", e) ? n : `${n} ${symbole}`;
}
function attendreSuite(en, valeur, classe, html) {
  en.attente = { valeur, classe, html };
  montrerAttente(en);
}
function montrerAttente(en) {
  const a = en.attente, q = en.question, derniere = en.etapeQ + 1 >= q.etapes.length;
  $("reponse").value = a.valeur; $("reponse").disabled = true;
  $("retour").className = a.classe; $("retour").innerHTML = fr(a.html);
  $("btnValider").hidden = true; $("btnSuivant").hidden = false;
  $("btnSuivant").textContent = derniere ? "Continuer →" : "Question suivante →";
  setTimeout(() => $("btnSuivant").focus(), 0);
}
function passerSuite() {
  const en = enigmeEnCours(); if (!en || !en.attente) return;
  en.attente = null; $("reponse").disabled = false; $("btnValider").hidden = false; $("btnSuivant").hidden = true;
  etapeSuivante();
}
function validerReponse() {
  if (partie.phase === "souterrain") return;
  const en = enigmeEnCours(); if (!en || en.attente) return;      // réponse déjà validée : on attend « Question suivante »
  const e = en.question.etapes[en.etapeQ];
  if (e.heure) return validerHeure(en, e);
  if (e.duree) return validerDuree(en, e);
  const lu = lireReponse($("reponse").value);
  if (lu === null) { $("retour").className = "aide"; $("retour").textContent = "Écris un nombre suivi de son unité, par exemple 120 g ou 4,50 €."; return; }
  // pas d'unité alors qu'il en faut une : un simple rappel, sans compter d'erreur
  if (lu.unite === "" && !uniteJuste("", e)) { $("retour").className = "aide"; $("retour").textContent = "N'oublie pas l'unité !"; return; }
  if (uniteInconnue(lu.unite)) { $("retour").className = "aide"; $("retour").textContent = `Je ne connais pas l'unité « ${$("reponse").value.replace(/^[\d\s,.]+/, "").trim()} ». Vérifie l'orthographe.`; return; }
  // l'élève choisit son unité : on la convertit dans l'unité attendue (0,375 kg = 375 g)
  const vc = convertir(lu.v, lu.unite, e), v = vc === null ? lu.v : vc;
  const symbole = uniteJuste(lu.unite, e) ? e.unite : (uniteConnue(lu.unite) || {}).sym;
  // RÈGLE : chaque raté compte comme une erreur, dès le premier « Essaie encore »
  if (vc === null && reponseJuste(v, e)) {
    en.erreurs++; en.erreursEtape++;
    if (en.erreursEtape >= 2) { (en.reponses = en.reponses || [])[en.etapeQ] = v; attendreSuite(en, reponseMiseEnForme(v, e, e.unite), "faux", "Attention à l'unité. " + e.correction); }
    else { $("retour").className = "faux"; $("retour").textContent = "Le nombre est bon, mais vérifie l'unité…"; }
    return;
  }
  if (vc !== null && reponseJuste(v, e)) { (en.reponses = en.reponses || [])[en.etapeQ] = v; attendreSuite(en, reponseMiseEnForme(lu.v, e, symbole), "juste", "Juste !"); return; }
  en.erreurs++; en.erreursEtape++;
  if (en.erreursEtape >= 2) { (en.reponses = en.reponses || [])[en.etapeQ] = e.r; attendreSuite(en, "", "faux", "Ce n'est pas ça : −1 point. " + e.correction); }
  else { $("retour").className = "faux"; $("retour").textContent = "Pas tout à fait : −1 point. Essaie encore."; }
  perdrePointReponse();
}
// RÈGLE : une mauvaise réponse coûte 1 point (sauf une erreur d'unité seule : le nombre est bon, on ne perd rien)
function perdrePointReponse() {
  ajouterPoints(-1, null, null);
  if (partie.points <= 0) { cacherQuestion(); if (typeof fermerCalc === "function") fermerCalc(); gameOver(); }
}
// lire une heure : « 4 h 35 », « 4h35 », « 16 h 35 », « 4:35 », « 4 heures 35 », « 4 h » ; un cadran ne dit pas le matin
// ou l'après-midi : 4 h 35 et 16 h 35 sont justes tous les deux
function lireHeure(texte) {
  const t = texte.toLowerCase().replace(/heures?/g, "h").replace(/minutes?|mn|min/g, "").replace(/\s+/g, " ").trim();
  const m = t.match(/^(\d{1,2})\s*(?:h|:)\s*(\d{1,2})?\s*$/);
  if (!m) return null;
  const h = +m[1], mn = m[2] === undefined ? 0 : +m[2];
  return h <= 24 && mn < 60 ? [h, mn] : null;
}
const ecrireHeure = ([h, m]) => `${h} h ${String(m).padStart(2, "0")}`;
function validerHeure(en, e) {
  const lu = lireHeure($("reponse").value);
  if (!lu) { $("retour").className = "aide"; $("retour").textContent = "Écris l'heure comme ceci : 4 h 35."; return; }
  if (lu[0] % 12 === e.heure[0] % 12 && lu[1] === e.heure[1]) { (en.reponses = en.reponses || [])[en.etapeQ] = null; attendreSuite(en, ecrireHeure(lu), "juste", "Juste !"); return; }
  en.erreurs++; en.erreursEtape++;
  if (en.erreursEtape >= 2) attendreSuite(en, "", "faux", "Ce n'est pas ça : −1 point. " + e.correction);
  else { $("retour").className = "faux"; $("retour").textContent = "Pas tout à fait : −1 point. Regarde bien les deux aiguilles, et essaie encore."; }
  perdrePointReponse();
}
// une DURÉE en heures et minutes : « 12 h 35 », « 12 h 35 min », « 12h35 » ; ici, 12 h 35 n'est pas 0 h 35
// RÈGLE : une durée s'écrit « … h + … min », avec le plus (l'oubli du plus est un simple rappel, sans erreur comptée)
const ecrireDuree = ([h, m]) => `${h} h + ${m} min`;
function lireDuree(texte) {
  const t = texte.toLowerCase().replace(/heures?/g, "h").replace(/minutes?|mn/g, "min").replace(/\s+/g, " ").trim();
  const m = t.match(/^(\d+)\s*h\s*\+\s*(\d+)\s*min$/);
  return m && +m[2] < 60 ? [+m[1], +m[2]] : null;
}
function validerDuree(en, e) {
  const lu = lireDuree($("reponse").value);
  if (!lu) { $("retour").className = "aide"; $("retour").textContent = "Écris la durée avec le plus, comme ceci : 3 h + 20 min."; return; }
  if (lu[0] === e.duree[0] && lu[1] === e.duree[1]) { (en.reponses = en.reponses || [])[en.etapeQ] = null; attendreSuite(en, ecrireDuree(lu), "juste", "Juste !"); return; }
  en.erreurs++; en.erreursEtape++;
  if (en.erreursEtape >= 2) attendreSuite(en, "", "faux", "Ce n'est pas ça : −1 point. " + e.correction);
  else { $("retour").className = "faux"; $("retour").textContent = "Pas tout à fait : −1 point. Compte les heures, puis les minutes, et essaie encore."; }
  perdrePointReponse();
}
function etapeSuivante() {
  const en = enigmeEnCours(); if (!en) return;
  const q = en.question; en.etapeQ++; en.erreursEtape = 0;
  if (en.etapeQ < q.etapes.length) return afficherQuestion();
  // l'énigme est résolue : un repère du disque s'allume
  en.resolue = true; partie.enCours = null; cacherQuestion(); if (typeof fermerCalc === "function") { fermerCalc(); calc.enigme = null; } partie.eclatJauge = 30;
  const n = nbResolues(), req = nbRequis();
  let gain = en.erreurs ? 0 : 1, html = `Énigme résolue ${en.erreurs ? `(${en.erreurs} erreur${en.erreurs > 1 ? "s" : ""})` : "sans une erreur : +1 point"}.<br>Le disque du vortex se recharge : <b>${n} sur ${req}</b>.`;
  if (n >= req) {
    partie.resolu = true;
    const sansFaute = Object.values(partie.enigmes).every(e => !e.resolue || !e.erreurs);
    if (sansFaute && req === REPERES) { gain++; html += "<br>Les quatre énigmes sans une faute : <b>+1 point de bonus</b> !"; }
    html += `<br>Les repères sont tous allumés.<br><br><i>${lieu().finChaine || ""}</i> Clique sur <b>« Ouvrir le portail »</b>, sous le disque.`;
  } else { const suite = zoneParId(chaine()[n]); html += `<br><br><i>${suite.revele || `Une nouvelle piste : <b>${suite.nom.toLowerCase()}</b>.`}</i>`; }
  panneau(q.titre, html);
  if (gain) ajouterPoints(gain);
}
$("btnValider").addEventListener("click", validerReponse);
$("btnSuivant").addEventListener("click", passerSuite);
$("btnPortail").addEventListener("click", () => { if (partie.phase === "plateau" && partie.resolu) { $("btnPortail").hidden = true; ouvrirPortail(); } });
// fermer l'énigme avant de répondre : on retourne explorer le décor pour trouver ce qui manque ; on reprend à la même étape
$("btnFermerQ").addEventListener("click", () => {
  const z = lieu().zones.find(z => z.id === partie.enCours), titre = enigmeEnCours().question.titre;
  partie.enCours = null; cacherQuestion();
  panneau(titre, `Énigme mise de côté. Explore le décor pour trouver ce qui te manque, puis reviens sur <b>${z.nom.toLowerCase()}</b> : tu reprendras là où tu en étais.`);
});
$("reponse").addEventListener("keydown", e => { if (e.key === "Enter") validerReponse(); });

// ---------- le portail : le disque s'allume, tourne, s'ouvre ----------
function ouvrirPortail() {
  preparerPortail();
  panneau("Le portail", "Le disque du voyageur apparaît devant toi, ses quatre repères allumés…");
  changerPhase("disque");
}
// ce que le portail prépare : le mode de la consigne et le lieu d'arrivée
function preparerPortail() {
  cacherQuestion();
  const dest = destination();
  partie.essai = 1;
  partie.mode = choisir(dest.modes);
  partie.prochainLieu = partie.etape + 1 < VOYAGE.length - 1 ? choisirLieu(VOYAGE[partie.etape + 1]) : choisir(dest.lieux);
  globe.eclat = null; globe.lon0 = choisir([-100, -40, 60, 110]); globe.lat0 = 15;
}
function afficherConsigne() {
  const dest = destination(), m = partie.mode, z = $("consigne");
  if (!partie.prochainLieu) partie.prochainLieu = choisir(dest.lieux);
  z.hidden = false; $("zoneQuestion").hidden = true;
  panneau("Le vortex", partie.essai === 2 ? "Le gardien t'a renvoyé au portail. Deuxième essai !" : "Le disque s'est ouvert. Au fond du vortex, la Terre tourne…");
  $("consigneDrapeau").hidden = m !== "drapeau"; $("consigneMonument").hidden = m !== "monument";
  const finale = partie.etape + 1 === VOYAGE.length - 1;
  const debut = finale ? "Ramène le crapaud chez lui : téléporte-le vers…" : "Téléporte le crapaud vers…";
  let html;
  if (m === "nom") html = `<span class="grosse">${dest.court}</span>`;
  else if (m === "coordonnees") html = `le pays qui contient le point<br><span class="grosse">${coord(dest.lat, dest.lon)}</span>`;
  else if (m === "nomMonument") html = `le pays du monument<br><span class="grosse">${LIEUX[partie.prochainLieu].monumentNom || LIEUX[partie.prochainLieu].monument}</span>`;
  else if (m === "drapeau") { html = "le pays de ce drapeau :"; drapeauDans($("consigneDrapeau"), VOYAGE[partie.etape + 1]); }
  else { html = `le pays de ce monument :<br><i>${LIEUX[partie.prochainLieu].monument}</i>`; vignette($("consigneMonument"), partie.prochainLieu); }
  $("consigneTexte").innerHTML = fr(`${debut}<br>${html}`);
  // latitude et longitude : seulement en mode coordonnées
  const aide = m === "coordonnees"
    ? "Fais tourner le globe en le faisant glisser, puis clique sur le pays. Lis la latitude et la longitude sur le quadrillage : une ligne tous les 15°. Les lignes dorées : l'équateur et le méridien de Greenwich (0°)."
    : "Fais tourner le globe en le faisant glisser, puis clique sur le pays.";
  const indice = m === "coordonnees" ? `ta destination est vers <b>${coord(dest.lat, dest.lon)}</b> (cercle en pointillés).` : "ta destination est dans le cercle en pointillés.";
  $("consigneAide").innerHTML = fr(partie.essai === 2 ? `<b>2e essai.</b> Indice : ${indice}` : aide);
}
function vignette(canevas, idLieu) {
  const dpr = window.devicePixelRatio || 1, w = Math.round(canevas.clientWidth * dpr) || 320;
  canevas.width = w; canevas.height = Math.round(w * H / L);
  const ecran = ctx, e0 = echelle; ctx = canevas.getContext("2d"); echelle = canevas.width / L;
  try { ctx.setTransform(echelle, 0, 0, echelle, 0, 0); LIEUX[idLieu].decor(0); } finally { ctx = ecran; echelle = e0; }
}

// ---------- le clic sur le globe ----------
function cliquerGlobe(x, y) {
  const ll = deprojeter(x, y); if (!ll) return;
  const [lon, lat] = ll, dest = destination();
  globe.survol = null;
  if (dansPays(dest.id, lon, lat)) {
    const gain = PAS_GAIN_TELEPORT[partie.essai];
    ajouterPoints(gain, `Bien visé ! Le crapaud plonge dans le vortex, direction ${dest.nom}.`);
    partie.apres = "destination"; changerPhase("aspiration");
    return;
  }
  if (partie.essai === 1) {
    partie.chute = { lat, lon, ocean: !paysSous(lon, lat) };
    message(partie.mode === "coordonnees" ? `Raté ! Le vortex se dérègle… Le crapaud tombe vers ${coord(lat, lon)}.` : "Raté ! Le vortex se dérègle… Le crapaud tombe là où tu as cliqué.");
    changerPhase("dereglement");
    return;
  }
  // 2e essai raté : on montre la bonne destination, et le portail y emmène quand même
  message(`Ce n'était pas là. Voici ${dest.nom} : le portail t'y emmène quand même (pas de point).`);
  globe.eclat = dest.id; changerPhase("montrer");
}

// ---------- le souterrain et son énigme : voir enigme.js ----------

// ---------- la fin ----------
function arriverDestination() {
  partie.etape++;
  if (partie.etape >= VOYAGE.length - 1) return victoire();
  chargerLieu(partie.prochainLieu);
}
function ecran(classe, html) { const e = $("ecran"); e.className = classe; $("ecranContenu").innerHTML = fr(html); e.hidden = false; }
function gameOver() {
  changerPhase("gameover");
  ecran("gameover", `<h2>GAME OVER</h2><p>Le crapaud n'a plus de points.</p><p>Tout recommence depuis le début !</p><button id="btnRejouer" type="button">Recommencer</button>`);
  $("btnRejouer").onclick = nouvellePartie;
}
function victoire() {
  changerPhase("victoire");
  ecran("victoire", `<h2>Bienvenue à la maison !</h2><p>Le crapaud est rentré en France, après son tour du monde : ${VOYAGE.slice(1, -1).map(c => PAYS[c].court).join(", ")}.</p><p class="score">${ecrirePoints(partie.points)} points</p><button id="btnRejouer" type="button">Rejouer</button>`);
  $("btnRejouer").onclick = nouvellePartie;
}

// ---------- la boucle : 30 images par seconde ----------
function pas() {
  partie.t++; partie.ph++;
  const ph = partie.ph, P = partie.phase;
  if (P === "arrivee" && ph >= 58) changerPhase("plateau");
  if (P === "disque" && ph === 180) { changerPhase("globe"); afficherConsigne(); }
  if (P === "dereglement" && ph === 70) { creerSouterrain(partie.chute.ocean); changerPhase("souterrain"); cacherQuestion(); majPanneauSouterrain(); }
  if (P === "souterrain") pasSouterrain();
  if (P === "remontee" && ph === 40) { globe.lat0 = 15; changerPhase("globe"); afficherConsigne(); }
  if (P === "montrer") { const d = destination(); viserGlobe(d.lon, d.lat, .08); if (ph === 100) { partie.apres = "destination"; changerPhase("aspiration"); } }
  if ((P === "aspiration" || P === "sortieSouterrain") && ph === 95) arriverDestination();
  if (flash > 0) flash--;
  if (partie.eclatJauge > 0) partie.eclatJauge--;
}

function dessiner() {
  const t = partie.t, P = partie.phase, ph = partie.ph;
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  ctx.clearRect(0, 0, L, H);
  dessinerJauge(t);
  if (P === "souterrain" || P === "remontee" || P === "sortieSouterrain") {
    dessinerSouterrain(t);
    if (P === "remontee" || P === "sortieSouterrain") { ctx.fillStyle = `rgba(255,255,240,${Math.min(1, ph / 35)})`; ctx.fillRect(0, 0, L, H); }
    return;
  }
  if (!partie.lieu) return;
  lieu().decor(t);
  // RÈGLE : jamais d'encadré autour des éléments ; c'est le curseur qui se transforme (voir dessinerCurseur).
  // l'arrivée, vue par les yeux du crapaud : le nouveau décor apparaît au centre, dans le disque,
  // et le disque s'élargit jusqu'à sortir de l'écran ; le tourbillon autour est repoussé
  if (P === "arrivee") dessinerArrivee(t, ph);
  // le portail
  if (["disque", "globe", "aspiration", "dereglement", "montrer"].includes(P)) dessinerPortail(t, P, ph);
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,245,${flash / 20})`; ctx.fillRect(0, 0, L, H); }
  if (P === "plateau" && zoneSurvol && souris) dessinerCurseur(t, zoneSurvol, souris);
  if (P === "globe" && globe.survol && !(glisse && glisse.bouge)) dessinerCurseurGlobe(t, globe.survol);
}
// ---------- la jauge du panneau : le disque du vortex, qui se recharge (on ne le cherche pas dans le décor) ----------
let jaugeEtat = "";
function dessinerJauge(t) {
  const P = partie.phase, visible = (P === "plateau" || P === "arrivee") && !!partie.lieu;
  if ($("jauge").hidden === visible) $("jauge").hidden = !visible;
  if (!visible) return;
  const n = Math.min(nbResolues(), nbRequis()), req = nbRequis(), plein = n >= req;
  const etat = `${n}/${req}`;
  if (etat !== jaugeEtat) {
    jaugeEtat = etat;
    $("jaugeCompte").textContent = `${n} / ${req}`;
    $("jaugeTexte").textContent = plein ? "Chargé ! Le portail t'attend." : n ? "Continue : d'autres énigmes t'attendent." : "Résous les énigmes du décor pour le recharger.";
    $("jauge").classList.toggle("charge", plein);
  }
  const bouton = P === "plateau" && plein;
  if ($("btnPortail").hidden === bouton) $("btnPortail").hidden = !bouton;
  // on dessine le même disque que dans le portail, en petit, sur le canevas de la jauge
  const cj = $("jaugeDisque"), ecran = ctx;
  ctx = cj.getContext("2d");
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cj.width, cj.height);
    const { x, y, r, rVortex } = DISQUE, k = cj.width / (2 * (r + 8));
    ctx.setTransform(k, 0, 0, k, cj.width / 2 - x * k, cj.height / 2 - y * k);
    const allumes = Math.round(n * REPERES / req), eclat = partie.eclatJauge / 30;
    dessinerDisque(t, { reperes: allumes, eclat, rot: plein ? t * .01 : 0 });
    // au centre, le vortex grandit à mesure que le disque se recharge
    if (n) dessinerVortex(x, y, rVortex * (.25 + .75 * n / req) * (plein ? 1 + .03 * Math.sin(t / 6) : 1), t, n / req);
    if (eclat > 0) lueurAdd(x, y, rVortex * 1.2, "170,255,230", .5 * eclat);
  } finally { ctx = ecran; }
}
// le curseur transformé, au survol d'un élément : une loupe dorée qui respire et le nom de l'élément ;
// sur le globe : un point d'atterrissage doré, avec un petit vortex qui tourne au centre
function dessinerCurseurGlobe(t, [x, y]) {
  const p = 1 + .1 * Math.sin(t / 4);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(0, 1.2, 4.4 * p, 1.6);                        // l'ombre de l'atterrissage
  ctx.strokeStyle = "#5a3b14"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 3.6 * p, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = OR_C; ctx.lineWidth = .8; ctx.stroke();
  dessinerVortex(0, 0, 2.2, t * 2, 1);
  ctx.restore();
}
function dessinerCurseur(t, z, [x, y]) {
  const p = 1 + .08 * Math.sin(t / 4);
  ctx.save(); ctx.translate(x, y);
  {
    ctx.scale(p, p);
    trait([[2.6, 2.6], [6.5, 6.5]], "#5a3b14", 2); trait([[2.6, 2.6], [6.5, 6.5]], OR, 1.2);
    ctx.fillStyle = "rgba(255,250,230,.25)"; rond(0, 0, 3.6);
    ctx.strokeStyle = "#5a3b14"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = OR_C; ctx.lineWidth = .9; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ovale(-1.2, -1.3, 1, .6, -.6);
  }
  ctx.restore();
  const droite = x < L - 60;
  texte(z.nom, x + (droite ? 9 : -9), y - 6, { taille: 5, couleur: "#fff6dc", contour: "rgba(30,20,10,.85)", police: "system-ui, sans-serif", align: droite ? "left" : "right" });
}
function dessinerArrivee(t, ph) {
  const { x, y, r, rVortex } = DISQUE;
  const u = Math.max(0, Math.min(1, (ph - 6) / 50)), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
  const s = 1 + 2.6 * e, trou = rVortex * s;
  brumeVortex(x, y, trou, t, 1);
  // la couronne du disque, qui s'élargit en tournant : on ne garde que l'anneau, le centre montre le décor
  ctx.save();
  ctx.beginPath(); ctx.rect(-L, -H, 3 * L, 3 * H); ctx.arc(x, y, trou, 0, Math.PI * 2); ctx.clip("evenodd");
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  dessinerDisque(t, { rot: e * 1.4, reperes: 4 });
  ctx.restore();
  // le bord lumineux de l'ouverture
  ctx.save(); ctx.strokeStyle = `rgba(170,255,230,${.7 * (1 - e)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, trou, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  // l'éclair blanc de la sortie du vortex, qui retombe
  ctx.fillStyle = `rgba(255,255,245,${Math.max(0, 1 - ph / 12)})`; ctx.fillRect(0, 0, L, H);
}
function dessinerPortail(t, P, ph) {
  const { x, y, r, rVortex } = DISQUE;
  // on plonge : la vue fonce vers le centre du vortex, en tournant
  const plonge = P === "aspiration" || P === "dereglement", up = Math.min(1, ph / 60);
  if (plonge) { ctx.save(); ctx.translate(x, y); ctx.scale(1 + 4 * up * up, 1 + 4 * up * up); ctx.rotate((P === "dereglement" ? -1 : 1) * .8 * up * up); ctx.translate(-x, -y); }
  // le monde autour disparaît dans le tourbillon : on ne voit plus que le disque
  const cache = P === "disque" ? Math.max(0, Math.min(1, (ph - 4) / 26)) : 1;
  // RÈGLE : le disque n'est pas dans le décor, le crapaud l'a toujours sur lui ; il apparaît au centre de l'écran en grandissant
  const sx = x, sy = y, s0 = .1;
  const v = P === "disque" ? Math.min(1, ph / 42) : 1, ev = v < .5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2;
  const dx = sx + (x - sx) * ev, dy = sy + (y - sy) * ev, ds = s0 + (1 - s0) * ev;
  if (P === "disque" && ph < 20) lueurAdd(sx, sy, 26, "140,255,220", .7 * (1 - ph / 20));        // un éclat au centre, d'où il apparaît
  brumeVortex(dx, dy, (r - .5) * ds, t, cache, P === "dereglement" ? Math.min(1, ph / 25) : 0);
  // le disque monte du sol, ses repères s'allument, il fait un tour, puis s'ouvre
  // les repères arrivent déjà allumés : le disque a été chargé dans la jauge
  let montee = 1, reperes = 4, rot = 0, ouvert = 1, globeA = 1, eclat = 0;
  if (P === "disque") {
    montee = Math.min(1, ph / 8);
    const u = Math.max(0, Math.min(1, (ph - 56) / 26)); rot = (1 - Math.cos(Math.PI * u)) * Math.PI;
    ouvert = Math.max(0, Math.min(1, (ph - 80) / 50)); globeA = Math.max(0, Math.min(1, (ph - 140) / 18));       // l'ouverture dure 50 images (≈ 1,7 s)
  }
  // la Terre monte des profondeurs du vortex : elle grandit depuis le centre
  const u = P === "disque" ? Math.max(0, Math.min(1, (ph - 140) / 34)) : 1, gs = .2 + .8 * (1 - (1 - u) ** 3);
  if (P === "aspiration") globeA = 1 - Math.min(1, ph / 18);           // à la plongée, la Terre s'efface : on tombe dans le tourbillon
  if (P === "dereglement") globeA = 1 - Math.min(1, ph / 20);
  // pendant la plongée, le tourbillon accélère
  const tv = plonge ? t + ph * ph * .06 : t;
  ctx.save(); ctx.translate(dx, dy); ctx.scale(ds, ds); ctx.translate(-x, -y);
  dessinerDisque(t, { rot, reperes, eclat, alpha: montee });
  const d = P === "dereglement" ? Math.min(1, ph / 25) : 0;
  // le vortex naît tout petit au centre, puis s'élargit lentement jusqu'au bord du disque
  const Rv = ouvert > 0 ? rVortex * (.04 + .96 * ouvert * ouvert * (3 - 2 * ouvert)) : 0;
  dessinerVortex(x, y, Rv, tv, ouvert, d);
  ctx.restore();
  // la Terre, au fond du vortex ; autour d'elle, l'eau continue de tourner
  if (globeA > 0) {
    ctx.save(); ctx.translate(globe.cx, globe.cy); ctx.scale(gs, gs); ctx.translate(-globe.cx, -globe.cy);
    dessinerGlobe(t, globeA, { indice: partie.essai === 2 ? destination() : null, sansEtiquettes: plonge || gs < 1 });
    ctx.restore();
    brasVortex(x, y, Rv, globe.R * gs * .86, Rv, tv, ouvert * Math.min(1, globeA * 1.5), d);
  }
  if (plonge) {
    ctx.restore();
    if (P === "aspiration" && ph > 55) { lueurAdd(x, y, 20 + (ph - 55) * 3, "200,255,235", Math.min(1, (ph - 55) / 30)); ctx.fillStyle = `rgba(235,255,245,${Math.min(1, Math.max(0, (ph - 65) / 28))})`; ctx.fillRect(0, 0, L, H); }
    if (P === "dereglement" && ph > 45) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, (ph - 45) / 22)})`; ctx.fillRect(0, 0, L, H); }
  }
}

let dernier = performance.now(), cumul = 0;
function boucle(maintenant) {
  cumul += Math.min(200, maintenant - dernier); dernier = maintenant;
  while (cumul >= 1000 / 30) { if (partie.phase !== "accueil" && partie.phase !== "gameover" && partie.phase !== "victoire") pas(); else partie.t++; cumul -= 1000 / 30; }
  try { if (accueilVisible()) dessinerVignette(); else dessiner(); } catch (e) { console.error(e); }
  requestAnimationFrame(boucle);
}
new ResizeObserver(() => {
  const r = $("cadreJeu").getBoundingClientRect();
  const e = Math.max(.5, Math.min(r.width / L, r.height / H));
  const w = Math.floor(L * e), h = Math.floor(H * e), dpr = window.devicePixelRatio || 1;
  cv.style.width = w + "px"; cv.style.height = h + "px";
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  echelle = cv.width / L;
}).observe($("cadreJeu"));

// ---------- les boutons ----------
// ---------- l'accueil : comme les autres jeux du crapaud, on donne son prénom et son nom ----------
const CLE_ELEVE = "teleportation-eleve";
let nomEleve = ""; try { nomEleve = (JSON.parse(localStorage.getItem(CLE_ELEVE)) || {}).nom || ""; } catch (e) {}
const accueilVisible = () => document.body.classList.contains("sans-nom");
function majEleve() { $("eleveInfo").textContent = nomEleve ? "👤 " + nomEleve : ""; }
function montrerAccueil() { document.body.classList.add("sans-nom"); $("champNom").value = nomEleve; setTimeout(() => $("champNom").focus(), 0); }
function commencer() {
  const champ = $("champNom"), nom = champ.value.trim().replace(/\s+/g, " ");
  if (nom.length < 2) { $("erreurNom").textContent = "Écris ton prénom et ton nom."; champ.focus(); return; }
  nomEleve = nom; try { localStorage.setItem(CLE_ELEVE, JSON.stringify({ nom })); } catch (e) {}
  $("erreurNom").textContent = ""; champ.blur();
  document.body.classList.remove("sans-nom"); majEleve();
  nouvellePartie();
}
$("btnCommencer").onclick = commencer;
$("champNom").addEventListener("keydown", e => { if (e.key === "Enter") commencer(); });
$("eleveInfo").onclick = () => { if (confirm("Changer d'élève ? La partie en cours sera perdue.")) montrerAccueil(); };
// la vignette de l'accueil : le disque du voyageur s'ouvre sur la Terre qui tourne, et le crapaud d'or le regarde
function vignetteAccueil(t) {
  ctx.fillStyle = degrade(0, H, "#0b1626", "#14283d", "#0b121b"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 70; k++) { const a = .35 + .65 * Math.abs(Math.sin(t / 25 + k)); ctx.fillStyle = `rgba(255,248,220,${a * .8})`; rond(bruit(k) * L, bruit(k + 99) * H, .3 + bruit(k + 7) * .5); }
  lueurAdd(DISQUE.x, DISQUE.y, 110, "120,255,220", .25);
  dessinerDisque(t, { rot: t / 120, reperes: 4, eclat: (Math.sin(t / 12) + 1) / 2 });
  dessinerVortex(DISQUE.x, DISQUE.y, DISQUE.rVortex, t, 1, 0);
  const sauve = { R: globe.R, lon0: globe.lon0, lat0: globe.lat0, cx: globe.cx, cy: globe.cy };
  Object.assign(globe, { R: 30, lon0: (t * .6) % 360 - 180, lat0: 15, cx: DISQUE.x, cy: DISQUE.y });
  try { dessinerGlobe(t, .95, { sansEtiquettes: true }); } finally { Object.assign(globe, sauve); }
  // le crapaud d'or, en grand, qui regarde le disque (il sautille de temps en temps)
  const saut = Math.max(0, Math.sin(t / 22)) ** 6 * 6;
  ctx.save(); ctx.translate(26, 128 - saut); ctx.scale(2.6, 2.6); dessinerCrapaud({ x: 0, y: 0, auSol: saut < .5, dir: 1, vx: 0, vy: 0 }, t); ctx.restore();
  texte("TÉLÉPORTATION", L / 2, 172, { taille: 9, couleur: OR_C, contour: NOIR });
}
function dessinerVignette() {
  const v = $("vignette"), dpr = window.devicePixelRatio || 1, w = Math.round(v.clientWidth * dpr); if (!w) return;
  if (v.width !== w) { v.width = w; v.height = Math.round(w * H / L); }
  const ecranCtx = ctx, e0 = echelle; ctx = v.getContext("2d"); echelle = v.width / L;
  try { ctx.setTransform(echelle, 0, 0, echelle, 0, 0); vignetteAccueil(partie.t); } finally { ctx = ecranCtx; echelle = e0; }
}
$("btnRecommencer").onclick = () => { if (confirm("Recommencer toute la partie ?")) nouvellePartie(); };
if (TEST) {
  document.body.classList.add("mode-test");
  // aller directement à une destination : la liste de tous les lieux ; on recommence une partie à cette étape du voyage
  for (const [cle, l] of Object.entries(LIEUX)) { const o = document.createElement("option"); o.value = cle; o.textContent = `${l.nom} (${PAYS[l.pays].court})`; $("testLieu").append(o); }
  for (const [v, t] of [["~ocean", "Le souterrain sous l'océan"], ["~terre", "Le souterrain sous la terre"]]) { const o = document.createElement("option"); o.value = v; o.textContent = t; $("testLieu").append(o); }
  if (LIEU_TEST && LIEUX[LIEU_TEST]) $("testLieu").value = LIEU_TEST;
  $("testLieu").onchange = () => {
    const cle = $("testLieu").value; if (!cle) return;
    // le souterrain : on part du lieu en cours (la tour Eiffel au départ), comme après un mauvais clic sur le globe
    if (cle[0] === "~") {
      $("testLieu").blur(); $("testLieu").value = "";
      if (partie.lieu) LIEU_TEST = partie.lieu;
      cacherQuestion(); if (typeof fermerCalc === "function") { fermerCalc(); calc.enigme = null; }
      nouvellePartie(); preparerPortail();
      partie.chute = { lat: 0, lon: -30, ocean: cle === "~ocean" };
      changerPhase("dereglement"); partie.ph = 69;
      return;
    }
    LIEU_TEST = cle;
    cacherQuestion(); if (typeof fermerCalc === "function") { fermerCalc(); calc.enigme = null; }
    $("testLieu").blur();
    nouvellePartie();
  };
  // en test : résout d'un coup les énigmes du plateau, sans erreur
  // passer UNE énigme : celle qui est ouverte, sinon la prochaine de la chaîne (Maj + clic : toutes celles qui restent)
  $("btnTestPasser").onclick = ev => {
    if (partie.phase !== "plateau") return;
    for (const z of chaine().map(zoneParId)) {
      if (partie.resolu) break;
      if (partie.enigmes[z.id]?.resolue) continue;
      const id = partie.enCours && !partie.enigmes[partie.enCours]?.resolue ? partie.enCours : z.id;
      partie.enigmes[id] = { question: { titre: "Test", intro: "", etapes: [] }, etapeQ: 0, erreurs: 0, erreursEtape: 0, resolue: false };
      partie.enCours = id; $("reponse").disabled = false; $("btnValider").hidden = false; $("btnSuivant").hidden = true;
      etapeSuivante();
      if (!ev.shiftKey) break;
    }
  };
}
// le démarrage : sans nom, l'accueil ; avec un nom déjà donné, on part tout de suite
partie.lieu = "tourEiffel";
majEleve();
if (nomEleve && !new URLSearchParams(location.search).has("accueil")) nouvellePartie(); else montrerAccueil();
requestAnimationFrame(boucle);
