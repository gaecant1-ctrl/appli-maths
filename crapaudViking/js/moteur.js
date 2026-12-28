// ============================================================
//  Le crapaud et le corbeau d'Odin : la saga du Nord — LE MOTEUR
//  Même fonctionnement que « Le crapaud et le dragon » : un monde de 240 × 180, 30 images par seconde ;
//  le décor pose les questions, on répond dans le panneau de droite. Les escales sont dans escales.js.
//  (Le code garde les noms « chouette » hérités du jeu d'Ulysse : ici, c'est Huginn, le corbeau d'Odin.)
// ============================================================
const SAUT = -6;                                     // environ 36 de haut

// ---------- Élève ----------
const CLE_ELEVE = "crapaudViking.eleve";
const POINTS_DEPART = 10, POINT_BON = 1, POINT_FAUX = 2;
let eleve = { nom: "", plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART };
let enregistre = null;
function empreinte(e) {
  const m = e.meilleur;
  const t = "viking✦" + [e.nom, e.plateaux, e.record, e.reponses, e.bonnes, e.points].join("✦") + (m ? "✦" + [m.points, m.reponses, m.bonnes].join("✦") : "") + (e.etoiles && e.etoiles.length ? "✦★" + e.etoiles.join(",") : "") + (e.aidees && e.aidees.length ? "✦✋" + e.aidees.join(",") : "");
  let h = 2166136261;
  for (let k = 0; k < t.length; k++) { h ^= t.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36);
}
try {
  const e = JSON.parse(localStorage.getItem(CLE_ELEVE));
  if (e && typeof e.nom === "string" && e.cle === empreinte(e))
    enregistre = { pileHuginn: Array.isArray(e.pileHuginn) ? e.pileHuginn.filter(k => Number.isInteger(k)) : [], derniereHuginn: Number.isInteger(e.derniereHuginn) ? e.derniereHuginn : null, nom: e.nom, plateaux: e.plateaux | 0, record: e.record | 0, reponses: e.reponses | 0, bonnes: e.bonnes | 0, points: e.points | 0, meilleur: e.meilleur || null, etoiles: Array.isArray(e.etoiles) ? e.etoiles.filter(k => Number.isInteger(k)) : [], aidees: Array.isArray(e.aidees) ? e.aidees.filter(k => Number.isInteger(k)) : [] };
} catch (e) {}
const sauverEleve = () => { try { localStorage.setItem(CLE_ELEVE, JSON.stringify({ ...eleve, cle: empreinte(eleve) })); } catch (e) {} };
const prenom = () => eleve.nom.split(" ")[0];

// ---------- État de la partie ----------
let niv, heros, gardien, P = {}, partie = { image: 0, fin: null, niveau: 0, minuteurs: [] }, question = null, questionCorrigee = null, choixFait = -1;
let parcours = { reponses: 0, bonnes: 0, points: POINTS_DEPART, fautes: {}, aides: {} };      // fautes : le nombre d'erreurs de ce voyage, escale par escale
let suiteEnAttente = null;
// un minuteur, compté en images de jeu (il s'arrête quand le jeu est en pause)
const apres = (n, fn) => partie.minuteurs.push({ n, fn });

function compterReponse(ok) {
  eleve.reponses++; parcours.reponses++;
  if (ok) { eleve.bonnes++; parcours.bonnes++; }
  else { const f = parcours.fautes || (parcours.fautes = {}); f[partie.niveau] = (f[partie.niveau] || 0) + 1; }
  const avant = parcours.points;
  parcours.points = Math.max(0, parcours.points + (ok ? POINT_BON : -((niv && niv.pointFaux) ?? POINT_FAUX)));
  eleve.points = parcours.points;
  sauverEleve();
  majPoints(parcours.points - avant);
}
// Le gain de points : des pièces d'argent marquées de la rune ᚠ (fé, la richesse) jaillissent du jeu et volent
// jusqu'à la bourse ; le compteur monte d'un cran à chaque pièce qui tinte. Une perte : les pièces s'échappent
// de la bourse et tombent, la bourse tremble.
let pointsAffiches = null;
function majPoints(delta) {
  const p = $("points"), badge = $("badgePoints");
  majDanger();
  const d = $("deltaPoints"); d.className = ""; d.textContent = "";
  if (pointsAffiches === null || !delta) { pointsAffiches = parcours.points; p.textContent = parcours.points; return; }
  d.textContent = delta > 0 ? `+${delta}` : `−${-delta}`; void d.offsetWidth; d.className = delta > 0 ? "gain" : "perte";
  const cible = badge.querySelector(".piece").getBoundingClientRect(), ex = cible.left + cible.width / 2, ey = cible.top + cible.height / 2;
  if (delta > 0) {
    const cr = cv.getBoundingClientRect(), n = Math.min(delta, 6);
    for (let k = 0; k < n; k++) {
      const x0 = cr.left + cr.width * (.42 + .16 * Math.random()), y0 = cr.top + cr.height * (.45 + .15 * Math.random());
      const mx = (x0 + ex) / 2 + (Math.random() - .5) * 160, my = Math.min(y0, ey) - 90 - Math.random() * 60;
      const piece = document.createElement("span"); piece.className = "piece piece-vol"; piece.textContent = "ᚠ"; piece.setAttribute("aria-hidden", "true");
      document.body.appendChild(piece);
      const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * ex, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * ey;
        pts.push({ transform: `translate(${x - 11}px, ${y - 11}px) scale(${i === 0 ? .2 : 1.6 - .6 * u}) rotate(${u * 360}deg)`, opacity: i === 0 ? 0 : 1 }); }
      const a = piece.animate(pts, { duration: 900, delay: k * 140, easing: "cubic-bezier(.3,.1,.5,1)", fill: "both" });
      a.onfinish = () => {
        piece.remove(); pointsAffiches = Math.min(parcours.points, pointsAffiches + (k === n - 1 ? delta - (n - 1) : 1)); p.textContent = pointsAffiches;
        badge.classList.remove("tinte"); void badge.offsetWidth; badge.classList.add("tinte"); son("argent");
      };
    }
  } else {
    pointsAffiches = parcours.points; p.textContent = parcours.points;
    badge.classList.remove("secoue"); void badge.offsetWidth; badge.classList.add("secoue");
    for (let k = 0; k < Math.min(-delta, 6); k++) {
      const piece = document.createElement("span"); piece.className = "piece piece-vol perdue"; piece.textContent = "ᚠ"; piece.setAttribute("aria-hidden", "true");
      document.body.appendChild(piece);
      const dx = (k - .5) * 50 + (Math.random() - .5) * 30, pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push({ transform: `translate(${ex - 11 + dx * u}px, ${ey - 11 - 40 * u + 220 * u * u}px) rotate(${dx * 4 * u}deg)`, opacity: 1 - u * u }); }
      piece.animate(pts, { duration: 1100, delay: k * 120, easing: "linear", fill: "both" }).onfinish = () => piece.remove();
    }
  }
}

// ---------- Le danger : Huginn, le corbeau d'Odin, vient en aide ----------
// À 1 ou 2 points, un halo rouge entoure le jeu et le bouton « Appeler Huginn » apparaît (une fois par escale).
// Le corbeau pose une énigme (le jeu est en pause) : juste, +5 points ; faux, −2 points.
let enigme = null, questionSauvee = null;
const enDanger = () => !partie.fin && parcours.points > 0 && parcours.points < 3;
function majDanger() {
  const d = enDanger();
  $("cadreJeu").classList.toggle("danger", d);
  $("badgePoints").classList.toggle("danger", d);
  $("btnChouette").hidden = !d || !!partie.chouetteUtilisee || !!partie.chouette || !!suiteEnAttente || $("ecranJeu").classList.contains("visible");
}
function appelerChouette(test) {
  if (partie.fin || partie.chouette || suiteEnAttente || (!test && (!enDanger() || partie.chouetteUtilisee))) return;
  partie.chouetteUtilisee = true;
  for (const k in touches) touches[k] = false;
  enigme = nouvelleEnigme();
  questionSauvee = question; question = null;
  partie.chouette = { t: 0, phase: "arrive", x: L + 20, y: 20 };
  majDanger(); panneauChouette("arrive"); son("chouette");
}
// le prix du voyage : avant d'emporter le crapaud d'un lieu à l'autre, Huginn pose une énigme (juste : +1 et on s'envole ; faux : −2 et une autre)
function demanderPrixVoyage(n, texte) {
  for (const k in touches) touches[k] = false;
  partie.voyage = { n, texte }; enigme = nouvelleEnigme();
  partie.chouette = { t: 0, phase: "arrive", x: L + 20, y: 20, voyage: true, c: dernierCrapaud ? [...dernierCrapaud] : [heros.x + HW / 2, heros.y + HH] };
  panneauChouette("arrive"); son("chouette");
}
function panneauChouette(etape) {
  $("titreQuestions").textContent = "Huginn, le corbeau d'Odin"; $("btnAide").hidden = true; montrerAide(false); $("compteur").hidden = true; $("bulle").hidden = true;
  $("choix").hidden = true; $("btnAction").hidden = true; $("btnAction2").hidden = true;
  const zone = $("calcul"), champ = $("champReponse");
  $("retour").className = "vide";
  if (etape === "arrive") { zone.className = "calcul attente chouette"; zone.innerHTML = "Un battement d'ailes noires… Huginn, le corbeau d'Odin, arrive !"; $("formReponse").style.display = "none"; champ.disabled = true; return; }
  zone.className = "calcul chouette";
  zone.innerHTML = fr(`<div class="chouette-panneau"><span class="sceau-chouette" aria-hidden="true"></span><span>${partie.voyage ? "« Croâ ! Je t'emporte plus loin, petit crapaud. Mais le voyage a un prix : résous mon énigme. »" : "« Croâ ! Petit crapaud d'or, Odin m'envoie. Résous mon énigme : <b>+5 points</b>. Si tu te trompes, tu en perdras 2. »"}</span></div><div class="enigme">« ${enigme.texte} »</div>`);
  $("formReponse").style.display = ""; champ.placeholder = "Ta réponse"; champ.disabled = false; $("btnValider").disabled = false; champ.value = ""; champ.focus();
}
function repondreChouette() {
  const t = $("champReponse").value.replace(/\s/g, ""), r = $("retour");
  if (!/^\d+$/.test(t)) { r.className = "aide"; r.textContent = "Écris un nombre entier."; $("champReponse").focus(); return; }
  const ok = +t === enigme.r;
  if (partie.voyage) { repondrePrixVoyage(ok); return; }
  compterReponse(ok);
  if (ok) { parcours.points += 4; eleve.points = parcours.points; sauverEleve(); majPoints(5); son("bravo"); }
  else son("faux");
  if (partie.chouette) { partie.chouette.phase = ok ? "benit" : "part"; partie.chouette.tp = 0; }
  r.className = ok ? "ok" : "ko";
  r.textContent = fr(ok ? "Juste ! Huginn croasse de joie : +5 points." : lignes("❌ " + enigme.correction + " — Huginn s'envole vers Odin : −2 points."));
  enigme = null;
  $("formReponse").style.display = "none"; $("champReponse").disabled = true;
  suiteEnAttente = () => { if (partie.chouette) { partie.chouette.phase = "part"; partie.chouette.tp = 0; } question = questionSauvee; questionSauvee = null; majPanneau(); };
  const b = $("btnSuiteCorrection"); b.textContent = parcours.points <= 0 ? "Tu n'as plus de points… →" : "Continuer →"; b.hidden = false; b.focus();
  majDanger();
}
function repondrePrixVoyage(ok) {
  compterReponse(ok); son(ok ? "bravo" : "faux");
  const r = $("retour");
  if (!ok) {      /* une autre énigme, tout de suite ; pas de correction */
    if (parcours.points <= 0) { partie.voyage = null; partie.chouette = null; enigme = null; finDePartie(); return; }
    enigme = nouvelleEnigme(); panneauChouette("enigme");
    r.className = "ko"; r.textContent = fr("❌ Ce n'est pas ça : −2 points. Huginn t'en pose une autre."); return;
  }
  enigme = null; partie.chouette.phase = "benit"; partie.chouette.tp = 0;
  r.className = "ok"; r.textContent = fr("Juste ! Le voyage est payé : Huginn t'emporte.");
  $("formReponse").style.display = "none"; $("champReponse").disabled = true;
  suiteEnAttente = () => { if (partie.chouette) { partie.chouette.phase = "prend"; partie.chouette.tp = 0; } son("chouette"); };
  const b = $("btnSuiteCorrection"); b.textContent = "Continuer →"; b.hidden = false; b.focus();
}
$("btnChouette").onclick = () => appelerChouette();
$("btnTestChouette").onclick = () => appelerChouette(true);
// le vol de la chouette : elle arrive de la droite, se pose en haut de l'écran ; « benit » : une pluie de lumière
function bougerChouette() {
  const C = partie.chouette; if (!C) return;
  C.t++; C.tp = (C.tp || 0) + 1;
  if (C.voyage) {      /* le voyage : il se pose à côté du crapaud, pose son énigme, puis vient le saisir */
    if (C.phase === "arrive" && C.t > VOYAGE.arrive) { C.phase = "pose"; panneauChouette("enigme"); }
    if (C.phase === "prend" && C.tp >= VOYAGE.prend) { const V = partie.voyage, c = C.c; partie.voyage = null; partie.chouette = null;
      partie.transport = { sorte: "prise", t: 40, n: V.n + 1, texte: V.texte, cible: c }; son("saut"); }
    return;
  }
  const perche = [L - 34, 30];
  if (C.phase === "arrive") { C.x += (perche[0] - C.x) * .07; C.y = perche[1] - 14 * Math.sin(Math.min(1, C.t / 50) * Math.PI); if (C.t > 50) { C.phase = "pose"; panneauChouette("enigme"); } }
  else if (C.phase === "part") { C.x -= 2.6; C.y -= 1.4; if (C.tp > 90) { partie.chouette = null; majDanger(); } }
  else { C.x = perche[0]; C.y = perche[1]; }
}
// Huginn (la star) : la scène s'assombrit, le grand corbeau descend au premier plan, auréolé d'or ; ses yeux s'allument quand il parle
const lisse = u => u * u * (3 - 2 * u);
// Huginn appelé : le corbeau aux entrelacs (img/huginn.png), carré ; œil et bec en fractions de l'image
const IMG_HUGINN = new Image(); IMG_HUGINN.src = "img/huginn-pose.png?v=6";      /* le même Huginn partout : posé, de profil (même planche que le vol) */
const HUGINN_OEIL = [.225, .063], HUGINN_BEC = [.01, .094];
// Huginn en vol : la bande du battement d'ailes ; en secours, une image fixe (ailes gravées de runes, tournée vers la gauche)
const IMG_HUGINN_VOL = new Image(); IMG_HUGINN_VOL.src = "img/huginn-vol.png";
const SERRES_VOL = [.6, .74];
// (x, y) : ses serres ; w : son envergure ; dir : -1 vers la gauche, 1 vers la droite. Les ailes battent (l'image s'étire)
// le cycle de vol complet : seize poses (planche « Cycle de vol complet – le corbeau d'Odin »), jouées en boucle ; elles regardent vers la droite
const IMG_HUGINN_AILES = new Image(); IMG_HUGINN_AILES.src = "img/huginn-vol16.png?v=2";
const AILES = { n: 16, zoom: 1.3,      /* serres : où sont ses pattes dans chacune des seize poses (8 à 11 : cachées par les ailes, sous le ventre) */
  serres: [[0.356, 0.585], [0.394, 0.735], [0.388, 0.780], [0.375, 0.795], [0.388, 0.780], [0.388, 0.765], [0.378, 0.760], [0.381, 0.500], [0.381, 0.500], [0.381, 0.500], [0.381, 0.500], [0.366, 0.645], [0.378, 0.645], [0.388, 0.665], [0.381, 0.610], [0.356, 0.585]] };      /* zoom : l'oiseau occupe moins de place dans sa case que dans l'ancienne image */
// rentre : les mains vides, il replie les pattes (les poses où elles sont cachées sous le ventre : 8 à 11, plus le plané 1 et 16)
const POSES_RENTREES = [0, 7, 8, 9, 10, 9, 8, 7, 15];
function huginnEnVol(x, y, w, t, dir = -1, rentre = false) {
  const S = IMG_HUGINN_AILES;
  if (S.naturalWidth) {
    w *= AILES.zoom; const cw = S.naturalWidth / AILES.n, chh = S.naturalHeight, h = w * chh / cw, i = rentre ? POSES_RENTREES[Math.floor(t / 2) % POSES_RENTREES.length] : Math.floor(t / 2) % AILES.n;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir > 0 ? 1 : -1, 1);
    const [sx, sy] = AILES.serres[i]; ctx.drawImage(S, i * cw, 0, cw, chh, -sx * w, -sy * h, w, h);
    ctx.restore(); return;
  }
  const I = IMG_HUGINN_VOL; if (!I.naturalWidth) { corbeau(x, y - 6, w / 22, t, 1, dir); return; }
  const h = w * I.naturalHeight / I.naturalWidth, k = 1 + .12 * Math.sin(t / 3.4);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? 1 : -1, 1); ctx.rotate(Math.sin(t / 17) * .04);
  ctx.drawImage(I, -SERRES_VOL[0] * w, -SERRES_VOL[1] * h * k, w, h * k);
  ctx.restore();
}
function dessinerChouetteImage(C, t) {
  const e = C.phase === "arrive" ? lisse(Math.min(1, C.t / 45)) : C.phase === "part" ? 1 - lisse(Math.min(1, C.tp / 45)) : 1;
  if (e <= 0) return true;
  ctx.save();
  ctx.fillStyle = `rgba(6,8,20,${.62 * e})`; ctx.fillRect(0, 0, L, H);
  const cx = L * .68, cy = H * .66 - (1 - e) * (C.phase === "part" ? 60 : 40) + Math.sin(t / 22) * 1.5, s = 7.5;
  const g = ctx.createRadialGradient(cx - 10, cy - 48, 4, cx - 10, cy - 48, 90); g.addColorStop(0, `rgba(255,214,120,${.45 * e})`); g.addColorStop(.5, `rgba(255,190,90,${.15 * e})`); g.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + t / 90, r = 62 * (1 + .08 * Math.sin(t / 15 + k)); ctx.fillStyle = `rgba(255,236,170,${e * (.4 + .4 * Math.sin(t / 7 + k))})`; rond(cx - 10 + Math.cos(a) * r * .9, cy - 48 + Math.sin(a) * r * .75, .7); }
  const img = IMG_HUGINN.complete && IMG_HUGINN.naturalWidth > 0, T = 128, ix = cx - 74, iy = cy - 112 + (C.phase === "pose" || C.phase === "benit" ? 0 : Math.sin(t / 6) * 2);
  ctx.globalAlpha = e;
  if (img) ctx.drawImage(IMG_HUGINN, ix, iy, T, T); else corbeau(cx, cy, s, t, C.phase === "pose" || C.phase === "benit" ? 0 : .5, -1);
  ctx.globalAlpha = 1;
  if (C.phase === "pose" || C.phase === "benit") {
    const [ex, ey] = img ? [ix + HUGINN_OEIL[0] * T, iy + HUGINN_OEIL[1] * T] : [cx - 4.5 * s, cy - 5.9 * s], r = img ? 6 : 9, lueur = .45 + .25 * Math.sin(t / 9), gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
    gg.addColorStop(0, `rgba(255,210,90,${lueur})`); gg.addColorStop(1, "rgba(255,170,50,0)"); ctx.fillStyle = gg; rond(ex, ey, r);
  }
  ctx.restore();
  return true;
}
// le sceau rond de Huginn (bouton et panneau) : son portrait, dessiné une fois
function sceauCorbeau() {
  // le portrait de Huginn : l'image du corbeau aux entrelacs (js/huginn-sceau.js) ; à défaut, le corbeau dessiné
  if (typeof SCEAU_HUGINN === "string") { document.documentElement.style.setProperty("--sceau-corbeau", `url(${SCEAU_HUGINN})`); return; }
  const c = document.createElement("canvas"); c.width = c.height = 96; const ecran = ctx; ctx = c.getContext("2d");
  try { ctx.fillStyle = "#1b2030"; ctx.fillRect(0, 0, 96, 96); const g = ctx.createRadialGradient(48, 40, 4, 48, 40, 50); g.addColorStop(0, "rgba(255,210,120,.55)"); g.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96); corbeau(62, 78, 9.5, 0, 0, -1); } finally { ctx = ecran; }
  document.documentElement.style.setProperty("--sceau-corbeau", `url(${c.toDataURL()})`);
}
setTimeout(sceauCorbeau);
// le voyage : Huginn arrive en vol, se pose au sol à côté du crapaud (à l'échelle de la scène), puis s'envole le saisir
const VOYAGE = { arrive: 60, prend: 16 };
// posé et en vol à la même échelle : on égale la distance de l'œil au bout du bec (mesurée sur les deux images :
// 60 px sur l'image posée, haute de 287 px ; 33 px dans une case de vol, large de 320 px)
const hauteurHuginnPose = () => TAILLE_HUGINN * AILES.zoom * 33 / 320 * 287 / 60;
function dessinerHuginnVoyage(C, t) {
  const c = C.c, P2 = niv.percheVoyage;      /* un perchoir du décor (le promontoire de la mer), sinon le sol à côté du crapaud */
  const aDroite = P2 ? P2[0] > c[0] : c[0] < L - 40, perche = P2 ? [...P2] : [c[0] + (aDroite ? 16 : -16), c[1]], prise = [c[0], c[1] - HH - 1], dir = aDroite ? -1 : 1;
  if (C.phase === "arrive") {
    const u = lisse(Math.min(1, C.t / VOYAGE.arrive)), de = [aDroite ? L + 40 : -40, 10];
    huginnEnVol(de[0] + (perche[0] - de[0]) * u, de[1] + (perche[1] - de[1]) * u - Math.sin(u * Math.PI) * 14, TAILLE_HUGINN, t, dir); return;
  }
  if (C.phase === "prend") { const u = lisse(Math.min(1, C.tp / VOYAGE.prend)); huginnEnVol(perche[0] + (prise[0] - perche[0]) * u, perche[1] + (prise[1] - perche[1]) * u - Math.sin(u * Math.PI) * 6, TAILLE_HUGINN, t, dir); return; }
  const I = IMG_HUGINN_POSE, h = hauteurHuginnPose(), w = h * I.naturalWidth / I.naturalHeight;      /* posé, tourné vers le crapaud */
  if (C.phase === "benit") { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(perche[0], perche[1] - h / 2, 1, perche[0], perche[1] - h / 2, h); g.addColorStop(0, "rgba(255,220,140,.35)"); g.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = g; rond(perche[0], perche[1] - h / 2, h); ctx.restore(); }
  ctx.save(); ctx.translate(perche[0], perche[1]); if (!aDroite) ctx.scale(-1, 1); ctx.drawImage(I, -w * .36, -h * .83, w, h); ctx.restore();
}
function dessinerChouetteVol(t) {
  const C = partie.chouette; if (!C) return;
  if (C.voyage) { dessinerHuginnVoyage(C, t); return; }
  if (dessinerChouetteImage(C, t)) return;
  const vole = C.phase !== "pose" && C.phase !== "benit";
  if (C.phase === "benit") {
    const [cx, cy] = niv.fixe ? [L / 2, H - 20] : [heros.x + HW / 2, heros.y + HH / 2];
    for (let k = 0; k < 24; k++) { const u = ((t * 1.5 + k * 7) % 60) / 60; ctx.fillStyle = `rgba(255,236,170,${1 - u})`; rond(C.x + (cx - C.x) * u + Math.sin(k * 3 + t / 6) * 4, C.y + (cy - C.y) * u, .8); }
  }
  ctx.fillStyle = "rgba(255,240,200,.18)"; rond(C.x, C.y - 4, 12);
  corbeau(C.x, C.y, 1.3, t, vole ? 1 : 0, -1);
}

// ---------- Charger une escale ----------
function chargerNiveau(n, recommence = false) {
  partie.transport = null;
  partie.niveau = n;
  if (n === 0 && !recommence) { parcours = { reponses: 0, bonnes: 0, points: POINTS_DEPART, fautes: {}, aides: {} }; eleve.points = POINTS_DEPART; dejaPosees.clear(); lexiqueVus = new Set(); }
  partie.fin = null; partie.chouetteUtilisee = recommence && !!partie.chouetteUtilisee; partie.chouette = null; partie.voyage = null; if (!partie.transport) partie.huginnPart = null; partie.huginnPropose = false; partie.minuteurs = [];
  enigme = null; questionSauvee = null; question = null; questionCorrigee = null;
  niv = NIVEAUX[n];
  const [x, y] = niv.depart || [0, 0];
  heros = { x, y, vx: 0, vy: 0, auSol: false, dir: 1, etat: "libre", pas: 0 };
  gardien = { etat: niv.zone || niv.attendre ? "attend" : "questions", justes: 0 };
  P = niv.init ? niv.init() : {};
  annulerSuite(); fermerEcran();
  $("retour").className = "vide";
  arreterMusique();
  if (!document.body.classList.contains("sans-nom")) lancerAmbiance();
  majPoints(0); majPanneau(); afficherQuestion(); majDanger();
  if (niv.demarrer) niv.demarrer(P);
  // au départ de Birka (nouvelle partie, ou après « Plus de points ! »), la règle des points, à valider avant de jouer
  if (n === 0 && !recommence && !document.body.classList.contains("sans-nom")) montrerEcran("regle");
}

// ---------- Contrôles : clavier ----------
const touches = { gauche: false, droite: false, saut: false, bas: false };
const CLAVIER = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "saut", " ": "saut", Spacebar: "saut", ArrowDown: "bas" };
const guideOuvert = () => $("overlayGuide").classList.contains("visible");
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if ($("ecranJeu").classList.contains("visible")) return;      // un écran (règle, plus de points) : seul son bouton répond
  if (guideOuvert() || document.body.classList.contains("sans-nom")) return;
  // Entrée : « Continuer » après une correction, ou le bouton d'action de l'escale
  if (e.key === "Enter") {
    if (suiteEnAttente && !$("btnSuiteCorrection").hidden) { lancerSuite(); e.preventDefault(); return; }
    if (!$("btnAction").hidden) { $("btnAction").click(); e.preventDefault(); return; }
  }
  // 1, 2, 3, 4 : choisir une réponse
  if (/^[1-4]$/.test(e.key) && question && question.choix && !suiteEnAttente && !enigme) { const i = +e.key - 1; if (i < question.choix.length) choisirReponse(i); e.preventDefault(); return; }
  // une escale qui a ses propres commandes (le gué d'Éole, vu de dessus)
  if (niv && niv.touche && !partie.fin && niv.touche(e, P)) { e.preventDefault(); return; }
  const t = CLAVIER[e.key];
  if (t) { touches[t] = true; e.preventDefault(); }
});
addEventListener("keyup", e => { const t = CLAVIER[e.key]; if (t) touches[t] = false; });
document.addEventListener("click", e => { const b = e.target.closest("header button, aside button"); if (b) b.blur(); });

// ---------- Collisions ----------
const recouvre = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const boiteHeros = () => ({ x: heros.x, y: heros.y, w: HW, h: HH });
function obstacles() {
  const o = (niv.blocs || []).map(([x, y, w, h]) => ({ x, y, w, h }));
  if (niv.obstacles) niv.obstacles(P, o);
  return o;
}
const sortieOuverte = () => gardien.etat === "fini" && (!niv.sortieOuverte || niv.sortieOuverte(P));

// ---------- Une image de jeu (1/30 s) ----------
function pas() {
  partie.image++;
  // les minuteurs
  const m = partie.minuteurs; partie.minuteurs = [];
  for (const x of m) { if (--x.n <= 0) x.fn(); else partie.minuteurs.push(x); }
  if (partie.fin) return;
  if (niv.maj) niv.maj(P);
  if (niv.fixe || partie.fin) return;
  const c = heros;
  // il entre dans la lumière : l'escale est franchie
  if (c.etat === "entre") {
    const S = niv.sortie;
    c.x += (S.cx - HW / 2 - c.x) * .25; c.y += (S.sol - HH - c.y) * .25; c.auSol = true; c.vx = 0;
    if (++c.entre === 12) son("allume");
    if (c.entre >= 40) plateauFranchi();
    return;
  }
  // tombé à l'eau : il s'enfonce, puis revient au départ
  if (c.etat === "plouf") {
    c.y = Math.min(c.y + 1, niv.eau.y + 6); c.nage = true;
    if (++c.plouf > 36 && !suiteEnAttente) { const [x, y] = niv.depart; Object.assign(c, { x, y, vx: 0, vy: 0, etat: "libre", nage: false }); if (niv.apresPlouf) niv.apresPlouf(P); afficherQuestion(); }
    return;
  }
  if (c.etat === "porte") return;                            // porté par quelque chose (le radeau) : l'escale le déplace
  const libre = c.etat === "libre" && !suiteEnAttente, vMarche = c.auSol ? 2.6 : 1.9;
  if (libre) {
    if (touches.saut && c.auSol) { c.vy = SAUT; c.auSol = false; son("saut"); }
    if (touches.gauche) { c.vx = -vMarche; c.dir = -1; }
    else if (touches.droite) { c.vx = vMarche; c.dir = 1; }
    else c.vx *= c.auSol ? .55 : .8;
  } else c.vx *= .5;
  c.vy = Math.min(c.vy + .5, 7);
  if (c.auSol) c.pas += Math.abs(c.vx) * .32;
  const obs = obstacles();
  // horizontal : repoussé hors des obstacles ; une petite marche (4 au plus) se monte toute seule
  const xAvant = c.x;
  c.x += c.vx;
  for (const o of obs) if (!o.traversable && recouvre(boiteHeros(), o)) {
    if (recouvre({ x: xAvant, y: c.y, w: HW, h: HH }, o)) continue;
    const marche = c.y + HH - o.y, haut = { x: c.x, y: o.y - HH, w: HW, h: HH };
    if (c.auSol && marche > 0 && marche <= 4 && !obs.some(p => p !== o && recouvre(haut, p))) { c.y = o.y - HH; continue; }
    const aGauche = Math.abs(c.vx) > .05 ? c.vx > 0 : c.x + HW / 2 < o.x + o.w / 2;
    c.x = aGauche ? o.x - HW : o.x + o.w; c.vx = 0;
  }
  if (c.x < 0) c.x = 0;
  if (c.x > L - HW) c.x = L - HW;
  // vertical
  const basAvant = c.y + HH;
  c.y += c.vy;
  c.auSol = false; c.sur = null;
  for (const o of obs) if (recouvre(boiteHeros(), o)) {
    if (c.vy >= 0 && basAvant <= o.y + 4) {
      c.y = o.y - HH; c.vy = 0; c.auSol = true;
      // à cheval sur deux appuis : c'est celui qui est sous le milieu du crapaud qui compte
      if (o.id != null) { const d = Math.abs(o.x + o.w / 2 - (c.x + HW / 2)); if (!c.sur || d < c.dSur) { c.sur = o.id; c.dSur = d; } }
    }
    else if (c.vy < 0 && !o.traversable) { c.y = o.y + o.h; c.vy = 0; }
  }
  if (niv.apresMouvement) niv.apresMouvement(P);
  if (c.etat !== "libre") return;
  // à l'eau
  const E = niv.eau, cx = c.x + HW / 2;
  if (E && cx > E.x0 && cx < E.x1 && c.y + HH > E.y + 3) { c.etat = "plouf"; c.plouf = 0; c.vx = 0; c.vy = .5; son("plouf"); if (niv.plouf) niv.plouf(P); return; }
  if (c.y > H) { const [x, y] = niv.depart; Object.assign(c, { x, y, vx: 0, vy: 0 }); }
  // toucher le personnage de l'escale : ses questions commencent
  if (niv.zone && gardien.etat === "attend" && !question && !suiteEnAttente && c.auSol && recouvre(boiteHeros(), niv.zone) && (!niv.zonePrete || niv.zonePrete(P))) {
    gardien.etat = "questions"; if (niv.toucher) niv.toucher(P); poserQuestion();
  }
  // la sortie ouverte
  const S = niv.sortie;
  if (S && sortieOuverte() && c.auSol && Math.abs(c.y + HH - S.sol) < 1.5 && Math.abs(cx - S.cx) < S.r) { c.etat = "entre"; c.entre = 0; c.vx = c.vy = 0; }
}

// ---------- Escale franchie ----------
function afficherTransition(texte) {
  const r = $("retour");
  r.className = "aide"; r.textContent = texte;
  setTimeout(() => { if (r.textContent === texte) { r.className = "vide"; r.textContent = ""; } }, 8000);
}
function plateauFranchi() {
  if (partie.fin) return;
  partie.fin = "franchi"; majDanger();
  if (!niv.final) son("victoire");
  eleve.plateaux++;
  const atteint = partie.niveau + 1, m = eleve.meilleur;
  if (!m || atteint > eleve.record || (atteint === eleve.record && parcours.points >= m.points))
    eleve.meilleur = { points: parcours.points, reponses: parcours.reponses, bonnes: parcours.bonnes };
  eleve.record = Math.max(eleve.record, atteint);
  // une étoile d'or : l'escale a été franchie sans aucune erreur (elle reste acquise, même si l'on se trompe en rejouant)
  // une escale passée par le professeur : marquée ✋ (sans étoile) ; franchie seul plus tard, la marque s'efface
  const aidee = !!(parcours.aides || {})[partie.niveau], ai = eleve.aidees || (eleve.aidees = []);
  if (aidee) { if (!ai.includes(partie.niveau) && !(eleve.etoiles || []).includes(partie.niveau)) ai.push(partie.niveau); }
  else if (ai.includes(partie.niveau)) ai.splice(ai.indexOf(partie.niveau), 1);
  if (!aidee && !niv.horsCompte && !(parcours.fautes || {})[partie.niveau]) { const e = eleve.etoiles || (eleve.etoiles = []); if (!e.includes(partie.niveau)) e.push(partie.niveau); if (ai.includes(partie.niveau)) ai.splice(ai.indexOf(partie.niveau), 1); }
  sauverEleve(); majEntete();
  const n = partie.niveau;
  setTimeout(() => {
    if (partie.fin !== "franchi" || partie.niveau !== n) return;
    if (n + 1 >= NIVEAUX.length) { montrerEcran("fin"); return; }
    const texte = niv.transition;
    if (!volApres(n)) { chargerNiveau(n + 1); if (texte) afficherTransition(fr(texte)); return; }
    // changer de lieu : le corbeau d'Odin emporte le crapaud dans les airs… après avoir fait payer le voyage d'une énigme
    // (sauf au prologue, où il vient d'offrir le casque et saisit le crapaud sur place)
    if (!niv.priseSurPlace) { demanderPrixVoyage(n, texte); return; }
    partie.transport = { sorte: "prise", t: 40, n: n + 1, texte, cible: dernierCrapaud && [...dernierCrapaud] }; son("chouette");
  }, 300);
}

// ---------- Les questions ----------
// Pas de retour à la ligne en pleine expression : on colle les opérations (× + − ÷, « : » entre deux nombres) et un nombre
// à son unité ; dans une suite d'égalités, on ne peut passer à la ligne qu'AVANT un « = ».
const NBSP = "\u00a0";
function sansCoupure(t) {
  return String(t)
    .replace(/ ([×+−÷]) /g, `${NBSP}$1${NBSP}`)
    .replace(/([\d)²³]) : (?=[\d(])/g, `$1${NBSP}:${NBSP}`)
    .replace(/ = /g, ` =${NBSP}`)
    .replace(/(\d) (?=[a-zA-Zàâçéèêëîïôûùüÿœ°%€])/g, `$1${NBSP}`);
}
// la même chose dans du HTML, seulement dans le texte (jamais dans les balises ni dans le dessin des pièces)
const sansCoupureHTML = h => (">" + h + "<").replace(/>([^<]*)</g, (m, t) => ">" + sansCoupure(t) + "<").slice(1, -1);
function poserQuestion() {
  if (partie.fin || gardien.etat !== "questions") return;
  question = niv.question(gardien.justes, P);
  // de temps en temps, une question mixte (maths + français) remplace une question de français
  if (question.matiere === "francais" && niv.mixte !== false && Math.random() < .25) question = qMixte();
  choixFait = -1;
  afficherQuestion();
}
function majBulle() {
  const q = question || (suiteEnAttente && questionCorrigee);
  const qui = niv.qui && niv.qui(P, q);
  // une bulle seulement quand le personnage dit quelque chose d'utile (pas de formule toute faite)
  $("bulle").hidden = !(q && qui && q.bulle && !enigme);
  if (!$("bulle").hidden) { document.querySelector(".bulle-qui").textContent = qui; $("bulleTexte").textContent = fr(q.bulle); }
}
function afficherQuestion() {
  if (enigme) return;
  if (partie.fin === "termine") { afficherFin(); return; }
  const zone = $("calcul"), champ = $("champReponse"), choix = $("choix");
  majCompteur(); majBulle();
  // une boîte de réglages propre à l'escale (outils, caméra…), à part de la question
  { const rg = $("reglages"), h = niv.reglages ? niv.reglages(P) : ""; rg.hidden = !h; rg.innerHTML = h; }
  // le bouton d'action de l'escale (« Lever l'ancre », « Mon navire est ici »…)
  const a = !suiteEnAttente && niv.bouton ? niv.bouton(P) : null;
  $("btnAction").hidden = !a; if (a) { $("btnAction").textContent = a.texte; $("btnAction").onclick = a.fn; }
  const a2 = !suiteEnAttente && niv.bouton2 ? niv.bouton2(P) : null;      // un second bouton, facultatif (« Viser »)
  $("btnAction2").hidden = !a2; if (a2) { $("btnAction2").textContent = a2.texte; $("btnAction2").onclick = a2.fn; }
  const q = question || (suiteEnAttente ? questionCorrigee : null);
  if (!q) {
    zone.className = "calcul attente"; zone.innerHTML = fr(suiteEnAttente && !niv.garderTexte ? "Lis bien la correction, puis clique sur « Continuer »." : (niv.attente ? niv.attente(P) : ""));
    $("formReponse").style.display = "none"; choix.hidden = true;
    champ.disabled = true; $("btnValider").disabled = true; champ.value = ""; champ.blur();
    return;
  }
  const etiquette = q.matiere ? `<div><span class="matiere ${q.matiere}">${{ maths: "Maths", francais: "Français", mixte: "Maths + Français" }[q.matiere]}</span></div>` : "";
  zone.className = "calcul" + (q.choix && !q.court ? " carte" : ""); zone.innerHTML = etiquette + fr(sansCoupureHTML(q.html));
  if (q.choix) {
    // les réponses à choisir ; après une erreur, la bonne en vert et celle qu'on a choisie en rouge
    $("formReponse").style.display = "none"; champ.disabled = true; champ.blur();
    choix.hidden = false; choix.classList.toggle("legende", !!niv.runesChoix);      /* forêt du lindorm : on clique les dalles sur la scène ; le panneau n'est que la légende */
    choix.innerHTML = q.choix.map((c, i) => `<button type="button" data-i="${i}"${suiteEnAttente ? " disabled" : ""} class="${suiteEnAttente ? (i === q.bonne ? "bonne" : i === choixFait ? "mauvaise" : "") : ""}"><span class="lettre${niv.runesChoix ? " rune" : ""}">${niv.runesChoix ? RUNES_DALLES[i] : niv.lettres ? "ABCD"[i] : i + 1}</span><span>${fr(esc(c))}</span></button>`).join("");
    return;
  }
  choix.hidden = true;
  if (q.placer) { $("formReponse").style.display = "none"; champ.disabled = true; champ.blur(); return; }
  $("formReponse").style.display = suiteEnAttente ? "none" : "";
  champ.placeholder = niv.sansPlaceholder ? "" : q.placeholder || "Ta réponse";
  champ.disabled = !!suiteEnAttente; $("btnValider").disabled = !!suiteEnAttente;
  if (!suiteEnAttente) { champ.value = ""; champ.focus(); }
}
$("choix").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b && !b.disabled) choisirReponse(+b.dataset.i); });
function choisirReponse(i) {
  const q = question; if (!q || !q.choix || partie.fin || suiteEnAttente) return;
  choixFait = i;
  traiterReponse(i === q.bonne, q);
}
$("formReponse").addEventListener("submit", ev => {
  ev.preventDefault();
  if (enigme && (!partie.fin || partie.voyage)) { repondreChouette(); return; }
  const q = question;
  if (!q || partie.fin || !q.lire) return;
  const lu = q.lire($("champReponse").value, q), r = $("retour");
  if (lu && lu.penalite) { const avant = parcours.points; parcours.points = Math.max(0, parcours.points - lu.penalite); eleve.points = parcours.points; sauverEleve(); majPoints(parcours.points - avant); }
  if (!lu || lu.aide) { r.className = "aide"; r.textContent = fr(lu && lu.aide || "Écris ta réponse."); $("champReponse").focus(); return; }
  /* certaines escales jouent d'abord l'action jusqu'au bout, puis valident (le lac) */
  if (niv.jouerAvant) { if (!enJeuAvant) { enJeuAvant = true; $("champReponse").disabled = true; niv.jouerAvant(P, q, lu, () => { enJeuAvant = false; $("champReponse").disabled = false; traiterReponse(lu.ok, q, lu.presque); }); } return; }
  traiterReponse(lu.ok, q, lu.presque);
});
let enJeuAvant = false;
// juste : l'escale réagit (une marche, un tronc…) et la question suivante vient ; faux : la correction, puis une autre question
function traiterReponse(ok, q, presque) {
  if (!q || partie.fin) return;
  compterReponse(ok);
  question = null; questionCorrigee = q;
  const r = $("retour");
  if (ok) {
    r.className = "vide"; son("bon");
    gardien.justes++;
    if (niv.effetBon) niv.effetBon(P, gardien.justes, q);
    if (gardien.justes >= niv.bonnes) { gardien.etat = "fini"; if (niv.finir) niv.finir(P); }
    else if (niv.suiteApresBon) { r.className = "ok"; r.textContent = fr(niv.suiteApresBon); attendreSuite(() => poserQuestion()); return; }      /* un bouton pour passer à la suite (le lac) */
    else if (!niv.sansEnchainer) apres(niv.delai ?? 40, () => { if (!question && !suiteEnAttente && gardien.etat === "questions") poserQuestion(); });
    afficherQuestion(); return;
  }
  son("faux");
  const bonneRep = q.choix ? `La bonne réponse : « ${q.choix[q.bonne]} ». ` : "";
  r.className = "ko"; r.textContent = fr(sansCoupure(lignes("❌ " + (presque ? presque + " " : "") + bonneRep + q.correction + (q.suite ? " — " + q.suite : ""))));
  if (niv.effetFaux) niv.effetFaux(P, q);
  // une escale qui ne bloque pas après une erreur : le message s'affiche un instant, et la question suivante vient d'elle-même
  if (niv.sansBlocage) { if (parcours.points <= 0) { apres(50, finDePartie); return; } majDanger(); apres(niv.delai ?? 50, () => { if (!question && !suiteEnAttente && gardien.etat === "questions" && !partie.fin) { r.className = "vide"; if (niv.apresFaux) niv.apresFaux(P, q); else poserQuestion(); } }); afficherQuestion(); return; }
  attendreSuite(() => { if (niv.apresFaux) niv.apresFaux(P, q); else poserQuestion(); });
}
// ---------- Après une erreur : la correction reste affichée, le jeu attend « Continuer » ----------
function attendreSuite(fn) {
  suiteEnAttente = fn;
  for (const k in touches) touches[k] = false;
  afficherQuestion();
  const b = $("btnSuiteCorrection"); b.textContent = parcours.points <= 0 ? "Tu n'as plus de points… →" : "Continuer →"; b.hidden = false; b.focus();
  majDanger();
}
function lancerSuite() {
  const fn = suiteEnAttente; if (!fn) return;
  suiteEnAttente = null; questionCorrigee = null;
  $("btnSuiteCorrection").hidden = true; $("retour").className = "vide";
  if (parcours.points <= 0) { finDePartie(); return; }
  fn();
  afficherQuestion(); majDanger();
  // la dernière chance : à l'entrée dans la zone de danger, Huginn vient lui-même proposer son énigme (une fois par escale)
  if (enDanger() && !partie.chouetteUtilisee && !partie.chouette && !partie.huginnPropose && !enigme) { partie.huginnPropose = true; montrerEcran("huginn"); }
}
function finDePartie() { partie.fin = "perdu"; question = null; majDanger(); son("perdu"); afficherQuestion(); montrerEcran("perdu"); }
$("btnSuiteCorrection").onclick = lancerSuite;
function annulerSuite() { suiteEnAttente = null; $("btnSuiteCorrection").hidden = true; }

// Mode test : « Question suivante » — la question en cours compte juste ; s'il n'y en a pas encore, on avance jusqu'à elle
// pendant l'énigme du prix du voyage, les boutons de test la comptent juste (Huginn emporte le crapaud)
const passerPrixVoyage = () => { if (!(partie.voyage && enigme)) return false; $("champReponse").value = ""; repondrePrixVoyage(true); lancerSuite(); return true; };
$("btnTestSuivante").onclick = () => {
  if (passerPrixVoyage()) return;
  if (partie.fin || gardien.etat === "fini") return;
  if (suiteEnAttente) { lancerSuite(); return; }
  if (question) { $("retour").className = "vide"; traiterReponse(true, question); return; }
  if (niv.testAvancer && niv.testAvancer(P)) return;
  if (gardien.etat === "attend") gardien.etat = "questions";
  poserQuestion();
};
// Mode test (adresse avec ?test) : l'escale s'ouvre d'un coup
$("btnPasser").onclick = () => {
  if (passerPrixVoyage()) return;
  if (partie.fin || gardien.etat === "fini") return;
  $("retour").className = "vide"; question = null; annulerSuite();
  gardien.justes = niv.bonnes; gardien.etat = "fini";
  if (niv.passer) niv.passer(P);
  if (niv.finir) niv.finir(P);
  afficherQuestion();
};

/* une erreur sans question reposée : l'étape est définitivement perdue, on passe à la suivante */
function etapePerdue() {
  (gardien.perdues || (gardien.perdues = [])).push(gardien.justes);
  gardien.justes++; majCompteur();
  if (gardien.justes >= niv.bonnes) { gardien.etat = "fini"; if (niv.finir) niv.finir(P); }
}
function majCompteur() {
  const commence = gardien && (gardien.etat !== "attend" || gardien.justes > 0);
  $("compteur").hidden = !commence || !niv.compteur;
  $("compteur").replaceChildren(document.createTextNode(niv.compteur || ""),
    ...Array.from({ length: niv.bonnes }, (_, k) => { const s = document.createElement("span"); if (k < gardien.justes) { const perdue = (gardien.perdues || []).includes(k); s.className = perdue ? "perdue" : "juste"; if (perdue) s.title = "Étape perdue"; } return s; }));
}
function majPanneau() {
  $("titreQuestions").textContent = niv.nom;
  $("chrono").hidden = true;
  $("aidePlateau").textContent = fr((niv.aide || "").replace(/([.…!?]) (?=[A-ZÀ-ÖØ-Ý«])/g, "$1\n"));      /* une phrase par ligne, pour la lisibilité */ montrerAide(false);
  majLexique(true);
  $("btnAide").hidden = !niv.aide;
  $("aideTouches").textContent = niv.touches || "← → : marcher. Espace ou ↑ : sauter (flèche + espace : saut en avançant).";
  majCompteur();
  let num = 0;      // les escales sont numérotées ; les chemins entre elles sont de petits points
  $("plateaux").innerHTML = NIVEAUX.map((n, k) => `<span data-k="${k}" class="${n.horsCompte ? "chemin " : ""}${k < partie.niveau ? "fait" : k === partie.niveau ? "actuel" : ""}" title="${n.titre} : ${n.nom}">${n.horsCompte ? "·" : ++num}</span>`).join("");
}
// « Le saviez-vous ? » : quand un mot du monde viking apparaît dans le panneau (drakkar, fjord, Jól…), on l'explique, une seule
// fois dans la partie ; l'encart reste jusqu'au mot suivant, et disparaît en changeant d'escale
const LEXIQUE_NORD = [
  ["Birka", "une ville marchande viking, sur une île d'un lac de Suède. On y venait de très loin échanger fourrures, ambre et argent.", "birka"],
  ["L'argent coupé", "les Vikings ne comptaient pas les pièces : ils pesaient l'argent. Pièces venues d'Orient, bracelets et lingots étaient coupés en moitiés, en quarts… puis pesés sur une petite balance pliante.", "argent se coupe"],
  ["Le nain marchand", "dans les mythes vikings, les nains sont des artisans et des marchands très habiles : ce sont eux qui ont forgé le marteau de Thor.", "nain marchand"],
  ["Le drakkar", "le grand bateau des Vikings, long et fin, à rames et à voile carrée. Le mot « drakkar » a été inventé en français bien plus tard : eux disaient « langskip », le long navire. Sa proue portait parfois une tête de dragon.", "drakkar"],
  ["Njörd", "le dieu des vents, de la mer et des marins : on le priait pour une bonne traversée et une bonne pêche.", "njörd"],
  ["La mer du Nord", "les Vikings la traversaient pour commercer ou piller en Angleterre et en Écosse. Sans boussole, ils se repéraient au soleil, aux étoiles, aux oiseaux et même aux baleines.", "mer du nord"],
  ["Le fjord", "une longue vallée creusée par un glacier, puis envahie par la mer, entre de hautes falaises. La Norvège en compte des centaines.", "fjord"],
  ["Les runes", "l'alphabet des Vikings, le futhark : seize signes faits de traits droits, faciles à graver dans la pierre ou le bois (l'alphabet plus ancien, d'avant les Vikings, en comptait vingt-quatre).", "rune"],
  ["Urd", "l'une des trois Nornes, qui tissent le destin des hommes au pied du frêne Yggdrasil. Urd, c'est « ce qui a été ».", "urd"],
  ["Le lindorm", "dans les légendes de Scandinavie, un grand serpent-dragon sans ailes, qui vit au fond des lacs et des forêts. On racontait qu'il grandissait toute sa vie.", "lindorm"],
  ["La pierre à images", "sur l'île de Gotland, les Vikings dressaient de grandes pierres sculptées : bateaux, guerriers, soleils tourbillonnants.", "pierre à images"],
  ["Les aurores boréales", "des voiles de lumière verte ou rose dans le ciel du Nord, allumés par des particules venues du Soleil. Les Vikings n'en ont presque rien écrit : l'idée qu'ils y voyaient le reflet des armures des Valkyries est une légende inventée bien plus tard.", "aurore"],
  ["Mímir", "le gardien du puits de la sagesse. Odin a donné un œil pour boire à son puits ; après la mort de Mímir, il garda sa tête, qui le conseille encore.", "mímir"],
  ["Loki", "le dieu malin des Vikings, capable de changer de forme. Il joue des tours aux autres dieux… et finira par les trahir.", "loki"],
  ["Huginn", "« la Pensée » : l'un des deux corbeaux d'Odin. Chaque jour, ils volent à travers le monde et lui rapportent tout ce qu'ils ont vu.", "huginn"],
  ["Les sources chaudes", "en Islande, l'eau chauffée par les volcans jaillit du sol, même en plein hiver. Les Vikings s'y baignaient déjà.", "sources chaudes"],
  ["Skadi", "la déesse de l'hiver, de la montagne et de la chasse ; elle se déplace à skis et chasse à l'arc.", "skadi"],
  ["La luge", "les Vikings se déplaçaient sur la neige et la glace avec des traîneaux, des luges en bois, des skis et même des patins en os.", "luge"],
  ["L'igloo", "à vrai dire, ce sont les Inuits du Grand Nord qui construisent des igloos, pas les Vikings… mais dans une tempête, toute bonne idée est la bienvenue !", "igloo"],
  ["Les géants du givre", "les ennemis des dieux, nés de la glace au tout début du monde, selon les mythes vikings.", "géant"],
  ["Hedeby", "la plus grande ville marchande des Vikings, au sud du Danemark. On y pesait l'argent sur de petites balances pliantes : les pièces se coupaient en morceaux !", "hedeby"],
  ["Tyr", "le dieu de la guerre et de la justice. Il a perdu sa main droite dans la gueule du loup Fenrir, pour que les dieux puissent l'enchaîner.", "tyr"],
  ["Le scalde", "le poète des Vikings : pendant les festins, il chantait les exploits des rois et des héros, en vers très savants.", "scalde"],
  ["Bragi", "le dieu de la poésie ; on disait que des runes étaient gravées sur sa langue.", "bragi"],
  ["Le Bifröst", "le pont arc-en-ciel qui relie le monde des hommes à Asgard, le monde des dieux. Heimdall le garde.", "bifröst"],
  ["Heimdall", "le gardien du Bifröst : il voit à cent lieues, de jour comme de nuit, et entend l'herbe pousser. Il dort moins qu'un oiseau. Son cor annoncera la fin du monde.", "heimdall"],
  ["Himinbjörg", "« la montagne du ciel » : la demeure de Heimdall, au bout du Bifröst, là où l'arc-en-ciel touche le monde des dieux.", "himinbjörg"],
  ["Gjallarhorn", "« le cor qui retentit » : le cor de Heimdall. Quand il sonnera, on l'entendra dans les neuf mondes : ce sera le signal du Ragnarök, la grande bataille de la fin du monde.", "gjallarhorn"],
  ["Asgard", "le monde des dieux, tout en haut de l'arbre Yggdrasil. On y trouve les halles des dieux, dont le Valhalla, la grande halle d'Odin.", "asgard"],
  ["Jól", "la grande fête du milieu de l'hiver, au solstice, quand les nuits sont les plus longues. En Scandinavie, Noël s'appelle encore « jul ».", "jól"],
  ["Freyja", "la déesse de l'amour et de la beauté ; elle voyage sur un char tiré par deux chats.", "freyja"],
  ["Odin", "le chef des dieux, borgne : il a donné un œil pour la sagesse. Il voyage avec ses corbeaux et ses deux loups.", "odin"],
  ["Yggdrasil", "le frêne géant qui porte les neuf mondes des Vikings, des dieux jusqu'aux morts.", "yggdrasil"],
  ["Jörmungandr", "le serpent du monde : il est si long qu'il fait le tour de la Terre, au fond de l'océan, et se mord la queue.", "serpent géant"]
];
let lexiqueVus = new Set(), lexiqueCourant = null, lexiqueDepuis = 0;
setInterval(() => { if (!document.body.classList.contains("sans-nom")) majLexique(); }, 2000);     // pour les mots en attente
function majLexique(nouveau) {
  const el = $("lexique"); if (!el) return;
  if (nouveau) lexiqueCourant = null;
  if (enigme) { el.hidden = true; return; }
  const texte = ($("calcul").innerText + " " + $("retour").innerText).toLowerCase();
  // un nouveau mot ne remplace l'explication affichée qu'au bout d'une dizaine de secondes (le temps de la lire)
  const libre = !lexiqueCourant || performance.now() - lexiqueDepuis > 10000;
  const neuf = libre && LEXIQUE_NORD.find(e => !lexiqueVus.has(e[0]) && texte.includes(e[2]));
  if (neuf) { lexiqueCourant = neuf; lexiqueVus.add(neuf[0]); lexiqueDepuis = performance.now(); }
  el.hidden = !lexiqueCourant;
  if (lexiqueCourant) el.innerHTML = `<span class="titre">Le saviez-vous ?</span><b>${lexiqueCourant[0]}</b> : ${fr(lexiqueCourant[1])}`;
}
for (const id of ["calcul", "retour"]) new MutationObserver(() => majLexique()).observe($(id), { childList: true, subtree: true, characterData: true });
function montrerAide(ouverte) { $("aidePlateau").hidden = !ouverte; $("btnAide").setAttribute("aria-expanded", ouverte); }
$("btnAide").onclick = () => montrerAide($("aidePlateau").hidden);
$("plateaux").addEventListener("click", e => { const p = e.target.closest("[data-k]"); if (p && document.body.classList.contains("mode-test")) chargerNiveau(+p.dataset.k); });

// ---------- Écrans (par-dessus le jeu) ----------
function montrerEcran(sorte) {
  const c = $("carteJeu");
  if (sorte === "regle") {
    partie.fin = "regle"; c.classList.add("regle");          // le jeu attend : rien ne bouge tant que la règle n'est pas validée
    c.innerHTML = `<h3 class="titre-grec">La règle des points</h3>
      <p class="regle-depart">Tu pars avec <b>${POINTS_DEPART} points</b>.</p>
      <ul class="regle-points">
        <li><span class="rp-bon">+${POINT_BON}</span> pour une réponse juste</li>
        <li><span class="rp-faux">−${POINT_FAUX}</span> pour une erreur <small>(−3 chez Loki)</small></li>
        <li><span class="rp-zero">0</span> point : <b>la saga s'arrête</b>, retour à Birka.</li>
        <li><span class="rp-danger">1-2</span> points : <b>danger</b>, le jeu devient rouge. Appelle Huginn : son énigme, <b>+5</b> si juste, −2 sinon (une fois par escale).</li>
      </ul>
      <p>Une erreur coûte plus qu'une bonne réponse ne rapporte : <b>prends le temps de lire !</b></p>
      <p><button class="suite" id="btnSuite">J'ai compris, je commence</button></p>`;
    $("btnSuite").onclick = () => { partie.fin = null; fermerEcran(); afficherQuestion(); };
  } else if (sorte === "huginn") {
    const p = parcours.points;
    c.classList.add("regle");
    c.innerHTML = `<h3 class="titre-grec">Dernière chance !</h3>
      <p>Il ne te reste que <b>${p} point${p > 1 ? "s" : ""}</b>. À 0, la saga s'arrête et tu repars de Birka.</p>
      <div class="chouette-panneau"><span class="sceau-chouette" aria-hidden="true"></span><span>« Croâ ! Odin m'envoie t'aider, petit crapaud. Résous mon énigme : <b>+5 points</b>. Mais si tu te trompes, tu en perds 2. »</span></div>
      <div class="boutons-confirm"><button class="second" id="btnRefusHuginn" type="button">Non merci, je continue</button><button class="suite" id="btnSuite" type="button">Accepter l'énigme de Huginn</button></div>`;
    $("btnSuite").onclick = () => { fermerEcran(); appelerChouette(); };
    $("btnRefusHuginn").onclick = () => { fermerEcran(); majDanger(); };
  } else if (sorte === "perdu") {
    c.innerHTML = `<h3 class="titre-grec">Plus de points !</h3><p>Les géants du givre ont gagné cette fois : la saga s'arrête là.</p>
      <p>Tu repars de Birka avec 10 points.</p>
      <p>Réponses justes : <b>${parcours.bonnes}</b> sur ${parcours.reponses}.</p>
      <p><button class="suite" id="btnSuite">↺ Repartir de Birka</button></p>`;
    $("btnSuite").onclick = () => chargerNiveau(0);
  } else {
    // la fin : rien ne cache le tableau final ; le message et les boutons vont dans le panneau de contrôle
    partie.fin = "termine"; partie.voirFin = false; fermerEcran(); afficherQuestion();
    setTimeout(() => $("btnAction").focus(), 0);
    return;
  }
  $("ecranJeu").classList.toggle("final", sorte === "fin");
  $("ecranJeu").classList.add("visible"); majDanger();
  setTimeout(() => { const b = c.querySelector("button"); if (b) b.focus(); }, 0);
}
// le message de fin, dans le panneau de contrôle, sous le tableau final
function afficherFin() {
  const taux = parcours.reponses ? Math.round(100 * parcours.bonnes / parcours.reponses) : null;
  const nbAide = (eleve.aidees || []).filter(k => NIVEAUX[k] && !NIVEAUX[k].horsCompte).length;
  const et = eleve.etoiles || [], nbEsc = NIVEAUX.filter(v => !v.horsCompte).length, nbEt = et.filter(k => NIVEAUX[k] && !NIVEAUX[k].horsCompte).length;
  const qui = prenom() ? `, ${esc(prenom())}` : "";
  const zone = $("calcul");
  $("formReponse").style.display = "none"; $("choix").hidden = true; $("btnSuiteCorrection").hidden = true; $("btnAction2").hidden = true;
  clearTimeout(partie.minuteFin);      /* le bilan tout de suite, avec Rejouer et le diplôme ; la musique de fin tourne en boucle */
  $("btnAction").classList.remove("second");
  // le bravo, le bilan, Rejouer et le diplôme
  $("titreQuestions").textContent = "Fin de la saga"; zone.className = "calcul attente"; $("aideTouches").textContent = "Fin de la saga : tu peux rejouer, ou imprimer ton diplôme.";
  zone.innerHTML = fr(`<p>Réponses justes : <b>${parcours.bonnes}</b> sur ${parcours.reponses}${taux !== null ? ` (${taux} %)` : ""}. Points : <b>${parcours.points}</b>. Mention : <b>${mention(NIVEAUX.length, taux ?? 0, nbAide)}</b>${/[!.]$/.test(mention(NIVEAUX.length, taux ?? 0, nbAide)) ? "" : "."}</p>
    ${nbAide ? `<p>✋ Escale${nbAide > 1 ? "s" : ""} passée${nbAide > 1 ? "s" : ""} avec l'aide du professeur : <b>${nbAide}</b>.</p>` : ""}
    <p>★ Escales réussies sans aucune erreur : <b>${nbEt}</b> sur ${nbEsc}.${nbEt < nbEsc ? " Rejoue pour décrocher toutes les étoiles d'or !" : " Toutes les étoiles d'or : saga parfaite !"}</p>`);
  $("formReponse").style.display = "none"; $("choix").hidden = true; $("retour").innerHTML = ""; $("retour").className = "vide"; $("btnSuiteCorrection").hidden = true;
  $("btnAction").hidden = false; $("btnAction").textContent = "↺ Rejouer"; $("btnAction").onclick = () => chargerNiveau(0);
  $("btnAction2").hidden = false; $("btnAction2").textContent = "🎓 Diplôme"; $("btnAction2").onclick = ouvrirDiplome;
}
function fermerEcran() { $("ecranJeu").classList.remove("visible"); $("carteJeu").classList.remove("regle"); }

// ---------- Dessin d'une image ----------
// ---------- Huginn emporte le crapaud (fin d'escale) et le dépose (début de la suivante) ----------
// les changements de lieu se font avec lui, sauf pour les chemins à pied et quand l'histoire transporte autrement
const volApres = n => n + 1 < NIVEAUX.length && !(NIVEAUX[n].sansVol || NIVEAUX[n].chemin || (NIVEAUX[n + 1].chemin && !NIVEAUX[n].volVersChemin));      // volVersChemin : Huginn porte le crapaud jusqu'au chemin suivant
const DUREE_TRANSPORT = 92;
// le crapaud est dans les serres : l'escale ne le dessine pas (Huginn le dessine)
const crapaudTenu = () => { const T = partie.transport; return !!T && (T.sorte === "prise" ? T.t >= 40 : T.t < 46); };
function avancerTransport() {
  const T = partie.transport; T.t++;
  if (T.sorte === "prise" && T.t === 40) son("saut");
  if (T.sorte === "depot" && T.t === 46) { son("saut");      /* lâché : le crapaud retombe et se pose tout de suite (le jeu reprend), Huginn s'en va de son côté */
    const c = dernierCrapaud ? [...dernierCrapaud] : [heros.x + HW / 2, heros.y + HH];
    partie.transport = null; partie.huginnPart = { t: 46, prise: [c[0], c[1] - HH - 1] }; return; }
  if (T.t < DUREE_TRANSPORT) return;
  if (T.sorte === "prise") { chargerNiveau(T.n); if (!niv.fixe && heros.x < 40) heros.x = 40; partie.transport = { sorte: "depot", t: 0 };      // pas tout contre le bord : Huginn doit tenir dans l'image
    if (T.texte) afficherTransition(fr(T.texte)); son("chouette"); }
  else partie.transport = null;
}
// Huginn qui s'éloigne, une fois le crapaud posé (le jeu tourne déjà)
function dessinerHuginnPart(t) {
  const D = partie.huginnPart; if (!D) return;
  D.t++; if (D.t >= DUREE_TRANSPORT) { partie.huginnPart = null; return; }
  const u = lisse(Math.min(1, (D.t - 46) / 46)), p = [D.prise[0] + (L + 80 - D.prise[0]) * u, D.prise[1] + (-50 - D.prise[1]) * u];
  huginnEnVol(p[0], p[1], TAILLE_HUGINN, t, 1, true);
}
function dessinerTransport(t) {
  const T = partie.transport, c = T && (T.sorte === "prise" ? T.cible : dernierCrapaud); if (!c) return;
  const prise = [c[0], c[1] - HH - 1], seg = (a, b, k) => { const u = lisse(Math.max(0, Math.min(1, k))); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  let p, dir, tient;
  if (T.sorte === "prise") { dir = -1; tient = T.t >= 40;
    p = T.t < 40 ? seg([L + 60, c[1] - 90], prise, T.t / 40) : T.t < 48 ? prise : seg(prise, [-80, -50], (T.t - 48) / 44);
    if (T.t < 40) p[1] += Math.sin(T.t / 40 * Math.PI) * 8; }
  else { dir = T.t < 46 ? -1 : 1; tient = T.t < 46;           // il arrive par la droite, pose le crapaud, et repart aussitôt vers le haut à droite, pattes repliées
    p = T.t < 40 ? seg([L + 60, c[1] - 90], prise, T.t / 40) : T.t < 46 ? prise : seg(prise, [L + 80, -50], (T.t - 46) / 46);
    if (T.t < 40) p[1] += Math.sin(T.t / 40 * Math.PI) * 8; }
  if (tient) dessinerCrapaud({ x: p[0] - HW / 2, y: p[1] - 1, dir: 1, auSol: false, pas: 0, vx: 0, vy: 0, etat: "libre", porte: true }, t);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(p[0], p[1] - 16, 2, p[0], p[1] - 16, 34); g.addColorStop(0, "rgba(220,230,255,.22)"); g.addColorStop(1, "rgba(220,230,255,0)"); ctx.fillStyle = g; rond(p[0], p[1] - 16, 34); ctx.restore();
  huginnEnVol(p[0], p[1], TAILLE_HUGINN, t, dir, T.sorte === "depot" && !tient);      /* la même taille que dans le prologue */
}
function dessiner() {
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  const t = partie.image;
  niv.dessiner(P, t);
  if (!niv.fixe) {
    dessinerSortie(t);
    if (heros.etat === "entre" && !volApres(partie.niveau)) ctx.globalAlpha = Math.max(0, 1 - heros.entre / 36);      // Huginn va le prendre : il reste visible
    if (heros.etat === "plouf") { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, niv.eau.y + 1); ctx.clip(); }
    if (!heros.invisible) dessinerCrapaud(heros, t);      /* invisible : l'escale le dessine elle-même (accroché au serpent du lac) */
    if (heros.etat === "plouf") { ctx.restore(); if (heros.plouf < 20) { ctx.fillStyle = "rgba(240,248,255,.8)"; for (let k = 0; k < 6; k++) rond(heros.x + HW / 2 + Math.cos(k) * heros.plouf * .5, niv.eau.y - Math.sin(k * 1.3) * (6 - heros.plouf * .25), .8); } }
    ctx.globalAlpha = 1;
  }
  if (niv.dessinerDevant) niv.dessinerDevant(P, t);
  if (partie.transport) dessinerTransport(t);
  if (partie.huginnPart) dessinerHuginnPart(t);
  dessinerChouetteVol(t);
}
function dessinerVignette() {
  const v = $("vignette"); if (!v) return;
  const dpr = window.devicePixelRatio || 1, w = Math.round(v.clientWidth * dpr);
  if (!w) return;
  if (v.width !== w) { v.width = w; v.height = Math.round(w * H / L); }
  const ecran = ctx; ctx = v.getContext("2d"); echelle = v.width / L;
  try { ctx.setTransform(echelle, 0, 0, echelle, 0, 0); vignetteAccueil(partie.image); } finally { ctx = ecran; }
}

// ---------- Boucle : 30 images par seconde ----------
let dernier = performance.now(), cumul = 0;
function boucle(maintenant) {
  cumul += Math.min(200, maintenant - dernier);
  dernier = maintenant;
  const accueil = document.body.classList.contains("sans-nom");
  while (cumul >= 1000 / 30) {
    if (partie.transport && !accueil) { partie.image++; avancerTransport(); cumul -= 1000 / 30; continue; }
    if (partie.chouette) bougerChouette();
    const enPause = guideOuvert() || !!partie.chouette || $("ecranJeu").classList.contains("visible") || !$("voileProf").hidden;
    if (accueil || enPause) partie.image++; else pas();
    cumul -= 1000 / 30;
  }
  try { if (accueil) dessinerVignette(); else dessiner(); } catch (e) { console.error(e); }
  requestAnimationFrame(boucle);
}
new ResizeObserver(() => {
  const r = $("cadreJeu").getBoundingClientRect();
  const e = Math.max(1, Math.min(r.width / L, r.height / H));
  const w = Math.floor(L * e), h = Math.floor(H * e), dpr = window.devicePixelRatio || 1;
  cv.style.width = w + "px"; cv.style.height = h + "px";
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  echelle = cv.width / L;
}).observe($("cadreJeu"));

// (la musique et les sons sont dans musique.js)

// ============================================================
//  EN-TÊTE, ACCUEIL, GUIDE, RÉINITIALISATION
// ============================================================
function majEntete() {
  const e = NIVEAUX.slice(0, eleve.record).filter(n => !n.horsCompte).length;      // un niveau horsCompte ne compte pas comme une escale
  $("eleveInfo").textContent = eleve.nom ? eleve.nom + " · " + e + " escale" + (e > 1 ? "s" : "") + " franchie" + (e > 1 ? "s" : "") : "";
}
function choisirEleve(nom) {
  if (nom !== eleve.nom) {
    eleve = enregistre && enregistre.nom === nom ? enregistre : { nom, plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART, etoiles: [], aidees: [] };
    enregistre = eleve; sauverEleve();
  }
  document.body.classList.remove("sans-nom");
  majEntete();
}
function commencer() {
  const champ = $("champNom"), nom = champ.value.trim().replace(/\s+/g, " ");
  if (nom.length < 2) { $("erreurNom").textContent = "Écris ton prénom et ton nom."; champ.focus(); return; }
  choisirEleve(nom); champ.blur();
  chargerNiveau(0);
}
$("btnCommencer").onclick = commencer;
$("champNom").addEventListener("keydown", e => { if (e.key === "Enter") commencer(); });
$("btnRecommencer").onclick = () => parcours.points <= 0 ? chargerNiveau(0) : chargerNiveau(partie.niveau, true);
const ouvrirGuide = ouvert => { $("overlayGuide").classList.toggle("visible", ouvert); $("btnGuide").classList.toggle("actif", ouvert); if (ouvert) for (const k in touches) touches[k] = false; };
$("btnGuide").onclick = () => ouvrirGuide(!guideOuvert());
$("btnFermerGuide").onclick = () => ouvrirGuide(false);
$("overlayGuide").addEventListener("click", e => { if (e.target.id === "overlayGuide") ouvrirGuide(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && guideOuvert()) ouvrirGuide(false); });
const fermerConfirm = () => { $("voileConfirm").hidden = true; };
$("btnReinitialiser").onclick = () => { $("voileConfirm").hidden = false; $("btnAnnulerReinit").focus(); };
$("btnAnnulerReinit").onclick = fermerConfirm;
$("voileConfirm").addEventListener("click", e => { if (e.target === $("voileConfirm")) fermerConfirm(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !$("voileConfirm").hidden) fermerConfirm(); });
$("btnOuiReinit").onclick = () => {
  fermerConfirm();
  Object.assign(eleve, { plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART, meilleur: null, etoiles: [], aidees: [] });
  sauverEleve(); majEntete(); chargerNiveau(0);
};

// ============================================================
//  LE DIPLÔME (bois, fer et or, frise d'entrelacs)
// ============================================================
const FICHE_CSS = `#overlayFiche{position:fixed;inset:0;background:rgba(20,14,10,.55);display:none;align-items:flex-start;justify-content:center;overflow:auto;z-index:2000;padding:24px;}
#overlayFiche.ouverte{display:flex;}
#ficheCarte{position:relative;background:#fff;color:#1b130e;width:min(297mm,100%);border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.3);padding:12mm 12mm 14mm;font-size:12pt;}
#btnFermerFiche{position:absolute;top:8px;right:12px;border:none;background:none;font-size:28px;cursor:pointer;color:#6b6158;}
#overlayFiche .fiche-actions{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px;}
#overlayFiche .fiche-actions button{border:1px solid #7a2018;background:#7a2018;color:#fff;border-radius:6px;padding:8px 14px;font:inherit;font-size:.95rem;cursor:pointer;}
#overlayFiche .note-impression{font-size:.85rem;color:#6b6158;margin:0 0 10mm;}
#overlayFiche .diplome{width:277mm;height:190mm;flex:none;transform-origin:0 0;background:radial-gradient(ellipse at center,#fff8ea 0%,#f2e1c0 100%);color:#1b130e;padding:4mm;border-radius:2mm;box-shadow:inset 0 0 0 1.5mm #1b130e;font-family:Georgia,"Times New Roman",serif;}
#overlayFiche .d-cadre{position:relative;height:100%;border:.8mm solid #b5832a;padding:10mm 16mm 6mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow:hidden;}
#overlayFiche .d-frise{position:absolute;left:0;right:0;height:7mm;background:var(--meandre-d) repeat-x;background-size:14mm 7mm;}
#overlayFiche .d-frise.haut{top:1.5mm;} #overlayFiche .d-frise.bas{bottom:1.5mm;transform:scaleY(-1);}
#overlayFiche .d-sceau{position:absolute;top:12mm;width:22mm;height:22mm;border-radius:50%;background:#b5832a;color:#1b130e;display:flex;align-items:center;justify-content:center;font-family:"Cinzel",serif;font-weight:800;font-size:14mm;box-shadow:inset 0 0 0 1mm #1b130e;}
#overlayFiche .d-sceau.g{left:14mm;} #overlayFiche .d-sceau.d{right:14mm;font-size:12mm;}
#overlayFiche .d-athena{position:absolute;left:50%;top:30mm;width:215mm;transform:translateX(-50%);opacity:.2;mix-blend-mode:multiply;pointer-events:none;}
#overlayFiche .d-cadre > :not(.d-athena):not(.d-frise):not(.d-sceau){position:relative;}
#overlayFiche .d-titre{font-family:"Cinzel",Georgia,serif;font-size:40pt;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#7a2018;line-height:1.05;margin-top:3mm;}
#overlayFiche .d-sous{font-size:14pt;color:#6b4a2e;letter-spacing:.04em;margin-top:1mm;}
#overlayFiche .d-sous b{color:#7a2018;}
#overlayFiche .d-texte{text-align:center;}
#overlayFiche .d-decerne{font-style:italic;font-size:15pt;color:#6b4a2e;}
#overlayFiche .d-nom{font-family:"Dancing Script","Brush Script MT",cursive;font-size:36pt;font-weight:700;color:#7a2018;margin:0 auto;padding:0 10mm 1mm;border-bottom:.4mm solid #b5832a;display:inline-block;min-width:120mm;}
#overlayFiche .d-pour{font-size:12.5pt;font-style:italic;color:#4a4a4a;margin-top:2mm;}
#overlayFiche .d-points{font-size:14pt;color:#6b4a2e;margin-top:2mm;}
#overlayFiche .d-points b{font-size:20pt;color:#7a2018;font-family:"Cinzel",Georgia,serif;}
#overlayFiche .d-mention{font-size:18pt;font-weight:700;color:#2f5d86;margin-top:1.5mm;letter-spacing:.03em;}
#overlayFiche .d-meds{display:flex;gap:2mm;justify-content:center;flex-wrap:wrap;}
#overlayFiche .d-med{border:.4mm solid #d9c08a;border-radius:3mm;padding:1.2mm 2.5mm;min-width:26mm;text-align:center;background:rgba(255,255,255,.6);}
#overlayFiche .d-med.complete{border-color:#1b130e;background:#e8d3a0;}
#overlayFiche .d-med.etoile .d-med-pts{color:#b8860b;text-shadow:0 0 .6mm #fff3c0;}
#overlayFiche .d-med.aidee{border-style:dashed;}
#overlayFiche .d-aide{font-size:12pt;font-weight:700;color:#a8301f;margin-top:1mm;}
#overlayFiche .d-legende{font-size:9.5pt;color:#6b4a2e;text-align:center;line-height:1.35;}
#overlayFiche .d-med-nom{font-size:9pt;color:#6b4a2e;text-transform:uppercase;letter-spacing:.04em;}
#overlayFiche .d-med-pts{font-size:13pt;font-weight:700;color:#7a2018;}
#overlayFiche .d-bas{display:flex;justify-content:space-between;align-items:flex-end;width:100%;padding:0 6mm 6mm;font-size:12pt;}
#overlayFiche .d-signature{min-width:70mm;border-top:.3mm solid #1b130e;padding-top:1mm;text-align:center;margin-top:10mm;color:#4a4a4a;}
body.fiche-ouverte{overflow:hidden;}
@media print{
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  body.fiche-ouverte{height:auto !important;min-height:0 !important;display:block !important;background:#fff !important;}
  body.fiche-ouverte > :not(#overlayFiche){display:none !important;}
  #overlayFiche{position:static;background:#fff;padding:0;display:block !important;overflow:visible;}
  #ficheCarte{box-shadow:none;width:100%;border-radius:0;padding:0;}
  #btnFermerFiche,#overlayFiche .fiche-actions,#overlayFiche .note-impression{display:none !important;}
  #overlayFiche .diplome{transform:none !important;margin:0 auto !important;break-inside:avoid;}
}`;
function ouvrirOverlay(contenu) {
  let ov = $("overlayFiche");
  if (!ov) {
    const st = document.createElement("style");
    const m = getComputedStyle(document.documentElement).getPropertyValue("--meandre").replace("%23c8642c", "%231b130e");
    st.textContent = FICHE_CSS.replace(/var\(--meandre-d\)/g, m) + "@media print{@page{size:A4 landscape;margin:10mm;}}";
    document.head.append(st);
    ov = document.createElement("div"); ov.id = "overlayFiche";
    ov.addEventListener("click", e => { if (e.target === ov) fermerOverlay(); });
    document.body.append(ov);
  }
  ov.innerHTML = `<div id="ficheCarte">
    <button id="btnFermerFiche" type="button" aria-label="Fermer">×</button>
    <div class="fiche-actions"><button type="button" id="btnImprimerFiche">🖨️ Imprimer / Enregistrer en PDF</button></div>
    <p class="note-impression">💡 Dans la fenêtre d'impression, décoche <strong>« En-têtes et pieds de page »</strong>.</p>
    ${contenu}
  </div>`;
  $("btnFermerFiche").onclick = fermerOverlay;
  $("btnImprimerFiche").onclick = () => window.print();
  ov.classList.add("ouverte");
  document.body.classList.add("fiche-ouverte");
  return ov;
}
function fermerOverlay() { const ov = $("overlayFiche"); if (ov) ov.classList.remove("ouverte"); document.body.classList.remove("fiche-ouverte"); }
// la mention : seulement une fois le voyage achevé, et selon le taux de réponses justes (arriver au bout ne suffit pas)
const SEUILS_MENTION = [[90, "Félicitations !"], [75, "Très bien"], [60, "Bien"]];
function mention(n, taux, aide = 0) {
  if (n < NIVEAUX.length) return "Voyage en cours : continue ta saga !";
  const m = SEUILS_MENTION.find(([s]) => taux >= s);
  if (!m) return "Saga achevée : rejoue pour décrocher une mention";
  return aide && m[1] === "Félicitations !" ? "Très bien" : m[1];      // une escale passée avec l'aide du professeur : pas de félicitations
}
function ouvrirDiplome() {
  if (!eleve.nom) { document.body.classList.add("sans-nom"); return; }
  const n = eleve.record, date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const aidees = eleve.aidees || [], nbAide = aidees.filter(k => NIVEAUX[k] && !NIVEAUX[k].horsCompte).length;
  const etoiles = eleve.etoiles || [], nbEsc = NIVEAUX.filter(v => !v.horsCompte).length, nbEt = etoiles.filter(k => NIVEAUX[k] && !NIVEAUX[k].horsCompte).length;
  const medailles = NIVEAUX.map((niveau, k) => niveau.horsCompte ? "" : `<div class="d-med${n > k ? " complete" : ""}${etoiles.includes(k) ? " etoile" : aidees.includes(k) ? " aidee" : ""}"><div class="d-med-nom">${niveau.court || niveau.nom}</div><div class="d-med-pts">${etoiles.includes(k) ? "★" : aidees.includes(k) && n > k ? "✋" : n > k ? "✓" : "—"}</div></div>`).join("");
  const Q = eleve.meilleur || parcours;
  const taux = Q.reponses ? Math.round(100 * Q.bonnes / Q.reponses) : 0;
  const ov = ouvrirOverlay(`<div class="diplome"><div class="d-cadre">
    <div class="d-frise haut"></div><div class="d-frise bas"></div>
    <div class="d-sceau g">ᛟ</div><div class="d-sceau d" style="background:#1b2030 var(--sceau-corbeau) center/cover"></div>
    <div class="d-titre">Diplôme</div>
    <div class="d-sous">de la saga du Nord · <b>Le crapaud et le corbeau d'Odin</b></div>
    <div class="d-texte">
      <div class="d-decerne">Ce diplôme est décerné à</div>
      <div class="d-nom">${esc(eleve.nom)}</div>
      <div class="d-pour">pour avoir guidé le crapaud d'or chez les Vikings, du chantier de Birka jusqu'à la fête de Jól, à Asgard.</div>
      <div class="d-pour"><b>${Q.reponses}</b> réponse${Q.reponses > 1 ? "s" : ""}, dont <b>${Q.bonnes}</b> juste${Q.bonnes > 1 ? "s" : ""}${Q.reponses ? ` (${taux} %)` : ""} · <b>${n}</b> escale${n > 1 ? "s" : ""} franchie${n > 1 ? "s" : ""} sur ${NIVEAUX.length}.</div>
      <div class="d-points">Points : <b>${Q.points}</b></div>
      ${nbAide ? `<div class="d-aide">✋ ${nbAide} escale${nbAide > 1 ? "s" : ""} passée${nbAide > 1 ? "s" : ""} avec l'aide du professeur</div>` : ""}
      <div class="d-mention">${mention(n, taux, nbAide)}</div>
    </div>
    <div class="d-meds">${medailles}</div>
    <div class="d-bas"><div>Fait le ${date}</div><div class="d-legende">★ escale réussie sans aucune erreur (${nbEt} sur ${nbEsc})<br>✓ escale franchie${aidees.length ? " · ✋ passée avec l'aide du professeur" : ""}</div><div class="d-signature">Signature du professeur</div></div>
  </div></div>`);
  const d = ov.querySelector(".diplome"), carte = getComputedStyle(d.parentElement);
  const place = d.parentElement.clientWidth - parseFloat(carte.paddingLeft) - parseFloat(carte.paddingRight);
  const r = d.getBoundingClientRect(), e = Math.min(1, place / r.width);
  d.style.transform = "scale(" + e + ")";
  d.style.marginBottom = -(1 - e) * r.height + "px";
  d.style.marginRight = -(1 - e) * r.width + "px";
}
$("btnDiplome").onclick = ouvrirDiplome;
$("btnOnglet").onclick = () => { const url = new URL(location.href); if (eleve.nom) url.searchParams.set("nom", eleve.nom); window.open(url.toString(), "_blank"); };

// ---------- Démarrage ----------
const params = new URLSearchParams(location.search);
if (params.has("test")) document.body.classList.add("mode-test");
chargerNiveau(0);
if (params.get("nom")) choisirEleve(params.get("nom"));
if (!eleve.nom) { document.body.classList.add("sans-nom"); setTimeout(() => $("champNom").focus(), 0); }
requestAnimationFrame(boucle);

// ============================================================
//  L'AIDE DU PROFESSEUR : Ctrl+Maj+P, puis le code : on choisit l'escale où envoyer l'élève (les escales sautées sont marquées ✋ sur le diplôme)
//  Le code est un défi qui change à chaque fois : deux petits nombres a et b sont affichés, il faut taper a² + b².
// ============================================================
let defiProf = null;
const voileProfOuvert = () => !$("voileProf").hidden;
function ouvrirProf() {
  if (document.body.classList.contains("sans-nom") || !niv) return;
  const possible = !!gardien;
  $("texteProf").textContent = possible ? "Tape le code pour choisir l'escale où envoyer l'élève." : "Rien à faire ici pour l'instant.";
  const a = entier(2, 9), b = entier(2, 9); defiProf = a * a + b * b;
  $("defiProf").textContent = possible ? `${a}   ${b}` : "";
  $("titreProf").textContent = "Aide du professeur"; $("choixProf").hidden = true; $("choixProf").innerHTML = "";
  $("codeProf").value = ""; $("erreurProf").textContent = ""; $("codeProf").hidden = !possible; $("btnOuiProf").hidden = !possible;
  $("voileProf").hidden = false; for (const k in touches) touches[k] = false;
  (possible ? $("codeProf") : $("btnAnnulerProf")).focus();
}
function fermerProf() { $("voileProf").hidden = true; }
function validerProf() {
  if (!defiProf || $("codeProf").value.trim() !== String(defiProf)) { $("erreurProf").textContent = "Code incorrect."; $("codeProf").select(); return; }
  defiProf = null;
  // le bon code : on choisit l'escale où envoyer l'élève
  const ici = partie.niveau;
  $("titreProf").textContent = "Aller à l'escale…";
  $("texteProf").textContent = "Les escales sautées (avant celle choisie) compteront comme franchies, marquées ✋ sur le diplôme.";
  $("defiProf").textContent = ""; $("codeProf").hidden = true; $("erreurProf").textContent = ""; $("btnOuiProf").hidden = true;
  const z = $("choixProf"); z.hidden = false;
  z.innerHTML = NIVEAUX.map((v, k) => `<button type="button" data-k="${k}" class="${k === ici ? "ici" : k < ici ? "avant" : ""}"><b>${k + 1}</b><span>${esc(v.court || v.nom)}</span></button>`).join("");
  z.querySelectorAll("button").forEach(b => b.onclick = () => allerEscaleProf(+b.dataset.k));
  (z.querySelector(".ici") || z.querySelector("button")).focus();
}
// envoyer l'élève à l'escale k ; en avançant, les escales sautées sont marquées ✋ (aidées) et comptent comme franchies
function allerEscaleProf(k) {
  fermerProf();
  const ici = partie.niveau;
  if (k > ici) {
    const ai = eleve.aidees || (eleve.aidees = []), et = eleve.etoiles || [];
    for (let j = ici; j < k; j++) { (parcours.aides || (parcours.aides = {}))[j] = true; if (j >= eleve.record && !ai.includes(j) && !et.includes(j)) ai.push(j); }
    eleve.record = Math.max(eleve.record, k);
    sauverEleve(); majEntete();
  }
  partie.chouette = null; enigme = null; questionSauvee = null;
  if (k !== ici) partie.chouetteUtilisee = false;
  chargerNiveau(k, true);
}
addEventListener("keydown", e => {
  if (e.ctrlKey && e.shiftKey && (e.key === "P" || e.key === "p")) { e.preventDefault(); e.stopImmediatePropagation(); if (voileProfOuvert()) fermerProf(); else ouvrirProf(); return; }
  if (!voileProfOuvert()) return;
  e.stopImmediatePropagation();
  if (e.key === "Escape") fermerProf();
  else if (e.key === "Enter" && $("choixProf").hidden) { e.preventDefault(); if (!$("btnOuiProf").hidden && document.activeElement !== $("btnAnnulerProf")) validerProf(); else fermerProf(); }
}, true);
$("btnAnnulerProf").onclick = fermerProf;
$("btnOuiProf").onclick = validerProf;
$("voileProf").addEventListener("click", e => { if (e.target.id === "voileProf") fermerProf(); });

