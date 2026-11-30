// ============================================================
//  Le crapaud et le corbeau d'Odin : la saga du Nord — LES ESCALES   (blocs : [x, y, largeur, hauteur] ; le crapaud fait 12 × 10)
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
// une marche, une planche… apparaît sous le crapaud : il est posé dessus, pas coincé dedans
function degager(b) { if (recouvre(boiteHeros(), b)) { heros.y = b.y - HH; heros.vy = 0; } }
const anime = (v, cible, vitesse = .04) => v < cible ? Math.min(cible, v + vitesse) : Math.max(cible, v - vitesse);
const enAttente = () => gardien.etat === "attend";

// ============================================================
//  ESCALE 1 — LE CHANTIER DE BIRKA (les fractions)
// ============================================================
// le râtelier : où sont les boucliers, et lequel est sous le pointeur
const RACK = { x0: 72, x1: 222, y0: 40, y1: 128 };
function positionsBoucliers(R) {
  const rows = Math.ceil(R.n / R.cols), pw = (RACK.x1 - RACK.x0) / R.cols, ph = (RACK.y1 - RACK.y0) / rows, r = Math.min(pw, ph) * .44;
  return Array.from({ length: R.n }, (_, i) => ({ x: RACK.x0 + pw * (i % R.cols + .5), y: RACK.y0 + ph * (Math.floor(i / R.cols) + .5), r }));
}
function bouclierBois(x, y, r, couleur, t, k) {
  ctx.fillStyle = "rgba(0,0,0,.3)"; rond(x + r * .12, y + r * .14, r);
  if (couleur) { ctx.fillStyle = couleur === "rouge" ? "#b8261e" : "#2f5d9e"; rond(x, y, r); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.7); ctx.lineTo(x, y); ctx.fill(); }
  else { const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, "#d8b07a"); g.addColorStop(1, "#9a6a3a"); ctx.fillStyle = g; rond(x, y, r); ctx.strokeStyle = "rgba(90,55,25,.55)"; ctx.lineWidth = r * .06; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x + j * r * .38, y - Math.sqrt(Math.max(0, r * r - (j * r * .38) ** 2))); ctx.lineTo(x + j * r * .38, y + Math.sqrt(Math.max(0, r * r - (j * r * .38) ** 2))); ctx.stroke(); } }
  ctx.strokeStyle = "#3a2616"; ctx.lineWidth = r * .14; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const gb = ctx.createRadialGradient(x - r * .1, y - r * .1, 0, x, y, r * .32); gb.addColorStop(0, "#e8eef2"); gb.addColorStop(1, "#6a7278"); ctx.fillStyle = gb; rond(x, y, r * .3);
}
function decorChantier(P, t) {
  fjord("chantier", { moment: "jour", horizon: 122, neige: .7, foret: true, cascades: [31, 36], graine: 3 }, t);
  rayons(t, "jour", .05); eauVivante(122, 150, t, "jour"); brumeVivante(122, t, "jour", .18); goelands(t, 3, 28);
  // le village de Birka, au bord de l'eau, à gauche
  ctx.fillStyle = "#4a6236"; ctx.beginPath(); ctx.moveTo(0, 120); ctx.quadraticCurveTo(40, 118, 74, 126); ctx.lineTo(74, 130); ctx.lineTo(0, 130); ctx.closePath(); ctx.fill();
  for (const [x, w] of [[4, 18], [26, 15], [44, 16]]) maisonLongue(x, 126, w, 13, { t });
  // à l'arrière-plan : le Grand Serpent au ponton ; il reçoit ses boucliers peints à chaque bonne réponse
  trait([[168, 133], [240, 133]], BOIS_F, 1.6); for (const x of [172, 188, 204, 220, 236]) trait([[x, 133], [x, 139]], BOIS_F, .8);
  drakkar(200 + P.depart * 90, 137, 1.15, t, { rames: P.depart ? 8 : 0, gonfle: .3 + P.depart * .6, roulis: .012, nbBoucliers: Math.max(2, Math.round(P.boucliersPoses)), boucliers: P.boucliersPoses > .3 });
  // le sol du chantier
  ctx.fillStyle = degrade(150, 180, "#7a5a36", "#4a321c"); ctx.fillRect(0, 150, 240, 30);
  for (let k = 0; k < 30; k++) { ctx.fillStyle = "rgba(230,200,140,.5)"; ctx.fillRect(bruit(k) * 240, 152 + bruit(k + 4) * 26, 2, .6); }
  // le râtelier et ses boucliers
  const R = P.rack;
  if (R) {
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(RACK.x0 - 6, 150, RACK.x1 - RACK.x0 + 12, 2);
    for (const x of [RACK.x0 - 4, RACK.x1 + 4]) { ctx.fillStyle = "#4a2e17"; ctx.fillRect(x - 2, RACK.y0 - 6, 4, 156 - RACK.y0); ctx.fillStyle = "rgba(255,220,170,.15)"; ctx.fillRect(x - 2, RACK.y0 - 6, 1, 156 - RACK.y0); }
    const rows = Math.ceil(R.n / R.cols), ph = (RACK.y1 - RACK.y0) / rows;
    for (let j = 0; j <= rows; j++) { const y = RACK.y0 + ph * j - (j === rows ? 0 : 0); ctx.fillStyle = "#5a3a1e"; ctx.fillRect(RACK.x0 - 6, y - 1.2, RACK.x1 - RACK.x0 + 12, 2.4); }
    const pos = positionsBoucliers(R);
    pos.forEach((p, i) => bouclierBois(p.x, p.y, p.r, R.couleurs[i], t, i));
    if (P.eclat > 0) eclats((RACK.x0 + RACK.x1) / 2, (RACK.y0 + RACK.y1) / 2, t, 18, 50);
  }
  sapin(60, 150, 20); sapin(66, 150, 14);
  // Njörd, à travers son idole
  halo(32, 128, 18, t, enAttente());
  idoleBois(32, 151, 1.55, t, { dieu: "njord", parle: question || suiteEnAttente ? 1 : enAttente() ? .5 : 0 });
  brancheSapin(-6, -2, 70, .32, 1);
}
// peindre un bouclier : un clic dessus
// peindre les boucliers : un clic sur l'un d'eux ; en glissant, le pinceau continue (ou la gomme, si on a commencé sur un bouclier peint)
let pinceau = null;
function clicChantier(x, y, P, glisse) {
  if (!P.rack || !P.rack.peindre || !question || !question.peindre || suiteEnAttente) return;
  const pos = positionsBoucliers(P.rack), i = pos.findIndex(p => Math.hypot(p.x - x, p.y - y) <= p.r * 1.1);
  if (i < 0) return;
  if (!glisse) pinceau = P.rack.couleurs[i] ? null : "rouge";
  if (P.rack.couleurs[i] === pinceau) return;
  P.rack.couleurs[i] = pinceau; son(pinceau ? "pion" : "bois"); afficherQuestion();
}

// ============================================================
//  ESCALE 2 — LA MER DU NORD (les angles et les caps) — vue de dessus
// ============================================================
const ROSE = { x: 120, y: 92, r: 62 };
const radCap = c => c * Math.PI / 180;
// Jörmungandr, vu de dessus, fait le tour du drakkar : son long corps ondule sous l'eau, ses anneaux crèvent la surface
// dans l'écume ; monte (0 à 1) : à chaque erreur, sa tête se dresse hors de l'eau, gueule ouverte
const AVANCE = 70;          // la durée d'une avancée du drakkar, après une manœuvre juste
function serpentDessus(t, P) {
  if (P.serpPres <= 0) return;
  const monte = P.serpent, N = 110, pts = [];
  for (let k = 0; k <= N; k++) { const a = P.serpAng + k / N * Math.PI * 1.6, r = 78 + Math.sin(k * .22 + t / 16) * 5; pts.push([ROSE.x + Math.cos(a) * r * 1.32, ROSE.y + Math.sin(a) * r * .98]); }
  // quand il attaque, sa tête plonge vers la proue du drakkar
  if (monte > 0) { const b = radCap(P.capAff) - Math.PI / 2, cible = [ROSE.x + P.dx + Math.cos(b) * 20, ROSE.y + P.dy + Math.sin(b) * 20];
    for (let k = N - 16; k <= N; k++) { const w = lisse((k - (N - 16)) / 16) * monte * .75; pts[k] = [pts[k][0] + (cible[0] - pts[k][0]) * w, pts[k][1] + (cible[1] - pts[k][1]) * w]; } }
  // l'épaisseur : fine à la queue, large au milieu, l'encolure un peu plus mince ; plus grosse quand il monte
  const ep = k => { const u = k / N; return (1.2 + 6.2 * Math.sin(Math.min(1, u * 1.15) * Math.PI * .5) * (u > .9 ? 1 - (u - .9) * 2.2 : 1)) * (1 + monte * .25); };
  const tang = k => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const bord = (k, c) => { const [tx, ty] = tang(k), e = ep(k) * c; return [pts[k][0] - ty * e, pts[k][1] + tx * e]; };
  const corps = (k0, k1) => { ctx.beginPath(); for (let k = k0; k <= k1; k++) { const [x, y] = bord(k, 1); k === k0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } for (let k = k1; k >= k0; k--) { const [x, y] = bord(k, -1); ctx.lineTo(x, y); } ctx.closePath(); };
  // hors de l'eau : des anneaux qui ondulent ; plus il monte, plus il sort
  const dehors = k => Math.sin(k * .3 - t / 10) + monte * 1.2 - .7 + (k > N - 14 ? monte * 3 : 0) > 0;
  // 1) le corps sous l'eau : une ombre sombre et floue
  ctx.save(); ctx.filter = "blur(1.5px)"; ctx.globalAlpha = .55; ctx.fillStyle = "#0c2a2a"; corps(0, N); ctx.fill(); ctx.restore();
  // 2) les parties hors de l'eau, une à une
  const morceaux = []; let deb = null;
  for (let k = 0; k <= N; k++) { if (dehors(k) && deb === null) deb = k; if ((!dehors(k) || k === N) && deb !== null) { morceaux.push([deb, dehors(k) ? k : k - 1]); deb = null; } }
  for (const [k0, k1] of morceaux) {
    if (k1 - k0 < 2) continue;
    // l'ombre portée sur l'eau, puis le dos
    ctx.save(); ctx.translate(2.4, 2.8); ctx.fillStyle = "rgba(5,20,30,.4)"; corps(k0, k1); ctx.fill(); ctx.restore();
    corps(k0, k1); ctx.save(); ctx.clip();
    const [mx, my] = pts[Math.round((k0 + k1) / 2)], g = ctx.createRadialGradient(mx - 4, my - 4, 1, mx, my, 40); g.addColorStop(0, "#5f9a6a"); g.addColorStop(.6, "#2f6a4a"); g.addColorStop(1, "#173a2e"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
    // les écailles : des petites rangées en écaille de poisson, plus claires sur le haut du dos
    for (let k = k0; k <= k1; k += 1.5) { const kk = Math.floor(k), [tx, ty] = tang(kk), e = ep(kk);
      for (const c of [-.55, 0, .55]) { const x = pts[kk][0] - ty * e * c + tx * (k - kk) * 2, y = pts[kk][1] + tx * e * c + ty * (k - kk) * 2;
        ctx.strokeStyle = c ? "rgba(10,30,20,.45)" : "rgba(160,220,170,.35)"; ctx.lineWidth = .35; ctx.beginPath(); ctx.arc(x, y, e * .33, Math.atan2(ty, tx) + Math.PI * .5, Math.atan2(ty, tx) + Math.PI * 1.5); ctx.stroke(); } }
    // un reflet de lumière le long du dos
    ctx.strokeStyle = "rgba(220,255,220,.18)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = k0; k <= k1; k++) { const [x, y] = bord(k, -.35); k === k0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(8,25,20,.8)"; ctx.lineWidth = .5; corps(k0, k1); ctx.stroke();
    // la crête : des piquants sur le milieu du dos, tournés vers la queue
    for (let k = k0 + 1; k < k1 - 1; k += 2.2) { const kk = Math.round(k), [tx, ty] = tang(kk), [x, y] = pts[kk], e = ep(kk) * .45;
      poly([[x + tx * e * .6, y + ty * e * .6], [x - tx * e * 1.6 - ty * e * .5, y - ty * e * 1.6 + tx * e * .5], [x - tx * e * .4, y - ty * e * .4]], "#c8b060"); }
    // l'écume là où il crève la surface
    for (const k of [k0, k1]) { if (k === N) continue; const [x, y] = pts[k], e = ep(k);
      for (let j = 0; j < 7; j++) { const b = j * .9 + k, d = e * (.6 + .7 * bruit(j + k)), r = e * (.35 + .25 * bruit(j * 3 + k)) * (1 + .15 * Math.sin(t / 6 + j));
        const g2 = ctx.createRadialGradient(x + Math.cos(b) * d, y + Math.sin(b) * d, 0, x + Math.cos(b) * d, y + Math.sin(b) * d, r); g2.addColorStop(0, "rgba(240,250,255,.55)"); g2.addColorStop(1, "rgba(240,250,255,0)"); ctx.fillStyle = g2; rond(x + Math.cos(b) * d, y + Math.sin(b) * d, r); }
      for (let j = 0; j < 5; j++) { ctx.fillStyle = "rgba(240,250,255,.7)"; rond(x + Math.cos(j * 1.3 + t / 9) * e * 1.6, y + Math.sin(j * 1.3 + t / 9) * e * 1.2, .35 + bruit(j) * .3); } }
  }
  // 3) la tête : sous l'eau, une ombre ; quand il attaque, elle se dresse, grossit (elle approche), gueule ouverte
  const [hx, hy] = pts[N], [tx, ty] = tang(N - 2), a = Math.atan2(ty, tx), s = 1 + monte * .55;
  if (monte < .15) { ctx.save(); ctx.filter = "blur(1.5px)"; ctx.globalAlpha = .55; ctx.translate(hx, hy); ctx.rotate(a); ctx.fillStyle = "#0c2a2a"; ovale(4, 0, 9, 5.6); ctx.restore(); return; }
  // la gerbe d'eau autour du cou
  for (let j = 0; j < 14; j++) { const b = j / 14 * Math.PI * 2, d = 7 + monte * 8 + Math.sin(t / 3 + j) * 1.5; ctx.fillStyle = `rgba(235,248,255,${.5 * monte})`; rond(hx + Math.cos(b) * d, hy + Math.sin(b) * d * .8, .7 + bruit(j) * .8); }
  { const g3 = ctx.createRadialGradient(hx, hy, 2, hx, hy, 12 + monte * 6); g3.addColorStop(0, "rgba(240,250,255,0)"); g3.addColorStop(.7, `rgba(240,250,255,${.4 * monte})`); g3.addColorStop(1, "rgba(240,250,255,0)"); ctx.fillStyle = g3; rond(hx, hy, 12 + monte * 6); }
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.fillStyle = "rgba(5,20,30,.35)"; ctx.save(); ctx.translate(4 + monte * 6, 4 + monte * 6); ctx.scale(s, s); ovale(8, 0, 12, 7); ctx.restore();     // son ombre sur l'eau, d'autant plus loin qu'il est haut
  ctx.scale(s, s);
  const ouvre = Math.max(0, monte - .4) * 1.6 * (1 + .15 * Math.sin(t / 3));
  // la mâchoire du bas (on la voit quand la gueule s'ouvre), la langue fourchue
  if (ouvre > 0) { ctx.fillStyle = "#6a1020"; ctx.beginPath(); ctx.moveTo(2, -4); ctx.quadraticCurveTo(14, -5 - ouvre * 2, 19 + ouvre * 2, -1); ctx.lineTo(19 + ouvre * 2, 1); ctx.quadraticCurveTo(14, 5 + ouvre * 2, 2, 4); ctx.closePath(); ctx.fill();
    trait([[8, 0], [20 + ouvre * 4, 0], [22 + ouvre * 4, -1.6]], "#d83048", .6); trait([[20 + ouvre * 4, 0], [22 + ouvre * 4, 1.6]], "#d83048", .6);
    for (const c of [-1, 1]) for (let k = 0; k < 4; k++) poly([[10 + k * 2.4, c * (4.2 + ouvre * .6)], [11 + k * 2.4, c * (2.6 + ouvre * .2)], [12 + k * 2.4, c * (4 + ouvre * .6)]], "#f4f0e0"); }
  // le crâne : large derrière, effilé vers le museau, en deux moitiés qui s'écartent quand il ouvre la gueule
  const gt = ctx.createLinearGradient(0, -7, 0, 7); gt.addColorStop(0, "#2a5a40"); gt.addColorStop(.5, "#5a9a64"); gt.addColorStop(1, "#2a5a40");
  for (const c of [-1, 1]) { ctx.save(); ctx.translate(0, c * ouvre * .9); ctx.rotate(c * ouvre * .05);
    ctx.fillStyle = gt; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-1, c * 7.4, 6, c * 7); ctx.quadraticCurveTo(14, c * 5.4, 20, c * 1.6); ctx.quadraticCurveTo(21, c * .4, 20, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(8,25,20,.7)"; ctx.lineWidth = .4; ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.strokeStyle = "rgba(10,30,20,.4)"; ctx.lineWidth = .3; ctx.beginPath(); ctx.arc(2 + k * 2.8, c * (3.6 - k * .35), 1.3, 0, Math.PI * 2); ctx.stroke(); }
    // l'arcade sourcilière, l'œil jaune à pupille fendue, la narine
    ctx.fillStyle = "#1e4430"; ovale(6.5, c * 4.8, 3.4, 1.8, c * -.2);
    ctx.fillStyle = "#ffd84a"; ovale(7, c * 5.6, 1.9, 1.3); ctx.fillStyle = NOIR; ovale(7.2, c * 5.6, .35, 1.1); ctx.fillStyle = "rgba(255,255,255,.7)"; rond(6.6, c * 5.2, .3);
    ctx.fillStyle = "#0e2418"; ovale(18, c * 1.4, .7, .4);
    ctx.restore(); }
  // les cornes, vers l'arrière, et la crête du crâne
  for (const c of [-1, 1]) poly([[0, c * 4.6], [-9, c * 8.4], [-1.4, c * 2.2]], "#d8c070");
  for (let k = 0; k < 3; k++) poly([[1 - k * 3, 0], [-2.6 - k * 3, -1.4], [-2.6 - k * 3, 1.4]], "#c8b060");
  ctx.restore();
}
// la traversée jusqu'au fjord, vue à hauteur de crapaud : la vue de dessus se fond (fin 40 → 70), puis le drakkar file
// sur la mer, le soir tombe, et la côte du fjord arrive avec la caverne et la pierre runique (accostage vers la fin)
const FIN_MER = { fondu: 40, cote: 55, arrivee: 220, total: 270 };
// les anneaux de Jörmungandr vus de côté : des arches écailleuses qui sortent de la mer et y replongent, crête dorée, écume
// (enfonce : 0 = bien sortis, 1 = disparus sous l'eau)
function anneauxCote(x0, n, y, t, s, sortie = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, y + .5); ctx.clip();
  for (let k = 0; k < n; k++) {
    const x = x0 + k * 30 * s, R = (9 + 1.5 * Math.sin(t / 18 + k)) * s, h = R * (.25 + .75 * sortie) * (1 + .1 * Math.sin(t / 11 + k * 2)), ep = 3.6 * s;
    const arche = (r, c) => { ctx.beginPath(); ctx.ellipse(x, y, r, h * r / R, 0, Math.PI, 0); ctx.strokeStyle = c; ctx.stroke(); };
    ctx.lineCap = "butt";
    ctx.lineWidth = ep + 1.2; arche(R, "#0e2a20");
    const g = ctx.createLinearGradient(0, y - h - ep, 0, y); g.addColorStop(0, "#6aa874"); g.addColorStop(.5, "#2f6a4a"); g.addColorStop(1, "#173a2e");
    ctx.lineWidth = ep; arche(R, g);
    // les écailles et le reflet du dos
    for (let j = 1; j < 10; j++) { const b = Math.PI + j / 10 * Math.PI, px = x + Math.cos(b) * R, py = y + Math.sin(b) * h; ctx.strokeStyle = "rgba(10,30,20,.5)"; ctx.lineWidth = .3; ctx.beginPath(); ctx.arc(px, py, ep * .3, b - 1.2, b + 1.2); ctx.stroke(); }
    ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(x, y, R + ep * .25, (h + ep * .25), 0, Math.PI * 1.15, Math.PI * 1.6); ctx.strokeStyle = "rgba(220,255,220,.3)"; ctx.stroke();
    // la crête : des piquants dorés sur le dessus de l'arche
    for (let j = 2; j < 9; j++) { const b = Math.PI + j / 10 * Math.PI, nx = Math.cos(b), ny = Math.sin(b) * h / R, px = x + nx * (R + ep * .4), py = y + ny * (R + ep * .4) * h / R / (h / R || 1);
      const qx = x + Math.cos(b) * (R + ep * .4), qy = y + Math.sin(b) * (h + ep * .4); poly([[qx - 1 * s, qy], [qx + Math.cos(b - .4) * 3 * s, qy + Math.sin(b - .4) * 3 * s], [qx + 1 * s, qy]], "#d8c070"); }
    // l'écume aux deux bouts, là où l'arche crève la surface
    for (const c of [-1, 1]) for (let j = 0; j < 4; j++) { const fx = x + c * R + (bruit(j + k) - .5) * 5 * s, g2 = ctx.createRadialGradient(fx, y, 0, fx, y, 3 * s); g2.addColorStop(0, `rgba(240,250,255,${.6 * sortie})`); g2.addColorStop(1, "rgba(240,250,255,0)"); ctx.fillStyle = g2; ovale(fx, y - .5, 3.4 * s, 1.6 * s); }
  }
  ctx.restore();
  // les reflets tremblés dans l'eau
  ctx.globalAlpha = .18 * sortie; for (let k = 0; k < n; k++) { const x = x0 + k * 30 * s; ctx.fillStyle = "#2f6a4a"; for (let j = 0; j < 4; j++) ctx.fillRect(x - 9 * s + Math.sin(t / 7 + j) * 1.5, y + 1.5 + j * 2.2, 18 * s - j * 3, 1); } ctx.globalAlpha = 1;
}
function decorTraversee(P, t) {
  const u = Math.max(0, (P.fin - FIN_MER.cote) / (FIN_MER.total - FIN_MER.cote)), nuit = lisse(Math.min(1, u * 1.3));
  const vit = 1 - lisse(Math.max(0, (u - .7) / .3)), x = (P.fin - FIN_MER.cote) * 2.2 - Math.max(0, P.fin - FIN_MER.arrivee) * 1.1;
  // le ciel du soir qui devient la nuit, les étoiles, puis les aurores
  ctx.fillStyle = degrade(0, 124, melange("5f98c6", "02061a", nuit), melange("aacde4", "0a1838", nuit), melange("f4d8b0", "1a3858", nuit)); ctx.fillRect(0, 0, L, 124);
  if (nuit > .3) { ctx.globalAlpha = (nuit - .3) / .7; etoiles(t, 50, 90); ctx.globalAlpha = 1; }
  if (nuit > .6) aurore(t, 6, 46, (nuit - .6) * 2.5);
  ctx.fillStyle = `rgba(255,236,200,${.9 * (1 - nuit)})`; rond(200, 36 + nuit * 70, 8);
  // deux rangées de montagnes enneigées qui défilent lentement
  const rangee = (vitesse, base, amp, coul, g) => {
    ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(0, 124);
    for (let px = 0; px <= L; px += 4) { const w = px + x * vitesse; ctx.lineTo(px, base - amp * (.5 + .3 * Math.sin(w * .021 + g) + .2 * Math.sin(w * .057 + g * 2) + .15 * bruit(Math.floor(w / 9) + g))); }
    ctx.lineTo(L, 124); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(250,250,255,${.5 - .3 * nuit})`; ctx.lineWidth = 1; ctx.beginPath();
    for (let px = 0; px <= L; px += 4) { const w = px + x * vitesse; ctx.lineTo(px, base - amp * (.5 + .3 * Math.sin(w * .021 + g) + .2 * Math.sin(w * .057 + g * 2) + .15 * bruit(Math.floor(w / 9) + g)) + 1); } ctx.stroke();
  };
  rangee(.12, 112, 56, melange("8a9ab8", "1e2a44", nuit), 1);
  rangee(.3, 122, 30, melange("5a6a82", "141e32", nuit), 5);
  // la mer
  ctx.fillStyle = degrade(122, 180, melange("3a6a8e", "0e2236", nuit), melange("1a3a52", "060e1a", nuit)); ctx.fillRect(0, 122, L, 58);
  for (let k = 0; k < 40; k++) { const px = ((bruit(k) * 300 - x * (.6 + bruit(k + 3))) % 260 + 260) % 260 - 10, py = 126 + bruit(k + 5) * 52; ctx.strokeStyle = `rgba(220,235,255,${.25 + .1 * Math.sin(t / 9 + k)})`; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 4, py - 1.4, px + 8, py); ctx.stroke(); }
  if (nuit > .6) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(110,255,200,${(nuit - .6) * .15})`; ctx.fillRect(0, 124, L, 30); ctx.restore(); }
  // la côte du fjord qui arrive par la droite : la falaise, l'entrée de la caverne, la pierre runique qui luit
  const cx = 250 - lisse(Math.max(0, Math.min(1, (u - .45) / .55))) * 110;
  if (cx < 250) {
    const falaise = () => { ctx.beginPath(); ctx.moveTo(cx - 4, 134); ctx.lineTo(cx + 8, 127); ctx.lineTo(cx + 20, 112); ctx.lineTo(cx + 30, 72); ctx.lineTo(cx + 48, 34); ctx.lineTo(cx + 70, 26); ctx.lineTo(cx + 130, 20); ctx.lineTo(cx + 130, 134); ctx.closePath(); };
    // son reflet dans la mer, puis la falaise, une arête enneigée, la rive de rochers, l'entrée de la caverne
    ctx.save(); ctx.translate(0, 268); ctx.scale(1, -1); ctx.globalAlpha = .25; ctx.fillStyle = melange("4a5262", "161a24", nuit); falaise(); ctx.fill(); ctx.restore();
    ctx.fillStyle = melange("4a5262", "161a24", nuit); falaise(); ctx.fill();
    trait([[cx + 30, 72], [cx + 48, 34], [cx + 70, 26], [cx + 130, 20]], `rgba(240,246,252,${.45 - .2 * nuit})`, 1.4);
    for (let k = 0; k < 9; k++) { ctx.fillStyle = melange("5a6270", "1e2430", nuit); ovale(cx + 2 + k * 14 + bruit(k) * 4, 133, 5 + bruit(k + 2) * 3, 2.2); }
    ctx.fillStyle = melange("2a3040", "06080c", nuit); ctx.beginPath(); ctx.moveTo(cx + 64, 132); ctx.lineTo(cx + 64, 116); ctx.quadraticCurveTo(cx + 76, 102, cx + 88, 116); ctx.lineTo(cx + 88, 132); ctx.closePath(); ctx.fill();
    // la pierre runique, sur la rive : ses runes luisent dans la nuit
    ctx.fillStyle = melange("8a8d88", "3c4456", nuit); ctx.beginPath(); ctx.moveTo(cx + 34, 132); ctx.quadraticCurveTo(cx + 32, 108, cx + 40, 104); ctx.quadraticCurveTo(cx + 48, 106, cx + 46, 132); ctx.closePath(); ctx.fill();
    if (nuit > .4) { ctx.save(); ctx.shadowColor = "rgba(140,255,215,.9)"; ctx.shadowBlur = 4 * echelle; for (let k = 0; k < 3; k++) rune(k * 5 + 2, cx + 37 + (k % 2) * 3, 108 + k * 6, 4, `rgba(140,255,215,${(nuit - .4) * 1.6})`, .5); ctx.restore(); }
  }
  // le drakkar, le crapaud à bord ; il ralentit en arrivant
  const dy = Math.sin(t / 12) * 1.2 * (.4 + vit * .6);
  drakkar(96, 140 + dy, 1.6, t, { rames: 8, gonfle: .4 + .5 * vit, roulis: .02 + .02 * vit });
  dessinerCrapaud({ x: 87, y: 127 + dy - HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t);
  // l'écume de l'étrave, tant qu'il avance
  for (let k = 0; k < 8; k++) { const px = 120 - ((t * 2 + k * 9) % 70), a = vit * (1 - ((t * 2 + k * 9) % 70) / 70); ctx.fillStyle = `rgba(235,248,255,${.5 * a})`; ovale(px, 141 + (k % 2) * 2, 3, .8); }
}
function decorMer(P, t) {
  if (P.fin > FIN_MER.cote) { decorTraversee(P, t); if (P.fin < FIN_MER.cote + 20) { ctx.fillStyle = `rgba(250,248,240,${1 - (P.fin - FIN_MER.cote) / 20})`; ctx.fillRect(0, 0, L, H); } return; }
  ctx.fillStyle = degrade(0, H, "#2b5d7e", "#163a52"); ctx.fillRect(0, 0, L, H);
  const mod = (v, m) => ((v % m) + m) % m;
  ctx.strokeStyle = "rgba(200,230,255,.18)"; ctx.lineWidth = .5;
  for (let k = 0; k < 50; k++) { const x = mod(bruit(k) * L + t * .2 - P.merX, L + 20) - 10, y = mod(bruit(k + 7) * H - P.merY, H + 10) - 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 1.2, x + 6, y); ctx.stroke(); }
  // des îlots et des écueils, au loin : ils défilent quand le drakkar avance
  for (let k = 0; k < 14; k++) {
    const x = mod(bruit(k + 31) * 520 - P.merX, 520) - 140, y = mod(bruit(k + 37) * 420 - P.merY, 420) - 120, r = 5 + bruit(k + 41) * 9;
    if (x < -30 || x > L + 30 || y < -30 || y > H + 30 || Math.hypot(x - ROSE.x, (y - ROSE.y) * 1.2) < ROSE.r + r + 6) continue;
    ctx.strokeStyle = `rgba(230,245,255,${.35 + .15 * Math.sin(t / 9 + k)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#5d6a52"; ovale(x, y, r, r * .75); ctx.fillStyle = "#7a8468"; ovale(x - r * .2, y - r * .15, r * .6, r * .4); ctx.fillStyle = NEIGE; ovale(x - r * .2, y - r * .25, r * .3, r * .18);
  }
  // le vent qui se lève derrière le drakkar après une manœuvre juste : des traînées qui filent vers la proue
  if (P.vent > .02) { const a = radCap(P.cap); for (let k = 0; k < 14; k++) { const u = mod(t * 3 + k * 37, 160) - 80, lx = (bruit(k + 3) - .5) * 160, x = ROSE.x + Math.sin(a) * u + Math.cos(a) * lx, y = ROSE.y - Math.cos(a) * u + Math.sin(a) * lx;
    trait([[x, y], [x - Math.sin(a) * 12, y + Math.cos(a) * 12]], `rgba(255,255,255,${.35 * P.vent})`, .6); } }
  // la rose des vents, tracée sur l'eau
  const R = ROSE;
  ctx.strokeStyle = "rgba(255,240,200,.45)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.arc(R.x, R.y, R.r, 0, Math.PI * 2); ctx.stroke();
  for (let c = 0; c < 360; c += 15) {
    const a = radCap(c), fort = c % 90 === 0, moyen = c % 45 === 0, l = fort ? 7 : moyen ? 5 : 3;
    trait([[R.x + Math.sin(a) * R.r, R.y - Math.cos(a) * R.r], [R.x + Math.sin(a) * (R.r - l), R.y - Math.cos(a) * (R.r - l)]], fort ? OR_C : "rgba(255,240,200,.6)", fort ? .9 : .5);
  }
  // l'éventail doré : ce que le drakkar a déjà tourné depuis son cap de départ (plusieurs tours se superposent)
  const q = question || (suiteEnAttente && questionCorrigee);
  if (q && q.tour) {
    const a0 = radCap(P.capDepart) - Math.PI / 2, tours = P.tourneAff / 360;
    for (let k = 0; k < Math.ceil(Math.abs(tours) - 1e-6); k++) {
      const part = Math.min(1, Math.abs(tours) - k) * 2 * Math.PI * Math.sign(tours);
      ctx.fillStyle = `rgba(255,206,90,${.45 + .15 * k})`; ctx.beginPath(); ctx.moveTo(R.x, R.y); ctx.arc(R.x, R.y, R.r - 3 - k * 6, a0, a0 + part, part < 0); ctx.closePath(); ctx.fill();
    }
    // le rayon du cap de départ, seul repère : pas de partage en parts égales (sinon on compte les parts au lieu de calculer l'angle)
    { const a = radCap(P.capDepart); trait([[R.x, R.y], [R.x + Math.sin(a) * R.r, R.y - Math.cos(a) * R.r]], OR_C, .9); }
    // la graduation du rapporteur : 0° sur le rayon de départ, puis les angles dans le sens de la rotation
    const c0 = radCap(P.capDepart), sensG = P.tourne ? Math.sign(P.tourne) : q.sens, pasG = 90;      // la même graduation pour toutes les questions : elle ne trahit pas la fraction
    for (let g = 0; g < 360; g += 15) { const a = c0 + sensG * radCap(g), l = g % pasG === 0 ? 4 : 2; trait([[R.x + Math.sin(a) * (R.r - 1), R.y - Math.cos(a) * (R.r - 1)], [R.x + Math.sin(a) * (R.r - 1 - l), R.y - Math.cos(a) * (R.r - 1 - l)]], "rgba(255,244,210,.9)", g % pasG === 0 ? .7 : .4); }
    // seulement deux nombres sur le bord : 0° au départ, et l'angle atteint, au bout de l'éventail
    texte("0°", R.x + Math.sin(c0) * (R.r - 10), R.y - Math.cos(c0) * (R.r - 10), { taille: 5, couleur: "#fff4d0", contour: "#163a52" });
    const ang = Math.round(Math.abs(P.tourne));
    if (ang && ang % 360) { const a = c0 + radCap(P.tourneAff); trait([[R.x + Math.sin(a) * (R.r - 1), R.y - Math.cos(a) * (R.r - 1)], [R.x + Math.sin(a) * (R.r - 7), R.y - Math.cos(a) * (R.r - 7)]], "#fff4d0", 1); texte(`${ang}°`, R.x + Math.sin(a) * (R.r - 13), R.y - Math.cos(a) * (R.r - 13), { taille: 5.5, couleur: "#fff4d0", contour: "#5a3a10" }); }
    else if (ang) texte(`${ang}°`, R.x + Math.sin(c0) * (R.r - 18), R.y - Math.cos(c0) * (R.r - 18), { taille: 5.5, couleur: "#fff4d0", contour: "#5a3a10" });
    // la manœuvre attendue, montrée après une erreur
    if (suiteEnAttente && P.montre != null) { const a1 = radCap(P.capDepart) - Math.PI / 2, s = q.sens * q.angle * Math.PI / 180; ctx.strokeStyle = "#7dff9a"; ctx.lineWidth = 1.4; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.arc(R.x, R.y, R.r + 3, a1, a1 + s, s < 0); ctx.stroke(); ctx.setLineDash([]); }
  }
  for (const [c, s] of [[0, "N"], [90, "E"], [180, "S"], [270, "O"]]) texte(s, R.x + Math.sin(radCap(c)) * (R.r + 7), R.y - Math.cos(radCap(c)) * (R.r + 7), { taille: 7, couleur: OR_C, police: "Cinzel, Georgia, serif", contour: "#163a52" });
  // le drakkar, au centre (ou qui s'en va, à la fin)
  const a = radCap(P.capAff);
  trait([[R.x + P.dx, R.y + P.dy], [R.x + P.dx + Math.sin(a) * 50, R.y + P.dy - Math.cos(a) * 50]], "rgba(255,230,150,.55)", .7);
  const tangage = P.vague > 0 ? Math.sin(P.vague / 3) * .08 * P.vague / 40 : 0;
  drakkarDessus(R.x + P.dx, R.y + P.dy, a + tangage, 1.5, t);
  if (P.vague > 0) { const u = 1 - P.vague / 40, bx = R.x + P.dx + Math.sin(a) * 26, by = R.y + P.dy - Math.cos(a) * 26;
    for (let k = 0; k < 16; k++) { const b = a - Math.PI / 2 + (k / 15 - .5) * 2.4, d = 4 + u * 16 * (.6 + .4 * bruit(k)); ctx.fillStyle = `rgba(240,250,255,${.8 * (1 - u)})`; rond(bx + Math.cos(b) * d, by + Math.sin(b) * d, 1.2 + bruit(k + 3) * 1.4); }
    ctx.strokeStyle = `rgba(240,250,255,${.7 * (1 - u)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bx, by, 6 + u * 18, a - Math.PI / 2 - 1.1, a - Math.PI / 2 + 1.1); ctx.stroke(); }
  // la pierre de soleil de Leif, en bas à droite : elle brille quand le cap est juste
  ctx.fillStyle = "rgba(22,19,15,.6)"; rond(222, 162, 12);
  ctx.fillStyle = `rgba(230,240,255,${.5 + .3 * Math.sin(t / 10) + P.eclat / 40})`; ovale(222, 162, 7, 5, .5);
  if (P.eclat > 0) eclats(222, 162, t, 12, 10);
  // une île et des phoques, au loin, à la fin
  if (P.fin) { ctx.globalAlpha = Math.min(1, P.fin / 60); ctx.fillStyle = "#5d6a52"; ovale(30, 30, 18, 8); ctx.fillStyle = NEIGE; ovale(30, 28, 8, 3); ctx.globalAlpha = 1; }
  if (P.fin > FIN_MER.fondu) { ctx.fillStyle = `rgba(250,248,240,${Math.min(1, (P.fin - FIN_MER.fondu) / (FIN_MER.cote - FIN_MER.fondu))})`; ctx.fillRect(0, 0, L, H); }
}
function toucheMer(e, P) {
  if (!question || !question.placer || suiteEnAttente) return false;
  const d = e.key === "ArrowLeft" ? -15 : e.key === "ArrowRight" ? 15 : 0;
  if (!d || Math.abs(P.tourne + d) > 720) return !!d;
  P.cap = (P.cap + d + 360) % 360; P.tourne += d; son("pion"); afficherQuestion(); return true;
  return false;
}

// ============================================================
//  ESCALE 3 — LA PIERRE RUNIQUE (les équations)
// ============================================================
const PORTE_RUNES = { x: 202, y: 70, w: 14, h: 80 };
// les blocs taillés de la porte (x0, y0, x1, y1), et le moment où chacun s'effondre
const BLOCS_PORTE = [[200, 60, 213, 92], [213, 60, 236, 92], [200, 92, 222, 111], [222, 92, 236, 111], [200, 111, 210, 130], [210, 111, 236, 130], [200, 130, 220, 150], [220, 130, 236, 150]];
const RETARD_BLOCS = [.05, 0, .15, .1, .25, .3, .42, .38];
function decorRunes(P, t) {
  fjord("runes-nuit", { moment: "nuit", horizon: 132, neige: .7, foret: true, cascades: [21], graine: 2, sansDroite: true,
    premierPlan: () => falaiseNord([[186, 150], [188, 96], [192, 40], [206, 14], [216, 0], [240, 0], [240, 150]], "nuit", 7) }, t, () => aurore(t, 4, 50, 1.1));
  eauVivante(132, 150, t, "nuit"); brumeVivante(132, t, "nuit", .18);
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
  crapaudNordique(108, 150, 1.3, t, { dieu: "urd" });
}

// ============================================================
//  ESCALE 5 — LE LAC GELÉ (les nombres décimaux)
// ============================================================
const BLOCS_GLACE = [104, 150, 196];
const TROU = { x0: 40, x1: 64 };
function toucheGlace(e2, P) {
  if (!question || !question.glisse || suiteEnAttente) return false;
  const F = P.fen;
  if (e2.key === "ArrowLeft" || e2.key === "ArrowRight") { const p = P.pos + (e2.key === "ArrowLeft" ? -F.pas : F.pas); if (p >= F.a && p <= F.a + 10 * F.pas) { P.pos = p; P.dir = e2.key === "ArrowLeft" ? -1 : 1; son("glisse"); } return true; }
  if ((e2.key === "ArrowDown" || e2.key === " ") && P.niveau < 2) { P.niveau++; P.fen = fenetreGlace(P.niveau, P.pos); P.zoom = 0; son("magie"); return true; }
  if (e2.key === "ArrowUp" && P.niveau > 0) { P.niveau--; P.fen = fenetreGlace(P.niveau, P.pos); P.zoom = 0; son("pion"); return true; }
  return false;
}
// la droite graduée du lac gelé : une fenêtre [a ; a + 10 × pas], en centièmes ; on zoome (pas = 100, 10, puis 1)
const DROITE_GLACE = { x0: 22, x1: 218, y: 140 };
const xGlace = (v, F) => DROITE_GLACE.x0 + (v - F.a) / (10 * F.pas) * (DROITE_GLACE.x1 - DROITE_GLACE.x0);
const ecrire = c => nb(c / 100);                                  // un nombre en centièmes, écrit en décimal
function fenetreGlace(niveau, pos) { const pas = [100, 10, 1][niveau]; return { a: niveau ? Math.floor(Math.min(pos, 999) / (10 * pas)) * 10 * pas : 0, pas }; }
function decorGlace(P, t) {
  fjord("glace", { moment: "nuit", horizon: 128, neige: .9, foret: true, gele: true, graine: 4 }, t, () => aurore(t, 6, 50, 1.5 + P.aurore * 1.5));
  // le lac gelé, au premier plan
  ctx.fillStyle = degrade(128, 180, "rgba(170,200,225,.25)", "rgba(110,145,175,.85)"); ctx.fillRect(0, 128, 240, 52);
  ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = .35;
  for (let k = 0; k < 14; k++) { const x = bruit(k) * 240, y = 150 + bruit(k + 1) * 28; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y + 1); ctx.lineTo(x + 12, y - 1); ctx.stroke(); }
  // la droite graduée, gravée dans la glace : seules les extrémités de la fenêtre sont écrites
  const F = P.fenAff, D = DROITE_GLACE;
  ctx.fillStyle = "rgba(230,245,255,.18)"; ctx.fillRect(D.x0 - 6, D.y - 12, D.x1 - D.x0 + 12, 24);
  trait([[D.x0 - 4, D.y], [D.x1 + 4, D.y]], "rgba(240,250,255,.95)", 1);
  for (let k = 0; k <= 10; k++) { const x = D.x0 + k * (D.x1 - D.x0) / 10, l = k === 0 || k === 10 ? 7 : k === 5 ? 5 : 3.4; trait([[x, D.y - l], [x, D.y + l * .5]], "rgba(240,250,255,.95)", k % 5 ? .6 : .9); }
  const lab = { taille: 6.5, couleur: "#f4fbff", contour: "#1c3550" };
  if (P.niveau === 0 && P.zoom >= 1) for (let k = 0; k <= 10; k++) texte(String(k), D.x0 + k * (D.x1 - D.x0) / 10, D.y + 9, lab);
  else if (P.zoom >= 1) { texte(ecrire(P.fen.a), D.x0, D.y + 9, lab); texte(ecrire(P.fen.a + 10 * P.fen.pas), D.x1, D.y + 9, lab); }
  // l'effet de loupe pendant le zoom
  if (P.zoom < 1) { const u = P.zoom; ctx.strokeStyle = `rgba(220,240,255,${.8 * (1 - u)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(xGlace(P.pos, F), D.y, 10 + u * 120, 0, Math.PI * 2); ctx.stroke(); }
  // le trou de pêche (pour la question où l'on lit une abscisse)
  if (P.trou != null) { const x = xGlace(P.trou, F); if (x > D.x0 - 8 && x < D.x1 + 8) { ctx.fillStyle = "#0e2a42"; ovale(x, D.y + 3, 3.4, 1.6); ctx.fillStyle = "rgba(200,230,255,.6)"; ovale(x, D.y + 2.4, 3.4, .5); trait([[x, D.y - 10], [x, D.y - 2]], "#f4fbff", .5); poly([[x, D.y - 10], [x + 6, D.y - 8.5], [x, D.y - 7]], "#c8302e"); } }
  // la bonne position, montrée après une erreur
  if (P.montre != null) { const x = xGlace(P.montre, F); if (x > D.x0 - 8 && x < D.x1 + 8) { trait([[x, D.y - 14], [x, D.y + 2]], "#7dff9a", 1); poly([[x, D.y - 14], [x + 6, D.y - 12], [x, D.y - 10]], "#7dff9a"); } }
  // le crapaud qui glisse sur la droite
  const xc = xGlace(P.posAff, F);
  ctx.fillStyle = "rgba(255,255,255,.4)"; ovale(xc, D.y + 1, 7, 1.2);
  dessinerCrapaud({ x: xc - HW / 2, y: D.y - HH - .5, auSol: true, dir: P.dir, vx: 0, vy: 0 }, t);
  trait([[xc, D.y - 12], [xc, D.y + 3]], "rgba(255,220,120,.85)", .5);
  if (P.eclat > 0) eclats(xc, D.y - 6, t, 12, 12);
  flocons(t, 30, .2);
  crapaudNordique(120, 126, .75, t, { dieu: "skadi" });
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
const xStal = (P, k) => xRange(k);
const departChute = k => 10 + bruit(k * 5 + 1) * 14;
const piliersGrotte = (G, C) => G.liste.map((v, k) => k).filter(k => k !== G.p && C.t >= departChute(k) + 14).map(k => { const h = (BOUTS[k] - 12) * .45; return { x: xRange(k) - 4.4, y: 151 - h, w: 8.8, h }; });                          // chaque stalactite qui tombe a son petit retard
// dehors : au crépuscule, en haut du torrent gelé ; la cascade gelée cache la grotte. Foncer à droite mène à une fausse
// lueur (la glace est trop épaisse) ; le vrai passage est tout en haut : il faut monter par la gauche, de corniche en corniche
// à gauche, un éperon rocheux en marches ; de son surplomb part un pont de neige gelée jusqu'au haut de la cascade
const BLOCS_GROTTE = [[0, 150, 240, 30], [70, 132, 16, 18], [30, 106, 40, 44], [0, 80, 30, 70], [0, 0, 24, 50], [128, 128, 16, 22], [150, 112, 26, 38], [176, 70, 64, 80], [206, 0, 34, 44]];
const PONT_GROTTE = [[30, 55, 36, 6], [66, 54, 40, 5], [106, 58, 36, 5], [142, 62, 34, 5]];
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
  falaiseNord([[0, 0], [24, 0], [22, 30], [30, 50], [66, 54], [64, 61], [32, 63], [8, 66], [0, 68], [0, 80], [30, 80], [30, 106], [70, 106], [70, 150], [0, 150]], "aube", 9, { neige: .9 });
  ctx.fillStyle = "rgba(240,248,255,.92)"; for (const [x, y, w] of [[0, 79, 30], [30, 105, 40], [30, 53.5, 36]]) ctx.fillRect(x, y, w, 1.6);
  // les blocs de glace du torrent, et le tas de glace au pied de la cascade
  for (const i of [1, 5, 6]) { const [x, y, w, h] = BLOCS_GROTTE[i]; ctx.fillStyle = degrade(y, y + h, "#e8f4fc", "#9cc0dc", "#6a90b0"); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 3); ctx.quadraticCurveTo(x, y, x + 3, y); ctx.lineTo(x + w - 3, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 3); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x + 1, y, w - 2, 1.2); trait([[x + w * .3, y + 3], [x + w * .45, y + h * .5]], "rgba(255,255,255,.4)", .4); }
  // le pont de neige gelée : une arche qui s'appuie sur le surplomb et sur le haut de la cascade
  const dessus = [[60, 54.5], [86, 54], [106, 55.5], [126, 58], [146, 62], [162, 64.5], [178, 69]], dessous = [[178, 73], [160, 69], [130, 64], [104, 62.5], [80, 62], [62, 61]];
  ctx.fillStyle = degrade(52, 72, "#ffffff", "#b8d4ea", "#7fa4c4"); ctx.beginPath(); dessus.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); dessous.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  trait(dessus, "rgba(255,255,255,.95)", 1);
  for (let j = 0; j < 22; j++) { const x = 64 + j * 5.2, y = x < 104 ? 62 : x < 130 ? 62.5 + (x - 104) * .06 : 64 + (x - 130) * .18, h = 2 + bruit(j + 80) * 5; poly([[x - 1.2, y - .5], [x + 1.2, y - .5], [x, y + h]], "rgba(225,242,255,.85)"); }
  // il se glisse dans le passage
  if (P.vue === "entree") { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - P.entree / 22); dessinerCrapaud({ ...heros, x: heros.x + P.entree * .7, auSol: true, vx: 1, vy: 0 }, t); ctx.restore(); }
}
function decorGrotte(P, t) {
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
  ctx.save(); ctx.globalAlpha = .38 + .06 * Math.sin(t / 40); crapaudNordique(120, 132 + Math.sin(t / 50) * 3, 2.3, t, { dieu: "skadi" }); ctx.restore();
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
//  ESCALE 9 — LE MARCHÉ DE HEDEBY (la proportionnalité)
// ============================================================
const PALISSADE = { x: 206, y: 96, w: 10, h: 54 };
function decorMarche(P, t) {
  fjord("marche", { moment: "jour", horizon: 118, neige: .4, foret: true, cascades: [55], graine: 5, parois: 2 }, t);
  rayons(t, "jour", .04); eauVivante(118, 134, t, "jour"); goelands(t, 4, 30);
  for (const x of [70, 150, 196]) drakkar(x, 128, .38, t, { rames: 0, gonfle: .4, roulis: .03 });
  // le rempart de terre de Hedeby, au bord de l'eau
  ctx.fillStyle = "#6f8a4a"; ctx.beginPath(); ctx.moveTo(0, 132); ctx.quadraticCurveTo(120, 126, 240, 132); ctx.lineTo(240, 150); ctx.lineTo(0, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,200,.25)"; ctx.fillRect(0, 130, 240, .6);
  maisonLongue(164, 128, 34, 18, { t });
  // les étals : auvents rayés, fourrures, ambre, tonneaux
  for (const [x, c] of [[4, ROUGE], [56, BLEU]]) {
    ctx.fillStyle = BOIS_F; ctx.fillRect(x + 2, 122, 1.4, 28); ctx.fillRect(x + 34, 122, 1.4, 28);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? CREME : c; ctx.fillRect(x + k * 6, 118, 6, 6); }
    ctx.fillStyle = BOIS; ctx.fillRect(x, 138, 38, 3);
  }
  ctx.fillStyle = "#b07040"; ovale(14, 135, 6, 3); ctx.fillStyle = "#e0d4c0"; ovale(26, 135, 5, 2.6);
  for (let k = 0; k < 5; k++) { ctx.fillStyle = `hsl(${30 + k * 6},90%,${50 + k * 3}%)`; rond(62 + k * 4, 136, 1.4); }
  for (const x of [80, 86]) { ctx.fillStyle = "#7a4a22"; ctx.fillRect(x, 142, 5, 8); ctx.fillStyle = "#3a2616"; ctx.fillRect(x, 144, 5, .8); ctx.fillRect(x, 148, 5, .8); }
  // le sol : des planches posées sur la boue (les rues de Hedeby)
  ctx.fillStyle = degrade(150, 180, "#6b5236", "#3f2c1a"); ctx.fillRect(0, 150, 240, 30);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .4; for (let x = 0; x < 240; x += 8) { ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 156); ctx.stroke(); }
  // la balance de Freyja : à gauche les fourrures, à droite les lingots d'argent
  const bx = 146, by = 100, A = 24, inc = (1 - P.aff / 4) * .3;
  ctx.fillStyle = BOIS_F; ctx.fillRect(bx - 1.4, by, 2.8, 50); ctx.fillRect(bx - 7, 147, 14, 3);
  const [gx, gy] = [bx - A * Math.cos(inc), by + A * Math.sin(inc)], [dx, dy] = [bx + A * Math.cos(inc), by - A * Math.sin(inc)];
  trait([[gx, gy], [dx, dy]], "#c0a060", 1.4); ctx.fillStyle = OR; rond(bx, by, 1.6);
  for (const [x, y] of [[gx, gy], [dx, dy]]) { trait([[x, y], [x - 7, y + 16]], "#c0a060", .35); trait([[x, y], [x + 7, y + 16]], "#c0a060", .35); ctx.fillStyle = "#b8963a"; ovale(x, y + 16, 8, 1.8); }
  ctx.fillStyle = "#b07040"; ovale(gx, gy + 13.6, 6.6, 3); ctx.fillStyle = "#8a5a30"; ovale(gx + 1, gy + 11.4, 4.8, 2.4); ctx.fillStyle = "#e0d4c0"; ovale(gx - 2, gy + 10, 3, 1.6);
  for (let k = 0; k < Math.round(P.aff); k++) { const x = dx - 5.4 + (k % 2) * 5.6, y = dy + 12.6 - Math.floor(k / 2) * 2.4; ctx.fillStyle = "#d8dde2"; ctx.fillRect(x, y, 5, 2.2); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(x, y, 5, .5); }
  if (P.eclat > 0) eclats(dx, dy + 10, t, 12, 10);
  // Freyja, la déesse de l'or au bonnet de fourrure
  halo(108, 140, 16, t, enAttente());
  idoleBois(108, 151, 1.5, t, { dieu: "freyja", parle: question || suiteEnAttente ? 1 : enAttente() ? .5 : 0 });
  // la palissade et sa porte : elle s'ouvre quand la balance est en équilibre
  ctx.fillStyle = BOIS_F; for (let x = 216; x < 240; x += 5) { ctx.fillRect(x, 92, 4.4, 58); poly([[x, 92], [x + 2.2, 88], [x + 4.4, 92]], BOIS_F); }
  ctx.save(); ctx.translate(PALISSADE.x, 150);
  const ouv = P.porteAff;
  ctx.fillStyle = BOIS; ctx.fillRect(0, -54, PALISSADE.w * (1 - ouv * .85), 54);
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = .4; ctx.strokeRect(0, -54, PALISSADE.w * (1 - ouv * .85), 54);
  ctx.restore();
  ctx.fillStyle = BOIS_F; ctx.fillRect(204, 92, 2.4, 58);
}

// ============================================================
//  ESCALE 10 — LE HALL DU JARL : le hnefatafl (le repérage dans le plan)
// ============================================================
const TAFL = { x: 120, y: 90, c: 15 };              // le centre du plateau (l'origine) et la taille d'une case
const caseTafl = (a, b) => [TAFL.x + a * TAFL.c, TAFL.y - b * TAFL.c];
const ATTAQUANTS = [[-4, -1], [-4, 0], [-4, 1], [-3, 0], [4, -1], [4, 0], [4, 1], [3, 0], [-1, 4], [0, 4], [1, 4], [0, 3], [-1, -4], [0, -4], [1, -4], [0, -3]];
const occupe = (a, b) => ATTAQUANTS.some(([x, y]) => x === a && y === b) || (a === 0 && b === 0);
function caseLibre(sauf = []) { let a, b; do { a = entier(-3, 3); b = entier(-3, 3); } while (occupe(a, b) || a === 0 || b === 0 || sauf.some(([x, y]) => x === a && y === b)); return [a, b]; }
// l'arrivée devant la halle royale de Tyr, la nuit, sous l'aurore
const INTRO_HALL = 170;
function exterieurHalle(t, k) {
  fjord("halle", { moment: "nuit", horizon: 116, neige: .9, foret: true, graine: 14, cascades: [141] }, t, () => aurore(t, 4, 50, 1.3));
  eauVivante(116, 136, t, "nuit");
  ctx.fillStyle = degrade(134, 180, "#d8e4ee", "#9fb2c4"); ctx.beginPath(); ctx.moveTo(0, 138); ctx.quadraticCurveTo(120, 128, 240, 138); ctx.lineTo(240, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
  halleRoyale(116, 150, 176, 96, t, { nuit: true });
  ctx.fillStyle = "rgba(255,190,90,.12)"; ovale(116, 156, 30, 5);
  for (const x of [88, 144]) crapaudNordique(x, 153, 1.15, t, { dieu: "valkyrie" });
  const u = Math.min(1, k / 110);
  dessinerCrapaud({ x: 8 + u * 96, y: 160 - HH, auSol: true, dir: 1, vx: u < 1 ? 1.5 : 0, vy: 0 }, t);
  flocons(t, 25, .2);
  const a = Math.min(1, k / 30) * Math.min(1, (INTRO_HALL - 30 - k) / 20 + 1);
  ctx.fillStyle = `rgba(10,14,24,${.55 * a})`; ctx.fillRect(40, 8, 160, 18);
  texte("La halle de Tyr", 120, 17.5, { taille: 9, couleur: `rgba(243,212,140,${a})`, police: "Cinzel, Georgia, serif" });
}
function decorTafl(P, t) {
  // le hall : murs de planches, piliers sculptés, le foyer qui rougeoie
  ctx.fillStyle = degrade(0, H, "#3a2414", "#1a0f08"); ctx.fillRect(0, 0, L, H);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .5; for (let x = 0; x < L; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  const f = .5 + .15 * Math.sin(t / 5) + .1 * Math.sin(t / 2.3);
  let g = ctx.createRadialGradient(TAFL.x, 178, 5, TAFL.x, 178, 140); g.addColorStop(0, `rgba(255,150,60,${f})`); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  for (const x of [12, 228]) { ctx.fillStyle = "#4a2e17"; ctx.fillRect(x - 5, 0, 10, H); for (let y = 10; y < H; y += 24) bouclierRond(x, y, 4.4, [ROUGE, BLEU, OR][(y / 24 | 0) % 3], "#f0e2c0"); }
  // le plateau de hnefatafl : 9 × 9 cases ; les axes du repère passent par le trône, au centre
  const c = TAFL.c, x0 = TAFL.x - 4.5 * c, y0 = TAFL.y - 4.5 * c;
  ctx.fillStyle = "#c49a5e"; ctx.fillRect(x0 - 3, y0 - 3, 9 * c + 6, 9 * c + 6);
  ctx.fillStyle = "#e0bd82"; ctx.fillRect(x0, y0, 9 * c, 9 * c);
  ctx.strokeStyle = "#6a4526"; ctx.lineWidth = .5; for (let k = 0; k <= 9; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * c, y0); ctx.lineTo(x0 + k * c, y0 + 9 * c); ctx.moveTo(x0, y0 + k * c); ctx.lineTo(x0 + 9 * c, y0 + k * c); ctx.stroke(); }
  for (const [a, b] of [[0, 0], [-4, -4], [-4, 4], [4, -4], [4, 4]]) { const [x, y] = caseTafl(a, b); ctx.fillStyle = "rgba(106,69,38,.35)"; ctx.fillRect(x - c / 2 + .5, y - c / 2 + .5, c - 1, c - 1); trait([[x - 4, y - 4], [x + 4, y + 4]], "#6a4526", .4); trait([[x + 4, y - 4], [x - 4, y + 4]], "#6a4526", .4); }
  // les axes gradués
  trait([[x0 - 2, TAFL.y], [x0 + 9 * c + 5, TAFL.y]], "#1f4e8c", .7); trait([[TAFL.x, y0 + 9 * c + 2], [TAFL.x, y0 - 5]], "#1f4e8c", .7);
  poly([[x0 + 9 * c + 6, TAFL.y], [x0 + 9 * c + 3, TAFL.y - 1.4], [x0 + 9 * c + 3, TAFL.y + 1.4]], "#1f4e8c"); poly([[TAFL.x, y0 - 6], [TAFL.x - 1.4, y0 - 3], [TAFL.x + 1.4, y0 - 3]], "#1f4e8c");
  const lab = { taille: 5, couleur: "#123a74", contour: "rgba(255,248,230,.95)" };
  for (let k = -4; k <= 4; k++) { if (!k) continue; texte(String(k), TAFL.x + k * c + 3.6, TAFL.y + 4.4, lab); texte(String(k), TAFL.x - 4.4, TAFL.y - k * c - 3.6, lab); }
  texte("0", TAFL.x - 3.6, TAFL.y + 4.2, lab);
  texte("x", x0 + 9 * c + 8, TAFL.y - 3, { taille: 4.4, couleur: "#9fc4ff", police: "Georgia, serif" }); texte("y", TAFL.x + 4, y0 - 6, { taille: 4.4, couleur: "#9fc4ff", police: "Georgia, serif" });
  // les pions de Tyr (les attaquants, noirs)
  for (const [a, b] of ATTAQUANTS) { if (P.pris.some(([x, y]) => x === a && y === b)) continue; const [x, y] = caseTafl(a, b); ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(x + .6, y + 1, 4.6, 2); ctx.fillStyle = "#2a1c14"; rond(x, y, 4.2); ctx.fillStyle = "#4a3424"; rond(x - 1, y - 1, 1.6); }
  // le pion à lire (une question sur deux) : un guerrier noir entouré de rouge
  if (P.corbeau) { const [x, y] = caseTafl(...P.corbeau); ctx.fillStyle = "#2a1c14"; rond(x, y, 4.6); ctx.strokeStyle = `rgba(255,90,60,${.6 + .4 * Math.sin(t / 5)})`; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke(); corbeau(x - .5, y + 2, .55, t, 0, 1); }
  // la bonne case, montrée après une erreur
  if (P.montre) { const [x, y] = caseTafl(...P.montre); ctx.strokeStyle = "#2a8a3a"; ctx.lineWidth = 1.2; ctx.strokeRect(x - c / 2 + 1, y - c / 2 + 1, c - 2, c - 2); }
  // le roi : le crapaud d'or
  const [kx, ky] = caseTafl(P.rx, P.ry);
  ctx.fillStyle = `rgba(255,230,150,${.35 + .2 * Math.sin(t / 7)})`; rond(kx, ky, 6.6);
  ctx.save(); ctx.translate(kx, ky + 4); ctx.scale(.85, .85); dessinerCrapaud({ x: -HW / 2, y: -HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t); ctx.restore();
  if (P.eclat > 0) eclats(kx, ky, t, 10, 9);
  // le Tyr, qui regarde la partie
  idoleBois(226, 182, 2.3, t, { dieu: "tyr", parle: question || suiteEnAttente ? 1 : enAttente() ? .5 : 0 });
  if (P.intro < INTRO_HALL) { ctx.globalAlpha = Math.min(1, (INTRO_HALL - P.intro) / 30); exterieurHalle(t, P.intro); ctx.globalAlpha = 1; }
}

function toucheTafl(e, P) {
  if (!question || !question.placer || suiteEnAttente) return false;
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!d) return false;
  P.px = Math.max(-4, Math.min(4, P.px + d[0])); P.py = Math.max(-4, Math.min(4, P.py + d[1])); son("pion");
  return true;
}

// ============================================================
//  ESCALE 12 — LE BIFRÖST, LE PONT ARC-EN-CIEL (priorités, calcul astucieux)
// ============================================================
const marcheArc = k => ({ x: 58 + 22 * k, y: 137 - 13 * k, w: 20, h: 4 });
const COULEURS_ARC = ["#e0443a", "#f08a2a", "#f2d040", "#5ab84a", "#3a8ad8", "#8a5ad8"];
function decorBifrost(P, t) {
  fjord("bifrost", { moment: "nuit", horizon: 140, neige: .8, foret: true, graine: 6, cascades: [62], premierPlan: () => falaiseNord([[190, 180], [191, 96], [193, 74], [204, 71], [240, 70], [240, 180]], "nuit", 9, { neige: 1 }) }, t, () => aurore(t, 4, 60, 1 + P.fin / 60));
  eauVivante(140, 150, t, "nuit");
  // Asgard, en haut à droite : la Valhalla, toit couvert de boucliers d'or
  halleRoyale(218, 72, 40, 32, t, { nuit: true, or: true, banniere: false });
  // l'arc-en-ciel : les marches posées, chacune de sa couleur
  for (let k = 0; k < 6; k++) {
    const m = marcheArc(k), a = P.marches[k];
    if (a <= 0) { ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.setLineDash([1.5, 1.5]); ctx.lineWidth = .4; ctx.strokeRect(m.x, m.y, m.w, m.h); ctx.setLineDash([]); continue; }
    ctx.globalAlpha = a;
    const gg = ctx.createRadialGradient(m.x + m.w / 2, m.y + 2, 1, m.x + m.w / 2, m.y + 2, 16); gg.addColorStop(0, COULEURS_ARC[k] + "aa"); gg.addColorStop(1, COULEURS_ARC[k] + "00"); ctx.fillStyle = gg; rond(m.x + m.w / 2, m.y + 2, 16);
    for (let b = 0; b < 4; b++) { ctx.fillStyle = COULEURS_ARC[(k + b) % 6]; ctx.fillRect(m.x, m.y + b, m.w, 1); }
    ctx.globalAlpha = 1;
  }
  // le sol de Midgard (la terre des hommes… et des crapauds)
  ctx.fillStyle = degrade(150, 180, "#2a3a2a", "#0e160e"); ctx.fillRect(0, 150, 192, 30);
  for (let k = 0; k < 6; k++) sapin(8 + k * 32 + bruit(k) * 8, 150, 12 + bruit(k + 1) * 8, "#0e2018", .5);
  // Heimdall, le gardien, et sa corne, Gjallarhorn
  halo(28, 140, 18, t, enAttente());
  crapaudNordique(28, 150, 1.5, t, { dieu: "heimdall" });
  // à la fin : Huginn, le corbeau d'Odin, tourne au-dessus d'Asgard
  if (P.fin) for (let k = 0; k < 1; k++) { const a = t / 30 + k * Math.PI; corbeau(216 + Math.cos(a) * 26, 26 + Math.sin(a) * 9, 1.1, t, 1, Math.sin(a) > 0 ? -1 : 1); }
}

// ============================================================
//  L'ACCUEIL : un drakkar sur le fjord, sous l'aurore boréale
// ============================================================
const IMG_EMBLEME = new Image(); IMG_EMBLEME.src = "img/embleme.png";
function vignetteAccueil(t) {
  fjord("accueil", { moment: "nuit", horizon: 118, neige: .8, foret: true, cascades: [71, 76], graine: 7 }, t, () => aurore(t, 4, 56, 1.6));
  eauVivante(118, 180, t, "nuit"); brumeVivante(118, t, "nuit", .2);
  // l'emblème : le corbeau d'Odin et Jörmungandr, le serpent du monde, enlacés en forme d'infini, qui luit sous les aurores
  if (IMG_EMBLEME.naturalWidth) {
    const w = 178, h = w * IMG_EMBLEME.naturalHeight / IMG_EMBLEME.naturalWidth, x = (L - w) / 2, y = 6 + Math.sin(t / 40) * 1.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(L / 2, y + h / 2, 10, L / 2, y + h / 2, 120); g.addColorStop(0, "rgba(140,255,215,.12)"); g.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.globalAlpha = .95; ctx.drawImage(IMG_EMBLEME, x, y, w, h); ctx.restore();
  }
  drakkar(118, 158, 1.3, t, { rames: 8, gonfle: .9 });
  dessinerCrapaud({ x: 110, y: 147.5 - HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t);
  texte("ᚴᚱᛅᛒᛅᚢᚦ", L / 2, 175, { taille: 9, couleur: OR_C, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif", contour: NOIR });
}

// ============================================================
//  LA DESCENTE EN LUGE (les angles du triangle) — la luge file, s'arrête à chaque porte de drapeaux
// ============================================================
const PENTE = .32, M_LUGE = 1.4, DEBUT_LUGE = 40, ACCEL_LUGE = 3;     // ACCEL : une seconde de la descente dure 1/3 de seconde à l'écran
const SORTES_LUGE = ["vitesse", "distance", "temps", "kmh"];
function descenteLuge(sorte) {
  const vs = sorte === "kmh" ? [5, 10, 15, 20, 25] : [6, 8, 10, 12, 15, 16, 20];
  for (;;) { const v = choisir(vs), T = entier(4, 12), D = v * T; if (D >= 60 && D <= 180) return { sorte, v, T, D }; }
}
const debutDescente = (P, k) => k ? P.portes[k - 1] : 0;
const porteLuge = k => (P.portes || [])[k] ?? 9999;
const FIN_LUGE_DE = P => P.portes[3] + 200;
const penteY = w => w * PENTE;
// une bannière triangulaire tendue entre deux poteaux, au-dessus de la piste (le triangle de la question)
function banniereTriangle(xg, yg, xd, yd, haut, tri, t, eclat) {
  // les poteaux et la traverse
  trait([[xg, yg], [xg, haut]], "#3a2616", 1.4); trait([[xd, yd], [xd, haut]], "#3a2616", 1.4); trait([[xg - 3, haut + 2], [xd + 3, haut + 2]], "#4a2e17", 1.6);
  for (const x of [xg, xd]) { ctx.fillStyle = "#f4f8fb"; ovale(x, x === xg ? yg : yd, 4, 1.4); }
  const T = tri || { A: 60, B: 60, C: 60 };
  // les sommets : A et B à la base, C en haut ; AB = 1, puis mise à l'échelle dans la bannière
  const ra = T.A * Math.PI / 180, rb = T.B * Math.PI / 180, rc = T.C * Math.PI / 180, ac = Math.sin(rb) / Math.sin(rc);
  const Cx = Math.cos(ra) * ac, Cy = Math.sin(ra) * ac, minX = Math.min(0, Cx), maxX = Math.max(1, Cx);
  const larg = xd - xg - 22, hautMax = Math.min(yg, yd) - haut - 26, s = Math.min(larg / (maxX - minX), hautMax / Cy);
  const ox = (xg + xd) / 2 - (minX + maxX) / 2 * s, oy = haut + 14 + Cy * s;
  const P2 = (x, y) => [ox + x * s, oy - y * s], A = P2(0, 0), B = P2(1, 0), C = P2(Cx, Cy);
  // les cordes qui la tiennent, l'étoffe, la bordure
  for (const p of [A, B, C]) trait([[p[0], p[1]], [p[0] < (xg + xd) / 2 ? xg + 2 : xd - 2, haut + 2]], "rgba(60,40,20,.55)", .35);
  ctx.save(); ctx.translate(Math.sin(t / 30) * .4, 0);
  poly([A, B, C], "#efe2c2"); ctx.strokeStyle = eclat ? `rgba(255,${200 + 55 * eclat},90,1)` : "#9a2a1a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.stroke();
  if (!tri) { corbeau((A[0] + B[0] + C[0]) / 3 + 2, (A[1] + B[1] + C[1]) / 3 + 4, .9, t, 0, 1); ctx.restore(); return; }
  // les marques : côtés égaux, angle droit
  if (T.iso) for (const [p, q] of [[A, C], [B, C]]) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = -dy / l * 2.2, ny = dx / l * 2.2; trait([[mx - nx, my - ny], [mx + nx, my + ny]], "#1b130e", .7); }
  // les angles : un arc, et la mesure (ou « ? » en rouge)
  const coins = { A: [A, B, C], B: [B, C, A], C: [C, A, B] };
  for (const nom of ["A", "B", "C"]) {
    const [p, q1, q2] = coins[nom], a1 = Math.atan2(q1[1] - p[1], q1[0] - p[0]), a2 = Math.atan2(q2[1] - p[1], q2[0] - p[0]);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const rA = 6.5, bis = a1 + d / 2, inconnu = T.inconnu === nom;
    if (T.droit === nom) { const u1 = [Math.cos(a1) * 4, Math.sin(a1) * 4], u2 = [Math.cos(a2) * 4, Math.sin(a2) * 4]; trait([[p[0] + u1[0], p[1] + u1[1]], [p[0] + u1[0] + u2[0], p[1] + u1[1] + u2[1]], [p[0] + u2[0], p[1] + u2[1]]], "#1b130e", .6); }
    else { ctx.strokeStyle = inconnu ? "#c8281e" : "#1b130e"; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(p[0], p[1], rA, a1, a1 + d, d < 0); ctx.stroke(); }
    const lx = p[0] + Math.cos(bis) * (rA + 6.5), ly = p[1] + Math.sin(bis) * (rA + 6.5);
    if (T.droit !== nom || inconnu) texte(inconnu ? "?" : `${T[nom]}°`, lx, ly, { taille: inconnu ? 7 : 5.4, couleur: inconnu ? "#c8281e" : "#1b130e" });
  }
  ctx.restore();
}
function decorLuge(P, t) {
  fjord("luge", { moment: "aube", horizon: 96, neige: .95, foret: true, graine: 8, parois: 2 }, t);
  eauVivante(96, 180, t, "aube"); rayons(t, "aube", .04);
  // la caméra suit la luge : la luge reste à (70, 112)
  const X = w => w - P.x + 70, Y = w => penteY(w) - penteY(P.x) + 112;
  ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.moveTo(X(P.x - 120), H);
  for (let w = P.x - 120; w <= P.x + 220; w += 4) ctx.lineTo(X(w), Y(w) + Math.sin(w / 13) * .8);
  ctx.lineTo(X(P.x + 220), H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(150,180,210,.6)"; ctx.lineWidth = .5; ctx.beginPath(); for (let w = P.x - 120; w <= P.x + 220; w += 4) ctx.lineTo(X(w), Y(w) + 2.4); ctx.stroke();
  // les sapins le long de la piste
  for (let w = Math.floor((P.x - 120) / 37) * 37; w < P.x + 220; w += 37) if (bruit(w) > .3) sapin(X(w) + bruit(w + 1) * 10, Y(w) + 6 + bruit(w + 2) * 14, 14 + bruit(w + 3) * 10, "#1f3a2c", .8);
  // les bornes tous les 20 m, et le panneau de distance de chaque porte (sous la neige quand la distance est à trouver)
  for (let k = 0; k < 4; k++) {
    const s = P.segs[k], w0 = debutDescente(P, k), w1 = P.portes[k], cachee = s.sorte === "distance";
    if (X(w1) < -40 || X(w0) > 280) continue;
    for (let m = 20; m < s.D; m += 20) { const w = w0 + DEBUT_LUGE + m * M_LUGE; if (X(w) < -10 || X(w) > 250) continue; const x = X(w), y = Y(w) + 5; ctx.fillStyle = "#5a3a1e"; ctx.fillRect(x - .9, y - 9, 1.8, 9); ctx.fillStyle = "#f4f8fb"; ovale(x, y - 9, 1.6, .7); if (!cachee) texte(`${m} m`, x, y - 12.5, { taille: 4, couleur: "#3a2616", contour: "rgba(255,255,255,.85)" }); }
    // la porte : un drapeau rouge, un drapeau bleu, et son panneau
    const passee = k < P.porte;
    for (const [dx, c] of [[-10, ROUGE], [10, BLEU]]) { const x = X(w1 + dx), y = Y(w1 + dx); trait([[x, y], [x, y - 22]], "#3a2616", .8); poly([[x, y - 22], [x + 8, y - 19], [x, y - 16]], passee ? "#8aa07a" : c); }
    ctx.fillStyle = BOIS; ctx.fillRect(X(w1) - 11, Y(w1) - 33, 22, 10); ctx.strokeStyle = "#3a2616"; ctx.lineWidth = .4; ctx.strokeRect(X(w1) - 11, Y(w1) - 33, 22, 10);
    texte(cachee ? "❄ ❄ ❄" : `${s.D} m`, X(w1), Y(w1) - 28, { taille: 5.2, couleur: cachee ? "#e8f0f6" : OR_C });
  }
  // le village, en bas de la pente
  { const w = FIN_LUGE_DE(P) + 30; if (X(w) < 300) { maisonLongue(X(w), Y(w) + 2, 30, 22, { neige: true, t }); maisonLongue(X(w) + 36, Y(w) + 14, 26, 20, { neige: true, t }); } }
  // la luge et le crapaud, penchés comme la pente
  ctx.save(); ctx.translate(70, 112); ctx.rotate(Math.atan(PENTE) + (P.chute > 0 ? (1 - P.chute / 50) * Math.PI * 2 : 0));
  luge(0, 0, 1.1); dessinerCrapaud({ x: -HW / 2, y: -3.6 - HH, auSol: true, dir: 1, vx: P.v, vy: 0 }, t);
  ctx.restore();
  if (P.v > 1) for (let k = 0; k < 8; k++) { const u = ((t * 1.3 + k * 7) % 20) / 20; ctx.fillStyle = `rgba(255,255,255,${.8 * (1 - u)})`; rond(60 - u * 16 + bruit(k) * 4, 113 - u * 6 - bruit(k + 1) * 4, .8 + u); }
  if (P.chute > 0) { ctx.fillStyle = `rgba(255,255,255,${P.chute / 50})`; for (let k = 0; k < 10; k++) rond(70 + Math.cos(k) * (50 - P.chute) * .4, 108 + Math.sin(k * 1.7) * (50 - P.chute) * .3, 2.4); }
  // le sablier et le chrono de la descente en cours (masqué quand c'est le temps qu'on cherche)
  if (P.porte < 4 && gardien.etat !== "fini") {
    const s = P.segs[P.porte], cache = s.sorte === "temps";
    ctx.fillStyle = "rgba(40,26,14,.82)"; ctx.fillRect(4, 4, 46, 18); ctx.strokeStyle = OR; ctx.lineWidth = .5; ctx.strokeRect(4, 4, 46, 18);
    const u = Math.min(1, P.chrono / s.T); poly([[9, 7], [17, 7], [13, 13]], "rgba(240,220,160,.3)"); poly([[9, 19], [17, 19], [13, 13]], "rgba(240,220,160,.3)");
    poly([[9 + 4 * u, 7 + 6 * u], [17 - 4 * u, 7 + 6 * u], [13, 13]], "#e8c878"); poly([[13 - 4 * u, 19], [13 + 4 * u, 19], [13, 19 - 6 * u]], "#e8c878"); trait([[9, 7], [17, 7]], OR, .6); trait([[9, 19], [17, 19]], OR, .6);
    texte(cache ? "? s" : `${Math.floor(P.chrono + 1e-6)} s`, 34, 13.5, { taille: 8, couleur: OR_C });
  }
  flocons(t, 25, .6);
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
function fenetreDe(r) { return r % 10 === 0 ? { a: Math.min(200, Math.floor(r / 100) * 100), W: 100 } : { a: Math.floor(r / 10) * 10, W: 10 }; }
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
//  L'IGLOO (les volumes) — la tempête souffle et repousse le crapaud
// ============================================================
const IGLOO = { cx: 208, r: 30 };
function decorIgloo(P, t) {
  const calme = P.calme;
  if (calme < 1) { fjord("igloo", { moment: "hiver", horizon: 134, neige: 1, foret: true, gele: true, graine: 11 }, t); ctx.fillStyle = `rgba(150,165,185,${.45 * (1 - calme)})`; ctx.fillRect(0, 0, L, H); }
  if (calme > 0) { ctx.globalAlpha = calme; fjord("igloo-nuit", { moment: "nuit", horizon: 134, neige: 1, foret: true, gele: true, graine: 11 }, t, () => aurore(t, 6, 40, calme * 1.5)); ctx.globalAlpha = 1; }
  ctx.fillStyle = degrade(138, 180, "#f4f8fb", "#cad8e4"); ctx.fillRect(0, 140, 240, 40);
  // les congères (on saute par-dessus)
  for (const [x, y, w, h] of [[70, 142, 24, 8], [112, 136, 18, 14]]) { ctx.fillStyle = "#fbfdff"; ctx.beginPath(); ctx.moveTo(x - 4, 150); ctx.quadraticCurveTo(x + w / 2, y - 6, x + w + 4, 150); ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(150,180,210,.35)"; ovale(x + w * .65, y + h * .5, w * .25, h * .3); }
  // l'igloo, rangée de blocs par rangée de blocs
  const { cx, r } = IGLOO;
  for (let rang = 0; rang < 4; rang++) {
    const a = Math.min(1, Math.max(0, P.aff - rang)); if (a <= 0) continue;
    ctx.globalAlpha = a;
    const y0 = 150 - rang * r / 4, y1 = y0 - r / 4, w0 = Math.sqrt(Math.max(0, r * r - (150 - y0) ** 2)), w1 = Math.sqrt(Math.max(0, r * r - (150 - y1) ** 2));
    ctx.fillStyle = "#f2f6fa"; ctx.beginPath(); ctx.moveTo(cx - w0, y0); ctx.lineTo(cx - w1, y1); ctx.lineTo(cx + w1, y1); ctx.lineTo(cx + w0, y0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,150,180,.6)"; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(cx - w0, y0); ctx.lineTo(cx + w0, y0); ctx.stroke();
    for (let k = -3; k <= 3; k++) { const x = cx + (k + (rang % 2) * .5) * w0 / 3.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(cx + (x - cx) * w1 / Math.max(1, w0), y1); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (P.aff >= 4) { ctx.fillStyle = "#f2f6fa"; rond(cx, 150 - r + 2, 3); }
  // l'entrée : un tunnel, chaud et lumineux quand l'igloo est fini
  if (P.aff > .5) { ctx.fillStyle = "#e4ecf2"; ctx.beginPath(); ctx.moveTo(cx - 12, 150); ctx.quadraticCurveTo(cx - 12, 134, cx, 134); ctx.quadraticCurveTo(cx + 12, 134, cx + 12, 150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gardien.etat === "fini" ? `rgba(255,190,90,${.75 + .2 * Math.sin(t / 7)})` : "#2a3a4a"; ctx.beginPath(); ctx.moveTo(cx - 7, 150); ctx.quadraticCurveTo(cx - 7, 140, cx, 140); ctx.quadraticCurveTo(cx + 7, 140, cx + 7, 150); ctx.closePath(); ctx.fill(); }
  if (P.eclat > 0) eclats(cx, 130, t, 12, 14);
  // Skadi et sa scie à neige
  halo(166, 140, 16, t, enAttente());
  idoleBois(166, 151, 1.4, t, { dieu: "skadi", neige: true, parle: question || suiteEnAttente ? 1 : enAttente() ? .5 : 0 });
}
function devantIgloo(P, t) { flocons(t, Math.round(90 * (1 - P.calme)) + 10, 3 * (1 - P.calme) + .2); if (P.calme < 1) { ctx.fillStyle = `rgba(230,240,250,${.18 * (1 - P.calme)})`; ctx.fillRect(0, 0, L, H); } }

// ============================================================
//  LE GÉANT DU GIVRE (tir à la corde : multiples et diviseurs) — vue de côté, scène fixe
// ============================================================
function decorGeant(P, t) {
  fjord("geant", { moment: "hiver", horizon: 130, neige: 1, foret: true, gele: true, graine: 12, cascades: [121] }, t);
  ctx.fillStyle = degrade(138, 180, "#f4f8fb", "#d0deea"); ctx.fillRect(0, 138, 240, 42);
  // la ligne au milieu : une crevasse dans la glace
  ctx.fillStyle = "#4a7aa8"; ctx.beginPath(); ctx.moveTo(116, 180); for (let y = 180; y > 140; y -= 5) ctx.lineTo(120 + (y % 10 ? 3 : -3), y); ctx.lineTo(124, 140); for (let y = 140; y < 180; y += 5) ctx.lineTo(124 + (y % 10 ? 3 : -2) + 3, y); ctx.closePath(); ctx.fill();
  const d = P.pos * 10 + Math.sin(t / 3) * (P.effort ? .8 : .2);      // de combien la corde a glissé vers le crapaud (à gauche)
  // le géant
  const gx = 212 - d + P.assis * 6;
  geantGivre(gx, 142, .82, t, { recul: P.effort > 0 ? -.3 : .15 * (1 - P.pos / 4), assis: P.assis, rire: P.assis ? 1 + Math.sin(t / 3) : 0 });
  // la corde, du crapaud à la main du géant
  const main = [gx - 31 * .82, 142 - 44 * .82 + P.assis * 8], pied = [98 - d, 136];
  trait([[90 - d, 137], pied, main], "#a8814a", 1.4); trait([[90 - d, 137], pied, main], "rgba(255,240,200,.4)", .4);
  const u = (120 - d - pied[0]) / (main[0] - pied[0]), rx = pied[0] + (main[0] - pied[0]) * u, ry = pied[1] + (main[1] - pied[1]) * u;
  poly([[rx - 1.4, ry], [rx + 1.4, ry], [rx + 2, ry + 7], [rx - 2, ry + 7]], ROUGE);
  // l'équipe du crapaud : Njörd, Skadi, le crapaud d'or, penchés en arrière
  idoleBois(14, 151, 1.25, t, { dieu: "njord", neige: true, parle: P.eclat > 0 ? 1 : .3 });
  idoleBois(34, 151, 1.1, t, { dieu: "skadi", neige: true, parle: P.eclat > 0 ? 1 : .3 });
  ctx.save(); ctx.translate(96 - d, 147); ctx.rotate(-.18); dessinerCrapaud({ x: -HW / 2, y: -HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t); ctx.restore();
  if (P.eclat > 0) eclats(rx, ry, t, 10, 9);
  if (P.assis > .5) { ctx.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 8; k++) rond(gx + Math.cos(k) * 18, 142 - Math.abs(Math.sin(k * 1.7)) * 8, 3); }
}

// ============================================================
//  LE CHANT DU SCALDE (les suites et les motifs) — dans le hall de Tyr, pendant le festin
// ============================================================
function fondHall(t) {
  ctx.fillStyle = degrade(0, H, "#3a2414", "#1a0f08"); ctx.fillRect(0, 0, L, H);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .5; for (let x = 0; x < L; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  const f = .5 + .15 * Math.sin(t / 5) + .1 * Math.sin(t / 2.3), g = ctx.createRadialGradient(120, 178, 5, 120, 178, 140); g.addColorStop(0, `rgba(255,150,60,${f})`); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  for (const x of [12, 228]) { ctx.fillStyle = "#4a2e17"; ctx.fillRect(x - 5, 0, 10, H); for (let y = 10; y < H; y += 24) bouclierRond(x, y, 4.4, [ROUGE, BLEU, OR][(y / 24 | 0) % 3], "#f0e2c0"); }
}
function decorScalde(P, t) {
  fondHall(t);
  // la tapisserie : le motif du chant
  ctx.fillStyle = "#7a2018"; ctx.fillRect(30, 10, 180, 44); ctx.strokeStyle = OR; ctx.lineWidth = 1; ctx.strokeRect(32, 12, 176, 40);
  for (let x = 34; x < 206; x += 6) { ctx.fillStyle = OR; rond(x, 14.5, .7); rond(x, 49.5, .7); }
  const q = question || (suiteEnAttente && questionCorrigee);
  if (q && q.motif) { const n = q.motif.length, pas = Math.min(26, 168 / n); q.motif.forEach((m, k) => texte(m, 120 + (k - (n - 1) / 2) * pas, 32, { taille: q.runes ? 9 : (String(m).length > 3 ? 7 : 9), couleur: m === "?" ? "#ffe680" : CREME, police: q.runes ? "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" : "Georgia, serif" })); }
  else texte("ᛋᚴᛅᛚᛏ", 120, 32, { taille: 10, couleur: CREME, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" });
  // la grande table du festin, ses bougies (une par chant réussi) et les convives
  for (let k = 0; k < 4; k++) crapaudNordique(120 + k * 26, 140, 1.05, t, { dieu: ["njord", "freyja", "tyr", "skadi"][k] });
  ctx.fillStyle = "#5a3a1e"; ctx.fillRect(96, 140, 120, 8); ctx.fillStyle = "#3f2713"; ctx.fillRect(100, 148, 4, 32); ctx.fillRect(206, 148, 4, 32);
  for (let k = 0; k < 4; k++) bougie(112 + k * 28, 140, 6, k < gardien.justes, t);
  ctx.fillStyle = "#b07040"; ovale(150, 138.6, 8, 2); ctx.fillStyle = "#d8b060"; ovale(178, 138.6, 5, 1.6);
  // Bragi, le scalde, et sa harpe
  crapaudNordique(50, 150, 1.5, t, { dieu: "bragi" });
  for (let k = 0; k < 3; k++) { const u = ((t * .6 + k * 20) % 60) / 60; ctx.globalAlpha = 1 - u; texte(["♪", "♫", "♪"][k], 72 + k * 6 + Math.sin(t / 10 + k) * 3, 110 - u * 30, { taille: 7, couleur: OR_C }); } ctx.globalAlpha = 1;
  if (P.eclat > 0) eclats(160, 120, t, 14, 22);
}

// ============================================================
//  JÓL À ASGARD (les durées) — la fête du milieu de l'hiver : on décore le grand sapin jusqu'à l'étoile
// ============================================================
const BRANCHES = [[92, 136, 22], [124, 122, 22], [96, 108, 22], [126, 94, 22], [104, 80, 24]].map(([x, y, w]) => ({ x, y, w, h: 4 }));
const COMPAGNONS = [
  { x: 54, o: { dieu: "njord" }, nom: "Njörd" },
  { x: 158, o: { dieu: "urd" }, nom: "Urd" },
  { x: 175, o: { dieu: "freyja" }, nom: "Freyja" },
  { x: 193, o: { dieu: "tyr" }, nom: "Tyr" },
  { x: 211, o: { dieu: "heimdall" }, nom: "Heimdall" }
];
function decorJol(P, t) {
  fjord("jol", { moment: "nuit", horizon: 116, neige: 1, foret: true, gele: true, graine: 13 }, t, () => aurore(t, 4, 60, 1.2 + P.etoile));
  // le fjord gelé, au fond, où Jörmungandr pointe le bout du nez… avec un bonnet de Noël
  anneauxSerpent(150, 200, 124, t, .5); teteSerpent(222, 126, .55, t, { bonnet: true, ouvert: P.etoile > 0 ? 1.5 + Math.sin(t / 6) : 0 });
  // les halls d'Asgard sous la neige
  halleRoyale(44, 128, 80, 44, t, { nuit: true, or: true, banniere: false });
  ctx.fillStyle = degrade(126, 180, "#eef4f8", "#c4d4e2"); ctx.fillRect(0, 126, 240, 54);
  // le grand sapin de Jól
  sapinJol(116, 150, 100, t, gardien.justes, P.etoile);
  // les branches décorées (une par bonne réponse) : on y grimpe
  BRANCHES.forEach((b, k) => { const a = P.branches[k]; if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = "#5a3a1e"; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "#f4f8fb"; ctx.fillRect(b.x, b.y - .8, b.w, 1.4); bougie(b.x + 3, b.y, 3, true, t); bougie(b.x + b.w - 3, b.y, 3, true, t); ctx.globalAlpha = 1; });
  // Odin, son chapeau, son cache-œil… et Huginn sur l'épaule
  halo(30, 138, 18, t, enAttente());
  crapaudNordique(30, 150, 1.5, t, { dieu: "odin" });
  corbeau(24, 130, .9, t, 0, 1);
  // les compagnons du voyage arrivent, un par bonne réponse
  COMPAGNONS.forEach((c, k) => { const a = P.arrivees[k]; if (a <= 0) return; crapaudNordique(c.x, 150 - (1 - a) * 30, 1.2, t, c.o); });
  if (P.etoile > 0) corbeau(96, 62, .9, t, 0, 1);
}
function devantJol(P, t) { flocons(t, 35, .3); }

// ============================================================
//  LES ESCALES
// ============================================================
const NIVEAUX = [
  {
    titre: "Escale 1", nom: "Le chantier de Birka", court: "Birka", sorte: "chantier", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 22, y: 134, w: 20, h: 16 },
    sortie: { cx: 232, sol: 150, r: 7 },
    bonnes: 4, compteur: "Boucliers posés :", muninn: null,
    init: () => ({ rack: { n: 24, cols: 8, couleurs: Array(24).fill(null), peindre: false }, boucliersPoses: 0, eclat: 0, depart: 0 }),
    question: (k, P) => [() => qBoucliersPeindre(P, true), () => qBoucliersLire(P), () => qBoucliersPeindre(P, false), () => qBoucliersSomme(P)][k](),
    clic: clicChantier,
    bouton: P => question && question.peindre ? { texte: `✔ J'ai peint ${P.rack.couleurs.filter(Boolean).length} boucliers : je valide (Entrée)`, fn: () => traiterReponse(P.rack.couleurs.filter(Boolean).length === question.cible, question) } : null,
    maj: P => { if (P.eclat > 0) P.eclat--; P.boucliersPoses = anime(P.boucliersPoses, 3 * gardien.justes, .08); },
    effetBon: (P, k) => { P.eclat = 30; son("bois"); },
    effetFaux: (P, q) => { if (q.peindre) { const pos = P.rack.couleurs; pos.fill(null); for (let i = 0; i < q.cible; i++) pos[i] = "rouge"; } },
    passer: P => { P.boucliersPoses = 12; },
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Tous les boucliers sont peints et posés sur le Grand Serpent ! Va au bout du ponton, dans la lumière : on va remplir les cales." : gardien.etat === "questions" ? "Les boucliers peints rejoignent le bord du drakkar…" : "Bienvenue à Birka, petit crapaud d'or ! Le drakkar « Grand Serpent » doit partir avant l'hiver, mais ses boucliers ne sont pas peints. Va voir l'idole de Njörd, le dieu des navires, à gauche.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va toucher l'idole de Njörd, à gauche. Les fractions se voient sur le râtelier de boucliers. Quand il faut peindre, clique sur les boucliers (clique encore pour effacer) puis valide : par exemple, 3/8 de 24 boucliers, c'est 24 : 8 × 3 = 9 boucliers. Quand des boucliers sont déjà peints, compte-les et écris la fraction simplifiée (3/4 et non 18/24).",
    transition: "Les boucliers brillent sur le Grand Serpent ! Mais avant de partir, il faut remplir les cales : Leif t'envoie à l'embarcadère, chez le marchand. « Et méfie-toi : il ne vend qu'au poids de l'argent ! »"
  },
  {
    titre: "Escale 2", nom: "L'embarcadère de Birka", court: "Embarcadère", sorte: "embarcadere", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 54, y: 134, w: 14, h: 16 }, qui: () => "Le nain marchand",
    sortie: { cx: 228, sol: 150, r: 7 },
    bonnes: 4, compteur: "Provisions :", muninn: null,
    init: initEmbarcadere,
    question: (k, P) => { const q = questionEmb(k, P); if (q.payer) setTimeout(majModuleEmb, 0); return q; },
    bouton: P => question && question.payer && !suiteEnAttente ? { texte: "🪙 Payer (Entrée)", fn: () => { const ch = partsChoisies(); if (!ch.length) { $("retour").className = "aide"; $("retour").textContent = "Choisis d'abord des pièces."; return; } const s = ch.reduce((a, p) => a + p.v, 0); P.paye = { t: 0, pieces: ch.map(p => p.v) }; traiterReponse(s === question.r, question); } } : null,
    obstacles: (P, o) => { if (gardien.etat !== "fini") o.push({ x: 138, y: 100, w: 6, h: 50 }); },
    maj: P => { if (P.eclat > 0) P.eclat--; },
    effetBon: (P, k, q) => { P.eclat = 30; son("argent"); P.charges.push(q.achat || "eau"); P.bourse = []; },
    effetFaux: P => { son("bois"); },
    passer: P => { P.charges = ["eau", "orge", "poisson", "biere"]; P.bourse = []; },
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Les cales sont pleines et la bourse est légère ! Monte à bord par la passerelle, au bout du quai." : gardien.etat === "questions" ? "Le nain range ton argent et charge les provisions sur le quai…" : "Au bout de l'embarcadère, un nain marchand tient son étal. Ici, l'argent se coupe et se pèse : va le voir.",
    aide: "← → pour marcher. Va voir le nain marchand. Une pièce se coupe au burin en 2 ou en 3 (1\u00a0=\u00a02/2\u00a0=\u00a03/3), et un morceau se recoupe. Sors des pièces de ta bourse, coupe-les, choisis les parts qui font le prix, puis paie. Les prix s'écrivent en nombres mixtes : 2\u00a0+\u00a01/3 pièce.",
    transition: "Le Grand Serpent glisse dans l'eau, ses boucliers peints le long du bord ! Leif le navigateur prend la barre : cap vers le large, sur la mer du Nord… On raconte qu'un serpent géant dort sous ces eaux."
  },
  {
    titre: "Escale 3", nom: "La mer du Nord", court: "Mer du Nord", sorte: "mer", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Manœuvres :", delai: AVANCE + 10, muninn: null,
    touches: "Clavier : ← → pour faire tourner le drakkar ; Entrée pour valider la manœuvre.",
    init: () => ({ cap: 0, capAff: 0, capDepart: 0, tourne: 0, tourneAff: 0, montre: null, eclat: 0, dx: 0, dy: 0, fin: 0,
      merX: 0, merY: 0, avance: 0, vent: 0, vague: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => { P.montre = null; P.capDepart = P.cap; P.tourne = 0; P.tourneAff = 0; return qFractionTour(k); },
    touche: toucheMer,
    bouton: P => question && question.tour ? { texte: "⚓ Je valide ma manœuvre (Entrée)", fn: () => traiterReponse(P.tourne === question.sens * question.angle, question) } : null,
    maj: P => {
      let d = ((P.cap - P.capAff) % 360 + 540) % 360 - 180; P.capAff = (P.capAff + d * .2 + 360) % 360;
      P.tourneAff += (P.tourne - P.tourneAff) * .2;
      if (P.eclat > 0) P.eclat--;
      if (P.vague > 0) P.vague--;
      // une manœuvre juste : le vent se lève, la voile se gonfle, le drakkar file jusqu'à un autre point (la mer défile)
      if (P.avance > 0) { const a = radCap(P.cap), v = Math.sin(P.avance / AVANCE * Math.PI) * 2.2; P.merX += Math.sin(a) * v; P.merY -= Math.cos(a) * v; P.avance--; }
      P.vent = anime(P.vent, P.avance > 0 ? 1 : 0, .05);
      if (gardien.etat === "fini") { P.fin++; const a = radCap(P.capAff); P.dx += Math.sin(a) * 1.2; P.dy -= Math.cos(a) * 1.2; if (P.fin === FIN_MER.cote) afficherQuestion(); if (P.fin === FIN_MER.arrivee) son("vague"); if (P.fin === FIN_MER.total) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.eclat = 30; son("magie"); if (k < 4) { P.avance = AVANCE; son("vent"); } },
    effetFaux: (P, q) => { P.montre = true; P.vague = 40; son("vague"); },
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? (P.fin > FIN_MER.cote ? "Le Grand Serpent file sur la mer du Nord. Le soir tombe, les aurores s'allument… et au fond d'un fjord, une pierre gravée luit sur la rive." : "Les manœuvres sont parfaites ! Le Grand Serpent file vers la côte des fjords…") : "Le drakkar vogue sur la mer du Nord. Pour prendre le vent et avancer, il faut tourner la proue exactement comme on te le demande.",
    aide: "Tu vois la mer d'en haut, le drakkar au centre de la rose des vents. On te demande de le faire tourner d'une fraction de tour : ← → le font tourner, vers la gauche ou vers la droite, par pas de 15°. Calcule d'abord l'angle : un tour, c'est 360°, donc 1/8 de tour = 360° : 8 = 45° et 3/8 de tour = 3 × 45° = 135°. Le trait doré marque le cap de départ (0°) ; l'éventail doré montre ce que tu as déjà tourné, et l'angle atteint s'affiche au bout. Une manœuvre juste : le vent se lève, la voile se gonfle et le drakkar avance jusqu'à un autre point de la mer. Une erreur : une vague déferle sur la proue, et la bonne manœuvre est montrée.",
    transition: "Le drakkar entre dans un fjord. Sur la rive, une grande pierre gravée garde l'entrée d'une caverne…"
  },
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
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Les runes brillent, la porte de pierre s'effondre : entre dans la caverne, dans la lumière." : gardien.etat === "questions" ? "Urd grave une nouvelle ligne de runes…" : "Une porte de pierre ferme la caverne. Urd, la Norne qui grave les runes, peut l'ouvrir… si tu l'aides à déchiffrer la pierre. Va devant la pierre runique.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va devant la pierre runique. Chaque ligne de runes cache une équation : trouve le nombre caché par la rune. Écris seulement le nombre. Avec les quatre lignes, la porte de la caverne s'ouvre.",
    transition: "La caverne traverse la montagne et débouche sur une lande, sous les aurores. Une grande pierre à images s'y dresse : ses gravures sont presque effacées… mais une petite limace lumineuse rampe déjà sur la pierre."
  },
  {
    titre: "Escale 5", nom: "La pierre des aurores", court: "Limace", sorte: "gravure",
    fixe: true, bonnes: 3, compteur: "Gravures :", muninn: null,
    touches: "Compose le programme de la limace dans la fenêtre « Programme » : glisse les blocs, change les nombres, puis lance.",
    init: initGravure, maj: majGravure,
    attente: panneauGravure, garderTexte: true,
    passer: P => { P.faites = [0, 1, 2]; P.pierre = 2; P.exec = null; P.sortie = 1; },
    aide: "La limace lumineuse suit ton programme, comme le lutin de Scratch : elle part tournée vers le haut (0°) ; « tourner ↻ » tourne dans le sens des aiguilles d'une montre. Quand elle laisse une trace, sa bave brille dans la nuit ; sinon, elle rampe sans rien marquer. Sa trace doit repasser exactement dans les gravures effacées : si elle s'en écarte, elle s'égare. Un tour complet, c'est 360° : pour n rayons réguliers, on tourne de 360° : n entre deux rayons (10 rayons : 36°). Pour un polygone régulier à n côtés, on tourne aussi de 360° : n à chaque coin. Le nombre de blocs est limité : utilise « répéter ».",
    transition: "Au matin, Huginn, le corbeau d'Odin, t'emporte dans les airs et te dépose dans un pré où fument des sources chaudes. La neige y a fondu… et la terre bouge."
  },
  {
    titre: "Escale 6", nom: "La galerie de la taupe", court: "Taupe", sorte: "detour",
    get fixe() { return !!P && P.vue !== "face"; },
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    obstacles: (P, o) => { if (P.vue === "face") o.push({ x: TAUPE_X - 50, y: 100, w: 70, h: 50 }); },
    apresMouvement: P => { if (P.vue === "face" && !P.rencontre && heros.x + HW >= TAUPE_X - 54) { P.rencontre = 1; son("creuse"); afficherQuestion(); } },
    bouton: P => P.vue === "face" && P.rencontre > 24 && !P.bascule && gardien.etat !== "fini" ? { texte: "⬇ Aider la taupe : voir le pré d'en haut (Entrée)", fn: () => { P.bascule = 1; son("allume"); afficherQuestion(); } } : null,
    bonnes: 3, compteur: "Détours :", muninn: null,
    touches: "← → pour marcher jusqu'à la taupe ; ensuite, compose son programme dans la fenêtre « Programme » : glisse les blocs, choisis les points, puis lance.",
    init: initDetour, maj: majDetour, attente: panneauDetour, garderTexte: true,
    passer: P => { P.manche = 2; P.exec = null; P.vue = "dessus"; P.sortie = 1; },
    aide: "Va d'abord à la rencontre de la taupe, à droite. Ensuite, vue de dessus, dans le pré tiède des sources chaudes : la taupe part de A, tournée vers le haut, et veut rejoindre son garde-manger en B en creusant sa galerie. Elle ne peut pas creuser à travers les fondations de pierre (maison longue, rocher enfoui, grande halle). « s'orienter vers le point … » la fait tourner vers ce point ; « avancer jusqu'en … » la fait creuser tout droit, dans sa direction, de la distance qui la sépare de ce point : il faut donc s'orienter avant d'avancer. Le plus court chemin est fait de segments tendus d'un coin à l'autre, comme une corde tendue autour de l'obstacle : il passe par-dessus les creux, du bon côté.",
    transition: "Huginn t'emporte et te dépose au pied de la montagne. Il faut monter, et plus on monte, plus il fait froid…"
  },
  {
    titre: "Escale 7", nom: "La grotte de glace", court: "Grotte de glace", sorte: "grotte", sansVol: true,
    get fixe() { return !!P && (P.vue === "entree" || P.vue === "ecrase" || P.vue === "passage"); },
    depart: [94, 140],
    get blocs() { return P && P.vue === "dehors" ? BLOCS_GROTTE : [[0, 150, 240, 30], [226, 100, 14, 50]]; },
    get sortie() { return P && P.vue === "dedans" && gardien.etat === "fini" ? { cx: 234, sol: 100, r: 6 } : null; },
    obstacles: (P, o) => { if (P.vue === "dehors") { for (const [x, y, w, h] of PONT_GROTTE) o.push({ x, y, w, h, traversable: true }); } else if (P.chute && P.G) o.push(...piliersGrotte(P.G, P.chute)); },
    bonnes: 4, compteur: "Intruses trouvées :", sansEnchainer: true, muninn: null,
    touches: "← → pour marcher, espace ou ↑ pour sauter. Dehors : trouve le passage. Dans la grotte : va sous l'intruse et appuie sur Entrée ; puis sors de là en sautant sur les stalactites tombées.",
    init: () => ({ G: null, montre: null, eclat: 0, chute: null, porte: false, vue: "dehors", entree: 0, dedans: 0, passage: 0, bute: 0 }),
    apresMouvement: P => {
      if (P.vue === "dedans") { if (P.porte && gardien.etat !== "fini" && heros.auSol && Math.abs(heros.y + HH - 100) < 1 && heros.x + HW / 2 > 229) { P.vue = "passage"; P.passage = 0; heros.vx = 0; son("glace"); } return; }
      if (P.vue !== "dehors" || !heros.auSol) return;
      if (Math.abs(heros.y + HH - 70) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 175) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); },
    testAvancer: P => { if (P.vue === "dehors" || P.vue === "entree") { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); poserQuestion(); return true; } if (P.porte && gardien.etat !== "fini") { P.vue = "passage"; P.passage = 0; return true; } return false; },
    question: (k, P) => {
      const G = intrusGrotte(k); P.G = G; P.montre = null; P.chute = null; P.porte = false;
      const n = ecrireM(G.x);
      return { matiere: "maths", placer: true, grotte: n,
        html: `Les stalactites sont rangées dans l'<b>ordre croissant</b>… sauf <b>une</b>, qui n'est pas à sa place !<div class="petit">Trouve l'intruse, va dessous et appuie sur Entrée. Attention : toutes les autres vont tomber ! Seule l'intruse tiendra… et te protégera.</div>`,
        correction: `L'intruse, c'est ${n} : ${ecrireM(G.inf)} < ${n} < ${ecrireM(G.sup)}, elle devrait être entre ${ecrireM(G.inf)} et ${ecrireM(G.sup)}. Pour comparer deux décimaux, on compare la partie entière, puis les dixièmes, puis les centièmes… (on peut ajouter des zéros : ${nb(G.x / 1000)} = ${(G.x / 1000).toFixed(3).replace(".", ",")}).` };
    },
    bouton: P => grottePrete(P) ? (sousStalactite() >= 0 ? { texte: "❄ Je me place ici (Entrée)", fn: () => verifierGrotte(P) } : { texte: "❄ Va sous une stalactite", fn: () => verifierGrotte(P) }) : null,
    maj: P => {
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
    attente: P => P.vue === "dehors" ? (P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !") : P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : gardien.etat === "fini" ? "La grotte s'ouvre sur l'autre rive ! Saute de stalactite en stalactite jusqu'à la lumière." : P.vue === "ecrase" ? "Aïe ! La stalactite t'est tombée dessus…" : P.porte ? "Sors de là : le passage est en haut, à droite. Monte sur les stalactites tombées pour l'atteindre !" : "Dans la grotte de glace, des nombres sont gravés sur les stalactites… Skadi t'attend au fond.",
    aide: "Les stalactites sont rangées du plus petit au plus grand nombre, de gauche à droite… sauf une. Lis-les dans l'ordre : l'intruse est celle qui casse l'ordre croissant (plus grande que sa voisine de droite, ou plus petite que sa voisine de gauche). Pour comparer deux nombres décimaux : d'abord la partie entière, puis les dixièmes, puis les centièmes… Attention : 3,5 est plus grand que 3,465 (5 dixièmes contre 4), même s'il a moins de chiffres. Place-toi sous l'intruse : toutes les autres tombent, elle seule tient.",
    transition: "Tu traverses toute la grotte et ressors de l'autre côté, au matin, sur un plateau enneigé presque au sommet. La voix de Skadi résonne sur le plateau : « J'ai changé quatre corbeaux d'Odin en lièvres des neiges, et ils se cachent sous la neige. Prends mon arc magique, petit crapaud : chasse-les ! Chaque flèche qui touche rend son corbeau à Odin. »"
  },
  {
    titre: "Escale 8", nom: "La chasse magique de Skadi", court: "Chasse", sorte: "boules", sansVol: true,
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
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Les quatre lièvres sont redevenus des corbeaux et s'envolent vers Odin ! La voix de Skadi résonne : « Quelle chasse, petit crapaud ! »" : "Skadi t'a prêté son arc magique. Couché dans la neige, vise bien…",
    aide: "Skadi a changé quatre corbeaux en lièvres, cachés sous la neige : vise le bon point de la rangée de piquets ; touché, le lièvre redevient corbeau. De loin, on ne voit que 0, 1, 2, 3. Le viseur suit ta souris : clique pour viser une zone, puis « Viser » : l'intervalle où se trouve ton viseur s'agrandit et se partage en 10. Quand on voit assez finement pour atteindre le nombre, le viseur se colle aux piquets. Entre 1 et 2, on voit les dixièmes (1,1 ; 1,2…) ; entre 1,3 et 1,4, les centièmes (1,31 ; 1,32…). Seuls les deux bouts sont écrits : compte les piquets. Attention : 1,07 n'est pas 1,7 ! « ↩ Dézoomer », en haut à gauche, pour revoir de plus loin. Quand ton viseur est au bon endroit : « Tirer » !",
    transition: "Le ciel s'assombrit, le vent se lève : une tempête de neige arrive ! L'idole de Skadi s'éveille : « Vite, un igloo ! »"
  },
  {
    titre: "Escale 9", nom: "L'igloo dans la tempête", court: "Igloo", sorte: "igloo", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30], [70, 142, 24, 8], [112, 136, 18, 14]],
    zone: { x: 150, y: 134, w: 22, h: 16 }, qui: () => "Skadi, la déesse de l'hiver",
    sortie: { cx: 208, sol: 150, r: 6 },
    bonnes: 4, compteur: "Rangées de blocs :", muninn: 1,
    init: () => ({ couches: 0, aff: 0, eclat: 0, calme: 0 }),
    question: k => choisir(k < 2 ? [mVolumeBloc, mCubes] : [mLitres, mNombreBlocs, mHauteurPave])(),
    maj: P => { if (P.eclat > 0) P.eclat--; P.aff = anime(P.aff, P.couches, .04); if (gardien.etat === "fini") P.calme = anime(P.calme, 1, .01); },
    apresMouvement: P => {
      if (gardien.etat === "fini" || heros.etat !== "libre" || suiteEnAttente || gardien.etat === "questions") return;
      const x = heros.x; heros.x = Math.max(0, heros.x - .7);
      if (obstacles().some(o => recouvre(boiteHeros(), o))) heros.x = x;
    },
    effetBon: (P, k) => { P.couches = k; P.eclat = 30; son("bois"); },
    passer: P => { P.couches = 4; },
    dessinerDevant: devantIgloo,
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "L'igloo est fini, la tempête se calme… Entre te mettre au chaud, dans la lumière !" : gardien.etat === "questions" ? "Une rangée de blocs de neige se taille et se pose toute seule…" : "La tempête te repousse en arrière ! Avance jusqu'à Skadi, près de l'igloo, en sautant par-dessus les congères.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Le vent te pousse vers la gauche : avance quand même jusqu'à Skadi. Ses questions portent sur les volumes : volume d'un pavé = longueur × largeur × hauteur ; un cube de 1 dm de côté a un volume de 1 dm³, c'est-à-dire 1 litre. Chaque bonne réponse ajoute une rangée de blocs à l'igloo.",
    transition: "À l'aube, la tempête est passée. Du sommet, tu vois tout en bas le fjord qui brille : il est temps de redescendre."
  },
  {
    titre: "Escale 10", nom: "Le raid du crapaud", court: "Raid", sorte: "raid", sansVol: true,
    fixe: true, sansEnchainer: true, bonnes: 4, compteur: "Raids gagnés :", muninn: 3,
    touches: "Clique sur l'étape suivante (elle brille) : ton drakkar y vogue et la longueur du trajet s'écrit. Reviens au point vert, puis réponds à droite.",
    init: () => ({ R: null, nav: null, butin: 0, fin: 0, intro: 0, carte: false }),
    bouton: P => P.intro === 124 && !P.pret ? { texte: "🗺 Voir la dalle de Tyr (Entrée)", fn: () => { P.pret = true; afficherQuestion(); } } : null,
    demarrer: () => chargerGeoGebra(() => {}),
    // la question ne vient qu'une fois le tour fait ; le raid, lui, est tiré avant (nouveauRaid)
    question: (k, P) => ({ ...qRaid(P.R), bulle: ["Bienvenue à ma table de guerre, petit crapaud ! Ton drakkar a fait le tour du raid : combien de kilomètres a-t-il parcourus ?", "Un raid en triangle aux trois côtés égaux : combien de kilomètres en tout ?", "Un raid en L, tout en angles droits : combien de kilomètres en tout ?", "Dernier raid : une croix ! Combien de kilomètres en tout ?"][Math.min(k, 3)] }),
    maj: P => {
      if (P.intro < INTRO_PORT) { if (P.intro === 124 && !P.pret) { if (!P.attendu) { P.attendu = true; afficherQuestion(); } return; }      // une pause : on lit, puis on clique pour voir la table
        if (++P.intro === 6) son("cor"); if ([12, 37, 62, 87].includes(P.intro)) son("saut"); if (P.intro === 130) { son("magie"); afficherQuestion(); } }
      else if (!P.carte && gardien.etat === "questions" && !question && (ggbRaid || ggbEchec)) { P.carte = true; montrerCarteRaid(true); nouveauRaid(P, 0); }
      if (P.carte) majPion(P);
      if (P.nav && P.nav.fait >= P.R.pts.length && !P.nav.pose && !question && !suiteEnAttente && gardien.etat === "questions") { P.nav.pose = true; poserQuestion(); }
      if (gardien.etat === "fini") { if (++P.fin === 20) son("bravo"); if (P.fin === 90) { P.carte = false; montrerCarteRaid(false); plateauFranchi(); } }
    },
    effetBon: (P, k, q) => { if (q.raid) { P.butin++; son("argent"); } apres(50, () => { if (gardien.etat === "questions") nouveauRaid(P, gardien.justes); }); },
    apresFaux: P => nouveauRaid(P, gardien.justes),
    testAvancer: P => { if (P.intro < INTRO_PORT) { P.intro = INTRO_PORT; return true; } if (!P.nav) return true; if (P.nav.fait < P.R.pts.length) { P.nav.en = false; P.nav.fait = P.R.pts.length; mesuresCle = ""; return true; } return false; },
    passer: P => { P.butin = 3; },
    attente: P => P.intro < 130 ? "La nuit est tombée sur le fjord. Sous les aurores, à la lueur des torches, on prépare un voyage : tonneaux, coffres, boucliers… Au fond, le drakkar attend à quai ; sur la grève, la grande dalle de pierre de Tyr." : P.intro < INTRO_PORT ? "Sur sa dalle de pierre, Tyr, le dieu de la guerre, trace la route du drakkar…" : gardien.etat === "fini" ? "Partie gagnée ! Tyr frappe la table de pierre de sa main gauche : « Quel chef de raid ! »" : !P.R ? "Tyr pose sa carte sur la table de pierre…" : P.nav && P.nav.en ? "Ton drakkar vogue vers l'étape suivante…" : P.nav && P.nav.fait === 0 ? "Voici ton drakkar, sur le point vert. Clique sur l'étape qui brille : il y voguera, et la longueur du trajet s'écrira." : "Clique sur l'étape qui brille pour continuer le raid, jusqu'au retour au point vert.",
    aide: "Le raid se joue sur la carte de Tyr, en kilomètres. Mène ton drakkar d'étape en étape en cliquant sur l'étape qui brille : à chaque arrivée, la longueur du trajet s'écrit. Quand il est revenu au point vert, la distance parcourue, c'est la somme de tous les trajets (le périmètre du parcours). Additionne les nombres décimaux en alignant les virgules.",
    transition: "Partie gagnée ! Tyr te salue de sa main gauche : « Tu es digne d'Asgard, petit crapaud. Va : la route des dieux t'attend. »"
  },
  {
    titre: "Escale 11", nom: "Le Bifröst", court: "Bifröst", sorte: "bifrost", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30], [192, 72, 48, 108]],
    zone: { x: 20, y: 134, w: 20, h: 16 }, qui: () => "Heimdall, le gardien du pont",
    sortie: { cx: 220, sol: 72, r: 7 },
    bonnes: 6, compteur: "Marches de l'arc-en-ciel :", muninn: 3,
    init: () => ({ marches: [0, 0, 0, 0, 0, 0], fin: 0 }),
    question: k => choisir(k < 2 ? [mPriorites] : k < 4 ? [mAstucieux, mPriorites] : [mCarre, mAstucieux])(),
    maj: P => { P.marches = P.marches.map((v, k) => k < gardien.justes ? anime(v, 1, .06) : v); if (gardien.etat === "fini") P.fin++; },
    obstacles: (P, o) => { for (let k = 0; k < gardien.justes; k++) o.push(marcheArc(k)); },
    effetBon: (P, k) => { degager(marcheArc(k - 1)); son("magie"); },
    finir: () => son("cor"),
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Le pont arc-en-ciel est complet ! Monte jusqu'à Asgard et entre dans la lumière." : gardien.etat === "questions" ? "Une nouvelle couleur s'allume…" : "Voici le Bifröst, le pont arc-en-ciel qui mène à Asgard, le monde des dieux. Odin t'attend ! Mais Heimdall, le gardien, ne laisse passer que ceux qui calculent bien.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va toucher Heimdall. Six calculs : chaque bonne réponse allume une marche de l'arc-en-ciel. Attention aux priorités : on calcule d'abord ce qui est entre parenthèses, puis les multiplications, puis les additions et les soustractions. Avec les six marches, monte jusqu'à Asgard.",
    transition: "Le Bifröst te mène jusqu'à Asgard, couverte de neige : c'est Jól, la grande fête du milieu de l'hiver ! Odin t'accueille près d'un immense sapin…"
  },
  {
    titre: "Escale 12", nom: "Jól à Asgard", court: "Jól", sorte: "jol", final: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 20, y: 134, w: 22, h: 16 }, qui: () => "Odin, le père de tous",
    sortie: { cx: 116, sol: 80, r: 7 },
    bonnes: 5, compteur: "Branches décorées :", muninn: 2,
    init: () => ({ branches: [0, 0, 0, 0, 0], arrivees: [0, 0, 0, 0, 0], etoile: 0 }),
    question: k => choisir([[mMinutesFestin, mBuche], [mDureeJour, mDouzeNuits], [mDouzeNuits, mMinutesFestin], [mDifferenceSolstice, mDureeJour], [mDureeJour, mDifferenceSolstice, mBuche]][k])(),
    maj: P => {
      P.branches = P.branches.map((v, k) => k < gardien.justes ? anime(v, 1, .06) : v);
      P.arrivees = P.arrivees.map((v, k) => k < gardien.justes ? anime(v, 1, .015) : v);
      if (gardien.etat === "fini") P.etoile = anime(P.etoile, 1, .02);
    },
    obstacles: (P, o) => { for (let k = 0; k < gardien.justes; k++) o.push(BRANCHES[k]); },
    effetBon: (P, k) => { degager(BRANCHES[k - 1]); son("magie"); },
    finir: () => { son("cor"); lancerMusiqueFinale(); },
    dessinerDevant: devantJol,
    attente: P => P.intro < INTRO_HALL ? "Devant la grande halle de Tyr, sous les aurores, se dresse une table de pierre magique…" : P.intro < INTRO_HALL + INTRO_TABLE ? "Tyr, grande silhouette de lumière, t'attend derrière sa table de pierre : « Préparons ton raid sur les libellules, petit crapaud ! »" : gardien.etat === "fini" ? "Tous les dieux sont là, l'étoile du sapin s'allume ! Grimpe de branche en branche jusqu'à l'étoile." : gardien.etat === "questions" ? "Une branche s'illumine… et un dieu apparaît pour la fête !" : "Joyeux Jól, petit crapaud ! Odin t'attend près du grand sapin. Va le voir : il a préparé les dernières énigmes de ta saga.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va toucher Odin. Cinq questions sur les durées : une heure fait 60 minutes ; pour calculer une durée, compte jusqu'à l'heure ronde, puis le reste. Une durée s'écrit avec h et min (5 h 20 min). Chaque bonne réponse décore une branche du sapin et fait apparaître un dieu. Grimpe ensuite de branche en branche jusqu'à l'étoile.",
  }
];
function afficherBoutonTafl(P) { const b = $("btnAction"); if (!b.hidden) b.textContent = `♟ Je pose mon roi en (${P.px} ; ${P.py}) (Entrée)`; }

// ---------- Loki, le dieu malin, revient à chaque escale : une question sur la liste, il affirme un résultat faux ----------
let muninnAff = 0;
function dessinerMuninnScene(t) {
  const q = question || (suiteEnAttente && questionCorrigee);
  muninnAff = anime(muninnAff, q && q.muninn ? 1 : 0, .04);
  if (muninnAff <= 0) return;
  ctx.save(); ctx.globalAlpha = muninnAff; crapaudNordique(L - 22, 64 + (1 - muninnAff) * 10, .95, t, { dieu: "loki" }); ctx.restore();
}
// un clic sur la scène, pour les escales qui en ont besoin (peindre les boucliers)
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
// les décors, rangés par sorte
const DECORS = { embarcadere: decorEmbarcadere, detour: decorDetour, chemin: decorChemin, gravure: decorGravure, grotte: decorGrotte, raid: decorRaid, chantier: decorChantier, mer: decorMer, runes: decorRunes, luge: decorLuge, glace: decorGlace, boules: decorBoules, igloo: decorIgloo, geant: decorGeant, marche: decorMarche, tafl: decorTafl, scalde: decorScalde, bifrost: decorBifrost, jol: decorJol };
NIVEAUX.forEach(n => {
  n.dessiner = (P, t) => DECORS[n.sorte](P, t);
  const i0 = n.init; n.init = () => { montrerCarteRaid(false); return i0 ? i0() : {}; };
  const q0 = n.question, d0 = n.dessinerDevant, qui0 = n.qui;
  if (n.muninn != null) n.question = (k, P) => { if (k === n.muninn && !P.muninnFait) { P.muninnFait = true; return qMuninn(); } return q0(k, P); };
  n.dessinerDevant = (P, t) => { if (d0) d0(P, t); dessinerMuninnScene(t); };
  n.qui = (P, q) => q && q.muninn ? "Loki, le dieu malin" : qui0 ? qui0(P, q) : null;
});
