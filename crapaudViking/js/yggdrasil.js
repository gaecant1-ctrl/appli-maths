// ============================================================
//  YGGDRASIL, LE FRÊNE DU MONDE : un grand arbre aux racines tordues, au tronc fait de brins enlacés,
//  à la couronne de branches qui se divisent et de feuillages vert sombre, éclairés d'aurore et d'or.
//  L'arbre est dessiné une seule fois dans une image (900 × 900), puis posé où l'on veut, à la taille voulue.
// ============================================================
let IMG_YGG = null;
function genYggdrasil() {
  const c = document.createElement("canvas"); c.width = c.height = 900; const g = c.getContext("2d");
  let graine = 3; const hasard = () => bruit(graine++ * 7.13);
  const X = 450, SOL = 880, FOURCHE = 500;
  // un ruban qui s'amincit le long d'une courbe (racines, branches)
  const ruban = (x0, y0, xc, yc, x1, y1, w0, w1, couleur) => {
    const P = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * xc + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * yc + u * u * y1], n = 14, A = [], B = [];
    for (let k = 0; k <= n; k++) { const u = k / n, [px, py] = P(u), [qx, qy] = P(Math.min(1, u + .02)), [rx, ry] = P(Math.max(0, u - .02)), a = Math.atan2(qy - ry, qx - rx) + Math.PI / 2, w = (w0 + (w1 - w0) * u) / 2;
      A.push([px + Math.cos(a) * w, py + Math.sin(a) * w]); B.push([px - Math.cos(a) * w, py - Math.sin(a) * w]); }
    g.fillStyle = couleur; g.beginPath(); [...A, ...B.reverse()].forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  };
  // la lueur douce derrière la couronne
  const lg = g.createRadialGradient(X, 300, 20, X, 300, 290); lg.addColorStop(0, "rgba(140,120,255,.22)");      /* s'éteint avant le haut de l'image (300) : plus de bord visible */ lg.addColorStop(1, "rgba(90,220,255,0)"); g.fillStyle = lg; g.fillRect(0, 0, 900, 900);
  // la masse sombre du feuillage, au fond, derrière les branches
  for (let k = 0; k < 40; k++) { const ang = Math.PI + hasard() * Math.PI, d = Math.sqrt(hasard()); g.fillStyle = k % 2 ? "#0c0a26" : "#120e32"; g.beginPath(); g.arc(X + Math.cos(ang) * d * 330, 420 + Math.sin(ang) * d * 260, 40 + hasard() * 40, 0, Math.PI * 2); g.fill(); }
  // les branches, qui se divisent et s'inclinent vers l'extérieur ; on garde les bouts pour les feuillages
  const bouts = [];
  function branche(x, y, a, l, ep, prof) {
    const a2 = a + (hasard() - .5) * .22 + .14 * Math.cos(a) * (4 - prof) / 4, x2 = x + Math.cos(a2) * l, y2 = y + Math.sin(a2) * l;
    const xc = (x + x2) / 2 + Math.sin(a2) * l * .12, yc = (y + y2) / 2 - Math.abs(Math.cos(a2)) * l * .1;
    ruban(x, y, xc, yc, x2, y2, ep, ep * .62, prof > 1 ? "#2a1f17" : "#30241a");
    if (ep > 8) ruban(x - 1, y - ep * .25, xc - 1, yc - ep * .25, x2, y2 - ep * .18, ep * .16, ep * .08, "rgba(160,130,95,.28)");
    if (prof <= 3) bouts.push([x2, y2, 30 + prof * 12]);
    if (prof === 0) return;
    const n = prof > 2 ? 2 : 2 + (hasard() < .5 ? 1 : 0);
    for (let k = 0; k < n; k++) branche(x2, y2, a2 + (k - (n - 1) / 2) * .58 + (hasard() - .5) * .18, l * (.66 + hasard() * .08), ep * .62, prof - 1);
  }
  const LIMBES = [[-2.9, 140], [-2.5, 135], [-2.1, 125], [-1.57, 130], [-1.04, 125], [-.64, 135], [-.24, 140]];
  for (const [a, l] of LIMBES) branche(X + Math.cos(a) * 26, FOURCHE + 14, a, l, 46, 4);
  // le tronc : large au pied, il se resserre, puis s'ouvre en fourche ; des brins enlacés, des nœuds, de la mousse
  const bordG = [[X - 170, SOL], [X - 70, SOL - 90], [X - 58, 700], [X - 50, 600], [X - 74, FOURCHE + 10]], bordD = bordG.map(([x, y]) => [2 * X - x, y]).reverse();
  const gt = g.createLinearGradient(X - 110, 0, X + 110, 0); gt.addColorStop(0, "#140e0a"); gt.addColorStop(.3, "#3e2f23"); gt.addColorStop(.55, "#2c2118"); gt.addColorStop(1, "#0f0b08");
  g.fillStyle = gt; g.beginPath(); g.moveTo(...bordG[0]); g.bezierCurveTo(...bordG[1], ...bordG[2], ...bordG[3]); g.lineTo(...bordG[4]); g.lineTo(...bordD[0]); g.lineTo(...bordD[1]); g.bezierCurveTo(...bordD[2], ...bordD[3], ...bordD[4]); g.closePath(); g.fill();
  g.lineCap = "round";
  for (let k = 0; k < 11; k++) { const d = (k - 5) / 5, ph = k * 1.3;
    g.strokeStyle = k % 2 ? "rgba(0,0,0,.45)" : "rgba(150,120,85,.22)"; g.lineWidth = k % 2 ? 3 : 2;
    g.beginPath(); for (let y = SOL - 10; y >= FOURCHE + 10; y -= 10) { const v = (SOL - y) / (SOL - FOURCHE), w = 150 - 110 * Math.sin(Math.min(1, v * 1.25) * Math.PI / 2) + 30 * Math.max(0, v - .8) * 5; g.lineTo(X + d * w * .5 + Math.sin(v * 5 + ph) * 8, y); } g.stroke(); }
  g.fillStyle = "#0c0806"; for (const [x, y, r] of [[430, 690, 12], [478, 600, 8], [440, 560, 6]]) { g.beginPath(); g.ellipse(x, y, r, r * 1.5, 0, 0, Math.PI * 2); g.fill(); }
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "rgba(70,110,70,.22)" : "rgba(50,90,60,.2)"; g.beginPath(); g.ellipse(X - 60 + hasard() * 120, 560 + hasard() * 300, 5 + hasard() * 8, 2.5, 0, 0, Math.PI * 2); g.fill(); }
  // le liseré d'aurore, sur le bord droit du tronc
  g.strokeStyle = "rgba(140,200,255,.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(...bordD[4]); g.bezierCurveTo(...bordD[3], ...bordD[2], ...bordD[1]); g.stroke();
  // les racines, grosses et tordues, qui s'étalent sur le sol
  for (let k = 0; k < 8; k++) { const d = (k - 3.5) / 3.5, xr = X + d * 330 + (hasard() - .5) * 30; ruban(X + d * 90, SOL - 40, X + d * 190, SOL - 50 + hasard() * 20, xr, SOL + 12, 46 - Math.abs(d) * 18, 6, k % 2 ? "#1c140e" : "#241a12"); }
  // les feuillages : des touffes arrondies, sombres en dessous, éclairées au-dessus
  bouts.sort((p, q) => q[1] - p[1]);
  const boule = (x, y, r, couleur) => { g.fillStyle = couleur; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  // un feuillage de rêve : des touffes bleu nuit et violettes, qui s'allument de cyan, de turquoise et de rose
  for (const [x, y, r] of bouts) {
    for (let k = 0; k < 7; k++) boule(x + (hasard() - .5) * r * 1.3, y + (hasard() - .3) * r * .7, r * (.45 + hasard() * .3), k % 2 ? "#141040" : "#1a1450");
    for (let k = 0; k < 6; k++) boule(x + (hasard() - .5) * r * 1.1, y - r * .15 + (hasard() - .5) * r * .5, r * (.35 + hasard() * .22), ["#2c2a8a", "#3a2a9a", "#22408e"][k % 3]);
  }
  g.save(); g.globalCompositeOperation = "lighter";
  for (const [x, y, r] of bouts) {
    const teinte = hasard();
    const coul = teinte < .45 ? [60, 230, 255] : teinte < .75 ? [110, 255, 200] : [230, 110, 255];
    for (let k = 0; k < 4; k++) { const bx = x - r * .2 + (hasard() - .5) * r * .8, by = y - r * .35 + (hasard() - .5) * r * .3, br = r * (.22 + hasard() * .16);
      const gb = g.createRadialGradient(bx, by, 0, bx, by, br * 1.6); gb.addColorStop(0, `rgba(${coul},.42)`); gb.addColorStop(.5, `rgba(${coul},.16)`); gb.addColorStop(1, `rgba(${coul},0)`); g.fillStyle = gb; g.beginPath(); g.arc(bx, by, br * 1.6, 0, Math.PI * 2); g.fill(); }
    for (let k = 0; k < 4; k++) boule(x - r * .3 + (hasard() - .5) * r * .7, y - r * .55 + (hasard() - .5) * r * .3, r * (.05 + hasard() * .05), `rgba(${coul},.9)`);
    if (hasard() < .7) for (let k = 0; k < 4; k++) boule(x + (hasard() - .5) * r * 1.3, y + (hasard() - .5) * r * .9, 2.2, hasard() < .5 ? "rgba(255,255,255,.9)" : "rgba(255,170,240,.9)");
  }
  g.restore();
  return c;
}
// pose l'arbre : (x, sol) le pied du tronc, h la hauteur de l'image ; une lueur derrière la couronne, des lucioles qui montent
function yggdrasil(x, sol, h, t, o = {}) {
  if (!IMG_YGG) IMG_YGG = genYggdrasil();
  const u = h / 900, cx = x, cy = sol - 600 * u;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(cx, cy, 10 * u, cx, cy, 420 * u); g.addColorStop(0, `rgba(130,140,255,${.18 + .06 * Math.sin(t / 40)})`); g.addColorStop(.6, `rgba(80,230,255,${.06 + .03 * Math.sin(t / 27)})`); g.addColorStop(1, "rgba(200,120,255,0)");
  ctx.fillStyle = g; ctx.fillRect(cx - 420 * u, cy - 420 * u, 840 * u, 840 * u);
  ctx.restore();
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(IMG_YGG, x - h / 2, sol - 880 * u, h, h);
  ctx.restore();
  // les lucioles de la couronne
  for (let k = 0; k < 22; k++) { const v = ((t / 300 + bruit(k + 40)) % 1), px = cx + (bruit(k + 41) - .5) * 700 * u + Math.sin(t / 30 + k) * 8 * u, py = cy + 200 * u - v * 420 * u;
    ctx.fillStyle = `rgba(${["120,240,255", "220,140,255", "160,255,220"][k % 3]},${.7 * Math.sin(v * Math.PI)})`; ctx.beginPath(); ctx.arc(px, py, Math.max(.35, 2.2 * u), 0, Math.PI * 2); ctx.fill(); }
}
