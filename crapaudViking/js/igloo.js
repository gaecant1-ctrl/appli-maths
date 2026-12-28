// ============================================================
//  L'IGLOO DANS LA TEMPÊTE — la marche autour de l'igloo, à hauteur de crapaud (d'après la tempête de sable du chacal,
//  dans « le crapaud et l'ibis »).
//  Vue de côté d'abord : le crapaud rejoint Skadi contre le vent. Une bourrasque, et l'on se retrouve derrière elle, au ras
//  de la neige. On tourne autour de l'igloo en s'enfonçant dans la tempête ; à chaque arrêt, Skadi se retourne et pose sa
//  question. Juste : une rangée de blocs se pose, et l'on repart. Après la quatrième, la tempête tombe d'un coup :
//  on est face à l'entrée, éclairée de l'intérieur, et le crapaud y entre.
// ============================================================
//  Le monde vu de dessus : l'igloo au centre (0, 0), son entrée tournée vers l'angle 0. Nous marchons sur un cercle de
//  rayon R, en regardant toujours l'igloo. Un point à la profondeur z (en unités ; l'igloo est à z = R) et décalé de X
//  s'affiche en (120 + K·X / z, horizon + sol / z).
// nous restons face à l'entrée (angle 0) ; seule Skadi tourne autour de l'igloo, sur un cercle de rayon rs, et s'arrête 4 fois
const TOUR = { R: 1.55, K: 100, hz: 92, sol: 45, rd: .62, dome: 62, rs: 1.08, debut: .5, stops: [.32, 1.85, 4.43, 5.15], fin: Math.PI * 2 + .55, marche: 96,
  suit: { blanc: 40, part: 72 }, fin_: { calme: 110, entre: 150, noir: 205, fin: 232 } };
const borneT = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const rampeT = (a, b, v) => borneT((v - a) / (b - a));
const lisseT = u => { u = borneT(u); return u * u * (3 - 2 * u); };

function cameraTour(phi) { const c = Math.cos(phi), s = Math.sin(phi); return { cx: TOUR.R * c, cz: TOUR.R * s, fx: -c, fz: -s, rx: -s, rz: c, phi }; }
function projT(cam, wx, wz) {
  const dx = wx - cam.cx, dz = wz - cam.cz, z = dx * cam.fx + dz * cam.fz, x = dx * cam.rx + dz * cam.rz;
  return { z, x: 120 + TOUR.K * x / z, y: TOUR.hz + TOUR.sol / z, s: 1 / z };
}

// ---------- le déroulement ----------
function entrerTempete(P) {                       // on touche Skadi : la bourrasque, puis la vue à hauteur de crapaud
  gardien.etat = "entree"; P.suit = 1; son("vent"); afficherQuestion();
}
function marcherVers(P, a, D, ensuite) { P.marche = { de: P.ska, a, n: 0, D, ensuite }; if (!P.final) afficherQuestion(); }
const poserSuiteIgloo = () => { if (partie.fin) return; gardien.etat = "questions"; poserQuestion(); };
function majIgloo(P) {
  if (P.vue === "approche") { majApproche(P); return; }
  if (P.blanc > 0) P.blanc--;
  if (P.eclat > 0) P.eclat--; if (P.rafale > 0) P.rafale--; if (P.secousse > 0) P.secousse--;
  P.aff = anime(P.aff, P.couches, .04);
  if (gardien.etat === "fini") P.calme = anime(P.calme, 1, .012);
  // la force du vent : elle monte d'arrêt en arrêt, et tombe d'un coup à la fin
  const cible = P.final ? (P.final < 24 ? 1 : 0) : P.vue === "dehors" ? .6 : .62 + .1 * gardien.justes;
  if (!P.final && P.vue === "tour" && !P.rafale && !suiteEnAttente && Math.random() < 1 / 90) { P.rafale = 30; P.secousse = 6; }      // des rafales, sans prévenir
  P.vent += (cible - P.vent) * (P.final > 24 ? .05 : .03);
  if (P.suit) {
    const f = ++P.suit;
    if (f >= TOUR.suit.blanc && P.vue === "dehors") { P.vue = "tour"; P.phi = 0; P.ska = TOUR.debut; }
    if (f >= TOUR.suit.part) { P.suit = 0; if (P.direct) { P.direct = false; poserSuiteIgloo(); } else marcherVers(P, TOUR.stops[0], TOUR.marche + 20, poserSuiteIgloo); }
    return;
  }
  if (P.pause && --P.pause === 0 && !P.final) marcherVers(P, TOUR.stops[Math.min(3, gardien.justes)], TOUR.marche, poserSuiteIgloo);
  if (P.marche) {
    const m = P.marche; m.n++;
    P.ska = m.de + (m.a - m.de) * lisseT(m.n / m.D);
    if (m.n >= m.D) { P.marche = null; if (m.ensuite) m.ensuite(); else afficherQuestion(); }
  }
  if (P.final) {
    const F = ++P.final, E = TOUR.fin_;
    if (F === 24) son("magie");
    if (F === E.calme) { son("allume"); afficherQuestion(); }
    if (F > E.entre && F < E.noir && (F - E.entre) % 14 === 1) son("saut");
    if (F === E.fin) plateauFranchi();
  }
}
function finirIgloo(P) {
  P.pause = 0; P.suit = 0;
  if (P.vue !== "tour") { P.vue = "tour"; P.phi = 0; P.ska = TOUR.stops[3]; }
  P.final = 1; marcherVers(P, TOUR.fin, TOUR.fin_.calme - 6, null);
  if (P.vue === "tour") P.phi = 0;
}
// mode test : « Question suivante » avance jusqu'à la question (on saute la bourrasque ou la marche)
function avancerIglooTest(P) {
  if (P.vue === "approche") { P.app = APPROCHE.fin - 1; return true; }
  if (P.vue === "dehors" && !P.suit) { entrerTempete(P); return true; }
  if (P.suit) { P.suit = TOUR.suit.part - 1; return true; }
  if (P.pause) { P.pause = 1; return true; }
  if (P.marche) { P.marche.n = P.marche.D - 1; return true; }
  return false;
}

// ---------- le décor tout autour : sapins, rochers, congères, et le tas de blocs de Skadi ----------
const OBJETS_TOUR = Array.from({ length: 30 }, (_, k) => {
  const a = bruit(k * 3 + 700) * Math.PI * 2, r = 2.3 + bruit(k * 3 + 701) * 4.5;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, sorte: ["sapin", "sapin", "rocher", "congere", "sapin", "congere"][k % 6], h: .8 + bruit(k * 3 + 702) * .6, g: k };
}).concat([{ x: Math.cos(1.75) * 1.5, z: Math.sin(1.75) * 1.5, sorte: "tas", h: 1, g: 99 }, { x: Math.cos(4.6) * 1.45, z: Math.sin(4.6) * 1.45, sorte: "tas", h: .8, g: 98 }]);
function objetTour(o, t) {
  if (o.sorte === "sapin") { sapin(0, 0, 95 * o.h, "#29463f", 1); return; }
  if (o.sorte === "rocher") {
    ctx.fillStyle = "#4d5868"; ctx.beginPath(); ctx.moveTo(-26 * o.h, 1); ctx.quadraticCurveTo(-22 * o.h, -20 * o.h, 0, -22 * o.h); ctx.quadraticCurveTo(24 * o.h, -18 * o.h, 28 * o.h, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2f6fa"; ctx.beginPath(); ctx.moveTo(-20 * o.h, -12 * o.h); ctx.quadraticCurveTo(0, -30 * o.h, 22 * o.h, -11 * o.h); ctx.quadraticCurveTo(0, -17 * o.h, -20 * o.h, -12 * o.h); ctx.fill(); return;
  }
  if (o.sorte === "congere") {
    const w = 50 * o.h, h = 16 * o.h; ctx.fillStyle = "#fbfdff"; ctx.beginPath(); ctx.moveTo(-w, 2); ctx.bezierCurveTo(-w * .5, -h * .2, -w * .3, -h, 0, -h); ctx.bezierCurveTo(w * .4, -h * .9, w * .6, 0, w, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(140,170,205,.3)"; ovale(w * .3, -h * .35, w * .35, h * .3); return;
  }
  // le tas de blocs taillés, en attente d'être posés
  for (const [x, y, w, h] of [[-14, 0, 16, 9], [3, 0, 16, 9], [-6, -9, 16, 9]]) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#f6fafd"); g.addColorStop(1, "#bfd0e0"); ctx.fillStyle = g; ctx.fillRect(x * o.h, (y - h) * o.h, w * o.h, h * o.h);
    ctx.strokeStyle = "rgba(110,140,175,.5)"; ctx.lineWidth = .6; ctx.strokeRect(x * o.h, (y - h) * o.h, w * o.h, h * o.h);
  }
}

// ---------- l'igloo, vu de l'endroit où l'on se tient : ses rangées, ses joints, son entrée ----------
function tunnelTour(cam, P, t, fini) {
  const a = borneT(P.aff * 2); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const arc = u => {
    const wx = TOUR.rd - .16 + u * .12, p = projT(cam, wx, 0), l = projT(cam, wx, -.12), r = projT(cam, wx, .12);
    return { p, xm: (l.x + r.x) / 2, rx: Math.max(Math.abs(r.x - l.x) / 2, 1.2 * p.s), h: 19 * p.s };
  };
  for (let k = 0; k <= 8; k++) {
    const A = arc(k / 8), g = ctx.createLinearGradient(A.xm - A.rx, 0, A.xm + A.rx, 0); g.addColorStop(0, "#d4e1ec"); g.addColorStop(.4, "#f6fafd"); g.addColorStop(1, "#b2c6d8");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(A.xm, A.p.y, A.rx, A.h, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  }
  const face = Math.cos(cam.phi);
  if (face > .12) {                                        // l'ouverture : sombre, puis chaude et lumineuse quand l'igloo est fini
    const A = arc(1), rx = A.rx * .62, ry = A.h * .74;
    ctx.strokeStyle = "rgba(110,140,175,.6)"; ctx.lineWidth = .5 * A.p.s; ctx.beginPath(); ctx.ellipse(A.xm, A.p.y, A.rx, A.h, 0, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = fini ? `rgba(255,186,90,${.8 + .15 * Math.sin(t / 7)})` : "#2d3f55"; ctx.beginPath(); ctx.ellipse(A.xm, A.p.y, rx, ry, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    if (fini) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(A.xm, A.p.y - ry * .4, 1, A.xm, A.p.y - ry * .4, ry * 2.6); g.addColorStop(0, `rgba(255,190,100,${.5 * P.calme})`); g.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = g; rond(A.xm, A.p.y - ry * .4, ry * 2.6); ctx.restore(); }
  }
  ctx.restore();
}
function iglooTour(cam, P, t) {
  const p0 = projT(cam, 0, 0), s = p0.s, r = TOUR.dome * s, x0 = p0.x, yb = p0.y, e = .17, fini = gardien.etat === "fini";
  // l'ombre au sol, et le cercle tracé dans la neige tant que l'igloo n'est pas fini
  ctx.fillStyle = "rgba(90,120,160,.22)"; ovale(x0, yb + 1, r * 1.12, r * e * 1.2);
  if (P.aff < 4) { ctx.save(); ctx.setLineDash([3 * s, 2.4 * s]); ctx.strokeStyle = `rgba(110,140,180,${.55 * (1 - P.aff / 4)})`; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.ellipse(x0, yb, r, r * e, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  const devant = Math.cos(cam.phi) > 0;
  if (!devant) tunnelTour(cam, P, t, fini);
  const ell = th => ({ rx: r * Math.cos(th), ry: r * Math.cos(th) * e, yc: yb - r * Math.sin(th) });
  for (let rang = 0; rang < 4; rang++) {
    const a = borneT(P.aff - rang); if (a <= 0) continue;
    const A = ell(rang * Math.PI / 8), B = ell(rang === 3 ? Math.PI / 2 : (rang + 1) * Math.PI / 8), chute = (1 - a) * (1 - a) * 18 * s;
    ctx.save(); ctx.globalAlpha *= Math.min(1, a * 1.6); ctx.translate(0, -chute);
    const g = ctx.createLinearGradient(x0 - r, 0, x0 + r, 0); g.addColorStop(0, "#c6d6e5"); g.addColorStop(.35, "#f7fbff"); g.addColorStop(1, "#a3b9cf");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x0, A.yc, Math.max(.1, A.rx), Math.max(.1, A.ry), 0, Math.PI, 0, true); ctx.ellipse(x0, B.yc, Math.max(.1, B.rx), Math.max(.1, B.ry), 0, 0, Math.PI, false); ctx.closePath(); ctx.fill();
    if (rang === 3) { ctx.beginPath(); ctx.ellipse(x0, B.yc, r * .14, r * .14 * .9, 0, Math.PI, 0); ctx.fill(); }
    ctx.strokeStyle = "rgba(105,135,170,.55)"; ctx.lineWidth = .9 * s; ctx.beginPath(); ctx.ellipse(x0, A.yc, Math.max(.1, A.rx), Math.max(.1, A.ry), 0, 0, Math.PI); ctx.stroke();
    const nb = [12, 10, 8, 5][rang];
    for (let j = 0; j < nb; j++) {
      const aj = j * Math.PI * 2 / nb + (rang % 2) * Math.PI / nb + .3, rel = aj - cam.phi, c = Math.cos(rel); if (c < .08) continue;
      const xa = x0 + A.rx * Math.sin(rel), ya = A.yc + A.ry * c, xb = x0 + B.rx * Math.sin(rel), yb2 = B.yc + B.ry * c;
      ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb2); ctx.stroke();
    }
    ctx.restore();
  }
  if (P.aff >= 3.95) { ctx.fillStyle = "#f2f6fa"; ovale(x0, yb - r + 1.4 * s, 6 * s, 2.6 * s); }
  if (devant) tunnelTour(cam, P, t, fini);
  if (P.eclat > 0) eclats(x0, yb - r * Math.sin(Math.min(4, P.couches) * Math.PI / 8) + 4 * s, t, 14, 22 * s);
}

// ---------- Skadi : devant nous, de dos quand elle marche ; à l'arrêt, elle se retourne ----------
const SKADI_TOUR = { e: .46, arret: { d: .42, r: 1.02 }, marche: { d: .55, r: 1.12 } };
function placeSkadiTour(P) {
  const a = P.ska ?? TOUR.debut, m = P.marche, sens = m ? Math.sign(m.a - m.de) : 0;
  const dos = !!m && m.n > 3 && m.n < m.D - 8 && -Math.sin(a) * sens <= 0;      // elle s'éloigne de nous : on la voit de dos
  return { wx: Math.cos(a) * TOUR.rs, wz: Math.sin(a) * TOUR.rs, dos };
}
function skadiDos(t, marche) {          // de dos : la grande cape, les cheveux blancs et la tresse, l'arc en bandoulière, la lance
  const b = marche ? Math.sin(t / 5) * 1.2 : 0, v = Math.sin(t / 45) * 1.6;
  trait([[16, -2], [20, -122]], "#5a4028", 1.3); poly([[20, -130], [22.4, -120], [20, -118], [17.8, -121]], "#c8ccd2");
  ctx.fillStyle = "#4a4e58"; for (const s of [-1, 1]) ctx.fillRect(s * 5 - 2.5, -22 - (s > 0 ? b : -b), 5, 20);
  ctx.fillStyle = "#e4e8ee"; for (const s of [-1, 1]) ctx.fillRect(s * 5 - 3.5, -8 - (s > 0 ? b : -b), 7, 9);
  const g = ctx.createLinearGradient(-26, 0, 24, 0); g.addColorStop(0, "#aab6c6"); g.addColorStop(.5, "#eef2f6"); g.addColorStop(1, "#b4c0d0");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-12, -87); ctx.bezierCurveTo(-20, -76, -24 + v * .4, -46, -28 + v, -4);
  for (let k = 0; k <= 10; k++) ctx.lineTo(-28 + v + k * 5, k % 2 ? 1 + bruit(k + 60) * 2 : -4 + bruit(k + 70));
  ctx.bezierCurveTo(22 + v * .4, -46, 19, -76, 12, -87); ctx.closePath(); ctx.fill();
  for (const [x0, x1] of [[-12, -20], [-4, -7], [5, 8], [12, 18]]) courbe([[x0, -78], [(x0 + x1) / 2 + v * .3, -40], [x1 + v * .7, -4]], "rgba(120,138,165,.45)", .7);
  trait([[-14, -84], [12, -40]], "#7a5030", 1.3); trait([[-10, -90], [-17, -60]], "#7a5030", 1);    // l'arc, en travers du dos
  ctx.fillStyle = "#f2f4f8"; ctx.beginPath(); ctx.moveTo(-13, -84); ctx.quadraticCurveTo(0, -94, 13, -84); ctx.quadraticCurveTo(0, -80, -13, -84); ctx.fill();   // le col de fourrure
  ctx.fillStyle = "#eef0f4"; ovale(0, -100, 8, 10);                                                        // la tête, toute en cheveux blancs
  const tresse = []; for (let k = 0; k < 9; k++) tresse.push([Math.sin(k + t / 20) * .9, -94 + k * 4.4]); courbe(tresse, "#f6f6f8", 3);
  for (let k = 0; k < 8; k++) trait([[-1.4, -92 + k * 4.4], [1.4, -90.4 + k * 4.4]], "rgba(160,170,185,.7)", .4);
}

// ---------- notre crapaud, de dos, au premier plan ----------
function crapaudDosViking(x, base, e, bond, t) {
  ctx.save(); ctx.translate(x, base); ctx.scale(e, e);
  ctx.fillStyle = "rgba(60,80,110,.28)"; ovale(0, .4, 12 - bond * 3, 2);
  const peau = (x0, y0, r) => { const g = ctx.createRadialGradient(x0 - r * .3, y0 - r * .4, r * .1, x0, y0, r); g.addColorStop(0, "#e8cc72"); g.addColorStop(.6, "#a8893a"); g.addColorStop(1, "#5b4b1f"); return g; };
  for (const s of [-1, 1]) { ctx.fillStyle = "#7d6830"; ovale(s * (8.5 - bond * 2), -3 + bond * 2, 4, 2.4 + bond, s * .5); ctx.fillStyle = "#6c5a28"; ovale(s * (10.5 - bond * 2), -.6 + bond * 3.4, 2.6, 1.4); }
  ctx.fillStyle = peau(0, -7, 12); ovale(0, -7, 11, 7.4);
  ctx.fillStyle = "rgba(60,45,15,.45)"; for (const [a, b, r] of [[-4, -9, .9], [3, -6, .8], [-1, -4, .7], [5, -10, .6], [-5, -5, .6]]) rond(a, b, r);
  // les yeux qui dépassent, de chaque côté du petit casque
  for (const s of [-1, 1]) { ctx.fillStyle = "#8a7128"; ovale(s * 4.3, -12.6, 1.9, 1.5); ctx.fillStyle = "#c9a43a"; ovale(s * 4.2, -13, 1.4, 1); }
  ctx.fillStyle = "#8d97a6"; ctx.beginPath(); ctx.arc(0, -12.4, 3.3, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c2cad4"; ctx.fillRect(-3.7, -12.8, 7.4, 1.1); ctx.fillStyle = "rgba(255,255,255,.35)"; ovale(-1.2, -14.2, 1.2, .6);
  ctx.restore();
}

// ---------- tout le tableau ----------
function vueTourIgloo(P, t) {
  if (P.vue === "approche") { vueApproche(P, t); return; }
  const cam = cameraTour(P.phi), V = Math.min(1, P.vent + (P.rafale ? .3 * Math.sin(P.rafale / 30 * Math.PI) : 0)), F = P.final || 0, E = TOUR.fin_;
  const bond = 0;
  const entre = F > E.entre ? lisseT((F - E.entre) / (E.noir - E.entre)) : 0;
  ctx.save();
  if (P.secousse) ctx.translate((bruit(t) - .5) * P.secousse * .25, (bruit(t + 9) - .5) * P.secousse * .15);
  if (entre) { const pt = projT(cam, TOUR.rd - .04, 0), yc = pt.y - 7 * pt.s, k = 1 + entre * entre * 8; ctx.translate(pt.x, yc); ctx.scale(k, k); ctx.translate(-pt.x, -yc); }
  // le ciel : gris de tempête, puis la nuit et l'aurore quand le vent tombe
  ctx.fillStyle = degrade(0, TOUR.hz + 10, "#7d8ea6", "#b9c6d4", "#d6dfe8"); ctx.fillRect(-5, -5, L + 10, TOUR.hz + 15);
  if (P.calme > 0) { ctx.save(); ctx.globalAlpha = P.calme; ctx.fillStyle = degrade(0, TOUR.hz + 10, "#060d22", "#13254a", "#2a4470"); ctx.fillRect(-5, -5, L + 10, TOUR.hz + 15); aurore(t, 6, 44, P.calme * 1.4);
    ctx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 40; k++) rond(bruit(k + 900) * L, bruit(k + 901) * 70, .3 + bruit(k + 902) * .4); ctx.restore(); }
  // les montagnes tout autour : elles glissent quand on tourne
  for (const [haut, coul, nuit, f0] of [[30, "#9fb0c3", "#1c2c48", 0], [16, "#c3d0dc", "#2a3d5e", 2.7]]) {
    ctx.beginPath(); ctx.moveTo(-5, TOUR.hz + 2);
    for (let x = -5; x <= L + 5; x += 3) {
      const dx = cam.fx + cam.rx * (x - 120) / TOUR.K, dz = cam.fz + cam.rz * (x - 120) / TOUR.K, az = Math.atan2(dz, dx) + f0;
      const h = haut * (.55 + .25 * Math.sin(3 * az + 1) + .14 * Math.sin(7 * az + 2) + .08 * Math.sin(17 * az + .5) + .05 * Math.abs(Math.sin(31 * az)));
      ctx.lineTo(x, TOUR.hz + 1 - h);
    }
    ctx.lineTo(L + 5, TOUR.hz + 2); ctx.closePath();
    ctx.fillStyle = P.calme > .5 ? nuit : coul; ctx.globalAlpha = (1 - .8 * V) * (P.calme > .5 ? P.calme : 1); ctx.fill(); ctx.globalAlpha = 1;
  }
  // le sol de neige, ridé par le vent : les rides restent à leur place quand on tourne
  ctx.fillStyle = degrade(TOUR.hz, H, P.calme > .5 ? "#8aa0bf" : "#d3dee9", "#eef3f8", "#f8fbfd"); ctx.fillRect(-5, TOUR.hz, L + 10, H - TOUR.hz + 5);
  for (let n = 0; n < 18; n++) {
    const z = .34 * Math.pow(1.17, n), y = TOUR.hz + TOUR.sol / z, f = 1 - rampeT(1.5, 5, z) * (.4 + .6 * V);
    ctx.beginPath();
    for (let x = -6; x <= L + 6; x += 6) {
      const X = (x - 120) * z / TOUR.K, wx = cam.cx + cam.fx * z + cam.rx * X, wz = cam.cz + cam.fz * z + cam.rz * X;
      ctx.lineTo(x, y + (Math.sin(wx * 9 + 1.3 * Math.sin(wz * 4)) * 1.1 + Math.sin(wz * 11 + wx * 3) * .8) / z * .7);
    }
    ctx.strokeStyle = `rgba(130,160,195,${.35 * f})`; ctx.lineWidth = Math.min(1.6, .6 / z); ctx.stroke();
  }
  // tout ce qui se dresse autour de nous, du plus loin au plus près
  const liste = [];
  for (const o of OBJETS_TOUR) { const p = projT(cam, o.x, o.z); if (p.z > .2 && p.x > -120 && p.x < L + 120) liste.push([p.z, () => {
    const a = (1 - rampeT(.8, 4.5, p.z) * (.25 + .75 * V)) * rampeT(.2, .34, p.z); if (a < .03) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(p.x, p.y); ctx.scale(p.s, p.s); objetTour(o, t); ctx.restore(); }]); }
  liste.push([TOUR.R, () => { ctx.save(); ctx.globalAlpha *= 1 - .3 * V; iglooTour(cam, P, t); ctx.restore(); }]);
  const S = placeSkadiTour(P), ps = projT(cam, S.wx, S.wz);
  if (ps.z > .2) liste.push([ps.z, () => {
    ctx.save(); ctx.globalAlpha *= 1 - .22 * V; ctx.translate(ps.x, ps.y); ctx.scale(SKADI_TOUR.e * ps.s, SKADI_TOUR.e * ps.s);
    ctx.fillStyle = "rgba(60,80,110,.25)"; ovale(0, 1, 30, 5);
    if (S.dos) skadiDos(t, !!P.marche); else { ctx.translate(-SKADI_APPUI[0], -SKADI_APPUI[1]); figSkadi(t, { rocher: false, loup: false }); }
    ctx.restore(); }]);
  liste.sort((a, b) => b[0] - a[0]).forEach(o => o[1]());
  ctx.restore();
  // nous : le crapaud, de dos, au premier plan (il s'efface en entrant)
  const aC = 1 - rampeT(.35, .75, entre);
  if (aC > .02) { ctx.save(); ctx.globalAlpha *= aC; crapaudDosViking(120, 178 - entre * 30, 1.6 - entre * .6, entre ? Math.abs(Math.sin(t / 5)) * .6 : 0, t); ctx.restore(); }
}

// ---------- la tempête devant nos yeux : le voile blanc, la neige qui fonce sur nous, les yeux de Skadi ----------
function devantTourIgloo(P, t) {
  if (P.vue === "approche") { devantApproche(P, t); return; }
  const F = P.final || 0, E = TOUR.fin_, raf = P.rafale ? Math.sin(P.rafale / 30 * Math.PI) : 0, V = Math.min(1, P.vent + .35 * raf), course = .6 + .4 * raf;
  if (V > .01) {
    ctx.fillStyle = `rgba(226,235,245,${.14 + .36 * V})`; ctx.fillRect(0, 0, L, H);
    // des nappes de neige soufflée qui passent devant tout, de droite à gauche
    for (let k = 0; k < 4; k++) { const y = 40 + k * 34 + Math.sin(t / 40 + k) * 8, x = L + 80 - ((t * (3 + k) * (1 + V) + k * 97) % (L + 200)), g = ctx.createRadialGradient(x, y, 4, x, y, 70); g.addColorStop(0, `rgba(245,248,252,${.35 * V})`); g.addColorStop(1, "rgba(245,248,252,0)"); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(2.2, .5); ctx.translate(-x, -y); rond(x, y, 70); ctx.restore(); }
    // la neige qui vient en pleine figure, poussée de gauche à droite
    ctx.lineCap = "round"; const n = Math.round((90 + 110 * course) * V);
    for (let k = 0; k < n; k++) {
      const cyc = t * .022 * (.7 + bruit(k + 2300) * .6) + bruit(k + 2301) * 40, tour = Math.floor(cyc) % 500, z = 1.05 - (cyc % 1);
      const an = bruit(k * 7 + tour * 3 + 2302) * Math.PI * 2, r = 20 + bruit(k * 5 + tour + 2303) * 70;
      const pt = z => [120 + (Math.cos(an) * r - 60 * (1 - z)) / z, 84 + Math.sin(an) * r * .7 / z], [x1, y1] = pt(z), [x2, y2] = pt(z + .07);
      if (x1 < -30 || x1 > L + 30 || y1 < -30 || y1 > H + 30) continue;
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(.85, (1.05 - z) * 1.2)})`; ctx.lineWidth = Math.min(2, .3 / z); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (let k = 0; k < Math.round(90 * V); k++) { const v = .6 + bruit(k + 3100) * .8, x = L + 10 - ((bruit(k + 3101) * L + t * (4 + 4 * V) * v) % (L + 20)), y = (bruit(k + 3102) * H + t * .8 * v + Math.sin(t / 9 + k) * 2) % H; ctx.strokeStyle = `rgba(255,255,255,${.5 + .4 * bruit(k + 3103)})`; ctx.lineWidth = .5 + bruit(k + 3104) * .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + 5 * V * v, y - .8); ctx.stroke(); }
    const g = ctx.createRadialGradient(L / 2, 104, 70, L / 2, 104, 175); g.addColorStop(0, "rgba(232,240,248,0)"); g.addColorStop(1, `rgba(232,240,248,${.97 * V})`); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  } else flocons(t, 14, .2);
  // les yeux de Skadi, bleu de glace, qui brillent à travers la tourmente
  const S = placeSkadiTour(P);
  const psY = projT(cameraTour(P.phi), S.wx, S.wz), cachee = psY.z > TOUR.R - .1 && Math.abs(psY.x - 120) < TOUR.dome / TOUR.R * borneT(P.aff / 2) + 4;      // derrière l'igloo : on ne voit pas ses yeux
  if (!S.dos && !cachee && P.vue === "tour" && F < E.entre) {
    const ps = psY, k = SKADI_TOUR.e * ps.s, y = ps.y - 102.2 * k, halo = (2.2 + 3 * V) * k;
    for (const s of [-1, 1]) { const x = ps.x + s * 2.9 * k; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, 0, x, y, halo); g.addColorStop(0, `rgba(150,215,255,${.3 + .4 * V})`); g.addColorStop(1, "rgba(120,190,255,0)"); ctx.fillStyle = g; rond(x, y, halo); ctx.restore();
      ctx.fillStyle = `rgba(210,240,255,${.5 + .4 * V})`; ovale(x, y, .9 * k, .5 * k); }
  }
  // la bourrasque qui nous emporte (arrivée), et celle d'une erreur
  const plein = Math.max(P.suit ? (P.suit < TOUR.suit.blanc ? rampeT(8, TOUR.suit.blanc - 2, P.suit) : 1 - rampeT(TOUR.suit.blanc + 4, TOUR.suit.part, P.suit)) : 0, raf * raf * .6);
  if (plein > .01) { ctx.fillStyle = `rgba(240,245,250,${Math.min(1, plein * 1.05)})`; ctx.fillRect(0, 0, L, H); }
  if (F > E.noir - 22) { ctx.fillStyle = `rgba(4,6,14,${borneT((F - E.noir + 22) / 26)})`; ctx.fillRect(0, 0, L, H); }
}

// ============================================================
//  L'ARRIVÉE (entre la chasse de Skadi et l'igloo) : le décor de la chasse, et son zoom ; le crapaud, de dos, s'y
//  enfonce ; le ciel du matin se couvre, le vent monte, la neige s'épaissit… jusqu'au blanc complet. Puis la vue de côté.
// ============================================================
const APPROCHE = { marche: 190, blanc: 150, fin: 215, retour: 26 };
function majApproche(P) {
  const a = ++P.app;
  if (a === 2 || a === 70 || a === 130) son("vent");
  // on sort du blanc face à Skadi, l'igloo derrière elle : elle pose tout de suite sa première question
  if (a >= APPROCHE.fin) { P.vue = "tour"; P.phi = 0; P.ska = TOUR.stops[0]; P.direct = true; gardien.etat = "entree"; P.suit = TOUR.suit.blanc; afficherQuestion(); }
}
function vueApproche(P, t) {
  // le décor de la chasse de Skadi, et son zoom : on s'enfonce dans le paysage (le zoom grossit vers l'horizon)
  const a = P.app, S = lisseT(a / APPROCHE.blanc), u = lisseT(a / APPROCHE.marche), z = 1 + 3 * u * u, yH = 112;
  ctx.save(); ctx.translate(120, yH); ctx.scale(z, z); ctx.translate(-120, -yH);
  fjord("boules", { moment: "hiver", horizon: 104, neige: 1, foret: true, gele: true, graine: 9 }, t);
  ctx.fillStyle = degrade(108, 180, "rgba(244,248,251,.2)", "rgba(244,248,251,.95)"); ctx.fillRect(0, 108, 240, 72);
  for (let k = 0; k < 9; k++) sapin(4 + k * 29 + bruit(k) * 8, 112, 8 + bruit(k + 1) * 5, "#1f3a2c", .8);
  ctx.restore();
  // le ciel se couvre : un gris de tempête descend sur tout le paysage
  ctx.fillStyle = degrade(0, 120, `rgba(70,84,104,${.55 * S})`, `rgba(150,165,185,${.35 * S})`); ctx.fillRect(0, 0, L, 120);
  ctx.fillStyle = degrade(112, 180, "rgba(244,248,251,0)", "rgba(244,248,251,.9)"); ctx.fillRect(0, 112, 240, 68);
  // les congères du premier plan, celles de la chasse : on avance, elles s'écartent et sortent de l'image
  const zp = 1 + 2.2 * u;
  ctx.save(); ctx.translate(120, 182); ctx.scale(zp, zp); ctx.translate(-120, -182);
  ctx.fillStyle = degrade(150, 180, "rgba(250,252,255,.95)", "#dfeaf4"); ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(0, 150); ctx.quadraticCurveTo(30, 140, 62, 158); ctx.quadraticCurveTo(80, 170, 92, 180); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(240, 180); ctx.lineTo(240, 146); ctx.quadraticCurveTo(206, 138, 176, 156); ctx.quadraticCurveTo(160, 168, 150, 180); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 14; k++) { const x = k < 7 ? bruit(k) * 70 : 170 + bruit(k) * 70, y = 158 + bruit(k + 20) * 20, e = .5 + .5 * Math.sin(t / 15 + k * 2); ctx.fillStyle = `rgba(180,225,255,${.7 * e})`; rond(x, y, .7); }
  ctx.restore();
  // le crapaud, de dos, qui marche devant nous dans la neige
  const bond = a < APPROCHE.marche ? Math.abs(Math.sin(a / 7 * Math.PI)) : 0;
  crapaudDosViking(120, 176 - bond * 4, 1.5, bond, t);
}
function devantApproche(P, t) {
  const a = P.app, S = lisseT(a / APPROCHE.blanc);
  // le voile de la tempête qui monte, et la neige poussée de droite à gauche
  ctx.fillStyle = `rgba(228,236,245,${.04 + .5 * S})`; ctx.fillRect(0, 0, L, H);
  const n = Math.round(20 + 170 * S);
  for (let k = 0; k < n; k++) {
    const v = .6 + bruit(k + 4600) * .8, x = L + 10 - ((bruit(k + 4601) * L + t * (1.5 + 7 * S) * v) % (L + 20)), y = (bruit(k + 4602) * H + t * (.9 - .4 * S) * v) % H;
    ctx.strokeStyle = `rgba(255,255,255,${.5 + .4 * bruit(k + 4603)})`; ctx.lineWidth = .4 + bruit(k + 4604) * .6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1 + 9 * S * v, y - .8 * S); ctx.stroke();
  }
  const g = ctx.createRadialGradient(L / 2, 100, 60, L / 2, 100, 170); g.addColorStop(0, "rgba(232,240,248,0)"); g.addColorStop(1, `rgba(232,240,248,${.9 * S})`); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  // la tempête engloutit tout
  const b = rampeT(APPROCHE.blanc - 30, APPROCHE.fin - 8, a);
  if (b > 0) { ctx.fillStyle = `rgba(242,246,250,${b})`; ctx.fillRect(0, 0, L, H); }
}
