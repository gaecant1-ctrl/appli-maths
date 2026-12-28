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
  // la tête (cheveux, visage, couronne) : o.secoue la fait aller de gauche à droite, pivotant au cou (« non »)
  ctx.save(); if (o.secoue) { ctx.translate(x, 80); ctx.rotate(o.secoue * .04); ctx.translate(-x + o.secoue, -80); }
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
  ctx.restore();
  // le fuseau et le fil du destin, qui descend jusqu'au puits
  trait([[x + 20, 84], [x + 22, 110]], "#7a5a36", .9); ctx.fillStyle = "#b8a27a"; ovale(x + 21, 102, 2.6, 4);
  ctx.fillStyle = "#c9c2b4"; ovale(x + 18, 98, 3, 2.2); ovale(x - 10, 126, 3, 2.2);
  const v = Math.sin(t / 25) * 1.5; courbe([[x + 21, 106], [x + 8, 118 + v], [x - 6, 128], [x - 8, 150 + v * .5], [114, 158]], "rgba(240,240,255,.85)", .35);
  lueur(114, 158, 5, "200,235,255", .6);
}
// ---------- Loki, d'après l'image fournie par l'enseignant : un dieu rusé au visage fin, au sourire en coin et au regard
// en dessous ; un bandeau de bronze ciselé à deux petites cornes, de longs cheveux sombres en bataille, des tresses à perles ;
// une tunique de lin vert lacée au col, un baudrier, des brassards de cuir à runes ; une fourrure sur une épaule, une cape
// sombre effilochée sur l'autre, fermée par une broche en serpent ; un couteau dans une main, une ficelle dans l'autre. Pieds en (46, 168).
function figLoki(t) {
  const x = 46, vent = Math.sin(t / 22), PEAU = "#ecd8c2", PEAU2 = "#c4a68c", LIN = ["#5a6a48", "#3e4c32", "#263020"], CHEV = "#1e1a18", CUIR = "#5e3e24";
  const vert = a => `rgba(120,255,180,${a})`;
  // la cape sombre, usée, aux bords effilochés : elle tombe surtout du côté droit (pour nous)
  const capeBas = (x0, x1, y, n, gr) => { const p = []; for (let k = 0; k <= n; k++) { const u = k / n; p.push([x0 + u * (x1 - x0) + vent * u, y + (k % 2 ? 7 : 1) + bruit(k + gr) * 4]); } return p; };      // le bord effiloché
  const CAPE = degrade(56, 162, "#3e3c44", "#27252c", "#141218");
  forme([[x - 11, 58], [x - 19, 86], [x - 22, 120], [x - 22, 152], ...capeBas(x - 22, x + 24, 152, 12, 31), [x + 24 + vent, 120], [x + 21, 86], [x + 12, 58]], CAPE);
  for (const k of [-18, -10, -3, 6, 14, 20]) trait([[x + k * .7, 72], [x + k, 154]], "rgba(0,0,0,.3)", .5);      // les plis
  for (const [a, b] of [[-19, 128], [19, 140]]) trait([[x + a, b], [x + a + 2.4, b + 1.6]], "rgba(150,140,160,.35)", .3);      // des accrocs
  // les cheveux de derrière : longs, sombres, en bataille, jusqu'à la poitrine
  forme([[x - 7, 38], [x - 10, 50], [x - 11, 64], [x - 8, 70], [x - 4, 62], [x + 4, 62], [x + 8, 70], [x + 11, 64], [x + 10, 50], [x + 7, 38], [x, 33]], CHEV);
  // une brume verte qui tourne à ses pieds
  for (let k = 0; k < 5; k++) { const u = (t / 120 + k / 5) % 1; ctx.fillStyle = vert(.16 * Math.sin(u * Math.PI)); ovale(x - 10 + k * 5 + Math.sin(t / 30 + k) * 3, 167 - u * 4, 7 - u * 2, 1.8); }
  // les jambes, les bandes croisées, les bottes de cuir
  for (const sg of [-1, 1]) {
    forme([[x + sg * 1.4, 118], [x + sg * 8.6, 119], [x + sg * 8, 156], [x + sg * 2.6, 156]], degrade(118, 156, "#3a342c", "#1e1a16"));
    for (let k = 0; k < 5; k++) trait([[x + sg * 2.6, 134 + k * 4.4], [x + sg * 8.2, 136.4 + k * 4.4]], "rgba(130,110,84,.55)", .6);
    forme([[x + sg * 1.6, 152], [x + sg * 9, 152], [x + sg * 11, 168], [x + sg * .6, 168]], degrade(150, 168, "#6a4a30", "#2e2014"));
    trait([[x + sg * 3, 160], [x + sg * 6.6, 159.6]], "rgba(255,230,200,.3)", .5);
  }
  // la tunique de lin vert, évasée sous la ceinture
  forme([[x - 10, 62], [x - 12, 84], [x - 10, 106], [x - 13, 124], [x, 126], [x + 13, 124], [x + 10, 106], [x + 12, 84], [x + 10, 62], [x, 64]], degrade(62, 126, ...LIN));
  ctx.save(); ctx.globalAlpha *= .3; forme([[x + 3, 66], [x + 11, 68], [x + 12, 96], [x + 12, 124], [x + 5, 110]], "#000"); ctx.restore();
  for (const k of [-6, 0, 6]) trait([[x + k * .8, 110], [x + k, 124]], "rgba(0,0,0,.2)", .4);      // les plis de la jupe
  // le col en V, lacé d'un cordon
  forme([[x - 2.8, 58.6], [x + 2.8, 58.6], [x, 67]], PEAU); ctx.fillStyle = "rgba(120,90,70,.3)"; ovale(x, 61, 1.6, .6);
  for (let k = 0; k < 3; k++) trait([[x - 1.6 + k * .45, 60.4 + k * 2], [x + 1.6 - k * .45, 61.6 + k * 2]], "#8a7050", .3);
  trait([[x - 2.8, 58.6], [x, 67], [x + 2.8, 58.6]], "#2a3420", .4);
  // le baudrier de cuir ciselé, en travers
  forme([[x + 8, 62], [x + 11, 64], [x - 8, 106], [x - 11, 104]], CUIR); for (let k = 0; k < 7; k++) { const u = k / 7; trait([[x + 9.4 - u * 19, 64.6 + u * 40], [x + 8.4 - u * 19, 66.8 + u * 40]], "#c0a070", .25); }
  // la ceinture, la boucle carrée, le bout qui pend, la bourse
  forme([[x - 11, 104], [x + 11, 104], [x + 11, 109], [x - 11, 109]], CUIR); trait([[x - 11, 104.4], [x + 11, 104.4]], "rgba(255,220,170,.25)", .3);
  ctx.strokeStyle = "#c8b080"; ctx.lineWidth = .6; ctx.strokeRect(x + 1, 104.2, 3.4, 4.6); trait([[x + 2.6, 104.4], [x + 2.6, 108.6]], "#c8b080", .4);
  forme([[x + 3, 108.6], [x + 4.6, 108.6], [x + 4.2, 117], [x + 3.2, 117]], CUIR);
  forme([[x - 13.6, 107], [x - 7.6, 107], [x - 7.4, 116], [x - 13.8, 116]], degrade(107, 116, "#7a5434", "#4a3220")); forme([[x - 13.8, 106.6], [x - 7.4, 106.6], [x - 8, 111], [x - 13.2, 111]], "#6a4a2e"); ctx.fillStyle = "#c8b080"; rond(x - 10.6, 110.4, .5);
  // le bras levé (à gauche pour nous) : la manche, le brassard lacé, la main qui fait pendre une ficelle
  forme([[x - 9, 63], [x - 14, 65], [x - 18.4, 87], [x - 13.4, 89], [x - 10, 74]], degrade(63, 89, LIN[0], LIN[1]));
  // le pan gauche de la cape (pour nous) : comme l'autre, il couvre l'épaule, le haut du bras et la moitié du corps ; l'avant-bras en sort
  forme([[x - 3, 59], [x - 12, 60], [x - 19, 74], [x - 22, 104], [x - 23, 150], ...capeBas(x - 23, x - 4, 150, 7, 81), [x - 4.6, 124], [x - 6.4, 100], [x - 5.4, 80], [x - 3.4, 66]], degrade(58, 158, "#46444c", "#2c2a32", "#18161c"));
  ctx.save(); ctx.globalAlpha *= .5; forme([[x - 14, 66], [x - 19, 74], [x - 22, 104], [x - 23, 150], [x - 18, 150], [x - 17, 100]], "#0c0a10"); ctx.restore();
  courbe([[x - 3.6, 66], [x - 5.6, 82], [x - 6.4, 100], [x - 4.8, 124], [x - 4.4, 150]], "rgba(170,160,180,.35)", .4);
  for (const k of [10, 15]) trait([[x - k * .9, 80], [x - k - 2, 148]], "rgba(0,0,0,.3)", .4);
  forme([[x - 18.6, 90], [x - 13.4, 88], [x - 16, 72], [x - 21, 73.4]], degrade(72, 90, LIN[0], LIN[2]));
  forme([[x - 21.2, 75], [x - 16.2, 74], [x - 14.6, 84], [x - 19.6, 85.6]], degrade(74, 86, "#7a5232", "#4a3020")); for (let k = 0; k < 4; k++) trait([[x - 20.6 + k * .4, 77 + k * 2], [x - 16 + k * .3, 76.2 + k * 2]], "#d0b080", .28);
  forme([[x - 21, 73.4], [x - 21.6, 69], [x - 21, 65.6], [x - 19.8, 65.2], [x - 19.6, 67.4], [x - 19, 65], [x - 17.8, 65.2], [x - 17.8, 68.4], [x - 16.2, 69.4], [x - 16.4, 71], [x - 17.6, 71], [x - 16.6, 73.4]], degrade(65, 74, "#f2e0cc", PEAU, "#d4b8a0"));
  for (const k of [-20.4, -19.2]) trait([[x + k + .4, 66.6], [x + k + .5, 69]], "rgba(120,82,62,.45)", .2);
  { const s = Math.sin(t / 14) * 1.2; courbe([[x - 19.6, 66], [x - 18.4, 71 + s * .3], [x - 16 + s, 77], [x - 15.4 + s, 79]], "#c8b48a", .3); ctx.fillStyle = "#b89a60"; ovale(x - 15.4 + s, 80, .7, 1); ctx.fillStyle = "#e8d8a8"; rond(x - 15.6 + s, 79.6, .25); }      // la ficelle et son petit nœud
  // le bras plié devant lui (à droite pour nous) : la manche, le brassard à runes, la main qui tient le couteau
  forme([[x + 9, 63], [x + 14, 65], [x + 17.4, 86], [x + 12.4, 88.6], [x + 9.6, 74]], degrade(63, 89, LIN[1], LIN[2]));
  forme([[x + 3, 59], [x + 12, 60], [x + 19, 74], [x + 22, 104], [x + 23, 150], ...capeBas(x + 23, x + 4, 150, 7, 71), [x + 4.6, 124], [x + 6.4, 100], [x + 5.4, 80], [x + 3.4, 66]], degrade(58, 158, "#46444c", "#2c2a32", "#18161c"));
  ctx.save(); ctx.globalAlpha *= .5; forme([[x + 14, 66], [x + 19, 74], [x + 22, 104], [x + 23, 150], [x + 18, 150], [x + 17, 100]], "#0c0a10"); ctx.restore();      // l'ombre du côté extérieur
  courbe([[x + 3.6, 66], [x + 5.6, 82], [x + 6.4, 100], [x + 4.8, 124], [x + 4.4, 150]], "rgba(170,160,180,.35)", .4);      // la lumière sur le bord
  for (const k of [10, 15]) trait([[x + k * .9, 80], [x + k + 2, 148]], "rgba(0,0,0,.3)", .4);
  forme([[x + 17.4, 84], [x + 14.6, 89.6], [x + 6, 94.4], [x + 4.6, 89.4]], degrade(84, 94, LIN[0], LIN[1]));
  forme([[x + 15.4, 84.4], [x + 17.4, 87.6], [x + 11.4, 91.8], [x + 9.6, 88.2]], degrade(84, 92, "#7a5232", "#4a3020"));
  for (let k = 0; k < 3; k++) trait([[x + 14.6 - k * 1.6, 86.6 + k * .9], [x + 15.2 - k * 1.6, 88 + k * .9]], "#d8c088", .25);      // les runes gravées
  trait([[x + 10.6, 88.6], [x + 16.4, 85]], "#2e1e12", .3);
  // le manche du couteau, la main, puis la lame qui pointe vers le bas
  forme([[x + .6, 87.4], [x + 2, 86.2], [x + 6.4, 92.2], [x + 5, 93.4]], "#6a4a2a"); ctx.fillStyle = "#c8b080"; rond(x + 1, 86.8, .7);
  ctx.fillStyle = PEAU; ovale(x + 4.4, 91.2, 2.6, 2.2, .5); ctx.fillStyle = PEAU2; for (let k = 0; k < 3; k++) ovale(x + 2.8 + k * 1.2, 92.8 + k * .5, .7, .5, .5);
  trait([[x + 5.4, 93.6], [x + 7.6, 92.2]], "#c8b080", .7);      // la garde
  forme([[x + 6, 93.4], [x + 7.6, 92.8], [x + 14.4, 107], [x + 13.6, 109.4], [x + 12.4, 107.6]], degrade(92, 109, "#f4f2ec", "#b8bcc4", "#8a909a"));
  trait([[x + 6.8, 93.6], [x + 13.4, 107.8]], "rgba(110,110,120,.6)", .2); trait([[x + 7.4, 93.2], [x + 14, 106.8]], "rgba(255,255,255,.7)", .2);
  // la fourrure sur l'épaule gauche (pour nous), la cape sur l'autre, fermée par une broche en serpent d'or
  forme([[x - 14, 58], [x - 6, 57], [x - 1, 60], [x - 3, 64], [x - 8, 68], [x - 13, 71], [x - 16, 66]], degrade(56, 72, "#b4a080", "#7a6648", "#4e4030"));
  ctx.strokeStyle = "rgba(50,40,28,.55)"; ctx.lineWidth = .28; for (let k = 0; k < 12; k++) { const u = k / 11, xx = x - 15 + u * 13, yy = 59 + bruit(k + 51) * 8; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + .4, yy + 2.6); ctx.stroke(); }
  forme([[x + 2, 60], [x + 9, 58], [x + 14, 62], [x + 15.6, 68], [x + 11, 66], [x + 5, 64]], degrade(58, 68, "#46444a", "#2a282e"));
  ctx.strokeStyle = "#d8b860"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x + 9.4, 59.4); ctx.bezierCurveTo(x + 12.4, 59, x + 12.4, 62.6, x + 9.6, 63); ctx.bezierCurveTo(x + 6.8, 63.4, x + 6.8, 67, x + 9.8, 66.6); ctx.stroke();      // la broche en S, comme un serpent
  ctx.fillStyle = "#d8b860"; ovale(x + 9, 59.4, .8, .6); ctx.fillStyle = "#1a1410"; rond(x + 8.8, 59.2, .18); ctx.fillStyle = "rgba(255,245,200,.7)"; rond(x + 11.4, 61, .25);
  // le cou, la tête au visage fin
  forme([[x - 2.2, 51], [x + 2.2, 51], [x + 2.8, 59], [x - 2.8, 59]], degrade(51, 59, PEAU2, "#d8bea4"));
  trait([[x - 1.6, 55], [x - .6, 58]], "rgba(120,90,70,.4)", .25);      // le tendon du cou
  for (const sg of [-1, 1]) { forme([[x + sg * 5.4, 43.4], [x + sg * 8.4, 41.6], [x + sg * 6.2, 48.4]], PEAU); forme([[x + sg * 5.8, 44.2], [x + sg * 7.6, 42.8], [x + sg * 6.2, 47]], "#c8a088"); }      // les oreilles un peu pointues
  forme([[x - 5.6, 39], [x - 6, 45.6], [x - 4.8, 50.6], [x - 2, 54.6], [x, 55.6], [x + 2, 54.6], [x + 4.8, 50.6], [x + 6, 45.6], [x + 5.6, 39], [x, 36.4]], degrade(36, 56, "#f2e0cc", PEAU, "#d4b8a0"));
  modele(x, 46, 5.8, 9.6, "rgba(110,80,60,.35)");
  for (const sg of [-1, 1]) { ctx.fillStyle = "rgba(120,86,66,.22)"; ovale(x + sg * 3.9, 50.2, 1.1, 2, sg * .35); }      // les joues un peu creuses sous les pommettes
  ctx.fillStyle = "rgba(70,60,56,.16)"; ctx.beginPath(); ctx.moveTo(x - 4.6, 50); ctx.quadraticCurveTo(x - 3, 55, x, 55.6); ctx.quadraticCurveTo(x + 3, 55, x + 4.6, 50); ctx.quadraticCurveTo(x, 53.2, x - 4.6, 50); ctx.fill();      // l'ombre de barbe naissante
  // les yeux : paupières lourdes, regard en dessous, iris gris-vert ; les cernes ; un sourcil plus haut
  for (const sg of [-1, 1]) {
    const ex = x + sg * 2.5, ey = 45.6 - (sg > 0 ? .15 : 0);
    ctx.fillStyle = "rgba(90,66,60,.32)"; ovale(ex, ey - .5, 2.2, 1.3);      // l'ombre de l'orbite
    ctx.save(); ctx.beginPath(); ctx.moveTo(ex - 1.9, ey + .2); ctx.quadraticCurveTo(ex, ey - .9, ex + 1.9, ey - .1); ctx.quadraticCurveTo(ex, ey + .9, ex - 1.9, ey + .2); ctx.closePath();
    ctx.fillStyle = "#efe6da"; ctx.fill(); ctx.clip(); ctx.fillStyle = "#7a9070"; rond(ex + sg * .1, ey + .05, .82); ctx.fillStyle = "#141210"; rond(ex + sg * .1, ey + .05, .36); ctx.fillStyle = "rgba(255,255,255,.85)"; rond(ex - .2, ey - .25, .16);
    ctx.fillStyle = "rgba(150,110,96,.75)"; ctx.fillRect(ex - 2.2, ey - 1.6, 4.4, 1.25); ctx.restore();      // la paupière lourde, à demi baissée
    trait([[ex - 2, ey], [ex - .6, ey - .5], [ex + 1.2, ey - .5], [ex + 2.1, ey - .1]], "#1a1412", .45);
    trait([[ex - 1.4, ey + 1.1], [ex + 1.2, ey + 1]], "rgba(110,76,66,.4)", .25);      // le cerne
  }
  trait([[x - 4.8, 42.6], [x - 3, 42.2], [x - 1, 43]], "#2a2220", .5); trait([[x + 1, 42.4], [x + 3, 41.2], [x + 5, 41.6]], "#2a2220", .5);
  // le nez long et droit, la lumière sur l'arête
  trait([[x - .2, 44.6], [x + .3, 49.6], [x + .8, 50.6], [x - .2, 51]], "rgba(120,82,62,.6)", .3); ctx.fillStyle = "rgba(255,245,230,.5)"; ovale(x - .1, 47.6, .28, 1.8);
  ctx.fillStyle = "rgba(110,70,55,.4)"; ovale(x - .8, 50.9, .3, .18); ovale(x + .8, 50.9, .3, .18);
  // le sourire en coin, lèvres fines ; le pli de la joue du côté qui sourit
  ctx.fillStyle = "#c08a7c"; ctx.beginPath(); ctx.moveTo(x - 2, 52.8); ctx.quadraticCurveTo(x + .6, 53.9, x + 2.8, 52); ctx.quadraticCurveTo(x + .6, 53.2, x - 2, 52.8); ctx.fill();
  ctx.strokeStyle = "#5a3028"; ctx.lineWidth = .38; ctx.beginPath(); ctx.moveTo(x - 2, 52.8); ctx.quadraticCurveTo(x + .6, 53.5, x + 2.8, 52); ctx.stroke();
  trait([[x + 2.8, 52], [x + 3.3, 51.2]], "#5a3028", .28); courbe([[x + 3.4, 49.6], [x + 3.9, 51.4], [x + 3.4, 53]], "rgba(120,82,62,.35)", .25);
  trait([[x - 1, 54.6], [x + 1, 54.6]], "rgba(120,82,62,.3)", .25);
  // les cheveux de devant, sombres et en bataille, avec des mèches qui tombent sur le front et les joues
  forme([[x - 6.4, 47], [x - 7.2, 38.6], [x - 3.4, 33.6], [x + 3, 33.4], [x + 7.2, 38], [x + 6.6, 47], [x + 5.8, 41], [x + 3.6, 38.6], [x + 1, 39.6], [x - 1.6, 38.4], [x - 4.4, 39.6], [x - 5.6, 42]], CHEV);
  courbe([[x - 1.2, 38.6], [x - 2.2, 40], [x - 2.8, 41.2]], CHEV, .5); courbe([[x + 2, 38.8], [x + 3, 40.2], [x + 3.4, 41]], CHEV, .4);      // les mèches sur le front
  for (const [a, b] of [[-6.8, 1], [6.8, -1]]) courbe([[x + a, 42], [x + a - b * 1.4, 52], [x + a - b * 2.4, 62], [x + a - b * 2 + vent * .6, 70]], CHEV, 1.3);
  courbe([[x - 3, 34], [x - 6.4, 37.6], [x - 6.8, 44]], "rgba(140,130,140,.35)", .35); courbe([[x + 2.4, 34], [x + 6, 37]], "rgba(140,130,140,.3)", .35);
  // les tresses de chaque côté, avec des perles de bronze, d'os et de rouge
  for (const sg of [-1, 1]) {
    const bx0 = x + sg * 5.2;
    for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? "#141210" : "#2e2824"; ovale(bx0 + sg * k * .05, 49 + k * 1.5, .5, .85, sg * .4); }
    for (const [yy, c] of [[54, "#c8a060"], [58.6, "#e8e0cc"], [63, "#a83a2a"]]) { ctx.fillStyle = c; ovale(bx0 + sg * .3, yy, .6, .75); }
    courbe([[bx0 + sg * .4, 64], [bx0 + sg * .2, 67], [bx0 + sg * .6, 69]], CHEV, .4);
  }
  // le bandeau de bronze ciselé, en pointe sur le front, et ses deux petites cornes recourbées
  for (const sg of [-1, 1]) {
    forme([[x + sg * 5.6, 37.8], [x + sg * 8, 37], [x + sg * 9.8, 35.2], [x + sg * 10.4, 33], [x + sg * 10, 31.4], [x + sg * 9.6, 33.2], [x + sg * 8.4, 34.8], [x + sg * 6.4, 35.4], [x + sg * 5.2, 35.6]], degrade(31, 38, "#f2ead4", "#c8b896", "#8a7a5a"));
    for (let k = 0; k < 3; k++) trait([[x + sg * (6.6 + k * 1.1), 35.4 - k * .5], [x + sg * (6.9 + k * 1.1), 37.2 - k * .9]], "rgba(110,90,60,.45)", .2);      // les anneaux de la corne
  }
  forme([[x - 7, 38.2], [x - 6, 35.4], [x - 2, 34.6], [x, 33.2], [x + 2, 34.6], [x + 6, 35.4], [x + 7, 38.2], [x + 2.4, 37.6], [x, 39.4], [x - 2.4, 37.6]], degrade(33, 40, "#e0c486", "#b08c50", "#6a5430"));
  ctx.strokeStyle = "rgba(70,50,24,.75)"; ctx.lineWidth = .22; ctx.beginPath(); for (let k = -6; k <= 6; k += 1.5) { const y0 = 36.6 + Math.abs(k) * .05; ctx.moveTo(x + k - .7, y0 - .5); ctx.lineTo(x + k, y0 + .4); ctx.lineTo(x + k + .7, y0 - .5); } ctx.stroke();      // les entrelacs ciselés
  trait([[x - 6.6, 35.8], [x - 2, 35], [x, 33.8], [x + 2, 35], [x + 6.6, 35.8]], "rgba(255,240,200,.55)", .22);
}
// ---------- Skadi : la chasseresse en fourrure blanche et cotte de mailles, son arc, sa lance, et son loup blanc ----------
function figSkadi(t, o = {}) {
  const x = 190;
  // le rocher enneigé sous ses pieds
  if (o.rocher !== false) {
  forme([[164, 180], [168, 152], [186, 146], [214, 148], [240, 150], [240, 180]], "#3a4252");
  forme([[166, 154], [186, 147], [214, 149], [240, 151], [240, 156], [200, 154], [168, 158]], "#eef4fa");
  }
  // la magie de l'hiver : une lueur bleutée autour d'elle
  if (o.magie !== false) { lueur(x, 92, 62, "140,200,255", .32 + .06 * Math.sin(t / 30)); lueur(x, 52, 20, "200,235,255", .35); }
  // la grande cape de fourrure blanche, qui flotte, ourlée de mèches de fourrure
  const v = Math.sin(t / 45) * 1.6, gc = ctx.createLinearGradient(x - 28, 0, x + 24, 0);
  gc.addColorStop(0, "#b4c0d0"); gc.addColorStop(.45, "#eef2f6"); gc.addColorStop(1, "#aab6c6");
  ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(x - 12, 63);
  ctx.bezierCurveTo(x - 20, 74, x - 24 + v * .4, 104, x - 28 + v, 146);
  for (let k = 0; k <= 10; k++) { const xx = x - 28 + v + k * (50 + v * 0) / 10; ctx.lineTo(xx, k % 2 ? 151 + bruit(k + 60) * 2 : 146 + bruit(k + 70)); }
  ctx.bezierCurveTo(x + 22 + v * .4, 104, x + 19, 74, x + 12, 63); ctx.closePath(); ctx.fill();
  for (const [x0, x1, c] of [[-14, -22, .5], [-6, -10, .35], [6, 10, .35], [13, 19, .5]]) courbe([[x + x0, 74], [x + (x0 + x1) / 2 + v * .3, 110], [x + x1 + v * .7, 146]], `rgba(120,138,165,${c})`, .7);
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
  // la tête, un peu agrandie autour du cou
  ctx.save(); ctx.translate(x, 60); ctx.scale(1.2, 1.2); ctx.translate(-x, -60);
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
  ctx.restore();
  // l'arc, dans la main gauche
  const ax = x - 18; ctx.strokeStyle = "#7a5030"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ax - 6, 72); ctx.quadraticCurveTo(ax + 6, 104, ax - 2, 140); ctx.stroke(); trait([[ax - 6, 72], [ax - 2, 140]], "rgba(240,240,240,.8)", .3);
  forme([[x - 10, 66], [x - 17, 80], [x - 17.5, 102], [x - 12, 101], [x - 9, 82]], "#d6dce4"); courbe([[x - 12, 72], [x - 15, 88], [x - 15, 98]], "rgba(120,138,165,.5)", .5);
  ctx.fillStyle = "#f4f6f8"; ovale(x - 14.8, 101.5, 3.6, 1.9); ctx.fillStyle = "#e9e4de"; ovale(ax + 3, 104.4, 2.2, 2.4);
  // la lance, dans la main droite
  trait([[x + 16, 150], [x + 20, 30]], "#5a4028", 1.2); poly([[x + 20, 22], [x + 22.4, 32], [x + 20, 34], [x + 17.8, 31]], "#c8ccd2");
  forme([[x + 10, 66], [x + 16, 78], [x + 20, 94], [x + 15, 95], [x + 9, 82]], "#d6dce4"); courbe([[x + 12, 72], [x + 15, 84], [x + 17, 92]], "rgba(120,138,165,.5)", .5);
  ctx.fillStyle = "#f4f6f8"; ovale(x + 17.4, 94.4, 3.4, 1.8); ctx.fillStyle = "#e9e4de"; ovale(x + 18, 97, 2.2, 2.3);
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
  if (o.magie !== false) for (let k = 0; k < 12; k++) {
    const a = t / 38 + k * 2.1, r = 20 + bruit(k + 500) * 10, y = 60 + ((t * .25 + k * 17) % 90);
    ctx.fillStyle = `rgba(225,242,255,${(.45 + .35 * Math.sin(a)) * (1 - Math.abs(y - 105) / 60)})`; rond(x + Math.cos(a) * r, y, .5 + bruit(k + 520) * .5);
  }
}
// poser une figure : (ox, oy) son point d'appui d'origine, (x, y) où la poser, s l'échelle, a l'opacité
// une figure transparente est d'abord dessinée entière sur un calque, puis posée d'un bloc : on ne voit pas ses pièces les unes à travers les autres
let calqueDieu = null;
function placerDieu(fig, o, ox, oy, x, y, s, t, a = 1) {
  const pose = () => { ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-ox, -oy); fig(t, o); };
  if (a >= 1) { ctx.save(); pose(); ctx.restore(); return; }
  const c = ctx.canvas;
  if (!calqueDieu || calqueDieu.width !== c.width || calqueDieu.height !== c.height) { calqueDieu = document.createElement("canvas"); calqueDieu.width = c.width; calqueDieu.height = c.height; }
  const principal = ctx, m = ctx.getTransform(), cc = calqueDieu.getContext("2d");
  cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, c.width, c.height); cc.setTransform(m);
  ctx = cc; try { ctx.save(); pose(); ctx.restore(); } finally { ctx = principal; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= a; ctx.drawImage(calqueDieu, 0, 0); ctx.restore();
}
const URD_APPUI = [120, 152], SKADI_APPUI = [190, 150], LOKI_APPUI = [46, 168];
