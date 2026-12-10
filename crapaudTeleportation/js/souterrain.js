// ============================================================
//  Téléportation — LE MONDE SOUTERRAIN (au clavier)
//  Le crapaud tombe sous l'endroit où il a mal visé. Vue de côté : ← → pour marcher, espace ou ↑ pour sauter.
//  Des gouffres (on reprend au bord, sans perdre de points), des gouttes qui tombent des stalactites
//  (elles repoussent le crapaud). Au bout : le gardien des profondeurs et son énigme.
//  DÉCOR PROVISOIRE.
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
  for (let k = 0; k < 9; k++) stalactites.push({ x: 120 + k * 85 + hasard(30), goutte: null, attente: hasard(60) });
  sout = { sols, corniches, stalactites, ocean, cam: 0, reprise: 20, enigme: false, choc: 0,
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
  if (s !== null) { c.y = s - HH; c.vy = 0; c.auSol = true; if (s === SOUT.sol) sout.reprise = c.x; }
  else if (c.auSol && !surfaceSous(c.x, c.x + HW, c.y + HH, c.y + HH + 1)) c.auSol = false;
  // tombé dans un gouffre : on reprend au bord
  if (c.y > SOUT.sol + 45) { Object.assign(c, { x: sout.reprise, y: SOUT.sol - HH - 30, vx: 0, vy: 0, auSol: false }); message("Plouf ! Le crapaud remonte au bord du gouffre."); }
  // les gouttes des stalactites
  for (const s2 of sout.stalactites) {
    if (!s2.goutte) { if (--s2.attente <= 0) s2.goutte = { y: 22, vy: 0 }; continue; }
    const g = s2.goutte; g.vy += .25; g.y += g.vy;
    if (Math.abs(s2.x - (c.x + HW / 2)) < 6 && g.y > c.y && g.y < c.y + HH) { c.vx = -c.dir * 2.6; c.vy = -2; c.auSol = false; sout.choc = 14; s2.goutte = null; s2.attente = 50 + hasard(50); }
    else if (g.y > SOUT.sol) { s2.goutte = null; s2.attente = 40 + hasard(60); }
  }
  // la caméra
  const LV = L / SOUT.zoom; sout.cam += (Math.max(0, Math.min(SOUT.long - LV, c.x - LV * .4)) - sout.cam) * .15;
  // le gardien, au bout
  if (!sout.enigme && c.x > SOUT.long - 90 && c.auSol) { sout.enigme = true; ouvrirEnigme(); }
}

function dessinerSouterrain(t) {
  const ocean = sout.ocean, cam = sout.cam;
  // le fond : une grotte (bleue et humide sous l'océan, brune sous la terre)
  ctx.fillStyle = degrade(0, H, ocean ? "#06141f" : "#140c08", ocean ? "#0d2c3c" : "#2a1a10"); ctx.fillRect(0, 0, L, H);
  ctx.save(); ctx.scale(SOUT.zoom, SOUT.zoom);
  // la paroi du fond, qui défile lentement
  ctx.fillStyle = ocean ? "#0f3346" : "#33221a";
  for (let k = -1; k < 12; k++) { const x = k * 40 - (cam * .3) % 40; ovale(x, 30 + bruit(k + Math.floor(cam * .3 / 40)) * 20, 30, 40); }
  ctx.save(); ctx.translate(-cam, 0);
  // les stalactites et leurs gouttes
  for (const s of sout.stalactites) {
    poly([[s.x - 6, 0], [s.x + 6, 0], [s.x, 22]], ocean ? "#24546a" : "#5a4232");
    if (s.goutte) { ctx.fillStyle = ocean ? "#a8e6ff" : "#cfe8f0"; ovale(s.x, s.goutte.y, .9, 1.6); }
  }
  // le plafond
  ctx.fillStyle = ocean ? "#0a2230" : "#1e140e"; ctx.fillRect(cam - 10, 0, L + 20, 6);
  // le sol, les gouffres (de l'eau noire tout au fond)
  ctx.fillStyle = ocean ? "#0a3550" : "#120a06"; ctx.fillRect(cam - 10, SOUT.sol + 20, L + 20, H);
  for (const [a, b] of sout.sols) {
    ctx.fillStyle = ocean ? "#2c5a6a" : "#5c4330"; ctx.fillRect(a, SOUT.sol, b - a, H - SOUT.sol);
    ctx.fillStyle = ocean ? "#5fa6b8" : "#8a6a4a"; ctx.fillRect(a, SOUT.sol, b - a, 1.5);
  }
  for (const [x, y, w] of sout.corniches) { ctx.fillStyle = ocean ? "#3a7486" : "#7a5c40"; ctx.fillRect(x, y, w, 4); }
  // des champignons qui luisent
  for (let k = 0; k < 14; k++) { const x = 40 + k * 64 + bruit(k) * 20; if (!sout.sols.some(([a, b]) => x > a && x < b)) continue; lueurAdd(x, SOUT.sol - 2, 8, ocean ? "120,220,255" : "180,255,140", .35 + .1 * Math.sin(t / 10 + k)); ctx.fillStyle = ocean ? "#9fe6ff" : "#c8ff9a"; ovale(x, SOUT.sol - 3, 2.4, 1.2); ctx.fillRect(x - .4, SOUT.sol - 3, .8, 3); }
  // le gardien des profondeurs : une grande tête de pierre aux yeux qui luisent
  const gx = SOUT.long - 40;
  poly([[gx - 22, SOUT.sol], [gx - 20, SOUT.sol - 50], [gx, SOUT.sol - 62], [gx + 20, SOUT.sol - 50], [gx + 22, SOUT.sol]], ocean ? "#3c6470" : "#6b5a48");
  for (const dx of [-8, 8]) { lueurAdd(gx + dx, SOUT.sol - 40, 7, "255,200,90", .5 + .2 * Math.sin(t / 8)); ctx.fillStyle = "#ffe39a"; ovale(gx + dx, SOUT.sol - 40, 2.6, 1.2); }
  trait([[gx - 8, SOUT.sol - 24], [gx + 8, SOUT.sol - 24]], "#2a2018", 1.2);
  // le crapaud
  dessinerCrapaud(sout.c, t);
  ctx.restore(); ctx.restore();
  if (partie.ph < 40) texte("← → pour marcher, espace ou ↑ pour sauter", L / 2, 14, { taille: 6, couleur: "#fff3d0", contour: "rgba(0,0,0,.8)", police: "system-ui, sans-serif" });
}

// ---------- l'écriture des coordonnées ----------
const coord = (lat, lon) => `${Math.abs(Math.round(lat))}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(Math.round(lon))}° ${lon >= 0 ? "E" : "O"}`;
