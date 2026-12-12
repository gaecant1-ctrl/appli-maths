// ============================================================
//  Téléportation — DÉCOR : LE TAJ MAHAL, à l'aube
//  Illustration à aplats : le mausolée de marbre blanc, parfaitement symétrique, son dôme en bulbe et ses quatre
//  minarets, le long bassin qui fait miroir, les cyprès alignés, le jardin en quatre carrés ; au premier plan,
//  l'arc de la grande porte en grès rouge, d'où le crapaud regarde. Le ciel rose de l'aube teinte le marbre.
//  Même principe que Paris : les couches fixes sont peintes une fois (coucheFixe), seul ce qui bouge est redessiné.
// ============================================================
const TAJ = {
  cx: 160,                       // l'axe de symétrie de tout le décor
  sol: 112,                      // le pied du mausolée (la terrasse)
  bassin: { y0: 116, y1: 180 }   // le bassin qui fait miroir, du loin au près
};
const MARBRE = "#f4ece6", MARBRE_O = "#d9c8c6", MARBRE_R = "#f7d9d0", GRES = "#a8432c", GRES_O = "#7a2c1c", GRES_C = "#c45c3e", CYPRES = "#2f5a3a";

// ---------- LE CIEL DE L'AUBE ----------
function cielInde() {
  const g = ctx.createLinearGradient(0, 0, 0, 115);
  g.addColorStop(0, "#5c6fa6"); g.addColorStop(.4, "#c98fa8"); g.addColorStop(.75, "#f4b99a"); g.addColorStop(1, "#fbd8b0");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, 120);
  lueurAdd(TAJ.cx, 112, 90, "255,214,170", .5);
  for (const [x, y, w] of [[40, 30, 60], [250, 22, 80], [120, 14, 50], [290, 50, 40]]) { ctx.fillStyle = "rgba(255,226,214,.5)"; ovale(x, y, w / 2, 1.8); ovale(x + w * .2, y + 3, w * .3, 1.2); }
  // la ville lointaine et le fleuve Yamuna, dans la brume
  ctx.fillStyle = "rgba(170,140,150,.5)"; for (let x = 0; x < L; x += 9) ctx.fillRect(x, 104 - bruit(x) * 5, 7, 12);
}

// ---------- LE MAUSOLÉE (dessiné moitié par moitié, en miroir) ----------
// un arc brisé : l'iwan, la grande niche en ogive
function ogive(cx, bas, w, h, coul) {
  ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(cx - w / 2, bas); ctx.lineTo(cx - w / 2, bas - h * .62);
  ctx.quadraticCurveTo(cx - w / 2, bas - h * .9, cx, bas - h); ctx.quadraticCurveTo(cx + w / 2, bas - h * .9, cx + w / 2, bas - h * .62);
  ctx.lineTo(cx + w / 2, bas); ctx.closePath(); ctx.fill();
}
function bulbe(cx, bas, r, h, coul, ombre) {
  ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(cx - r * .8, bas);
  ctx.bezierCurveTo(cx - r * 1.25, bas - h * .35, cx - r * .9, bas - h * .78, cx, bas - h);
  ctx.bezierCurveTo(cx + r * .9, bas - h * .78, cx + r * 1.25, bas - h * .35, cx + r * .8, bas); ctx.closePath(); ctx.fill();
  if (ombre) { ctx.fillStyle = ombre; ctx.beginPath(); ctx.moveTo(cx + r * .1, bas); ctx.bezierCurveTo(cx + r * .5, bas - h * .4, cx + r * .4, bas - h * .8, cx, bas - h); ctx.bezierCurveTo(cx + r * .9, bas - h * .78, cx + r * 1.25, bas - h * .35, cx + r * .8, bas); ctx.closePath(); ctx.fill(); }
}
function minaret(x, bas, h) {
  const w = 4.2;
  ctx.fillStyle = MARBRE; ctx.fillRect(x - w / 2, bas - h, w, h);
  ctx.fillStyle = MARBRE_O; ctx.fillRect(x + w * .1, bas - h, w * .4, h);
  for (const f of [.3, .58, .84]) { ctx.fillStyle = MARBRE_O; ctx.fillRect(x - w / 2 - 1, bas - h * f, w + 2, 1.1); }
  // le petit kiosque au sommet (chhatri)
  ctx.fillStyle = MARBRE; ctx.fillRect(x - 2.6, bas - h - 3.4, 5.2, 3.4);
  bulbe(x, bas - h - 3.4, 2.6, 5, MARBRE, MARBRE_O);
  trait([[x, bas - h - 8.4], [x, bas - h - 10.4]], "#c9a24a", .5);
}
function mausolee() {
  const { cx, sol } = TAJ;
  // la terrasse (le socle)
  ctx.fillStyle = MARBRE_O; ctx.fillRect(cx - 86, sol - 5, 172, 5);
  ctx.fillStyle = MARBRE; ctx.fillRect(cx - 86, sol - 6, 172, 1.4);
  // les quatre minarets
  minaret(cx - 82, sol - 5, 52); minaret(cx + 82, sol - 5, 52);
  minaret(cx - 64, sol - 5, 46); minaret(cx + 64, sol - 5, 46);
  // le corps du bâtiment, aux angles coupés
  poly([[cx - 46, sol - 5], [cx - 46, sol - 38], [cx - 40, sol - 42], [cx + 40, sol - 42], [cx + 46, sol - 38], [cx + 46, sol - 5]], MARBRE);
  ctx.fillStyle = "rgba(247,217,208,.45)"; ctx.fillRect(cx - 46, sol - 42, 46, 37);          // la lueur rose de l'aube sur la moitié gauche
  // la grande niche centrale et les niches latérales, en miroir
  ctx.fillStyle = MARBRE_O; ctx.fillRect(cx - 14, sol - 44, 28, 39);
  ogive(cx, sol - 5, 20, 34, "#b7a3a6"); ogive(cx, sol - 5, 14, 26, "#7d6a72");
  for (const s of [-1, 1]) {
    for (const [dx, b, h] of [[27, sol - 5, 15], [27, sol - 23, 14], [40, sol - 5, 13], [40, sol - 22, 12]]) { ogive(cx + s * dx, b, 8, h, "#c4b2b2"); ogive(cx + s * dx, b, 5.2, h - 4, "#8f7c82"); }
  }
  // la frise de calligraphie autour de la grande niche
  trait([[cx - 12.6, sol - 5], [cx - 12.6, sol - 42.6], [cx + 12.6, sol - 42.6], [cx + 12.6, sol - 5]], "#5a4a4a", .5);
  // le tambour, le grand dôme en bulbe et sa flèche dorée
  ctx.fillStyle = MARBRE; ctx.fillRect(cx - 22, sol - 50, 44, 8);
  bulbe(cx, sol - 50, 24, 46, MARBRE, "rgba(200,180,190,.55)");
  ctx.fillStyle = "rgba(247,217,208,.35)"; bulbe(cx - 5, sol - 52, 12, 36, "rgba(255,226,214,.25)");
  trait([[cx, sol - 96], [cx, sol - 106]], "#c9a24a", .9);
  ctx.fillStyle = "#c9a24a"; rond(cx, sol - 99, 1.4); rond(cx, sol - 102.4, 1); ovale(cx, sol - 106.4, .9, 1.6);
  // les quatre petits dômes (chhatris) autour du grand
  for (const s of [-1, 1]) for (const dx of [30, 38]) { ctx.fillStyle = MARBRE; ctx.fillRect(cx + s * dx - 4, sol - 48, 8, 6); bulbe(cx + s * dx, sol - 48, 4.5, 9, MARBRE, MARBRE_O); }
}

// ---------- LE JARDIN, LE BASSIN, LES CYPRÈS ----------
function jardinInde() {
  const { cx, bassin } = TAJ;
  const g = ctx.createLinearGradient(0, 112, 0, 180); g.addColorStop(0, "#7da15a"); g.addColorStop(1, "#4f7d3c");
  ctx.fillStyle = g; ctx.fillRect(0, 112, L, 70);
  // les allées en croix du jardin (perspective) et les parterres
  ctx.fillStyle = "#e3c9a8"; poly([[0, 140], [L, 140], [L, 144], [0, 145]], "#e3c9a8");
  // les allées le long du bassin
  poly([[cx - 8, bassin.y0], [cx - 50, 182], [cx - 34, 182], [cx - 5, bassin.y0]], "#e3c9a8");
  poly([[cx + 8, bassin.y0], [cx + 50, 182], [cx + 34, 182], [cx + 5, bassin.y0]], "#e3c9a8");
  // le bassin : un long miroir qui s'élargit vers nous
  poly([[cx - 5, bassin.y0], [cx + 5, bassin.y0], [cx + 34, 182], [cx - 34, 182]], "#8fb0c8");
  // le reflet du Taj dans l'eau (à l'envers, pâle)
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 5, bassin.y0); ctx.lineTo(cx + 5, bassin.y0); ctx.lineTo(cx + 34, 182); ctx.lineTo(cx - 34, 182); ctx.closePath(); ctx.clip();
  ctx.globalAlpha = .5; ctx.fillStyle = MARBRE; ctx.fillRect(cx - 10, bassin.y0, 20, 30);
  ctx.beginPath(); ctx.moveTo(cx - 9, bassin.y0 + 30); ctx.quadraticCurveTo(cx, bassin.y0 + 58, cx + 9, bassin.y0 + 30); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  // les fontaines dans l'axe
  for (const [y, w] of [[128, 1], [146, 1.6], [166, 2.3]]) { ctx.fillStyle = "#d8e6ee"; ovale(cx, y, w * 1.4, w * .5); }
  // les rangées de cyprès, de chaque côté, de plus en plus grands vers nous
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
    const f = k / 6, x = cx + s * (12 + f * 62), y = 118 + f * 58, h = 9 + f * 24, w = 2 + f * 4.6;
    ctx.fillStyle = CYPRES; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + w, y - h * .4, x, y); ctx.quadraticCurveTo(x - w, y - h * .4, x, y - h); ctx.fill();
    ctx.fillStyle = "rgba(120,160,110,.35)"; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x - w, y - h * .4, x, y); ctx.lineTo(x - w * .2, y - h * .5); ctx.fill();
  }
  // des parterres fleuris
  for (let k = 0; k < 26; k++) { const x = bruit(k + 40) * L, y = 150 + bruit(k + 70) * 28; if (Math.abs(x - cx) < 44) continue; ctx.fillStyle = k % 3 ? "#e86f6a" : "#f2c94c"; rond(x, y, .8); rond(x + 1.4, y + .4, .7); }
}

// ---------- LA GRANDE PORTE (le cadre du premier plan, en grès rouge) ----------
function grandePorte() {
  ctx.fillStyle = GRES;
  ctx.beginPath(); ctx.rect(0, 0, L, H);
  // l'ouverture en ogive, découpée dans le mur (règle « evenodd »)
  const cx = TAJ.cx, bas = H + 2, w = 250, h = 178;
  ctx.moveTo(cx - w / 2, bas); ctx.lineTo(cx - w / 2, bas - h * .6); ctx.quadraticCurveTo(cx - w / 2, bas - h * .92, cx, bas - h);
  ctx.quadraticCurveTo(cx + w / 2, bas - h * .92, cx + w / 2, bas - h * .6); ctx.lineTo(cx + w / 2, bas); ctx.closePath();
  ctx.fill("evenodd");
  // l'épaisseur de l'arc, et les incrustations de marbre blanc qui le soulignent
  ctx.save(); ctx.strokeStyle = GRES_O; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 2, bas); ctx.lineTo(cx - w / 2 + 2, bas - h * .6); ctx.quadraticCurveTo(cx - w / 2 + 2, bas - h * .92 + 2, cx, bas - h + 3);
  ctx.quadraticCurveTo(cx + w / 2 - 2, bas - h * .92 + 2, cx + w / 2 - 2, bas - h * .6); ctx.lineTo(cx + w / 2 - 2, bas); ctx.stroke();
  ctx.strokeStyle = MARBRE; ctx.lineWidth = .8; ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 3, bas); ctx.lineTo(cx - w / 2 - 3, bas - h * .6); ctx.quadraticCurveTo(cx - w / 2 - 3, bas - h * .92 - 3, cx, bas - h - 5);
  ctx.quadraticCurveTo(cx + w / 2 + 3, bas - h * .92 - 3, cx + w / 2 + 3, bas - h * .6); ctx.lineTo(cx + w / 2 + 3, bas); ctx.stroke(); ctx.restore();
  // des motifs de marbre (étoiles et fleurs) incrustés dans les écoinçons
  for (const s of [-1, 1]) {
    etoile8(cx + s * 146, 26, 5.4, MARBRE, GRES_C); fleur6(cx + s * 148, 72, 4.6, MARBRE, "#e8b84a");
    for (let k = 0; k < 4; k++) { ctx.fillStyle = GRES_C; ctx.fillRect(cx + s * 146 - 4, 100 + k * 18, 8, 12); ctx.fillStyle = GRES_O; ctx.fillRect(cx + s * 146 - 3, 101 + k * 18, 6, 10); }
  }
  // la frise de calligraphie en haut de la porte
  ctx.fillStyle = "#2e211c"; ctx.fillRect(0, 0, L, 7);
  for (let x = 6; x < L; x += 7) { trait([[x, 2], [x + 2, 5], [x + 4, 2.4]], MARBRE, .5); ctx.fillStyle = MARBRE; rond(x + 5.4, 3, .4); }
}
// les motifs (partagés avec la loupe de l'énigme)
function etoile8(x, y, r, coul, fond) {
  if (fond) { ctx.fillStyle = fond; rond(x, y, r * 1.25); }
  ctx.fillStyle = coul; ctx.beginPath();
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function fleur6(x, y, r, coul, coeur) {
  ctx.fillStyle = coul; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ctx.save(); ctx.translate(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55); ctx.rotate(a); ovale(0, 0, r * .55, r * .28); ctx.restore(); }
  ctx.fillStyle = coeur; rond(x, y, r * .24);
}

// ---------- CE QUI BOUGE ----------
// des perruches vertes qui passent, des pétales de rose qui volent, l'eau du bassin qui scintille
function vieInde(t) {
  const { cx } = TAJ;
  for (let k = 0; k < 3; k++) {
    const x = ((t * .35 + k * 70) % 380) - 30, y = 40 + k * 9 + Math.sin(t / 9 + k) * 3, b = Math.sin(t / 2 + k) * 1.6;
    ctx.fillStyle = "#3fa34d"; ovale(x, y, 2, .9); trait([[x - 1, y], [x - 2.6, y - b]], "#3fa34d", .6); trait([[x - 1, y], [x - 2.6, y + b * .6]], "#2f8a3c", .6);
    trait([[x + 2, y], [x + 4.6, y + .6]], "#3fa34d", .4); ctx.fillStyle = "#d33b4a"; rond(x + 2, y - .2, .35);
  }
  for (let k = 0; k < 9; k++) {
    const x = (bruit(k) * L + t * (.18 + k % 3 * .05)) % L, y = 60 + ((t * .12 + k * 23) % 120), a = t / 7 + k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = k % 2 ? "#f08a9a" : "#e8566c"; ovale(0, 0, 1.1, .5); ctx.restore();
  }
  for (let k = 0; k < 12; k++) {
    const f = (k % 6) / 6, y = 120 + f * 58, x = cx + (bruit(k + 3) - .5) * (8 + f * 50), a = (Math.sin(t / 6 + k * 1.7) + 1) / 2;
    ctx.fillStyle = `rgba(255,255,255,${.25 + a * .55})`; ovale(x, y, .8 + f, .2);
  }
}
// ---------- LE DÉCOR COMPLET ----------
function decorTajMahal(t) {
  coucheFixe("inde-ciel", () => { cielInde(); mausolee(); });
  coucheFixe("inde-jardin", jardinInde);
  vieInde(t);
  drapeauFlottant("inde", 60, 100, 12, 8, t, 16);
  coucheFixe("inde-porte", grandePorte);
}

// ---------- LA LOUPE DE L'ÉNIGME : trois motifs de marbre, A, B, C ----------
function motifsTaj(taille = 240) {
  const c = document.createElement("canvas"); c.width = c.height = taille;
  const g = c.getContext("2d"), sauv = ctx; ctx = g;
  g.fillStyle = "#efe6de"; g.fillRect(0, 0, taille, taille);
  for (let k = 0; k < 3; k++) {
    // A et B en haut, C au milieu en bas
    const x = k < 2 ? 60 + k * 120 : 120, y = k < 2 ? 62 : 180;
    g.fillStyle = "#e4d8d0"; g.fillRect(x - 52, y - 52, 104, 104);
    g.strokeStyle = "#c9b8ae"; g.lineWidth = 2; g.strokeRect(x - 52, y - 52, 104, 104);
    // rangés par nombre d'axes croissant : A l'arc (1), B la fleur (6), C l'étoile (8)
    if (k === 2) etoile8(x, y + 4, 36, "#2f5a7a", null);
    if (k === 1) fleur6(x, y + 4, 38, "#b8323c", "#e8b84a");
    if (k === 0) {
      // un arc brisé, avec une fleur à la pointe et un trait en bas (un seul axe de symétrie)
      g.fillStyle = "#3a7a4a"; g.beginPath(); g.moveTo(x - 26, y + 40); g.lineTo(x - 26, y - 4); g.quadraticCurveTo(x - 26, y - 24, x, y - 40);
      g.quadraticCurveTo(x + 26, y - 24, x + 26, y - 4); g.lineTo(x + 26, y + 40); g.closePath(); g.fill();
      g.fillStyle = "#e4d8d0"; g.beginPath(); g.moveTo(x - 16, y + 40); g.lineTo(x - 16, y); g.quadraticCurveTo(x - 16, y - 14, x, y - 26);
      g.quadraticCurveTo(x + 16, y - 14, x + 16, y); g.lineTo(x + 16, y + 40); g.closePath(); g.fill();
      fleur6(x, y + 14, 9, "#b8323c", "#e8b84a");
    }
    g.fillStyle = "#4a3420"; g.font = "bold 18px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ABC"[k], x - 40, y - 38);
  }
  ctx = sauv;
  return c.toDataURL();
}
