// ============================================================
//  Téléportation — DÉCOR : BIG BEN, à Londres, un soir de bruine
//  Illustration à aplats, codes forts de Londres : la tour de l'horloge en pierre miel et or (l'horloge indique une heure tirée au hasard : c'est l'énigme de l'horloge),
//  le palais de Westminster et ses pinacles, la tour Victoria et l'Union Jack, la grande roue (London Eye),
//  le pont de Westminster vert et le bus rouge à impériale, la Tamise, le taxi noir, la cabine téléphonique rouge,
//  le réverbère victorien, un passant sous son parapluie, la bruine.
//  Même principe que Paris : les couches fixes sont peintes une fois (coucheFixe), seul ce qui bouge est redessiné.
// ============================================================
const LONDRES = {
  tour: { x: 196, w: 18, base: 128 },     // le fût de Big Ben
  horloge: [205, 46, 6.6],                // le cadran : centre et rayon
  roue: [286, 66, 46],                    // la grande roue
  tamise: { haut: 128, bas: 148 },
  pont: { x0: 214, haut: 124, bas: 130 }
};
const MIEL = "#cfae6e", MIEL_C = "#e6c88a", MIEL_O = "#8f7448", ARDOISE = "#34404f";

// ---------- LE CIEL : gris-bleu chargé, avec une trouée dorée vers l'ouest ----------
function cielLondres() {
  const g = ctx.createLinearGradient(0, 0, 0, 130);
  g.addColorStop(0, "#3d4b63"); g.addColorStop(.45, "#6d7b92"); g.addColorStop(.8, "#c9a982"); g.addColorStop(1, "#e3c497");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, 132);
  // la trouée de lumière derrière le palais
  lueurAdd(90, 112, 90, "255,205,140", .35);
  // de gros nuages sombres en couches
  for (const [x, y, w, c] of [[40, 22, 90, "rgba(52,62,82,.75)"], [170, 14, 120, "rgba(48,57,76,.8)"], [300, 30, 80, "rgba(60,70,90,.7)"], [110, 48, 70, "rgba(90,98,118,.5)"], [240, 58, 60, "rgba(110,112,128,.45)"]]) {
    ctx.fillStyle = c;
    for (let k = 0; k < 6; k++) ovale(x + (k - 2.5) * w / 6, y + Math.sin(k * 1.7) * 3, w / 5, 6 + bruit(k + x) * 4);
    ctx.fillStyle = "rgba(240,200,150,.18)"; ovale(x, y + 7, w / 2, 1.6);                          // le bord doré du nuage
  }
}

// ---------- LA GRANDE ROUE (London Eye), de l'autre côté de la Tamise ----------
function roueFixe() {
  const [cx, cy, r] = LONDRES.roue;
  // les deux grands pieds en A, qui la retiennent de côté
  trait([[cx - 2, cy], [cx - 22, LONDRES.tamise.haut - 2]], "rgba(225,228,232,.9)", 1.3);
  trait([[cx - 2, cy], [cx - 8, LONDRES.tamise.haut - 2]], "rgba(200,205,212,.9)", 1);
  // la jante : deux cercles et le treillis entre eux
  ctx.strokeStyle = "rgba(235,238,242,.95)"; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = .5; ctx.beginPath(); ctx.arc(cx, cy, r - 2.4, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, b = (k + .5) / 64 * Math.PI * 2; trait([[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * (r - 2.4), cy + Math.sin(b) * (r - 2.4)]], "rgba(220,224,230,.6)", .2); }
  // les rayons, comme ceux d'une roue de vélo
  for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; trait([[cx, cy], [cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4)]], "rgba(225,228,235,.35)", .15); }
  ctx.fillStyle = "#e9ecf0"; rond(cx, cy, 2.2); ctx.fillStyle = "#9aa3ad"; rond(cx, cy, 1);
}
// les 32 capsules tournent, très lentement, et s'allument
function roueCapsules(t) {
  const [cx, cy, r] = LONDRES.roue, a0 = t / 1600;
  for (let k = 0; k < 32; k++) {
    const a = a0 + k / 32 * Math.PI * 2, x = cx + Math.cos(a) * (r + 1.6), y = cy + Math.sin(a) * (r + 1.6);
    ctx.fillStyle = "rgba(230,236,245,.95)"; ovale(x, y, 1.5, 1);
    ctx.fillStyle = "rgba(255,226,170,.85)"; ovale(x, y, .9, .55);
  }
}

// ---------- LE PALAIS DE WESTMINSTER : une longue façade gothique, des pinacles, la tour Victoria ----------
function pinacle(x, y, h, c = MIEL) { poly([[x - .7, y], [x + .7, y], [x, y - h]], c); ctx.fillStyle = c; ctx.fillRect(x - .9, y, 1.8, 2); }
function palaisWestminster() {
  const b = LONDRES.tamise.haut;
  // la tour Victoria, à gauche : massive, carrée, avec ses tourelles d'angle
  poly([[34, b], [34, 40], [60, 40], [60, b]], MIEL);
  poly([[54, 40], [60, 40], [60, b], [54, b]], "rgba(120,90,50,.35)");
  for (let k = 0; k < 8; k++) { const y = 46 + k * 10; for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(70,50,30,.55)"; ctx.fillRect(37 + i * 5.4, y, 2.2, 6); ctx.fillStyle = "rgba(255,225,170,.18)"; ctx.fillRect(37 + i * 5.4, y, 2.2, .6); } }
  ctx.fillStyle = MIEL_C; ctx.fillRect(33, 38, 28, 2.4);
  for (const x of [34, 41, 47, 53, 60]) pinacle(x, 38, 6);
  for (const x of [34, 60]) { ctx.fillStyle = MIEL; ctx.fillRect(x - 1.6, 30, 3.2, 10); poly([[x - 1.8, 30], [x + 1.8, 30], [x, 24]], "#b99558"); }
  // la longue façade : des travées verticales, deux rangées de fenêtres gothiques, la crête de pinacles
  poly([[58, b], [58, 96], [196, 96], [196, b]], MIEL);
  ctx.fillStyle = "rgba(120,90,50,.18)"; ctx.fillRect(58, 96, 138, 4);
  for (let x = 60; x < 196; x += 4.6) {
    trait([[x, 96], [x, b]], "rgba(120,90,50,.45)", .35);
    for (const y of [101, 112]) {
      ctx.fillStyle = "rgba(60,45,30,.6)"; ctx.fillRect(x + 1, y, 2.4, 6);
      ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + 2.2, y - 1.6); ctx.lineTo(x + 3.4, y); ctx.fill();
      // quelques fenêtres allumées
      if (bruit(x * 3 + y) > .72) { ctx.fillStyle = "rgba(255,212,140,.85)"; ctx.fillRect(x + 1.2, y + .6, 2, 5); }
    }
    pinacle(x, 96, 4.2);
  }
  // la tour centrale, au milieu de la façade, avec sa flèche
  poly([[118, 96], [118, 80], [130, 80], [130, 96]], MIEL);
  poly([[117, 80], [131, 80], [124, 58]], "#b99558"); poly([[124, 58], [131, 80], [124, 80]], "rgba(90,65,35,.4)");
  for (const x of [117, 131]) pinacle(x, 80, 6);
  // la base de la façade, sur la Tamise : le quai de pierre
  poly([[30, b - 3], [200, b - 3], [200, b + 1], [30, b + 1]], "#a88a55");
  // les reflets chauds sur la pierre
  ctx.fillStyle = "rgba(255,210,150,.12)"; ctx.fillRect(58, 96, 70, 32);
}

// ---------- BIG BEN : le fût, le cadran, le beffroi, la flèche ----------
function bigBenFixe() {
  const { x, w, base } = LONDRES.tour, xd = x + w;
  // le fût : des panneaux gothiques verticaux, et la face de droite, dans l'ombre
  poly([[x, base], [x, 58], [xd, 58], [xd, base]], MIEL);
  poly([[xd - 4, 58], [xd, 58], [xd, base], [xd - 4, base]], "rgba(110,80,45,.4)");
  for (let k = 1; k < 6; k++) trait([[x + k * w / 6, 60], [x + k * w / 6, base]], "rgba(120,90,50,.5)", .3);
  for (let y = 64; y < base - 2; y += 8) {
    trait([[x, y], [xd, y]], "rgba(120,90,50,.55)", .35);
    for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(80,58,35,.45)"; ctx.fillRect(x + k * w / 6 + .8, y + 1.4, w / 6 - 1.6, 4.6); ctx.beginPath(); ctx.moveTo(x + k * w / 6 + .8, y + 1.4); ctx.lineTo(x + k * w / 6 + w / 12, y + .2); ctx.lineTo(x + (k + 1) * w / 6 - .8, y + 1.4); ctx.fill(); }
  }
  ctx.fillStyle = "rgba(255,225,170,.25)"; ctx.fillRect(x, 58, 2, base - 58);                    // l'arête éclairée
  // l'étage de l'horloge, un peu plus large, en or
  const [hx, hy, hr] = LONDRES.horloge;
  poly([[x - 1.6, 58], [x - 1.6, 36], [xd + 1.6, 36], [xd + 1.6, 58]], MIEL_C);
  poly([[xd - 3, 36], [xd + 1.6, 36], [xd + 1.6, 58], [xd - 3, 58]], "rgba(110,80,45,.35)");
  ctx.fillStyle = OR; ctx.fillRect(x - 2, 35, w + 4, 1.4); ctx.fillRect(x - 2, 57, w + 4, 1.4);
  // le cadre carré doré du cadran, ses écoinçons ajourés
  ctx.fillStyle = "#b8862e"; ctx.fillRect(hx - hr - 1.6, hy - hr - 1.6, 2 * hr + 3.2, 2 * hr + 3.2);
  ctx.fillStyle = "#3b2c1c"; ctx.fillRect(hx - hr - .8, hy - hr - .8, 2 * hr + 1.6, 2 * hr + 1.6);
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillStyle = OR; rond(hx + dx * (hr - .2), hy + dy * (hr - .2), .9); }
  // le cadran de verre opalin, qui s'allume le soir
  ctx.fillStyle = OR; rond(hx, hy, hr + .5);
  ctx.fillStyle = "#f6edd2"; rond(hx, hy, hr - .2);
  ctx.strokeStyle = "rgba(40,30,20,.55)"; ctx.lineWidth = .2;
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r1 = hr - (k % 5 ? .7 : 1.6); ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * (hr - .3), hy + Math.sin(a) * (hr - .3)); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); ctx.stroke(); }
  ctx.strokeStyle = "rgba(40,30,20,.35)"; ctx.beginPath(); ctx.arc(hx, hy, hr - 2.4, 0, Math.PI * 2); ctx.stroke();
  // l'inscription latine sous le cadran (une simple frise dorée)
  ctx.fillStyle = OR; ctx.fillRect(hx - hr, hy + hr + 2.2, 2 * hr, .6);
  // le beffroi : des arcades où l'on devine la grosse cloche
  poly([[x, 36], [x, 28], [xd, 28], [xd, 36]], MIEL);
  for (let k = 0; k < 4; k++) { const ax = x + 1.4 + k * 4.1; ctx.fillStyle = "#2b2219"; ctx.fillRect(ax, 30, 2.6, 5); ctx.beginPath(); ctx.arc(ax + 1.3, 30, 1.3, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = OR; ctx.fillRect(x - .6, 27, w + 1.2, 1);
  // la flèche : un toit très pentu en ardoise, strié d'or, avec ses lucarnes et ses pinacles
  poly([[x - .6, 27], [xd + .6, 27], [x + w / 2 + 2.6, 10], [x + w / 2 - 2.6, 10]], ARDOISE);
  poly([[x + w / 2, 27], [xd + .6, 27], [x + w / 2 + 2.6, 10], [x + w / 2, 10]], "#273140");
  for (let k = 1; k < 5; k++) { const y = 27 - k * 3.4, d = (w / 2 + .6) * (1 - k * .17); ctx.fillStyle = OR; ctx.fillRect(x + w / 2 - d, y, 2 * d, .5); }
  for (const dx of [-5, 0, 5]) { const lx = x + w / 2 + dx; poly([[lx - 1.2, 24], [lx + 1.2, 24], [lx, 20.6]], OR); }
  for (const px of [x - .6, xd + .6]) { ctx.fillStyle = MIEL_C; ctx.fillRect(px - .8, 22, 1.6, 5); poly([[px - 1, 22], [px + 1, 22], [px, 16]], OR); }
  // la lanterne et l'aiguille dorée au sommet
  ctx.fillStyle = ARDOISE; ctx.fillRect(x + w / 2 - 2, 6, 4, 4);
  ctx.fillStyle = OR; ctx.fillRect(x + w / 2 - 2.4, 9.6, 4.8, .6);
  poly([[x + w / 2 - 1.4, 6], [x + w / 2 + 1.4, 6], [x + w / 2, 1]], OR);
  trait([[x + w / 2, 1], [x + w / 2, -2]], OR, .4);
}
// ce qui vit sur Big Ben : la lueur du cadran, les aiguilles à l'heure réelle, la lanterne du sommet
// l'heure que montre Big Ben : tirée une fois par partie (minutes de 5 en 5), c'est elle que l'énigme demande de lire
let BIGBEN_HEURE = null;
function heureBigBen() { return BIGBEN_HEURE || (BIGBEN_HEURE = [entier(1, 12), 5 * entier(0, 11)]); }
// le cadran de Big Ben en grand (chiffres romains, aiguilles noires), en image pour le panneau de l'énigme
function cadranBigBen([hh, mm], taille = 220) {
  const c = document.createElement("canvas"); c.width = c.height = taille;
  const g = c.getContext("2d"), R = taille / 2, k = R / 100;
  g.translate(R, R);
  g.fillStyle = "#b8862e"; g.fillRect(-R, -R, taille, taille);
  g.fillStyle = "#3b2c1c"; g.fillRect(-R + 6 * k, -R + 6 * k, taille - 12 * k, taille - 12 * k);
  g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(0, 0, 92 * k, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f6edd2"; g.beginPath(); g.arc(0, 0, 86 * k, 0, Math.PI * 2); g.fill();
  // les graduations des minutes
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 80 * k : 74 * k;
    g.strokeStyle = "#1c1610"; g.lineWidth = (i % 5 ? 1.2 : 3) * k;
    g.beginPath(); g.moveTo(Math.cos(a) * 85 * k, Math.sin(a) * 85 * k); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
  }
  // les chiffres romains
  const ROM = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  g.fillStyle = "#1c1610"; g.font = `bold ${15 * k}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  ROM.forEach((r, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(r, Math.cos(a) * 60 * k, Math.sin(a) * 60 * k); });
  // les aiguilles : la petite (les heures) large et courte, la grande (les minutes) fine et longue
  const aig = (frac, l, ep, pointe) => {
    const a = frac * Math.PI * 2 - Math.PI / 2;
    g.save(); g.rotate(a); g.fillStyle = "#1c1610";
    g.beginPath(); g.moveTo(-10 * k, -ep / 2); g.lineTo(l - pointe, -ep / 2); g.lineTo(l, 0); g.lineTo(l - pointe, ep / 2); g.lineTo(-10 * k, ep / 2); g.fill();
    g.restore();
  };
  aig(((hh % 12) + mm / 60) / 12, 45 * k, 9 * k, 12 * k);
  aig(mm / 60, 76 * k, 4.5 * k, 10 * k);
  g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(0, 0, 5 * k, 0, Math.PI * 2); g.fill();
  return c.toDataURL();
}
function bigBenVivant(t) {
  const [hx, hy, hr] = LONDRES.horloge;
  lueurAdd(hx, hy, hr * 2.6, "255,220,150", .25 + .03 * Math.sin(t / 20));
  const [hh, mm] = heureBigBen(), mn = mm, h = (hh % 12) + mn / 60;
  const aiguille = (a, l, ep) => { const ang = a * Math.PI * 2 - Math.PI / 2; trait([[hx - Math.cos(ang) * 1, hy - Math.sin(ang) * 1], [hx + Math.cos(ang) * l, hy + Math.sin(ang) * l]], "#1c1610", ep); };
  aiguille(h / 12, hr * .5, .7);
  aiguille(mn / 60, hr * .82, .45);
  ctx.fillStyle = "#1c1610"; rond(hx, hy, .5);
  // la lanterne d'Ayrton, au sommet, allumée quand le Parlement siège
  const { x, w } = LONDRES.tour;
  lueurAdd(x + w / 2, 8, 5, "255,230,170", .5);
}

// ---------- LA TAMISE ----------
function tamiseFixe() {
  const { haut, bas } = LONDRES.tamise;
  ctx.fillStyle = degrade(haut, bas, "#5a6a6f", "#4a585c", "#3c474b"); ctx.fillRect(0, haut, L, bas - haut);
  // les reflets : la tour, le palais, la roue (renversés, tremblés)
  ctx.save(); ctx.beginPath(); ctx.rect(0, haut, L, bas - haut); ctx.clip();
  ctx.globalAlpha = .28;
  ctx.fillStyle = MIEL; ctx.fillRect(58, haut, 138, 10); ctx.fillRect(34, haut, 26, 16);
  ctx.fillStyle = MIEL_C; ctx.fillRect(196, haut, 18, 20);
  ctx.globalAlpha = .5; ctx.fillStyle = "#ffdca0"; for (let k = 0; k < 6; k++) ctx.fillRect(203 + (k % 2) * .8, haut + 6 + k * 2.4, 4, .6);
  ctx.restore();
}
function tamiseVivante(t) {
  const { haut, bas } = LONDRES.tamise;
  for (let k = 0; k < 16; k++) {
    const y = haut + 1.5 + (k * 1.27) % (bas - haut - 2), v = .2 + bruit(k) * .3, x = ((t * v + bruit(k + 3) * 400) % (L + 40)) - 20;
    ctx.fillStyle = k % 3 ? "rgba(200,210,215,.22)" : "rgba(255,220,160,.3)"; ctx.fillRect(x, y, 6 + bruit(k + 5) * 8, .35);
  }
}

// ---------- LE PONT DE WESTMINSTER : vert, ses arches, ses lanternes ----------
function pontFixe() {
  const { x0, haut, bas } = LONDRES.pont, VERT = "#3e6b4f";
  // les arches au-dessus de l'eau
  poly([[x0, bas], [L, bas], [L, 142], [x0, 142]], "#5d6d5f");
  for (let x = x0 + 4; x < L; x += 22) { ctx.fillStyle = "#2c3833"; ctx.beginPath(); ctx.ellipse(x + 11, 142, 9, 9, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#8e9a8a"; ctx.fillRect(x - 1, bas, 2, 12); }
  // le tablier et le garde-corps vert ajouré
  poly([[x0, haut], [L, haut], [L, bas], [x0, bas]], VERT);
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x0, haut, L - x0, .6);
  for (let x = x0 + 1; x < L; x += 2.4) { ctx.fillStyle = "rgba(20,40,28,.55)"; ctx.fillRect(x, haut + 1.4, 1.2, 3.4); }
  // les lanternes à trois globes, sur le pont
  for (let x = x0 + 12; x < L; x += 26) {
    trait([[x, haut], [x, haut - 9]], "#2a4a36", .6);
    for (const dx of [-1.6, 0, 1.6]) { ctx.fillStyle = "#fff0cc"; rond(x + dx, haut - 9.6 - (dx ? 0 : .8), .8); }
  }
}
function pontLumieres(t) {
  const { x0, haut } = LONDRES.pont;
  for (let x = x0 + 12; x < L; x += 26) lueurAdd(x, haut - 10, 5, "255,215,140", .35 + .05 * Math.sin(t / 15 + x));
}
// le bus rouge à impériale, qui traverse le pont
function busImperiale(t) {
  const { x0, haut } = LONDRES.pont, x = x0 + 4 + ((t * .25) % 150) - 20, y = haut;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, L - x0, H); ctx.clip();
  const R = "#c8102e", RO = "#8f0b20";
  poly([[x, y - .6], [x, y - 14], [x + 2, y - 15.4], [x + 26, y - 15.4], [x + 27, y - 14], [x + 27, y - .6]], R);
  ctx.fillStyle = RO; ctx.fillRect(x, y - 2.6, 27, 2);
  // les deux rangées de vitres, éclairées de l'intérieur
  for (const vy of [y - 13.4, y - 7.6]) { ctx.fillStyle = "#2a2a33"; ctx.fillRect(x + 1.6, vy, 24.6, 3.6); for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(255,220,150,.75)"; ctx.fillRect(x + 2 + k * 4.1, vy + .4, 3.4, 2.8); } }
  ctx.fillStyle = "#f3e9c9"; ctx.fillRect(x + 22, y - 9.4, 3.2, 1.2);              // la girouette de destination
  ctx.fillStyle = "#fff6d0"; rond(x + 26.4, y - 2, .7);                              // le phare
  ctx.fillStyle = "#1b1b1f"; rond(x + 5, y - .2, 1.7); rond(x + 21, y - .2, 1.7);
  ctx.fillStyle = "#777"; rond(x + 5, y - .2, .6); rond(x + 21, y - .2, .6);
  ctx.restore();
}

// ---------- LE QUAI DU PREMIER PLAN : le parapet de granit, la chaussée mouillée ----------
function quaiLondres() {
  const t0 = LONDRES.tamise.bas;
  // le parapet de granit, avec ses lampadaires-dauphins
  poly([[0, t0], [L, t0], [L, t0 + 6], [0, t0 + 6]], "#7c7a78");
  ctx.fillStyle = "#9a9794"; ctx.fillRect(0, t0, L, 1.2);
  for (let x = 0; x < L; x += 9) trait([[x, t0 + 1.2], [x, t0 + 6]], "rgba(40,40,40,.3)", .3);
  // le trottoir de dalles
  ctx.fillStyle = degrade(t0 + 6, t0 + 14, "#6b6965", "#5d5b58"); ctx.fillRect(0, t0 + 6, L, 8);
  for (let x = -4; x < L; x += 11) trait([[x, t0 + 6], [x - 3, t0 + 14]], "rgba(30,30,30,.3)", .25);
  // la chaussée mouillée, et ses reflets
  ctx.fillStyle = degrade(t0 + 14, H, "#3a3d42", "#2c2e33"); ctx.fillRect(0, t0 + 14, L, H - t0 - 14);
  ctx.fillStyle = "#b9b4a8"; ctx.fillRect(0, t0 + 14, L, .8);                         // la bordure
  // les doubles lignes jaunes (on ne stationne pas !) et les pointillés blancs
  ctx.fillStyle = "#e0b83c"; ctx.fillRect(0, t0 + 16, L, .4); ctx.fillRect(0, t0 + 16.9, L, .4);
  for (let x = 0; x < L; x += 14) { ctx.fillStyle = "rgba(240,240,240,.7)"; ctx.fillRect(x, 172, 7, .6); }
  // les reflets des lumières sur l'asphalte mouillé
  for (const [x, c] of [[150, "255,215,140"], [205, "255,220,150"], [22, "255,90,80"]]) { const g = ctx.createLinearGradient(0, t0 + 15, 0, H); g.addColorStop(0, `rgba(${c},.35)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - 3, t0 + 15, 6, H - t0 - 15); }
}

// ---------- LE TAXI NOIR (black cab) ----------
function taxiNoir(t) {
  const x = 66, y = 171, N = "#16171b", NC = "#2b2d33";
  ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(x + 26, y + .8, 28, 1.6);
  // la carrosserie bombée, le toit haut, le capot arrondi
  poly([[x, y - 3], [x + 1, y - 9], [x + 8, y - 10], [x + 12, y - 18], [x + 38, y - 18], [x + 43, y - 10], [x + 51, y - 9], [x + 53, y - 4], [x + 53, y - 1.6], [x, y - 1.6]], N);
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x + 12, y - 18, 26, .7); ctx.fillRect(x + 2, y - 9.4, 50, .5);
  // les vitres, avec un passager
  poly([[x + 13, y - 16.8], [x + 24, y - 16.8], [x + 24, y - 10.6], [x + 10, y - 10.6]], "#3b4a5c");
  poly([[x + 25.4, y - 16.8], [x + 37, y - 16.8], [x + 41, y - 10.6], [x + 25.4, y - 10.6]], "#3b4a5c");
  ctx.fillStyle = "#151a22"; ovale(x + 19, y - 12.8, 2, 2.2); ctx.fillRect(x + 17, y - 11.6, 4, 1);
  ctx.fillStyle = "rgba(255,255,255,.18)"; poly([[x + 27, y - 16.8], [x + 30, y - 16.8], [x + 27, y - 12]], "rgba(255,255,255,.18)");
  // le panneau TAXI allumé : libre !
  ctx.fillStyle = "#f7b733"; ctx.fillRect(x + 22, y - 20.4, 8, 2.4);
  texte("TAXI", x + 26, y - 18.6, { taille: 2.1, couleur: "#3a2a00" });
  lueurAdd(x + 26, y - 19.2, 6, "255,190,80", .45 + .1 * Math.sin(t / 10));
  // les portes, la calandre, les phares ronds, les roues
  trait([[x + 24.7, y - 10.6], [x + 24.7, y - 2]], NC, .4); trait([[x + 12, y - 10.6], [x + 10, y - 2]], NC, .4);
  ctx.fillStyle = "#9da2aa"; ctx.fillRect(x + 50, y - 7, 2.6, 4);
  ctx.fillStyle = "#fff4cf"; rond(x + 51.4, y - 8.4, 1);
  lueurAdd(x + 54, y - 8, 7, "255,240,200", .35);
  ctx.fillStyle = "#c22"; ctx.fillRect(x - .2, y - 7.4, 1, 2);
  for (const rx of [x + 10, x + 42]) { ctx.fillStyle = "#0b0b0d"; rond(rx, y - 1.6, 3.4); ctx.fillStyle = "#8b9098"; rond(rx, y - 1.6, 1.4); }
}

// ---------- LA CABINE TÉLÉPHONIQUE ROUGE ----------
function cabineRouge() {
  const x = 12, y = 174, w = 18, h = 46, R = "#c8102e", RO = "#8f0b20";
  ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(x + w / 2 + 2, y + .6, w * .7, 1.4);
  poly([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], R);
  ctx.fillStyle = RO; ctx.fillRect(x + w - 2.4, y - h, 2.4, h); ctx.fillRect(x, y - 1.6, w, 1.6);
  // le toit bombé et la couronne
  ctx.fillStyle = R; ctx.beginPath(); ctx.ellipse(x + w / 2, y - h, w / 2 + 1, 3, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = RO; ctx.fillRect(x - 1, y - h - .4, w + 2, 1.4);
  ctx.fillStyle = OR; rond(x + w / 2, y - h - 2.6, .9);
  // le bandeau TELEPHONE, éclairé
  ctx.fillStyle = "#f2efe6"; ctx.fillRect(x + 2, y - h + 2, w - 4, 2.6);
  texte("TELEPHONE", x + w / 2, y - h + 3.95, { taille: 1.75, couleur: "#1a1a1a" });
  // la porte vitrée : trois colonnes de petits carreaux
  for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) { const px = x + 2.4 + c * 4.2, py = y - h + 7 + r * 4.4; ctx.fillStyle = "rgba(235,215,160,.55)"; ctx.fillRect(px, py, 3.4, 3.6); }
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(x + 2.4, y - h + 7, 1, 34);
  ctx.fillStyle = "#5a2a1a"; ctx.fillRect(x + w - 4.4, y - h + 22, .8, 3);              // la poignée
}

// ---------- LE RÉVERBÈRE VICTORIEN ----------
function reverbereLondres(x) {
  const y = 162;
  trait([[x, y], [x, y - 40]], "#1d2420", 1.2);
  ctx.fillStyle = "#1d2420"; ctx.fillRect(x - 2, y - 4, 4, 4); ctx.fillRect(x - 1.4, y - 20, 2.8, 1);
  poly([[x - 3, y - 40], [x + 3, y - 40], [x + 2, y - 46], [x - 2, y - 46]], "#fff0c8");
  poly([[x - 3.6, y - 46], [x + 3.6, y - 46], [x, y - 49]], "#1d2420");
  trait([[x - 3, y - 40], [x + 3, y - 40]], "#1d2420", .7); trait([[x, y - 40], [x, y - 46]], "rgba(30,36,32,.6)", .3);
}

// ---------- CE QUI BOUGE ----------
// un passant sous son parapluie noir, qui longe le quai
function passant(t) {
  const x = ((t * .18) % (L + 40)) - 20, y = 162, p = Math.sin(t / 5) * 1.2;
  ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(x, y + .4, 3.4, .8);
  trait([[x - .6, y - 6], [x - .6 + p * .5, y]], "#1f2228", .9); trait([[x + .6, y - 6], [x + .6 - p * .5, y]], "#1f2228", .9);
  poly([[x - 2, y - 6], [x + 2, y - 6], [x + 1.6, y - 13], [x - 1.6, y - 13]], "#3b3f49");          // le trench-coat
  ctx.fillStyle = "#e2c1a0"; rond(x, y - 14.4, 1.3);
  trait([[x + 1.4, y - 12], [x + 1.4, y - 19]], "#222", .3);
  ctx.fillStyle = "#15161a"; ctx.beginPath(); ctx.ellipse(x + 1.4, y - 19, 6, 3, 0, Math.PI, 0); ctx.fill();
  for (let k = -2; k <= 2; k++) trait([[x + 1.4, y - 22], [x + 1.4 + k * 3, y - 19]], "rgba(255,255,255,.12)", .2);
}
// la bruine : de fines stries obliques, et des ronds dans les flaques
function bruine(t) {
  ctx.strokeStyle = "rgba(210,220,235,.28)"; ctx.lineWidth = .25; ctx.beginPath();
  for (let k = 0; k < 90; k++) {
    const x = (bruit(k) * (L + 40) + t * 1.2) % (L + 40) - 20, y = (bruit(k + 50) * H + t * (5 + bruit(k + 9) * 2)) % H;
    ctx.moveTo(x, y); ctx.lineTo(x - 1.2, y + 4);
  }
  ctx.stroke();
  for (let k = 0; k < 6; k++) { const u = ((t / 30 + bruit(k)) % 1), x = 30 + bruit(k + 20) * 280, y = 165 + bruit(k + 30) * 12; ctx.strokeStyle = `rgba(220,225,235,${.4 * (1 - u)})`; ctx.lineWidth = .25; ctx.beginPath(); ctx.ellipse(x, y, 1 + u * 4, .4 + u * 1.2, 0, 0, Math.PI * 2); ctx.stroke(); }
}
// les mouettes de la Tamise
function mouettes(t) {
  for (let k = 0; k < 3; k++) {
    const x = ((t * (.3 + k * .07) + k * 120) % (L + 60)) - 30, y = 70 + k * 12 + Math.sin(t / 25 + k) * 4, b = Math.sin(t / 5 + k * 2) * 1.2;
    trait([[x - 3, y - b], [x - 1, y - .6], [x, y], [x + 1, y - .6], [x + 3, y - b]], "rgba(240,240,240,.85)", .45);
  }
}

// ---------- LE DÉCOR COMPLET ----------
function decorBigBen(t) {
  coucheFixe("londres-ciel", cielLondres);
  mouettes(t);
  coucheFixe("londres-roue", roueFixe);
  roueCapsules(t);
  coucheFixe("londres-palais", () => { palaisWestminster(); bigBenFixe(); tamiseFixe(); pontFixe(); });
  // le mât descend jusqu'au toit de la tour Victoria (y = 38), avec un petit socle
  ctx.fillStyle = "#8a6d40"; ctx.fillRect(45.6, 36.4, 2.8, 1.8);
  drapeauFlottant("royaumeUni", 47, 12, 12, 7.2, t, 25);
  bigBenVivant(t);
  tamiseVivante(t);
  pontLumieres(t);
  busImperiale(t);
  coucheFixe("londres-quai", () => { quaiLondres(); reverbereLondres(150); });
  lueurAdd(150, 118, 12, "255,215,140", .5);
  passant(t);
  taxiNoir(t);
  coucheFixe("londres-cabine", cabineRouge);
  lueurAdd(21, 132, 9, "255,230,170", .2);
  bruine(t);
}
