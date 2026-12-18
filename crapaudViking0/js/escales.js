// ============================================================
//  Le crapaud et le corbeau d'Odin : la saga du Nord — LES ESCALES (version courte : décimaux, sans fractions ni angles)   (blocs : [x, y, largeur, hauteur] ; le crapaud fait 12 × 10)
//  Chaque escale : sa géométrie, ses questions, ce que le décor fait à chaque bonne réponse, et son dessin.
// ============================================================

// un petit éclat de lumière (une bonne réponse)
function eclats(x, y, t, n = 10, r = 8) {
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + t / 20, d = r * (.6 + .4 * Math.sin(t / 5 + k)); ctx.fillStyle = `rgba(255,236,170,${.5 + .5 * Math.sin(t / 4 + k)})`; rond(x + Math.cos(a) * d, y + Math.sin(a) * d, .7); }
}
// une étiquette de bois gravée (les réponses posées sur le décor)
function etiquette(x, y, s, { couleur = NOIR, fond = "rgba(244,232,205,.95)", taille = 4.2, bord = BOIS_F } = {}) {
  ctx.font = `bold ${taille}px Georgia, serif`;
  const w = Math.max(10, ctx.measureText(s).width + 4), h = taille + 2.4;
  ctx.fillStyle = fond; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = bord; ctx.lineWidth = .4; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  texte(s, x, y + .2, { taille, couleur });
}
// un personnage qui brille quand on peut aller le toucher
function halo(x, y, r, t, actif) { if (!actif) return; const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,230,150,${.35 + .15 * Math.sin(t / 8)})`); g.addColorStop(1, "rgba(255,230,150,0)"); ctx.fillStyle = g; rond(x, y, r); }
const anime = (v, cible, vitesse = .04) => v < cible ? Math.min(cible, v + vitesse) : Math.max(cible, v - vitesse);
const enAttente = () => gardien.etat === "attend";

// ============================================================
//  ESCALE 3 — LA PIERRE RUNIQUE (les équations)
// ============================================================
const PORTE_RUNES = { x: 202, y: 70, w: 14, h: 80 };
// les blocs taillés de la porte (x0, y0, x1, y1), et le moment où chacun s'effondre
const BLOCS_PORTE = [[200, 60, 213, 92], [213, 60, 236, 92], [200, 92, 222, 111], [222, 92, 236, 111], [200, 111, 210, 130], [210, 111, 236, 130], [200, 130, 220, 150], [220, 130, 236, 150]];
const RETARD_BLOCS = [.05, 0, .15, .1, .25, .3, .42, .38];
// le grand frêne Yggdrasil, la nuit : un tronc énorme et noueux, ses grandes branches qui couvrent le ciel, ses racines
// qui plongent dans le sol ; un liseré vert d'aurore sur ses bords, de la mousse, quelques bouquets de feuilles
function grandFrene(x, sol, t) {
  const brun = "#2c2620", brunC = "#3d342b";
  // les grandes branches : elles partent du haut du tronc et s'étalent jusqu'aux bords du ciel
  const branche = (x0, y0, x1, y1, x2, y2, e0, e1) => { const n = 14; ctx.fillStyle = brun; ctx.beginPath();
    const P2 = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * y2];
    const gauche = [], droite = []; for (let k = 0; k <= n; k++) { const u = k / n, [px, py] = P2(u), [qx, qy] = P2(Math.min(1, u + .01)), a = Math.atan2(qy - py, qx - px) + Math.PI / 2, e = e0 + (e1 - e0) * u; gauche.push([px + Math.cos(a) * e, py + Math.sin(a) * e]); droite.push([px - Math.cos(a) * e, py - Math.sin(a) * e]); }
    [...gauche, ...droite.reverse()].forEach(([px, py], k) => k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fill(); };
  for (const [x1, y1, x2, y2, e] of [[60, 20, -10, 6, 5], [150, 18, 250, 8, 5], [80, 6, 30, -10, 3.4], [136, 4, 190, -10, 3.4], [92, 40, 40, 34, 3], [126, 38, 176, 30, 3], [104, 4, 96, -10, 3]]) branche(x, 56, x + (x1 - 108), y1, x + (x2 - 108), y2, e, .8);
  for (const [bx, by, a] of [[40, 10, -.4], [70, 2, .2], [150, 0, -.2], [190, 6, .4], [20, 22, 0], [214, 16, 0]]) for (let k = 0; k < 3; k++) trait([[bx, by], [bx + Math.cos(a + k - 1) * 12, by - 6 + k * 3]], brun, .9);
  // le tronc, noueux, avec ses sillons
  ctx.fillStyle = degrade(40, sol, brunC, brun, "#221d18"); ctx.beginPath(); ctx.moveTo(x - 22, sol); ctx.quadraticCurveTo(x - 12, sol - 30, x - 15, sol - 60); ctx.quadraticCurveTo(x - 18, sol - 85, x - 12, sol - 104); ctx.lineTo(x + 12, sol - 104); ctx.quadraticCurveTo(x + 18, sol - 85, x + 15, sol - 60); ctx.quadraticCurveTo(x + 12, sol - 30, x + 22, sol); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .7; for (let k = 0; k < 6; k++) { const dx = -9 + k * 3.6; ctx.beginPath(); ctx.moveTo(x + dx, sol - 100); ctx.quadraticCurveTo(x + dx + Math.sin(k) * 4, sol - 50, x + dx * 1.4, sol - 2); ctx.stroke(); }
  for (const [dx, dy, r] of [[-6, -70, 3], [7, -44, 2.4], [-3, -30, 2]]) { ctx.fillStyle = "#1a1612"; ovale(x + dx, sol + dy, r, r * 1.3); ctx.strokeStyle = brunC; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(x + dx, sol + dy, r + .8, r * 1.3 + .8, 0, 0, 7); ctx.stroke(); }      // les nœuds
  // les racines qui plongent dans le sol
  for (const [dx, ex, h] of [[-18, -44, 6], [-10, -30, 4], [14, 40, 6], [20, 60, 5]]) { ctx.fillStyle = brun; ctx.beginPath(); ctx.moveTo(x + dx - 3, sol - h); ctx.quadraticCurveTo(x + (dx + ex) / 2, sol - h * .7, x + ex, sol + 1); ctx.lineTo(x + dx + 3, sol + 1); ctx.closePath(); ctx.fill(); }
  // le liseré vert de l'aurore sur un bord du tronc, la mousse, quelques bouquets de feuilles
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(120,255,190,${.18 + .06 * Math.sin(t / 40)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 12, sol - 104); ctx.quadraticCurveTo(x + 18, sol - 85, x + 15, sol - 60); ctx.quadraticCurveTo(x + 12, sol - 30, x + 22, sol); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "rgba(80,120,60,.5)"; for (let k = 0; k < 12; k++) ovale(x - 14 + bruit(k + 80) * 28, sol - 96 + bruit(k + 81) * 90, 1.6 + bruit(k) * 2, .8);
  for (const [lx, ly] of [[22, 12], [52, 0], [74, -4], [146, -2], [176, 4], [206, 14], [-2, 8], [238, 10]]) for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? "rgba(40,70,45,.85)" : "rgba(55,90,55,.85)"; ovale(lx + (bruit(k + lx) - .5) * 10, ly + (bruit(k + ly + 3) - .5) * 6 + 4, 4, 2.4, bruit(k) * 2); }
}
function decorRunes(P, t) {
  fjord("runes-nuit", { moment: "nuit", horizon: 132, neige: .7, foret: true, cascades: [21], graine: 2, sansDroite: true,
    premierPlan: () => falaiseNord([[186, 150], [188, 96], [192, 40], [206, 14], [216, 0], [240, 0], [240, 150]], "nuit", 7) }, t, () => aurore(t, 4, 50, 1.1));
  eauVivante(132, 150, t, "nuit"); brumeVivante(132, t, "nuit", .18);
  grandFrene(108, 150, t);      // Yggdrasil, le grand frêne : Urd vit à son pied
  // la falaise et l'entrée de la caverne, à droite
  ctx.fillStyle = "#120e0b"; ctx.beginPath(); ctx.moveTo(200, 150); ctx.lineTo(200, 78); ctx.quadraticCurveTo(218, 62, 236, 78); ctx.lineTo(236, 150); ctx.closePath(); ctx.fill();
  if (P.porteAff > 0) { const g = ctx.createRadialGradient(222, 130, 2, 222, 130, 40); g.addColorStop(0, `rgba(255,200,110,${.5 * P.porteAff})`); g.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = g; ctx.fillRect(196, 70, 44, 80); }
  // la porte de pierre scellée : elle remplit l'arche de la caverne ; ses quatre runes sont gravées, ternes,
  // et chacune s'allume en or quand on l'a trouvée sur la stèle
    const arche = () => { ctx.beginPath(); ctx.moveTo(200, 150); ctx.lineTo(200, 78); ctx.quadraticCurveTo(218, 62, 236, 78); ctx.lineTo(236, 150); ctx.closePath(); };
  const porte = () => {
  const gp = ctx.createLinearGradient(200, 0, 236, 0); gp.addColorStop(0, "#2c3242"); gp.addColorStop(.45, "#4a5368"); gp.addColorStop(1, "#262b38");
  ctx.fillStyle = gp; ctx.fillRect(199, 60, 38, 92);
  // les joints des blocs taillés, et le grain de la pierre
  for (const [y, x] of [[92, 213], [111, 222], [130, 210]]) { trait([[200, y], [236, y + .6]], "rgba(10,12,20,.55)", .5); trait([[200, y + .6], [236, y + 1.2]], "rgba(150,165,195,.16)", .3); trait([[x, y - 19 + (y === 92 ? 8 : 0)], [x, y]], "rgba(10,12,20,.4)", .4); }
  for (let k = 0; k < 50; k++) { ctx.fillStyle = k % 3 ? "rgba(0,0,0,.18)" : "rgba(200,210,235,.1)"; rond(201 + bruit(k + 40) * 34, 66 + bruit(k + 90) * 84, .25 + bruit(k) * .35); }
  // le cadre en relief gravé d'entrelacs
  ctx.strokeStyle = "rgba(8,10,18,.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(203, 150); ctx.lineTo(203, 80); ctx.quadraticCurveTo(218, 67, 233, 80); ctx.lineTo(233, 150); ctx.stroke();
  ctx.strokeStyle = "rgba(160,175,205,.2)"; ctx.lineWidth = .4; ctx.stroke();
  // les quatre cartouches de runes
  for (let k = 0; k < 4; k++) {
    const y = 80 + k * 17, i = P.runesPorte[k], us = TRAITS_RUNES[i].flat().map(p => p[0]), xr = 218 - (Math.min(...us) + Math.max(...us)) / 2 * 9, allumee = P.trouvees.includes(k), neuve = allumee && k === P.trouvees[P.trouvees.length - 1] ? P.eclat / 30 : 0;
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(211.5, y - 1.5, 13, 14); trait([[211.5, y + 12.5], [224.5, y + 12.5], [224.5, y - 1.5]], "rgba(160,175,205,.18)", .35);
    if (allumee) {
      const p = .8 + .2 * Math.sin(t / 8 + k);
      const g = ctx.createRadialGradient(218, y + 5.5, 1, 218, y + 5.5, 12 + 10 * neuve); g.addColorStop(0, `rgba(255,205,100,${.35 * p + .5 * neuve})`); g.addColorStop(1, "rgba(255,205,100,0)"); ctx.fillStyle = g; ctx.fillRect(200, y - 12, 36, 34);
      ctx.save(); ctx.shadowColor = "rgba(255,205,100,.95)"; ctx.shadowBlur = (4 + 6 * neuve) * echelle;
      rune(i, xr, y + 1, 9, `rgba(255,205,100,${p})`, 1.1 + .6 * neuve); rune(i, xr, y + 1, 9, `rgba(255,248,215,${.6 * p})`, .45);
      ctx.restore();
    } else { rune(i, xr + .4, y + 1.5, 9, "rgba(170,185,215,.16)", .9); rune(i, xr, y + 1, 9, "rgba(6,8,14,.75)", 1); }
  }
  };
  // tant qu'elle tient, la porte est entière ; quand les quatre runes sont allumées, ses blocs s'effondrent un à un
  const u = P.porteAff;
  if (u <= 0) { ctx.save(); arche(); ctx.clip(); porte(); ctx.restore(); }
  else {
    for (const [k, [x0, y0, x1, y1]] of BLOCS_PORTE.entries()) {
      const s = Math.max(0, Math.min(1, (u - RETARD_BLOCS[k]) / .5)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cote = bruit(k + 7) < .5 ? -1 : 1;
      const ech = 1 - .45 * s, sol = 150 - (y1 - y0) * ech * .45 - bruit(k + 3) * 2;
      const nx = cx + cote * (3 + 9 * bruit(k + 11)) * s, ny = cy + (sol - cy) * s * s, rot = cote * s * (.5 + bruit(k + 5));
      ctx.save(); ctx.translate(nx, ny); ctx.rotate(rot); ctx.scale(ech, ech); ctx.translate(-cx, -cy);
      ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); arche(); ctx.clip(); porte();
      ctx.strokeStyle = "rgba(10,12,20,.5)"; ctx.lineWidth = .6; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
    }
    // la poussière de pierre
    if (u < 1) for (let k = 0; k < 14; k++) { const a = Math.max(0, Math.min(1, (u - .15) * 3)) * (1 - u); ctx.fillStyle = `rgba(150,155,170,${.35 * a})`; rond(200 + bruit(k + 21) * 36 + (bruit(k) - .5) * 20 * u, 146 - bruit(k + 31) * 30 * u, 3 + 6 * u * bruit(k + 41)); }
  }
  // le sol de bruyère
  ctx.fillStyle = degrade(150, 180, "#262a24", "#111410"); ctx.fillRect(0, 150, 240, 30);
  for (let k = 0; k < 40; k++) { ctx.fillStyle = bruit(k) < .5 ? "rgba(120,80,130,.45)" : "rgba(70,90,60,.5)"; rond(bruit(k + 2) * 190, 151 + bruit(k + 6) * 4, .7); }
  sapin(8, 150, 30, "#0e1a16"); sapin(22, 150, 22, "#0e1a16"); sapin(184, 150, 20, "#0e1a16");
  // la lueur des inscriptions sur le sol
  for (const x of [64, 152]) { const g = ctx.createRadialGradient(x, 151, 2, x, 151, 46); g.addColorStop(0, `rgba(120,255,210,${.16 + .04 * Math.sin(t / 20 + x)})`); g.addColorStop(1, "rgba(120,255,210,0)"); ctx.fillStyle = g; ovale(x, 152, 46, 9); }
  // les deux stèles : à gauche ce qu'on sait, à droite ce qu'on cherche ; entre les deux, Urd, la Norne qui grave les runes
  const q = question || (suiteEnAttente && questionCorrigee) || (P.dernier && P.dernier.q), runique = q && q.sait;
  const trouve = !question && !suiteEnAttente && P.dernier && runique;
  const cherche = runique ? (trouve ? q.cherche.replace("?", nb(q.r)) : q.cherche) : null;
  halo(108, 134, 22, t, enAttente());
  const cherchee = runique ? q.cherche[0] : null;
  steleRunes(64, 151, 64, 82, "", runique ? q.sait.map(l => ({ texte: l })) : [], t, { graine: 3, nuit: true, cherchee });
  steleRunes(152, 151, 64, 82, "", runique ? [{ texte: cherche, or: trouve }] : [], t, { graine: 9, eclat: P.eclat / 30, nuit: true, cherchee });
  placerDieu(figUrd, {}, ...URD_APPUI, 108, 151, .4, t);      // Urd, la Norne, d'après le visuel
}

// ============================================================
//  LA GROTTE DE GLACE : onze stalactites rangées dans l'ordre croissant… sauf une, l'intruse. Le crapaud se place dessous :
//  toutes les autres tombent, seule l'intruse tient (et le protège s'il est bien placé).
// ============================================================
const N_STAL = 10, BOUTS = Array.from({ length: N_STAL + 1 }, (_, k) => 58 + bruit(k * 7 + 3) * 22);
const xDesordre = k => 26 + k * 21.1, xRange = k => 22 + k * 19.6;          // 10 places au départ ; 11 places une fois rangées (avec le nombre)
const ecrireM = m => nb(m / 1000);                                           // un nombre en millièmes
function tirageGrotte(k) {
  for (;;) {
    let x, ecarts;
    if (k === 0) { x = entier(1, 8) * 1000 + entier(1, 9) * 100; ecarts = [-900, -500, -300, -200, -100, -50, 100, 200, 400, 600, 1000, 50, -20]; }
    else if (k === 1) { do x = entier(1, 8) * 1000 + entier(0, 9) * 100 + entier(1, 9) * 10; while (false); ecarts = [-300, -100, -60, -40, -10, -5, 10, 30, 50, 90, 200, -200, 5, 2]; }
    else if (k === 2) { x = entier(1, 8) * 1000 + entier(1, 8) * 100 + entier(1, 9) * 10; ecarts = [-100, -40, -15, -5, -3, -1, 1, 4, 10, 30, 80, 300, -300]; }
    else { x = entier(1, 8) * 1000 + entier(1, 9) * 10; ecarts = [-1000, -60, -30, -10, -5, 10, 20, 50, 600, 630, 700, 100, 200]; }
    const vals = [...new Set(melanger(ecarts).slice(0, N_STAL).map(d => x + d))].filter(v => v > 0 && v !== x);
    if (vals.length < N_STAL || !vals.some(v => v < x) || !vals.some(v => v > x)) continue;
    const inf = Math.max(...vals.filter(v => v < x)), sup = Math.min(...vals.filter(v => v > x));
    return { x, vals, inf, sup, kInf: vals.indexOf(inf), kSup: vals.indexOf(sup) };
  }
}
function rangGrotte(G, v) { return [...G.vals, G.x].sort((a, b) => a - b).indexOf(v); }
// l'intruse : le nombre x glissé à une mauvaise place (au moins deux crans plus loin), parmi les autres rangées dans l'ordre ;
// on vérifie qu'elle est la seule qu'on puisse enlever pour que tout soit dans l'ordre
const croissante = l => l.every((v, i) => !i || l[i - 1] < v);
function intrusGrotte(k) {
  for (;;) {
    const G = tirageGrotte(k), tri = [...G.vals].sort((a, b) => a - b), r = rangGrotte(G, G.x);
    const places = Array.from({ length: N_STAL + 1 }, (_, i) => i).filter(i => Math.abs(i - r) >= 2), p = places[entier(0, places.length - 1)];
    const liste = [...tri.slice(0, p), G.x, ...tri.slice(p)];
    const seules = liste.map((v, i) => i).filter(i => croissante(liste.filter((v, j) => j !== i)));
    if (seules.length === 1 && seules[0] === p) return { ...G, liste, p };
  }
}
const departChute = k => 10 + bruit(k * 5 + 1) * 14;
const piliersGrotte = (G, C) => G.liste.map((v, k) => k).filter(k => k !== G.p && C.t >= departChute(k) + 14).map(k => { const h = (BOUTS[k] - 12) * .45; return { x: xRange(k) - 4.4, y: 151 - h, w: 8.8, h }; });                          // chaque stalactite qui tombe a son petit retard
// dehors : au crépuscule, en haut du torrent gelé ; la cascade gelée cache la grotte. Foncer à droite mène à une fausse
// lueur (la glace est trop épaisse) ; le vrai passage est tout en haut : il faut monter par la gauche, de corniche en corniche
// à gauche, un éperon rocheux en marches ; de son surplomb part un pont de neige gelée jusqu'au haut de la cascade
const BLOCS_GROTTE = [[0, 150, 240, 30], [70, 132, 16, 18], [30, 106, 40, 44], [0, 80, 30, 70], [0, 0, 8, 44], [128, 128, 16, 22], [150, 112, 26, 38], [176, 70, 64, 80], [206, 0, 34, 44]];
const PONT_GROTTE = [[10, 53, 56, 6], [66, 54, 40, 5], [106, 58, 36, 5], [142, 62, 34, 5]];
function dehorsGrotte(P, t) {
  fjord("grotte-dehors", { moment: "aube", horizon: 128, neige: .9, foret: true, gele: true, graine: 4, sansDroite: true }, t);
  falaiseNord([[172, 150], [174, 70], [204, 70], [205, 34], [214, 10], [228, 0], [240, 0], [240, 150]], "aube", 5, { neige: .9 });
  // le vrai passage, tout en haut, derrière un rideau de glaçons : sa lueur ne se voit bien que de près
  ctx.beginPath(); ctx.moveTo(212, 70); ctx.lineTo(212, 56); ctx.quadraticCurveTo(224, 40, 240, 48); ctx.lineTo(240, 70); ctx.closePath();
  ctx.fillStyle = degrade(44, 70, "#123a52", "#0a1a30"); ctx.fill(); ctx.strokeStyle = "rgba(200,230,250,.6)"; ctx.lineWidth = 1; ctx.stroke();
  const pres = Math.max(0, 1 - Math.hypot(heros.x - 214, heros.y - 60) / 70);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  let g = ctx.createRadialGradient(228, 60, 2, 228, 60, 30); g.addColorStop(0, `rgba(120,255,200,${.12 + .5 * pres + .05 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(228, 60, 30);
  // la fausse lueur, à mi-hauteur, à travers la glace épaisse : bien visible, elle attire
  g = ctx.createRadialGradient(192, 102, 2, 192, 102, 26); g.addColorStop(0, `rgba(120,255,200,${.4 + .1 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(192, 102, 26); ctx.restore();
  for (let k = 0; k < 7; k++) { const x = 213 + k * 4, h = 4 + bruit(k + 70) * 7; poly([[x - 1.4, 44], [x + 1.4, 44], [x, 44 + h]], "rgba(225,242,255,.9)"); }
  // la cascade gelée : un mince filet le long de la paroi, puis le grand mur de glace
  const colonne = (x, y0, y1, w) => { const gc = ctx.createLinearGradient(x - w, 0, x + w, 0); gc.addColorStop(0, "rgba(150,195,230,.92)"); gc.addColorStop(.5, "rgba(242,250,255,.97)"); gc.addColorStop(1, "rgba(105,155,200,.92)");
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 1.3, y1); ctx.lineTo(x - w * 1.3, y1); ctx.closePath(); ctx.fill(); };
  colonne(207.5, 14, 72, 1.8); colonne(205.5, 30, 72, 1.4);
  for (let i = 0; i < 10; i++) colonne(179 + i * 4.6, 70, 150, 2.4 + bruit(i + 9) * 1.2);
  ctx.fillStyle = "rgba(240,248,255,.95)"; ctx.fillRect(174, 68.5, 66, 2);
  // le sol enneigé et le torrent gelé
  ctx.fillStyle = degrade(148, 180, "#e4ecf4", "#a4b8cc"); ctx.fillRect(0, 149, 176, 31); ctx.fillRect(176, 150, 64, 30);
  ctx.fillStyle = "rgba(150,200,230,.55)"; ctx.beginPath(); ctx.moveTo(0, 164); ctx.quadraticCurveTo(90, 158, 176, 152); ctx.lineTo(220, 152); ctx.quadraticCurveTo(110, 168, 0, 175); ctx.closePath(); ctx.fill();
  // l'éperon rocheux, à gauche : deux marches, une niche, et le surplomb d'où part le pont
  falaiseNord([[0, 0], [12, 0], [10, 28], [12, 50], [66, 54], [64, 60], [30, 60], [12, 59], [4, 46], [0, 46], [0, 80], [30, 80], [30, 106], [70, 106], [70, 150], [0, 150]], "aube", 9, { neige: .9 });
  ctx.fillStyle = "rgba(240,248,255,.92)"; for (const [x, y, w] of [[0, 79, 30], [30, 105, 40], [12, 52, 54]]) ctx.fillRect(x, y, w, 1.6);
  // les blocs de glace du torrent, et le tas de glace au pied de la cascade
  for (const i of [1, 5, 6]) { const [x, y, w, h] = BLOCS_GROTTE[i]; ctx.fillStyle = degrade(y, y + h, "#e8f4fc", "#9cc0dc", "#6a90b0"); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 3); ctx.quadraticCurveTo(x, y, x + 3, y); ctx.lineTo(x + w - 3, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 3); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x + 1, y, w - 2, 1.2); trait([[x + w * .3, y + 3], [x + w * .45, y + h * .5]], "rgba(255,255,255,.4)", .4); }
  // le pont de neige gelée : une arche qui s'appuie sur le surplomb et sur le haut de la cascade
  const dessus = [[60, 54.5], [86, 54], [106, 55.5], [126, 58], [146, 62], [162, 64.5], [178, 69]], dessous = [[178, 73], [160, 69], [130, 64], [104, 62.5], [80, 62], [62, 61]];
  ctx.fillStyle = degrade(52, 72, "#ffffff", "#b8d4ea", "#7fa4c4"); ctx.beginPath(); dessus.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); dessous.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  trait(dessus, "rgba(255,255,255,.95)", 1);
  for (let j = 0; j < 22; j++) { const x = 64 + j * 5.2, y = x < 104 ? 62 : x < 130 ? 62.5 + (x - 104) * .06 : 64 + (x - 130) * .18, h = 2 + bruit(j + 80) * 5; poly([[x - 1.2, y - .5], [x + 1.2, y - .5], [x, y + h]], "rgba(225,242,255,.85)"); }
  // la brume : un voile général, plus épais vers le bas et à hauteur de la passerelle, et des nappes qui dérivent
  ctx.fillStyle = degrade(0, H, "rgba(225,228,240,0)", "rgba(225,228,240,.28)", "rgba(225,228,240,.5)"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 12; k++) { const x = (bruit(k + 600) * (L + 120) + t * .45 * (.6 + bruit(k))) % (L + 120) - 60, y = (k < 6 ? 58 + bruit(k + 610) * 46 : 120 + bruit(k + 610) * 34) + Math.sin(t / 40 + k * 1.7) * 4, a = .5 + .2 * Math.sin(t / 30 + k);
    const g = ctx.createRadialGradient(x, y, 2, x, y, 60); g.addColorStop(0, `rgba(232,235,246,${a})`); g.addColorStop(1, "rgba(232,235,246,0)"); ctx.fillStyle = g; ovale(x, y, 70 + bruit(k) * 30, 14 + bruit(k + 2) * 8); }
  // il se glisse dans le passage
  if (P.vue === "entree") { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - P.entree / 22); dessinerCrapaud({ ...heros, x: heros.x + P.entree * .7, auSol: true, vx: 1, vy: 0 }, t); ctx.restore(); }
}
function decorPasserelle(P, t) {
  if (P.vue === "pont") { dessinerPont(P, t); return; }
  dehorsGrotte(P, t); if (P.vue === "entree") { ctx.fillStyle = `rgba(6,16,32,${Math.min(1, P.entree / 30)})`; ctx.fillRect(0, 0, L, H); }
}
function decorGrotte(P, t) {
  if (P.vue === "pont") { dessinerPont(P, t); return; }
  if (P.vue === "dehors" || P.vue === "entree") { dehorsGrotte(P, t); if (P.vue === "entree") { ctx.fillStyle = `rgba(6,16,32,${Math.min(1, P.entree / 30)})`; ctx.fillRect(0, 0, L, H); } return; }
  interieurGrotte(P, t);
  if (P.dedans < 30) { ctx.fillStyle = `rgba(6,16,32,${1 - P.dedans / 30})`; ctx.fillRect(0, 0, L, H); }
  if (P.vue === "passage") { ctx.fillStyle = `rgba(6,16,32,${1 - Math.abs(P.passage - 20) / 20})`; ctx.fillRect(0, 0, L, H); }
}
function interieurGrotte(P, t) {
  // le fond : la glace bleue, épaisse, éclairée de l'intérieur ; une ouverture où passe l'aurore
  ctx.fillStyle = degrade(0, H, "#0a1a30", "#16345a", "#0c2038"); ctx.fillRect(0, 0, L, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const go = ctx.createRadialGradient(196, 40, 4, 196, 40, 70); go.addColorStop(0, "rgba(120,255,200,.35)"); go.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = go; ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 9; k++) { const x = bruit(k + 11) * L, w = 20 + bruit(k + 5) * 40; const g = ctx.createLinearGradient(x, 0, x + w, H); g.addColorStop(0, `rgba(150,210,255,${.05 + .04 * Math.sin(t / 40 + k)})`); g.addColorStop(1, "rgba(150,210,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * .3, H); ctx.lineTo(x - w * .4, H); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  for (let k = 0; k < 14; k++) { const x = bruit(k) * L, y = 20 + bruit(k + 3) * 120, w = 18 + bruit(k + 6) * 30; poly([[x, y], [x + w, y + 6], [x + w * .8, y + w * .7], [x - 4, y + w * .5]], "rgba(190,230,255,.07)"); }
  for (let k = 0; k < 30; k++) { ctx.fillStyle = "rgba(220,240,255,.25)"; rond(bruit(k + 40) * L, 20 + bruit(k + 41) * 120, .4 + bruit(k) * .6); }
  ctx.fillStyle = degrade(0, 22, "#d8ecf8", "#7aa8cc"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 6) ctx.lineTo(x, 14 + Math.sin(x * .3) * 2 + bruit(x) * 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = degrade(146, 180, "#a8cce4", "#5a86a8"); ctx.beginPath(); ctx.moveTo(0, 150); for (let x = 0; x <= L; x += 8) ctx.lineTo(x, 148 + Math.sin(x * .07) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (const [x, h] of [[12, 10], [228, 13]]) poly([[x - 3, 150], [x, 150 - h], [x + 3, 150]], "rgba(200,230,250,.8)");
  const G = P.G, C = P.chute, SOL = 151, q = question || (suiteEnAttente && questionCorrigee);
  const forme = (x, y0, y1, w) => { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "rgba(160,210,240,.95)"); g.addColorStop(.45, "rgba(245,252,255,.98)"); g.addColorStop(1, "rgba(110,170,215,.95)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x - w * .6, y0 + (y1 - y0) * .6, x, y1); ctx.quadraticCurveTo(x + w * .6, y0 + (y1 - y0) * .6, x + w, y0); ctx.closePath(); ctx.fill(); };
  const lueur = (x, y, c, r = 22) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(x, y, 1, x, y, r); gl.addColorStop(0, `rgba(${c},.7)`); gl.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gl; rond(x, y, r); ctx.restore(); };
  if (!G) return;
  // Skadi, grande et évanescente, flotte dans le fond de la grotte, derrière les stalactites
  placerDieu(figSkadi, { rocher: false, loup: false }, ...SKADI_APPUI, 120, 146 + Math.sin(t / 50) * 2, .92, t, .4 + .06 * Math.sin(t / 40));      // Skadi, évanescente, dans le fond
  // à droite, le mur de glace ; le passage vers la salle suivante est en haut : on n'y arrive qu'en montant sur une stalactite tombée
  ctx.fillStyle = degrade(100, 150, "#dcecf8", "#8fb4d4", "#6a90b0"); ctx.fillRect(226, 100, 14, 50); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(226, 99, 14, 1.6);
  ctx.beginPath(); ctx.moveTo(228, 99); ctx.lineTo(228, 84); ctx.quadraticCurveTo(234, 72, 240, 74); ctx.lineTo(240, 99); ctx.closePath();
  const ouvert = P.porte || gardien.etat === "fini"; ctx.fillStyle = ouvert ? "#0a1a30" : "rgba(190,220,240,.9)"; ctx.fill();
  if (ouvert) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g2 = ctx.createRadialGradient(236, 88, 2, 236, 88, 24); g2.addColorStop(0, `rgba(140,255,215,${.5 + .1 * Math.sin(t / 12)})`); g2.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g2; rond(236, 88, 24); ctx.restore(); }
  // les stalactites : à la vérification, toutes tombent, sauf l'intruse
  const place = C ? C.g : sousStalactite();
  G.liste.forEach((v, k) => {
    const sx = xRange(k), bout = BOUTS[k], L2 = bout - 12, taille = 5, tombe = C && k !== G.p, d = departChute(k);
    const u = tombe ? Math.min(1, Math.max(0, (C.t - d) / 14)) : 0;
    if (tombe && u > 0) {
      forme(sx, 12, 18, 4.4);
      const yHaut = 12 + u * u * (SOL - L2 * .45 - 12), yBas = yHaut + L2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, SOL + .5); ctx.clip(); forme(sx, Math.min(yHaut, SOL - L2 * .45), Math.min(yBas, SOL + L2 * .55), 4.4); ctx.restore();
      if (u >= 1) { ctx.fillStyle = "rgba(230,245,255,.8)"; ovale(sx, SOL, 6, 1.4); const e = C.t - d - 14; if (e < 10) for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(240,250,255,${1 - e / 10})`; rond(sx + Math.cos(j) * e * .8, SOL - Math.abs(Math.sin(j * 2)) * e * .6, .7); } }
      texte(ecrireM(v), sx, Math.min(yHaut, SOL - L2 * .45) - 5, { taille, couleur: "#d8ecf8", contour: "#0c2038" });
      return;
    }
    const tremble = C && C.t < d ? Math.sin(C.t * 2.5 + k) * .7 : 0, dessus = !C && k === place, bonne = (suiteEnAttente && P.montre && P.montre.includes(k)) || (C && C.verdict && !C.ok && k === G.p);
    forme(sx + tremble, 12, bout, 4.4);
    if (C && C.verdict && C.ok && k === G.p) lueur(sx, bout - 12, "255,214,110", 26);
    if (dessus) lueur(sx, bout - 12, "120,220,255", 16); if (bonne) lueur(sx, bout - 12, "125,255,154");
    const ug = ((t * .4 + k * 37) % 160) / 160; if (!C && ug < .35) { ctx.fillStyle = `rgba(220,245,255,${.8 * (1 - ug / .35)})`; ovale(sx, bout + 2 + ug * 200, .6, 1); }
    texte(ecrireM(v), sx, bout + 7, { taille, couleur: dessus || bonne ? "#ffffff" : "#e8f6ff", contour: "#0c2038" });
  });
  // le crapaud se déplace librement (le moteur le dessine) ; un rayon monte au-dessus de lui vers la stalactite visée
  if (!C && P.vue === "dedans" && place >= 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const x = xRange(place), gl = ctx.createLinearGradient(0, 40, 0, 140); gl.addColorStop(0, "rgba(140,255,215,0)"); gl.addColorStop(1, "rgba(140,255,215,.16)"); ctx.fillStyle = gl; ctx.fillRect(x - 3, 40, 6, 100); ctx.restore(); }
  // mal placé : sa stalactite lui tombe dessus, il est aplati, sonné… jusqu'à ce qu'il s'en sorte
  if (P.vue === "ecrase") {
    const cx = xRange(C.g), impact = departChute(C.g) + 14, e = Math.min(1, (C.t - impact) / 4);
    ctx.save(); ctx.translate(cx, 150); ctx.scale(1 + .4 * e, 1 - .55 * e); dessinerCrapaud({ x: -HW / 2, y: -HH, auSol: true, dir: 1, vx: 0, vy: 0, halo: false }, t); ctx.restore();
    const L2 = BOUTS[C.g] - 12; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, SOL + .5); ctx.clip(); forme(cx, SOL - L2 * .45, SOL + L2 * .55, 4.4); ctx.restore();
    for (let j = 0; j < 4; j++) { const a2 = t / 6 + j * Math.PI / 2; ctx.fillStyle = "#ffe27a"; rond(cx + Math.cos(a2) * 8, SOL - 10 + Math.sin(a2) * 2.5, 1.1); }
  }
  if (P.eclat > 0) eclats(xRange(G.p), 70, t, 16, 26);
}
// la stalactite sous laquelle se tient le crapaud (-1 s'il est entre deux)
function sousStalactite() { const cx = heros.x + HW / 2, k = Math.round((cx - 22) / 19.6); return k >= 0 && k <= N_STAL && Math.abs(cx - xRange(k)) < 7 ? k : -1; }
const grottePrete = P => P.vue === "dedans" && question && question.grotte && !suiteEnAttente && !P.chute && heros.auSol;
function verifierGrotte(P) {
  const k = sousStalactite(); if (!grottePrete(P) || k < 0) return;
  Object.assign(heros, { x: xRange(k) - HW / 2, vx: 0, vy: 0, etat: "porte" });
  P.chute = { t: 0, g: k, ok: k === P.G.p, q: question, verdict: false };
  son("rocher"); afficherQuestion();
}
// une nouvelle salle : le crapaud repart de la gauche
function salleGrotte(P) { P.chute = null; P.porte = false; Object.assign(heros, { x: 4, y: 150 - HH, vx: 0, vy: 0, auSol: true, dir: 1, etat: "libre" }); }

// ============================================================
//  YGGDRASIL, LE FRÊNE DU MONDE (priorités, calcul astucieux) : chaque bonne réponse fait pousser une branche ;
//  on grimpe de branche en branche jusqu'à Asgard, au-dessus des nuages
// ============================================================
// une tour ronde de pierre, cerclée d'or, au toit conique d'écailles dorées
function tourDoree(x, base, w, h, t) {
  const gp = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gp.addColorStop(0, "#4a4036"); gp.addColorStop(.45, "#8a7c68"); gp.addColorStop(1, "#3a3229");
  ctx.fillStyle = gp; ctx.fillRect(x - w / 2, base - h, w, h);
  for (const y of [base - h + 1, base - h * .55, base - 2]) { ctx.fillStyle = "#d8a840"; ctx.fillRect(x - w / 2, y, w, .8); }
  for (let k = 0; k < 3; k++) { const y = base - h * (.8 - k * .22); ctx.fillStyle = `rgba(255,200,110,${.75 + .25 * Math.sin(t / 7 + k + x)})`; ctx.beginPath(); ctx.moveTo(x - .8, y + 2.4); ctx.lineTo(x - .8, y); ctx.arc(x, y, .8, Math.PI, 0); ctx.lineTo(x + .8, y + 2.4); ctx.fill(); }
  const top = base - h - w * 1.9;
  toitEcailles([[x - w / 2 - 1.4, base - h + .5], [x, top], [x + w / 2 + 1.4, base - h + .5]], top, base - h, x - w / 2 - 2, x + w / 2 + 2, { or: true, nuit: true });
  trait([[x, top], [x, top - 4]], "#f0d070", .5); ctx.fillStyle = "#fff0b0"; rond(x, top - 4.4, .7);
}
// un étage d'église en bois debout : un mur sombre à fenêtres dorées, un toit-jupe d'écailles d'or, un pignon aux dragons croisés
function etageStave(cx, yb, w, hm, hp, t, dragons = true) {
  ctx.fillStyle = degrade(yb - hm, yb, "#4a2e18", "#26160a"); ctx.fillRect(cx - w / 2, yb - hm, w, hm);
  for (let x = cx - w / 2 + 1.5, k = 0; x < cx + w / 2 - 1; x += 3, k++) if (k % 2) { ctx.fillStyle = `rgba(255,200,110,${.7 + .3 * Math.sin(t / 6 + k + yb)})`; ctx.fillRect(x - .5, yb - hm * .72, 1, hm * .4); }
  ctx.fillStyle = "#d8a840"; ctx.fillRect(cx - w / 2, yb - hm, w, .7); ctx.fillRect(cx - w / 2, yb - .8, w, .8);
  const yt = yb - hm, e = 3.4;
  toitEcailles([[cx - w / 2 - e, yb - hm * .25], [cx - w / 2 + 1, yt - hp * .45], [cx + w / 2 - 1, yt - hp * .45], [cx + w / 2 + e, yb - hm * .25]], yt - hp * .45, yb - hm * .25, cx - w / 2 - e, cx + w / 2 + e, { or: true, nuit: true });
  toitEcailles([[cx - w * .32, yt - hp * .35], [cx, yt - hp], [cx + w * .32, yt - hp * .35]], yt - hp, yt - hp * .35, cx - w * .32, cx + w * .32, { or: true, nuit: true });
  trait([[cx - w * .32, yt - hp * .35], [cx, yt - hp], [cx + w * .32, yt - hp * .35]], "#fff0b0", .5);
  trait([[cx - w / 2 - e, yb - hm * .25], [cx - w / 2 + 1, yt - hp * .45], [cx + w / 2 - 1, yt - hp * .45], [cx + w / 2 + e, yb - hm * .25]], "#f6dc90", .4);
  if (dragons) { teteDragonFaite(cx, yt - hp + .5, -1, .55, "#3a2410"); teteDragonFaite(cx, yt - hp + .5, 1, .55, "#3a2410");
    teteDragonFaite(cx - w / 2 - e + .5, yb - hm * .25, -1, .4, "#3a2410"); teteDragonFaite(cx + w / 2 + e - .5, yb - hm * .25, 1, .4, "#3a2410"); }
}
// ASGARD, la ville d'or des dieux : au centre la grande halle d'Odin, trois étages d'écailles d'or et de dragons,
// sa porte qui ruisselle de lumière ; de part et d'autre, deux halles et deux tours rondes
function asgardDoree(cx, base, t, ouvert = 0) {
  // l'aura d'or
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const ga = ctx.createRadialGradient(cx, base - 30, 4, cx, base - 30, 80); ga.addColorStop(0, `rgba(255,200,110,${.26 + .06 * Math.sin(t / 20) + .08 * ouvert})`); ga.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = ga; rond(cx, base - 30, 80);
  // les rayons qui tournent lentement derrière la halle
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .26 + Math.sin(t / 90 + k) * .03, l = 70 + 10 * Math.sin(t / 30 + k); ctx.fillStyle = `rgba(255,220,150,${.05 + .04 * ouvert})`; ctx.beginPath(); ctx.moveTo(cx, base - 40); ctx.lineTo(cx + Math.cos(a - .05) * l, base - 40 + Math.sin(a - .05) * l); ctx.lineTo(cx + Math.cos(a + .05) * l, base - 40 + Math.sin(a + .05) * l); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // les deux tours rondes, aux bouts
  tourDoree(cx - 30, base, 7, 30, t); tourDoree(cx + 31, base, 8, 36, t);
  // les deux halles, de part et d'autre
  halleRoyale(cx - 18, base, 26, 26, t, { nuit: true, or: true, banniere: false, porche: false });
  halleRoyale(cx + 19, base, 26, 28, t, { nuit: true, or: true, banniere: false, porche: false });
  // la grande halle d'Odin : trois étages
  etageStave(cx, base, 24, 20, 14, t);
  etageStave(cx, base - 26, 17, 10, 11, t);
  etageStave(cx, base - 44, 10, 7, 14, t, false);
  // la flèche, et l'aigle d'or au sommet
  trait([[cx, base - 64], [cx, base - 70]], "#f0d070", .6);
  ctx.fillStyle = "#f0d070"; ctx.beginPath(); ctx.moveTo(cx, base - 71); ctx.quadraticCurveTo(cx - 3, base - 74, cx - 5.5, base - 72); ctx.quadraticCurveTo(cx - 3, base - 72.4, cx, base - 70); ctx.quadraticCurveTo(cx + 3, base - 72.4, cx + 5.5, base - 72); ctx.quadraticCurveTo(cx + 3, base - 74, cx, base - 71); ctx.fill();
  // la grande porte en arc, qui ruisselle de lumière
  const pw = 8, ph = 15;
  ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.moveTo(cx - pw / 2 - 1.4, base); ctx.lineTo(cx - pw / 2 - 1.4, base - ph + pw / 2); ctx.arc(cx, base - ph + pw / 2, pw / 2 + 1.4, Math.PI, 0); ctx.lineTo(cx + pw / 2 + 1.4, base); ctx.fill();
  ctx.strokeStyle = "#e8c060"; ctx.lineWidth = .6; ctx.stroke();
  const gl = ctx.createLinearGradient(0, base - ph, 0, base); gl.addColorStop(0, "#fff6d8"); gl.addColorStop(1, `rgba(255,${200 + 40 * ouvert},120,1)`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(cx - pw / 2, base); ctx.lineTo(cx - pw / 2, base - ph + pw / 2); ctx.arc(cx, base - ph + pw / 2, pw / 2, Math.PI, 0); ctx.lineTo(cx + pw / 2, base); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = ctx.createRadialGradient(cx, base - 5, 1, cx, base - 5, 22 + 10 * ouvert); gp.addColorStop(0, `rgba(255,230,160,${.6 + .2 * Math.sin(t / 9)})`); gp.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = gp; rond(cx, base - 5, 22 + 10 * ouvert); ctx.restore();
  // deux torches de part et d'autre de la porte
  for (const sx of [-1, 1]) { const tx = cx + sx * 9, ty = base - 10; trait([[tx, base], [tx, ty]], "#2a1a0c", .7); ctx.fillStyle = `rgba(255,${170 + 30 * Math.sin(t / 2.3 + sx)},70,.95)`; ovale(tx, ty - 1.2, .9, 1.6); }
}
// la toute fin : Heimdall devant la porte, puis on recule, et le serpent du monde et Huginn en or viennent se placer au-dessus
const FIN_BIFROST = { dezoom: 30, embleme: 220, fin: 400 };
function decorBifrost(P, t) {
  const pf = P.porte || 0, F = FIN_BIFROST;
  if (pf <= F.dezoom) { decorBifrostScene(P, t); return; }
  // on recule le long de l'arc-en-ciel : l'inverse de la montée, Asgard (et Heimdall devant sa porte) repart au loin
  const u = Math.min(1, (pf - F.dezoom) / (F.fin - F.dezoom)), e = u * u * (3 - 2 * u), Q = Object.create(P);
  Q.av = 1 - e; Q.defile = P.defile - 9 * e; Q.bond = 0; Q.arc = Math.max(0, 1 - (pf - F.dezoom) / 90); Q.eau = 20 * e;
  // et l'on place, en bas, sur l'eau, le serpent du monde et Huginn, tout en or
  if (pf > F.embleme && IMG_EMBLEME.naturalWidth) Q.dessusYgg = yb => {
    const a = Math.min(1, (pf - F.embleme) / 110), ew = 170, eh = ew * IMG_EMBLEME.naturalHeight / IMG_EMBLEME.naturalWidth, ex = (L - ew) / 2, ey = H - eh - 6 + (1 - a) * 8 + Math.sin(t / 40) * 1.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const go = ctx.createRadialGradient(L / 2, ey + eh / 2, 10, L / 2, ey + eh / 2, 120); go.addColorStop(0, `rgba(255,210,120,${a * (.16 + .05 * Math.sin(t / 20))})`); go.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = go; ctx.fillRect(0, 0, L, H); ctx.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.drawImage(embleme(true), ex, ey, ew, eh); ctx.restore();
  };
  decorBifrostScene(Q, t);
}
function decorBifrostScene(P, t) {
  const av = P.av, d = 1 - .84 * av, s = .26 / d, bob = -Math.abs(Math.sin(P.bond)) * 2.5;
  const yb = 70 + 50 * av * av;             // le pied de la halle descend vers nous à mesure qu'on approche
  ctx.save(); ctx.translate(0, bob);
  // le fjord, la nuit, sous les aurores : il s'enfonce doucement à mesure qu'on monte sur l'arc-en-ciel
  ciel("#02061a", "#0a1838", -4, 40);
  ctx.save(); ctx.translate(0, 28 * av - (P.eau || 0));      // P.eau : à la toute fin, l'eau monte jusqu'aux racines d'Yggdrasil
  fjord("bifrost-vue", { moment: "nuit", horizon: 128, neige: .8, foret: true, graine: 6, cascades: [40, 196] }, t, () => aurore(t, 2, 46, 1));
  eauVivante(128, 190, t, "nuit"); brumeVivante(128, t, "nuit", .25);
  ctx.restore();
  if (P.eau) { ctx.fillStyle = "#171d25"; ctx.fillRect(0, H - P.eau - 1, L, P.eau + 1); }      // l'eau monte : on prolonge le fjord jusqu'en bas
  // la lumière d'Asgard
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const ga = ctx.createRadialGradient(120, yb - 30 * s, 2, 120, yb - 30 * s, 40 + 50 * s); ga.addColorStop(0, `rgba(255,210,130,${.28 + .07 * av})`); ga.addColorStop(1, "rgba(255,210,130,0)"); ctx.fillStyle = ga; ctx.fillRect(0, -4, L, H + 8); ctx.restore();
  // des lambeaux de brume, sous l'arc-en-ciel, qui défilent
  for (let k = 0; k < 10; k++) { const z = ((k / 10) + P.defile * .15) % 1, y = 132 + z * z * 50, r = 6 + z * 30, x = (bruit(k) < .5 ? 60 - z * 90 : 180 + z * 90) + (bruit(k + 3) - .5) * 30; ctx.fillStyle = `rgba(150,170,205,${(.06 + .1 * z) * (P.arc ?? 1)})`; ovale(x, y, r, r * .22); }
  // Yggdrasil, le frêne du monde : Asgard flotte devant son tronc, sa couronne couvre le ciel
  ctx.save(); ctx.translate(120, yb); ctx.scale(s, s); ctx.translate(-120, -72); yggdrasil(120, 242, 380, t); ctx.restore();
  if (P.dessusYgg) P.dessusYgg(yb);          // la toute fin : l'emblème d'or, entre l'arbre et Asgard
  // l'île de nuages sous Asgard, et Asgard
  for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(200,210,235,${.5 - k * .04})`; ovale(120 + (k - 3) * 9 * s * 1.4, yb + 3 * s + (k % 2) * 2 * s, 16 * s * 1.4, 4.5 * s * 1.4); }
  ctx.save(); ctx.translate(120, yb); ctx.scale(s, s); ctx.translate(-120, -72); asgardDoree(120, 72, t, Math.max(P.fin, P.appel / 60)); ctx.restore();
  // l'appel du cor de Heimdall : des anneaux d'or qui partent de la porte
  if (P.appel > 0) for (let k = 0; k < 3; k++) { const u = ((60 - P.appel) / 60 + k / 3) % 1; ctx.strokeStyle = `rgba(255,220,140,${.5 * (1 - u)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(120, yb - 6 * s, 6 * s + u * 50, (6 * s + u * 50) * .5, 0, 0, Math.PI * 2); ctx.stroke(); }
  // l'arc-en-ciel en perspective : six bandes, du bas de l'écran jusqu'à la porte
  const ka = P.arc ?? 1;                    // à la toute fin, l'arc-en-ciel s'efface
  ctx.globalAlpha = ka;
  const hb = 82, ht = 4.2 * s, couleurs = ["#e0443a", "#f08a2a", "#f2d040", "#5ab84a", "#3a8ad8", "#8a5ad8"];
  const bord = (u, z) => { const y = yb + (H + 6 - yb) * z, demi = ht + (hb - ht) * z, arc = Math.sin(Math.PI * (1 - z)) * 16 * (1 - .7 * av); return [120 - demi + 2 * demi * u, y - arc]; };
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gg = ctx.createLinearGradient(0, yb, 0, H); gg.addColorStop(0, "rgba(255,255,255,.05)"); gg.addColorStop(1, "rgba(255,255,255,.25)"); ctx.fillStyle = gg;
  ctx.beginPath(); for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord(-.08, z)); for (let z = 1; z >= -.001; z -= .05) ctx.lineTo(...bord(1.08, z)); ctx.closePath(); ctx.fill(); ctx.restore();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = couleurs[i]; ctx.globalAlpha = ka * (.82 + .08 * Math.sin(t / 30 + i)); ctx.beginPath();
    for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord(i / 6, z)); for (let z = 1; z >= -.001; z -= .05) ctx.lineTo(...bord((i + 1) / 6, z));
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = ka;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 2.4; ctx.beginPath(); for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord((i + .5) / 6, z)); ctx.stroke(); } ctx.restore();
  // des traits de lumière qui filent sur l'arc (ils défilent quand on avance) et des étincelles
  for (let k = 0; k < 10; k++) { const z = 1 - ((k / 10 + P.defile) % 1), zz = z * z; const [x0, y0] = bord(.05, zz), [x1] = bord(.95, zz); ctx.fillStyle = `rgba(255,255,255,${.04 + .1 * zz})`; ctx.fillRect(x0, y0 - .2 - zz * .5, x1 - x0, .4 + zz); }
  for (let k = 0; k < 24; k++) { const z = ((bruit(k) + t / 400 + P.defile) % 1), zz = z * z, [x, y] = bord(bruit(k + 7), zz); ctx.fillStyle = `rgba(255,255,240,${.3 + .5 * Math.sin(t / 5 + k) ** 2})`; rond(x, y - 1 - zz * 3, .4 + zz * 1.2); }
  ctx.globalAlpha = 1;
  ctx.restore();
  // à la fin, on reste devant Asgard : la porte s'ouvre dans la lumière
  if (P.fin > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = ctx.createRadialGradient(120, yb - 8 * s, 2, 120, yb - 8 * s, 90 * P.fin); gp.addColorStop(0, `rgba(255,236,180,${.45 * P.fin})`); gp.addColorStop(1, "rgba(255,236,180,0)"); ctx.fillStyle = gp; ctx.fillRect(0, 0, L, H); ctx.restore();
    // Heimdall attend devant la porte
    ctx.save(); ctx.globalAlpha = P.fin; crapaudNordique(120, yb + 1 * s, .55 * s / .26 * .3, t, { dieu: "heimdall" }); ctx.restore();
  }
}

// ============================================================
//  L'ACCUEIL : un drakkar sur le fjord, sous l'aurore boréale
// ============================================================
const IMG_EMBLEME = new Image(); IMG_EMBLEME.src = "img/embleme.png";
// l'emblème passé à l'or (pour la toute fin du voyage) : on le teinte une fois pour toutes, dans un canevas à part
let EMBLEME_OR = null;
function embleme(or) {
  if (!or) return IMG_EMBLEME;
  if (!EMBLEME_OR && IMG_EMBLEME.naturalWidth) {
    const c = document.createElement("canvas"), w = c.width = IMG_EMBLEME.naturalWidth, h = c.height = IMG_EMBLEME.naturalHeight, g = c.getContext("2d");
    g.drawImage(IMG_EMBLEME, 0, 0);
    g.globalCompositeOperation = "multiply"; const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, "#ffe9a8"); d.addColorStop(.45, "#f2c25a"); d.addColorStop(.7, "#c8902e"); d.addColorStop(1, "#ffdc85"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "screen"; g.fillStyle = "rgba(120,70,0,.25)"; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-in"; g.drawImage(IMG_EMBLEME, 0, 0);
    EMBLEME_OR = c;
  }
  return EMBLEME_OR || IMG_EMBLEME;
}
function vignetteAccueil(t, o = {}) {
  fjord("accueil", { moment: "nuit", horizon: 118, neige: .8, foret: true, cascades: [71, 76], graine: 7 }, t, () => aurore(t, 4, 56, 1.6));
  eauVivante(118, 180, t, "nuit"); brumeVivante(118, t, "nuit", .2);
  // l'emblème : le corbeau d'Odin et Jörmungandr, le serpent du monde, enlacés en forme d'infini, qui luit sous les aurores
  if (IMG_EMBLEME.naturalWidth) {
    const w = 178, h = w * IMG_EMBLEME.naturalHeight / IMG_EMBLEME.naturalWidth, x = (L - w) / 2, y = 6 + Math.sin(t / 40) * 1.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(L / 2, y + h / 2, 10, L / 2, y + h / 2, 120); g.addColorStop(0, "rgba(140,255,215,.12)"); g.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.globalAlpha = .95; ctx.drawImage(embleme(o.or), x, y, w, h); ctx.restore();
    if (o.or) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const go = ctx.createRadialGradient(L / 2, y + h / 2, 10, L / 2, y + h / 2, 110); go.addColorStop(0, `rgba(255,210,120,${.18 + .06 * Math.sin(t / 20)})`); go.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = go; ctx.fillRect(0, 0, L, H); ctx.restore(); }
  }
  drakkar(118, 158, 1.3, t, { rames: 8, gonfle: .9 });
  dessinerCrapaud({ x: 110, y: 147.5 - HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t);
  texte("ᚴᚱᛅᛒᛅᚢᚦ", L / 2, 175, { taille: 9, couleur: OR_C, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif", contour: NOIR });
}

// ============================================================
//  LE CONCOURS DE TIR DE SKADI (6e, les décimaux), vue à hauteur de crapaud, avec l'arc magique de Skadi.
//  La droite graduée est une rangée de piquets au loin, reliés par un fil de givre ; des cibles runiques y sont plantées.
//  On clique deux piquets voisins :
//  le viseur de l'arc (un angle) s'ouvre sur eux, et l'intervalle se partage en 10.
//  Valeurs en centièmes. P.fen = { a, W } : la fenêtre vue ; pas = W / 10 (sauf la vue d'ensemble 0..3, pas d'une unité).
// ============================================================
const LIGNE_B = 113, OEIL_B = [120, 182], X0_B = 22, L_B = 196;
const pasB = f => f.W === 300 ? 100 : f.W / 10;
const niveauB = f => f.W === 300 ? 0 : f.W === 100 ? 1 : 2;
function vueBoules(P) {   // la fenêtre affichée (interpolée pendant que l'angle s'ouvre)
  if (!P.ouvre) return P.fen;
  const u = lisse(Math.max(0, Math.min(1, P.ouvre.t / 30))), de = P.ouvre.de, f = P.fen;
  const a = de.a + (f.a - de.a) * u, b = de.a + de.W + (f.a + f.W - de.a - de.W) * u;
  return { a, W: b - a };
}
function decorBoules(P, t) {
  // le paysage grossit avec la longue-vue : on zoome vers le morceau de droite regardé (ancré sur l'horizon)
  const V = vueBoules(P), z = Math.pow(300 / V.W, .25), cx0 = X0_B + (V.a + V.W / 2) * L_B / 300;
  const c = Math.max(120 / z, Math.min(240 - 120 / z, 120 + (cx0 - 120) * (1 - 1 / z))), yH = 112;
  ctx.save(); ctx.translate(120, yH); ctx.scale(z, z); ctx.translate(-c, -yH);
  fjord("boules", { moment: "hiver", horizon: 104, neige: 1, foret: true, gele: true, graine: 9 }, t);
  ctx.fillStyle = degrade(108, 180, "rgba(244,248,251,.2)", "rgba(244,248,251,.95)"); ctx.fillRect(0, 108, 240, 72);
  for (let k = 0; k < 9; k++) sapin(4 + k * 29 + bruit(k) * 8, 112, 8 + bruit(k + 1) * 5, "#1f3a2c", .8);
  ctx.restore();
  ctx.fillStyle = degrade(112, 180, "rgba(244,248,251,0)", "rgba(244,248,251,.9)"); ctx.fillRect(0, 112, 240, 68);
  const X = v => X0_B + (v - V.a) * L_B / V.W, f = P.fen, s = pasB(f), niv = niveauB(f);
  const u = P.ouvre ? lisse(Math.max(0, Math.min(1, P.ouvre.t / 30))) : 1;
  // le champ de vision du crapaud : un angle depuis son œil vers les deux bouts de ce qu'il regarde
  if ((niv > 0 || P.ouvre) && !P.boule) {
    const g = P.ouvre && P.ouvre.t < 30 ? [X(P.ouvre.g[0]), X(P.ouvre.g[1])] : [X0_B, X0_B + L_B];
    poly([OEIL_B, [g[0], LIGNE_B], [g[1], LIGNE_B]], "rgba(170,230,255,.14)");
    trait([OEIL_B, [g[0], LIGNE_B]], "rgba(90,170,230,.6)", .4); trait([OEIL_B, [g[1], LIGNE_B]], "rgba(90,170,230,.6)", .4);
  }
  // la droite graduée : seules les deux extrémités de la vue sont écrites (et 0, 1, 2, 3 de loin)
  ctx.save(); ctx.shadowColor = "rgba(140,220,255,.9)"; ctx.shadowBlur = 3 * echelle; trait([[Math.max(0, X(0)), LIGNE_B], [Math.min(240, X(300) + 6), LIGNE_B]], "#bfeaff", .8); ctx.restore();
  if (X(300) + 8 < 240) poly([[X(300) + 8, LIGNE_B], [X(300) + 4, LIGNE_B - 1.6], [X(300) + 4, LIGNE_B + 1.6]], "#7fc8ef");
  const graduer = (de, a, b, alpha, grand) => { for (let v = a; v <= b + 1e-6; v += de) { const x = X(v); if (x < -2 || x > 242) continue; trait([[x, LIGNE_B - grand * 1.5], [x, LIGNE_B + grand]], `rgba(70,46,24,${alpha})`, .8); ctx.fillStyle = `rgba(200,240,255,${alpha})`; rond(x, LIGNE_B - grand * 1.5, .7); } };
  if (P.ouvre) graduer(pasB(P.ouvre.de), P.ouvre.de.a, P.ouvre.de.a + P.ouvre.de.W, 1 - u, 1.8);
  graduer(s, f.a, f.a + f.W, u, 1.8);
  if (niv > 0) graduer(s * 10, Math.ceil(f.a / (s * 10)) * s * 10, f.a + f.W, u, 2.6);
  const etiq = (v, al) => texte(nb(v / 100), X(v), LIGNE_B + 7, { taille: 5, couleur: `rgba(31,58,90,${al})`, contour: `rgba(255,255,255,${.8 * al})` });
  if (niv === 0) for (let v = 0; v <= 300; v += 100) etiq(v, u); else { etiq(f.a, u); etiq(f.a + f.W, u); }
  if (P.ouvre) { const d = P.ouvre.de; if (d.W === 300) for (let v = 0; v <= 300; v += 100) etiq(v, 1 - u); else { etiq(d.a, 1 - u); etiq(d.a + d.W, 1 - u); } }
  // les animaux magiques sont cachés sous la neige : seule la flèche les révèle. Touché, le lièvre se transforme en oiseau de lumière ;
  // raté, c'est raté : on ne le montre pas (la flèche reste plantée dans la neige)
  const taille = .38 + .5 * Math.min(1, Math.log10(300 / V.W) / Math.log10(30));
  const tA = taille * 1.7;      // l'animal, bien visible sans être énorme
  for (const v of P.touchees) { const x = X(v); if (x < -20 || x > 260) continue; animalMagique(x, LIGNE_B, tA, t, v === P.touchees[P.touchees.length - 1] ? Math.min(1, P.app / 70) : 1); }
  // un tir juste : le lièvre sort de la neige pendant que la flèche vole, avant qu'elle n'arrive
  if (P.boule && P.boule.x === P.boule.q.r) { const e = Math.max(0, Math.min(1, (P.boule.t - 10) / 12)); if (e > 0) animalMagique(X(P.boule.x), LIGNE_B, tA, t, e * .15); }
  // la visée
  if (question && question.placer && !P.boule && !P.ouvre) {
    const mire = (v, al, r) => { const x = X(v); ctx.strokeStyle = `rgba(42,154,216,${al})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x, LIGNE_B, r, 0, Math.PI * 2); ctx.stroke(); trait([[x - r - 2, LIGNE_B], [x + r + 2, LIGNE_B]], `rgba(42,154,216,${al})`, .5); trait([[x, LIGNE_B - r - 2], [x, LIGNE_B + r + 2]], `rgba(42,154,216,${al})`, .5); };
    if (P.vise != null) mire(P.vise, 1, 4); if (P.survol != null && P.survol !== P.vise) mire(P.survol, .55, 3.2);      // pas de viseur tant qu'on n'a pas cliqué
    if (niveauB(P.fen) > 0) { const R = RECULER_B; ctx.fillStyle = "rgba(20,40,70,.55)"; ctx.beginPath(); ctx.roundRect(R.x, R.y, R.w, R.h, 2.5); ctx.fill(); texte("↩ Dézoomer", R.x + R.w / 2, R.y + R.h / 2 + .3, { taille: 5.5, couleur: "#eaf6ff" }); }
  }
  // tout près de l'œil du crapaud : la neige du premier plan, énorme, avec ses cristaux
  ctx.fillStyle = degrade(150, 180, "rgba(250,252,255,.95)", "#dfeaf4"); ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(0, 150); ctx.quadraticCurveTo(30, 140, 62, 158); ctx.quadraticCurveTo(80, 170, 92, 180); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(240, 180); ctx.lineTo(240, 146); ctx.quadraticCurveTo(206, 138, 176, 156); ctx.quadraticCurveTo(160, 168, 150, 180); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 14; k++) { const x = k < 7 ? bruit(k) * 70 : 170 + bruit(k) * 70, y = 158 + bruit(k + 20) * 20, e = .5 + .5 * Math.sin(t / 15 + k * 2); ctx.fillStyle = `rgba(180,225,255,${.7 * e})`; rond(x, y, .7); }
  // la flèche, seulement au moment du tir : elle part d'en bas, sous l'œil du crapaud, et file en rapetissant vers la visée
  if (P.boule) {
    const pos = w => [122 + (X(P.boule.x) - 122) * w, 182 + (LIGNE_B - 9 - 182) * w - Math.sin(w * Math.PI) * 10];
    const u = Math.min(1, P.boule.t / 36), [x, y] = pos(u), [x0, y0] = pos(Math.max(0, u - .06)), ang = Math.atan2(y - y0, x - x0), c = Math.cos(ang), sn = Math.sin(ang);
    const e = 1 - .8 * u, lg = 34 * e, q = [x - c * lg, y - sn * lg];
    for (let k = 1; k < 7; k++) { const [xx, yy] = pos(Math.max(0, u - k * .035)); ctx.fillStyle = `rgba(170,230,255,${.45 - k * .06})`; rond(xx, yy, Math.max(.3, 1.6 * e - k * .15)); }
    trait([q, [x, y]], "#8a6434", Math.max(.4, 1.6 * e));
    for (const sg of [-1, 1]) poly([[q[0] + c * 1 * e, q[1] + sn * 1 * e], [q[0] + (c * 6 - sn * 2.6 * sg) * e, q[1] + (sn * 6 + c * 2.6 * sg) * e], [q[0] + c * 8 * e, q[1] + sn * 8 * e]], "#6fc6f0");
    poly([[x + c * 5 * e, y + sn * 5 * e], [x - sn * 2 * e, y + c * 2 * e], [x + sn * 2 * e, y - c * 2 * e]], "#e8f8ff");
    ctx.save(); ctx.shadowColor = "rgba(120,210,255,1)"; ctx.shadowBlur = 4 * echelle; ctx.fillStyle = "rgba(210,245,255,.95)"; rond(x + c * 2.5 * e, y + sn * 2.5 * e, Math.max(.4, 1.2 * e)); ctx.restore();
  }
  if (P.impact) { const u = P.impact.t / 20; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(170,235,255,${1 - u})`; rond(X(P.impact.x) + Math.cos(k * .63) * u * 10, LIGNE_B - 10 + Math.sin(k * .63) * u * 8, 1.2); } ctx.restore(); }
  // une flèche ratée reste plantée dans la neige, là où elle est tombée
  if (P.rate != null) { const x = X(P.rate); if (x > -4 && x < 244) { trait([[x - 1, LIGNE_B + 3], [x + 1.5, LIGNE_B - 4]], "#8a6434", .7); poly([[x + 1, LIGNE_B - 3], [x + 3, LIGNE_B - 6], [x + 2.4, LIGNE_B - 2]], "#6fc6f0"); ctx.fillStyle = "rgba(255,255,255,.8)"; ovale(x - 1, LIGNE_B + 3, 2.4, .7); } }
}
// un animal magique : un lièvre des neiges, blanc, aux oreilles noires ;
// tr de 0 à 1 : touché par la flèche, il jaillit de la neige, un éclair, et il devient un corbeau qui s'envole et s'en va
function animalMagique(x, bas, s, t, tr = 1) {
  const lievre = tr < .45, oiseau = tr > .4;
  if (lievre) {
    const sort = tr < 0 ? 1 : Math.min(1, tr / .15), y = bas + (1 - sort) * 6 * s, a = tr < .35 ? 1 : 1 - (tr - .35) / .1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.beginPath(); ctx.rect(x - 20 * s, y - 30 * s, 40 * s, 30 * s + (bas - y)); ctx.clip();
    const g = ctx.createRadialGradient(x, y - 5 * s, 1, x, y - 5 * s, 12 * s); g.addColorStop(0, "rgba(140,210,255,.45)"); g.addColorStop(1, "rgba(140,210,255,0)"); ctx.fillStyle = g; rond(x, y - 5 * s, 12 * s);
    ctx.fillStyle = "#f8fbff"; ctx.strokeStyle = "rgba(90,130,170,.8)"; ctx.lineWidth = .4;
    ovale(x, y - 3.2 * s, 4.6 * s, 3.2 * s); rond(x + 3.4 * s, y - 6.4 * s, 2.4 * s);
    for (const [dx, an] of [[2.6, -.25], [4.2, .15]]) { ctx.save(); ctx.translate(x + dx * s, y - 8 * s); ctx.rotate(an); ctx.fillStyle = "#f8fbff"; ovale(0, -3 * s, .9 * s, 3 * s); ctx.fillStyle = "#2a2a34"; ovale(0, -5.4 * s, .7 * s, .8 * s); ctx.restore(); }
    ctx.fillStyle = "#1b2a3a"; rond(x + 4.2 * s, y - 6.8 * s, .45 * s); ctx.fillStyle = "#d88aa0"; rond(x + 5.6 * s, y - 6 * s, .35 * s);
    ctx.fillStyle = "rgba(255,255,255,.9)"; ovale(x, y, 6 * s, 1.2 * s);
    ctx.restore();
    if (tr >= 0 && tr < .3) for (let k = 0; k < 8; k++) { const d = tr / .3; ctx.fillStyle = `rgba(255,255,255,${1 - d})`; rond(x + Math.cos(k * .8) * d * 10 * s, bas - Math.abs(Math.sin(k * 1.3)) * d * 8 * s, .8); }
  }
  // l'éclair de la transformation
  if (tr > .3 && tr < .65) { const e = 1 - Math.abs(tr - .45) / .18; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, bas - 6 * s, 1, x, bas - 6 * s, 22 * s); g.addColorStop(0, `rgba(255,240,190,${.9 * e})`); g.addColorStop(1, "rgba(160,220,255,0)"); ctx.fillStyle = g; rond(x, bas - 6 * s, 22 * s);
    for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(255,245,210,${e})`; rond(x + Math.cos(k * .63) * 14 * s * e, bas - 6 * s + Math.sin(k * .63) * 10 * s * e, .9); } ctx.restore(); }
  // un corbeau noir jaillit de l'éclair, prend son envol et s'en va vers le ciel (hors de l'écran)
  if (oiseau && tr < 1) {
    const m = Math.min(1, (tr - .4) / .6), e = m * m, px = x + e * 150, py = bas - 8 * s - e * 110 - Math.sin(m * Math.PI) * 6;
    ctx.save(); ctx.globalAlpha = Math.min(1, (tr - .4) / .12); corbeau(px, py, .55 * s * (1 - .3 * m), t, 1, 1); ctx.restore();
  }
}
function libreBoules(P) { return question && question.placer && !suiteEnAttente && !P.boule && !P.ouvre; }
function ouvrirBoules(P, g0, g1) {   // le champ s'ouvre entre deux graduations voisines
  const s = pasB(P.fen); if (s === 1) return false;
  const a = Math.min(g0, g1); P.ouvre = { de: { ...P.fen }, g: [a, a + s], t: 0 }; P.fen = { a, W: s }; P.vise = Math.max(a, Math.min(a + s, P.vise)); if (colleBoules(P)) P.vise = Math.round(P.vise); son("magie"); afficherQuestion(); return true;
}
function fermerBoules(P) {
  const n = niveauB(P.fen); if (n === 0) return false;
  P.ouvre = { de: { ...P.fen }, g: [P.fen.a, P.fen.a + P.fen.W], t: 30 };
  P.fen = n === 1 ? { a: 0, W: 300 } : { a: Math.min(200, Math.floor(P.fen.a / 100) * 100), W: 100 }; P.ouvre = null; son("pion"); afficherQuestion(); return true;
}
function toucheBoules(e, P) {
  if (!libreBoules(P)) return false;
  const s = pasB(P.fen), f = P.fen;
  if (P.vise == null && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { P.vise = colleBoules(P) ? Math.round(f.a + f.W / 2) : f.a + f.W / 2; son("pion"); afficherQuestion(); return true; }
  const d = colleBoules(P) ? s : s / 2;
  if (e.key === "ArrowLeft") { P.vise = Math.max(f.a, P.vise - d); if (colleBoules(P)) P.vise = Math.round(P.vise); son("pion"); afficherQuestion(); return true; }
  if (e.key === "ArrowRight") { P.vise = Math.min(f.a + f.W, P.vise + d); if (colleBoules(P)) P.vise = Math.round(P.vise); son("pion"); afficherQuestion(); return true; }
  if (e.key === "ArrowUp") return viserBoules(P);
  if (e.key === "ArrowDown") return fermerBoules(P);
  return false;
}
const RECULER_B = { x: 4, y: 4, w: 42, h: 12 };
// le viseur est libre (il suit la souris au plus près) ; il ne se colle aux piquets qu'à la bonne précision (les centièmes, ou les dixièmes
// si le nombre n'a qu'un chiffre après la virgule) : avant, on vise une zone, pas un piquet
const colleBoules = P => { const q = question || (P.boule && P.boule.q); return !!q && pasB(P.fen) <= (q.r % 10 === 0 ? 10 : 1); };
const piquetSous = (P, x) => { const f = P.fen, s = pasB(f); let v = f.a + (x - X0_B) * f.W / L_B; v = Math.max(f.a, Math.min(f.a + f.W, v)); return colleBoules(P) ? Math.round(Math.round(v / s) * s) : v; };
function clicBoules(x, y, P, glisse) {     // un clic n'importe où vise le piquet sous la souris ; le petit bouton du coin recule
  if (glisse || !libreBoules(P)) return;
  const R = RECULER_B; if (niveauB(P.fen) > 0 && x >= R.x && x <= R.x + R.w && y >= R.y && y <= R.y + R.h) { fermerBoules(P); return; }
  P.vise = piquetSous(P, x); son("pion"); afficherQuestion();
}
function survolBoules(x, y, P) { P.survol = x == null || !libreBoules(P) ? null : piquetSous(P, x); }
function viserBoules(P) {                    // « Viser » : on agrandit l'intervalle (entre deux piquets) où se trouve le viseur
  if (!libreBoules(P) || P.vise == null) return false;
  const f = P.fen, s = pasB(f); if (s === 1) return false;
  const g = Math.min(f.a + f.W - s, f.a + Math.floor((P.vise - f.a) / s + 1e-9) * s);
  return ouvrirBoules(P, g, g + s);
}

// ============================================================
//  LES ESCALES
// ============================================================
const NIVEAUX = [
  {
    titre: "Escale 4", nom: "La pierre runique", court: "Runes", sorte: "runes",
    depart: [6, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 98, y: 134, w: 22, h: 16 }, qui: () => "Urd, la Norne qui grave les runes",
    sortie: { cx: 226, sol: 150, r: 7 },
    bonnes: 4, compteur: "Lignes gravées :", muninn: null,
    init: () => ({ gravees: 0, eclat: 0, porte: 0, porteAff: 0, trouvees: [], runesPorte: melanger([...Array(16).keys()]).slice(0, 4) }),
    question: (k, P) => versRunePorte(choisir([[mEqAddition, mEqSoustraction], [mEqProduit, mRunesBalance], [mEqDeuxEtapes, mRunesSysteme], [mEqDeuxCotes, mEqDeuxEtapes]][k])(), RUNES[P.runesPorte[k]]),
    maj: P => { if (P.eclat > 0) P.eclat--; if (P.dernier && --P.dernier.t <= 0) P.dernier = null; P.porteAff = anime(P.porteAff, P.porte, .012); },
    obstacles: (P, o) => { if (P.porteAff < .7) o.push({ ...PORTE_RUNES }); },
    effetBon: (P, k, q) => { P.gravees = k; P.eclat = 30; son("rune"); if (q.sait) P.dernier = { q, t: 38 }; P.trouvees.push(k - 1); },
    finir: P => { P.porte = 1; son("rocher"); },
    passer: P => { P.gravees = 4; P.trouvees = [0, 1, 2, 3]; },
    sortieOuverte: P => P.porteAff >= 1,
    attente: P => gardien.etat === "fini" ? "Les runes brillent, la porte de pierre s'effondre : entre dans la caverne, dans la lumière." : gardien.etat === "questions" ? "Urd grave une nouvelle ligne de runes…" : "Une porte de pierre ferme la caverne. Urd, la Norne qui grave les runes, peut l'ouvrir… si tu l'aides à déchiffrer la pierre. Va devant la pierre runique.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va devant la pierre runique. Chaque ligne de runes cache une équation : trouve le nombre caché par la rune. Écris seulement le nombre. Avec les quatre lignes, la porte de la caverne s'ouvre.",
    transition: "La porte s'effondre. La caverne s'enfonce sous la montagne… et s'arrête au bord d'un lac noir et immobile. De l'autre côté, un tunnel continue. Dans l'eau, une longue forme ondule… des anneaux verts sortent de l'eau, puis replongent."
  },
  {
    titre: "Escale 8", nom: "La passerelle de glace", court: "Passerelle", sorte: "passerelle", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors"; },
    depart: [94, 140], blocs: BLOCS_GROTTE,
    obstacles: (P, o) => { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); },
    bonnes: 1, muninn: null,
    touches: "← → pour marcher, espace ou ↑ pour sauter : trouve le passage. Sur la passerelle (vue de dessus) : ← → font pivoter le crapaud, espace le fait sauter (ou clique une dalle voisine).",
    init: () => ({ vue: "dehors", entree: 0, bute: 0, pont: null, passee: false }),
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 58 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 70) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 175) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "entree"; P.entree = 0; },
    testAvancer: P => { P.vue = "entree"; P.entree = 0; return true; },
    maj: P => { if (P.vue === "pont") majPont(P); if (P.vue === "entree" && ++P.entree === 34) plateauFranchi(); },
    attente: P => P.vue === "pont" ? `La passerelle de neige gelée est faite de dalles de glace. Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent ! Pivote avec ← → et saute avec espace ; tu peux d'abord longer le bord pour choisir ta première dalle.` : P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !",
    aide: "Grimpe par l'éperon rocheux, à gauche, jusqu'au surplomb (en bas, la glace de la cascade est trop épaisse). La passerelle de neige gelée se traverse en vue de dessus : chaque dalle porte une écriture d'un nombre (2,5 ; 2,50 ; 25 dixièmes ; 250 centièmes ; 2 + 0,5…). Ne saute que sur les dalles égales au nombre annoncé : un seul chemin traverse. Une mauvaise dalle se brise et tu tombes : remonte par l'éperon. Pour comparer, écris tout avec une virgule : 25 dixièmes = 2,5 (10 dixièmes font 1 unité) ; 250 centièmes = 2,50 = 2,5 (100 centièmes font 1 unité) ; 2 + 0,05 = 2,05.",
    transition: "Derrière les glaçons, le passage s'enfonce dans une grotte de glace. Ses stalactites portent d'étranges nombres gravés…"
  },
  {
    titre: "Escale 9", nom: "La grotte de glace", court: "Grotte de glace", sorte: "grotte", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors" && P.vue !== "dedans"; },
    depart: [94, 140],
    get blocs() { return P && P.vue === "dehors" ? BLOCS_GROTTE : [[0, 150, 240, 30], [226, 100, 14, 50]]; },
    get sortie() { return P && P.vue === "dedans" && gardien.etat === "fini" ? { cx: 234, sol: 100, r: 6 } : null; },
    obstacles: (P, o) => { if (P.vue === "dehors") { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); } else if (P.chute && P.G) o.push(...piliersGrotte(P.G, P.chute)); },
    bonnes: 4, compteur: "Intruses trouvées :", sansEnchainer: true, muninn: null,
    touches: "← → pour marcher, espace ou ↑ pour sauter. Va sous l'intruse et appuie sur Entrée ; puis sors de là en sautant sur les stalactites tombées.",
    init: () => ({ G: null, montre: null, eclat: 0, chute: null, porte: false, vue: "dedans", entree: 0, dedans: 0, passage: 0, bute: 0, pont: null }),
    demarrer: P => { salleGrotte(P); apres(30, poserQuestion); },
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue === "dedans") { if (P.porte && gardien.etat !== "fini" && heros.auSol && Math.abs(heros.y + HH - 100) < 1 && heros.x + HW / 2 > 229) { P.vue = "passage"; P.passage = 0; heros.vx = 0; son("glace"); } return; }
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 58 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 70) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 175) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); },
    testAvancer: P => { if (P.vue === "dehors" || P.vue === "pont" || P.vue === "entree") { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); poserQuestion(); return true; } if (P.porte && gardien.etat !== "fini") { P.vue = "passage"; P.passage = 0; return true; } return false; },
    question: (k, P) => {
      const G = intrusGrotte(k); P.G = G; P.montre = null; P.chute = null; P.porte = false;
      const n = ecrireM(G.x);
      return { matiere: "maths", placer: true, grotte: n,
        html: `Les stalactites sont rangées dans l'<b>ordre croissant</b>… sauf <b>une</b>, qui n'est pas à sa place !<div class="petit">Trouve l'intruse, va dessous et appuie sur Entrée. Attention : toutes les autres vont tomber ! Seule l'intruse tiendra… et te protégera.</div>`,
        correction: `L'intruse, c'est ${n} : ${ecrireM(G.inf)} < ${n} < ${ecrireM(G.sup)}, elle devrait être entre ${ecrireM(G.inf)} et ${ecrireM(G.sup)}. Pour comparer deux décimaux, on compare la partie entière, puis les dixièmes, puis les centièmes… (on peut ajouter des zéros : ${nb(G.x / 1000)} = ${(G.x / 1000).toFixed(3).replace(".", ",")}).` };
    },
    bouton: P => grottePrete(P) ? (sousStalactite() >= 0 ? { texte: "❄ Je me place ici (Entrée)", fn: () => verifierGrotte(P) } : { texte: "❄ Va sous une stalactite", fn: () => verifierGrotte(P) }) : null,
    maj: P => {
      if (P.vue === "pont") majPont(P);
      if (P.vue === "entree" && ++P.entree === 34) { P.vue = "dedans"; P.dedans = 0; salleGrotte(P); afficherQuestion(); apres(30, poserQuestion); }
      if (P.vue === "dedans" && P.dedans < 30) P.dedans++;
      if (P.vue === "passage") { if (++P.passage === 20) { salleGrotte(P); poserQuestion(); } if (P.passage >= 40) { P.vue = "dedans"; afficherQuestion(); } }
      if (P.vue === "dedans") { const sous = sousStalactite() >= 0; if (sous !== P.sousAff) { P.sousAff = sous; afficherQuestion(); } }
      if (P.eclat > 0) P.eclat--;
      const C = P.chute;
      if (C && !C.verdict) { C.t++; if (C.t === 14 || C.t === 22 || C.t === 30) son("glace"); if (!C.ok && C.t === Math.ceil(departChute(C.g) + 14)) { son("rocher"); P.vue = "ecrase"; } if (C.t === 52) { C.verdict = true; traiterReponse(C.ok, C.q); } }
      else if (C) C.t++;
    },
    effetBon: P => { P.eclat = 30; son("bravo"); P.porte = true; heros.etat = "libre"; },
    effetFaux: P => { P.montre = [P.G.p]; son("faux"); },
    // il se sort du pétrin : il remonte sur la stalactite qui l'a aplati, puis doit sauter jusqu'au passage
    apresFaux: P => { const C = P.chute, h = (BOUTS[C.g] - 12) * .45; P.vue = "dedans"; P.porte = true; Object.assign(heros, { x: xRange(C.g) - HW / 2, y: 151 - h - HH, vx: 0, vy: -4, auSol: false, etat: "libre" }); son("saut"); },
    attente: P => P.vue === "pont" ? `La passerelle de neige gelée est faite de dalles de glace. Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent ! Pivote avec ← → et saute avec espace ; tu peux d'abord longer le bord pour choisir ta première dalle.` : P.vue === "dehors" ? (P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !"): P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : gardien.etat === "fini" ? "La grotte s'ouvre sur l'autre rive ! Saute de stalactite en stalactite jusqu'à la lumière." : P.vue === "ecrase" ? "Aïe ! La stalactite t'est tombée dessus…" : P.porte ? "Sors de là : le passage est en haut, à droite. Monte sur les stalactites tombées pour l'atteindre !" : "Dans la grotte de glace, des nombres sont gravés sur les stalactites… Skadi t'attend au fond.",
    aide: "Les stalactites sont rangées du plus petit au plus grand nombre, de gauche à droite… sauf une. Lis-les dans l'ordre : l'intruse est celle qui casse l'ordre croissant (plus grande que sa voisine de droite, ou plus petite que sa voisine de gauche). Pour comparer deux nombres décimaux : d'abord la partie entière, puis les dixièmes, puis les centièmes… Attention : 3,5 est plus grand que 3,465 (5 dixièmes contre 4), même s'il a moins de chiffres. Place-toi sous l'intruse : toutes les autres tombent, elle seule tient.",
    transition: "Tu traverses toute la grotte et ressors de l'autre côté, au matin, sur un plateau enneigé presque au sommet. La voix de Skadi résonne sur le plateau : « J'ai changé quatre corbeaux d'Odin en lièvres des neiges, et ils se cachent sous la neige. Prends mon arc magique, petit crapaud : chasse-les ! Chaque flèche qui touche rend son corbeau à Odin. »"
  },
  {
    titre: "Escale 10", nom: "La chasse magique de Skadi", court: "Chasse", sorte: "boules", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Corbeaux libérés :", delai: 95, muninn: null,
    touches: "Le viseur suit la souris : clique pour viser, puis « Viser » pour agrandir ; « Tirer » quand tu y es. « ↩ Dézoomer » en haut à gauche. Clavier : ← → déplacer le viseur, ↑ viser, ↓ dézoomer, Entrée tirer.",
    init: () => ({ vise: null, fen: { a: 0, W: 300 }, ouvre: null, choisie: false, cibles: [], touchees: [], app: 99, boule: null, impact: null, montre: null, splat: 0, fin: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => {
      const T = tirageBoules(k); P.montre = null; P.fen = { a: 0, W: 300 }; P.ouvre = null; P.vise = null; P.choisie = false;
      P.cibles = []; P.rate = null; P.app = 99;
      return { matiere: "maths", placer: true, r: T.r,
        html: `Un lièvre de Skadi se cache sous la neige, au point<div class="gros">${T.ecrit}</div>Vise juste : touché, il redeviendra corbeau !<div class="petit">De loin, on ne voit que les unités : le viseur suit ta souris : clique pour viser une zone, puis « Viser » pour l'agrandir. À la bonne précision, il se colle aux piquets.</div>`,
        correction: T.expl };
    },
    touche: toucheBoules,
    clic: clicBoules,
    survol: survolBoules,
    bouton2: P => libreBoules(P) && P.vise != null && pasB(P.fen) > 1 ? { texte: "🔍 Viser (agrandir)", fn: () => viserBoules(P) } : null,
    bouton: P => libreBoules(P) && P.vise != null ? { texte: "🏹 Tirer (Entrée)", fn: () => {
      // la caméra suit la flèche : elle zoome jusqu'au centième autour de l'endroit visé
      if (P.fen.W > 10) { const a = Math.max(0, Math.min(290, Math.round(P.vise) - 5)); P.ouvre = { de: { ...P.fen }, g: [a, a + 10], t: -4 }; P.fen = { a, W: 10 }; }
      P.boule = { t: 0, x: P.vise, q: question }; son("glisse"); afficherQuestion(); } } : null,
    maj: P => {
      if (P.ouvre && ++P.ouvre.t >= 34) { P.ouvre = null; afficherQuestion(); }
      if (P.boule && ++P.boule.t >= 36) { const { x, q } = P.boule; P.boule = null; P.impact = { x, t: 0 }; son("glace"); traiterReponse(x === q.r, q); }
      if (P.impact && ++P.impact.t > 20) P.impact = null;
      if (P.splat > 0) P.splat--;
      if (P.app < 99) P.app++;
      for (const c of P.cibles) if (c.touche) c.tombe = anime(c.tombe, 1, .05);
      if (gardien.etat === "fini" && ++P.fin === 110) plateauFranchi();
    },
    effetBon: (P, k, q) => { P.touchees.push(q.r); P.app = 11; son("magie"); },
    effetFaux: (P, q) => { P.rate = P.impact ? P.impact.x : null; son("faux"); },
    attente: P => gardien.etat === "fini" ? "Les quatre lièvres sont redevenus des corbeaux et s'envolent vers Odin ! La voix de Skadi résonne : « Quelle chasse, petit crapaud ! »" : "Skadi t'a prêté son arc magique. Couché dans la neige, vise bien…",
    aide: "Skadi a changé quatre corbeaux en lièvres, cachés sous la neige : vise le bon point de la rangée de piquets ; touché, le lièvre redevient corbeau. De loin, on ne voit que 0, 1, 2, 3. Le viseur suit ta souris : clique pour viser une zone, puis « Viser » : l'intervalle où se trouve ton viseur s'agrandit et se partage en 10. Quand on voit assez finement pour atteindre le nombre, le viseur se colle aux piquets. Entre 1 et 2, on voit les dixièmes (1,1 ; 1,2…) ; entre 1,3 et 1,4, les centièmes (1,31 ; 1,32…). Seuls les deux bouts sont écrits : compte les piquets. Attention : 1,07 n'est pas 1,7 ! « ↩ Dézoomer », en haut à gauche, pour revoir de plus loin. Quand ton viseur est au bon endroit : « Tirer » !",
    transition: ""
  },
  {
    titre: "Escale", nom: "Le Bifröst", court: "Bifröst", sorte: "bifrost", sansVol: true, final: true,
    fixe: true, bonnes: 5, compteur: "Bonds sur l'arc-en-ciel :", muninn: null,
    touches: "Résous les énigmes de Heimdall (écris un nombre, puis Entrée) : chaque bonne réponse te fait avancer sur l'arc-en-ciel, vers Asgard.",
    qui: () => "Heimdall, le gardien du pont",
    init: () => ({ t: 0, av: 0, cible: 0, defile: 0, bond: 0, appel: 0, pose: false, fin: 0, porte: 0 }),
    question: k => enigmeHeimdall(k),
    maj: P => {
      P.t++; if (P.appel > 0) P.appel--;
      if (P.t === 70 && !P.pose) { P.pose = true; P.appel = 60; son("cor"); poserQuestion(); }
      // on avance sur l'arc-en-ciel : doucement, par bonds
      const ecart = P.cible - P.av, v = Math.min(Math.abs(ecart), .0035 + Math.abs(ecart) * .02);
      if (ecart > .0005) { P.av += v; P.defile += v * 9; P.bond += .22; } else P.bond = 0;
      // au bout du pont, on reste devant Asgard : la grande porte s'ouvre, Huginn sort… et le voyage s'achève
      if (gardien.etat === "fini" && P.av > .995) { P.fin = anime(P.fin, 1, .012); if (P.fin >= 1 && ++P.porte === FIN_BIFROST.fin) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.cible = k / 6; P.appel = 40; son("magie"); },
    finir: P => { P.cible = 1; son("cor"); lancerMusiqueFinale(); afficherQuestion(); },
    passer: P => { P.cible = P.av = 1; P.fin = 1; },
    testAvancer: P => { if (P.t < 70) { P.t = 69; return true; } return false; },
    attente: P => gardien.etat === "fini" ? (P.fin < 1 ? "Le dernier bond ! Te voilà au pied d'Asgard, devant la grande halle d'or d'Odin…" : "La grande porte s'ouvre dans un flot de lumière. Heimdall s'incline : « Bienvenue à Asgard, petit crapaud d'or. Tu es arrivé à temps pour Jól ! » Puis tout s'éloigne… et le serpent du monde et Huginn, tout en or, viennent veiller sur Asgard.") : P.t < 70 ? "Tu poses une patte sur l'arc-en-ciel : il tient ! Il monte, monte… jusqu'à une halle d'or qui flotte devant le grand frêne Yggdrasil : Asgard." : gardien.justes === 0 ? "Au loin, le cor de Heimdall résonne. Le gardien du pont ne laisse passer que les esprits malins : ses cinq énigmes sont les plus difficiles du voyage." : "Un bond de plus sur l'arc-en-ciel : la halle d'or se rapproche…",
    aide: "Les énigmes de Heimdall sont des petits problèmes : lis bien, fais un schéma ou essaie avec un exemple, et vérifie ta réponse avant de l'écrire. Astuces : on peut « remonter » un calcul à l'envers ; on peut comparer deux situations pour voir ce qui change.",
  }
];
// un clic sur la scène, pour les escales qui en ont besoin (viser, sauter de dalle en dalle)
let clicAppuye = false;
const versMonde = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * L / r.width, (ev.clientY - r.top) * H / r.height]; };
cv.addEventListener("pointerdown", ev => { if (!niv || !niv.clic || partie.fin || document.body.classList.contains("sans-nom")) return; clicAppuye = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} niv.clic(...versMonde(ev), P, false); ev.preventDefault(); });
cv.addEventListener("pointermove", ev => { if (clicAppuye && niv && niv.clic && !partie.fin) niv.clic(...versMonde(ev), P, true); if (niv && niv.survol && !partie.fin) niv.survol(...versMonde(ev), P); });
cv.addEventListener("pointerleave", () => { if (niv && niv.survol) niv.survol(null, null, P); });
addEventListener("pointerup", () => { clicAppuye = false; });
cv.style.touchAction = "none";
// les chemins entre deux escales : on les glisse devant l'escale qu'ils préparent ; la transition de l'escale d'avant mène au chemin
for (const { avant, c, suite } of CHEMINS) {
  const i = NIVEAUX.findIndex(n => n.sorte === avant), prec = NIVEAUX[i - 1];
  c.transition = suite || prec.transition; prec.transition = c.arrivee;
  NIVEAUX.splice(i, 0, c);
}
// la numérotation des escales (les chemins comptent comme des escales ; un niveau marqué horsCompte, non)
{ let num = 0; NIVEAUX.forEach(n => { if (!n.horsCompte) n.titre = `Escale ${++num}`; }); }
// les décors, rangés par sorte
const DECORS = { chemin: decorChemin, grotte: decorGrotte, passerelle: decorPasserelle, runes: decorRunes, boules: decorBoules, bifrost: decorBifrost };
NIVEAUX.forEach(n => { n.dessiner = (P, t) => DECORS[n.sorte](P, t); });
