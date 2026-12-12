// ============================================================
//  Téléportation — LE MONDE SOUTERRAIN (au clavier)
//  Le crapaud tombe sous l'endroit où il a mal visé. Vue de côté : ← → pour marcher, espace ou ↑ pour sauter.
//  Des gouffres (on y tombe : on recommence le parcours), des gouttes qui tombent des stalactites
//  (on les compte : à la 2e, −1 point). Au bout : le gardien des profondeurs et son énigme.
// ============================================================
const SOUT = { long: 900, sol: 100, zoom: 1.5 };          // vu de plus près : on voit L / zoom de large
let sout = null;                     // l'état du souterrain en cours

function creerSouterrain(ocean) {
  // le sol : des morceaux séparés par des gouffres ; des corniches flottantes pour aider
  const sols = [], corniches = [];
  let x = 0;
  while (x < SOUT.long - 140) {
    const w = 70 + hasard(60); sols.push([x, x + w]); x += w + 22 + hasard(14);
    if (bruit(x) < .5) corniches.push([x - 30, SOUT.sol - 26 - hasard(10), 26]);
  }
  sols.push([Math.min(x, SOUT.long - 150), SOUT.long + 40]);      // le dernier morceau : du sol ferme jusqu'au gardien
  const stalactites = [];
  // RÈGLE : aucune stalactite près du gardien : devant le masque, le crapaud est à l'abri
  for (let k = 0; k < 9; k++) { const x = 120 + k * 85 + hasard(30); if (x < SOUT.long - 150) stalactites.push({ x, goutte: null, attente: hasard(60) }); }
  sout = { sols, corniches, stalactites, ocean, cam: 0, reprise: 20, enigme: false, choc: 0, gouttes: 0, eclatDepart: 40,
    c: { x: 20, y: -20, vx: 0, vy: 0, auSol: false, dir: 1 } };
}

const touches = { gauche: false, droite: false, saut: false };
const CLAVIER = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "saut", " ": "saut", Spacebar: "saut" };
addEventListener("keydown", e => { if (e.target.tagName === "INPUT") return; const k = CLAVIER[e.key]; if (k && partie.phase === "souterrain") { touches[k] = true; e.preventDefault(); } });
addEventListener("keyup", e => { const k = CLAVIER[e.key]; if (k) touches[k] = false; });

// surface sous le crapaud (sol ou corniche), en tombant
function surfaceSous(x0, x1, yAvant, yApres) {
  let meilleure = null;
  for (const [a, b] of sout.sols) if (x1 > a + 2 && x0 < b - 2 && yAvant <= SOUT.sol + .01 && yApres >= SOUT.sol) meilleure = SOUT.sol;
  for (const [cx, cy, w] of sout.corniches) if (x1 > cx && x0 < cx + w && yAvant <= cy + .01 && yApres >= cy && (meilleure === null || cy < meilleure)) meilleure = cy;
  return meilleure;
}

// un point de reprise SÛR : sur le morceau de sol où est le crapaud, un peu en retrait du bord
function pointSur(x) {
  const m = sout.sols.find(([a, b]) => x + HW > a + 2 && x < b - 2) || sout.sols[0];
  return Math.max(m[0] + 4, Math.min(x, m[1] - HW - 10));
}
// RÈGLE des gouttes : la 1re est un avertissement ; à la 2e, le crapaud perd 1 point, SANS recommencer le parcours
// (la jauge des gouttes repart à zéro). À 0 point : GAME OVER. (Seule une chute dans un gouffre fait recommencer.)
function recevoirGoutte() {
  sout.gouttes++;
  if (sout.gouttes < 2) { message("Plic ! Une goutte glacée… À la prochaine, tu perds 1 point."); majPanneauSouterrain(); return; }
  sout.gouttes = 0;
  // le « −1 » part du crapaud
  const r = cv.getBoundingClientRect(), k = r.width / L;
  ajouterPoints(-1, "Plic ! Deuxième goutte : −1 point.",
    [r.left + (sout.c.x + HW / 2 - sout.cam) * SOUT.zoom * k, r.top + sout.c.y * SOUT.zoom * k]);
  majPanneauSouterrain();
  if (partie.points <= 0) return gameOver();
}
function recommencerParcours() {
  Object.assign(sout.c, { x: 20, y: -20, vx: 0, vy: 0, auSol: false, dir: 1 });
  sout.reprise = 20; sout.cam = 0; sout.choc = 0; sout.eclatDepart = 40;
}
// ---------- LE DÉBUT DU PARCOURS, bien visible : le trou d'où le crapaud est tombé, un rai de lumière,
// un cercle lumineux au sol et une borne de pierre gravée « DÉPART » ----------
function dessinerDepart(t, P, ocean) {
  const x = 20 + HW / 2, sol = SOUT.sol, e = sout.eclatDepart > 0 ? sout.eclatDepart-- / 40 : 0;
  const coul = ocean ? "150,235,255" : "255,225,150";
  // le trou dans la voûte
  ctx.fillStyle = ocean ? "#5fb8d0" : "#f0d8a0"; ovale(x, 6, 9, 2.6);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(x, 5.2, 9, 1.4);
  // le rai de lumière, qui tombe jusqu'au sol
  const a = .22 + .06 * Math.sin(t / 14) + .4 * e;
  const g = ctx.createLinearGradient(0, 6, 0, sol);
  g.addColorStop(0, `rgba(${coul},${a})`); g.addColorStop(1, `rgba(${coul},${a * .35})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 8, 6); ctx.lineTo(x + 8, 6); ctx.lineTo(x + 15, sol); ctx.lineTo(x - 15, sol); ctx.fill();
  // des poussières qui flottent dans le rai
  for (let k = 0; k < 6; k++) { const u = (t / 90 + k / 6) % 1; ctx.fillStyle = `rgba(${coul},${.6 * Math.sin(u * Math.PI)})`; rond(x - 8 + bruit(k + 900) * 16, sol - u * (sol - 10), .35); }
  // le cercle lumineux au sol
  lueurAdd(x, sol - 1, 16 + 10 * e, coul, .35 + .4 * e);
  ctx.strokeStyle = `rgba(${coul},${.7 + .3 * e})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, sol + .4, 12 + 3 * Math.sin(t / 10), 2, 0, 0, Math.PI * 2); ctx.stroke();
  // la borne de pierre « DÉPART », juste avant le premier gouffre
  const bx = x + 26;
  poly([[bx - 6, sol], [bx - 5.5, sol - 13], [bx - 3, sol - 16], [bx + 3, sol - 16], [bx + 5.5, sol - 13], [bx + 6, sol]], P.roche[2]);
  poly([[bx + 1, sol], [bx + 1, sol - 16], [bx + 3, sol - 16], [bx + 5.5, sol - 13], [bx + 6, sol]], "rgba(0,0,0,.25)");
  trait([[bx - 6, sol], [bx - 5.5, sol - 13], [bx - 3, sol - 16], [bx + 3, sol - 16], [bx + 5.5, sol - 13], [bx + 6, sol]], "rgba(0,0,0,.5)", .4);
  texte("DÉPART", bx, sol - 9.5, { taille: 2.6, couleur: `rgba(${coul},1)`, contour: "rgba(0,0,0,.7)", police: "Georgia, serif" });
  trait([[bx - 2.5, sol - 5.5], [bx + 2, sol - 5.5]], `rgba(${coul},.9)`, .5);
  poly([[bx + 1.4, sol - 7], [bx + 3.2, sol - 5.5], [bx + 1.4, sol - 4]], `rgba(${coul},.9)`);
  ctx.fillStyle = P.mousse; for (let i = 0; i < 5; i++) ovale(bx - 5 + i * 2.4, sol - .3, 1.2, .6);
}
function majPanneauSouterrain() {
  if (!sout) return;
  const n = sout.gouttes;
  panneau(sout.ocean ? "Sous l'océan" : "Sous la terre",
    `${sout.ocean ? "Le crapaud a traversé l'océan et s'enfonce dans une grotte sous-marine." : "Le crapaud s'enfonce dans une galerie sous la terre."} Trouve le gardien, tout au bout.<br><br>` +
    `Attention aux gouttes des stalactites : à la <b>2e goutte</b>, tu perds <b>1 point</b>. Et si tu tombes dans un gouffre, tu recommences le parcours.<br>` +
    `<span class="gouttes">${n ? "💧" : "○"} ○</span> Gouttes reçues : <b>${n} sur 2</b>`);
}
function pasSouterrain() {
  const c = sout.c;
  if (sout.enigme) { c.vx *= .7; }
  else {
    if (sout.choc > 0) sout.choc--;
    else {
      if (touches.gauche) { c.vx = Math.max(-1.7, c.vx - .35); c.dir = -1; }
      else if (touches.droite) { c.vx = Math.min(1.7, c.vx + .35); c.dir = 1; }
      else c.vx *= .7;
      if (touches.saut && c.auSol) { c.vy = -5.4; c.auSol = false; touches.saut = false; }
    }
  }
  c.vy = Math.min(6, c.vy + .32);
  const basAvant = c.y + HH;
  c.x = Math.max(0, Math.min(SOUT.long - HW, c.x + c.vx));
  c.y += c.vy;
  const s = c.vy >= 0 ? surfaceSous(c.x, c.x + HW, basAvant, c.y + HH) : null;
  if (s !== null) { c.y = s - HH; c.vy = 0; c.auSol = true; if (s === SOUT.sol) sout.reprise = pointSur(c.x); }
  else if (c.auSol && !surfaceSous(c.x, c.x + HW, c.y + HH, c.y + HH + 1)) c.auSol = false;
  // tombé dans un gouffre : on reprend au bord
  // RÈGLE : tombé dans un gouffre, le crapaud recommence le parcours depuis le début (sans perdre de point)
  if (c.y > SOUT.sol + 45) { recommencerParcours(); message("Plouf ! Le crapaud est tombé dans le gouffre : il recommence le parcours depuis le début."); }
  // les gouttes des stalactites
  for (const s2 of sout.stalactites) {
    if (!s2.goutte) { if (--s2.attente <= 0) s2.goutte = { y: 22, vy: 0 }; continue; }
    const g = s2.goutte; g.vy += .25; g.y += g.vy;
    if (!sout.enigme && Math.abs(s2.x - (c.x + HW / 2)) < 6 && g.y > c.y && g.y < c.y + HH) { s2.goutte = null; sout.tremble = 16; s2.attente = 50 + hasard(50); recevoirGoutte(); if (partie.phase !== "souterrain") return; }
    else if (g.y > SOUT.sol) { s2.goutte = null; s2.attente = 40 + hasard(60); }
  }
  // la caméra
  const LV = L / SOUT.zoom; sout.cam += (Math.max(0, Math.min(SOUT.long - LV, c.x - LV * .4)) - sout.cam) * .15;
  // le gardien, au bout : le crapaud va se mettre à l'abri devant le masque, puis l'énigme s'ouvre
  if (!sout.enigme && c.x > SOUT.long - 110 && c.auSol) { sout.enigme = true; sout.abri = SOUT.long - 40 - 22 - HW; }
  if (sout.abri !== undefined && !sout.ouverte) {
    const d = sout.abri - c.x;
    if (Math.abs(d) > 1) { c.x += Math.sign(d) * Math.min(1.2, Math.abs(d)); c.dir = Math.sign(d) || 1; c.vx = 0; }
    else { c.x = sout.abri; c.dir = 1; sout.ouverte = true; ouvrirEnigme(); }
  }
}

// ============================================================
//  LE DÉCOR DU SOUTERRAIN (au niveau des décors de surface)
//  Deux ambiances selon l'endroit où le crapaud est tombé :
//   - sous l'OCÉAN : une grotte marine bleu-vert, des rais de lumière qui filtrent, des algues, des anémones
//     qui luisent, des bulles, de l'eau noire au fond des gouffres ;
//   - sous la TERRE : une galerie aux strates brunes, des racines qui pendent, des fossiles, des cristaux
//     d'améthyste, des champignons phosphorescents, une lueur de braise au fond des gouffres.
//  Profondeur : un fond lointain et un plan moyen qui défilent moins vite (parallaxe), le niveau du jeu,
//  et des rochers de premier plan, très sombres, qui défilent plus vite et encadrent l'image.
//  Les couches fixes sont peintes UNE fois par souterrain, en longues bandes (bandeSout), puis on les fait glisser.
// ============================================================
const VUE_H = H / SOUT.zoom, VUE_L = L / SOUT.zoom;      // ce qu'on voit, en unités du monde (≈ 213 × 120)
const PAL_SOUT = {
  ocean: { haut: "#03101a", bas: "#0b3044", loin: "#0f3447", moyen: "#123e52", roche: ["#24566a", "#1d4a5d", "#2c6275", "#173f50"],
    lisere: "#7fd3e2", lueur: "120,220,255", abime: "#02121c", plafond: "#081d29", avant: "#020b11", mousse: "#3f9c8a" },
  terre: { haut: "#0a0604", bas: "#241509", loin: "#25170f", moyen: "#2f1e13", roche: ["#5b3f2a", "#4a3221", "#6b4b33", "#3e2a1c"],
    lisere: "#b98c5c", lueur: "180,255,140", abime: "#0b0503", plafond: "#160d08", avant: "#070403", mousse: "#4e6b2c" }
};
const palSout = () => PAL_SOUT[sout.ocean ? "ocean" : "terre"];

// une longue bande peinte une fois : largeur en unités du monde, peinte avec ctx = la bande
function bandeSout(nom, largeur, peindre) {
  const k = echelle * SOUT.zoom, cle = `${nom}@${k.toFixed(3)}`;
  sout.bandes = sout.bandes || {};
  let c = sout.bandes[cle];
  if (!c) {
    c = document.createElement("canvas"); c.width = Math.ceil(largeur * k); c.height = Math.ceil(VUE_H * k);
    const ecran = ctx; ctx = c.getContext("2d"); ctx.setTransform(k, 0, 0, k, 0, 0);
    try { peindre(); } finally { ctx = ecran; }
    sout.bandes[cle] = c;
  }
  return c;
}
const MARGE = 30;                              // les bandes commencent à x = −MARGE

// ---------- le fond lointain (parallaxe .3) : des colonnes, des arches, des lueurs ----------
function peindreLoin(P, ocean) {
  const W = (SOUT.long - VUE_L) * .3 + VUE_L + 2 * MARGE;
  for (let k = 0; k < W / 34; k++) {
    const x = k * 34 + bruit(k + 3) * 14, w = 10 + bruit(k + 5) * 16;
    // une colonne (stalactite et stalagmite soudées), ou une arche
    ctx.fillStyle = P.loin;
    ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.quadraticCurveTo(x - w * .25, VUE_H * .5, x - w, VUE_H); ctx.lineTo(x + w, VUE_H); ctx.quadraticCurveTo(x + w * .25, VUE_H * .5, x + w, 0); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.025)"; ctx.fillRect(x - w * .3, 0, w * .25, VUE_H);
    if (bruit(k + 9) < .4) { ctx.fillStyle = P.loin; ctx.beginPath(); ctx.ellipse(x + 17, 18, 22, 14, 0, 0, Math.PI); ctx.fill(); }
  }
  // des lueurs lointaines : un bassin éclairé (océan) ou des grappes de cristaux (terre)
  for (let k = 0; k < W / 120; k++) {
    const x = 60 + k * 120 + bruit(k + 40) * 50, y = 70 + bruit(k + 41) * 20;
    if (ocean) { lueurAdd(x, y, 26, "90,200,255", .22); ctx.fillStyle = "rgba(120,220,255,.18)"; ovale(x, y + 8, 18, 2); }
    else { lueurAdd(x, y, 18, "190,140,255", .2); for (let i = 0; i < 4; i++) poly([[x - 4 + i * 2.6, y + 6], [x - 2.6 + i * 2.6, y + 6], [x - 3.2 + i * 2.6 + (i - 1.5), y - 2 - bruit(i + k) * 6]], "rgba(170,120,230,.45)"); }
  }
  // un voile de brume pour pousser ce plan au loin
  ctx.fillStyle = ocean ? "rgba(10,48,66,.45)" : "rgba(40,24,14,.45)"; ctx.fillRect(0, 0, W, VUE_H);
}

// ---------- le plan moyen (parallaxe .6) : des stalactites et des stalagmites en silhouette ----------
function peindreMoyen(P, ocean) {
  const W = (SOUT.long - VUE_L) * .6 + VUE_L + 2 * MARGE;
  ctx.fillStyle = P.moyen;
  // une voûte irrégulière
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let x = 0; x <= W; x += 6) ctx.lineTo(x, 16 + Math.sin(x * .05) * 5 + bruit(x) * 6);
  ctx.lineTo(W, 0); ctx.fill();
  for (let k = 0; k < W / 22; k++) {
    const x = k * 22 + bruit(k + 70) * 10, l = 14 + bruit(k + 71) * 26, w = 3 + bruit(k + 72) * 5;
    poly([[x - w, 14], [x + w, 14], [x + w * .2, 14 + l], [x, 16 + l], [x - w * .3, 13 + l]], P.moyen);
    const h = 10 + bruit(k + 73) * 22, x2 = x + 11;
    poly([[x2 - w * 1.2, VUE_H], [x2 - w * .3, VUE_H - h], [x2 + w * .2, VUE_H - h - 1], [x2 + w * 1.2, VUE_H]], P.moyen);
  }
  // les reflets d'eau qui dansent (océan) ou les veines de minerai (terre)
  for (let k = 0; k < W / 16; k++) {
    const x = k * 16 + bruit(k + 90) * 12, y = 24 + bruit(k + 91) * 60;
    ctx.fillStyle = ocean ? "rgba(140,230,255,.06)" : "rgba(220,170,90,.06)"; ovale(x, y, 6 + bruit(k) * 6, .8, .2);
  }
  ctx.fillStyle = ocean ? "rgba(6,30,44,.35)" : "rgba(24,14,8,.35)"; ctx.fillRect(0, 0, W, VUE_H);
}

// ---------- le niveau du jeu : le plafond, le sol (avec ses strates), les corniches, le gardien ----------
function peindreNiveau(P, ocean) {
  const W = SOUT.long + 2 * MARGE, sol = SOUT.sol;
  ctx.translate(MARGE, 0);
  // l'abîme, sous le sol : de l'eau noire, ou une lueur de braise tout au fond
  const g = ctx.createLinearGradient(0, sol, 0, VUE_H);
  g.addColorStop(0, P.abime); g.addColorStop(1, ocean ? "#06283a" : "#3a0f06");
  ctx.fillStyle = g; ctx.fillRect(-MARGE, sol + 4, W, VUE_H);
  // le plafond : une bande de roche découpée, des petites stalactites
  ctx.fillStyle = P.plafond; ctx.beginPath(); ctx.moveTo(-MARGE, 0);
  for (let x = -MARGE; x <= SOUT.long + MARGE; x += 3) ctx.lineTo(x, 6 + Math.sin(x * .09) * 2 + bruit(x * .7) * 4);
  ctx.lineTo(SOUT.long + MARGE, 0); ctx.fill();
  for (let x = -MARGE; x < SOUT.long + MARGE; x += 7 + bruit(x) * 6) { const l = 3 + bruit(x + 1) * 7; poly([[x - 1.6, 8], [x + 1.6, 8], [x, 8 + l]], P.plafond); }
  // ce qui pend du plafond : des racines (terre) ou des algues (océan)
  for (let k = 0; k < SOUT.long / 26; k++) {
    const x = k * 26 + bruit(k + 120) * 18, l = 10 + bruit(k + 121) * 22;
    if (ocean) {
      ctx.strokeStyle = "rgba(60,150,130,.75)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x, 8);
      for (let y = 8; y < 8 + l; y += 2) ctx.lineTo(x + Math.sin(y * .5 + k) * 1.4, y); ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(92,64,40,.9)"; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x, 6); ctx.bezierCurveTo(x + 3, 6 + l * .3, x - 4, 6 + l * .7, x + 1, 6 + l); ctx.stroke();
      ctx.lineWidth = .35; ctx.beginPath(); ctx.moveTo(x + .6, 6 + l * .4); ctx.lineTo(x + 4, 8 + l * .55); ctx.moveTo(x - .8, 6 + l * .65); ctx.lineTo(x - 4, 8 + l * .8); ctx.stroke();
    }
  }
  // le sol : chaque morceau, avec son bord émietté, ses strates, ses cailloux
  sout.sols.forEach(([a, b], i) => {
    b = Math.min(b, SOUT.long + MARGE);
    const forme = new Path2D();
    forme.moveTo(a + 1, sol + 1);
    for (let x = a + 1; x <= b - 1; x += 3) forme.lineTo(x, sol - bruit(x * 1.3) * .9);
    forme.lineTo(b - 1, sol + 1);
    for (let y = sol + 2; y <= VUE_H + 2; y += 4) forme.lineTo(b - 1.5 - bruit(y + b) * 3 - (y - sol) * .06, y);
    for (let y = VUE_H + 2; y >= sol + 2; y -= 4) forme.lineTo(a + 1.5 + bruit(y + a) * 3 + (y - sol) * .06, y);
    forme.closePath();
    ctx.fillStyle = degrade(sol, VUE_H, P.roche[0], P.roche[1]); ctx.fill(forme);
    ctx.save(); ctx.clip(forme);
    // les strates, en bandes ondulées
    for (let s = 0; s < 6; s++) {
      const y0 = sol + 3 + s * 3.6 + bruit(s + i) * 1.5;
      ctx.fillStyle = P.roche[2 + (s % 2)]; ctx.beginPath(); ctx.moveTo(a, y0);
      for (let x = a; x <= b; x += 4) ctx.lineTo(x, y0 + Math.sin(x * .06 + s) * .8);
      for (let x = b; x >= a; x -= 4) ctx.lineTo(x, y0 + 1.2 + Math.sin(x * .05 + s * 2) * .7);
      ctx.fill();
    }
    // des cailloux, des coquillages (océan) ou des fossiles (terre)
    for (let x = a + 6; x < b - 4; x += 9 + bruit(x) * 9) {
      const y = sol + 4 + bruit(x + 2) * 14;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ovale(x, y, 1.4 + bruit(x + 3) * 1.4, .9);
      if (bruit(x + 4) < .18) {
        if (ocean) { ctx.fillStyle = "rgba(240,210,190,.55)"; ctx.beginPath(); ctx.arc(x, y, 1.8, Math.PI, 0); ctx.fill(); for (let r = -2; r <= 2; r++) trait([[x, y], [x + r * .8, y - 1.6]], "rgba(150,110,90,.6)", .15); }
        else { ctx.strokeStyle = "rgba(225,200,160,.45)"; ctx.lineWidth = .3; ctx.beginPath(); for (let u = 0; u < 12; u += .3) { const r = .2 + u * .16; ctx.lineTo(x + Math.cos(u) * r, y + Math.sin(u) * r); } ctx.stroke(); }
      }
    }
    ctx.restore();
    // le liseré du dessus, et ce qui pousse au bord : de la mousse (terre) ou des algues rases (océan)
    trait(Array.from({ length: Math.max(2, Math.floor((b - a) / 3)) }, (_, k) => { const x = a + 1 + k * (b - a - 2) / Math.max(1, Math.floor((b - a) / 3) - 1); return [x, sol - bruit(x * 1.3) * .9]; }), P.lisere, .5);
    for (let x = a + 2; x < b - 2; x += 1.6) if (bruit(x * 2.1) < .45) trait([[x, sol], [x + (bruit(x) - .5) * 1.6, sol - .8 - bruit(x + 9) * 1.8]], P.mousse, .35);
  });
  // les corniches : des dalles de roche suspendues, qui gouttent par en dessous
  for (const [x, y, w] of sout.corniches) {
    poly([[x, y], [x + w, y], [x + w - 1, y + 3], [x + w * .7, y + 5.5], [x + w * .45, y + 8], [x + w * .25, y + 5], [x + 1, y + 3]], P.roche[1]);
    ctx.fillStyle = P.roche[2]; ctx.fillRect(x + 1, y + 1, w - 2, 1.4);
    trait([[x, y], [x + w, y]], P.lisere, .5);
    for (const u of [.3, .55, .8]) poly([[x + w * u - .8, y + 4], [x + w * u + .8, y + 4], [x + w * u, y + 7 + bruit(x + u) * 3]], P.roche[3]);
  }
  // la paroi du fond, au bout, et le gardien
  peindreGardien(P, ocean);
}

// ---------- LE GARDIEN DES PROFONDEURS : un grand masque de pierre taillé dans la paroi, devant une porte scellée ----------
// Sur son front, la rose des vents du disque du voyageur (N, E, S, O) : c'est lui qui renvoie au portail.
function peindreGardien(P, ocean) {
  const gx = SOUT.long - 40, sol = SOUT.sol;
  // la paroi qui ferme la galerie
  poly([[gx - 34, 0], [SOUT.long + MARGE, 0], [SOUT.long + MARGE, VUE_H], [gx - 30, VUE_H], [gx - 30, sol], [gx - 36, 50], [gx - 30, 20]], P.roche[3]);
  for (let y = 6; y < sol; y += 5) trait([[gx - 32, y], [SOUT.long + MARGE, y + bruit(y) * 2]], "rgba(0,0,0,.18)", .4);
  // la porte en arc, scellée, derrière le masque
  ctx.fillStyle = "#0a0c10"; ctx.beginPath(); ctx.moveTo(gx - 20, sol); ctx.lineTo(gx - 20, sol - 58); ctx.arc(gx, sol - 58, 20, Math.PI, 0); ctx.lineTo(gx + 20, sol); ctx.fill();
  ctx.strokeStyle = P.lisere; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(gx - 21.5, sol); ctx.lineTo(gx - 21.5, sol - 58); ctx.arc(gx, sol - 58, 21.5, Math.PI, 0); ctx.lineTo(gx + 21.5, sol); ctx.stroke();
  // le masque : un visage ovale, large, aux joues taillées
  const vis = new Path2D();
  vis.moveTo(gx - 15, sol - 4); vis.quadraticCurveTo(gx - 19, sol - 40, gx - 13, sol - 62); vis.quadraticCurveTo(gx, sol - 72, gx + 13, sol - 62);
  vis.quadraticCurveTo(gx + 19, sol - 40, gx + 15, sol - 4); vis.quadraticCurveTo(gx, sol + 2, gx - 15, sol - 4); vis.closePath();
  ctx.fillStyle = degrade(sol - 70, sol, ocean ? "#5a8e98" : "#9b8466", ocean ? "#38656f" : "#6e5a44", ocean ? "#244a54" : "#4a3a2b"); ctx.fill(vis);
  ctx.save(); ctx.clip(vis);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(gx + 5, sol - 75, 20, 80);                 // l'ombre d'un côté
  for (let y = sol - 66; y < sol; y += 6) trait([[gx - 20, y], [gx + 20, y + 1]], "rgba(0,0,0,.12)", .4);   // les assises de pierre
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = .6; ctx.stroke(vis);
  // la rose des vents sur le front
  const fy = sol - 56;
  ctx.strokeStyle = P.lisere; ctx.lineWidth = .4; ctx.beginPath(); ctx.arc(gx, fy, 5, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 - Math.PI / 2; poly([[gx + Math.cos(a) * 7, fy + Math.sin(a) * 7], [gx + Math.cos(a + .5) * 1.6, fy + Math.sin(a + .5) * 1.6], [gx + Math.cos(a - .5) * 1.6, fy + Math.sin(a - .5) * 1.6]], P.lisere); }
  // les arcades sourcilières, les orbites creuses, le nez, la bouche close
  for (const s of [-1, 1]) {
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(gx + s * 7, sol - 42, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    trait([[gx + s * 2, sol - 46.5], [gx + s * 7, sol - 48], [gx + s * 12, sol - 46]], "rgba(0,0,0,.5)", .9);
  }
  poly([[gx - 1.4, sol - 44], [gx + 1.4, sol - 44], [gx + 3.6, sol - 30], [gx - 3.6, sol - 30]], "rgba(0,0,0,.18)");
  trait([[gx - 3.6, sol - 30], [gx + 3.6, sol - 30]], "rgba(0,0,0,.4)", .5);
  trait([[gx - 8, sol - 20], [gx - 3, sol - 19], [gx + 3, sol - 19], [gx + 8, sol - 20]], "rgba(0,0,0,.6)", 1.1);
  // ce qui l'habite : des bernacles et des algues (océan), ou des racines et des cristaux (terre)
  if (ocean) {
    for (let k = 0; k < 18; k++) { const x = gx - 16 + bruit(k + 300) * 32, y = sol - 64 + bruit(k + 301) * 62; ctx.fillStyle = "rgba(220,235,225,.5)"; rond(x, y, .5 + bruit(k + 302) * .7); }
    for (const [x, l] of [[gx - 14, 26], [gx + 12, 34], [gx + 17, 18]]) { ctx.strokeStyle = "rgba(60,150,120,.85)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, sol - 62); for (let y = 0; y < l; y += 2) ctx.lineTo(x + Math.sin(y * .45) * 1.6, sol - 62 + y); ctx.stroke(); }
  } else {
    for (const [x, d] of [[gx - 18, 1], [gx + 16, -1]]) { ctx.strokeStyle = "rgba(92,64,40,.95)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, sol - 70); ctx.bezierCurveTo(x + d * 6, sol - 50, x - d * 2, sol - 30, x + d * 4, sol); ctx.stroke(); }
    for (const [x, y, s] of [[gx - 24, sol, 1], [gx + 22, sol, 1.2], [gx + 27, sol, .8]]) for (let i = 0; i < 4; i++) poly([[x - 3 * s + i * 2 * s, y], [x - 1.4 * s + i * 2 * s, y], [x - 2.2 * s + i * 2 * s + (i - 1.5) * s, y - (4 + bruit(i + x) * 5) * s]], i % 2 ? "#9b6fd8" : "#c3a2ff");
  }
}

// ---------- ce qui bouge ----------
function dessinerSouterrain(t) {
  const P = palSout(), ocean = sout.ocean, cam = sout.cam;
  // le fond de l'écran
  ctx.fillStyle = degrade(0, H, P.haut, P.bas); ctx.fillRect(0, 0, L, H);
  ctx.save(); ctx.scale(SOUT.zoom, SOUT.zoom);
  // les plans lointains, qui défilent moins vite
  const loin = bandeSout("loin", (SOUT.long - VUE_L) * .3 + VUE_L + 2 * MARGE, () => peindreLoin(P, ocean));
  ctx.drawImage(loin, -MARGE - cam * .3, 0, loin.width / (echelle * SOUT.zoom), VUE_H);
  // les rais de lumière qui tombent des fissures (océan) ou la lueur des braises (terre)
  if (ocean) for (let k = 0; k < 5; k++) {
    const x = ((k * 70 + 30 - cam * .6) % 350 + 350) % 350 - 60, a = .07 + .04 * Math.sin(t / 30 + k * 1.7);
    const g = ctx.createLinearGradient(x, 0, x + 30, VUE_H); g.addColorStop(0, `rgba(150,230,255,${a})`); g.addColorStop(1, "rgba(150,230,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, 0); ctx.lineTo(x + 46, VUE_H); ctx.lineTo(x + 22, VUE_H); ctx.fill();
  }
  const moyen = bandeSout("moyen", (SOUT.long - VUE_L) * .6 + VUE_L + 2 * MARGE, () => peindreMoyen(P, ocean));
  ctx.drawImage(moyen, -MARGE - cam * .6, 0, moyen.width / (echelle * SOUT.zoom), VUE_H);
  ctx.save(); ctx.translate(-cam, 0);
  // la vie au fond des gouffres : les rides de l'eau, ou les braises qui montent
  for (let i = 0; i < sout.sols.length - 1; i++) {
    const a = sout.sols[i][1], b = sout.sols[i + 1][0];
    if (b < cam - 20 || a > cam + VUE_L + 20) continue;
    if (ocean) {
      for (let k = 0; k < 4; k++) { const y = SOUT.sol + 12 + k * 3, d = Math.sin(t / 9 + k + a) * 2; ctx.fillStyle = `rgba(140,220,255,${.18 - k * .03})`; ctx.fillRect(a + 2 + d, y, b - a - 4, .5); }
      lueurAdd((a + b) / 2, SOUT.sol + 18, 12, "60,170,230", .25);
    } else {
      lueurAdd((a + b) / 2, VUE_H, 22, "255,90,30", .35 + .08 * Math.sin(t / 7 + a));
      for (let k = 0; k < 3; k++) { const u = ((t / 70 + bruit(k + a)) % 1), x = a + 3 + bruit(k + a + 1) * (b - a - 6) + Math.sin(t / 10 + k) * 1.5; ctx.fillStyle = `rgba(255,160,70,${.8 * (1 - u)})`; rond(x, VUE_H - u * 26, .5); }
    }
  }
  // le niveau : plafond, sol, corniches, gardien (peints une fois)
  const niveau = bandeSout("niveau", SOUT.long + 2 * MARGE, () => peindreNiveau(P, ocean));
  ctx.drawImage(niveau, -MARGE, 0, niveau.width / (echelle * SOUT.zoom), VUE_H);
  dessinerDepart(t, P, ocean);
  // les stalactites qui gouttent : un cône strié, une goutte qui grossit puis tombe
  for (const s of sout.stalactites) {
    if (s.x < cam - 20 || s.x > cam + VUE_L + 20) continue;
    poly([[s.x - 5, 6], [s.x + 5, 6], [s.x + 1.2, 18], [s.x, 22], [s.x - 1.2, 18]], P.roche[3]);
    poly([[s.x - 5, 6], [s.x - 1.5, 6], [s.x - .4, 20], [s.x - 1.2, 18]], "rgba(255,255,255,.08)");
    trait([[s.x - 2, 8], [s.x - .6, 16]], "rgba(0,0,0,.25)", .3);
    const pleine = s.goutte ? 1 : Math.max(0, 1 - s.attente / 30);
    ctx.fillStyle = ocean ? "rgba(168,230,255,.9)" : "rgba(207,232,240,.9)";
    if (!s.goutte && pleine > 0) ovale(s.x, 22 + pleine, .5 + pleine * .5, .6 + pleine);
    if (s.goutte) { ovale(s.x, s.goutte.y, .9, 1.7); ctx.fillStyle = "rgba(255,255,255,.7)"; rond(s.x - .3, s.goutte.y - .5, .3); }
  }
  // les petites lumières vivantes posées sur le sol : des anémones (océan) ou des champignons (terre)
  for (let k = 0; k < 16; k++) {
    const x = 34 + k * 56 + bruit(k) * 20;
    if (x < cam - 20 || x > cam + VUE_L + 20 || !sout.sols.some(([a, b]) => x > a + 3 && x < b - 3)) continue;
    const p = .35 + .12 * Math.sin(t / 10 + k);
    lueurAdd(x, SOUT.sol - 3, 9, P.lueur, p);
    if (ocean) {
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * .32 + Math.sin(t / 12 + i + k) * .12; trait([[x, SOUT.sol], [x + Math.cos(a) * 3.2, SOUT.sol + Math.sin(a) * 3.2]], i % 2 ? "#ff8fbf" : "#ffc4dc", .5); }
      ctx.fillStyle = "#c2537e"; ovale(x, SOUT.sol - .4, 1.4, .8);
    } else {
      for (const [dx, h, r] of [[0, 3.6, 2.2], [2.6, 2.2, 1.4], [-2.2, 1.6, 1.1]]) { ctx.fillStyle = "#e9f7d0"; ctx.fillRect(x + dx - .3, SOUT.sol - h, .6, h); ctx.fillStyle = "#b9f57f"; ctx.beginPath(); ctx.ellipse(x + dx, SOUT.sol - h, r, r * .6, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.5)"; rond(x + dx - r * .3, SOUT.sol - h - r * .3, .25); }
    }
  }
  // le gardien s'éveille : ses yeux luisent, la porte scellée brille de runes turquoise
  const gx = SOUT.long - 40, eveil = Math.max(0, Math.min(1, (sout.c.x - (SOUT.long - 220)) / 120));
  for (const dx of [-7, 7]) { lueurAdd(gx + dx, SOUT.sol - 42, 10, "255,200,90", (.25 + .5 * eveil) * (.85 + .15 * Math.sin(t / 8))); ctx.fillStyle = `rgba(255,227,154,${.35 + .65 * eveil})`; ovale(gx + dx, SOUT.sol - 42, 2.6, 1.3); }
  for (let k = 0; k < 9; k++) {
    const a = Math.PI + k / 8 * Math.PI, x = gx + Math.cos(a) * 24, y = SOUT.sol - 58 + Math.sin(a) * 24;
    const v = .25 + .5 * eveil + .2 * Math.sin(t / 9 + k);
    lueurAdd(x, y, 4, "80,240,220", v * .6); ctx.fillStyle = `rgba(160,255,240,${v})`; ctx.fillRect(x - .7, y - .7, 1.4, 1.4);
  }
  // le crapaud, avec un petit halo pour qu'on le voie dans le noir
  lueurAdd(sout.c.x + HW / 2, sout.c.y + HH / 2, 16, ocean ? "120,220,255" : "255,210,140", .22);
  // touché par une goutte : le crapaud tremble sur place (sans être déporté)
  if (sout.tremble > 0) {
    const k = sout.tremble-- / 16, dx = Math.sin(t * 2.7) * 1.1 * k, dy = Math.cos(t * 3.3) * .5 * k;
    ctx.save(); ctx.translate(dx, dy); dessinerCrapaud(sout.c, t); ctx.restore();
    ctx.fillStyle = `rgba(210,240,255,${.8 * k})`;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .5, r = 4 + (1 - k) * 6; rond(sout.c.x + HW / 2 + Math.cos(a) * r, sout.c.y + 1 + Math.sin(a) * r, .45); }
  } else dessinerCrapaud(sout.c, t);
  // les particules : des bulles qui montent (océan), des spores qui flottent (terre)
  for (let k = 0; k < 22; k++) {
    const x0 = cam + bruit(k + 500) * VUE_L, v = .2 + bruit(k + 501) * .3;
    if (ocean) { const u = ((t * v * .01 + bruit(k + 502)) % 1), y = VUE_H - u * VUE_H, x = x0 + Math.sin(t / 15 + k) * 2; ctx.strokeStyle = `rgba(190,240,255,${.5 * (1 - u * .6)})`; ctx.lineWidth = .25; ctx.beginPath(); ctx.arc(x, y, .5 + bruit(k + 503) * .9, 0, Math.PI * 2); ctx.stroke(); }
    else { const x = x0 + Math.sin(t / 40 + k) * 6, y = 30 + bruit(k + 504) * 60 + Math.sin(t / 25 + k * 2) * 4; ctx.fillStyle = `rgba(210,255,170,${.25 + .25 * Math.sin(t / 12 + k)})`; rond(x, y, .35); }
  }
  ctx.restore();
  // le premier plan : des rochers très sombres qui passent plus vite et encadrent l'image
  ctx.save(); ctx.translate(-cam * 1.35, 0);
  for (let k = 0; k < (SOUT.long * 1.35 + VUE_L) / 150; k++) {
    const x = k * 150 + 60 + bruit(k + 700) * 60;
    if (x < cam * 1.35 - 60 || x > cam * 1.35 + VUE_L + 60) continue;
    // RÈGLE : ils restent bas (sous le niveau du sol) et en haut (au plafond) : ils ne cachent jamais un gouffre ni le crapaud
    const h = 6 + bruit(k + 701) * 6, w = 10 + bruit(k + 702) * 10;
    ctx.fillStyle = P.avant;
    ctx.beginPath(); ctx.moveTo(x - w * 1.6, VUE_H); ctx.quadraticCurveTo(x - w * .6, VUE_H - h * .6, x - w * .2, VUE_H - h); ctx.quadraticCurveTo(x + w * .3, VUE_H - h * .9, x + w * 1.6, VUE_H); ctx.fill();
    if (bruit(k + 703) < .6) { const hp = 10 + bruit(k + 704) * 10; ctx.beginPath(); ctx.moveTo(x + 30 - w, 0); ctx.quadraticCurveTo(x + 30, hp * .9, x + 32, hp); ctx.quadraticCurveTo(x + 33 + w * .4, hp * .4, x + 30 + w, 0); ctx.fill(); }
  }
  ctx.restore();
  // un vignettage : les bords de l'image plongent dans le noir
  const vg = ctx.createRadialGradient(VUE_L / 2, VUE_H / 2, VUE_H * .35, VUE_L / 2, VUE_H / 2, VUE_L * .62);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, VUE_L, VUE_H);
  ctx.restore();
  if (partie.ph < 40) texte("← → pour marcher, espace ou ↑ pour sauter", L / 2, 14, { taille: 6, couleur: "#fff3d0", contour: "rgba(0,0,0,.8)", police: "system-ui, sans-serif" });
}

// ---------- l'écriture des coordonnées ----------
const coord = (lat, lon) => `${Math.abs(Math.round(lat))}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(Math.round(lon))}° ${lon >= 0 ? "E" : "O"}`;
