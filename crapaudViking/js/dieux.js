// ============================================================
//  Le crapaud et le corbeau d'Odin — LES DIEUX DESSINÉS d'après le visuel fourni : Urd la Norne, Skadi et son loup, Loki.
//  Chaque figure est dessinée à sa place d'origine (celle de la vitrine) ; placerDieu() la pose ailleurs, à l'échelle voulue.
// ============================================================
const lueur = (x, y, r, c, a) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, .5, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; rond(x, y, r); ctx.restore(); };
const courbe = (pts, couleur, ep) => { ctx.strokeStyle = couleur; ctx.lineWidth = ep; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let k = 1; k < pts.length - 1; k++) { const [x, y] = pts[k], [x2, y2] = pts[k + 1]; ctx.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); } ctx.lineTo(...pts[pts.length - 1]); ctx.stroke(); };
const forme = (pts, couleur) => { ctx.fillStyle = couleur; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let k = 1; k < pts.length; k++) { const [x, y] = pts[k], [x2, y2] = pts[(k + 1) % pts.length]; ctx.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); } ctx.closePath(); ctx.fill(); };

// ---------- les visages : un œil en amande (iris, pupille, reflet, paupière), un modelé d'ombre ----------
function oeil(x, y, l, h, iris, { pupille = "#120e0a", fente = false, lueurC = null, paupiere = "rgba(40,30,25,.55)", blanc = "#efe8dc", vide = false } = {}) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - l, y); ctx.quadraticCurveTo(x, y - h * 1.5, x + l, y - h * .2); ctx.quadraticCurveTo(x, y + h * 1.1, x - l, y); ctx.closePath();
  ctx.fillStyle = blanc; ctx.fill(); ctx.clip();
  if (!vide) { ctx.fillStyle = iris; rond(x + l * .08, y - h * .15, h * .95); ctx.fillStyle = pupille; if (fente) ovale(x + l * .08, y - h * .15, h * .18, h * .8); else rond(x + l * .08, y - h * .15, h * .42); ctx.fillStyle = "rgba(255,255,255,.85)"; rond(x - l * .18, y - h * .5, h * .22); }
  ctx.restore();
  ctx.strokeStyle = paupiere; ctx.lineWidth = .32; ctx.beginPath(); ctx.moveTo(x - l * 1.05, y + .05); ctx.quadraticCurveTo(x, y - h * 1.6, x + l * 1.05, y - h * .2); ctx.stroke();
  if (lueurC) lueur(x, y - h * .1, l * 2.2, lueurC, .35);
}
function modele(x, y, rx, ry, c) { const g = ctx.createRadialGradient(x - rx * .25, y - ry * .25, rx * .2, x, y, rx * 1.1); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(.6, "rgba(0,0,0,0)"); g.addColorStop(1, c); ctx.fillStyle = g; ovale(x, y, rx, ry); }
// ---------- Urd, la Norne : vieille, assise au pied du frêne, elle file le destin et laisse couler le fil dans le puits ----------
function figUrd(t, o = {}) {
  const x = 120;
  // le puits d'Urd, sa lueur et sa brume
  if (o.puits !== false) {
  lueur(114, 160, 26, "140,200,255", .45);
  ctx.fillStyle = "#1d2b3e"; ovale(114, 160, 22, 6); ctx.fillStyle = `rgba(150,210,255,${.55 + .15 * Math.sin(t / 15)})`; ovale(114, 159.5, 18, 4.4);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(220,235,250,${.18 - k * .02})`; ovale(114 + Math.sin(t / 40 + k) * 10, 154 - k * 3, 30 - k * 2, 4); }
  }
  // la robe : grise, à capuche tombée, galonnée d'entrelacs
  forme([[x - 14, 78], [x - 26, 110], [x - 32, 152], [x + 30, 152], [x + 24, 110], [x + 14, 78]], "#3f3a34");
  forme([[x - 12, 80], [x - 10, 112], [x - 18, 150], [x - 6, 150], [x, 108], [x + 6, 150], [x + 18, 150], [x + 10, 112], [x + 12, 80]], "#2f2b26");
  for (const [y, w] of [[116, 22], [146, 30]]) { ctx.strokeStyle = "rgba(170,150,110,.6)"; ctx.lineWidth = .5; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = x - w + k * w / 6; ctx.lineTo(xx, y + (k % 2 ? -1.4 : 1.4)); } ctx.stroke(); }
  // les longs cheveux blancs
  for (let k = 0; k < 9; k++) { const s = k < 4 ? -1 : 1, d = (k % 4) * 2.2; courbe([[x + s * (4 + d * .3), 62], [x + s * (10 + d), 80], [x + s * (11 + d), 100 + Math.sin(t / 30 + k) * 1.5], [x + s * (9 + d), 118]], "rgba(225,228,232,.9)", 1.3); }
  // le visage : long, creusé, ridé ; les yeux blancs de la voyante ; les sourcils broussailleux
  forme([[x - 6.6, 63], [x - 7, 70], [x - 4.6, 76], [x, 78.6], [x + 4.6, 76], [x + 7, 70], [x + 6.6, 63], [x, 58.6]], "#cbc4b6");
  modele(x, 68, 7.2, 10, "rgba(80,70,60,.55)");
  for (const s of [-1, 1]) { ctx.fillStyle = "rgba(90,80,70,.3)"; ovale(x + s * 4.4, 71.6, 1.6, 3, s * .2); }
  ctx.strokeStyle = "rgba(90,80,70,.55)"; ctx.lineWidth = .28;
  for (const y of [61.2, 62.6]) { ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - .8, x + 4, y); ctx.stroke(); }      // les rides du front
  for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + s * 5.4, 66 + k * .8); ctx.lineTo(x + s * 6.8, 65.2 + k * 1.2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x + s * 1.6, 70.6); ctx.quadraticCurveTo(x + s * 3.4, 73.4, x + s * 2.8, 76); ctx.stroke(); }
  oeil(x - 2.8, 66.6, 1.8, .85, "#e8f2f8", { vide: true, blanc: "#eef6fb", paupiere: "rgba(80,70,60,.75)" });
  oeil(x + 2.8, 66.6, 1.8, .85, "#e8f2f8", { vide: true, blanc: "#eef6fb", paupiere: "rgba(80,70,60,.75)" });
  lueur(x - 2.8, 66.6, 2.6, "220,240,255", .3); lueur(x + 2.8, 66.6, 2.6, "220,240,255", .3);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) trait([[x + s * (1 + k * .9), 64.6 - (k % 2) * .3], [x + s * (1.6 + k * .9), 63.6 - (k % 2) * .2]], "rgba(235,238,240,.95)", .35);
  // le nez long et busqué, la bouche mince, aux coins tombants
  trait([[x - .2, 66.4], [x + .5, 70.4], [x + .2, 72.2], [x - .7, 72.4]], "rgba(90,80,70,.75)", .32); ctx.fillStyle = "rgba(70,60,50,.5)"; ovale(x - .9, 72.2, .3, .2); ovale(x + .9, 72.2, .3, .2);
  ctx.strokeStyle = "rgba(110,80,75,.85)"; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(x - 2.4, 75.2); ctx.quadraticCurveTo(x, 74.6, x + 2.4, 75.2); ctx.stroke();
  trait([[x - 2.4, 75.2], [x - 2.9, 76]], "rgba(90,80,70,.6)", .28); trait([[x + 2.4, 75.2], [x + 2.9, 76]], "rgba(90,80,70,.6)", .28);
  trait([[x - 1.4, 77.4], [x + 1.4, 77.4]], "rgba(90,80,70,.35)", .25);
  courbe([[x - 8, 60], [x, 56], [x + 8, 60]], "rgba(225,228,232,.95)", 2.4);
  for (let k = 0; k < 7; k++) { ctx.fillStyle = "#6f8f4a"; ovale(x - 7 + k * 2.3, 58 - Math.sin(k / 6 * Math.PI) * 2, 1.4, .8, k); }
  // le fuseau et le fil du destin, qui descend jusqu'au puits
  trait([[x + 20, 84], [x + 22, 110]], "#7a5a36", .9); ctx.fillStyle = "#b8a27a"; ovale(x + 21, 102, 2.6, 4);
  ctx.fillStyle = "#c9c2b4"; ovale(x + 18, 98, 3, 2.2); ovale(x - 10, 126, 3, 2.2);
  const v = Math.sin(t / 25) * 1.5; courbe([[x + 21, 106], [x + 8, 118 + v], [x - 6, 128], [x - 8, 150 + v * .5], [114, 158]], "rgba(240,240,255,.85)", .35);
  lueur(114, 158, 5, "200,235,255", .6);
}
// ---------- Loki : élancé, cornu, la peau verdâtre zébrée de runes qui luisent, une cape de plumes, un bâton aux deux serpents ----------
function figLoki(t) {
  const x = 46;
  // la cape de plumes noires, derrière
  forme([[x - 12, 58], [x - 28, 110], [x - 34, 168], [x + 26, 168], [x + 20, 110], [x + 12, 58]], "#132219");
  for (let k = 0; k < 14; k++) { const a = -Math.PI * .95 + k * Math.PI * .9 / 13, r = 12 + bruit(k) * 4; poly([[x + Math.cos(a) * 8, 60 + Math.sin(a) * 3], [x + Math.cos(a) * r, 60 + Math.sin(a) * r * .6], [x + Math.cos(a + .1) * 8, 60 + Math.sin(a + .1) * 3]], k % 2 ? "#0e1612" : "#1e2e26"); }
  // les jambes, les bottes
  for (const s of [-1, 1]) { forme([[x + s * 2, 120], [x + s * 9, 122], [x + s * 8, 160], [x + s * 3, 160]], "#2a2019"); forme([[x + s * 2, 156], [x + s * 9, 156], [x + s * 11, 168], [x + s * 1, 168]], "#1a1410"); }
  // la tunique de cuir, les sangles, la ceinture aux clés
  forme([[x - 11, 62], [x - 13, 98], [x - 10, 124], [x + 10, 124], [x + 13, 98], [x + 11, 62]], "#4a3626");
  trait([[x - 10, 64], [x + 10, 104]], "#2e2018", 1.6); trait([[x + 10, 64], [x - 8, 98]], "#2e2018", 1.6);
  ctx.fillStyle = "#2e2018"; ctx.fillRect(x - 12, 110, 24, 4); ctx.fillStyle = "#a08a5a"; ctx.fillRect(x - 2, 110.5, 4, 3);
  for (let k = 0; k < 3; k++) { trait([[x - 8 + k * 3, 114], [x - 8 + k * 3, 120 + k]], "#a08a5a", .5); ctx.fillStyle = "#a08a5a"; rond(x - 8 + k * 3, 121 + k, .8); }
  // un petit serpent qui s'enroule à la ceinture
  courbe([[x + 4, 112], [x + 10, 118], [x + 6, 126], [x + 10, 134]], "#c8d0c8", 1.2);
  // les bras : la peau verdâtre et ses runes lumineuses
  const peau = "#93a56e";
  forme([[x - 11, 64], [x - 18, 88], [x - 20, 116], [x - 15, 118], [x - 13, 90], [x - 7, 70]], peau);
  forme([[x + 11, 64], [x + 18, 80], [x + 26, 86], [x + 27, 82], [x + 20, 74], [x + 9, 62]], peau);
  ctx.fillStyle = peau; for (let k = 0; k < 4; k++) trait([[x - 18 + k * 1.2, 116], [x - 21 + k * 1.6, 122]], peau, .8);
  ctx.save(); ctx.shadowColor = "rgba(160,255,120,.95)"; ctx.shadowBlur = 3 * echelle;
  for (const [pts] of [[[[x - 16, 86], [x - 15, 92], [x - 17, 98]]], [[[x - 18, 104], [x - 16, 108]]], [[[x + 16, 76], [x + 20, 80]]], [[[x - 3, 74], [x + 2, 80], [x - 1, 88]]]]) trait(pts, `rgba(200,255,140,${.7 + .3 * Math.sin(t / 12)})`, .6);
  ctx.restore();
  // le bâton aux deux serpents d'argent, qui luit vert
  const bx = x + 27;
  lueur(bx, 40, 16, "120,255,150", .35);
  trait([[bx, 36], [bx - 1, 170]], "#5a4028", 1.6);
  for (const ph of [0, Math.PI]) { const pts = []; for (let y = 120; y >= 36; y -= 4) pts.push([bx + Math.sin(y / 7 + ph) * 3.4, y]); courbe(pts, "#c8d2cc", 1.3); }
  for (const s of [-1, 1]) { ctx.fillStyle = "#c8d2cc"; ovale(bx + s * 3, 33, 2.2, 1.4, s * .4); ctx.fillStyle = "#4aff9a"; rond(bx + s * 3.6, 32.6, .4); }
  // la tête : un visage étroit et pointu, les oreilles en pointe, les cheveux noirs en bataille, les cornes
  for (let k = 0; k < 10; k++) { const a = -Math.PI + k * Math.PI / 9; poly([[x + Math.cos(a) * 5, 48 + Math.sin(a) * 6], [x + Math.cos(a) * (12 + bruit(k) * 4), 48 + Math.sin(a) * (10 + bruit(k + 2) * 3)], [x + Math.cos(a + .25) * 5, 48 + Math.sin(a + .25) * 6]], "#141a16"); }
  // le visage : étroit, pommettes hautes, menton pointu
  forme([[x - 6, 43], [x - 6.4, 50], [x - 3, 57], [x, 60.5], [x + 3, 57], [x + 6.4, 50], [x + 6, 43], [x, 39.5]], peau);
  for (const s of [-1, 1]) poly([[x + s * 5.8, 47.5], [x + s * 11.5, 44.5], [x + s * 6.2, 52]], peau);
  for (const s of [-1, 1]) trait([[x + s * 6.6, 48.2], [x + s * 10, 46], [x + s * 7, 50.4]], "rgba(60,80,40,.5)", .3);
  modele(x, 50, 6.4, 10, "rgba(40,60,30,.55)");
  for (const s of [-1, 1]) { ctx.fillStyle = "rgba(40,60,30,.35)"; ovale(x + s * 4, 53.4, 1.6, 2.6, s * .3); }      // le creux sous les pommettes
  // les cornes, la mèche
  for (const s of [-1, 1]) { ctx.fillStyle = degrade(28, 44, "#5a5246", "#2a2622"); ctx.beginPath(); ctx.moveTo(x + s * 2, 42.6); ctx.quadraticCurveTo(x + s * 4, 30, x + s * 11, 28); ctx.quadraticCurveTo(x + s * 6, 33, x + s * 4.4, 42.6); ctx.fill(); for (let k = 0; k < 3; k++) trait([[x + s * (3.4 + k * 1.6), 39 - k * 3], [x + s * (4.6 + k * 1.8), 39.6 - k * 3]], "rgba(0,0,0,.35)", .25); }
  poly([[x - 6, 43], [x - 1, 41], [x - 4, 46]], "#141a16"); poly([[x + 1, 40.5], [x + 6, 43.5], [x + 3, 45]], "#141a16");
  // les yeux d'ambre, à pupille fendue, sous des sourcils en flèche
  oeil(x - 2.6, 48.6, 1.9, .95, "#e8a030", { fente: true, blanc: "#f0e0b0", lueurC: "255,180,60" }); oeil(x + 2.6, 48.4, 1.9, .95, "#e8a030", { fente: true, blanc: "#f0e0b0", lueurC: "255,180,60" });
  trait([[x - 5, 46.3], [x - 3, 46.6], [x - .8, 47.4]], "#1a2414", .55); trait([[x + .8, 47.2], [x + 3, 46.2], [x + 5.2, 45.4]], "#1a2414", .55);
  // le nez fin, les narines
  trait([[x - .3, 48.6], [x + .3, 52.6], [x - .6, 53.2]], "rgba(40,55,30,.7)", .3); ctx.fillStyle = "rgba(30,40,22,.6)"; ovale(x - .9, 53.1, .35, .2); ovale(x + .9, 53.1, .35, .2);
  // le sourire en coin, un croc
  ctx.strokeStyle = "#20291a"; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(x - 2.6, 55.4); ctx.quadraticCurveTo(x, 56.4, x + 3.6, 54.2); ctx.stroke();
  trait([[x + 3.6, 54.2], [x + 4.2, 53.6]], "#20291a", .35); poly([[x + 2, 55.2], [x + 2.6, 55.1], [x + 2.3, 56]], "#efe8dc");
  trait([[x - 1.2, 57.2], [x + 1.4, 57.1]], "rgba(40,55,30,.4)", .25);
  ctx.save(); ctx.shadowColor = "rgba(160,255,120,.95)"; ctx.shadowBlur = 2 * echelle; trait([[x, 41.6], [x, 44.6], [x - 1, 43.6]], `rgba(200,255,140,${.7 + .3 * Math.sin(t / 12)})`, .35); ctx.restore();      // une rune au front
}
// ---------- Skadi : la chasseresse en fourrure blanche et cotte de mailles, son arc, sa lance, et son loup blanc ----------
function figSkadi(t, o = {}) {
  const x = 190;
  // le rocher enneigé sous ses pieds
  if (o.rocher !== false) {
  forme([[164, 180], [168, 152], [186, 146], [214, 148], [240, 150], [240, 180]], "#3a4252");
  forme([[166, 154], [186, 147], [214, 149], [240, 151], [240, 156], [200, 154], [168, 158]], "#eef4fa");
  }
  // la grande cape de fourrure blanche
  forme([[x - 12, 64], [x - 22, 100], [x - 24, 146], [x + 18, 146], [x + 20, 100], [x + 12, 64]], "#e4e8ee");
  ctx.strokeStyle = "rgba(150,160,175,.6)"; ctx.lineWidth = .4; for (let k = 0; k < 24; k++) { const xx = x - 22 + bruit(k + 200) * 40, yy = 70 + bruit(k + 230) * 74; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + .6, yy + 3); ctx.stroke(); }
  // les jambes, les bottes fourrées et lacées
  for (const s of [-1, 1]) { forme([[x + s * 1.5, 118], [x + s * 8, 118], [x + s * 7, 140], [x + s * 2, 140]], "#4a4e58"); forme([[x + s * 1, 136], [x + s * 9, 136], [x + s * 10, 150], [x + s * 0, 150]], "#e4e8ee"); for (let k = 0; k < 3; k++) trait([[x + s * 1.5, 139 + k * 3.5], [x + s * 8.5, 141 + k * 3.5]], "#6a5a46", .5); }
  // la cotte de mailles, la tunique, la ceinture et la bourse
  forme([[x - 10, 66], [x - 11, 96], [x - 9, 120], [x + 9, 120], [x + 11, 96], [x + 10, 66]], "#8a929c");
  ctx.fillStyle = "rgba(60,66,76,.5)"; for (let yy = 70; yy < 96; yy += 2) for (let xx = x - 9; xx < x + 9; xx += 2) rond(xx + (yy % 4 ? 1 : 0), yy, .35);
  forme([[x - 10, 96], [x - 12, 122], [x + 12, 122], [x + 10, 96]], "#d8dce2"); trait([[x - 9, 110], [x + 9, 110]], "#8a7a5a", .6);
  ctx.fillStyle = "#5a4430"; ctx.fillRect(x - 11, 94, 22, 3.4); ctx.fillStyle = "#6a5038"; ovale(x + 7, 101, 3, 3.4);
  trait([[x - 9, 66], [x + 8, 92]], "#5a4430", 1.4);
  // le col de fourrure, la tête, les tresses blanches
  forme([[x - 13, 66], [x - 8, 58], [x + 8, 58], [x + 13, 66], [x, 70]], "#f2f4f8");
  // le visage : ovale fin, la mâchoire nette, la peau pâle de l'hiver
  forme([[x - 5.6, 45], [x - 6, 51], [x - 3.6, 56.4], [x, 58.4], [x + 3.6, 56.4], [x + 6, 51], [x + 5.6, 45], [x, 41.4]], "#ece5de");
  modele(x, 50, 6, 8.4, "rgba(150,130,125,.45)");
  for (const s of [-1, 1]) { ctx.fillStyle = "rgba(230,170,170,.25)"; ovale(x + s * 3.6, 52.4, 1.6, 1); }
  for (const s of [-1, 1]) courbe([[x + s * 5, 44], [x + s * 7, 54], [x + s * 6, 64]], "#f4f4f6", 2.2);
  const tresse = []; for (let k = 0; k < 8; k++) tresse.push([x + 6 + Math.sin(k) * .8, 56 + k * 4]); courbe(tresse, "#f2f2f4", 2); for (let k = 0; k < 7; k++) trait([[x + 5, 58 + k * 4], [x + 7.4, 59.6 + k * 4]], "rgba(170,175,185,.7)", .35);
  courbe([[x - 6, 46], [x, 41], [x + 6, 46]], "#f4f4f6", 2.6);
  // les yeux bleu pâle, les cils, les sourcils clairs et droits
  oeil(x - 2.4, 49.8, 1.7, .85, "#8fc8f0", { pupille: "#1a2a3a", blanc: "#f6f8fa", paupiere: "rgba(90,80,80,.7)", lueurC: "170,215,255" });
  oeil(x + 2.4, 49.8, 1.7, .85, "#8fc8f0", { pupille: "#1a2a3a", blanc: "#f6f8fa", paupiere: "rgba(90,80,80,.7)", lueurC: "170,215,255" });
  for (const s of [-1, 1]) { trait([[x + s * .9, 47.8], [x + s * 2.6, 47.2], [x + s * 4.2, 47.6]], "rgba(190,185,180,.95)", .45); trait([[x + s * 4, 49.6], [x + s * 4.6, 49.1]], "rgba(70,60,60,.7)", .25); }
  // le nez droit, la bouche fine et grave
  trait([[x + .2, 50], [x + .4, 53.2], [x - .4, 53.6]], "rgba(150,125,120,.7)", .28); ctx.fillStyle = "rgba(140,110,105,.45)"; ovale(x - .7, 53.6, .3, .18); ovale(x + .7, 53.6, .3, .18);
  ctx.fillStyle = "#c48f8a"; ctx.beginPath(); ctx.moveTo(x - 1.8, 55.4); ctx.quadraticCurveTo(x, 54.8, x + 1.8, 55.4); ctx.quadraticCurveTo(x, 56.4, x - 1.8, 55.4); ctx.fill();
  trait([[x - 1.8, 55.4], [x + 1.8, 55.4]], "rgba(120,80,78,.7)", .2);
  // l'arc, dans la main gauche
  const ax = x - 18; ctx.strokeStyle = "#7a5030"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ax - 6, 72); ctx.quadraticCurveTo(ax + 6, 104, ax - 2, 140); ctx.stroke(); trait([[ax - 6, 72], [ax - 2, 140]], "rgba(240,240,240,.8)", .3);
  forme([[x - 11, 70], [x - 16, 92], [x - 14, 104], [x - 10, 92]], "#d8dce2"); ctx.fillStyle = "#e9e4de"; ovale(ax + 3, 104, 2.4, 2);
  // la lance, dans la main droite
  trait([[x + 16, 150], [x + 20, 30]], "#5a4028", 1.2); poly([[x + 20, 22], [x + 22.4, 32], [x + 20, 34], [x + 17.8, 31]], "#c8ccd2");
  forme([[x + 11, 70], [x + 16, 90], [x + 18, 100], [x + 14, 92]], "#d8dce2"); ctx.fillStyle = "#e9e4de"; ovale(x + 18, 96, 2.2, 2);
  // le loup blanc, assis près d'elle
  if (o.loup !== false) {
  const lx = 224, lb = 150, h = Math.sin(t / 40) * .4;
  forme([[lx - 10, lb], [lx - 9, lb - 14], [lx - 3, lb - 22], [lx + 6, lb - 20], [lx + 9, lb - 8], [lx + 10, lb]], "#e8ecf2");
  forme([[lx - 7, lb - 20 + h], [lx - 10, lb - 30 + h], [lx - 6, lb - 34 + h], [lx + 2, lb - 33 + h], [lx + 6, lb - 26 + h], [lx + 2, lb - 18]], "#f2f4f8");
  for (const s of [-1, 1]) poly([[lx - 2 + s * 4, lb - 32 + h], [lx - 2 + s * 6, lb - 39 + h], [lx - 2 + s * 1.4, lb - 33.6 + h]], "#e2e6ec");
  ctx.fillStyle = "#9ad0ff"; ovale(lx - 4.6, lb - 28 + h, .9, .6); ovale(lx + .6, lb - 28 + h, .9, .6);
  ctx.fillStyle = "#2a2a30"; ovale(lx - 2, lb - 23.6 + h, 1.1, .8);
  ctx.strokeStyle = "rgba(150,160,175,.6)"; ctx.lineWidth = .4; for (let k = 0; k < 10; k++) { const xx = lx - 9 + bruit(k + 400) * 18, yy = lb - 18 + bruit(k + 410) * 16; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + .5, yy + 2.6); ctx.stroke(); }
  courbe([[lx + 9, lb - 2], [lx + 16, lb - 4], [lx + 18, lb - 10]], "#e8ecf2", 3);
  }
}
// poser une figure : (ox, oy) son point d'appui d'origine, (x, y) où la poser, s l'échelle, a l'opacité
function placerDieu(fig, o, ox, oy, x, y, s, t, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-ox, -oy); fig(t, o); ctx.restore(); }
const URD_APPUI = [120, 152], SKADI_APPUI = [190, 150], LOKI_APPUI = [46, 168];
