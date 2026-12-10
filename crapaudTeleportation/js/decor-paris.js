// ============================================================
//  Téléportation — DÉCOR : LA TOUR EIFFEL, à l'heure dorée
//  Illustration à aplats, codes forts de Paris : la tour en treillis de fer « brun Eiffel », les toits de zinc
//  et le dôme doré des Invalides au loin, le pont d'Iéna et ses arches, la Seine et ses reflets, un bateau-mouche,
//  le parapet de pierre et la boîte verte d'un bouquiniste, la colonne Morris, le kiosque à crêpes,
//  le banc vert et les pigeons, un réverbère et le drapeau. Au premier plan, les feuilles d'un marronnier.
//  Les couches fixes sont peintes une fois (coucheFixe) ; seul ce qui bouge est redessiné à chaque image.
// ============================================================
const PARIS = {
  tour: { cx: 186, base: 131, h: 118 },          // la tour : son axe, le pied (derrière le pont), sa hauteur
  seine: { haut: 137, bas: 156 },                // la Seine, entre le pont et le parapet
  soleil: [258, 100]
};
const BRUN = "#4a3427", BRUN_C = "#6e4d36", OR_SOIR = "255,196,120";

// ---------- une couche fixe : peinte une fois par taille d'écran, puis collée ----------
const CACHES_DECOR = {};
function coucheFixe(cle, peindre) {
  const w = Math.round(L * echelle), h = Math.round(H * echelle), k = `${cle}@${w}`;
  let c = CACHES_DECOR[k];
  if (!c) {
    c = document.createElement("canvas"); c.width = w; c.height = h;
    const ecran = ctx; ctx = c.getContext("2d"); ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    try { peindre(); } finally { ctx = ecran; }
    CACHES_DECOR[k] = c;
  }
  ctx.drawImage(c, 0, 0, L, H);
}
const lerp = (a, b, u) => a + (b - a) * u;
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

// ---------- LE CIEL DU SOIR ----------
function cielParis() {
  const g = ctx.createLinearGradient(0, 0, 0, 130);
  g.addColorStop(0, "#2c3b70"); g.addColorStop(.28, "#5b5a96"); g.addColorStop(.55, "#c97f8f"); g.addColorStop(.78, "#f3b27e"); g.addColorStop(1, "#fde3ac");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, 132);
  // le soleil bas, son halo, de larges rayons
  const [sx, sy] = PARIS.soleil;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * .95 + k * .22, l = 260;
    ctx.fillStyle = `rgba(255,214,150,${.045 + .02 * (k % 2)})`;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a - .045) * l, sy + Math.sin(a - .045) * l); ctx.lineTo(sx + Math.cos(a + .045) * l, sy + Math.sin(a + .045) * l); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  lueurAdd(sx, sy, 70, OR_SOIR, .45); lueurAdd(sx, sy, 26, "255,236,190", .6);
  ctx.fillStyle = "#fff1c9"; rond(sx, sy, 9);
  // quelques étoiles qui s'allument déjà, en haut
  for (let k = 0; k < 14; k++) { ctx.fillStyle = `rgba(255,245,220,${.25 + .35 * bruit(k + 7)})`; rond(bruit(k) * L, bruit(k + 30) * 34, .25 + .25 * bruit(k + 3)); }
}
// un nuage du soir, en longs aplats : le dessous éclairé de rose et d'or
function nuageSoir(x, y, l, s = 1) {
  ctx.fillStyle = "rgba(120,96,150,.55)"; ovale(x, y, l * .5, 3.2 * s); ovale(x - l * .2, y - 2.4 * s, l * .25, 2.6 * s); ovale(x + l * .15, y - 3 * s, l * .2, 3 * s);
  ctx.fillStyle = "rgba(246,160,140,.65)"; ovale(x + 2, y + 1.6 * s, l * .42, 1.5 * s);
  ctx.fillStyle = "rgba(255,214,160,.55)"; ovale(x + 4, y + 2.2 * s, l * .3, .8 * s);
}

// ---------- PARIS AU LOIN : les toits de zinc, les cheminées, le dôme des Invalides ----------
function parisLointain() {
  const brume = (c, a) => `rgba(${c},${a})`;
  // une première rangée, très pâle
  for (let x = -4; x < L; x += 9) {
    const h = 6 + bruit(x * .37) * 9, y = 126 - h;
    ctx.fillStyle = brume("190,150,170", .55); ctx.fillRect(x, y, 9.4, h + 8);
    ctx.fillStyle = brume("160,140,180", .55); poly([[x, y], [x + 1.5, y - 2.4], [x + 7.9, y - 2.4], [x + 9.4, y]], ctx.fillStyle);
  }
  // le dôme doré des Invalides
  const ix = 70;
  ctx.fillStyle = brume("176,140,160", .8); ctx.fillRect(ix - 9, 106, 18, 16); ctx.fillRect(ix - 5.5, 99, 11, 8);
  ctx.fillStyle = brume("222,180,110", .9); ctx.beginPath(); ctx.ellipse(ix, 99, 5.6, 7, 0, Math.PI, 0); ctx.fill();
  trait([[ix, 92], [ix, 86]], brume("230,190,120", .9), .6); ctx.fillStyle = brume("240,200,130", 1); rond(ix, 86, .6);
  // une seconde rangée d'immeubles haussmanniens, plus nette : façades crème, toits de zinc bleu-gris, cheminées
  for (let x = -6; x < L; x += 13) {
    const h = 9 + bruit(x * .71 + 3) * 7, y = 131 - h;
    ctx.fillStyle = "rgba(214,176,160,.85)"; ctx.fillRect(x, y, 13.4, h + 6);
    ctx.fillStyle = "rgba(150,142,170,.95)"; poly([[x - .3, y], [x + 1.8, y - 3.6], [x + 11.6, y - 3.6], [x + 13.7, y]], "rgba(150,142,170,.95)");
    // les lucarnes, les cheminées
    ctx.fillStyle = "rgba(255,222,170,.7)"; for (let k = 0; k < 3; k++) ctx.fillRect(x + 2.6 + k * 3.6, y - 2.6, 1.2, 1.4);
    ctx.fillStyle = "rgba(170,120,120,.95)"; ctx.fillRect(x + 3 + bruit(x) * 6, y - 5.6, 1.4, 2.2);
    // les fenêtres, qui s'allument une à une
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) if (bruit(x * 3 + r * 7 + k) > .55) { ctx.fillStyle = "rgba(255,214,140,.75)"; ctx.fillRect(x + 1.6 + k * 3.1, y + 1.6 + r * 3.4, 1.1, 1.6); }
  }
}

// ---------- LA TOUR EIFFEL ----------
// la demi-largeur de la tour selon la hauteur (en unités au-dessus du pied), d'après ses vraies proportions
const PROFIL = [[0, 22.5], [20, 12.8], [42, 7.4], [60, 4.8], [80, 3.1], [96, 2.2], [100, 2.1]];
function demiLargeur(hu) {
  for (let i = 1; i < PROFIL.length; i++) if (hu <= PROFIL[i][0]) { const [h0, w0] = PROFIL[i - 1], [h1, w1] = PROFIL[i], u = (hu - h0) / (h1 - h0); return lerp(w0, w1, u * (2 - u) * .35 + u * .65); }
  return PROFIL[PROFIL.length - 1][1];
}
// un panneau de treillis entre quatre coins (bas gauche, bas droit, haut gauche, haut droit) : des croix et des traverses
function treillis(bg, bd, hg, hd, rangs, coul, ep) {
  ctx.strokeStyle = coul; ctx.lineWidth = ep; ctx.lineCap = "round"; ctx.beginPath();
  for (let r = 0; r < rangs; r++) {
    const u0 = r / rangs, u1 = (r + 1) / rangs;
    const a = lerpP(bg, hg, u0), b = lerpP(bd, hd, u0), c = lerpP(bg, hg, u1), d = lerpP(bd, hd, u1);
    ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]); ctx.moveTo(b[0], b[1]); ctx.lineTo(c[0], c[1]);
    ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
  }
  ctx.stroke();
}
// une arête pleine (un montant de la tour), éclairée d'un côté
function montant(pts, ep, clair) { trait(pts, BRUN, ep); if (clair) trait(pts.map(([x, y]) => [x + ep * .35, y]), `rgba(${OR_SOIR},.55)`, ep * .35); }

function tourEiffel({ cx, base, h }) {
  const Y = hu => base - hu * h / 118, W = hu => demiLargeur(hu) * h / 118;
  const P = (hu, s) => [cx + s * W(hu), Y(hu)];
  const h1 = 20, h2 = 42, h3 = 100;                 // les trois étages
  // ----- les deux piliers de devant (les jambes), avec leur treillis -----
  for (const s of [-1, 1]) {
    const exterieur = [P(0, s), P(h1, s)];
    const interieur = [[cx + s * 13.4 * h / 118, Y(0)], [cx + s * 7.6 * h / 118, Y(h1 - 2.5)]];
    // le pilier : un treillis serré entre l'arête extérieure et l'arête intérieure
    treillis(s < 0 ? exterieur[0] : interieur[0], s < 0 ? interieur[0] : exterieur[0], s < 0 ? exterieur[1] : interieur[1], s < 0 ? interieur[1] : exterieur[1], 9, "rgba(74,52,39,.95)", .35);
    montant(exterieur, 1.3, s > 0); montant(interieur, 1, s > 0);
    // le socle de pierre du pilier
    poly([[exterieur[0][0] - s * 1.2, base + .5], [interieur[0][0] + s * .6, base + .5], [interieur[0][0] + s * .3, base - 2], [exterieur[0][0] - s * .6, base - 2]], "#9c8a78");
  }
  // ----- les piliers de derrière, qu'on devine à travers -----
  ctx.save(); ctx.globalAlpha = .35;
  for (const s of [-1, 1]) treillis([cx + s * 5, Y(0)], [cx + s * 9, Y(0)], [cx + s * 4, Y(h1 - 3)], [cx + s * 7, Y(h1 - 3)], 6, BRUN, .3);
  ctx.restore();
  // ----- la grande arche décorative entre les piliers -----
  const ax = 9.8 * h / 118, ay0 = Y(9), ay1 = Y(15.5);
  ctx.strokeStyle = BRUN; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - ax, ay0); ctx.quadraticCurveTo(cx, ay1 - (ay0 - ay1) * .9, cx + ax, ay0); ctx.stroke();
  ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(cx - ax + 1, ay0 - 1.2); ctx.quadraticCurveTo(cx, ay1 - (ay0 - ay1) * .9 - 1.4, cx + ax - 1, ay0 - 1.2); ctx.stroke();
  for (let k = 1; k < 10; k++) { const u = k / 10, x = lerp(cx - ax, cx + ax, u), yb = ay0 + (ay1 - (ay0 - ay1) * .9 - ay0) * 4 * u * (1 - u) * .5 * 2; trait([[x, yb], [x, Y(h1 - 2.5)]], "rgba(74,52,39,.7)", .3); }
  // ----- le premier étage : une frise d'arcades, la galerie -----
  const g1 = W(h1) + 1.5, y1 = Y(h1);
  poly([[cx - g1, y1 + .8], [cx + g1, y1 + .8], [cx + g1 - .6, y1 - 3.4], [cx - g1 + .6, y1 - 3.4]], BRUN);
  ctx.fillStyle = "rgba(240,170,110,.45)";
  for (let x = cx - g1 + 1.4; x < cx + g1 - 1; x += 1.9) { ctx.beginPath(); ctx.ellipse(x + .6, y1 - .6, .55, 1.1, 0, Math.PI, 0); ctx.fill(); }
  trait([[cx - g1 - .6, y1 - 3.6], [cx + g1 + .6, y1 - 3.6]], BRUN, .6);
  for (let x = cx - g1; x <= cx + g1; x += 1.1) trait([[x, y1 - 3.6], [x, y1 - 4.6]], BRUN, .18);
  trait([[cx - g1 - .6, y1 - 4.7], [cx + g1 + .6, y1 - 4.7]], BRUN, .3);
  // ----- entre le premier et le deuxième étage : deux montants qui se rejoignent -----
  for (const s of [-1, 1]) {
    const bo = P(h1 + 4.5, s), ho = P(h2, s), bi = [cx + s * 4.2 * h / 118, Y(h1 + 4.5)], hi = [cx + s * 1.6 * h / 118, Y(h2 - 1)];
    treillis(s < 0 ? bo : bi, s < 0 ? bi : bo, s < 0 ? ho : hi, s < 0 ? hi : ho, 7, "rgba(74,52,39,.95)", .3);
    montant([bo, ho], 1.1, s > 0); montant([bi, hi], .7, s > 0);
  }
  // ----- le deuxième étage -----
  const g2 = W(h2) + 1.2, y2 = Y(h2);
  poly([[cx - g2, y2 + .6], [cx + g2, y2 + .6], [cx + g2 - .4, y2 - 2.6], [cx - g2 + .4, y2 - 2.6]], BRUN);
  ctx.fillStyle = "rgba(255,210,140,.55)"; for (let x = cx - g2 + 1; x < cx + g2 - .6; x += 1.4) ctx.fillRect(x, y2 - 1.6, .6, .9);
  trait([[cx - g2 - .4, y2 - 3.4], [cx + g2 + .4, y2 - 3.4]], BRUN, .25);
  // ----- le grand fût, jusqu'au sommet : quatre tronçons de treillis qui s'affinent -----
  const troncons = [[h2 + 3.4, 60, 7], [60, 78, 6], [78, h3 - 2, 7]];
  for (const [a, b, n] of troncons) {
    const bg = P(a, -1), bd = P(a, 1), hg = P(b, -1), hd = P(b, 1);
    treillis(bg, bd, hg, hd, n, "rgba(74,52,39,.95)", .3);
    // au milieu, une arête qui monte : la tour a quatre faces, on en voit la pliure
    if (a < 70) treillis([cx - W(a) * .25, Y(a)], [cx + W(a) * .25, Y(a)], [cx - W(b) * .15, Y(b)], [cx + W(b) * .15, Y(b)], n, "rgba(74,52,39,.6)", .22);
    trait([[cx - W(b), Y(b)], [cx + W(b), Y(b)]], BRUN, .45);
  }
  montant(Array.from({ length: 12 }, (_, k) => P(h2 + 3.4 + k * (h3 - h2 - 3.4) / 11, -1)), .9, false);
  montant(Array.from({ length: 12 }, (_, k) => P(h2 + 3.4 + k * (h3 - h2 - 3.4) / 11, 1)), .9, true);
  // ----- le sommet : la plate-forme, le campanile, l'antenne -----
  const y3 = Y(h3);
  poly([[cx - 3.6, y3 + .4], [cx + 3.6, y3 + .4], [cx + 3.2, y3 - 2.6], [cx - 3.2, y3 - 2.6]], BRUN);
  ctx.fillStyle = "rgba(255,220,150,.8)"; ctx.fillRect(cx - 2.6, y3 - 1.9, 5.2, .8);
  poly([[cx - 2.2, y3 - 2.6], [cx + 2.2, y3 - 2.6], [cx + 1.2, y3 - 6], [cx - 1.2, y3 - 6]], BRUN);
  ctx.fillStyle = BRUN; ctx.beginPath(); ctx.ellipse(cx, y3 - 6, 1.3, 1.6, 0, Math.PI, 0); ctx.fill();
  trait([[cx, y3 - 7.4], [cx, Y(h) - 2]], BRUN, .55); trait([[cx + .2, y3 - 7.4], [cx + .2, Y(h) - 2]], `rgba(${OR_SOIR},.5)`, .2);
  ctx.fillStyle = "#ff6a50"; rond(cx, Y(h) - 2.2, .45);
}
// les points où la tour scintille (le scintillement de la tour, à la nuit tombée) : pris le long de ses arêtes
const ETINCELLES = (() => {
  const { cx, base, h } = PARIS.tour, pts = [];
  for (let k = 0; k < 110; k++) { const hu = Math.pow(bruit(k + 400), 1.3) * 100, s = bruit(k + 500) < .5 ? -1 : 1, w = demiLargeur(hu) * h / 118; pts.push([cx + s * w * (.15 + .85 * bruit(k + 600)), base - hu * h / 118]); }
  return pts;
})();

// ---------- LA RIVE D'EN FACE : une rangée d'arbres du quai Branly ----------
function arbresRive() {
  for (let x = -6; x < L + 6; x += 7) {
    if (Math.abs(x - PARIS.tour.cx) < 10) continue;       // une trouée sous la tour
    const y = 132 - bruit(x * .3) * 4, r = 4.5 + bruit(x * .9) * 2.5;
    ctx.fillStyle = "#3d5a4a"; rond(x, y, r); ctx.fillStyle = "#527262"; rond(x - 1, y - 1.4, r * .6);
    ctx.fillStyle = "rgba(255,190,130,.35)"; rond(x + 1.4, y - 1.8, r * .35);
  }
  ctx.fillStyle = "#33483d"; ctx.fillRect(0, 132, L, 4);
}

// ---------- LE PONT D'IÉNA : cinq arches de pierre, son parapet, ses lampadaires ----------
function pontIena(y = 136) {
  const x0 = 96, x1 = 290, n = 5, l = (x1 - x0) / n;
  ctx.fillStyle = "#cdb79c"; ctx.fillRect(x0 - 4, y - 7, x1 - x0 + 8, 5);
  ctx.fillStyle = "#b9a184"; ctx.fillRect(x0 - 4, y - 2, x1 - x0 + 8, 4);
  // les arches, en anse de panier ; dessous, l'ombre
  for (let k = 0; k < n; k++) {
    const a = x0 + k * l;
    ctx.fillStyle = "#b9a184"; ctx.fillRect(a, y - 2, l, 6);
    ctx.fillStyle = "#3e4f63"; ctx.beginPath(); ctx.moveTo(a + 3, y + 4); ctx.quadraticCurveTo(a + l / 2, y - 4.5, a + l - 3, y + 4); ctx.closePath(); ctx.fill();
    // la pile, son avant-bec, l'aigle (un petit écusson)
    if (k) { ctx.fillStyle = "#a88f72"; ctx.fillRect(a - 2, y - 2, 4, 6); ctx.fillStyle = "#8b7558"; rond(a, y - 4.4, .9); }
  }
  // le parapet ajouré, les lampadaires
  ctx.fillStyle = "#d9c4a8"; ctx.fillRect(x0 - 4, y - 9, x1 - x0 + 8, 1.2);
  for (let x = x0 - 3; x < x1 + 4; x += 1.6) ctx.fillRect(x, y - 7.8, .6, 1);
  for (let x = x0 + 8; x < x1; x += 24) { trait([[x, y - 9], [x, y - 15]], "#2f3640", .45); ctx.fillStyle = "#ffd99a"; rond(x, y - 15.4, .7); lueurAdd(x, y - 15.4, 3, "255,210,140", .5); }
}

// ---------- LA SEINE : l'eau, le reflet de la tour et du pont ----------
function seineFixe() {
  const { haut, bas } = PARIS.seine;
  const g = ctx.createLinearGradient(0, haut, 0, bas); g.addColorStop(0, "#c78b8a"); g.addColorStop(.35, "#6f6b93"); g.addColorStop(1, "#2f3d62");
  ctx.fillStyle = g; ctx.fillRect(0, haut, L, bas - haut);
  // le reflet : on retourne la tour et le pont, par transparence, et on le coupe en bandes décalées
  ctx.save(); ctx.beginPath(); ctx.rect(0, haut, L, bas - haut); ctx.clip();
  ctx.globalAlpha = .32;
  ctx.translate(0, 2 * haut - 1); ctx.scale(1, -1);
  tourEiffel(PARIS.tour);
  ctx.restore();
  // la traînée dorée du soleil sur l'eau
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let y = haut + 1; y < bas; y += 1.6) { const w = 6 + (y - haut) * 1.2; ctx.fillStyle = `rgba(255,200,130,${.28 * (1 - (y - haut) / (bas - haut))})`; ctx.fillRect(PARIS.soleil[0] - w / 2 + bruit(y) * 6 - 3, y, w * (.4 + .6 * bruit(y + 9)), .5); }
  ctx.restore();
}
function seineVivante(t) {
  const { haut, bas } = PARIS.seine;
  // des rides qui glissent
  ctx.strokeStyle = "rgba(255,230,210,.28)"; ctx.lineWidth = .35; ctx.beginPath();
  for (let r = 0; r < 9; r++) {
    const y = haut + 2 + r * 2.1, v = .15 + r * .05, d = (t * v + r * 37) % 40;
    for (let x = -40 + d; x < L; x += 40) { ctx.moveTo(x, y); ctx.lineTo(x + 6 + r, y); }
  }
  ctx.stroke();
  // des paillettes dans la traînée du soleil
  for (let k = 0; k < 14; k++) { const y = haut + 2 + bruit(k) * (bas - haut - 3), a = .5 + .5 * Math.sin(t / 5 + k * 2.1); if (a > .6) { ctx.fillStyle = `rgba(255,236,190,${a})`; ctx.fillRect(PARIS.soleil[0] - 10 + bruit(k + 3) * 20, y, 1.6, .4); } }
}

// ---------- LE BATEAU-MOUCHE : long, vitré, il descend la Seine ----------
const bateauX = t => 340 - ((t * .22) % 440);
function bateauMouche(t) {
  const x = bateauX(t), y = 149;
  // le sillage
  ctx.strokeStyle = "rgba(255,240,225,.45)"; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(x + 44, y + 2.4); ctx.lineTo(x + 70, y + 4); ctx.moveTo(x + 44, y + 3.2); ctx.lineTo(x + 66, y + 5.4); ctx.stroke();
  // la coque, le pont, la verrière, les passagers
  poly([[x - 2, y - 1], [x + 46, y - 1], [x + 44, y + 3.6], [x + 2, y + 3.6]], "#f2efe8");
  ctx.fillStyle = "#2b3a52"; ctx.fillRect(x + 1, y + 1.2, 43.5, 1);
  poly([[x + 4, y - 1], [x + 40, y - 1], [x + 38, y - 5.2], [x + 7, y - 5.2]], "rgba(150,190,210,.9)");
  ctx.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 8; k++) ctx.fillRect(x + 8 + k * 4, y - 4.8, .5, 3.6);
  for (let k = 0; k < 9; k++) { ctx.fillStyle = ["#c0392b", "#f1c40f", "#2e86c1", "#ecf0f1", "#8e44ad"][k % 5]; rond(x + 8.5 + k * 3.4, y - 2.2, .55); }
  poly([[x + 7, y - 5.2], [x + 38, y - 5.2], [x + 36, y - 6], [x + 9, y - 6]], "#e8e4da");
  // le petit drapeau à la poupe
  trait([[x + 45, y - 1], [x + 45, y - 7]], "#3a3a3a", .3);
  const f = Math.sin(t / 4) * .4; ctx.fillStyle = "#0055a4"; ctx.fillRect(x + 45, y - 7 + f * .2, 1.3, 2.2); ctx.fillStyle = "#fff"; ctx.fillRect(x + 46.3, y - 7 + f * .4, 1.3, 2.2); ctx.fillStyle = "#ef4135"; ctx.fillRect(x + 47.6, y - 7 + f * .6, 1.3, 2.2);
  // son reflet
  ctx.fillStyle = "rgba(242,239,232,.18)"; ctx.fillRect(x + 2, y + 4, 42, 2);
}

// ---------- LE QUAI : le parapet de pierre, la boîte du bouquiniste, les pavés ----------
function quaiFixe() {
  const yp = PARIS.seine.bas;
  // le mur du quai, ses pierres de taille, sa margelle
  ctx.fillStyle = "#c7ad8c"; ctx.fillRect(0, yp, L, 8);
  ctx.strokeStyle = "rgba(120,96,70,.45)"; ctx.lineWidth = .3; ctx.beginPath();
  for (let r = 0; r < 2; r++) for (let x = (r % 2) * 5; x < L; x += 10) { ctx.moveTo(x, yp + 2 + r * 3); ctx.lineTo(x, yp + 5 + r * 3); }
  ctx.moveTo(0, yp + 4.6); ctx.lineTo(L, yp + 4.6); ctx.stroke();
  ctx.fillStyle = "#e2cfb2"; ctx.fillRect(0, yp - 1.4, L, 2); ctx.fillStyle = "rgba(255,210,150,.6)"; ctx.fillRect(0, yp - 1.4, L, .5);
  // la boîte verte du bouquiniste, posée sur le parapet, couvercle ouvert
  const bx = 104;
  poly([[bx, yp - 1.4], [bx + 38, yp - 1.4], [bx + 38, yp - 8], [bx, yp - 8]], "#2f5d3e");
  poly([[bx - 1, yp - 8], [bx + 39, yp - 8], [bx + 37, yp - 17], [bx + 1, yp - 17]], "#244a31");
  ctx.fillStyle = "#3e7a52"; ctx.fillRect(bx + 2, yp - 16, 34, 7.4);
  const couv = ["#a8452e", "#e0b04a", "#2e6da4", "#efe6d2", "#6b4a8a", "#2f7d4a"];
  for (let k = 0; k < 14; k++) { ctx.fillStyle = couv[k % 6]; ctx.fillRect(bx + 2 + k * 2.5, yp - 7.4 - (k % 3) * .3, 2, 5.6 + (k % 3) * .3); }
  for (let k = 0; k < 4; k++) { ctx.fillStyle = "#f4ead2"; ctx.fillRect(bx + 4 + k * 8, yp - 15, 6, 5); ctx.fillStyle = couv[(k + 2) % 6]; ctx.fillRect(bx + 4.6 + k * 8, yp - 14.4, 4.8, 2.4); }
  // les pavés, en arcs, qui grossissent vers nous
  ctx.fillStyle = degrade(yp + 8, H, "#8f8077", "#5d524c"); ctx.fillRect(0, yp + 8, L, H - yp - 8);
  for (let r = 0; r < 6; r++) {
    const y = yp + 9 + r * (2 + r * .6), hp = 1.6 + r * .55, lp = 3 + r * 1.2;
    for (let x = -(r % 2) * lp / 2; x < L; x += lp + .5) { ctx.fillStyle = `rgba(${150 + bruit(x + r) * 30},${136 + bruit(x + r) * 24},${124 + bruit(x * 2 + r) * 20},.9)`; ctx.fillRect(x, y, lp, hp); }
  }
  // l'ombre longue du soir
  ctx.fillStyle = "rgba(40,30,60,.18)"; ctx.fillRect(0, yp + 8, L, 4);
}

// ---------- LE KIOSQUE À CRÊPES : vert sapin, toit à écailles, auvent rayé ----------
function kiosqueCrepes(x, y) {           // x : le bord gauche, y : le sol
  const w = 46;
  // le corps, ses moulures
  poly([[x + 3, y], [x + w - 3, y], [x + w - 3, y - 30], [x + 3, y - 30]], "#21473a");
  ctx.fillStyle = "#2c5a49"; ctx.fillRect(x + 5, y - 28, w - 10, 26);
  // le comptoir, la crêpière, la crêpe qui fume
  ctx.fillStyle = "#f4ead2"; ctx.fillRect(x + 6, y - 22, w - 12, 10);
  ctx.fillStyle = "#3b3b3b"; ovale(x + w / 2, y - 13.6, 7, 1.4); ctx.fillStyle = "#e9b65d"; ovale(x + w / 2, y - 14.4, 6, 1);
  ctx.fillStyle = "#c97f3a"; for (let k = 0; k < 3; k++) rond(x + w / 2 - 3 + k * 3, y - 14.4, .4);
  ctx.fillStyle = "#e7d6b8"; ctx.fillRect(x + 6, y - 12, w - 12, 2);
  // l'auvent rayé rouge et blanc, festonné
  for (let k = 0; k < 9; k++) { const a = x + 1 + k * (w - 2) / 9; poly([[a, y - 31], [a + (w - 2) / 9, y - 31], [a + (w - 2) / 9 + .6, y - 24.4], [a + .6, y - 24.4]], k % 2 ? "#f4ead2" : "#c0392b"); }
  for (let k = 0; k < 9; k++) { const a = x + 1.6 + k * (w - 2) / 9; ctx.fillStyle = k % 2 ? "#f4ead2" : "#c0392b"; ctx.beginPath(); ctx.arc(a + (w - 2) / 18, y - 24.4, (w - 2) / 18, 0, Math.PI); ctx.fill(); }
  // l'enseigne
  ctx.fillStyle = "#16352b"; ctx.fillRect(x + 5, y - 38, w - 10, 7);
  texte("CRÊPES", x + w / 2, y - 34.4, { taille: 4.6, couleur: "#f3d48c", police: "Georgia, serif" });
  // le toit à écailles, en dôme, son épi
  ctx.fillStyle = "#1a3a30"; ctx.beginPath(); ctx.moveTo(x, y - 38); ctx.quadraticCurveTo(x + w / 2, y - 56, x + w, y - 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(120,170,140,.35)"; for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r * 2; k++) { ctx.beginPath(); ctx.arc(x + 9 + r * 7 + k * 4.6, y - 40.5 - r * 3.4, 1.8, 0, Math.PI); ctx.fill(); }
  trait([[x + w / 2, y - 47], [x + w / 2, y - 52]], "#c9a24a", .6); ctx.fillStyle = "#e0b04a"; rond(x + w / 2, y - 52.6, 1);
  // la lumière chaude de l'intérieur
  lueurAdd(x + w / 2, y - 18, 16, "255,200,130", .25);
}

// ---------- LA COLONNE MORRIS : verte, ses affiches, son dôme ----------
function colonneMorris(x, y) {          // x : l'axe, y : le sol
  ctx.fillStyle = "#21473a"; ctx.fillRect(x - 8, y - 4, 16, 4);
  const g = ctx.createLinearGradient(x - 7, 0, x + 7, 0); g.addColorStop(0, "#c9b896"); g.addColorStop(.6, "#efe2c4"); g.addColorStop(1, "#a99474");
  ctx.fillStyle = g; ctx.fillRect(x - 6.5, y - 40, 13, 36);
  // les affiches : un spectacle, un concert, un cirque…
  const affiches = [["#c0392b", "#f4d03f"], ["#1f3a60", "#f0e6d0"], ["#e67e22", "#2c3e50"], ["#6c3483", "#f9e79f"]];
  affiches.forEach(([fond, encre], k) => {
    const ay = y - 38 + k * 8.4, ax = x - 6 + (k % 2) * 1.5;
    ctx.fillStyle = fond; ctx.fillRect(ax, ay, 11 - (k % 2) * 1.5, 7.4);
    ctx.fillStyle = encre; ctx.fillRect(ax + 1.2, ay + 1.2, 6, 1.1); ctx.fillRect(ax + 1.2, ay + 3, 8, .6); ctx.fillRect(ax + 1.2, ay + 4.4, 4, .6);
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(ax + 7.8 - (k % 2) * 1.5, ay, 3.2, 7.4);
  });
  // la corniche, le dôme à écailles, l'épi
  ctx.fillStyle = "#21473a"; ctx.fillRect(x - 8, y - 43, 16, 3);
  ctx.beginPath(); ctx.moveTo(x - 7.5, y - 43); ctx.quadraticCurveTo(x, y - 55, x + 7.5, y - 43); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(120,170,140,.35)"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x - 4.5 + k * 3, y - 45, 1.4, 0, Math.PI); ctx.fill(); }
  trait([[x, y - 49], [x, y - 54]], "#c9a24a", .5); ctx.fillStyle = "#e0b04a"; rond(x, y - 54.4, .8);
}

// ---------- LE BANC, LE RÉVERBÈRE ----------
function bancParisien(x, y) {
  ctx.fillStyle = "#1f4a35";
  for (let k = 0; k < 4; k++) ctx.fillRect(x, y - 9 + k * 1.6, 30, .9);
  ctx.fillRect(x, y - 3.2, 30, 1.2);
  for (const dx of [2, 27]) { trait([[x + dx, y - 9], [x + dx - 1, y]], "#173826", .9); trait([[x + dx, y - 3], [x + dx + 1.4, y]], "#173826", .8); }
}
function reverbere(x, y) {
  trait([[x, y], [x, y - 44]], "#1f2a2c", 1.1);
  ctx.fillStyle = "#1f2a2c"; ctx.fillRect(x - 2, y - 3, 4, 3); ctx.fillRect(x - 1.4, y - 30, 2.8, 1);
  // la lanterne
  poly([[x - 3, y - 44], [x + 3, y - 44], [x + 2, y - 50], [x - 2, y - 50]], "#ffe1a6");
  poly([[x - 3.6, y - 50], [x + 3.6, y - 50], [x, y - 53.4]], "#1f2a2c");
  trait([[x - 3, y - 44], [x + 3, y - 44]], "#1f2a2c", .6);
  lueurAdd(x, y - 47, 12, "255,210,140", .45);
}

// ---------- LE MARRONNIER : des feuilles en éventail, au premier plan, en haut à gauche ----------
function feuilleMarronnier(x, y, s, a, coul) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = coul;
  for (let k = -3; k <= 3; k++) { const b = k * .32; ctx.save(); ctx.rotate(b); ovale(0, -4.6 * s * (1 - Math.abs(k) * .08), 1.25 * s, 4.4 * s * (1 - Math.abs(k) * .1)); ctx.restore(); }
  ctx.restore();
}
function marronnier(t) {
  const vent = Math.sin(t / 50) * .04;
  ctx.fillStyle = "#1d2b22"; poly([[0, 0], [70, 0], [54, 6], [30, 14], [0, 30]], "#1d2b22");
  const coul = ["#24392b", "#2f4a35", "#3d5c40", "#4f6e46"];
  for (let k = 0; k < 26; k++) {
    const x = bruit(k + 70) * 78 - 4, y = bruit(k + 90) * (34 - x * .3), s = 1.4 + bruit(k + 110) * 1.2;
    feuilleMarronnier(x, y, s, bruit(k + 130) * 6.3 + vent * (1 + k % 3), coul[k % 4]);
  }
  // le bord des feuilles, doré par le soleil couchant
  ctx.save(); ctx.globalAlpha = .35;
  for (let k = 0; k < 6; k++) feuilleMarronnier(bruit(k + 150) * 70, bruit(k + 160) * 22, 1.5, bruit(k + 170) * 6.3, "#8a7a3a");
  ctx.restore();
}
// des feuilles qui tombent en tournoyant
function feuillesQuiTombent(t) {
  for (let k = 0; k < 4; k++) {
    const p = (t * (.12 + bruit(k) * .06) + bruit(k + 20) * 200) % 200, x = 10 + bruit(k + 40) * 90 + Math.sin(p / 9 + k) * 8 + p * .3, y = p - 10;
    if (y > 175) continue;
    // une feuille seule, en amande, avec sa nervure
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(p / 6 + k) * 1.6); ctx.scale(1, .55 + .45 * Math.abs(Math.sin(p / 5 + k)));
    ctx.fillStyle = k % 2 ? "#b8772f" : "#c99437"; ovale(0, 0, 2.6, 1);
    trait([[-2.6, 0], [2.6, 0]], "rgba(90,50,20,.6)", .2); ctx.restore();
  }
}

// ---------- LES PIGEONS, qui picorent entre les pavés ----------
function pigeon(x, y, t, k) {
  const pique = Math.sin(t / 7 + k * 2) > .55, dir = bruit(k + 3) < .5 ? -1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = "#8d8f9c"; ovale(0, -1.6, 2.4, 1.4, -.15);
  ctx.fillStyle = "#6f7180"; ovale(-1.6, -1.8, 1.6, .9, .3);
  ctx.fillStyle = "#7a7c8b"; pique ? rond(2.6, -.6, .9) : rond(2, -3, .95);
  ctx.fillStyle = "rgba(120,190,150,.8)"; pique ? rond(2, -1, .45) : rond(1.8, -2.2, .45);
  ctx.fillStyle = "#e08a6a"; pique ? ctx.fillRect(3.3, -.5, .7, .3) : ctx.fillRect(2.8, -3, .7, .3);
  trait([[-.2, -.4], [-.4, .4]], "#d07060", .25); trait([[.6, -.4], [.8, .4]], "#d07060", .25);
  ctx.restore();
}
// des oiseaux au loin, qui passent devant le soleil
function oiseaux(t) {
  for (let k = 0; k < 4; k++) {
    const x = (t * (.18 + k * .03) + k * 70) % (L + 40) - 20, y = 44 + k * 7 + Math.sin(t / 30 + k) * 3, b = Math.sin(t / 3 + k) * .9;
    trait([[x - 2, y - b], [x, y], [x + 2, y - b]], "rgba(60,40,70,.7)", .35);
  }
}

// ---------- LE DÉCOR COMPLET ----------
function decorTourEiffel(t) {
  coucheFixe("paris-ciel", cielParis);
  // les nuages glissent devant le ciel, derrière la ville
  for (const [x0, y, l, v, s] of [[40, 30, 70, .02, 1.2], [180, 18, 90, .014, 1], [270, 58, 60, .025, .9], [110, 70, 48, .03, .8]]) nuageSoir(((x0 + t * v) % (L + 120)) - 60, y, l, s);
  oiseaux(t);
  coucheFixe("paris-ville", () => { parisLointain(); tourEiffel(PARIS.tour); arbresRive(); pontIena(); seineFixe(); });
  // le scintillement de la tour : quelques secondes, de temps en temps
  const cycle = t % 600;
  if (cycle < 150) for (let k = 0; k < ETINCELLES.length; k++) { if (bruit(k * 13 + Math.floor(t / 2)) < .78) continue; const [x, y] = ETINCELLES[k]; ctx.fillStyle = "rgba(255,255,240,.95)"; rond(x, y, .45); lueurAdd(x, y, 2.4, "255,250,220", .5); }
  seineVivante(t); bateauMouche(t);
  coucheFixe("paris-quai", () => { quaiFixe(); colonneMorris(80, 170); bancParisien(228, 171); reverbere(272, 172); });
  kiosqueCrepes(12, 173);
  for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(212 + k * 12 + bruit(k) * 4, 175 + bruit(k + 5) * 3); ctx.scale(1.6, 1.6); pigeon(0, 0, t, k); ctx.restore(); }
  drapeauFlottant("france", 292, 108, 13, 8.6, t, 19);
  coucheFixe("paris-arbre", () => marronnier(0));
  feuillesQuiTombent(t);
}
