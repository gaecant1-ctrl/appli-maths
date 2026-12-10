// ============================================================
//  Téléportation — LE PORTAIL : le disque du voyageur et son vortex
//  D'après la salle du serpent du crapaud viking : le disque s'allume, tourne, s'ouvre comme un œil sur un vortex.
//  Ici, le disque est un astrolabe : gradué en degrés, marqué N, E, S, O ; quatre repères s'allument.
//  Au fond du vortex, la Terre tourne : on y clique la destination.
//  Le vortex peut se dérégler (mauvais clic) : il rougit, tourne à l'envers, crépite.
// ============================================================
const DISQUE = { x: L / 2, y: 90, r: 84, rVortex: 66 };

// le disque de pierre : rot = sa rotation, reperes = combien de repères allumés (0 à 4), ouvert = 0 à 1
function dessinerDisque(t, { rot = 0, reperes = 0, eclat = 0, alpha = 1 } = {}) {
  const { x, y, r } = DISQUE;
  ctx.save(); ctx.globalAlpha = alpha;
  // l'ombre portée, puis la pierre
  ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(x + 2, y + 3, r + 2, r + 2);
  const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
  g.addColorStop(0, "#8d8676"); g.addColorStop(.7, "#5f5a4f"); g.addColorStop(1, "#3e3a33");
  ctx.fillStyle = g; rond(x, y, r);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // la couronne graduée : un trait tous les 5°, plus long tous les 15°, encore plus tous les 90°
  for (let k = 0; k < 72; k++) {
    if (k % 18 === 0) continue;
    const a = k * 5 * RAD, long = k % 3 === 0 ? 4.5 : 2.5;
    trait([[Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)], [Math.cos(a) * (r - 2 - long), Math.sin(a) * (r - 2 - long)]], k % 3 === 0 ? "#d9c89a" : "#a99f86", .45);
  }
  ctx.strokeStyle = "#2c2924"; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(0, 0, r - 17.5, 0, Math.PI * 2); ctx.stroke();
  // les points cardinaux, et leurs repères qui s'allument
  const lettres = ["N", "E", "S", "O"];
  for (let k = 0; k < 4; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 2, px = Math.cos(a) * (r - 9), py = Math.sin(a) * (r - 9);
    const allume = k < reperes, neuf = k === reperes - 1 ? eclat : 0;
    if (allume) lueurAdd(px, py, 9 + 8 * neuf, "140,255,220", .6);
    ctx.fillStyle = allume ? "#c8fff0" : "#2c2924"; rond(px, py, 4.6);
    texte(lettres[k], px, py + .3, { taille: 5, couleur: allume ? "#0b3b34" : "#d9c89a" });
  }
  ctx.restore();
  ctx.restore();
}

// le vortex : un tourbillon qui aspire tout vers son centre (R = rayon, f = intensité, d = dérèglement 0 à 1)
function dessinerVortex(x, y, R, t, f = 1, d = 0) {
  if (R < .5) return;
  const sens = d > .5 ? -1 : 1, mix = (a, b) => a.map((v, k) => Math.round(v + (b[k] - v) * d)).join(",");
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgb(${mix([0, 3, 6], [10, 0, 4])})`); g.addColorStop(.18, `rgb(${mix([3, 20, 30], [40, 4, 18])})`);
  g.addColorStop(.5, `rgb(${mix([11, 59, 76], [110, 20, 50])})`); g.addColorStop(1, `rgb(${mix([31, 106, 120], [170, 50, 70])})`);
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  // les bras de la spirale : l'eau tourne de plus en plus vite en s'approchant du centre
  const bras = 7, tour = sens * t / (11 - 4 * d);          // la rotation : un tour en environ 2 secondes
  for (let k = 0; k < bras; k++) {
    for (const [dec, coul, ep, sombre] of [[.35, mix([0, 14, 22], [30, 0, 10]), 2.2, true], [0, mix([200, 240, 245], [255, 170, 190]), .9, false], [.12, mix([120, 200, 210], [230, 90, 130]), .5, false]]) {
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) { const u = i / 50, r = R * (1 - u) ** 1.15, a = k * 2 * Math.PI / bras + dec + tour + sens * 5 * u ** 1.3; i ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.strokeStyle = `rgba(${coul},${sombre ? .55 : .3 + .12 * Math.sin(t / 9 + k)})`; ctx.lineWidth = ep; ctx.stroke();
    }
  }
  // l'écume, aspirée en spirale vers le centre
  for (let k = 0; k < 70; k++) {
    const s = (bruit(k + 90) + t * .005 * (1 + bruit(k + 91))) % 1, r = R * (1 - s) ** 1.2, a = bruit(k + 92) * 6.3 + tour * 1.4 + sens * 5 * s ** 1.3;
    ctx.fillStyle = `rgba(${mix([235, 252, 255], [255, 200, 210])},${.7 * Math.min(1, (1 - s) * 2.5)})`; rond(x + Math.cos(a) * r, y + Math.sin(a) * r, .25 + .45 * (1 - s));
  }
  // le trou noir au centre, et une lueur qui monte des profondeurs
  const gc = ctx.createRadialGradient(x, y, 0, x, y, R * .3); gc.addColorStop(0, "rgba(0,0,0,1)"); gc.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gc; rond(x, y, R * .3);
  lueurAdd(x, y, R * .18, mix([120, 255, 210], [255, 80, 120]), (.25 + .1 * Math.sin(t / 7)) * f);
  // le bord : l'écume qui bouillonne contre la pierre
  ctx.globalCompositeOperation = "lighter";
  const gb = ctx.createRadialGradient(x, y, R * .75, x, y, R); gb.addColorStop(0, "rgba(170,240,240,0)"); gb.addColorStop(1, `rgba(${mix([170, 240, 240], [255, 120, 150])},${.4 * f})`); ctx.fillStyle = gb; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.save(); ctx.shadowColor = `rgba(${mix([170, 240, 240], [255, 90, 120])},1)`; ctx.shadowBlur = 5 * echelle; ctx.strokeStyle = `rgba(${mix([225, 250, 250], [255, 190, 200])},${.75 * f})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  // le dérèglement : des éclairs qui crépitent sur le bord
  if (d > .3) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 4; k++) {
      if (bruit(k + Math.floor(t / 3) * 7) < .5) continue;
      const a0 = bruit(k * 3 + Math.floor(t / 3)) * 6.3; let px = x + Math.cos(a0) * R, py = y + Math.sin(a0) * R; const pts = [[px, py]];
      for (let i = 1; i < 6; i++) { const a = a0 + (bruit(i + k + t) - .5) * .4, r = R * (1 - i * .09); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      trait(pts, `rgba(255,150,200,${.8 * d})`, .6);
    }
    ctx.restore();
  }
}

// un petit vortex dans le ciel, qui se referme : l'arrivée du crapaud
function vortexCiel(x, y, u, t, d = 0) { if (u > .01) dessinerVortex(x, y, 16 * u, t, u, d); }

// ---------- LE TOURBILLON QUI CACHE TOUT AUTOUR DU DISQUE ----------
// Quand le portail s'ouvre, le monde autour disparaît dans un tourbillon sombre : des bras de spirale qui tournent
// vers le disque, de l'écume aspirée. On ne voit plus que le disque (le « trou » de rayon rTrou).
// a : l'opacité (0 → 1) ; d : le dérèglement (0 → 1, le tourbillon rougit et tourne à l'envers)
function brumeVortex(x, y, rTrou, t, a = 1, d = 0) {
  if (a <= 0) return;
  const sens = d > .5 ? -1 : 1, mix = (p, q) => p.map((v, k) => Math.round(v + (q[k] - v) * d)).join(",");
  const loin = 230;
  ctx.save(); ctx.globalAlpha = a;
  // le trou : tout sauf le disque
  ctx.beginPath(); ctx.rect(-L, -H, 3 * L, 3 * H); ctx.arc(x, y, rTrou, 0, Math.PI * 2); ctx.clip("evenodd");
  // le fond : un dégradé qui s'enfonce vers le bord
  const g = ctx.createRadialGradient(x, y, rTrou, x, y, loin);
  g.addColorStop(0, `rgb(${mix([26, 92, 104], [120, 30, 50])})`); g.addColorStop(.25, `rgb(${mix([10, 42, 56], [60, 10, 30])})`); g.addColorStop(1, `rgb(${mix([3, 8, 16], [12, 2, 6])})`);
  ctx.fillStyle = g; ctx.fillRect(-L, -H, 3 * L, 3 * H);
  // les bras de spirale, qui tournent vers le disque
  const n = 9, tour = sens * t * .045;
  for (let k = 0; k < n; k++) {
    ctx.beginPath();
    for (let s = 0; s <= 1.001; s += .04) {
      const r = rTrou + s * (loin - rTrou), ang = tour + k * 2 * Math.PI / n + sens * s * 2.6;
      const px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r;
      s ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.strokeStyle = `rgba(${mix([130, 230, 225], [255, 120, 110])},${.16 + .06 * (k % 2)})`; ctx.lineWidth = 5 + (k % 3) * 2; ctx.lineCap = "round"; ctx.stroke();
    ctx.strokeStyle = `rgba(${mix([200, 255, 245], [255, 200, 180])},.12)`; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // l'écume aspirée : des points qui tournent en se rapprochant du disque
  for (let k = 0; k < 70; k++) {
    const vie = (bruit(k) * 200 + t * (1.2 + bruit(k + 5))) % 200, r = loin - vie * (loin - rTrou) / 200;
    const ang = bruit(k + 11) * 6.283 + sens * (t * .03 + (loin - r) * .018);
    ctx.fillStyle = `rgba(${mix([210, 255, 245], [255, 190, 170])},${.15 + .6 * vie / 200})`;
    rond(x + Math.cos(ang) * r, y + Math.sin(ang) * r, .4 + .8 * vie / 200);
  }
  ctx.restore();
}

// ---------- les bras du tourbillon, par-dessus le bord du globe ----------
// Quand la Terre est au fond du vortex, on continue de voir l'eau tourner autour d'elle : seuls les bras de spirale,
// en transparence, sur un anneau (de r1 à r2). a : l'opacité ; d : le dérèglement.
function brasVortex(x, y, R, r1, r2, t, a = 1, d = 0) {
  if (a <= 0) return;
  const sens = d > .5 ? -1 : 1, mix = (p, q) => p.map((v, k) => Math.round(v + (q[k] - v) * d)).join(",");
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r2, 0, Math.PI * 2); ctx.arc(x, y, r1, 0, Math.PI * 2, true); ctx.clip();
  // un voile d'eau, plus dense vers l'extérieur
  const g = ctx.createRadialGradient(x, y, r1, x, y, r2);
  g.addColorStop(0, `rgba(${mix([20, 90, 105], [130, 30, 60])},0)`); g.addColorStop(1, `rgba(${mix([20, 90, 105], [130, 30, 60])},${.55 * a})`);
  ctx.fillStyle = g; ctx.fillRect(x - r2, y - r2, 2 * r2, 2 * r2);
  ctx.globalCompositeOperation = "lighter";
  const bras = 7, tour = sens * t / (11 - 4 * d);
  for (let k = 0; k < bras; k++) {
    for (const [dec, coul, ep, al] of [[0, mix([200, 240, 245], [255, 170, 190]), 1.1, .35], [.14, mix([120, 200, 210], [230, 90, 130]), .6, .3]]) {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const u = i / 40, r = R * (1 - u) ** 1.15, an = k * 2 * Math.PI / bras + dec + tour + sens * 5 * u ** 1.3; i ? ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : ctx.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
      ctx.strokeStyle = `rgba(${coul},${al * a * (.8 + .2 * Math.sin(t / 9 + k))})`; ctx.lineWidth = ep; ctx.stroke();
    }
  }
  // un peu d'écume qui file sur le bord
  for (let k = 0; k < 40; k++) {
    const s = (bruit(k + 190) + t * .004 * (1 + bruit(k + 191))) % 1, r = r2 - s * (r2 - r1), an = bruit(k + 192) * 6.3 + sens * (tour * 1.6 + s * 1.5);
    ctx.fillStyle = `rgba(${mix([235, 252, 255], [255, 200, 210])},${.6 * a * (1 - s)})`; rond(x + Math.cos(an) * r, y + Math.sin(an) * r, .35 + .4 * (1 - s));
  }
  ctx.restore();
}
