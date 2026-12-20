// ============================================================
//  Le crapaud et l'ibis — LE MOTEUR
//  Même fonctionnement que « Le crapaud et le dragon » : un monde de 240 × 180, 30 images par seconde ;
//  le décor pose les questions, on répond dans le panneau de droite. Les escales sont dans escales.js.
// ============================================================
const SAUT = -6;                                     // environ 36 de haut

// ---------- Élève ----------
const CLE_ELEVE = "crapaudIbis.eleve";
const POINTS_DEPART = 10, POINT_BON = 1, POINT_FAUX = 2;
let eleve = { nom: "", plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART };
let enregistre = null;
function empreinte(e) {
  const m = e.meilleur;
  const t = "ibis✦" + [e.nom, e.plateaux, e.record, e.reponses, e.bonnes, e.points].join("✦") + (m ? "✦" + [m.points, m.reponses, m.bonnes].join("✦") : "") + (e.test ? "✦test" : "")   // la trace du mode test fait partie de l'empreinte
    + (e.etoiles && e.etoiles.length ? "✦★" + e.etoiles.join(",") : "") + (e.aidees && e.aidees.length ? "✦✋" + e.aidees.join(",") : "");
  let h = 2166136261;
  for (let k = 0; k < t.length; k++) { h ^= t.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36);
}
try {
  const e = JSON.parse(localStorage.getItem(CLE_ELEVE));
  if (e && typeof e.nom === "string" && e.cle === empreinte(e))
    enregistre = { nom: e.nom, plateaux: e.plateaux | 0, record: e.record | 0, reponses: e.reponses | 0, bonnes: e.bonnes | 0, points: e.points | 0, meilleur: e.meilleur || null, test: !!e.test,
      etoiles: Array.isArray(e.etoiles) ? e.etoiles.filter(k => Number.isInteger(k)) : [], aidees: Array.isArray(e.aidees) ? e.aidees.filter(k => Number.isInteger(k)) : [] };
} catch (e) {}
const sauverEleve = () => { try { localStorage.setItem(CLE_ELEVE, JSON.stringify({ ...eleve, cle: empreinte(eleve) })); } catch (e) {} };
const prenom = () => eleve.nom.split(" ")[0];

// ---------- État de la partie ----------
let niv, heros, gardien, P = {}, partie = { image: 0, fin: null, niveau: 0, minuteurs: [] }, question = null, questionCorrigee = null, choixFait = -1;
let parcours = { reponses: 0, bonnes: 0, points: POINTS_DEPART, fautes: {}, aides: {} };      // fautes : le nombre d'erreurs de ce voyage, plateau par plateau
let suiteEnAttente = null;
// un minuteur, compté en images de jeu (il s'arrête quand le jeu est en pause)
const apres = (n, fn) => partie.minuteurs.push({ n, fn });

function compterReponse(ok) {
  eleve.reponses++; parcours.reponses++;
  if (ok) { eleve.bonnes++; parcours.bonnes++; }
  else { const f = parcours.fautes || (parcours.fautes = {}); f[partie.niveau] = (f[partie.niveau] || 0) + 1; }
  const avant = parcours.points;
  const [pb, pf] = (niv && niv.points) || [POINT_BON, POINT_FAUX];   // un plateau peut avoir son propre barème
  parcours.points = Math.max(0, parcours.points + (ok ? pb : -pf));
  eleve.points = parcours.points;
  sauverEleve();
  majPoints(parcours.points - avant);
}
function majPoints(delta) {
  $("points").textContent = parcours.points;
  majDanger();
  const d = $("deltaPoints");
  if (!delta) { d.className = ""; d.textContent = ""; return; }
  d.textContent = delta > 0 ? `+${delta}` : `−${-delta}`;
  d.className = ""; void d.offsetWidth; d.className = delta > 0 ? "gain" : "perte";
}

// ---------- Le danger : Horus vient en aide ----------
// À 1 ou 2 points, un halo rouge entoure le jeu et le bouton « Appeler Horus » apparaît (une fois par plateau).
// Horus pose une énigme (le jeu est en pause) : juste, +5 points ; faux, −2 points.
// Dès l'entrée dans le danger, un écran « Dernière chance ! » propose de lui-même l'énigme d'Horus.
// (Le code garde ses anciens noms, « chouette », hérités du jeu d'Ulysse.)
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
  partie.chouette = { t: 0, phase: "arrive", x: L + 20, y: 20, texte: enigme.texte };
  majDanger(); panneauChouette("arrive"); son("chouette"); majBoutonTestHorus();
}
function panneauChouette(etape) {
  $("titreQuestions").textContent = "Horus"; $("btnAide").hidden = true; montrerAide(false); $("lexique").hidden = true; $("compteur").hidden = true; $("bulle").hidden = true;
  $("choix").hidden = true; $("btnAction").hidden = true;
  const zone = $("calcul"), champ = $("champReponse");
  $("retour").className = "vide";
  if (etape === "arrive") { zone.className = "calcul attente chouette"; zone.innerHTML = "Horus, le dieu à tête de faucon, descend du ciel…"; $("formReponse").style.display = "none"; champ.disabled = true; return; }
  zone.className = "calcul chouette";
  zone.innerHTML = fr(`<div class="chouette-panneau"><span class="sceau-chouette" aria-hidden="true"></span><span>« Petit crapaud, je suis Horus. Résous mon énigme : <b>+5 points</b>. Si tu te trompes, tu en perdras 2. »</span></div><div class="enigme">« ${enigme.texte} »</div>`);
  $("formReponse").style.display = ""; champ.placeholder = "Ta réponse"; champ.disabled = false; $("btnValider").disabled = false; champ.value = ""; champ.focus();
}
function repondreChouette() {
  const t = $("champReponse").value.replace(/\s/g, ""), r = $("retour");
  if (!/^\d+$/.test(t)) { r.className = "aide"; r.textContent = "Écris un nombre entier."; $("champReponse").focus(); return; }
  const ok = +t === enigme.r;
  compterReponse(ok);
  if (ok) { parcours.points += 4; eleve.points = parcours.points; sauverEleve(); majPoints(5); son("bravo"); }
  else son("faux");
  if (partie.chouette) { partie.chouette.phase = ok ? "benit" : "part"; partie.chouette.tp = 0; partie.chouette.rate = !ok; }
  r.className = ok ? "ok" : "ko";
  r.textContent = fr(ok ? "Juste ! Horus te protège : +5 points." : lignes("❌ " + enigme.correction + " — Horus reprend son envol : −2 points."));
  enigme = null; majBoutonTestHorus();
  $("formReponse").style.display = "none"; $("champReponse").disabled = true;
  suiteEnAttente = () => { if (partie.chouette) { partie.chouette.phase = "part"; partie.chouette.tp = 0; } question = questionSauvee; questionSauvee = null; majPanneau(); };
  const b = $("btnSuiteCorrection"); b.textContent = parcours.points <= 0 ? "Tu n'as plus de points… →" : "Continuer →"; b.hidden = false; b.focus();
  majDanger();
}
$("btnChouette").onclick = () => appelerChouette();
// les sceaux ronds d'Horus (bouton et panneau) et d'Anubis (diplôme) : leurs portraits, dessinés une fois
function sceauDieu(nom, img, x, y, cote) {
  const faire = () => {
    if (!img.complete || !img.naturalWidth) return;
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#1b1530"; g.fillRect(0, 0, 128, 128); g.drawImage(img, x, y, cote, cote, 0, 0, 128, 128);
    document.documentElement.style.setProperty("--sceau-" + nom, `url(${c.toDataURL()})`);
  };
  faire(); img.addEventListener("load", faire);
}
setTimeout(() => { sceauDieu("anubis", IMG_TETE_ANUBIS, 96, 170, 270); sceauDieu("horus", IMG_HORUS, 164, 218, 240); });   // une fois tout le fichier lu
// en mode test, le même bouton appelle Horus… puis, tant que son énigme attend, en tire une autre
function majBoutonTestHorus() { $("btnTestChouette").textContent = enigme ? "🔄 Autre énigme d'Horus (test)" : "🦅 Appeler Horus (test)"; }
$("btnTestChouette").onclick = () => {
  if (!enigme) { appelerChouette(true); return; }
  enigme = nouvelleEnigme();
  if (partie.chouette) partie.chouette.texte = enigme.texte;
  if (partie.chouette && partie.chouette.phase === "pose") panneauChouette("enigme");
  $("retour").className = "vide";
};
// le vol de la chouette : elle arrive de la droite, se pose en haut de l'écran ; « benit » : une pluie de lumière
function bougerChouette() {
  const C = partie.chouette; if (!C) return;
  C.t++; C.tp = (C.tp || 0) + 1;
  const perche = [L - 34, 30];
  if (C.phase === "arrive") { C.x += (perche[0] - C.x) * .07; C.y = perche[1] - 14 * Math.sin(Math.min(1, C.t / 50) * Math.PI); if (C.t > 50) { C.phase = "pose"; panneauChouette("enigme"); } }
  else if (C.phase === "part") { C.x -= 2.6; C.y -= 1.4; if (C.tp > 90) { partie.chouette = null; majDanger(); } }
  else { C.x = perche[0]; C.y = perche[1]; }
}
const lisse = u => u * u * (3 - 2 * u);
const IMG_ANUBIS = Object.assign(new Image(), { src: "images/anubis-detoure.png" }), YEUX_ANUBIS = [[172, 312], [290, 312]];   // dans l'image de la tête   // les yeux, dans l'image détourée
const IMG_ANUBIS_FOND = Object.assign(new Image(), { src: "images/anubis.jpg" });
// la tête d'Anubis (l'illustration en buste, détourée) : on la pose telle quelle, son collier fait le bas
const IMG_TETE_ANUBIS = Object.assign(new Image(), { src: "images/anubis-tete.png" });
const TETE_ANUBIS = { x: 0, y: 0, w: 463, h: 715 };
let teteAnubisCache = null;
function teteAnubis() {
  if (teteAnubisCache) return teteAnubisCache;
  if (!IMG_TETE_ANUBIS.complete || !IMG_TETE_ANUBIS.naturalWidth) return null;
  const T = TETE_ANUBIS, c = document.createElement("canvas"); c.width = T.w; c.height = T.h; const g = c.getContext("2d");
  g.drawImage(IMG_TETE_ANUBIS, 0, 0);
  return (teteAnubisCache = c);
}
// HORUS, le sauveur de la dernière chance : la scène s'assombrit, un faucon fond du ciel dans un rai de lumière, puis le dieu paraît,
// à droite, et ses grandes ailes d'or s'ouvrent derrière lui ; ses yeux s'allument quand il parle.
const IMG_HORUS = Object.assign(new Image(), { src: "images/horus.png" }), HORUS = { axe: 284, w: 520, h: 704, yeux: [[243, 291], [323, 291]] };   // l'axe du corps et les yeux, dans l'image
function aileHorus(c, u, t) {                                              // c : le côté ; u : de 0 (repliée) à 1 (grande ouverte)
  ctx.save(); ctx.scale(c, 1);
  for (const [n, l0, l1, large, coul, bord] of [[13, 66, 44, 10, "rgba(168,112,34,.95)", "rgba(255,226,150,.5)"], [11, 46, 32, 9, "rgba(44,92,140,.95)", "rgba(150,205,235,.5)"], [9, 30, 22, 8, "rgba(226,172,66,.98)", "rgba(255,240,190,.6)"]])
    for (let k = n - 1; k >= 0; k--) {                                     // trois rangs de plumes : or, lapis, or clair
      const v = k / (n - 1), ang = Math.PI / 2 - (.1 + u * 2.55 * (1 - v * .8)) + Math.sin(t / 22 + v * 2) * .02, l = (l0 + (l1 - l0) * v) * (.5 + .5 * u);
      ctx.save(); ctx.translate(9 + 12 * u * (1 - v), -6 * u * (1 - v) + v * 8); ctx.rotate(ang);
      ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(0, -large * .4); ctx.bezierCurveTo(l * .4, -large * .62, l * .97, -large * .6, l, 0); ctx.bezierCurveTo(l * .97, large * .6, l * .4, large * .62, 0, large * .4); ctx.fill(); ctx.strokeStyle = "rgba(50,28,8,.55)"; ctx.lineWidth = .4; ctx.stroke();
      ctx.strokeStyle = bord; ctx.lineWidth = .35; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(l * .95, 0); ctx.stroke(); ctx.restore();
    }
  ctx.restore();
}
function fauconPlonge(x, y, s, ang) {                                      // le faucon en piqué, à contre-jour, ailes à demi repliées
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = "#2a1c10"; ctx.beginPath(); ctx.moveTo(9, 0);
  ctx.quadraticCurveTo(6, -2.4, 3, -1.9); ctx.quadraticCurveTo(-1, -7, -10, -9); ctx.quadraticCurveTo(-5, -4.6, -4, -1.5); ctx.lineTo(-11, -2); ctx.lineTo(-11, 2); ctx.lineTo(-4, 1.5); ctx.quadraticCurveTo(-5, 4.6, -10, 9); ctx.quadraticCurveTo(-1, 7, 3, 1.9); ctx.quadraticCurveTo(6, 2.4, 9, 0); ctx.fill(); ctx.restore();
}
function dessinerChouetteVol(t) {
  const C = partie.chouette; if (!C) return;
  const part = C.phase === "part" ? lisse(Math.min(1, C.tp / 45)) : 0, e = C.phase === "arrive" ? lisse(Math.min(1, C.t / 22)) : 1 - part;
  if (e <= 0) return;
  const venue = C.phase === "arrive" ? lisse(Math.max(0, Math.min(1, (C.t - 20) / 22))) : 1, ailes = C.phase === "arrive" ? lisse(Math.max(0, Math.min(1, (C.t - 28) / 22))) : 1;
  const parle = C.phase === "pose" || C.phase === "benit", cx = L * .74, T = HORUS, sc = H * .95 / T.h, y0 = 7 - (1 - venue) * 16 - part * 30 + Math.sin(t / 25) * .8;
  ctx.save();
  ctx.fillStyle = `rgba(8,8,16,${.7 * e})`; ctx.fillRect(0, 0, L, H);
  // le rai de lumière qui tombe du ciel, et l'auréole
  const rai = ctx.createLinearGradient(0, 0, 0, H); rai.addColorStop(0, `rgba(255,226,150,${.42 * e})`); rai.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = rai;
  for (const w of [16, 34]) { ctx.beginPath(); ctx.moveTo(cx - w * .4, 0); ctx.lineTo(cx + w * .4, 0); ctx.lineTo(cx + w * 2, H); ctx.lineTo(cx - w * 2, H); ctx.fill(); }
  const g = ctx.createRadialGradient(cx, 76, 4, cx, 76, 112); g.addColorStop(0, `rgba(255,206,110,${(C.phase === "benit" ? .62 : .42) * e})`); g.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  if (C.phase === "arrive" && C.t < 30) { const u = Math.min(1, C.t / 24), x = cx - 70 * (1 - u), y = -14 + 92 * u * u; ctx.globalAlpha = Math.min(1, (30 - C.t) / 8); fauconPlonge(x, y, 1.1 + .9 * u, Math.atan2(184 * u, 70)); }
  if (IMG_HORUS.complete && IMG_HORUS.naturalWidth) {
    ctx.globalAlpha = e * Math.min(1, ailes * 2); ctx.save(); ctx.translate(cx, y0 + 108); for (const c of [-1, 1]) aileHorus(c, ailes * (1 - part * .5), t); ctx.restore();
    ctx.globalAlpha = e * venue; ctx.drawImage(IMG_HORUS, cx - T.axe * sc, y0, T.w * sc, T.h * sc);
    if (parle) for (const [u, v] of T.yeux) { const ex = cx + (u - T.axe) * sc, ey = y0 + v * sc, gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 3.4); gg.addColorStop(0, `rgba(255,214,96,${.5 + .3 * Math.sin(t / 8)})`); gg.addColorStop(1, "rgba(255,170,50,0)"); ctx.fillStyle = gg; rond(ex, ey, 3.4); }
  }
  ctx.globalAlpha = 1;
  if (C.texte && C.phase !== "arrive") parcheminEnigme(C, e, t);
  if (C.phase === "benit") for (let k = 0; k < 50; k++) { const u = ((t * (.9 + bruit(k) * .8) + bruit(k + 40) * 70) % 70) / 70, x = L * (.15 + .7 * bruit(k + 80)), y = 10 + (H - 16) * u; ctx.fillStyle = `rgba(255,236,170,${(1 - u) * .8})`; rond(x + Math.sin(k + t / 7) * 3, y, 1.2 * (1 - u) + .4); }
  ctx.restore();
}
// l'énigme écrite dans la scène, sur un papyrus face à Horus (lisible au vidéoprojecteur) ; après la réponse : juste ou faux
function parcheminEnigme(C, e, t) {
  ctx.save(); ctx.globalAlpha = e * Math.min(1, (C.t - 50) / 15);
  const lw = 116, x = 6, w = lw + 12, taille = 7.6, pas = 9.4;
  ctx.font = `italic ${taille}px Georgia, serif`;
  const lignes = [""];
  for (const m of ("«\u00a0" + C.texte.replace(/ ([?:;!%])/g, "\u00a0$1") + "\u00a0»").split(" ")) { const essai = lignes[lignes.length - 1] ? lignes[lignes.length - 1] + " " + m : m; if (ctx.measureText(essai).width > lw) lignes.push(m); else lignes[lignes.length - 1] = essai; }
  const h = 12 + lignes.length * pas + 12, y = Math.max(6, (H - h) / 2 - 6);
  // le papyrus, ses deux rouleaux, et une queue de bulle vers le bec d'Horus
  ctx.fillStyle = "rgba(244,230,196,.97)"; ctx.strokeStyle = "rgba(120,86,40,.9)"; ctx.lineWidth = .7;
  ctx.beginPath(); ctx.moveTo(x + w - .4, y + 22); ctx.lineTo(L * .74 - 25, 84); ctx.lineTo(x + w - .4, y + 34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 2); ctx.fill(); ctx.stroke();
  for (const yy of [y, y + h]) { ctx.fillStyle = "#c9a86a"; ctx.beginPath(); ctx.roundRect(x - 2, yy - 2.2, w + 4, 4.4, 2.2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = "#3a2410"; ctx.textAlign = "left";
  lignes.forEach((l, i) => ctx.fillText(l, x + 6, y + 9 + taille + i * pas));
  // la réponse attendue : un sceau ; après la réponse, juste (or) ou faux (rouge)
  ctx.font = `bold ${taille}px Georgia, serif`; ctx.textAlign = "center";
  const yb = y + h - 6;
  if (C.phase === "pose") { ctx.fillStyle = `rgba(150,96,30,${.65 + .3 * Math.sin(t / 7)})`; ctx.fillText("Ta réponse ?", x + w / 2, yb); }
  else if (C.rate) { ctx.fillStyle = "#b8321e"; ctx.fillText("✗ Faux : −2 points", x + w / 2, yb); }
  else { ctx.fillStyle = "#2f7a2a"; ctx.fillText("✓ Juste : +5 points", x + w / 2, yb); }
  ctx.textAlign = "left"; ctx.restore();
}
// Anubis en buste, de profil vers la gauche (à l'égyptienne) : tête de chacal noire, hautes oreilles, perruque rayée, grand collier
function anubis(x, base, s, t, parle) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const noir = "#16131c";
  ctx.fillStyle = noir; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-38, -60, -26, -72); ctx.lineTo(26, -72); ctx.quadraticCurveTo(38, -60, 36, 0); ctx.fill();   // le torse
  ctx.fillStyle = "rgba(255,220,160,.08)"; ovale(-12, -46, 10, 14, 0);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = ["#2a4a9a", "#d9a62e"][k % 2]; ctx.fillRect(4, -108 + k * 7.4, 14, 7.4); }       // la perruque, rayée de bleu et d'or
  ["#d9a62e", "#2a4a9a", "#c84a2a", "#3a9a7a", "#d9a62e", "#2a4a9a"].forEach((c, k) => { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -72, 14 + k * 3, 6 + k * 2.6, 0, .05 * Math.PI, .95 * Math.PI); ctx.stroke(); });   // le grand collier
  ctx.fillStyle = noir; ctx.fillRect(-7, -94, 14, 24);                                                                 // le cou
  ctx.fillStyle = "#d9a62e"; ctx.fillRect(-7.5, -82, 15, 3);                                                             // un ruban d'or
  ovale(0, -104, 13, 11, 0);                                                                                            // la tête
  ctx.fillStyle = noir; ovale(0, -104, 12.5, 10.5, 0);
  ctx.beginPath(); ctx.moveTo(-8, -110); ctx.lineTo(-36, -101); ctx.quadraticCurveTo(-38, -98, -35, -96); ctx.lineTo(-6, -93); ctx.fill();   // le long museau
  rond(-36.5, -99, 1.4);
  poly([[-4, -112], [0, -146], [7, -110]], noir); poly([[4, -111], [10, -142], [14, -106]], noir);                        // les oreilles dressées
  trait([[-1, -116], [0, -138]], "#d9a62e", .8); trait([[7, -115], [9.6, -136]], "#d9a62e", .8);
  trait([[-30, -97.5], [-14, -96]], "#3a3040", .6);                                                                     // la gueule
  const lueur = parle ? .55 + .35 * Math.sin(t / 8) : .25;
  const gg = ctx.createRadialGradient(-9, -106, 0, -9, -106, 7); gg.addColorStop(0, `rgba(255,200,80,${lueur})`); gg.addColorStop(1, "rgba(255,170,50,0)"); ctx.fillStyle = gg; rond(-9, -106, 7);
  ctx.strokeStyle = "#d9a62e"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-9, -106, 3.6, 1.8, -.1, 0, Math.PI * 2); ctx.stroke(); trait([[-12.6, -106], [-18, -104.6]], "#d9a62e", .8);   // l'œil fardé
  ctx.fillStyle = "#f4e6b0"; rond(-9.6, -106, 1);
  ctx.restore();
}
// ---------- Charger une escale ----------
function chargerNiveau(n, recommence = false) {
  partie.niveau = n;
  if (typeof fermerTablette === "function") fermerTablette();
  if (n === 0 && !recommence) { parcours = { reponses: 0, bonnes: 0, points: POINTS_DEPART, fautes: {}, aides: {} }; eleve.points = POINTS_DEPART; dejaPosees.clear(); }
  partie.fin = null; partie.finJeu = false; partie.chouetteUtilisee = recommence && !!partie.chouetteUtilisee; partie.chouette = null; partie.secoursPropose = false; partie.minuteurs = [];
  enigme = null; questionSauvee = null; question = null; questionCorrigee = null; majBoutonTestHorus();
  niv = NIVEAUX[n];
  const [x, y] = niv.depart || [0, 0];
  heros = { x, y, vx: 0, vy: 0, auSol: false, dir: 1, etat: "libre", pas: 0 };
  gardien = { etat: niv.zone || niv.attendre ? "attend" : "questions", justes: 0 };
  P = niv.init ? niv.init() : {};
  annulerSuite(); fermerEcran();
  $("retour").className = "vide";
  arreterMusique();
  majPoints(0); majPanneau(); afficherQuestion(); majDanger();
  if (niv.demarrer) niv.demarrer(P);
  // au premier plateau (nouvelle partie, ou après « Plus de points ! »), la règle des points, à valider avant de jouer
  if (n === 0 && !recommence && !document.body.classList.contains("sans-nom")) montrerEcran("regle");
}

// ---------- Contrôles : clavier ----------
const touches = { gauche: false, droite: false, saut: false, bas: false };
const CLAVIER = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "saut", " ": "saut", Spacebar: "saut", ArrowDown: "bas" };
const guideOuvert = () => $("overlayGuide").classList.contains("visible");
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if ($("ecranJeu").classList.contains("visible")) return;      // un écran (règle, dernière chance, plus de points) : seul son bouton répond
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
  if (partie.fin) { if (niv.apresFin) niv.apresFin(P); return; }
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
  const basAvant = c.y + HH, hautAvant = c.y;
  c.y += c.vy;
  c.auSol = false; c.sur = null;
  for (const o of obs) if (recouvre(boiteHeros(), o)) {
    if (c.vy >= 0 && basAvant <= o.y + 4) {
      c.y = o.y - HH; c.vy = 0; c.auSol = true;
      // à cheval sur deux appuis : c'est celui qui est sous le milieu du crapaud qui compte
      if (o.id != null) { const d = Math.abs(o.x + o.w / 2 - (c.x + HW / 2)); if (!c.sur || d < c.dSur) { c.sur = o.id; c.dSur = d; } }
    }
    else if (c.vy < 0 && !o.traversable && hautAvant >= o.y + o.h - 7) {   // pas si on était déjà dedans : il passerait sous le sol
      c.y = o.y + o.h; c.vy = 0; }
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
  // une étoile d'or : le plateau a été franchi sans aucune erreur (elle reste acquise, même si l'on se trompe en rejouant)
  // un plateau passé par le professeur : marqué ✋ (sans étoile) ; franchi seul plus tard, la marque s'efface
  const aidee = !!(parcours.aides || {})[partie.niveau], ai = eleve.aidees || (eleve.aidees = []);
  if (aidee) { if (!ai.includes(partie.niveau) && !(eleve.etoiles || []).includes(partie.niveau)) ai.push(partie.niveau); }
  else if (ai.includes(partie.niveau)) ai.splice(ai.indexOf(partie.niveau), 1);
  if (!aidee && !(parcours.fautes || {})[partie.niveau]) { const e = eleve.etoiles || (eleve.etoiles = []); if (!e.includes(partie.niveau)) e.push(partie.niveau); }
  sauverEleve(); majEntete();
  const n = partie.niveau;
  setTimeout(() => {
    if (partie.fin !== "franchi" || partie.niveau !== n) return;
    if (n + 1 >= NIVEAUX.length) { montrerEcran("fin"); return; }
    const texte = niv.transition;
    chargerNiveau(n + 1);
    if (texte) afficherTransition(fr(texte));
  }, 300);
}

// ---------- Les questions ----------
function poserQuestion() {
  if (partie.fin || gardien.etat !== "questions") return;
  question = niv.question(gardien.justes, P);
  // de temps en temps, une question mixte (maths + français) remplace une question de français
  if (question.matiere === "francais" && niv.mixte !== false && Math.random() < .25) question = qMixte() || question;
  choixFait = -1;
  afficherQuestion();
}
function majBulle() {
  const q = question || (suiteEnAttente && questionCorrigee);
  const qui = niv.qui && niv.qui(P, q);
  $("bulle").hidden = !(q && qui && !enigme);
  if (!$("bulle").hidden) { document.querySelector(".bulle-qui").textContent = qui; $("bulleTexte").textContent = fr(q.bulle || (q.matiere === "maths" ? "J'ai un problème pour toi…" : "J'ai une question pour toi…")); }
}
function afficherQuestion() {
  if (enigme) return;
  if (partie.finJeu) { afficherFinal(); return; }
  const zone = $("calcul"), champ = $("champReponse"), choix = $("choix");
  majCompteur(); majBulle();
  // le bouton d'action de l'escale (« Lever l'ancre », « Mon navire est ici »…)
  const a = !suiteEnAttente && niv.bouton ? niv.bouton(P) : null;
  $("btnAction").hidden = !a; if (a) { $("btnAction").textContent = a.texte; $("btnAction").onclick = a.fn; }
  const q = question || (suiteEnAttente ? questionCorrigee : null);
  if (!q) {
    zone.className = "calcul attente"; zone.innerHTML = fr(suiteEnAttente && !niv.garderTexte ? "Lis bien la correction, puis clique sur « Continuer »." : (niv.attente ? niv.attente(P) : ""));
    $("formReponse").style.display = "none"; choix.hidden = true;
    champ.disabled = true; $("btnValider").disabled = true; champ.value = ""; champ.blur();
    return;
  }
  const etiquette = q.matiere ? `<div><span class="matiere ${q.matiere}">${{ maths: "Maths", francais: "Français", mixte: "Maths + Français" }[q.matiere]}</span></div>` : "";
  zone.className = "calcul" + (q.choix && !q.court ? " carte" : ""); zone.innerHTML = etiquette + fr(q.html);
  if (q.choix) {
    // les réponses à choisir ; après une erreur, la bonne en vert et celle qu'on a choisie en rouge
    $("formReponse").style.display = "none"; champ.disabled = true; champ.blur();
    choix.hidden = !!q.pierres;   // au plateau 9, on répond en cliquant sur une pierre, dans la scène
    choix.innerHTML = q.choix.map((c, i) => `<button type="button" data-i="${i}"${suiteEnAttente ? " disabled" : ""} class="${suiteEnAttente ? (i === q.bonne ? "bonne" : i === choixFait ? "mauvaise" : "") : ""}"><span class="lettre">${niv.lettres ? "ABCD"[i] : i + 1}</span><span>${fr(esc(c))}</span></button>`).join("");
    return;
  }
  choix.hidden = true;
  if (q.placer) { $("formReponse").style.display = "none"; champ.disabled = true; champ.blur(); return; }
  $("formReponse").style.display = suiteEnAttente ? "none" : "";
  champ.placeholder = q.placeholder || "Ta réponse";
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
  if (enigme && !partie.fin) { repondreChouette(); return; }
  const q = question;
  if (!q || partie.fin || !q.lire) return;
  const lu = q.lire($("champReponse").value, q), r = $("retour");
  if (lu && lu.encore) { if (niv.encore) niv.encore(P, lu); r.className = "ok"; r.textContent = fr("✔ " + lu.encore); $("champReponse").focus(); $("champReponse").select(); return; }   // juste mais pas fini : on garde la question
  if (!lu || lu.aide) { r.className = "aide"; r.textContent = fr(lu && lu.aide || "Écris ta réponse."); $("champReponse").focus(); return; }
  traiterReponse(lu.ok, q, lu.presque);
});
// juste : l'escale réagit (une marche, un tronc…) et la question suivante vient ; faux : la correction, puis une autre question
function traiterReponse(ok, q, presque) {
  if (!q || partie.fin) return;
  // un plateau à plusieurs essais : tant qu'il en reste, un indice, la même question, et aucun point perdu
  if (!ok && niv.essais && (P.essais = (P.essais || 0) + 1) < niv.essais) {
    const reste = niv.essais - P.essais, r = $("retour");
    son("faux"); r.className = "ko"; r.textContent = fr(`❌ ${niv.indice(P, P.essais)}\n${reste > 1 ? `Il te reste ${reste} essais.` : "C'est ton dernier essai."}`);
    $("champReponse").focus(); $("champReponse").select(); return;
  }
  compterReponse(ok);
  question = null; questionCorrigee = q;
  const r = $("retour");
  if (ok) {
    r.className = "vide"; son("bon");
    gardien.justes++;
    if (niv.effetBon) niv.effetBon(P, gardien.justes, q);
    if (gardien.justes >= niv.bonnes) { gardien.etat = "fini"; if (niv.finir) niv.finir(P); }
    else if (!niv.sansEnchainer) apres(niv.delai ?? 40, () => { if (!question && !suiteEnAttente && gardien.etat === "questions") poserQuestion(); });
    afficherQuestion(); return;
  }
  son("faux");
  if (niv.sansCorrection) { annoncerErreur("❌ Faux ! Calcul suivant."); apresErreur(); return; }
  const bonneRep = q.annonce ? q.annonce + "\n" : q.choix ? `La bonne réponse : « ${q.bonneRep || q.choix[q.bonne]} ». ` : "";
  // une correction en dialogue : le portrait de celui qui parle, et sa phrase à côté
  if (q.repliques) { r.className = "ko"; r.innerHTML = q.repliques.map(([img, t]) => `<div class="replique"><img src="${img}" alt=""><span>${esc(fr(t))}</span></div>`).join(""); }
  else r.className = "ko", r.textContent = fr(lignes("❌ " + (q.reaction ? q.reaction + "\n" : "") + (presque ? presque + " " : "") + bonneRep + q.correction + (q.suite ? " — " + q.suite : "")));
  if (niv.effetFaux) niv.effetFaux(P, q);
  attendreSuite(() => { if (niv.apresFaux) niv.apresFaux(P, q); else poserQuestion(); });
}
// ---------- Sur un plateau chronométré (sansCorrection) : un message net, et on enchaîne aussitôt ----------
function annoncerErreur(texte) {
  const r = $("retour"); r.className = "vide"; void r.offsetWidth;       // on relance le clignotement, même si le message est le même qu'avant
  r.textContent = fr(texte); r.className = "ko net"; question = null; questionCorrigee = null;
}
function apresErreur() {
  if (parcours.points <= 0) { finDePartie(); return; }
  poserQuestion(); majDanger(); proposerSecours();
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
  proposerSecours();
}
// la dernière chance : à l'entrée dans la zone de danger, Horus vient lui-même proposer son énigme (une fois par plateau)
function proposerSecours() {
  if (enDanger() && !partie.chouetteUtilisee && !partie.chouette && !partie.secoursPropose && !enigme) { partie.secoursPropose = true; montrerEcran("secours"); }
}
function finDePartie() { partie.fin = "perdu"; question = null; majDanger(); son("perdu"); afficherQuestion(); montrerEcran("perdu"); }
$("btnSuiteCorrection").onclick = lancerSuite;
function annulerSuite() { suiteEnAttente = null; $("btnSuiteCorrection").hidden = true; }

// Mode test (adresse avec ?test) : l'escale s'ouvre d'un coup
$("btnPasser").onclick = () => {
  if (partie.fin || gardien.etat === "fini") return;
  $("retour").className = "vide"; question = null; annulerSuite();
  gardien.justes = niv.bonnes; gardien.etat = "fini";
  if (niv.passer) niv.passer(P);
  if (niv.finir) niv.finir(P);
  afficherQuestion();
};

function majCompteur() {
  const commence = gardien && (gardien.etat !== "attend" || gardien.justes > 0);
  $("compteur").hidden = !commence || !niv.compteur;
  $("compteur").replaceChildren(document.createTextNode(niv.compteur || ""),
    ...Array.from({ length: niv.bonnes }, (_, k) => { const s = document.createElement("span"); if (k < gardien.justes) s.className = "juste"; return s; }));
}
function majPanneau() {
  $("titreQuestions").textContent = niv.nom;
  $("chrono").hidden = true;
  $("aidePlateau").textContent = fr(niv.aide || ""); montrerAide(false);
  $("btnAide").hidden = !niv.aide;
  majLexique(true);
  $("aideTouches").textContent = niv.touches || "Clavier : ← → pour marcher, espace ou ↑ pour sauter (flèche + espace : saut en avançant).";
  majCompteur();
  $("plateaux").innerHTML = NIVEAUX.map((n, k) => `<span data-k="${k}" class="${k < partie.niveau ? "fait" : k === partie.niveau ? "actuel" : ""}" title="${n.titre} : ${n.nom}">${k + 1}</span>`).join("");
}
function montrerAide(ouverte) { $("aidePlateau").hidden = !ouverte; $("btnAide").setAttribute("aria-expanded", ouverte); }
// « Le saviez-vous ? » : on explique le mot égyptien qui vient d'apparaître dans le texte du panneau (le calame quand
// Thot pointe son calame, le deben quand les débits s'affichent…) ; chaque mot n'est expliqué qu'une fois par plateau
let lexiqueVus = new Set(), lexiqueCourant = null;
function majLexique(nouveau) {
  const Lx = niv && niv.lexique, el = $("lexique");
  if (nouveau) { lexiqueVus = new Set(); lexiqueCourant = null; }
  if (!Lx || (partie && partie.chouette)) { el.hidden = true; return; }
  const texte = ($("calcul").innerText + " " + $("retour").innerText).toLowerCase();
  const presents = Lx.filter(e => texte.includes(e[2]));
  const neuf = presents.find(e => !lexiqueVus.has(e[0]));
  if (neuf) { lexiqueCourant = neuf; lexiqueVus.add(neuf[0]); }
  el.hidden = !lexiqueCourant;
  if (lexiqueCourant) el.innerHTML = `<span class="titre">Le saviez-vous ?</span><b>${lexiqueCourant[0]}</b> : ${fr(lexiqueCourant[1])}`;
}
new MutationObserver(() => majLexique()).observe($("calcul"), { childList: true, subtree: true, characterData: true });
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
        <li><span class="rp-faux">−${POINT_FAUX}</span> pour une erreur <small>(−3 quand on bavarde en chemin avec Dory ou le crocodile)</small></li>
        <li><span class="rp-zero">0</span> point : <b>le voyage s'arrête</b>, retour au premier plateau.</li>
        <li><span class="rp-danger">1-2</span> points : <b>danger</b>, le jeu devient rouge. Appelle Horus : son énigme, <b>+5</b> si juste, −2 sinon (une fois par plateau).</li>
      </ul>
      <p>Une erreur coûte plus qu'une bonne réponse ne rapporte : <b>prends le temps de lire !</b></p>
      <p><button class="suite" id="btnSuite">J'ai compris, je commence</button></p>`;
    $("btnSuite").onclick = () => { partie.fin = null; fermerEcran(); afficherQuestion(); majDanger(); };
  } else if (sorte === "secours") {
    const p = parcours.points;
    c.classList.add("regle");
    c.innerHTML = `<h3 class="titre-grec">Dernière chance !</h3>
      <p>Il ne te reste que <b>${p} point${p > 1 ? "s" : ""}</b>. À 0, le voyage s'arrête et tu repars du premier plateau.</p>
      <div class="chouette-panneau"><span class="sceau-chouette" aria-hidden="true"></span><span>« Petit crapaud, je suis Horus. Du haut du ciel, mon œil veille sur toi. Résous mon énigme : <b>+5 points</b>. Mais si tu te trompes, tu en perds 2. »</span></div>
      <div class="boutons-confirm"><button class="second" id="btnRefusSecours" type="button">Non merci, je continue</button><button class="suite" id="btnSuite" type="button">Accepter l'énigme d'Horus</button></div>`;
    $("btnSuite").onclick = () => { fermerEcran(); appelerChouette(); };
    $("btnRefusSecours").onclick = () => { fermerEcran(); majDanger(); };
  } else if (sorte === "perdu") {
    c.innerHTML = `<h3 class="titre-grec">Plus de points !</h3><p>Le voyage s'arrête là pour cette fois.</p>
      <p>Tu repars du premier plateau avec 10 points.</p>
      <p>Réponses justes : <b>${parcours.bonnes}</b> sur ${parcours.reponses}.</p>
      <p><button class="suite" id="btnSuite">↺ Recommencer</button></p>`;
    $("btnSuite").onclick = () => chargerNiveau(0);
  } else { partie.finJeu = true; afficherFinal(); return; }   // le final : l'illustration reste à l'écran, le bravo va dans le panneau
  $("ecranJeu").classList.toggle("final", sorte === "fin");
  $("ecranJeu").classList.add("visible"); majDanger();
  setTimeout(() => { const b = c.querySelector("button.suite") || c.querySelector("button"); if (b) b.focus(); }, 0);
}
function afficherFinal() {
  const zone = $("calcul"), qui = prenom() ? `, ${esc(prenom())}` : "";
  const taux = parcours.reponses ? Math.round(100 * parcours.bonnes / parcours.reponses) : null;
  const nbAide = (eleve.aidees || []).filter(k => NIVEAUX[k]).length, nbEt = (eleve.etoiles || []).filter(k => NIVEAUX[k]).length;
  $("titreQuestions").textContent = "Crapaud d'or"; $("compteur").hidden = true; $("btnAction").hidden = true; $("choix").hidden = true;
  $("formReponse").style.display = "none"; $("champReponse").disabled = true; $("bulle").hidden = true;
  $("btnAide").hidden = true; montrerAide(false);
  zone.className = "calcul fin-jeu";
  // tant que la musique et la scène de Dory ne sont pas finies, le panneau reste discret : le bravo vient à la toute fin
  if (P.musiqueT && !P.bonusVu && !P.voirFin) {
    $("titreQuestions").textContent = "L'aube"; $("aideTouches").textContent = "Le soleil se lève… reste jusqu'au bout !";
    zone.innerHTML = fr(`<p>Regarde, écoute… ce n'est pas tout à fait fini.</p><p class="prog-actions"><button type="button" class="second" id="btnVoirFin">Voir mes résultats tout de suite</button></p>`);
    $("btnVoirFin").onclick = () => { P.voirFin = true; afficherFinal(); };
    return;
  }
  $("aideTouches").textContent = "Le soleil s'est levé : le voyage est terminé.";
  zone.innerHTML = fr(`<div class="fin-titre">Bravo${qui} !</div><p>Tu as traversé l'Égypte des pharaons, petit crapaud d'or ! Anubis et Sobek sont fiers de leur pilote.</p>
    <p>Réponses justes : <b>${parcours.bonnes}</b> sur ${parcours.reponses}${taux !== null ? ` (${taux} %)` : ""} · Points : <b>${parcours.points}</b></p>
    ${enTest() || eleve.test ? "" : `<p>Mention : <b>${mention(NIVEAUX.length, taux ?? 0, nbAide)}</b></p>`}
    ${nbAide ? `<p>✋ Plateau${nbAide > 1 ? "x" : ""} passé${nbAide > 1 ? "s" : ""} avec l'aide du professeur : <b>${nbAide}</b>.</p>` : ""}
    <p>★ Plateaux réussis sans aucune erreur : <b>${nbEt}</b> sur ${NIVEAUX.length}.${nbEt < NIVEAUX.length ? " Rejoue pour décrocher toutes les étoiles d'or !" : " Toutes les étoiles d'or : voyage parfait !"}</p>
    <p class="prog-actions"><button type="button" class="suite" id="btnSuite">↺ Rejouer</button> <button type="button" class="suite" id="btnFinDiplome">🎓 Diplôme</button></p>`);
  $("btnSuite").onclick = () => chargerNiveau(0);
  $("btnFinDiplome").onclick = ouvrirDiplome;
}
function fermerEcran() { $("ecranJeu").classList.remove("visible"); $("carteJeu").classList.remove("regle"); }

// ---------- Dessin d'une image ----------
function dessiner() {
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  const t = partie.image;
  niv.dessiner(P, t);
  if (!niv.fixe && !(niv.cacher && niv.cacher(P))) {
    dessinerSortie(t);
    if (heros.etat === "entre") ctx.globalAlpha = Math.max(0, 1 - heros.entre / 36);
    if (heros.etat === "plouf") { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, niv.eau.y + 1); ctx.clip(); }
    dessinerCrapaud(heros, t);
    if (heros.etat === "plouf") { ctx.restore(); if (heros.plouf < 20) { ctx.fillStyle = "rgba(240,248,255,.8)"; for (let k = 0; k < 6; k++) rond(heros.x + HW / 2 + Math.cos(k) * heros.plouf * .5, niv.eau.y - Math.sin(k * 1.3) * (6 - heros.plouf * .25), .8); } }
    ctx.globalAlpha = 1;
  }
  if (niv.dessinerDevant) niv.dessinerDevant(P, t);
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
    if (partie.chouette) bougerChouette();
    const enPause = guideOuvert() || !!partie.chouette;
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

// ============================================================
//  SONS : des bips composés par le navigateur (gamme grecque : mode dorien)
// ============================================================
let sonActif = true, audio = null;
function contexteAudio() {
  if (audio) return audio;
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  return audio;
}
function bip(freq, duree, type = "square", fin = freq, volume = .06, retard = 0) {
  if (!sonActif || !contexteAudio()) return;
  try {
    const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + retard;
    o.type = type; o.frequency.setValueAtTime(freq, t0); o.frequency.exponentialRampToValueAtTime(fin, t0 + duree);
    g.gain.setValueAtTime(volume, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + duree);
    o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + duree);
  } catch (e) {}
}
// une lyre : une corde pincée (triangle + harmoniques qui s'éteignent vite)
function lyre(f, retard = 0, v = .07, d = .9) { bip(f, d, "triangle", f * .998, v, retard); bip(f * 2, d * .5, "sine", f * 2, v * .3, retard); }
const DORIEN = [293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33];
// ------------------------------------------------------------
//  LA MUSIQUE DU LEVER DE SOLEIL (plateau 11), composée et jouée par le navigateur, calée sur la scène :
//  la nuit (un bourdon grave) → les compagnons arrivent (la harpe et le tambour sur cadre, en mode hijaz, la couleur
//  « orientale » avec sa seconde augmentée) → l'ibis paraît (la flûte de roseau, le ney, chante) → « Crapaud d'or »
//  (un gong, le sistre, et tout bascule en ré majeur, lumineux) → un dernier accord qui s'éteint sur l'écran de fin.
// ------------------------------------------------------------
let musiqueFinale = null;
function arreterMusique() {
  if (!musiqueFinale) return;
  const m = musiqueFinale; musiqueFinale = null;
  try { const t = audio.currentTime; m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.linearRampToValueAtTime(0, t + .6); setTimeout(() => m.disconnect(), 800); } catch (e) {}
}
function lancerMusiqueFinale() {
  if (!sonActif || !contexteAudio()) return;
  arreterMusique();
  const A = audio, t0 = A.currentTime + .08, ré = 293.66, hz = n => ré * Math.pow(2, n / 12);
  // le bus : un compresseur doux, et une salle (réverbération faite de bruit qui s'éteint)
  const maitre = A.createGain(); maitre.gain.value = .9;
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  maitre.connect(comp); comp.connect(A.destination);
  const salle = A.createConvolver(), n = Math.floor(A.sampleRate * 3.2), ir = A.createBuffer(2, n, A.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  salle.buffer = ir; const retour = A.createGain(); retour.gain.value = .35; salle.connect(retour); retour.connect(maitre);
  const sortie = (noeud, sec = .4) => { noeud.connect(maitre); const s = A.createGain(); s.gain.value = sec; noeud.connect(s); s.connect(salle); };
  const enveloppe = (t, att, tenue, dec, v) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v, t + att + tenue); g.gain.exponentialRampToValueAtTime(.0001, t + att + tenue + dec); return g; };
  const osc = (type, f, t, fin) => { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(fin); return o; };
  let bruitBuf = null;
  const bruit = (t, d) => { if (!bruitBuf) { bruitBuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const x = bruitBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(); s.buffer = bruitBuf; s.start(t); s.stop(t + d); return s; };
  // les instruments
  const bourdon = (f, t, d, v) => {                       // deux cordes frottées, légèrement désaccordées, qui respirent
    const filtre = A.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 520;
    const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 3); g.gain.setValueAtTime(v, t + d - 4); g.gain.linearRampToValueAtTime(0, t + d);
    for (const det of [-4, 5]) { const o = osc("sawtooth", f, t, t + d); o.detune.value = det; o.connect(filtre); }
    filtre.connect(g); sortie(g, .5);
  };
  const harpe = (f, t, v = .07, d = 1.6) => {             // une corde pincée : le son clair, puis le grave qui reste
    const g = enveloppe(t, .004, 0, d, v), o = osc("triangle", f, t, t + d + .1), h = osc("sine", f * 2, t, t + d * .5);
    const gh = enveloppe(t, .003, 0, d * .4, v * .35); o.connect(g); h.connect(gh); sortie(g, .45); sortie(gh, .45);
  };
  const ney = (f, t, d, v = .05) => {                      // la flûte de roseau : un souffle chaud, un vibrato qui s'installe
    const o = osc("sawtooth", f, t, t + d + .4), s = osc("sine", f, t, t + d + .4), filtre = A.createBiquadFilter();
    filtre.type = "lowpass"; filtre.frequency.value = 1500; filtre.Q.value = 1.5;
    const lfo = osc("sine", 5.2, t, t + d + .4), prof = A.createGain(); prof.gain.setValueAtTime(0, t); prof.gain.linearRampToValueAtTime(f * .012, t + Math.min(.5, d));
    lfo.connect(prof); prof.connect(o.frequency); prof.connect(s.frequency);
    const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .09); g.gain.setValueAtTime(v, t + d - .05); g.gain.linearRampToValueAtTime(0, t + d + .3);
    const gs = A.createGain(); gs.gain.value = .25; o.connect(filtre); filtre.connect(gs); gs.connect(g); s.connect(g); sortie(g, .6);
    const souffle = bruit(t, .25), fb = A.createBiquadFilter(); fb.type = "bandpass"; fb.frequency.value = f * 2; fb.Q.value = 2;
    const gb = enveloppe(t, .02, 0, .2, v * .5); souffle.connect(fb); fb.connect(gb); sortie(gb, .3);
  };
  const tambour = (t, fort, v = .22) => {                 // le tambour sur cadre : « doum » (grave) et « tak » (sec)
    if (fort) { const o = osc("sine", 120, t, t + .5); o.frequency.exponentialRampToValueAtTime(55, t + .25); const g = enveloppe(t, .003, 0, .4, v); o.connect(g); sortie(g, .2); }
    else { const s = bruit(t, .1), f = A.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .8; const g = enveloppe(t, .002, 0, .08, v * .45); s.connect(f); f.connect(g); sortie(g, .25); }
  };
  const sistre = (t, v = .05) => {                         // le sistre d'Hathor : des disques de métal qui tintent
    for (let k = 0; k < 4; k++) { const s = bruit(t + k * .045, .12), f = A.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6500; const g = enveloppe(t + k * .045, .002, 0, .1, v * (1 - k * .18)); s.connect(f); f.connect(g); sortie(g, .5); }
  };
  const gong = (t, v = .16) => {                           // un gong grave, qui roule longtemps
    [[73.4, 1], [146.8 * 1.01, .5], [220 * 1.03, .3], [311 * .99, .2]].forEach(([f, a]) => { const o = osc("sine", f, t, t + 7); const g = enveloppe(t, .01, 0, 6.5, v * a); o.connect(g); sortie(g, .7); });
  };
  // ---- la partition (en secondes depuis le début de l'aube : la scène dure ~21 s, puis l'écran de fin)
  const T = s => t0 + s;
  const HIJAZ = [0, 1, 4, 5, 7, 8, 10, 12];               // ré, mi♭, fa♯, sol, la, si♭, do, ré
  bourdon(hz(-24), T(0), 27, .05); bourdon(hz(-17), T(1.5), 25.5, .03);    // ré et la graves, dans la nuit
  // les compagnons arrivent : la harpe égrène le mode, le tambour bat doucement
  const motif = [0, 2, 4, 2, 1, 2, 5, 2], pas = .3;
  for (let k = 0; k < 40; k++) { const s = 2.7 + k * pas; harpe(hz(HIJAZ[motif[k % 8]] - 12), T(s), .05 + Math.min(.03, k * .001)); }
  for (let b = 0; b < 10; b++) { const s = 2.7 + b * 1.2, v = .1 + b * .012; tambour(T(s), true, v); tambour(T(s + .6), true, v * .7); tambour(T(s + .3), false, v); tambour(T(s + .9), false, v); }
  // l'ibis paraît : le ney chante une phrase en hijaz qui descend se poser sur ré
  [[12, .6], [10, .3], [8, .3], [7, .9], [8, .3], [7, .3], [5, .3], [4, .6], [1, .3], [0, 1.1]].reduce((s, [n, d]) => { ney(hz(n), T(s), d * .95); return s + d; }, 9.6);
  // « Crapaud d'or » : le gong, le sistre, et la lumière du ré majeur
  gong(T(14.6)); sistre(T(14.6), .06);
  [-12, -5, 0, 4, 7, 12, 16].forEach((n, k) => harpe(hz(n), T(14.6 + k * .06), .07, 3));
  [[7, .45], [12, .45], [14, .45], [16, 1.35], [14, .45], [12, .45], [14, .45], [19, 1.8], [16, .45], [14, .45], [12, 2.4]].reduce((s, [n, d]) => { ney(hz(n), T(s), d * .95, .055); return s + d; }, 15.2);
  for (let b = 0; b < 7; b++) { const s = 14.6 + b * 1.2; tambour(T(s), true, .2); tambour(T(s + .3), false, .2); tambour(T(s + .6), true, .14); tambour(T(s + .9), false, .2); if (b % 2) sistre(T(s + .6), .04); }
  const majeur = [0, 4, 7, 12, 7, 4];
  for (let k = 0; k < 28; k++) harpe(hz(majeur[k % 6] + (k % 12 < 6 ? 0 : 5) - 12), T(14.6 + k * .3), .04);
  // sur l'écran de fin, l'hymne : trois tours de ré – sol – la – ré, la flûte chante, monte, puis revient
  const phrase = (notes, s, v = .05) => notes.reduce((x, [n, d]) => { ney(hz(n), T(x), d * .95, v); return x + d; }, s);
  const A1 = [[12, 1.2], [14, .6], [16, .6], [17, 1.2], [16, .6], [14, .6], [16, .6], [14, .6], [12, .6], [11, .6], [12, 2.4]];
  const B1 = [[16, .6], [19, .6], [21, 1.2], [19, .6], [17, .6], [16, .6], [14, .6], [16, 1.2], [19, 1.2], [21, .6], [19, .6], [16, 1.2]];
  [A1, B1, A1].forEach((ph, c) => {
    const s0 = 24.4 + c * 9.6;
    sistre(T(s0), .045); phrase(ph, s0, c === 1 ? .055 : .048);
    [0, 5, 7, 0].forEach((r, a) => {
      const s = s0 + a * 2.4;
      [0, 4, 7, 12, 16, 12, 7, 4].forEach((n, k) => harpe(hz(r + n - 12), T(s + k * .3), .045));
      tambour(T(s), true, .13); tambour(T(s + .6), false, .12); tambour(T(s + 1.2), true, .09); tambour(T(s + 1.8), false, .12);
    });
  });
  // un souvenir de la nuit : la harpe reprend doucement le mode du début, la flûte aussi, plus grave
  for (let k = 0; k < 40; k++) harpe(hz(HIJAZ[motif[k % 8]] - 12), T(53.2 + k * .3), .04);
  phrase([[7, .6], [8, .3], [7, .3], [5, .3], [4, .9], [5, .3], [4, .3], [1, .3], [0, 1.8]], 55.6, .04);
  for (let b = 0; b < 5; b++) tambour(T(53.2 + b * 2.4), true, .07);
  // le dernier accord, en pleine lumière, qui s'éteint lentement
  gong(T(65.2), .13); sistre(T(65.2), .05);
  [-24, -12, -5, 0, 4, 7, 12, 16].forEach((n, k) => harpe(hz(n), T(65.2 + k * .09), .07, 4.5));
  ney(hz(12), T(65.5), 4, .045);
  bourdon(hz(-24), T(26), 46, .05); bourdon(hz(-17), T(26), 46, .03);   // les bourdons tiennent jusqu'au bout
  maitre.gain.setValueAtTime(.9, T(68.5)); maitre.gain.linearRampToValueAtTime(0, T(72.5));
  musiqueFinale = maitre;
  setTimeout(() => { if (musiqueFinale === maitre) musiqueFinale = null; }, 74000);
}
function son(s) {
  if (s === "saut") bip(300, .14, "square", 640, .04);
  if (s === "bon") { lyre(587.33, 0, .08, .4); lyre(783.99, .1, .08, .6); }
  if (s === "faux") bip(200, .25, "sawtooth", 120);
  if (s === "plouf") { bip(420, .18, "sine", 90, .07); bip(250, .25, "triangle", 60, .04, .05); }
  if (s === "bois") { bip(180, .08, "square", 120, .05); bip(140, .1, "triangle", 90, .05, .07); }
  if (s === "rocher") { bip(70, .6, "sawtooth", 40, .05); bip(55, .7, "triangle", 35, .06, .05); }
  if (s === "grogne") { bip(65, .9, "sawtooth", 48, .07); bip(98, .7, "sawtooth", 70, .04, .08); bip(52, 1.1, "square", 40, .03, .15); }
  if (s === "rire") for (let k = 0; k < 6; k++) { bip(128 - k * 7, .16, "sawtooth", 84 - k * 4, .06, k * .21); bip(250 - k * 12, .12, "triangle", 160, .03, k * .21); }
  if (s === "croc") { bip(160, .12, "square", 90, .07); bip(120, .14, "square", 70, .06, .08); }
  if (s === "sable") { for (let k = 0; k < 6; k++) bip(1800 + k * 300, .12, "sawtooth", 900, .008, k * .05); bip(200, .5, "triangle", 120, .02); }
  if (s === "vent") bip(500, .8, "sine", 200, .02);
  if (s === "magie") [0, .08, .16, .24, .32].forEach((r, k) => bip(900 + k * 160, .2, "sine", 1400 + k * 200, .025, r));
  if (s === "chouette") { bip(520, .25, "sine", 470, .06); bip(470, .45, "sine", 400, .06, .35); }
  if (s === "chant") [0, .15, .3].forEach((r, k) => bip(660 + k * 120, .35, "sine", 520 + k * 100, .04, r));
  if (s === "fleche") bip(1400, .25, "sine", 300, .04);
  if (s === "allume") lyre(880, 0, .05, .7);
  if (s === "bravo") [0, 2, 4, 7].forEach((n, k) => lyre(DORIEN[n] * 2, k * .12, .06, .5));
  if (s === "perdu") [7, 4, 2, 0].forEach((n, k) => lyre(DORIEN[n], k * .22, .07, .5));
  if (s === "victoire") [0, 2, 4, 5, 7].forEach((n, k) => lyre(DORIEN[n] * 2, k * .13, .06, .5));
}
// les voix enregistrées : Dory (« Bonjour, moi c'est Dory », « Ahh, quel maître ! », « Toi aussi, on t'appelle Dory ? »)
// et l'ibis (« Séparez-les, ils me font peur ! »)
const VOIX = { dory: new Audio("sons/dory-bonjour.wav?v=2"), waouh: new Audio("sons/dory-waouh.wav?v=2"),
               toiAussi: new Audio("sons/dory-toi-aussi.wav?v=2"), peur: new Audio("sons/ibis-peur.wav?v=2"), qui: new Audio("sons/dory-qui.wav"),
               matin: new Audio("sons/ibis-matin.wav"), boulet: new Audio("sons/ibis-boulet.wav"), lourd: new Audio("sons/ibis-lourd.wav"), leger: new Audio("sons/ibis-leger.wav"),
               salut: new Audio("sons/ibis-salut.wav"), voeux: new Audio("sons/ibis-voeux.wav?v=3") };
Object.values(VOIX).forEach(a => a.preload = "auto");
// Les voix passent par le même moteur que les autres sons : une balise audio lancée hors d'un clic peut être refusée (Safari, iPad).
// Les balises ne servent plus que de secours, quand les fichiers n'ont pas pu être chargés (jeu ouvert sans serveur).
const VOIX_PRETES = {};
let voixEnCours = null, demandeVoix = 0, balisesPretes = false;
for (const [qui, a] of Object.entries(VOIX)) fetch(a.src).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
  .then(d => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000).decodeAudioData(d)).then(t => { VOIX_PRETES[qui] = t; }).catch(() => {});
function arreterVoix() {
  demandeVoix++;
  if (voixEnCours) { try { voixEnCours.stop(); } catch (e) {} voixEnCours = null; }
  Object.values(VOIX).forEach(v => v.pause());
}
function voix(qui) {
  if (!sonActif || !VOIX[qui]) return;
  arreterVoix();
  const n = demandeVoix, t0 = performance.now();
  if (!VOIX_PRETES[qui] || !contexteAudio()) { const a = VOIX[qui]; a.muted = false; a.currentTime = 0; a.play().catch(e => console.warn("Voix non jouée :", qui, e.name)); return; }
  const jouer = () => {
    if (n !== demandeVoix || !sonActif || performance.now() - t0 > 1500) return;      // trop tard : la réplique est passée
    const s = audio.createBufferSource(); s.buffer = VOIX_PRETES[qui]; s.connect(audio.destination); s.start(); voixEnCours = s;
  };
  if (audio.state === "running") jouer(); else audio.resume().then(jouer, () => {});
}
// à chaque geste, on réveille le son : le navigateur peut l'endormir à tout moment (onglet quitté, appel, écran éteint)
function reveillerSon() {
  if (contexteAudio() && audio.state !== "running") audio.resume().catch(() => {});
  if (balisesPretes) return; balisesPretes = true;
  for (const [qui, a] of Object.entries(VOIX)) if (!VOIX_PRETES[qui]) { const n = demandeVoix; a.muted = true; a.play().then(() => { if (n === demandeVoix) a.pause(); a.muted = false; }, () => { a.muted = false; }); }
}
const voixDory = () => voix("dory");
$("btnSon").onclick = () => { sonActif = !sonActif; if (!sonActif) { arreterMusique(); arreterVoix(); } $("btnSon").textContent = sonActif ? "🔊" : "🔇"; };
["pointerdown", "pointerup", "click", "keydown"].forEach(g => addEventListener(g, reveillerSon, true));      // sur tablette, seul le doigt qui se lève compte comme un geste

// ============================================================
//  EN-TÊTE, ACCUEIL, GUIDE, RÉINITIALISATION
// ============================================================
function majEntete() {
  $("eleveInfo").textContent = eleve.nom ? eleve.nom + " · " + eleve.record + " plateau" + (eleve.record > 1 ? "x" : "") + " franchi" + (eleve.record > 1 ? "s" : "") : "";
}
const enTest = () => new URLSearchParams(location.search).has("test");
function choisirEleve(nom) {
  if (nom !== eleve.nom) {
    eleve = enregistre && enregistre.nom === nom ? enregistre : { nom, plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART, etoiles: [], aidees: [] };
    enregistre = eleve; sauverEleve();
  }
  // le mode test laisse une trace durable sur ce parcours : le diplôme le dira, même si l'on revient ensuite sans ?test
  if (enTest() && !eleve.test) { eleve.test = true; sauverEleve(); }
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
  Object.assign(eleve, { plateaux: 0, record: 0, reponses: 0, bonnes: 0, points: POINTS_DEPART, meilleur: null, test: enTest(), etoiles: [], aidees: [] });   // repartir de zéro sans ?test efface la trace du mode test
  sauverEleve(); majEntete(); chargerNiveau(0);
};

// ============================================================
//  LE DIPLÔME (terre cuite et noir, frise de méandres)
// ============================================================
const FICHE_CSS = `#overlayFiche{position:fixed;inset:0;background:rgba(20,14,10,.55);display:none;align-items:flex-start;justify-content:center;overflow:auto;z-index:2000;padding:24px;}
#overlayFiche.ouverte{display:flex;}
#ficheCarte{position:relative;background:#fff;color:#1b130e;width:min(297mm,100%);border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.3);padding:12mm 12mm 14mm;font-size:12pt;}
#btnFermerFiche{position:absolute;top:8px;right:12px;border:none;background:none;font-size:28px;cursor:pointer;color:#6b6158;}
#overlayFiche .fiche-actions{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px;}
#overlayFiche .fiche-actions button{border:1px solid #8f3f17;background:#8f3f17;color:#fff;border-radius:6px;padding:8px 14px;font:inherit;font-size:.95rem;cursor:pointer;}
#overlayFiche .note-impression{font-size:.85rem;color:#6b6158;margin:0 0 10mm;}
#overlayFiche .diplome{width:277mm;height:190mm;flex:none;transform-origin:0 0;background:radial-gradient(ellipse at center,#fff8ea 0%,#f2e1c0 100%);color:#1b130e;padding:4mm;border-radius:2mm;box-shadow:inset 0 0 0 1.5mm #1b130e;font-family:Georgia,"Times New Roman",serif;}
#overlayFiche .d-cadre{position:relative;height:100%;border:.8mm solid #c8642c;padding:10mm 16mm 9mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow:hidden;}
#overlayFiche .d-frise{position:absolute;left:0;right:0;height:7mm;background:var(--meandre-d) repeat-x;background-size:14mm 7mm;}
#overlayFiche .d-frise.haut{top:1.5mm;} #overlayFiche .d-frise.bas{bottom:1.5mm;transform:scaleY(-1);}
#overlayFiche .d-sceau{position:absolute;top:12mm;width:22mm;height:22mm;border-radius:50%;background:#c8642c;color:#1b130e;display:flex;align-items:center;justify-content:center;font-family:"Cinzel",serif;font-weight:800;font-size:14mm;box-shadow:inset 0 0 0 1mm #1b130e;}
#overlayFiche .d-sceau.g{left:14mm;} #overlayFiche .d-sceau.d{right:14mm;font-size:12mm;}
#overlayFiche .d-athena{position:absolute;left:50%;top:34mm;width:100mm;transform:translateX(-50%);opacity:.14;mix-blend-mode:multiply;pointer-events:none;}
#overlayFiche .d-cadre > :not(.d-athena):not(.d-frise):not(.d-sceau):not(.d-test){position:relative;}
#overlayFiche .d-titre{font-family:"Cinzel",Georgia,serif;font-size:40pt;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#8f3f17;line-height:1.05;margin-top:2mm;}
#overlayFiche .d-sous{font-size:14pt;color:#6b4a2e;letter-spacing:.04em;margin-top:1mm;}
#overlayFiche .d-sous b{color:#8f3f17;}
#overlayFiche .d-texte{text-align:center;}
#overlayFiche .d-decerne{font-style:italic;font-size:15pt;color:#6b4a2e;}
#overlayFiche .d-nom{font-family:"Dancing Script","Brush Script MT",cursive;font-size:36pt;font-weight:700;color:#8f3f17;margin:0 auto;padding:0 10mm 1mm;border-bottom:.4mm solid #c8642c;display:inline-block;min-width:120mm;}
#overlayFiche .d-pour{font-size:12.5pt;font-style:italic;color:#4a4a4a;margin-top:1.5mm;}
#overlayFiche .d-points{font-size:14pt;color:#6b4a2e;margin-top:1mm;}
#overlayFiche .d-points b{font-size:20pt;color:#8f3f17;font-family:"Cinzel",Georgia,serif;}
#overlayFiche .d-mention{font-size:18pt;font-weight:700;color:#1d4f7a;margin-top:1.5mm;letter-spacing:.03em;}
#overlayFiche .d-meds{display:flex;gap:2mm;justify-content:center;flex-wrap:wrap;}
#overlayFiche .d-med{border:.4mm solid #d9c08a;border-radius:3mm;padding:1.2mm 2.5mm;min-width:26mm;text-align:center;background:rgba(255,255,255,.6);}
#overlayFiche .d-med.complete{border-color:#1b130e;background:#f4c9a6;}
#overlayFiche .d-med.etoile .d-med-pts{color:#b8860b;text-shadow:0 0 .6mm #fff3c0;}
#overlayFiche .d-med.aidee{border-style:dashed;}
#overlayFiche .d-aide{font-size:12pt;font-weight:700;color:#a8301f;margin-top:1mm;}
#overlayFiche .d-legende{font-size:9.5pt;color:#6b4a2e;text-align:center;line-height:1.35;}
#overlayFiche .d-med-nom{font-size:9pt;color:#6b4a2e;text-transform:uppercase;letter-spacing:.04em;}
#overlayFiche .d-med-pts{font-size:13pt;font-weight:700;color:#8f3f17;}
#overlayFiche .d-bas{display:flex;justify-content:space-between;align-items:flex-end;gap:4mm;width:100%;padding:0 6mm 2mm;font-size:12pt;}
#overlayFiche .d-cadre > .d-test{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:5;}
#overlayFiche .d-test span{transform:rotate(-18deg);font-family:"Cinzel",Georgia,serif;font-weight:800;font-size:64pt;letter-spacing:.12em;color:rgba(200,30,30,.28);border:2mm solid rgba(200,30,30,.28);padding:2mm 10mm;border-radius:4mm;white-space:nowrap;}
#overlayFiche .d-test-note{font-size:14pt;font-weight:700;color:#b81e1e;margin-top:1.5mm;}
#overlayFiche .d-signature{min-width:70mm;border-top:.3mm solid #1b130e;padding-top:1mm;text-align:center;margin-top:8mm;color:#4a4a4a;}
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
  if (n < NIVEAUX.length) return "Voyage en cours : continue ta route !";
  const m = SEUILS_MENTION.find(([s]) => taux >= s);
  if (!m) return "Voyage achevé : rejoue pour décrocher une mention";
  return aide && m[1] === "Félicitations !" ? "Très bien" : m[1];      // un plateau passé avec l'aide du professeur : pas de félicitations
}
function ouvrirDiplome() {
  if (!eleve.nom) { document.body.classList.add("sans-nom"); return; }
  const n = eleve.record, date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const aidees = eleve.aidees || [], nbAide = aidees.filter(k => NIVEAUX[k]).length;
  const etoiles = eleve.etoiles || [], nbEt = etoiles.filter(k => NIVEAUX[k]).length;
  const medailles = NIVEAUX.map((niveau, k) => `<div class="d-med${n > k ? " complete" : ""}${etoiles.includes(k) ? " etoile" : aidees.includes(k) ? " aidee" : ""}"><div class="d-med-nom">${niveau.court || niveau.nom}</div><div class="d-med-pts">${etoiles.includes(k) ? "★" : aidees.includes(k) && n > k ? "✋" : n > k ? "✓" : "—"}</div></div>`).join("");
  const Q = eleve.meilleur || parcours;
  const test = !!eleve.test || enTest();
  const taux = Q.reponses ? Math.round(100 * Q.bonnes / Q.reponses) : 0;
  const ov = ouvrirOverlay(`<div class="diplome"><div class="d-cadre">
    <div class="d-frise haut"></div><div class="d-frise bas"></div>
    <img class="d-athena" src="images/anubis-tete.png" alt="">
    <div class="d-sceau g">☥</div><div class="d-sceau d" style="background:#1b130e var(--sceau-anubis) center/cover"></div>
    <div class="d-titre">Diplôme</div>
    <div class="d-sous">du voyage en Égypte · <b>Le crapaud et l'ibis</b></div>
    <div class="d-texte">
      <div class="d-decerne">Ce diplôme est décerné à</div>
      <div class="d-nom">${esc(eleve.nom)}</div>
      <div class="d-pour">pour avoir guidé le crapaud d'or le long du Nil, au pays des pharaons.</div>
      <div class="d-pour"><b>${Q.reponses}</b> réponse${Q.reponses > 1 ? "s" : ""}, dont <b>${Q.bonnes}</b> juste${Q.bonnes > 1 ? "s" : ""}${Q.reponses ? ` (${taux} %)` : ""} · <b>${n}</b> plateau${n > 1 ? "x" : ""} franchi${n > 1 ? "s" : ""} sur ${NIVEAUX.length}.</div>
      <div class="d-points">Points : <b>${Q.points}</b></div>
      ${nbAide ? `<div class="d-aide">✋ ${nbAide} plateau${nbAide > 1 ? "x" : ""} passé${nbAide > 1 ? "s" : ""} avec l'aide du professeur</div>` : ""}
      ${test ? `<div class="d-test-note">⚠ Parcours fait en mode test : des plateaux ont pu être ouverts sans répondre.</div>`   // en test, pas de mention
        : `<div class="d-mention">${mention(n, taux, nbAide)}</div>`}
    </div>
    <div class="d-meds">${medailles}</div>
    ${test ? `<div class="d-test"><span>Mode test</span></div>` : ""}
    <div class="d-bas"><div>Fait le ${date}</div><div class="d-legende">★ plateau réussi sans aucune erreur (${nbEt} sur ${NIVEAUX.length})<br>✓ plateau franchi${aidees.length ? " · ✋ passé avec l'aide du professeur" : ""}</div><div class="d-signature">Signature du professeur</div></div>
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
//  L'AIDE DU PROFESSEUR : Ctrl+Maj+P, puis le code : on choisit le plateau où envoyer l'élève (les plateaux sautés sont marqués ✋ sur le diplôme)
//  Le code est un défi qui change à chaque fois : deux petits nombres a et b sont affichés, il faut taper a² + b².
// ============================================================
let defiProf = null;
const voileProfOuvert = () => !$("voileProf").hidden;
function ouvrirProf() {
  if (document.body.classList.contains("sans-nom") || !niv) return;
  const possible = !!gardien;
  $("texteProf").textContent = possible ? "Tape le code pour choisir le plateau où envoyer l'élève." : "Rien à faire ici pour l'instant.";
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
  // le bon code : on choisit le plateau où envoyer l'élève
  const ici = partie.niveau;
  $("titreProf").textContent = "Aller au plateau…";
  $("texteProf").textContent = "Les plateaux sautés (avant celui choisi) compteront comme franchis, marqués ✋ sur le diplôme.";
  $("defiProf").textContent = ""; $("codeProf").hidden = true; $("erreurProf").textContent = ""; $("btnOuiProf").hidden = true;
  const z = $("choixProf"); z.hidden = false;
  z.innerHTML = NIVEAUX.map((v, k) => `<button type="button" data-k="${k}" class="${k === ici ? "ici" : k < ici ? "avant" : ""}"><b>${k + 1}</b><span>${esc(v.court || v.nom)}</span></button>`).join("");
  z.querySelectorAll("button").forEach(b => b.onclick = () => allerPlateauProf(+b.dataset.k));
  (z.querySelector(".ici") || z.querySelector("button")).focus();
}
// envoyer l'élève au plateau k ; en avançant, les plateaux sautés sont marqués ✋ (aidés) et comptent comme franchis
function allerPlateauProf(k) {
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
