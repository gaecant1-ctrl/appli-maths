// ============================================================
//  Le crapaud et le corbeau d'Odin — LE KIT DE DÉCOR NORDIQUE : les fjords
//  Une seule direction artistique : des parois de roche qui plongent dans l'eau, de plus en plus bleutées au loin
//  (perspective aérienne), la neige sur les crêtes, des cascades, des forêts de sapins au pied des falaises,
//  l'eau qui reflète tout, la brume au ras de l'eau. Les fonds ne bougent pas : on les peint une fois,
//  à la résolution de l'écran, et on les recopie à chaque image ; par-dessus, les reflets, la brume et la lumière bougent.
// ============================================================
const fondsPeints = {};
function fondPeint(cle, peindre) {
  const k = cle + "@" + echelle.toFixed(3);
  let c = fondsPeints[k];
  if (!c) {
    c = document.createElement("canvas"); c.width = Math.ceil(L * echelle); c.height = Math.ceil(H * echelle);
    const g = c.getContext("2d"); g.setTransform(echelle, 0, 0, echelle, 0, 0);
    const ecran = ctx; ctx = g;
    try { peindre(c); } finally { ctx = ecran; }
    fondsPeints[k] = c;
  }
  return c;
}
const poserFond = (cle, peindre) => ctx.drawImage(fondPeint(cle, peindre), 0, 0, L, H);

// les moments de la journée : le ciel, la lumière, la roche proche et lointaine, l'eau
const MOMENTS = {
  jour:  { ciel: ["#5f98c6", "#aacde4", "#f4e4c8"], astre: [182, 30, "255,246,220"], loin: "#9ab2c8", proche: "#4c5660", eau: ["#a8cadb", "#4f86a3", "#1d4258"], neige: "#f6f9fb", brume: "236,243,248", foret: "#244a30", lumiere: 1 },
  aube:  { ciel: ["#3e4e84", "#c497b2", "#fbcca2"], astre: [168, 104, "255,214,170"], loin: "#a48ea8", proche: "#2a2a3e", eau: ["#e2b8b0", "#7a789e", "#262c4c"], neige: "#fde9e6", brume: "250,222,214", foret: "#1a2430", lumiere: 1 },
  hiver: { ciel: ["#87a4c2", "#c7d8e6", "#eef3f7"], astre: [56, 34, "255,255,250"], loin: "#b2c4d4", proche: "#46545f", eau: ["#e2ecf2", "#aac2d4", "#7896ae"], neige: "#f8fbfc", brume: "240,245,250", foret: "#2a3e36", lumiere: .4 },
  nuit:  { ciel: ["#02061a", "#0a1838", "#1a3858"], astre: [206, 26, "220,235,255"], loin: "#2a3c58", proche: "#0a101c", eau: ["#1c3654", "#0d1d34", "#040b18"], neige: "#a6bcd4", brume: "110,150,200", foret: "#07110e", lumiere: 0, etoiles: true }
};
const rgba = (hex, a) => { const p = hex.match(/\w\w/g).map(h => parseInt(h, 16)); return `rgba(${p.join(",")},${a})`; };

// une ligne de crêtes : des pics pointus (sommes de « sinus pointus »)
function crete(x, g, base, amp) {
  let h = 0;
  for (const [f, a, p] of [[.019, .55, 0], [.043, .3, 1.7], [.1, .15, 3.1]]) h += a * Math.pow(1 - Math.abs(Math.sin(x * f + g * 1.37 + p)), 1.8);
  return base - amp * h - (bruit(g * 31 + Math.floor(x / 2)) - .5) * amp * .04;
}
// une chaîne de montagnes lointaines, enneigée au-dessus d'une ligne de neige déchiquetée
function chaine(base, amp, g, couleur, M, neige = .6) {
  const pts = []; for (let x = -4; x <= L + 4; x += 2) pts.push([x, crete(x, g, base, amp)]);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-4, base + 3); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(L + 4, base + 3); ctx.closePath();
  ctx.fillStyle = couleur; ctx.fill(); ctx.clip();
  // le relief : un versant à l'ombre de chaque pic
  ctx.fillStyle = "rgba(20,30,50,.14)"; for (let k = 1; k < pts.length - 1; k++) { const [x, y] = pts[k]; if (pts[k - 1][1] > y && pts[k + 1][1] >= y) poly([[x, y], [x + amp * .5, base + 3], [x + amp * .15, base + 3]], "rgba(20,30,50,.14)"); }
  if (neige > 0) {
    const ligne = base - amp * (.62 - .45 * neige);
    ctx.fillStyle = M.neige; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(L + 4, -2);
    for (let x = L + 4; x >= -4; x -= 3) ctx.lineTo(x, ligne + Math.sin(x * .3 + g) * 2.4 + (bruit(g + x) - .5) * 4);
    ctx.closePath(); ctx.fill();
    // les couloirs de neige qui descendent
    for (let k = 0; k < 18; k++) { const x = bruit(g + k * 7) * L, l = 4 + bruit(g + k) * 10; poly([[x - 1, ligne - 2], [x + 1, ligne - 2], [x + .2, ligne + l]], M.neige); }
    ctx.fillStyle = "rgba(90,110,150,.16)"; for (let k = 1; k < pts.length - 1; k++) { const [x, y] = pts[k]; if (pts[k - 1][1] > y && pts[k + 1][1] >= y) poly([[x, y], [x + amp * .35, ligne + 4], [x + amp * .08, ligne + 4]], "rgba(90,110,150,.16)"); }
  }
  ctx.restore();
}
// une paroi du fjord : un épaulement de roche qui plonge dans l'eau. cote : −1 à gauche, 1 à droite ; u : 0 proche, 1 loin
function paroi(cote, u, M, o, g) {
  const hz = o.horizon, x0 = cote < 0 ? -8 : L + 8;
  const xe = cote < 0 ? 58 + u * 52 : 182 - u * 50, haut = 4 + u * (hz - 58) + bruit(g) * 8;
  const pts = [];
  for (let s = 0; s <= 1.0001; s += .025) { const x = x0 + (xe - x0) * s, y = haut + (hz - haut) * Math.pow(s, 2.4) + (s < .97 ? (bruit(g + s * 97) - .5) * 2.4 + Math.sin(s * 18 + g) * 1.2 : 0); pts.push([x, Math.min(hz, y)]); }
  const yBas = hz + 1;
  const couleur = melange(M.proche, M.loin, Math.min(1, u * .9));
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x0, yBas); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(xe, yBas); ctx.closePath();
  ctx.fillStyle = couleur; ctx.fill(); ctx.clip();
  // la lumière vient du côté de l'astre
  const lum = M.lumiere * (1 - u * .5), versantEclaire = (M.astre[0] < L / 2) === (cote < 0);
  const gl = ctx.createLinearGradient(x0, 0, xe, 0); gl.addColorStop(0, `rgba(255,236,210,${(versantEclaire ? .16 : .02) * lum})`); gl.addColorStop(1, `rgba(10,16,30,${versantEclaire ? .06 : .26})`);
  ctx.fillStyle = gl; ctx.fillRect(Math.min(x0, xe), 0, Math.abs(xe - x0), yBas);
  const gv = ctx.createLinearGradient(0, haut, 0, hz); gv.addColorStop(0, `rgba(255,255,255,${.1 * M.lumiere + .03})`); gv.addColorStop(1, "rgba(0,0,0,.12)"); ctx.fillStyle = gv; ctx.fillRect(Math.min(x0, xe), haut, Math.abs(xe - x0), hz - haut);
  if (o.foret) for (let k = 0; k < 14; k++) { ctx.fillStyle = rgba(melange(M.foret, M.loin, u * .8).replace(/rgb\((\d+),(\d+),(\d+)\)/, (m, r, g2, b2) => "#" + [r, g2, b2].map(v => (+v).toString(16).padStart(2, "0")).join("")), .35); ovale(Math.min(x0, xe) + bruit(g + k * 17) * Math.abs(xe - x0), haut + (.45 + bruit(g + k * 19) * .5) * (hz - haut), 4 + bruit(g + k) * 8, 1.5 + bruit(g + k + 2) * 2); }
  // les stries verticales de la roche
  for (let k = 0; k < 70; k++) { const x = Math.min(x0, xe) + bruit(g + k * 3) * Math.abs(xe - x0), y = haut + bruit(g + k * 5) * (hz - haut), l = 4 + bruit(g + k) * 18; trait([[x, y], [x + (bruit(g + k * 7) - .5) * 2, y + l]], k % 3 ? "rgba(10,14,24,.16)" : "rgba(255,250,240,.08)", .5 + bruit(k) * .5); }
  // la forêt qui grimpe sur le bas des pentes (les fjords sont verts en bas, nus en haut)
  if (o.foret) {
    const fc = melange(M.foret, M.loin, u * .75), fl = melange("#3f6a3a", M.loin, u * .75);
    const lim = x => hz - (hz - haut) * (.42 - u * .12) + Math.sin(x * .2 + g) * 2.5 + (bruit(g + Math.floor(x / 3)) - .5) * 4;
    ctx.fillStyle = fc; ctx.beginPath(); ctx.moveTo(x0, yBas);
    for (let x = x0; cote < 0 ? x <= xe : x >= xe; x += 2 * -cote) ctx.lineTo(x, lim(x));
    ctx.lineTo(xe, yBas); ctx.closePath(); ctx.fill();
    // la lisière : des pointes de sapins, et des taches plus claires (des clairières, des bouleaux)
    for (let x = Math.min(x0, xe); x < Math.max(x0, xe); x += 1.4) { const y = lim(x), h = 1.5 + bruit(g + x) * 2.5; poly([[x - .9, y + .5], [x, y - h], [x + .9, y + .5]], fc); }
    for (let k = 0; k < 40; k++) { const x = Math.min(x0, xe) + bruit(g + k * 23) * Math.abs(xe - x0), y = lim(x) + 3 + bruit(g + k * 29) * (hz - lim(x)); ctx.fillStyle = k % 3 ? `rgba(0,0,0,${.12 + u * .05})` : rgba(fl.replace(/rgb\((\d+),(\d+),(\d+)\)/, (m, r, g2, b2) => "#" + [r, g2, b2].map(v => (+v).toString(16).padStart(2, "0")).join("")), .5); ovale(x, y, 1.6 + bruit(k) * 2.4, .9 + bruit(k + 1)); }
  }
  ctx.restore();
  trait(pts.slice(0, Math.ceil(pts.length * .7)).map(([x, y]) => [x, y + .4]), `rgba(255,246,226,${.25 + .35 * M.lumiere * (1 - u * .4)})`, .6);
  // la neige sur le haut de la paroi
  if (o.neige) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x0, yBas); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(xe, yBas); ctx.closePath(); ctx.clip();
    ctx.fillStyle = M.neige; ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y - 1) : ctx.moveTo(x, y - 1));
    for (let k = pts.length - 1; k >= 0; k--) { const [x, y] = pts[k], s = k / (pts.length - 1); ctx.lineTo(x, y + (1 - s) * (2 + 5 * o.neige) * (.6 + bruit(g + k) * .8)); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // la forêt de sapins au pied de la paroi
  if (o.foret) {
    const f = melange(M.foret, M.loin, u * .8), e = 1 - u * .6;
    for (let k = 0, x = Math.min(x0, xe); x < Math.max(x0, xe); k++, x += 1.6 + bruit(g + k) * 1.6) {
      const s = (x - x0) / (xe - x0), yP = haut + (hz - haut) * Math.pow(Math.max(0, Math.min(1, s)), 2.4), h = (3 + bruit(g + k * 3) * 4) * e;
      if (hz - h - 1 < yP) continue;
      const pied = hz + .5 - bruit(g + k * 5) * 3 * e;
      poly([[x - h * .3, pied], [x, pied - h], [x + h * .3, pied]], f);
      if (o.neige) poly([[x - h * .12, pied - h * .55], [x, pied - h], [x + h * .12, pied - h * .55]], rgba(M.neige, .5 * o.neige));
    }
  }
  // une cascade
  if (o.cascades && o.cascades.includes(g)) {
    const s = .58, x = x0 + (xe - x0) * s, y = haut + (hz - haut) * Math.pow(s, 2.4) + 1;
    ctx.strokeStyle = rgba(M.neige, .8); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x, y); for (let yy = y; yy < hz; yy += 2) ctx.lineTo(x + Math.sin(yy * .4) * .5 + (yy - y) * .06 * -cote, yy); ctx.stroke();
    ctx.strokeStyle = rgba(M.neige, .35); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = rgba(M.neige, .4); ovale(x + (hz - y) * .06 * -cote, hz - 1, 4, 1.6);
    (o.cascadesPos = o.cascadesPos || []).push([x, y, x + (hz - y) * .06 * -cote, hz]);
  }
}
// une falaise au premier plan (un polygone) : roche éclairée en haut, stries, mousse, neige sur l'arête
function falaiseNord(pts, moment, g, { neige = .6 } = {}) {
  const M = MOMENTS[moment], ys = pts.map(p => p[1]), xs = pts.map(p => p[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
  ctx.save(); ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = degrade(y0, y1, melange(M.proche, "#ffffff", .18 * M.lumiere + .05), M.proche, melange(M.proche, "#000000", .35)); ctx.fill(); ctx.clip();
  for (let k = 0; k < 120; k++) { const x = x0 + bruit(g + k * 3) * (x1 - x0), y = y0 + bruit(g + k * 5) * (y1 - y0), l = 4 + bruit(g + k) * 16; trait([[x, y], [x + (bruit(g + k * 7) - .5) * 2, y + l]], k % 3 ? "rgba(0,0,0,.18)" : "rgba(255,250,240,.1)", .5 + bruit(k) * .6); }
  for (let k = 0; k < 18; k++) { ctx.fillStyle = k % 2 ? "rgba(70,100,60,.35)" : "rgba(40,60,40,.3)"; ovale(x0 + bruit(g + k * 11) * (x1 - x0), y0 + (.4 + bruit(g + k * 13) * .6) * (y1 - y0), 3 + bruit(k) * 6, 1.2 + bruit(k + 1) * 1.6); }
  const gl = ctx.createLinearGradient(x0, 0, x1, 0); gl.addColorStop(0, "rgba(255,240,220,.12)"); gl.addColorStop(1, "rgba(0,0,0,.25)"); ctx.fillStyle = gl; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.restore();
  if (neige) { ctx.strokeStyle = rgba(M.neige, .85 * neige); ctx.lineWidth = 1.6; ctx.beginPath(); pts.slice(0, Math.ceil(pts.length / 2) + 1).forEach(([x, y], k) => k ? ctx.lineTo(x, y + .6) : ctx.moveTo(x, y + .6)); ctx.stroke(); }
}
function brumeBande(y, h, a, couleur) { const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, `rgba(${couleur},0)`); g.addColorStop(.5, `rgba(${couleur},${a})`); g.addColorStop(1, `rgba(${couleur},0)`); ctx.fillStyle = g; ctx.fillRect(0, y - h / 2, L, h); }

// LE PAYSAGE, en deux calques : le ciel d'un côté, la terre et l'eau de l'autre (les aurores passent entre les deux)
// o = { moment, horizon, neige (0 à 1), foret, cascades (numéros de parois), gele, parois (nombre par côté), sansGauche, sansDroite, graine }
function peindreCiel(o) {
  const M = MOMENTS[o.moment || "jour"], hz = o.horizon, g0 = o.graine || 1;
  ctx.fillStyle = degrade(0, Math.min(H, hz + 30), ...M.ciel); ctx.fillRect(0, 0, L, H);
  if (M.etoiles) for (let k = 0; k < 120; k++) { const a = .25 + .6 * bruit(k + 7); ctx.fillStyle = `rgba(235,245,255,${a})`; rond(bruit(k) * L, bruit(k + 50) * hz * .9, bruit(k + 3) < .1 ? .8 : .45); }
  const [ax, ay, ac] = M.astre, ga = ctx.createRadialGradient(ax, ay, 1, ax, ay, 70); ga.addColorStop(0, `rgba(${ac},.95)`); ga.addColorStop(.12, `rgba(${ac},.5)`); ga.addColorStop(1, `rgba(${ac},0)`); ctx.fillStyle = ga; ctx.fillRect(0, 0, L, hz);
  if (o.moment === "nuit") { ctx.fillStyle = "#eef4ff"; rond(ax, ay, 4.6); ctx.fillStyle = "rgba(170,190,220,.5)"; for (const [dx, dy, r] of [[-1.4, -1, 1], [1.2, .8, .8], [.4, -2, .5]]) rond(ax + dx, ay + dy, r); }
  if (!M.etoiles) for (let k = 0; k < 7; k++) { const x = bruit(g0 + k) * L, y = 10 + bruit(g0 + k + 4) * (hz * .45), w = 30 + bruit(g0 + k + 8) * 50; for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(255,252,248,${.1 + .06 * bruit(j + k)})`; ovale(x + (j - 3) * w * .14, y + Math.sin(j) * 1.2, w * .22, 2.2 + bruit(j * 3 + k) * 2); } }
}
function peindreTerre(o, toile, ciel) {
  const M = MOMENTS[o.moment || "jour"], hz = o.horizon, g0 = o.graine || 1, n = o.parois ?? 3;
  chaine(hz - 6, 54, g0 + 10, melange(M.loin, M.ciel[2], .55), M, o.neige ?? .6);
  brumeBande(hz - 10, 30, .35, M.brume);
  chaine(hz - 2, 40, g0 + 20, melange(M.loin, M.ciel[2], .25), M, o.neige ?? .6);
  brumeBande(hz - 4, 18, .3, M.brume);
  for (let k = n - 1; k >= 0; k--) {
    const u = n > 1 ? k / (n - 1) : 0;
    if (!o.sansGauche) paroi(-1, u, M, o, g0 * 10 + k);
    if (!o.sansDroite) paroi(1, u, M, o, g0 * 10 + k + 5);
    if (k) brumeBande(hz - 2, 12, .35, M.brume);
  }
  if (hz >= H) return;
  // l'eau : le reflet du ciel et des montagnes, assombri avec la profondeur
  const copie = document.createElement("canvas"); copie.width = toile.width; copie.height = toile.height;
  const cg = copie.getContext("2d"); cg.drawImage(ciel, 0, 0); cg.drawImage(toile, 0, 0);
  ctx.fillStyle = degrade(hz, H, ...M.eau); ctx.fillRect(0, hz, L, H - hz);
  ctx.save(); ctx.beginPath(); ctx.rect(0, hz, L, H - hz); ctx.clip();
  ctx.globalAlpha = o.gele ? .25 : .6; ctx.translate(0, 2 * hz); ctx.scale(1, -1); ctx.drawImage(copie, 0, 0, L, H);
  ctx.restore();
  const gp = ctx.createLinearGradient(0, hz, 0, H); gp.addColorStop(0, rgba(M.eau[0], .12)); gp.addColorStop(.35, rgba(M.eau[1], .42)); gp.addColorStop(1, rgba(M.eau[2], .9)); ctx.fillStyle = gp; ctx.fillRect(0, hz, L, H - hz);
  if (o.gele) {
    ctx.fillStyle = o.moment === "nuit" ? "rgba(150,180,215,.45)" : "rgba(230,242,250,.6)"; ctx.fillRect(0, hz, L, H - hz);
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = .35;
    for (let k = 0; k < 30; k++) { let x = bruit(g0 + k) * L, y = hz + 2 + bruit(g0 + k + 3) * (H - hz); ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 3; s++) { x += 4 + bruit(k + s) * 10; y += (bruit(k * s + 1) - .5) * 3; ctx.lineTo(x, y); } ctx.stroke(); }
    for (let k = 0; k < 16; k++) { ctx.fillStyle = "rgba(255,255,255,.45)"; ovale(bruit(g0 + k * 9) * L, hz + 3 + bruit(g0 + k * 4) * (H - hz), 6 + bruit(k) * 14, .8 + bruit(k + 1)); }
  } else for (let k = 0; k < 90; k++) { const v = bruit(g0 + k), y = hz + 1 + (H - hz) * v * v, l = 1.5 + v * 12; ctx.fillStyle = `rgba(255,255,255,${.05 + .12 * (1 - v)})`; ctx.fillRect(bruit(g0 + k + 50) * L, y, l, .3 + v * .4); }
  ctx.fillStyle = `rgba(${M.brume},.5)`; ctx.fillRect(0, hz, L, .6);
  brumeBande(hz, 8, .45, M.brume);
  if (o.premierPlan) o.premierPlan();
}
// le fjord complet ; entreDeux(t) : ce qui se glisse entre le ciel et les montagnes (l'aurore), reflété dans l'eau
function fjord(cle, o, t, entreDeux) {
  const ciel = fondPeint(cle + ":ciel", () => peindreCiel(o));
  ctx.drawImage(ciel, 0, 0, L, H);
  if (entreDeux) entreDeux();
  ctx.drawImage(fondPeint(cle + ":terre", toile => peindreTerre(o, toile, ciel)), 0, 0, L, H);
  if (entreDeux && o.horizon < H && !o.gele) { ctx.save(); ctx.beginPath(); ctx.rect(0, o.horizon, L, H - o.horizon); ctx.clip(); ctx.translate(0, 2 * o.horizon); ctx.scale(1, -1); ctx.globalAlpha = .35; entreDeux(); ctx.restore(); }
}

// ---------- Ce qui bouge par-dessus le fond ----------
// les reflets qui scintillent sur l'eau
function eauVivante(hz, y1, t, moment = "jour") {
  const M = MOMENTS[moment], [ax] = M.astre;
  for (let k = 0; k < 46; k++) {
    const v = bruit(k + 3), y = hz + 1 + (y1 - hz) * v * v, l = 2 + v * 10, x = (bruit(k) * L + t * (.1 + v * .25) + Math.sin(t / 30 + k) * 3) % (L + 20) - 10;
    const a = (.12 + .25 * (1 - v)) * (.5 + .5 * Math.sin(t / 9 + k * 1.7)), pres = M.lumiere ? Math.max(0, 1 - Math.abs(x - ax) / 60) : 0;
    ctx.fillStyle = `rgba(255,250,235,${a * (.6 + pres)})`; ctx.fillRect(x, y, l, .35 + v * .3);
  }
  if (M.lumiere) { const g = ctx.createLinearGradient(0, hz, 0, y1); g.addColorStop(0, `rgba(${M.astre[2]},.28)`); g.addColorStop(1, `rgba(${M.astre[2]},0)`); ctx.fillStyle = g; for (let k = 0; k < 6; k++) ctx.fillRect(ax - 8 + k * 3 + Math.sin(t / 7 + k) * 1.5, hz + 1 + k * 2, 2.4, (y1 - hz) * .7); }
}
// la brume qui glisse au ras de l'eau
function brumeVivante(hz, t, moment = "jour", a = .25) {
  const c = MOMENTS[moment].brume;
  for (let k = 0; k < 7; k++) { const x = ((bruit(k) * L + t * (.08 + bruit(k + 2) * .08)) % (L + 120)) - 60, y = hz - 4 + bruit(k + 5) * 10, w = 40 + bruit(k + 1) * 40; const g = ctx.createRadialGradient(x, y, 1, x, y, w); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ovale(x, y, w, w * .18); }
}
// les rayons de lumière qui tombent entre les parois
function rayons(t, moment = "jour", a = .05) {
  const M = MOMENTS[moment]; if (!M.lumiere) return;
  const [ax, ay, ac] = M.astre;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 5; k++) { const ang = Math.PI * (.58 + k * .07) + Math.sin(t / 90 + k) * .02, l = 240, w = .05 + bruit(k) * .04, al = a * (.6 + .4 * Math.sin(t / 40 + k * 2)); const g = ctx.createLinearGradient(ax, ay, ax + Math.cos(ang) * l, ay + Math.sin(ang) * l); g.addColorStop(0, `rgba(${ac},${al})`); g.addColorStop(1, `rgba(${ac},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(ang - w) * l, ay + Math.sin(ang - w) * l); ctx.lineTo(ax + Math.cos(ang + w) * l, ay + Math.sin(ang + w) * l); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// des goélands au loin
function goelands(t, n = 4, y0 = 40) {
  for (let k = 0; k < n; k++) { const x = (bruit(k) * L + t * (.25 + bruit(k + 1) * .2)) % (L + 40) - 20, y = y0 + bruit(k + 3) * 30 + Math.sin(t / 25 + k) * 3, b = Math.sin(t / 4 + k * 2) * 1.2; trait([[x - 3, y - b], [x - 1, y], [x, y + .3], [x + 1, y], [x + 3, y - b]], "rgba(40,50,60,.7)", .4); }
}

// ---------- Le premier plan : ce qui encadre l'image ----------
// une branche de sapin qui pend depuis un coin (cote : −1 coin gauche, 1 coin droit)
function brancheSapin(x, y, l, angle, cote, { neige = 0, couleur = "#16301f", clair = "#2f5a3a" } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(cote, 1);
  trait([[0, 0], [l * .5, l * .08], [l, l * .2]], "#3a2616", 1.4);
  for (let k = 0; k < 26; k++) {
    const s = k / 26, bx = l * s, by = l * .2 * s * s + l * .02, a = .9 - s * .3, ln = 9 * (1 - s * .5);
    for (const sg of [-1, 1]) { trait([[bx, by], [bx + ln * .5, by + sg * ln * a]], k % 2 ? couleur : clair, 1.1); trait([[bx, by], [bx + ln * .35, by + sg * ln * .6]], clair, .6); }
    if (neige && sg_ok(k)) { ctx.fillStyle = `rgba(250,252,255,${neige})`; ovale(bx + 1, by - ln * .5, ln * .35, .9); }
  }
  ctx.restore();
}
const sg_ok = k => k % 3 === 0;
// un bouleau au premier plan : tronc blanc, marques noires, feuillage léger
function bouleau(x, base, h, t, { feuilles = "#b8c860", nu = false } = {}) {
  ctx.fillStyle = "#ece8de"; ctx.fillRect(x - 2.2, base - h, 4.4, h);
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(x + .8, base - h, 1.4, h);
  ctx.fillStyle = "#2a2622"; for (let k = 0; k < h / 5; k++) ctx.fillRect(x - 2.2 + bruit(k + x) * 2, base - h + k * 5 + bruit(k * 3 + x) * 3, 1.4 + bruit(k + 2) * 2, .7);
  trait([[x, base - h * .7], [x + 8, base - h * .9]], "#ece8de", .9); trait([[x, base - h * .55], [x - 7, base - h * .75]], "#ece8de", .8);
  if (!nu) for (let k = 0; k < 40; k++) { const a = bruit(k + x) * Math.PI * 2, r = 4 + bruit(k * 3 + x) * 12; ctx.fillStyle = k % 3 ? feuilles : "#8aa040"; ovale(x + Math.cos(a) * r * 1.2 + Math.sin(t / 20 + k) * .4, base - h + Math.sin(a) * r * .7, 1.3, .8, a); }
}
// des rochers moussus au premier plan
function rochers(x, base, w, g, { neige = 0 } = {}) {
  for (let k = 0; k < 4; k++) {
    const rx = x + (bruit(g + k) - .5) * w, rw = w * (.25 + bruit(g + k + 3) * .2), rh = rw * (.55 + bruit(g + k + 5) * .3);
    const gr = ctx.createLinearGradient(rx - rw, base - rh, rx + rw, base); gr.addColorStop(0, "#8a9098"); gr.addColorStop(1, "#3c4248");
    ctx.fillStyle = gr; ovale(rx, base, rw, rh);
    ctx.fillStyle = neige ? `rgba(250,252,255,${neige})` : "rgba(110,140,70,.75)"; ovale(rx - rw * .15, base - rh * .82, rw * .7, rh * .25);
  }
}

// ============================================================
//  LA HALLE ROYALE : la grande maison du jarl (d'après les halles reconstituées de Borg et de Trelleborg)
//  toit en coque de bateau renversée, bardeaux en écailles, têtes de dragon croisées au bout du faîte,
//  poteaux obliques le long des murs, porche sculpté, torches, boucliers, bannière au corbeau.
//  o : { nuit, or (toit de boucliers d'or : la Valhalla), banniere, porche }
// ============================================================
function teteDragonFaite(x, y, d, s, couleur) {
  ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s);
  trait([[0, 0], [1.6, -3], [3.4, -6.4], [3, -9]], couleur, 1.3);
  poly([[2, -9.6], [4.4, -11], [6.4, -10.2], [5.2, -9.2], [6.6, -8.4], [3.8, -8], [2.6, -8.2]], couleur);
  ctx.fillStyle = OR; rond(4.2, -9.8, .45);
  trait([[6.2, -8.6], [7.6, -8.2], [8.2, -9]], "#c0303a", .35);
  trait([[2.4, -10], [1.6, -11.6]], couleur, .5);
  ctx.restore();
}
function toitEcailles(pts, y0, y1, x0, x1, { or = false, nuit = false } = {}) {
  ctx.save(); ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = or ? degrade(y0, y1, "#e8c060", "#a8741e") : degrade(y0, y1, nuit ? "#4a3a30" : "#7a5634", nuit ? "#24180e" : "#3e2814"); ctx.fill(); ctx.clip();
  for (let r = 0, y = y0; y < y1 + 3; r++, y += or ? 3.2 : 2.4) for (let x = x0 - 4 + (r % 2) * (or ? 1.8 : 1.4); x < x1 + 4; x += or ? 3.6 : 2.8) {
    if (or) { bouclierRond(x, y, 1.8, ["#e0b040", "#c89028", "#f0d070"][(r + Math.round(x)) % 3], "#a8741e"); continue; }
    ctx.strokeStyle = `rgba(0,0,0,${.25 + bruit(r * 31 + x) * .2})`; ctx.lineWidth = .35; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI); ctx.stroke();
    if (bruit(r * 17 + x) < .25) { ctx.fillStyle = "rgba(255,230,190,.08)"; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI); ctx.fill(); }
  }
  ctx.restore();
}
function halleRoyale(cx, base, w, h, t, o = {}) {
  const x0 = cx - w / 2, x1 = cx + w / 2, hw = h * .3, yE = base - hw, nuit = !!o.nuit, s = w / 160;
  const lumiere = (a = 1) => `rgba(255,190,90,${a * (nuit ? 1 : .55)})`;
  // le soubassement de pierre
  ctx.fillStyle = "#6e6a64"; ctx.fillRect(x0 - 2, base - 2.6 * s, w + 4, 2.6 * s);
  ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = .3; for (let x = x0; x < x1; x += 4 * s) { ctx.beginPath(); ctx.moveTo(x, base - 2.6 * s); ctx.lineTo(x, base); ctx.stroke(); }
  // le mur de planches debout (les « staves »)
  ctx.fillStyle = degrade(yE, base, "#5a3820", "#3a2412"); ctx.fillRect(x0, yE, w, hw - 2.6 * s);
  for (let x = x0, k = 0; x < x1; x += 2.2 * s, k++) { ctx.fillStyle = k % 2 ? "rgba(0,0,0,.18)" : "rgba(255,220,170,.06)"; ctx.fillRect(x, yE, 1.1 * s, hw - 2.6 * s); }
  // les fenêtres (les « yeux du vent ») et les boucliers accrochés
  for (let k = 1; k < 8; k++) { if (k === 4) continue; const x = x0 + k * w / 8; ctx.fillStyle = lumiere(.8 + .2 * Math.sin(t / 6 + k)); ctx.fillRect(x - 1.6 * s, yE + hw * .3, 3.2 * s, 2.4 * s); ctx.fillStyle = "#2a1a0c"; ctx.fillRect(x - .2 * s, yE + hw * .3, .4 * s, 2.4 * s); if (k % 2) bouclierRond(x + w / 16, yE + hw * .55, 3.2 * s, [ROUGE, OR, BLEU, VERT][k % 4], "#f0e2c0"); }
  // les poteaux obliques qui soutiennent le toit
  for (let k = 0; k <= 8; k++) { const x = x0 + k * w / 8; trait([[x - 2.2 * s * (k < 4 ? 1 : -1), base], [x, yE + 1]], "#2e1c0e", 1.8 * s); trait([[x - 2.2 * s * (k < 4 ? 1 : -1) + .5, base], [x + .5, yE + 1]], "rgba(255,220,170,.15)", .4 * s); }
  // le toit en coque de bateau renversée : le faîte se creuse au milieu, remonte aux deux bouts
  const xr0 = x0 + w * .13, xr1 = x1 - w * .13, creux = h * .16, ridge = x => base - h + creux * (1 - Math.pow((x - cx) / (w / 2 * .82), 2));
  const pts = [[x0 - 6 * s, yE + 1.5]]; for (let x = xr0; x <= xr1 + .1; x += 3) pts.push([x, ridge(x)]); pts.push([x1 + 6 * s, yE + 1.5]);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x0, yE, w, 2.4 * s);
  toitEcailles(pts, base - h, yE + 2, x0, x1, { or: o.or, nuit });
  trait(pts.slice(1, -1), o.or ? "#fff0b0" : "#2a1a0c", 1.4 * s); if (!o.or) for (let x = xr0 + 6; x < xr1; x += 8) { ctx.fillStyle = OR; rond(x, ridge(x) + .2, .45 * s); }
  if (nuit && !o.or) { ctx.fillStyle = "rgba(240,246,252,.55)"; for (let k = 1; k < pts.length - 2; k++) ovale(pts[k][0], pts[k][1] + 1.2, 2, .6); }
  // les têtes de dragon croisées, aux deux bouts du faîte
  for (const [x, d] of [[xr0, -1], [xr1, 1]]) { const y = ridge(x); teteDragonFaite(x, y + 1, d, 1.7 * s, "#2a1a0c"); teteDragonFaite(x - d * 3 * s, y + 1, -d, 1.2 * s, "#3a2414"); }
  // la fumée du foyer, par le trou du toit
  for (let k = 0; k < 6; k++) { const u = ((t * .35 + k * 22) % 120) / 120; ctx.fillStyle = `rgba(${nuit ? "150,160,175" : "215,220,225"},${.22 * (1 - u)})`; rond(cx + 10 * s + u * 14 * s + Math.sin(t / 20 + k) * 2, ridge(cx + 10 * s) - 2 - u * 40 * s, (2 + u * 6) * s); }
  // le porche sculpté
  if (o.porche !== false) {
    const pw = w * .17, px0 = cx - pw / 2, ph = hw * 1.15, pT = base - ph, pic = pT - h * .2;
    ctx.fillStyle = "#4a2e17"; ctx.fillRect(px0, pT, pw, ph - 2.6 * s);
    const g = ctx.createRadialGradient(cx, base - ph * .4, 1, cx, base - ph * .4, pw * .9); g.addColorStop(0, lumiere(.55)); g.addColorStop(1, lumiere(0)); ctx.fillStyle = g; ctx.fillRect(px0 - pw * .4, pT, pw * 1.8, ph);
    // la double porte : bois sculpté d'entrelacs, ferrures en volutes, anneau d'or
    const dw = pw * .62, dx0 = cx - dw / 2, dT = pT + ph * .2;
    ctx.fillStyle = "#6a4222"; ctx.beginPath(); ctx.moveTo(dx0, base - 2.6 * s); ctx.lineTo(dx0, dT + dw * .3); ctx.quadraticCurveTo(cx, dT - dw * .2, dx0 + dw, dT + dw * .3); ctx.lineTo(dx0 + dw, base - 2.6 * s); ctx.closePath(); ctx.fill();
    trait([[cx, dT + dw * .05], [cx, base - 2.6 * s]], "#2a1a0c", .5 * s);
    ctx.strokeStyle = "rgba(240,200,110,.75)"; ctx.lineWidth = .35 * s;
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const yy = dT + dw * .4 + k * (base - dT - dw * .4) / 3.2; ctx.beginPath(); ctx.arc(cx + sx * dw * .25, yy, dw * .13, 0, Math.PI * 1.6); ctx.stroke(); }
    for (const yy of [dT + dw * .45, base - 5 * s]) for (const sx of [-1, 1]) trait([[cx + sx * .6, yy], [cx + sx * dw * .45, yy], [cx + sx * dw * .4, yy - 1.2 * s]], "#1a1410", .5 * s);
    ctx.strokeStyle = OR; ctx.lineWidth = .4 * s; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sx * 1.6 * s, dT + (base - dT) * .55, 1.1 * s, 0, Math.PI * 2); ctx.stroke(); }
    // le toit du porche et ses dragons
    toitEcailles([[px0 - 4 * s, pT + 1], [cx, pic], [px0 + pw + 4 * s, pT + 1]], pic, pT + 2, px0 - 4, px0 + pw + 4, { or: o.or, nuit });
    trait([[px0 - 4 * s, pT + 1], [cx, pic], [px0 + pw + 4 * s, pT + 1]], "#a83a22", .7 * s);
    teteDragonFaite(cx, pic + 1, -1, .75 * s, "#2a1a0c"); teteDragonFaite(cx, pic + 1, 1, .75 * s, "#2a1a0c");
    // les marches et les torches
    ctx.fillStyle = "#7a766e"; ctx.fillRect(px0 - 2 * s, base - 1.4 * s, pw + 4 * s, 1.4 * s); ctx.fillRect(px0 + 2 * s, base - 2.8 * s, pw - 4 * s, 1.4 * s);
    for (const sx of [-1, 1]) { const tx = cx + sx * (pw / 2 + 5 * s), ty = base - hw * .9; trait([[tx, base], [tx, ty]], "#2a1a0c", .9 * s); const f = Math.sin(t / 2.3 + sx) * .4; const gg = ctx.createRadialGradient(tx, ty - 2 * s, .5, tx, ty - 2 * s, 14 * s); gg.addColorStop(0, `rgba(255,170,70,${nuit ? .55 : .3})`); gg.addColorStop(1, "rgba(255,170,70,0)"); ctx.fillStyle = gg; rond(tx, ty - 2 * s, 14 * s); ctx.fillStyle = "#ffb040"; ovale(tx + f * .5, ty - 2 * s, 1.2 * s, (2.4 + f) * s); ctx.fillStyle = "#fff0a0"; ovale(tx + f * .3, ty - 1.4 * s, .5 * s, 1.1 * s); }
  }
  // la bannière au corbeau
  if (o.banniere !== false) {
    const bx = x1 + 10 * s, by = base - h * 1.05, ond = Math.sin(t / 12) * 1.2 * s;
    trait([[bx, base], [bx, by]], "#3a2616", .9 * s);
    ctx.fillStyle = o.or ? "#f0e0b0" : "#b8262a"; ctx.beginPath(); ctx.moveTo(bx, by + 1); ctx.quadraticCurveTo(bx + 9 * s, by + 3 * s + ond, bx + 16 * s, by + 4 * s + ond); ctx.quadraticCurveTo(bx + 9 * s, by + 9 * s + ond, bx, by + 13 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OR; ctx.lineWidth = .3 * s; ctx.stroke();
    corbeau(bx + 6 * s, by + 8 * s + ond * .5, .55 * s, 0, .6, 1);
  }
}

// ============================================================
//  LES STÈLES RUNIQUES : une dalle de granit dressée, le serpent gravé en bandeau,
//  les runes peintes en rouge (comme sur les vraies pierres runiques). On y grave l'énoncé en grand.
//  titre : en haut ; lignes : les égalités ; o : { reponse (le nombre trouvé, en or), eclat, graine }
// ============================================================
const POLICE_RUNES = "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', Georgia, serif";
try { document.fonts && document.fonts.load("12px 'Noto Sans Runic'", "ᚠᚢᚦ"); } catch (e) {}
function steleRunes(cx, base, w, h, titre, lignes, t, o = {}) {
  const x0 = cx - w / 2, x1 = cx + w / 2, haut = base - h, g = o.graine || 1;
  // une silhouette irrégulière, plus haute que large, qui s'effile vers un sommet penché (pas une pierre tombale !)
  const sens = bruit(g) < .5 ? -1 : 1, F = [[-.47, 1], [-.52, .62], [-.45, .3], [-.3, .1], [-.06 * sens - .02, -.04], [.22, .06], [.42, .26], [.5, .58], [.46, 1]].map(([u, v]) => [cx + u * w * (sens < 0 && v < .3 ? -1 : 1) * (v < .3 ? 1 : 1), haut + v * h]);
  const pointsStele = F.map(([x, y]) => [x + (bruit(g + x) - .5) * 1.4, y]);
  const chemin = pts => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length - 1; k++) { const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2; ctx.quadraticCurveTo(pts[k][0], pts[k][1], mx, my); } ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); };
  const contour = () => { chemin(pointsStele); ctx.closePath(); };
  const centreB = [cx, haut + h * .55], interieur = r => pointsStele.map(([x, y]) => [centreB[0] + (x - centreB[0]) * r, centreB[1] + (y - centreB[1]) * (y > base - 1 ? 1 : r)]);
  // l'ombre portée, la dalle, sa texture
  ctx.fillStyle = "rgba(0,0,0,.28)"; ovale(cx + 4, base + .5, w * .6, 2.2);
  ctx.save(); contour();
  const gr = ctx.createLinearGradient(x0, haut, x1, base); if (o.nuit) { gr.addColorStop(0, "#5a6478"); gr.addColorStop(.5, "#3c4456"); gr.addColorStop(1, "#22283a"); } else { gr.addColorStop(0, "#a8aaa4"); gr.addColorStop(.5, "#8a8d88"); gr.addColorStop(1, "#5e625e"); }
  ctx.fillStyle = gr; ctx.fill(); ctx.clip();
  for (let k = 0; k < 90; k++) { ctx.fillStyle = k % 3 ? "rgba(40,40,40,.18)" : "rgba(255,255,255,.16)"; rond(x0 + bruit(g + k) * w, haut + bruit(g + k * 3) * h, .25 + bruit(k) * .35); }
  for (let k = 0; k < 7; k++) { ctx.fillStyle = o.nuit ? (k % 2 ? "rgba(120,140,110,.18)" : "rgba(80,110,90,.16)") : k % 2 ? "rgba(190,190,120,.35)" : "rgba(120,150,90,.3)"; ovale(x0 + bruit(g + k * 7) * w, base - bruit(g + k * 5) * h * .35, 2 + bruit(k) * 3, 1 + bruit(k + 1) * 1.4); }
  const lum = ctx.createLinearGradient(x0, 0, x1, 0); lum.addColorStop(0, o.nuit ? "rgba(0,0,0,.2)" : "rgba(255,235,210,.16)"); lum.addColorStop(1, o.nuit ? "rgba(190,215,255,.14)" : "rgba(0,0,0,.18)"); ctx.fillStyle = lum; ctx.fillRect(x0 - 2, haut - 4, w + 4, h + 4);
  // le serpent gravé, en bandeau le long du bord, peint en rouge ; sa tête en bas à droite
  const m = 3.2, rouge = o.eclat ? `rgba(${120 + 135 * o.eclat},255,${210 - 80 * o.eclat},.95)` : o.nuit ? "rgba(90,200,170,.55)" : "#9a2a1a";
  const bande = interieur(1 - 2 * m / w); bande[0][1] = base - 2; bande[bande.length - 1][1] = base - 6;
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3.2; chemin(bande); ctx.stroke();
  ctx.strokeStyle = rouge; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = "rgba(255,220,190,.35)"; ctx.lineWidth = .3; ctx.setLineDash([1.2, 1.6]); ctx.stroke(); ctx.setLineDash([]);
  const [tx, ty] = bande[bande.length - 1]; ctx.fillStyle = rouge; ovale(tx - 1.6, ty + 1, 2.6, 1.8, .4); ctx.fillStyle = "#1a1410"; rond(tx - 2.4, ty + .4, .45);
  const [qx, qy] = bande[0]; trait([[qx, qy], [qx + 4, qy - 3], [qx + 2, qy - 6]], rouge, 1.4);
  // le titre, puis les lignes gravées en grand, peintes en rouge sombre (en or : la réponse trouvée)
  if (titre) { texte(titre, cx, haut + 13, { taille: 4.6, couleur: "#3a1a10", police: "Cinzel, Georgia, serif" }); trait([[cx - w * .26, haut + 16.6], [cx + w * .26, haut + 16.6]], "rgba(60,26,16,.5)", .4); }
  const largeurMax = w - 2 * m - 6;
  // une égalité trop longue se coupe en deux lignes, au signe « = »
  ctx.font = `bold 9px ${POLICE_RUNES}`;
  lignes = lignes.flatMap(l => { const i = l.texte.lastIndexOf(" = "); return i > 0 && ctx.measureText(l.texte).width > largeurMax * 1.35 ? [{ ...l, texte: l.texte.slice(0, i) }, { ...l, texte: l.texte.slice(i + 1) }] : [l]; });
  // la place disponible : sous l'arrondi du sommet, et la pierre s'effile vers le haut
  const yHaut = haut + h * (titre ? .3 : .27), yBas = base - 9, zoneH = yBas - yHaut, n = Math.max(1, lignes.length);
  const largeurA = y => { const v = (y - haut) / h; return w * Math.min(.95, .3 + v * 1.9) - 2 * m - 6; };
  lignes.forEach((l, k) => {
    const y = yHaut + zoneH * (k + .5) / n;
    let taille = Math.min(n > 2 ? 8.5 : n > 1 ? 9.5 : 10.5, zoneH / n * .8); ctx.font = `bold ${taille}px ${POLICE_RUNES}`;
    const lw = ctx.measureText(l.texte).width, place = Math.min(largeurA(y - taille * .45), largeurA(y)); if (lw > place) taille *= place / lw;
    if (o.nuit) {
      const p = .8 + .2 * Math.sin(t / 25 + k * 2 + g), c = l.or ? "255,226,130" : "140,255,215";
      texte(l.texte, cx + .4, y + .5, { taille, couleur: "rgba(0,10,20,.6)", police: POLICE_RUNES });
      // la rune cherchée luit d'une autre couleur (rose-violet, comme le bord de l'aurore) : on écrit la ligne morceau par morceau
      ctx.font = `bold ${taille}px ${POLICE_RUNES}`; const lt = ctx.measureText(l.texte).width;
      const morceaux = o.cherchee && !l.or ? l.texte.split(new RegExp(`(${o.cherchee})`)).filter(s => s) : [l.texte];
      let xm = cx - lt / 2;
      for (const s of morceaux) {
        const rose = s === o.cherchee, cc = rose ? "255,130,225" : c, cl = rose ? "255,225,250" : l.or ? "255,250,220" : "225,255,245";
        ctx.save(); ctx.shadowColor = `rgba(${cc},${.9 * p})`; ctx.shadowBlur = (l.or || rose ? 7 : 5) * echelle;
        texte(s, xm, y, { taille, couleur: `rgba(${cc},${p})`, police: POLICE_RUNES, align: "left" }); texte(s, xm, y, { taille, couleur: `rgba(${cl},${.55 * p})`, police: POLICE_RUNES, align: "left" });
        ctx.restore(); ctx.font = `bold ${taille}px ${POLICE_RUNES}`; xm += ctx.measureText(s).width;
      }
    } else {
      texte(l.texte, cx + .5, y + .6, { taille, couleur: "rgba(255,240,220,.35)", police: POLICE_RUNES });
      texte(l.texte, cx, y, { taille, couleur: l.or ? `rgba(255,${200 + 30 * Math.sin(t / 6)},90,1)` : "#7a1a10", police: POLICE_RUNES, contour: l.or ? "rgba(90,40,10,.8)" : null });
    }
    if (l.or && !o.nuit) { const gg = ctx.createRadialGradient(cx, y, 1, cx, y, w * .6); gg.addColorStop(0, "rgba(255,210,120,.35)"); gg.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = gg; ctx.fillRect(x0, y - 10, w, 20); }
  });
  if (!lignes.length) for (let l = 0; l < 3; l++) for (let k = 0; k < 4; k++) rune((g + l * 4 + k) * 5, cx - w * .3 + k * w * .19, haut + 22 + l * 14, 9, o.nuit ? `rgba(140,255,215,${.18 + .1 * Math.sin(t / 30 + l + k)})` : "rgba(90,30,20,.55)", .7);
  ctx.restore();
  if (o.eclat) eclats(cx, haut + h * .55, t, 14, w * .4);
}
