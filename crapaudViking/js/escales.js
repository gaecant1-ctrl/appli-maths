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
// peindre les boucliers : un clic sur l'un d'eux ; en glissant jusqu'à un autre, tout le rectangle entre les deux
// prend la même couleur (le pinceau, ou la gomme si on a commencé sur un bouclier peint)
let pinceau = null, depuis = null;
function clicChantier(x, y, P, glisse) {
  if (!P.rack || !P.rack.peindre || !question || !question.peindre || suiteEnAttente) return;
  const R = P.rack, pos = positionsBoucliers(R), i = pos.findIndex(p => Math.hypot(p.x - x, p.y - y) <= p.r * 1.1);
  if (!glisse) { depuis = null; if (i < 0) return; pinceau = R.couleurs[i] ? null : "rouge"; depuis = { i, avant: R.couleurs.slice() }; }
  if (!depuis || i < 0) return;
  const c0 = depuis.i % R.cols, r0 = Math.floor(depuis.i / R.cols), c1 = i % R.cols, r1 = Math.floor(i / R.cols);
  const dans = k => { const c = k % R.cols, r = Math.floor(k / R.cols); return c >= Math.min(c0, c1) && c <= Math.max(c0, c1) && r >= Math.min(r0, r1) && r <= Math.max(r0, r1); };
  const neuf = depuis.avant.map((v, k) => dans(k) ? pinceau : v);
  if (neuf.every((v, k) => v === R.couleurs[k])) return;
  R.couleurs = neuf; son(pinceau ? "pion" : "bois"); afficherQuestion();
}

// ============================================================
//  ESCALE 2 — LA MER DU NORD (les angles et les caps) — vue de dessus
// ============================================================
const ROSE = { x: 120, y: 92, r: 62 };
const radCap = c => c * Math.PI / 180;
// Jörmungandr, vu de dessus, fait le tour du drakkar : son long corps ondule sous l'eau, ses anneaux crèvent la surface
// dans l'écume ; monte (0 à 1) : à chaque erreur, sa tête se dresse hors de l'eau, gueule ouverte
const AVANCE = 110;         // la durée d'une avancée du drakkar, après une manœuvre juste (montrée de côté, comme la traversée finale)
const FONDU_COTE = 14;
const INTRO_MER = 130;      // le départ du voyage : la vue de côté, sur une mer calme, avant la première manœuvre       // le passage de la vue d'en haut à la vue de côté, et retour
// la traversée jusqu'au fjord, vue à hauteur de crapaud : la vue de dessus se fond (fin 40 → 70), puis le drakkar file
// sur la mer, le soir tombe, et la côte du fjord arrive avec la caverne et la pierre runique (accostage vers la fin)
const FIN_MER = { fondu: 40, cote: 55, arrivee: 220, total: 270 };
// un fjord peint qui DÉFILE : le ciel reste en place (avec l'aurore), la terre et l'eau glissent vers la gauche ;
// l'image est répétée en miroir, pour qu'il n'y ait pas de raccord visible
function fjordDefile(cle, o, t, x, entreDeux) {
  const ciel = fondPeint(cle + ":ciel", () => peindreCiel(o));
  ctx.drawImage(ciel, 0, 0, L, H);
  if (entreDeux) entreDeux();
  const terre = fondPeint(cle + ":terre", toile => peindreTerre(o, toile, ciel));
  const d = ((x % (2 * L)) + 2 * L) % (2 * L);
  for (let k = 0; k < 3; k++) {
    const px = -d + k * L; if (px >= L || px + L <= 0) continue;
    if (k % 2 === 0) ctx.drawImage(terre, px, 0, L, H);
    else { ctx.save(); ctx.translate(px + L, 0); ctx.scale(-1, 1); ctx.drawImage(terre, 0, 0, L, H); ctx.restore(); }
  }
  if (entreDeux) { ctx.save(); ctx.beginPath(); ctx.rect(0, o.horizon, L, H - o.horizon); ctx.clip(); ctx.translate(0, 2 * o.horizon); ctx.scale(1, -1); ctx.globalAlpha *= .35; entreDeux(); ctx.restore(); }
}
// le promontoire au pied de la falaise : un éperon de roche dans l'eau, où Huginn vient se poser (PERCHE_RUNES : ses pattes)
const PERCHE_RUNES = [168, 127];
function promontoireRunes(dx, a, t) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(dx, 0);
  ctx.fillStyle = "rgba(170,200,230,.12)"; ovale(167, 146, 26, 2.2);      /* l'écume au pied */
  poly([[142, 147], [147, 139], [151, 133], [157, 129], [165, 126.5], [173, 126], [181, 128], [189, 131], [192, 147]], degrade(126, 148, "#3c4656", "#1c222c"));
  poly([[151, 133], [157, 129], [165, 126.5], [173, 126], [181, 128], [178, 129.5], [166, 128.5], [156, 131]], "#56627a");      /* le dessus, éclairé par les aurores */
  trait([[160, 131], [158, 138], [161, 145]], "rgba(10,14,20,.5)"); trait([[178, 130], [181, 139]], "rgba(10,14,20,.5)");
  ctx.fillStyle = "rgba(220,235,255,.5)"; for (let k = 0; k < 6; k++) { const x = 144 + k * 8 + Math.sin(t / 9 + k) * 1.5; ctx.fillRect(x, 146.5 + Math.sin(t / 7 + k * 2) * .4, 3, .45); }      /* les vaguelettes */
  ctx.restore();
}
// Jörmungandr a SON dessin, différent du lindorm : gris-bleu d'acier (pas de vert), un ventre ivoire, une rangée d'épines
// noires sur le dos (pas de nageoire rouge), pas de collerette ni de cornes d'os mais des épines derrière le crâne, des
// yeux blancs qui luisent (pas d'or). Les mêmes couleurs vu de dessus et de profil.
const JORM_C = { contour: "#081014", dos: "#3a5866", sombre: "#1d2f38", clair: "#5a7c8a", reflet: "rgba(180,210,222,.5)", ventre: "#d8d0b0", epine: "#0e171c", oeil: "#eaf8ff" };
function jormCote(t, vis, HZ, g = 0, atk = 0, tA = 0) {      /* atk : après une erreur, il attaque le drakkar, gueule grande ouverte */
  /* menaçant : plus la tempête grossit, plus il est grand et proche ; il se dresse au-dessus du drakkar, tête penchée vers lui, et claque des mâchoires */
  const ox = 150 - 18 * g + 8 * Math.sin(t / 90), oy = HZ + 13, N = 30, pts = [], s = 1 + .5 * g;
  for (let i = 0; i < N; i++) {
    const onde = 1 - (10 + 5 * g) * Math.sin(i * .48 - t / 9), k = Math.max(0, 1 - (i - 3) / 5), tete = -20 - 12 * g + 2.5 * Math.sin(t / 20);
    pts.push([ox - i * 4.6, oy + (i < 3 ? tete + i * .9 : i < 8 ? tete + 2 + (onde - tete - 2) * (1 - k) : onde)]);
  }
  if (g > .2) { pts[0][0] -= 7 * g; pts[0][1] += 4 * g; pts[1][0] -= 4 * g; pts[1][1] += 2 * g; }      /* la tête plonge vers le drakkar */
  if (atk > 0) {      /* l'attaque : le cou jaillit de l'eau derrière la proue, monte en arc très haut et la tête fond sur le crapaud, gueule ouverte */
    const S = Math.max(s, 1.3), inv = ([X, Y]) => [ox + (X - ox) / S, oy + (Y - oy) / S], mt = lisse(Math.min(1, tA / 16)), pl = lisse(Math.max(0, Math.min(1, (tA - 76) / 20))), dy = (1 - mt) * 100 + pl * 110,      /* il jaillit de l'eau, puis replonge, toujours de face */
      hd = inv([150 + 1.5 * Math.sin(t / 5), 70 + dy + 2 * Math.sin(t / 4)]), cc = inv([152, 150 + dy * .4]), wt = inv([200, oy + 1]);      /* le cou monte tout droit, la tête de face, au-dessus de la mer */
    for (let i = 0; i < N; i++) {
      let q;
      if (i < 12) { const v = i / 11; q = [(1 - v) ** 2 * hd[0] + 2 * v * (1 - v) * cc[0] + v * v * wt[0], (1 - v) ** 2 * hd[1] + 2 * v * (1 - v) * cc[1] + v * v * wt[1]]; }
      else q = [wt[0] + (i - 11) * 4.2, oy + 1 - 7 * Math.sin((i - 11) * .55 - t / 7)];
      pts[i] = q;      /* pendant toute l'attaque : sa pose à lui, sans passer par le profil (il ne change pas d'orientation) */
    }
  }
  const sa = atk > 0 ? Math.max(s, 1.3) : s, gueule = Math.max(0, Math.min(1, 1 - (tA - 62) / 12));      /* il referme la gueule avant de plonger */
  ctx.save(); ctx.globalAlpha *= vis; ctx.translate(ox, oy); ctx.scale(sa, sa); ctx.translate(-ox, -oy);
  jormProfil(pts, t, oy, atk > 0 || Math.sin(t / (60 - 30 * g)) > .5 - .6 * g, g, atk > 0 ? gueule : null, atk > 0); ctx.restore();
  ctx.save(); ctx.translate(ox, oy); ctx.scale(sa, sa); ctx.translate(-ox, -oy); remousSerpent(pts.slice(0, SERPENT_N), t, oy); ctx.restore();
}
// la tête de Jörmungandr vue DE FACE, gueule grande ouverte : il regarde le crapaud (et l'élève) droit dans les yeux
function teteJormFace(x, y, t, o) {
  const C = JORM_C, f = (q, c) => { ctx.fillStyle = c; ctx.beginPath(); q.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 4 ? ctx.quadraticCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
  const b = .6 + 6.4 * o;      /* l'écart des mâchoires (gueule fermée : presque jointes) */
  ctx.save(); ctx.translate(x, y); ctx.scale(1.9, 1.9);
  for (const sg of [-1, 1]) for (const [x0, y0, x1, y1] of [[2, -5.5, 4.5, -10], [4.2, -4.6, 8.2, -8], [6, -2.6, 10, -4], [6.4, 0, 9.6, .8]]) f([[sg * x0, y0], [sg * x1, y1], [sg * (x0 + 1.6), y0 + 1.4]], C.epine);      /* la couronne d'épines */
  // la mâchoire du bas, ivoire, avec ses crocs qui remontent
  f([[-5.4, b], [-5, b + 3.2, 0, b + 4.6], [5, b + 3.2, 5.4, b], [0, b + 1.2, -5.4, b]], C.ventre);
  ctx.strokeStyle = C.contour; ctx.lineWidth = .3; ctx.stroke();
  // l'intérieur de la gueule, la langue fourchue qui pend
  f([[-5.2, 1.2], [0, 1.6 + b * .3, 5.2, 1.2], [5, b + .6], [0, b + 1.6, -5, b + .6]], "#2a0a0e");
  ctx.fillStyle = "rgba(120,20,30,.8)"; ctx.beginPath(); ctx.ellipse(0, 1.6 + b * .6, 3, b * .35, 0, 0, Math.PI * 2); ctx.fill();      /* la gorge */
  if (o > .4) { trait([[0, 1.5 + b * .5], [0, b + 4.5]], "#c83a44", .55); trait([[0, b + 4.5], [-.9, b + 6]], "#c83a44", .4); trait([[0, b + 4.5], [.9, b + 6]], "#c83a44", .4); }
  ctx.fillStyle = "#f4f2ea";
  for (const sg of [-1, 1]) {
    for (const [xx, h] of [[4.3, 1.6], [1.3, 1.1]]) { ctx.beginPath(); ctx.moveTo(sg * (xx - .45), b + .7); ctx.lineTo(sg * (xx + .45), b + .7); ctx.lineTo(sg * xx, b + .7 - h); ctx.fill(); }      /* les dents du bas */
    ctx.beginPath(); ctx.moveTo(sg * 2.3, b + .8); ctx.lineTo(sg * 3.4, b + .8); ctx.quadraticCurveTo(sg * 3.1, b - 1.5, sg * 2.6, b - 3); ctx.fill();      /* le croc du bas */
  }
  // le haut de la tête : le crâne large, le museau, les grands crocs qui pendent
  const gh = ctx.createLinearGradient(0, -7, 0, 2); gh.addColorStop(0, C.clair); gh.addColorStop(1, C.sombre);
  f([[-6.6, 1.6], [-7.4, -5, 0, -7], [7.4, -5, 6.6, 1.6], [0, .2, -6.6, 1.6]], gh);
  ctx.strokeStyle = C.contour; ctx.lineWidth = .35; ctx.stroke();
  ctx.fillStyle = "#f4f2ea";
  for (const sg of [-1, 1]) {
    for (const [xx, h] of [[5.2, 1.4], [1.4, 1.2], [4.2, 1.2]]) { ctx.beginPath(); ctx.moveTo(sg * (xx - .4), 1.2); ctx.lineTo(sg * (xx + .4), 1.2); ctx.lineTo(sg * xx, 1.2 + h); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(sg * 2.2, .9); ctx.lineTo(sg * 3.5, 1); ctx.quadraticCurveTo(sg * 3.3, 3.5, sg * 2.6, 2 + Math.min(4.6, b * .9)); ctx.fill();      /* le grand croc du haut */
    ctx.fillStyle = "#081014"; ctx.beginPath(); ctx.ellipse(sg * 1.1, -.6, .45, .25, sg * .4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4f2ea";      /* les narines */
  }
  // les yeux blancs qui luisent, sous des arcades en colère
  for (const sg of [-1, 1]) {
    const ex = sg * 3.6, ey = -3.2, gl = ctx.createRadialGradient(ex, ey, .2, ex, ey, 3.4); gl.addColorStop(0, `rgba(220,245,255,${.75 + .2 * Math.sin(t / 5)})`); gl.addColorStop(1, "rgba(220,245,255,0)"); ctx.fillStyle = gl; rond(ex, ey, 3.4);
    ctx.fillStyle = C.oeil; ctx.beginPath(); ctx.ellipse(ex, ey, 1.3, .8, sg * -.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0a1418"; ctx.beginPath(); ctx.ellipse(ex, ey, .25, .7, 0, 0, Math.PI * 2); ctx.fill();
    f([[sg * 1, -3.6], [sg * 5.6, -5.4], [sg * 5.4, -4.4], [sg * 1.4, -3]], C.contour);      /* l'arcade, en V méchant */
  }
  ctx.restore();
}
function jormProfil(pts, t, ys, parle, g = 0, ouvreForce = null, face = false) {
  const N = pts.length, C = JORM_C;
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.rect(0, 0, L, ys); ctx.clip();      /* seulement ce qui sort de l'eau */
  const ep = i => 4.2 * Math.min(1, .25 + (N - 1 - i) / 6) * (i < 3 ? .85 : 1);      /* un corps épais et régulier, la queue s'effile au bout */
  const nor = i => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(N - 1, i + 1)], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const D = pts.map((p, i) => { let [nx, ny] = nor(i); if (ny > 0) { nx = -nx; ny = -ny; } return { x: p[0], y: p[1], nx, ny, w: ep(i) }; });      /* n : vers le dos (le haut) */
  const at = (d, k) => [d.x + d.nx * d.w * k, d.y + d.ny * d.w * k];
  const bande = (k1, k2, c) => { ctx.fillStyle = c; ctx.beginPath(); D.forEach((d, i) => { const [x, y] = at(d, k1); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); for (let i = N - 1; i >= 0; i--) ctx.lineTo(...at(D[i], k2)); ctx.closePath(); ctx.fill(); };
  // les épines du dos : de petites lames noires, séparées, couchées vers la queue
  for (let i = 2; i < N - 3; i += 2) { const d = D[i], h = d.w * 1.1, [x0, y0] = at(d, .8), [x1, y1] = at(D[i + 1], .8); poly([[x0, y0], [x1, y1], [(x0 + x1) / 2 + d.nx * h - (x1 - x0) * .6, (y0 + y1) / 2 + d.ny * h - (y1 - y0) * .6]], C.epine); }
  bande(1.12, -1.12, C.contour); bande(1, -1, C.dos); bande(.9, .35, C.clair); bande(-.35, -1, C.ventre);
  ctx.strokeStyle = "rgba(90,80,60,.5)"; ctx.lineWidth = .3; for (let i = 1; i < N - 1; i++) { ctx.beginPath(); ctx.moveTo(...at(D[i], -.4)); ctx.lineTo(...at(D[i], -.98)); ctx.stroke(); }      /* les plaques du ventre */
  ctx.strokeStyle = "rgba(190,220,235,.28)"; ctx.lineWidth = .22;      /* les écailles */
  for (let i = 1; i < N - 2; i++) for (const k of [.6, .1]) { const d = D[i], [x, y] = at(d, k + (i % 2) * .2), r = d.w * .3; if (r < .35) continue; const a = Math.atan2(d.ny, d.nx); ctx.beginPath(); ctx.arc(x, y, r, a + Math.PI * .55, a + Math.PI * 1.45); ctx.stroke(); }
  // la tête : longue, plate, sans cornes ; des épines noires derrière le crâne, l'œil blanc qui luit ; la gueule s'ouvre parfois
  if (face) { teteJormFace(pts[0][0], pts[0][1], t, ouvreForce ?? 1); ctx.restore(); return; }
  const [hx, hy] = pts[0], [px, py] = pts[2], a = Math.atan2(hy - py, hx - px), ouvre = ouvreForce != null ? ouvreForce : parle ? Math.min(1, Math.max(0, Math.sin(t / 7)) * (1 + .5 * g)) : 0;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.scale(1.7, 1.7 * (Math.cos(a) < 0 ? -1 : 1));
  const f = (q, c) => { ctx.fillStyle = c; ctx.beginPath(); q.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 4 ? ctx.quadraticCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
  for (const [bx, by, ex, ey] of [[-.5, -2.4, -5, -4.6], [1.2, -2.8, -3, -5.8], [2.8, -3, -.6, -5.6], [-1, 1.4, -4.6, 3]]) f([[bx, by], [ex, ey], [bx + 1.6, by + .3]], C.epine);      /* les épines du crâne et de la joue */
  ctx.save(); ctx.translate(.8, .9); ctx.rotate(ouvre * .4);
  f([[-1, -.2], [3, .2, 9, -.1], [9.6, .5, 8.6, 1.2], [4, 2.4, -1.2, 2.2]], C.ventre);      /* la mâchoire du bas */
  ctx.fillStyle = "#f4f2ea"; for (const x of [3, 4.6, 6.2]) { ctx.beginPath(); ctx.moveTo(x, .2); ctx.lineTo(x + .5, .2); ctx.lineTo(x + .25, -.9); ctx.fill(); }      /* les dents du bas */
  for (const [x, h] of [[7.6, 2.4], [8.8, 1.8]]) { ctx.beginPath(); ctx.moveTo(x, .3); ctx.lineTo(x + .8, .3); ctx.quadraticCurveTo(x + .7, -h * .6, x + .2, -h); ctx.closePath(); ctx.fill(); }      /* deux crocs du bas, qui remontent devant le museau */
  ctx.restore();
  if (ouvre > .05) { f([[1.2, .5], [9.2, .2], [9, .9 + ouvre * 3.4], [1.4, 1.6]], "#2a0a0e"); if (ouvre > .3) { trait([[7, .9 + ouvre], [11.4, 1 + ouvre * 1.4]], "#c83a44", .4); trait([[11.4, 1 + ouvre * 1.4], [12.6, .3 + ouvre * 1.4]], "#c83a44", .3); trait([[11.4, 1 + ouvre * 1.4], [12.6, 1.8 + ouvre * 1.4]], "#c83a44", .3); } }
  const gh = ctx.createLinearGradient(0, -3.4, 0, 1); gh.addColorStop(0, C.clair); gh.addColorStop(1, C.sombre);
  f([[-1.6, -2.4], [2, -3.4, 5.5, -2.6], [8.4, -2, 10.4, -1.2], [11.2, -.5, 10.4, .4], [6, .9, 1, 1], [-1.8, 1.2, -1.6, -2.4]], gh);
  ctx.fillStyle = "#f4f2ea"; for (const x of [2.6, 3.8, 6.4, 9.2]) { ctx.beginPath(); ctx.moveTo(x, .55); ctx.lineTo(x + .45, .55); ctx.lineTo(x + .22, 1.5); ctx.closePath(); ctx.fill(); }      /* les dents */
  for (const [x, h] of [[4.6, 4.2], [7.6, 3.4]]) {      /* les grands crocs, longs et recourbés, qui dépassent même gueule fermée */
    ctx.fillStyle = "#f4f2ea"; ctx.beginPath(); ctx.moveTo(x, .5); ctx.lineTo(x + 1.1, .5); ctx.quadraticCurveTo(x + 1, .5 + h * .6, x + .3, .5 + h); ctx.quadraticCurveTo(x + .2, .5 + h * .5, x, .5); ctx.fill();
    ctx.strokeStyle = "rgba(60,50,40,.5)"; ctx.lineWidth = .15; ctx.stroke(); }
  trait([[1, .7], [6, .65, 10.2, .2]], C.contour, .3);
  ctx.fillStyle = "#081014"; ctx.beginPath(); ctx.ellipse(9.8, -1, .4, .22, -.3, 0, Math.PI * 2); ctx.fill();      /* la narine */
  const gl = ctx.createRadialGradient(3.2, -1.5, .2, 3.2, -1.5, 4 + 2 * g); gl.addColorStop(0, `rgba(220,245,255,${.7 + .2 * Math.sin(t / 5)})`); gl.addColorStop(1, "rgba(220,245,255,0)"); ctx.fillStyle = gl; rond(3.2, -1.5, 4 + 2 * g);      /* l'œil qui luit dans la tempête */
  ctx.fillStyle = C.oeil; ctx.beginPath(); ctx.ellipse(3.2, -1.45, 1.1, .7, -.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0a1418"; ctx.beginPath(); ctx.ellipse(3.3, -1.45, .22, .62, 0, 0, Math.PI * 2); ctx.fill();
  f([[1.4, -2.1], [3.2, -3.4, 5.2, -2.3], [3.2, -2.6, 1.4, -2.1]], C.contour);      /* l'arcade, sévère */
  ctx.restore();
  ctx.restore();
}
function decorTraversee(P, t, av) {
  /* la pleine mer, peinte comme les fjords du jeu (sans parois : les chaînes au loin), fondue du jour au soir puis à la
     nuit aux aurores ; elle défile derrière le drakkar, vite au début, puis tout ralentit jusqu'à l'arrêt, quand la
     falaise de la pierre runique est entrée par la droite, à sa place exacte */
  /* av : pendant une avancée (après une manœuvre juste), la même scène, au début du voyage (le jour), à la distance déjà parcourue */
  const u = av ? 0 : Math.max(0, (P.fin - FIN_MER.cote) / (FIN_MER.total - FIN_MER.cote)), vit = av ? av.vit : 1 - u;
  const DEF = 220, x = (P.travX || 0) + (av && av.dx || 0) + (av ? 0 : DEF * (1 - (1 - u) * (1 - u)));      // la distance parcourue ; vitesse ∝ (1 − u), nulle à l'arrivée
  const HZ = 132, base = { horizon: HZ, neige: .7, foret: false, graine: 2, parois: 0 };
  /* g : la tempête, qui grossit d'un déplacement à l'autre (mer plus forte, brume, pluie), puis se calme à l'approche du fjord */
  const g = av ? (av.calme ? 0 : Math.min(1, (P.travX || 0) / 175)) : 1 - lisse(Math.max(0, Math.min(1, (u - .4) / .3)));
  const fondu = (a, b) => lisse(Math.max(0, Math.min(1, (u - a) / (b - a))));
  const scenes = [
    [1, () => fjordDefile("trav-jour", { ...base, moment: "jour" }, t, x * .5), "jour"],
    [fondu(.1, .35), () => fjordDefile("trav-soir", { ...base, moment: "aube" }, t, x * .5), "aube"],
    [fondu(.38, .6), () => fjordDefile("trav-nuit", { ...base, moment: "nuit" }, t, x * .5, () => aurore(t, 4, 50, 1.1)), "nuit"]];
  let moment = "jour", k0 = 0;
  scenes.forEach(([a], k) => { if (a >= 1) k0 = k; });      /* un décor entièrement recouvert n'est pas dessiné */
  for (const [a, dessine, m] of scenes.slice(k0)) { if (a <= 0) continue; ctx.globalAlpha = a; dessine(); if (a > .5) moment = m; }
  ctx.globalAlpha = 1;
  // la falaise de la pierre runique (peinte une fois) : elle entre par la droite et s'arrête à sa place
  if (u > .55) {
    const fal = fondPeint("trav-falaise", () => falaiseNord([[186, 150], [188, 96], [192, 40], [206, 14], [216, 0], [240, 0], [240, 150]], "nuit", 7));
    const dx = 140 * Math.pow((1 - u) / .45, 2);
    ctx.save(); ctx.globalAlpha = fondu(.55, .7); ctx.drawImage(fal, dx, 0, L, H);
    ctx.translate(0, 2 * HZ + 36); ctx.scale(1, -1); ctx.globalAlpha *= .22; ctx.drawImage(fal, dx, 0, L, H); ctx.restore();      // son reflet
  }
  eauVivante(HZ, H, t, moment); brumeVivante(HZ, t, moment, .16);
  if (u > .55) promontoireRunes(140 * Math.pow((1 - u) / .45, 2), fondu(.55, .7), t);
  // des rides sur l'eau qui filent vers l'arrière : plus vite au premier plan (la profondeur)
  for (let k = 0; k < 26; k++) {
    const v = bruit(k + 61), y = HZ + 3 + (H - HZ - 3) * v * v, prof = .25 + v * 1.1, l = 3 + v * 9;
    const px = ((bruit(k + 67) * (L + 40) - x * prof * 1.6) % (L + 40) + L + 40) % (L + 40) - 20;
    ctx.fillStyle = `rgba(230,242,255,${(.1 + .22 * v) * (.35 + .65 * vit)})`; ctx.fillRect(px, y, l, .35 + v * .35);
  }
  // la houle : de longues bandes sombres et claires qui roulent vers l'arrière, plus hautes à mesure que la tempête grossit
  for (let k = 0; k < 9; k++) {
    const v = (k + .5) / 9, y0 = HZ + 2 + (H - HZ) * v * v, amp = (1 + 5 * g) * (.3 + v), lg = 30 + 40 * v, dx = x * (.25 + v * 1.1) * 1.6 + t * .4 * (.3 + v);
    ctx.fillStyle = k % 2 ? `rgba(10,30,44,${.18 + .25 * g})` : `rgba(150,190,200,${.06 + .1 * g})`;
    ctx.beginPath(); ctx.moveTo(0, y0 + 8);
    for (let px = 0; px <= L; px += 4) ctx.lineTo(px, y0 - amp * Math.max(0, Math.sin((px + dx) / lg * Math.PI * 2)) ** 1.5);
    ctx.lineTo(L, y0 + 8); ctx.closePath(); ctx.fill();
  }
  // la mer agitée : des crêtes d'écume qui se forment et se brisent, plus grandes au premier plan ; elles filent vers l'arrière
  for (let k = 0; k < 40 + Math.round(60 * g); k++) {
    const v = bruit(k + 161), y = HZ + 4 + (H - HZ - 4) * v * v, prof = .25 + v * 1.1, l = (2 + v * 10) * (1 + g * .8), cyc = 50 + bruit(k + 3) * 40, vie = (t / cyc + bruit(k + 5)) % 1;
    const px = ((bruit(k + 167) * (L + 40) - x * prof * 1.6 - t * .3 * prof) % (L + 40) + L + 40) % (L + 40) - 20, a = Math.sin(vie * Math.PI);
    ctx.strokeStyle = `rgba(235,248,250,${(.25 + .45 * v) * a})`; ctx.lineWidth = .4 + v * .6; ctx.beginPath(); ctx.moveTo(px - l / 2, y + .6); ctx.quadraticCurveTo(px, y - .8 - v * 1.6 * a, px + l / 2, y + .6); ctx.stroke();
  }
  // la brume de la tempête : le lointain disparaît, de plus en plus
  if (g > 0) { const gb = ctx.createLinearGradient(0, 40, 0, H); gb.addColorStop(0, `rgba(120,135,150,${.75 * g})`); gb.addColorStop(.55, `rgba(110,128,142,${.6 * g})`); gb.addColorStop(1, `rgba(90,110,125,${.2 * g})`); ctx.fillStyle = gb; ctx.fillRect(0, 0, L, H); }
  // Jörmungandr nage à côté du drakkar, un peu en arrière : ses anneaux crèvent la houle, sa tête dressée devant
  { const vis = av ? 1 : 1 - lisse(Math.max(0, Math.min(1, (u - .3) / .2))); if (vis > 0 && !(av && av.calme)) jormCote(t, vis, HZ, g, av && av.attaque || 0, av && av.tAtk || 0); }      /* au départ, la mer est calme : le serpent dort encore */
  // le drakkar, le crapaud à bord : il tangue fort sur la houle
  const bx = 92 + 16 * lisse(u), at = av && av.attaque || 0, houle = Math.sin(t / 11) * (2.4 + 2.6 * g) * (.5 + vit * .5) + Math.sin(t / 2.5) * 1.5 * at, tang = Math.sin(t / 13 + 1) * (.06 + .07 * g) * (.4 + vit * .6) + Math.sin(t / 3) * .08 * at;
  ctx.save(); ctx.translate(bx, 156 + houle); ctx.rotate(tang); ctx.translate(-bx, -(156 + houle));
  { const rl = .02 + .02 * vit;      /* le crapaud debout sur le promontoire de la poupe, avec le même roulis que le drakkar */
    ctx.save(); ctx.translate(bx, 156 + houle); ctx.rotate(Math.sin(t / 16) * rl); ctx.scale(1.35, 1.35);
    // le promontoire de la poupe : une petite plate-forme de planches, sur deux montants, d'où le crapaud tient la barre
    ctx.fillStyle = "#6a4222"; ctx.fillRect(-24, -9, 11, 6); ctx.fillStyle = "#8a5a30"; ctx.fillRect(-24, -9, 11, .4);      /* le pont de la poupe, DERRIÈRE la coque : on n'en voit que le dessus, au ras du bord */
    trait([[-14.6, -8.8], [-12.6, -12]], "#3a2616", .55);      /* la barre, qu'il tient */
    ctx.restore();
    drakkar(bx, 156 + houle, 1.35, t, { rames: 8, gonfle: .35 + .6 * vit, roulis: rl });
    ctx.save(); ctx.translate(bx, 156 + houle); ctx.rotate(Math.sin(t / 16) * rl); ctx.translate(-bx, -(156 + houle));
    dessinerCrapaud({ x: bx - 18.5 * 1.35 - HW / 2, y: 156 + houle - 9 * 1.35 - HH, auSol: true, dir: 1, vx: 0, vy: 0, taille: .6 }, t); ctx.restore(); }
  ctx.restore();
  // l'écume : à l'étrave, et le sillage qui s'étire derrière la poupe
  { ctx.strokeStyle = `rgba(235,248,255,${.55 * vit})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(bx + 26, 156 + houle * .5); ctx.quadraticCurveTo(bx + 30, 154 + houle * .5 - vit, bx + 33, 157 + houle * .5); ctx.stroke(); }      /* la vague d'étrave, à la proue (plus de bulles : on aurait dit un moteur) */
  for (let k = 0; k < 12; k++) { const d = (t * (1 + 3 * vit) + k * 11) % 120, a = vit * (1 - d / 120); trait([[bx - 26 - d, 158 + d * .04], [bx - 30 - d, 158 + d * .06]], `rgba(225,240,255,${.45 * a})`, .6); }
  // la perte des points, vue de côté : les pièces d'argent s'échappent du drakkar et filent dans la gueule de Jörmungandr
  if (av && av.tAtk != null) {
    const n = Math.min(6, (niv && niv.pointFaux) ?? POINT_FAUX), x0 = bx - 4, y0 = 140 + houle, x1 = 150, y1 = 80;
    for (let k = 0; k < n; k++) {
      const v = (av.tAtk - 22 - k * 7) / 30; if (v <= 0 || v >= 1) continue;
      const e = v * v * (3 - 2 * v), mx = (x0 + x1) / 2 - 10, my = Math.min(y0, y1) - 34, px = (1 - e) ** 2 * x0 + 2 * e * (1 - e) * mx + e * e * x1, py = (1 - e) ** 2 * y0 + 2 * e * (1 - e) * my + e * e * y1, r = 4 * (v < .85 ? 1 : (1 - v) / .15);
      ctx.save(); ctx.translate(px, py); ctx.scale(.6 + .4 * Math.cos(v * 9), 1);      /* la pièce tourne sur elle-même */
      ctx.fillStyle = "#8a96a0"; rond(0, 0, r + .4); ctx.fillStyle = "#e4eaef"; rond(0, 0, r); ctx.fillStyle = "#6a7680"; ctx.font = `${r * 1.5}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ᚠ", 0, .2);
      ctx.restore();
    }
  }
  // la pluie qui fouette en biais, et le ciel qui s'assombrit
  if (g > 0) {
    ctx.fillStyle = `rgba(20,30,40,${.3 * g})`; ctx.fillRect(0, 0, L, H);
    ctx.strokeStyle = `rgba(210,225,235,${.4 * g})`; ctx.lineWidth = .4; ctx.beginPath();
    for (let k = 0; k < Math.round(110 * g); k++) { const rx = ((bruit(k + 900) * (L + 60) - t * 4.5) % (L + 60) + L + 60) % (L + 60) - 30, ry = (bruit(k + 901) * H + t * 7) % H; ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 7); }
    ctx.stroke();
    // les éclairs : une zébrure blanche qui tombe du ciel, et un flash qui éclaire la scène ; plus fréquents quand la tempête grossit
    const per = Math.round(240 - 150 * g), n = Math.floor(t / per), c = t % per;
    if (g > .15 && c < 14) {
      const fl = (c < 3 ? .45 : c < 6 ? .1 : c < 9 ? .3 : 0) * g; ctx.fillStyle = `rgba(235,240,255,${fl})`; ctx.fillRect(0, 0, L, H);
      if (c < 10) {
        let ex = 20 + bruit(n * 7 + 1) * 200, ey = 0; const pts = [[ex, ey]];
        while (ey < HZ - 4) { ey += 6 + bruit(n * 7 + ey) * 8; ex += (bruit(n * 13 + ey) - .5) * 14; pts.push([ex, Math.min(ey, HZ - 4)]); }
        ctx.save(); ctx.shadowColor = "rgba(200,220,255,.9)"; ctx.shadowBlur = 6 * echelle;
        trait(pts, `rgba(250,252,255,${c < 6 ? .95 : .5})`, 1.1);
        const k0 = 2 + Math.floor(bruit(n + 3) * 2); if (pts[k0]) { const [bx0, by0] = pts[k0]; trait([[bx0, by0], [bx0 + 9, by0 + 10], [bx0 + 7, by0 + 18]], `rgba(250,252,255,${c < 6 ? .7 : .3})`, .6); }      /* une branche */
        ctx.restore();
      }
    }
  }
}
// Jörmungandr, vu de dessus : il tourne lentement autour du drakkar, hors de la rose des vents ; son corps passe sous l'eau
// (une ombre sombre) et ses anneaux crèvent la surface dans l'écume. Après une erreur (P.menace), sa tête se dresse
// hors de l'eau, gueule ouverte, tournée vers le drakkar
// il ARRIVE : il nage en ligne droite depuis le large, puis prend sa ronde autour du drakkar (de nouveau après chaque plongée)
const JORM = { n: 44, rx: 96, ry: 80, ecart: 6.7, vitesse: .7, loin: 70, menace: 100 };
function corpsJorm(P, t) {
  const R = ROSE, pts = [], f0 = P.jormF0 || 0, gs = tempeteMer(P), rx = JORM.rx - 10 * gs, ry = JORM.ry - 6 * gs, tete = ((P.tj || 0) - (P.jormT0 || 0)) * JORM.vitesse - JORM.loin;      /* tete : le chemin parcouru sur le cercle (négatif : il est encore en route) */
  const ell = f => [R.x + rx * Math.cos(f), R.y + ry * Math.sin(f)];      /* il resserre sa ronde quand la tempête grossit */
  const [ex, ey] = ell(f0), tl = Math.hypot(rx * Math.sin(f0), ry * Math.cos(f0)), tx = -rx * Math.sin(f0) / tl, ty = ry * Math.cos(f0) / tl;      /* l'entrée sur le cercle, et la direction d'où il vient */
  for (let i = 0; i < JORM.n; i++) {
    const u = tete - i * JORM.ecart, o = 3.5 * Math.sin(i * .6 - t / 10);
    if (u >= 0) { const f = f0 + u / 88, c = Math.cos(f), sn = Math.sin(f), nl = Math.hypot(ry * c, rx * sn) || 1, [x, y] = ell(f); pts.push([x + o * ry * c / nl, y + o * rx * sn / nl]); }      /* sur sa ronde (ondulation selon la normale) */
    else pts.push([ex + tx * u - ty * o, ey + ty * u + tx * o]);      /* encore en route, en ligne droite vers l'entrée */
  }
  return pts;
}
const forceMenace = P => P.menace > 0 ? Math.min(1, (JORM.menace - P.menace) / 12, P.menace / 18) : 0;
function serpentMer(P, t) {
  const pts = corpsJorm(P, t), N = pts.length, ep = i => 3.4 * Math.min(1, .25 + (N - 1 - i) / 7);
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round";
  // sous l'eau : une longue ombre sombre
  ctx.strokeStyle = "rgba(6,24,30,.3)";
  for (const [i0, i1, w] of [[0, N - 7, 1], [N - 8, N - 3, .7], [N - 4, N - 1, .4]]) { ctx.lineWidth = ep(0) * 2.4 * w; ctx.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? ctx.moveTo(...pts[i]) : ctx.lineTo(...pts[i]); ctx.stroke(); }      /* d'un seul trait, en trois morceaux pour effiler la queue */
  // les anneaux qui sortent de l'eau : une crête qui glisse le long du corps
  const hors = i => Math.sin(i * .42 - t / 14) > .45 && i > 3;
  for (let i = 1; i < N; i++) if (hors(i) && hors(i - 1)) {
    const w = ep(i);
    ctx.strokeStyle = JORM_C.contour; ctx.lineWidth = w * 2.2; ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke();
    ctx.strokeStyle = JORM_C.dos; ctx.lineWidth = w * 1.8; ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke();
    ctx.strokeStyle = JORM_C.reflet; ctx.lineWidth = w * .5; ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke();
    ctx.fillStyle = JORM_C.epine; rond((pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2, w * .4);      /* les épines du dos, vues d'en haut */
  }
  ctx.restore();
  // la tête : sous l'eau d'habitude (une ombre), dressée hors de l'eau après une erreur
  const k = forceMenace(P), [hx, hy] = pts[0], [nx, ny] = pts[2], bx = ROSE.x + P.dx, by = ROSE.y + P.dy;
  const aNage = Math.atan2(hy - ny, hx - nx), aBateau = Math.atan2(by - hy, bx - hx);
  let da = aBateau - aNage; da = Math.atan2(Math.sin(da), Math.cos(da));
  teteJorm(hx + (bx - hx) * .3 * k, hy + (by - hy) * .3 * k, aNage + da * k, k, t);
}
function teteJorm(x, y, a, k, t) {
  const s = 1.7 + 2 * k, ouvre = k * (.7 + .3 * Math.sin(t / 4));      /* à l'erreur, il fond sur le drakkar, énorme, gueule grande ouverte */
  ctx.save(); ctx.translate(x, y);
  if (k > .02) {      /* l'ombre portée sur l'eau, d'autant plus loin qu'il se dresse haut ; l'écume autour du cou */
    ctx.fillStyle = `rgba(4,18,24,${.35 * k})`; ctx.beginPath(); ctx.ellipse(6 * k, 7 * k, 7 * s / 1.5, 4.5 * s / 1.5, a, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(240,252,255,${.8 * k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 5 + 3 * Math.sin(t / 3), 0, Math.PI * 2); ctx.stroke();
    for (let n = 0; n < 10; n++) { const b = n / 10 * Math.PI * 2 + t / 9, d = 7 + 4 * bruit(n + Math.floor(t / 6)); ctx.fillStyle = `rgba(240,252,255,${.7 * k})`; rond(Math.cos(b) * d, Math.sin(b) * d, .7 + bruit(n) * .6); }
  }
  ctx.rotate(a); ctx.scale(s, s); ctx.globalAlpha = .5 + .5 * k;
  const f = (p, c) => { ctx.fillStyle = c; ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = JORM_C.sombre; ctx.beginPath(); ctx.moveTo(-3.5, -2.4); ctx.quadraticCurveTo(1.5, -4.2, 5.8, -2.5); ctx.quadraticCurveTo(9.6, -1.1, 9.6, 0); ctx.quadraticCurveTo(9.6, 1.1, 5.8, 2.5); ctx.quadraticCurveTo(1.5, 4.2, -3.5, 2.4); ctx.closePath(); ctx.fill();      /* le crâne, en coin arrondi */
  ctx.strokeStyle = JORM_C.contour; ctx.lineWidth = .35; ctx.stroke();
  if (ouvre > .05) {      /* la gueule ouverte : l'intérieur rouge à l'avant, les crocs, la langue fourchue */
    const o = ouvre;
    f([[3.6, 0], [6.4, -1.4 - o * 1.2], [9.4 + o, -1 - o], [10 + o * 1.4, 0], [9.4 + o, 1 + o], [6.4, 1.4 + o * 1.2]], "#4a0c12");
    ctx.fillStyle = "#f2efe2"; for (const sg of [-1, 1]) for (const [x0, l] of [[8.4, 2.4], [6.8, 1.6], [5.4, 1.2]]) { ctx.beginPath(); ctx.moveTo(x0 + o, sg * (.9 + o * .9 * x0 / 9)); ctx.lineTo(x0 + .7 + o, sg * (.8 + o * .9 * x0 / 9)); ctx.lineTo(x0 + .5 + o * 1.2 + l * .4, sg * (.9 + o * .9 * x0 / 9 - l * .5)); ctx.closePath(); ctx.fill(); }      /* les crocs, des deux côtés de la gueule */
    trait([[7, 0], [12 + o * 2, 0]], "#d8404a", .45); trait([[12 + o * 2, 0], [13 + o * 2, -.8]], "#d8404a", .35); trait([[12 + o * 2, 0], [13 + o * 2, .8]], "#d8404a", .35);
  }
  ctx.fillStyle = "#f2efe2"; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(6.6, sg * 1.8); ctx.lineTo(7.6, sg * 1.6); ctx.lineTo(8.4, sg * 3); ctx.closePath(); ctx.fill(); }      /* deux crocs qui dépassent du museau */
  ctx.fillStyle = JORM_C.dos; ctx.beginPath(); ctx.ellipse(1, 0, 3.6, 2.3, 0, 0, Math.PI * 2); ctx.fill();      /* le dessus du crâne, plus clair */
  ctx.strokeStyle = JORM_C.reflet; ctx.lineWidth = .3; ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(5, 0); ctx.stroke();
  for (const sg of [-1, 1]) poly([[-1.5, sg * 2.2], [-4.6, sg * 3.6], [-.4, sg * 2.8]], JORM_C.epine);      /* les épines derrière le crâne */      /* l'arête du crâne */
  for (const sg of [-1, 1]) { ctx.fillStyle = JORM_C.oeil; ctx.beginPath(); ctx.ellipse(1.6, sg * 2.5, 1, .6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#0a1418"; ctx.beginPath(); ctx.ellipse(1.7, sg * 2.5, .5, .18, 0, 0, Math.PI * 2); ctx.fill(); }      /* les yeux d'or, pupille fendue */
  ctx.restore();
}
// la mer agitée, vue de dessus : une eau sombre et verte, de grandes houles qui roulent, des crêtes d'écume qui se brisent,
// des embruns ; de temps en temps, un éclair blanchit la mer
const tempeteMer = P => Math.min(1, (P.travX || 0) / 175);      /* la même tempête que dans la vue de côté */
function merAgitee(P, t, mod) {
  const g = tempeteMer(P);
  ctx.fillStyle = degrade(0, H, "#4f86a3", "#1d4258"); ctx.fillRect(0, 0, L, H);      /* la même eau que dans la vue de côté (la mer de jour) */
  // les houles : de larges bandes ondulées, plus claires sur leur dos, qui roulent vers le bas à droite
  for (let k = -1; k < 14; k++) {
    const y0 = mod(k * 15 + t * .25 - P.merY, 15 * 14) - 15;
    ctx.fillStyle = k % 2 ? "rgba(168,202,219,.16)" : "rgba(10,34,52,.22)";
    ctx.beginPath(); ctx.moveTo(-5, y0);
    for (let x = -5; x <= L + 5; x += 6) ctx.lineTo(x, y0 + 4 * Math.sin((x + P.merX) / 23 + k * 1.3 + t / 40) + 2 * Math.sin((x + P.merX) / 9 + k));
    for (let x = L + 5; x >= -5; x -= 6) ctx.lineTo(x, y0 + 8 + 4 * Math.sin((x + P.merX) / 23 + k * 1.3 + t / 40 + .4) + 2 * Math.sin((x + P.merX) / 11 + k));
    ctx.closePath(); ctx.fill();
  }
  // les crêtes d'écume : elles se forment, se brisent et s'effacent, puis renaissent ailleurs
  for (let k = 0; k < 70 + Math.round(90 * g); k++) {
    const vie = (t / (60 + bruit(k + 3) * 50) + bruit(k + 5)) % 1, gen = Math.floor(t / (60 + bruit(k + 3) * 50) + bruit(k + 5));
    const x = mod(bruit(k + gen * 13) * (L + 40) + t * .35 - P.merX, L + 40) - 20, y = mod(bruit(k + 7 + gen * 17) * (H + 20) + t * .2 - P.merY, H + 20) - 10;
    const a = Math.sin(vie * Math.PI), l = 5 + bruit(k + 11) * 8;
    ctx.strokeStyle = `rgba(225,245,245,${.55 * a})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x - l / 2, y + 1); ctx.quadraticCurveTo(x, y - 1.5 - a, x + l / 2, y + 1); ctx.stroke();
    ctx.fillStyle = `rgba(225,245,245,${.35 * a})`; for (let j = 0; j < 4; j++) rond(x - l / 2 + bruit(k + j) * l, y + 1.5 + bruit(k + j + 4) * 2 * vie, .4 + bruit(k + j + 8) * .4);      /* l'écume qui s'étale derrière */
  }
  // les embruns que le vent arrache
  ctx.fillStyle = "rgba(220,240,245,.25)"; for (let k = 0; k < 40; k++) rond(mod(bruit(k + 70) * L + t * 1.6, L), mod(bruit(k + 71) * H + t * .9, H), .35);
  // la brume de la tempête, qui blanchit la mer à mesure qu'elle grossit, et des nappes qui passent
  if (g > 0) {
    ctx.fillStyle = `rgba(115,130,145,${.55 * g})`; ctx.fillRect(0, 0, L, H); ctx.fillStyle = `rgba(20,30,40,${.3 * g})`; ctx.fillRect(0, 0, L, H);      /* la même brume et le même ciel sombre que de côté */
    for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(215,225,232,${.16 * g})`; ovale(mod(bruit(k + 950) * L + t * .5, L + 120) - 60, bruit(k + 951) * H, 50 + bruit(k + 952) * 40, 14 + bruit(k + 953) * 10); }
  }
}
function pluieMer(P, t) {      /* la pluie, vue d'en haut : des gouttes qui frappent l'eau en petits cercles */
  const g = tempeteMer(P); if (g <= 0) return;
  for (let k = 0; k < Math.round(70 * g); k++) { const vie = (t / 18 + bruit(k + 960)) % 1, gen = Math.floor(t / 18 + bruit(k + 960)); const x = bruit(k + gen * 7 + 961) * L, y = bruit(k + gen * 5 + 962) * H;
    ctx.strokeStyle = `rgba(225,235,242,${.5 * g * (1 - vie)})`; ctx.lineWidth = .3; ctx.beginPath(); ctx.ellipse(x, y, .5 + vie * 2.2, .4 + vie * 1.6, 0, 0, Math.PI * 2); ctx.stroke(); }
}
function eclairMer(t) {      /* un éclair, de temps en temps : la mer blanchit un instant (plus souvent quand la tempête grossit) */
  const g = niv && niv.sorte === "mer" ? tempeteMer(P) : 0, per = Math.round(330 - 200 * g), c = t % per; if (c > 14) return;
  ctx.fillStyle = `rgba(230,240,255,${(c < 3 ? .22 : c < 6 ? .05 : c < 9 ? .16 : 0) * (1 - c / 14)})`; ctx.fillRect(0, 0, L, H);
}
function decorMer(P, t) {
  if (P.fin > FIN_MER.cote) { decorTraversee(P, t); if (P.fin < FIN_MER.cote + 20) { ctx.fillStyle = `rgba(250,248,240,${1 - (P.fin - FIN_MER.cote) / 20})`; ctx.fillRect(0, 0, L, H); } return; }
  const mod = (v, m) => ((v % m) + m) % m;
  merAgitee(P, t, mod);
  // des îlots et des écueils, au loin : ils défilent quand le drakkar avance
  for (let k = 0; k < 14; k++) {
    const x = mod(bruit(k + 31) * 520 - P.merX, 520) - 140, y = mod(bruit(k + 37) * 420 - P.merY, 420) - 120, r = 5 + bruit(k + 41) * 9;
    if (x < -30 || x > L + 30 || y < -30 || y > H + 30 || Math.hypot(x - ROSE.x, (y - ROSE.y) * 1.2) < ROSE.r + r + 6) continue;
    ctx.strokeStyle = `rgba(230,245,255,${.35 + .15 * Math.sin(t / 9 + k)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#5d6a52"; ovale(x, y, r, r * .75); ctx.fillStyle = "#7a8468"; ovale(x - r * .2, y - r * .15, r * .6, r * .4); ctx.fillStyle = NEIGE; ovale(x - r * .2, y - r * .25, r * .3, r * .18);
  }
  if ((P.plonge || 0) < .99) { ctx.save(); ctx.globalAlpha = 1 - (P.plonge || 0); serpentMer(P, t); ctx.restore(); }      // Jörmungandr tourne autour du drakkar (sauf quand il a plongé)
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
  if (P.vague > 0) { const u = 1 - P.vague / 40, bx = R.x + P.dx + Math.sin(a) * 34, by = R.y + P.dy - Math.cos(a) * 34;
    for (let k = 0; k < 16; k++) { const b = a - Math.PI / 2 + (k / 15 - .5) * 2.4, d = 4 + u * 16 * (.6 + .4 * bruit(k)); ctx.fillStyle = `rgba(240,250,255,${.8 * (1 - u)})`; rond(bx + Math.cos(b) * d, by + Math.sin(b) * d, 1.2 + bruit(k + 3) * 1.4); }
    ctx.strokeStyle = `rgba(240,250,255,${.7 * (1 - u)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bx, by, 6 + u * 18, a - Math.PI / 2 - 1.1, a - Math.PI / 2 + 1.1); ctx.stroke(); }
  pluieMer(P, t); eclairMer(t);
  // la pierre de soleil de Leif, en bas à droite : elle brille quand le cap est juste
  ctx.fillStyle = "rgba(22,19,15,.6)"; rond(222, 162, 12);
  ctx.fillStyle = `rgba(230,240,255,${.5 + .3 * Math.sin(t / 10) + P.eclat / 40})`; ovale(222, 162, 7, 5, .5);
  if (P.eclat > 0) eclats(222, 162, t, 12, 10);
  // une île et des phoques, au loin, à la fin
  if (P.fin) { ctx.globalAlpha = Math.min(1, P.fin / 60); ctx.fillStyle = "#5d6a52"; ovale(30, 30, 18, 8); ctx.fillStyle = NEIGE; ovale(30, 28, 8, 3); ctx.globalAlpha = 1; }
  // pendant une avancée : la vue de côté, la même que la traversée finale (fondu à l'entrée et à la sortie)
  if (P.intro > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, P.intro / FONDU_COTE); decorTraversee(P, t, { vit: 1, calme: true, dx: -P.intro * 1 }); ctx.restore(); }      /* le départ : de côté, mer calme, puis fondu vers la vue d'en haut */
  if (P.menace > 0) { const c = Math.min(1, (JORM.menace - P.menace) / FONDU_COTE, P.menace / FONDU_COTE); ctx.save(); ctx.globalAlpha = c; decorTraversee(P, t, { vit: .25, attaque: 1, tAtk: JORM.menace - P.menace }); ctx.restore(); }      /* l'erreur : on bascule de côté, Jörmungandr attaque gueule ouverte */
  if (P.avance > 0) { const c = Math.min(1, (AVANCE - P.avance) / FONDU_COTE, P.avance / FONDU_COTE); if (c > 0) { ctx.save(); ctx.globalAlpha = c; decorTraversee(P, t, { vit: Math.min(1, Math.sin(P.avance / AVANCE * Math.PI) * 1.6) }); ctx.restore(); } }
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
const PORTE_RUNES = { x: 202, y: 70, w: 14, h: 96 };      /* jusqu'au sol du crapaud (166) */
// les blocs taillés de la porte (x0, y0, x1, y1), et le moment où chacun s'effondre
const BLOCS_PORTE = [[200, 60, 213, 92], [213, 60, 236, 92], [200, 92, 222, 111], [222, 92, 236, 111], [200, 111, 210, 130], [210, 111, 236, 130], [200, 130, 220, 150], [220, 130, 236, 150]];
const RETARD_BLOCS = [.05, 0, .15, .1, .25, .3, .42, .38];
// le grand frêne Yggdrasil, la nuit : un tronc énorme et noueux, ses grandes branches qui couvrent le ciel, ses racines
// qui plongent dans le sol ; un liseré vert d'aurore sur ses bords, de la mousse, quelques bouquets de feuilles
function grandFrene(x, sol, t) {
  const brun = "#2c2620", brunC = "#3d342b";
  // les grandes branches : elles partent du haut du tronc et s'étalent jusqu'aux bords du ciel
  const branche = (x0, y0, x1, y1, x2, y2, e0, e1) => { const n = 14; ctx.fillStyle = brun; ctx.beginPath();
    const P2 = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * y2];
    const gauche = [], droite = []; for (let k = 0; k <= n; k++) { const u = k / n, [px, py] = P2(u), [qx, qy] = P2(Math.min(1, u + .01)), a = Math.atan2(qy - py, qx - px) + Math.PI / 2, e = e0 + (e1 - e0) * u; gauche.push([px + Math.cos(a) * e, py + Math.sin(a) * e]); droite.push([px - Math.cos(a) * e, py - Math.sin(a) * e]); }
    [...gauche, ...droite.reverse()].forEach(([px, py], k) => k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fill(); };
  for (const [x1, y1, x2, y2, e] of [[60, 20, -10, 6, 5], [150, 18, 250, 8, 5], [80, 6, 30, -10, 3.4], [136, 4, 190, -10, 3.4], [92, 40, 40, 34, 3], [126, 38, 176, 30, 3], [104, 4, 96, -10, 3]]) branche(x, 56, x + (x1 - 108), y1, x + (x2 - 108), y2, e, .8);
  for (const [bx, by, a] of [[40, 10, -.4], [70, 2, .2], [150, 0, -.2], [190, 6, .4], [20, 22, 0], [214, 16, 0]]) for (let k = 0; k < 3; k++) trait([[bx, by], [bx + Math.cos(a + k - 1) * 12, by - 6 + k * 3]], brun, .9);
  // le tronc, noueux, avec ses sillons
  ctx.fillStyle = degrade(40, sol, brunC, brun, "#221d18"); ctx.beginPath(); ctx.moveTo(x - 22, sol); ctx.quadraticCurveTo(x - 12, sol - 30, x - 15, sol - 60); ctx.quadraticCurveTo(x - 18, sol - 85, x - 12, sol - 104); ctx.lineTo(x + 12, sol - 104); ctx.quadraticCurveTo(x + 18, sol - 85, x + 15, sol - 60); ctx.quadraticCurveTo(x + 12, sol - 30, x + 22, sol); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .7; for (let k = 0; k < 6; k++) { const dx = -9 + k * 3.6; ctx.beginPath(); ctx.moveTo(x + dx, sol - 100); ctx.quadraticCurveTo(x + dx + Math.sin(k) * 4, sol - 50, x + dx * 1.4, sol - 2); ctx.stroke(); }
  for (const [dx, dy, r] of [[-6, -70, 3], [7, -44, 2.4], [-3, -30, 2]]) { ctx.fillStyle = "#1a1612"; ovale(x + dx, sol + dy, r, r * 1.3); ctx.strokeStyle = brunC; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(x + dx, sol + dy, r + .8, r * 1.3 + .8, 0, 0, 7); ctx.stroke(); }      // les nœuds
  // les racines qui plongent dans le sol
  for (const [dx, ex, h] of [[-18, -44, 6], [-10, -30, 4], [14, 40, 6], [20, 60, 5]]) { ctx.fillStyle = brun; ctx.beginPath(); ctx.moveTo(x + dx - 3, sol - h); ctx.quadraticCurveTo(x + (dx + ex) / 2, sol - h * .7, x + ex, sol + 1); ctx.lineTo(x + dx + 3, sol + 1); ctx.closePath(); ctx.fill(); }
  // le liseré vert de l'aurore sur un bord du tronc, la mousse, quelques bouquets de feuilles
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(120,255,190,${.18 + .06 * Math.sin(t / 40)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 12, sol - 104); ctx.quadraticCurveTo(x + 18, sol - 85, x + 15, sol - 60); ctx.quadraticCurveTo(x + 12, sol - 30, x + 22, sol); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "rgba(80,120,60,.5)"; for (let k = 0; k < 12; k++) ovale(x - 14 + bruit(k + 80) * 28, sol - 96 + bruit(k + 81) * 90, 1.6 + bruit(k) * 2, .8);
  for (const [lx, ly] of [[22, 12], [52, 0], [74, -4], [146, -2], [176, 4], [206, 14], [-2, 8], [238, 10]]) for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? "rgba(40,70,45,.85)" : "rgba(55,90,55,.85)"; ovale(lx + (bruit(k + lx) - .5) * 10, ly + (bruit(k + ly + 3) - .5) * 6 + 4, 4, 2.4, bruit(k) * 2); }
}
function decorRunes(P, t) {
  fjord("runes-nuit", { moment: "nuit", horizon: 132, neige: .7, foret: true, cascades: [21], graine: 2, sansDroite: true,
    premierPlan: () => falaiseNord([[186, 150], [188, 96], [192, 40], [206, 14], [216, 0], [240, 0], [240, 150]], "nuit", 7) }, t, () => aurore(t, 4, 50, 1.1));
  eauVivante(132, 150, t, "nuit"); brumeVivante(132, t, "nuit", .18);
  grandFrene(108, 150, t);      // Yggdrasil, le grand frêne : Urd vit à son pied
  // la falaise et l'entrée de la caverne, à droite
  ctx.fillStyle = "#120e0b"; ctx.beginPath(); ctx.moveTo(200, 150); ctx.lineTo(200, 78); ctx.quadraticCurveTo(218, 62, 236, 78); ctx.lineTo(236, 150); ctx.closePath(); ctx.fill();
  if (P.porteAff > 0) { const g = ctx.createRadialGradient(222, 130, 2, 222, 130, 40); g.addColorStop(0, `rgba(255,200,110,${.5 * P.porteAff})`); g.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = g; ctx.fillRect(196, 70, 44, 80); }
  // la porte de pierre scellée : elle remplit l'arche de la caverne ; ses cinq runes sont gravées, ternes,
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
  // les cinq cartouches de runes
  for (let k = 0; k < 5; k++) {
    const y = 79 + k * 14, i = P.runesPorte[k], us = TRAITS_RUNES[i].flat().map(p => p[0]), xr = 218 - (Math.min(...us) + Math.max(...us)) / 2 * 8, allumee = P.trouvees.includes(k), neuve = allumee && k === P.trouvees[P.trouvees.length - 1] ? P.eclat / 30 : 0;
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(211.5, y - 1.5, 13, 12); trait([[211.5, y + 10.5], [224.5, y + 10.5], [224.5, y - 1.5]], "rgba(160,175,205,.18)", .35);
    if (allumee) {
      const p = .8 + .2 * Math.sin(t / 8 + k);
      const g = ctx.createRadialGradient(218, y + 4.5, 1, 218, y + 4.5, 11 + 10 * neuve); g.addColorStop(0, `rgba(255,205,100,${.35 * p + .5 * neuve})`); g.addColorStop(1, "rgba(255,205,100,0)"); ctx.fillStyle = g; ctx.fillRect(200, y - 12, 36, 34);
      ctx.save(); ctx.shadowColor = "rgba(255,205,100,.95)"; ctx.shadowBlur = (4 + 6 * neuve) * echelle;
      rune(i, xr, y + 1, 8, `rgba(255,205,100,${p})`, 1.1 + .6 * neuve); rune(i, xr, y + 1, 8, `rgba(255,248,215,${.6 * p})`, .45);
      ctx.restore();
    } else { rune(i, xr + .4, y + 1.5, 8, "rgba(170,185,215,.16)", .9); rune(i, xr, y + 1, 8, "rgba(6,8,14,.75)", 1); }
  }
  };
  // tant qu'elle tient, la porte est entière ; quand les cinq runes sont allumées, ses blocs s'effondrent un à un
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
  placerDieu(figUrd, { secoue: P.secoue ? Math.sin(P.secoue * .5) * 5 * Math.min(1, P.secoue / 12) : 0 }, ...URD_APPUI, 108, 151, .4, t);      // Urd, la Norne, d'après le visuel
}

// ============================================================
//  LA GROTTE DE GLACE : onze stalactites rangées dans l'ordre croissant… sauf une, l'intruse. Le crapaud se place dessous :
//  toutes les autres tombent, seule l'intruse tient (et le protège s'il est bien placé).
// ============================================================
const N_STAL = 10, BOUTS = Array.from({ length: N_STAL + 1 }, (_, k) => 58 + bruit(k * 7 + 3) * 22);
const xRange = k => 22 + k * 19.6;          // 11 places une fois rangées (avec le nombre)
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
const departChute = k => 10 + bruit(k * 5 + 1) * 14;
const piliersGrotte = (G, C) => G.liste.map((v, k) => k).filter(k => k !== G.p && C.t >= departChute(k) + 14).map(k => { const h = (BOUTS[k] - 12) * .45; return { x: xRange(k) - 4.4, y: 151 - h, w: 8.8, h }; });                          // chaque stalactite qui tombe a son petit retard
// dehors : au crépuscule, en haut du torrent gelé ; la cascade gelée cache la grotte. Foncer à droite mène à une fausse
// lueur (la glace est trop épaisse) ; le vrai passage est tout en haut : il faut monter par la gauche, de corniche en corniche
// à gauche, un éperon rocheux en marches ; de son surplomb part un pont de neige gelée jusqu'au haut de la cascade
const BLOCS_GROTTE = [[0, 150, 240, 30], [70, 132, 16, 18], [30, 106, 40, 44], [0, 80, 30, 70], [0, 0, 8, 44], [158, 128, 16, 22], [180, 112, 26, 38], [208, 54, 32, 96], [206, 0, 34, 28]];
const PONT_GROTTE = [[10, 53, 20, 6]];      /* le surplomb, d'où part la passerelle (horizontale, de 30 à 208, au niveau du haut de la cascade : la même longueur que vue de dessus) */
// un glaçon : effilé, légèrement courbe, translucide (clair au centre, bleuté sur les bords), une goutte qui perle parfois au bout
function glacon(x, y, w, h, t, k) {
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "rgba(150,195,228,.9)"); g.addColorStop(.45, "rgba(250,253,255,.97)"); g.addColorStop(1, "rgba(120,165,205,.9)");
  const c = (bruit(k + 5) - .5) * w * .6;
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * .5 + c, y + h * .55, x + c, y + h); ctx.quadraticCurveTo(x + w * .5 + c, y + h * .55, x + w, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = .25; ctx.beginPath(); ctx.moveTo(x - w * .35, y + .3); ctx.quadraticCurveTo(x - w * .25 + c * .5, y + h * .4, x + c * .7, y + h * .75); ctx.stroke();
  const d = (t + k * 37) % 150; if (h > 4 && d < 30) { ctx.fillStyle = `rgba(225,245,255,${.85 * (1 - d / 30)})`; rond(x + c, y + h + .6 + d * d * .01, .45); }
}
function dehorsGrotte(P, t) {
  fjord("grotte-dehors", { moment: "aube", horizon: 128, neige: .9, foret: true, gele: true, graine: 4, sansDroite: true }, t);
  falaiseNord([[204, 150], [206, 54], [208, 54], [209, 26], [214, 6], [228, 0], [240, 0], [240, 150]], "aube", 5, { neige: .9 });
  // le vrai passage, tout en haut, derrière un rideau de glaçons : sa lueur ne se voit bien que de près
  ctx.beginPath(); ctx.moveTo(212, 54); ctx.lineTo(212, 40); ctx.quadraticCurveTo(224, 24, 240, 32); ctx.lineTo(240, 54); ctx.closePath();
  ctx.fillStyle = degrade(28, 54, "#123a52", "#0a1a30"); ctx.fill(); ctx.strokeStyle = "rgba(200,230,250,.6)"; ctx.lineWidth = 1; ctx.stroke();
  const pres = Math.max(0, 1 - Math.hypot(heros.x - 214, heros.y - 44) / 70);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  let g = ctx.createRadialGradient(228, 44, 2, 228, 44, 30); g.addColorStop(0, `rgba(120,255,200,${.12 + .5 * pres + .05 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(228, 44, 30);
  // la fausse lueur, à mi-hauteur, à travers la glace épaisse : bien visible, elle attire
  g = ctx.createRadialGradient(222, 102, 2, 222, 102, 26); g.addColorStop(0, `rgba(120,255,200,${.4 + .1 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(222, 102, 26); ctx.restore();
  for (let k = 0; k < 14; k++) { const u = (k + .5) / 14, x = (1 - u) ** 2 * 212 + 2 * u * (1 - u) * 224 + u * u * 240, y = (1 - u) ** 2 * 40 + 2 * u * (1 - u) * 24 + u * u * 32, grand = k % 3 === 1; glacon(x, y - .6, grand ? 1.3 : .9, (grand ? 6 : 2.5) + bruit(k + 70) * (grand ? 5 : 3), t, k); }      /* le rideau de glaçons, accroché le long de l'arche du passage */
  // la cascade gelée : un mince filet le long de la paroi, puis le grand mur de glace
  const colonne = (x, y0, y1, w) => { const gc = ctx.createLinearGradient(x - w, 0, x + w, 0); gc.addColorStop(0, "rgba(150,195,230,.92)"); gc.addColorStop(.5, "rgba(242,250,255,.97)"); gc.addColorStop(1, "rgba(105,155,200,.92)");
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 1.3, y1); ctx.lineTo(x - w * 1.3, y1); ctx.closePath(); ctx.fill(); };
  for (let i = 0; i < 8; i++) colonne(210 + i * 4, 54, 150, 2.2 + bruit(i + 9) * 1);
  ctx.fillStyle = "rgba(240,248,255,.95)"; ctx.fillRect(206, 52.5, 34, 2);
  // le sol enneigé et le torrent gelé
  ctx.fillStyle = degrade(148, 180, "#e4ecf4", "#a4b8cc"); ctx.fillRect(0, 149, 208, 31); ctx.fillRect(208, 150, 32, 30);
  ctx.fillStyle = "rgba(150,200,230,.55)"; ctx.beginPath(); ctx.moveTo(0, 164); ctx.quadraticCurveTo(90, 158, 176, 152); ctx.lineTo(220, 152); ctx.quadraticCurveTo(110, 168, 0, 175); ctx.closePath(); ctx.fill();
  // l'éperon rocheux, à gauche : deux marches, une niche, et le surplomb d'où part le pont
  falaiseNord([[0, 0], [12, 0], [10, 28], [12, 50], [31, 53], [29, 60], [22, 60], [12, 59], [4, 46], [0, 46], [0, 80], [30, 80], [30, 106], [70, 106], [70, 150], [0, 150]], "aube", 9, { neige: .9 });
  ctx.fillStyle = "rgba(240,248,255,.92)"; for (const [x, y, w] of [[0, 79, 30], [30, 105, 40], [12, 52, 19]]) ctx.fillRect(x, y, w, 1.6);
  // les blocs de glace du torrent, et le tas de glace au pied de la cascade
  for (const i of [1, 5, 6]) { const [x, y, w, h] = BLOCS_GROTTE[i]; ctx.fillStyle = degrade(y, y + h, "#e8f4fc", "#9cc0dc", "#6a90b0"); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 3); ctx.quadraticCurveTo(x, y, x + 3, y); ctx.lineTo(x + w - 3, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 3); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x + 1, y, w - 2, 1.2); trait([[x + w * .3, y + 3], [x + w * .45, y + h * .5]], "rgba(255,255,255,.4)", .4); }
  // la passerelle de glace : horizontale, du surplomb au haut de la cascade ; sept travées, comme les sept rangées de dalles vues de dessus
  { const x0 = 30, x1 = 208, y = 54;
    ctx.fillStyle = degrade(y, y + 5, "#ffffff", "#b8d4ea", "#7fa4c4"); ctx.fillRect(x0, y, x1 - x0, 4.5);
    trait([[x0, y + .2], [x1, y + .2]], "rgba(255,255,255,.95)", .9);
    for (let k = 1; k < 7; k++) { const x = x0 + k * (x1 - x0) / 7; trait([[x, y + .6], [x, y + 4.3]], "rgba(90,130,170,.55)", .35); }
    for (let j = 0; j < 58; j++) { const x = x0 + 1.5 + j * (x1 - x0 - 3) / 57 + (bruit(j + 81) - .5) * .9, grand = bruit(j + 82) > .72; glacon(x, y + 4.2, grand ? 1.1 : .7, (grand ? 4 : 1.2) + bruit(j + 80) * (grand ? 4 : 2), t, j + 20); }      /* des glaçons serrés, de tailles variées, sous le tablier */
  }
  // la brume : un voile général, plus épais vers le bas et à hauteur de la passerelle, et des nappes qui dérivent
  ctx.fillStyle = degrade(0, H, "rgba(225,228,240,0)", "rgba(225,228,240,.28)", "rgba(225,228,240,.5)"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 12; k++) { const x = (bruit(k + 600) * (L + 120) + t * .45 * (.6 + bruit(k))) % (L + 120) - 60, y = (k < 6 ? 58 + bruit(k + 610) * 46 : 120 + bruit(k + 610) * 34) + Math.sin(t / 40 + k * 1.7) * 4, a = .5 + .2 * Math.sin(t / 30 + k);
    const g = ctx.createRadialGradient(x, y, 2, x, y, 60); g.addColorStop(0, `rgba(232,235,246,${a})`); g.addColorStop(1, "rgba(232,235,246,0)"); ctx.fillStyle = g; ovale(x, y, 70 + bruit(k) * 30, 14 + bruit(k + 2) * 8); }
  // il se glisse dans le passage
  if (P.vue === "entree") { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - P.entree / 22); dessinerCrapaud({ ...heros, x: heros.x + P.entree * .7, auSol: true, vx: 1, vy: 0 }, t); ctx.restore(); }
}
function decorPasserelle(P, t) {
  if (P.vue === "pont") { dessinerPont(P, t); return; }
  dehorsGrotte(P, t); if (P.vue === "entree") { ctx.fillStyle = `rgba(6,16,32,${Math.min(1, P.entree / 30)})`; ctx.fillRect(0, 0, L, H); }
}
function decorGrotte(P, t) {
  if (P.vue === "pont") { dessinerPont(P, t); return; }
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
  // la voûte de glace : dessinée APRÈS les stalactites, pour que leur base disparaisse dedans
  const voute = () => { ctx.fillStyle = degrade(0, 22, "#d8ecf8", "#7aa8cc"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 6) ctx.lineTo(x, 14 + Math.sin(x * .3) * 2 + bruit(x) * 4); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = degrade(146, 180, "#a8cce4", "#5a86a8"); ctx.beginPath(); ctx.moveTo(0, 150); for (let x = 0; x <= L; x += 8) ctx.lineTo(x, 148 + Math.sin(x * .07) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (const [x, h] of [[12, 10], [228, 13]]) poly([[x - 3, 150], [x, 150 - h], [x + 3, 150]], "rgba(200,230,250,.8)");
  const G = P.G, C = P.chute, SOL = 151, q = question || (suiteEnAttente && questionCorrigee);
  const forme = (x, y0, y1, w) => { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "rgba(160,210,240,.95)"); g.addColorStop(.45, "rgba(245,252,255,.98)"); g.addColorStop(1, "rgba(110,170,215,.95)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x - w * .6, y0 + (y1 - y0) * .6, x, y1); ctx.quadraticCurveTo(x + w * .6, y0 + (y1 - y0) * .6, x + w, y0); ctx.closePath(); ctx.fill(); };
  const lueur = (x, y, c, r = 22) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(x, y, 1, x, y, r); gl.addColorStop(0, `rgba(${c},.7)`); gl.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gl; rond(x, y, r); ctx.restore(); };
  if (!G) { voute(); return; }
  // Skadi, grande et évanescente, flotte dans le fond de la grotte, derrière les stalactites
  placerDieu(figSkadi, { rocher: false, loup: false }, ...SKADI_APPUI, (xRange(4) + xRange(5)) / 2, 146 + Math.sin(t / 50) * 2, .92, t, .4 + .06 * Math.sin(t / 40));      // Skadi, évanescente, dans le fond
  // à droite, le mur de glace ; le passage vers la salle suivante est en haut : on n'y arrive qu'en montant sur une stalactite tombée
  ctx.fillStyle = degrade(100, 150, "#dcecf8", "#8fb4d4", "#6a90b0"); ctx.fillRect(226, 100, 14, 50); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(226, 99, 14, 1.6);
  ctx.beginPath(); ctx.moveTo(228, 99); ctx.lineTo(228, 84); ctx.quadraticCurveTo(234, 72, 240, 74); ctx.lineTo(240, 99); ctx.closePath();
  const ouvert = P.porte || gardien.etat === "fini"; ctx.fillStyle = ouvert ? "#0a1a30" : "rgba(190,220,240,.9)"; ctx.fill();
  if (ouvert) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g2 = ctx.createRadialGradient(236, 88, 2, 236, 88, 24); g2.addColorStop(0, `rgba(140,255,215,${.5 + .1 * Math.sin(t / 12)})`); g2.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g2; rond(236, 88, 24); ctx.restore(); }
  // les stalactites : à la vérification, toutes tombent, sauf l'intruse
  const place = C ? C.g : sousStalactite();
  G.liste.forEach((v, k) => {
    const sx = xRange(k), bout = BOUTS[k], L2 = bout - 12, taille = 5, tombe = C && k !== G.p, d = departChute(k);
    let u = tombe ? Math.min(1, Math.max(0, (C.t - d) / 14)) : 0;
    if (tombe && k === C.g && P.bulle) {      /* retenue par la magie de Skadi : elle lévite au-dessus de la bulle, puis finit sa descente quand la bulle s'est écartée */
      const B = P.bulle, stop = Math.sqrt(Math.max(0, (150 - HH / 2 - 15 - L2 - 12) / (SOL - L2 * .45 - 12)));
      if (!B.libre && Math.abs(heros.x + HW / 2 - sx) > 16) B.libre = B.t;
      u = B.libre ? stop + (1 - stop) * Math.min(1, ((B.t - B.libre) / 10) ** 2) : Math.min(u, stop) - (u >= stop ? .012 * (1 + Math.sin(t / 8)) : 0);
      if (!B.libre && u > stop - .05) lueur(sx, 12 + stop * stop * (SOL - L2 * .45 - 12) + L2 * .7, "160,230,255", 14);
      if (B.libre && B.t - B.libre === 10) son("glace");
    }
    if (tombe && u > 0) {
      const yHaut = 12 + u * u * (SOL - L2 * .45 - 12), yBas = yHaut + L2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, SOL + .5); ctx.clip(); forme(sx, Math.min(yHaut, SOL - L2 * .45), Math.min(yBas, SOL + L2 * .55), 4.4); ctx.restore();
      if (u >= 1) { ctx.fillStyle = "rgba(230,245,255,.8)"; ovale(sx, SOL, 6, 1.4); const e = C.t - d - 14; if (e < 10) for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(240,250,255,${1 - e / 10})`; rond(sx + Math.cos(j) * e * .8, SOL - Math.abs(Math.sin(j * 2)) * e * .6, .7); } }
      texte(ecrireM(v), sx, Math.min(yHaut, SOL - L2 * .45) - 5, { taille, couleur: "#d8ecf8", contour: "#0c2038" });
      return;
    }
    const tremble = C && C.t < d ? Math.sin(C.t * 2.5 + k) * .7 : 0, dessus = !C && k === place, bonne = (suiteEnAttente && P.montre && P.montre.includes(k)) || (C && C.verdict && !C.ok && k === G.p);
    forme(sx + tremble, 6, bout, 4.4);
    if (C && C.verdict && C.ok && k === G.p) lueur(sx, bout - 12, "255,214,110", 26);
    if (dessus) lueur(sx, bout - 12, "120,220,255", 16); if (bonne) lueur(sx, bout - 12, "125,255,154");
    const ug = ((t * .4 + k * 37) % 160) / 160; if (!C && ug < .35) { ctx.fillStyle = `rgba(220,245,255,${.8 * (1 - ug / .35)})`; ovale(sx, bout + 2 + ug * 200, .6, 1); }
    texte(ecrireM(v), sx, bout + 7, { taille, couleur: dessus || bonne ? "#ffffff" : "#e8f6ff", contour: "#0c2038" });
  });
  voute();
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
const douxB = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function verifierGrotte(P) {
  const k = sousStalactite(); if (!grottePrete(P) || k < 0) return;
  Object.assign(heros, { x: xRange(k) - HW / 2, vx: 0, vy: 0, etat: "porte" });
  P.chute = { t: 0, g: k, ok: k === P.G.p, q: question, verdict: false };
  son("rocher"); afficherQuestion();
}
// une nouvelle salle : le crapaud repart de la gauche
function salleGrotte(P) { P.chute = null; P.porte = false; Object.assign(heros, { x: 4, y: 150 - HH, vx: 0, vy: 0, auSol: true, dir: 1, etat: "libre" }); }

// ============================================================
//  YGGDRASIL, LE FRÊNE DU MONDE (priorités, calcul astucieux) : chaque bonne réponse fait pousser une branche ;
//  on grimpe de branche en branche jusqu'à Asgard, au-dessus des nuages
// ============================================================
// une tour ronde de pierre, cerclée d'or, au toit conique d'écailles dorées
function tourDoree(x, base, w, h, t) {
  const gp = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gp.addColorStop(0, "#4a4036"); gp.addColorStop(.45, "#8a7c68"); gp.addColorStop(1, "#3a3229");
  ctx.fillStyle = gp; ctx.fillRect(x - w / 2, base - h, w, h);
  for (const y of [base - h + 1, base - h * .55, base - 2]) { ctx.fillStyle = "#d8a840"; ctx.fillRect(x - w / 2, y, w, .8); }
  for (let k = 0; k < 3; k++) { const y = base - h * (.8 - k * .22); ctx.fillStyle = `rgba(255,200,110,${.75 + .25 * Math.sin(t / 7 + k + x)})`; ctx.beginPath(); ctx.moveTo(x - .8, y + 2.4); ctx.lineTo(x - .8, y); ctx.arc(x, y, .8, Math.PI, 0); ctx.lineTo(x + .8, y + 2.4); ctx.fill(); }
  const top = base - h - w * 1.9;
  toitEcailles([[x - w / 2 - 1.4, base - h + .5], [x, top], [x + w / 2 + 1.4, base - h + .5]], top, base - h, x - w / 2 - 2, x + w / 2 + 2, { or: true, nuit: true });
  trait([[x, top], [x, top - 4]], "#f0d070", .5); ctx.fillStyle = "#fff0b0"; rond(x, top - 4.4, .7);
}
// un étage d'église en bois debout : un mur sombre à fenêtres dorées, un toit-jupe d'écailles d'or, un pignon aux dragons croisés
function etageStave(cx, yb, w, hm, hp, t, dragons = true) {
  ctx.fillStyle = degrade(yb - hm, yb, "#4a2e18", "#26160a"); ctx.fillRect(cx - w / 2, yb - hm, w, hm);
  for (let x = cx - w / 2 + 1.5, k = 0; x < cx + w / 2 - 1; x += 3, k++) if (k % 2) { ctx.fillStyle = `rgba(255,200,110,${.7 + .3 * Math.sin(t / 6 + k + yb)})`; ctx.fillRect(x - .5, yb - hm * .72, 1, hm * .4); }
  ctx.fillStyle = "#d8a840"; ctx.fillRect(cx - w / 2, yb - hm, w, .7); ctx.fillRect(cx - w / 2, yb - .8, w, .8);
  const yt = yb - hm, e = 3.4;
  toitEcailles([[cx - w / 2 - e, yb - hm * .25], [cx - w / 2 + 1, yt - hp * .45], [cx + w / 2 - 1, yt - hp * .45], [cx + w / 2 + e, yb - hm * .25]], yt - hp * .45, yb - hm * .25, cx - w / 2 - e, cx + w / 2 + e, { or: true, nuit: true });
  toitEcailles([[cx - w * .32, yt - hp * .35], [cx, yt - hp], [cx + w * .32, yt - hp * .35]], yt - hp, yt - hp * .35, cx - w * .32, cx + w * .32, { or: true, nuit: true });
  trait([[cx - w * .32, yt - hp * .35], [cx, yt - hp], [cx + w * .32, yt - hp * .35]], "#fff0b0", .5);
  trait([[cx - w / 2 - e, yb - hm * .25], [cx - w / 2 + 1, yt - hp * .45], [cx + w / 2 - 1, yt - hp * .45], [cx + w / 2 + e, yb - hm * .25]], "#f6dc90", .4);
  if (dragons) { teteDragonFaite(cx, yt - hp + .5, -1, .55, "#3a2410"); teteDragonFaite(cx, yt - hp + .5, 1, .55, "#3a2410");
    teteDragonFaite(cx - w / 2 - e + .5, yb - hm * .25, -1, .4, "#3a2410"); teteDragonFaite(cx + w / 2 + e - .5, yb - hm * .25, 1, .4, "#3a2410"); }
}
// ASGARD, la ville d'or des dieux : au centre la grande halle d'Odin, trois étages d'écailles d'or et de dragons,
// sa porte qui ruisselle de lumière ; de part et d'autre, deux halles et deux tours rondes
function asgardDoree(cx, base, t, ouvert = 0) {
  // l'aura d'or
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const ga = ctx.createRadialGradient(cx, base - 30, 4, cx, base - 30, 80); ga.addColorStop(0, `rgba(255,200,110,${.26 + .06 * Math.sin(t / 20) + .08 * ouvert})`); ga.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = ga; rond(cx, base - 30, 80);
  // les rayons qui tournent lentement derrière la halle
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .26 + Math.sin(t / 90 + k) * .03, l = 70 + 10 * Math.sin(t / 30 + k); ctx.fillStyle = `rgba(255,220,150,${.05 + .04 * ouvert})`; ctx.beginPath(); ctx.moveTo(cx, base - 40); ctx.lineTo(cx + Math.cos(a - .05) * l, base - 40 + Math.sin(a - .05) * l); ctx.lineTo(cx + Math.cos(a + .05) * l, base - 40 + Math.sin(a + .05) * l); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // les deux tours rondes, aux bouts
  tourDoree(cx - 30, base, 7, 30, t); tourDoree(cx + 31, base, 8, 36, t);
  // les deux halles, de part et d'autre
  halleRoyale(cx - 18, base, 26, 26, t, { nuit: true, or: true, banniere: false, porche: false });
  halleRoyale(cx + 19, base, 26, 28, t, { nuit: true, or: true, banniere: false, porche: false });
  // la grande halle d'Odin : trois étages
  etageStave(cx, base, 24, 20, 14, t);
  etageStave(cx, base - 26, 17, 10, 11, t);
  etageStave(cx, base - 44, 10, 7, 14, t, false);
  // la flèche, et l'aigle d'or au sommet
  trait([[cx, base - 64], [cx, base - 70]], "#f0d070", .6);
  ctx.fillStyle = "#f0d070"; ctx.beginPath(); ctx.moveTo(cx, base - 71); ctx.quadraticCurveTo(cx - 3, base - 74, cx - 5.5, base - 72); ctx.quadraticCurveTo(cx - 3, base - 72.4, cx, base - 70); ctx.quadraticCurveTo(cx + 3, base - 72.4, cx + 5.5, base - 72); ctx.quadraticCurveTo(cx + 3, base - 74, cx, base - 71); ctx.fill();
  // la grande porte en arc, qui ruisselle de lumière
  const pw = 8, ph = 15;
  ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.moveTo(cx - pw / 2 - 1.4, base); ctx.lineTo(cx - pw / 2 - 1.4, base - ph + pw / 2); ctx.arc(cx, base - ph + pw / 2, pw / 2 + 1.4, Math.PI, 0); ctx.lineTo(cx + pw / 2 + 1.4, base); ctx.fill();
  ctx.strokeStyle = "#e8c060"; ctx.lineWidth = .6; ctx.stroke();
  const gl = ctx.createLinearGradient(0, base - ph, 0, base); gl.addColorStop(0, "#fff6d8"); gl.addColorStop(1, `rgba(255,${200 + 40 * ouvert},120,1)`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(cx - pw / 2, base); ctx.lineTo(cx - pw / 2, base - ph + pw / 2); ctx.arc(cx, base - ph + pw / 2, pw / 2, Math.PI, 0); ctx.lineTo(cx + pw / 2, base); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = ctx.createRadialGradient(cx, base - 5, 1, cx, base - 5, 22 + 10 * ouvert); gp.addColorStop(0, `rgba(255,230,160,${.6 + .2 * Math.sin(t / 9)})`); gp.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = gp; rond(cx, base - 5, 22 + 10 * ouvert); ctx.restore();
  // deux torches de part et d'autre de la porte
  for (const sx of [-1, 1]) { const tx = cx + sx * 9, ty = base - 10; trait([[tx, base], [tx, ty]], "#2a1a0c", .7); ctx.fillStyle = `rgba(255,${170 + 30 * Math.sin(t / 2.3 + sx)},70,.95)`; ovale(tx, ty - 1.2, .9, 1.6); }
}
// la toute fin : Heimdall devant la porte, puis on recule, et le serpent du monde et Huginn en or viennent se placer au-dessus
const FIN_BIFROST = { dezoom: 30, fin: 400 };
function decorBifrost(P, t) {
  const pf = P.porte || 0, F = FIN_BIFROST;
  if (pf <= F.dezoom) { decorBifrostScene(P, t); return; }
  // on recule le long de l'arc-en-ciel : l'inverse de la montée, Asgard (et Heimdall devant sa porte) repart au loin
  const u = Math.min(1, (pf - F.dezoom) / (F.fin - F.dezoom)), e = u * u * (3 - 2 * u), Q = Object.create(P);
  Q.av = 1 - e; Q.defile = P.defile - 9 * e; Q.bond = 0; Q.arc = Math.max(0, 1 - (pf - F.dezoom) / 90); Q.eau = 20 * e;
  // le recul fini, on place, en bas, sur l'eau, le lindorm et Huginn, tout en argent, et le crapaud d'or : immobiles
  if (pf > F.fin && IMG_FIN_OR.naturalWidth) Q.dessusYgg = yb => {
    const a = Math.min(1, (pf - F.fin) / 25), eh = 104, ew = eh * IMG_FIN_OR.naturalWidth / IMG_FIN_OR.naturalHeight, ex = 120 - ew * .465,      /* l'axe de sa tête (entre les cornes) sur celui d'Asgard */  ey = H - eh - 6;      /* immobile, une fois le recul fini */
    ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.drawImage(IMG_FIN_OR, ex, ey, ew, eh); ctx.restore();
    // et le crapaud d'or, assis entre les pattes avant du lindorm
    { const fx = ex + ew * .47, fy = ey + eh * .665; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(crapaudOr(fx, fy, 0), fx - 22, fy - 38, 44, 44); ctx.restore(); }
  };
  decorBifrostScene(Q, t);
}
// le crapaud tout en or, casque compris : dessiné à part, teinté d'or en gardant ses ombres, puis un éclat de métal
let CRAPAUD_OR = null;
function crapaudOr(fx, fy, t) {
  const k = echelle, W = Math.ceil(44 * k);
  if (!CRAPAUD_OR || CRAPAUD_OR.width !== W) { CRAPAUD_OR = [document.createElement("canvas"), document.createElement("canvas")]; for (const c of CRAPAUD_OR) c.width = c.height = W; CRAPAUD_OR.width = W; }
  const [c1, c2] = CRAPAUD_OR, g1 = c1.getContext("2d"), g2 = c2.getContext("2d"), vrai = ctx;
  g1.setTransform(1, 0, 0, 1, 0, 0); g1.clearRect(0, 0, W, W); g1.setTransform(k, 0, 0, k, -(fx - 22) * k, -(fy - 38) * k);
  ctx = g1; try { dessinerCrapaud({ x: fx - HW / 2, y: fy - HH, auSol: true, dir: 1, vx: 0, vy: 0, taille: 1.1, halo: false }, t); } finally { ctx = vrai; }
  g1.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, W, W); g2.drawImage(c1, 0, 0);      /* sa silhouette, pour la garder */
  g1.globalCompositeOperation = "saturation"; g1.fillStyle = "#808080"; g1.fillRect(0, 0, W, W);      /* plus de couleurs : rien que la lumière et l'ombre */
  g1.globalCompositeOperation = "screen"; g1.fillStyle = "rgba(90,70,30,.55)"; g1.fillRect(0, 0, W, W);      /* on éclaircit les ombres */
  g1.globalCompositeOperation = "color"; g1.fillStyle = "#f2b51c"; g1.fillRect(0, 0, W, W);      /* la teinte de l'or, la lumière gardée */
  g1.globalCompositeOperation = "overlay"; const d = g1.createLinearGradient(0, W * .45, 0, W); d.addColorStop(0, "#ffe9a0"); d.addColorStop(1, "#a86e08"); g1.fillStyle = d; g1.fillRect(0, 0, W, W);      /* le métal : clair en haut, sombre en bas */
  g1.globalCompositeOperation = "screen";
  const r = g1.createRadialGradient(W * .4, W * .45, 0, W * .4, W * .45, W * .35); r.addColorStop(0, `rgba(255,250,210,${.35 + .1 * Math.sin(t / 15)})`); r.addColorStop(1, "rgba(255,250,210,0)"); g1.fillStyle = r; g1.fillRect(0, 0, W, W);      /* l'éclat */
  g1.globalCompositeOperation = "destination-in"; g1.drawImage(c2, 0, 0); g1.globalCompositeOperation = "source-over";
  return c1;
}
function decorBifrostScene(P, t) {
  const av = P.av, d = 1 - .84 * av, s = .26 / d, bob = -Math.abs(Math.sin(P.bond)) * 2.5;
  const yb = 70 + 50 * av * av;             // le pied de la halle descend vers nous à mesure qu'on approche
  ctx.save(); ctx.translate(0, bob);
  // le fjord, la nuit, sous les aurores : il s'enfonce doucement à mesure qu'on monte sur l'arc-en-ciel
  ciel("#02061a", "#0a1838", -4, 40);
  ctx.save(); ctx.translate(0, 28 * av - (P.eau || 0));      // P.eau : à la toute fin, l'eau monte jusqu'aux racines d'Yggdrasil
  if (P.eau) { const y0 = H - 1, g = ctx.createLinearGradient(0, y0, 0, H + P.eau + 4); g.addColorStop(0, "#08142a"); g.addColorStop(1, "#040b18"); ctx.fillStyle = g; ctx.fillRect(0, y0, L, P.eau + 6); }      // sous le fjord, l'eau sombre continue jusqu'en bas de l'écran
  fjord("bifrost-vue", { moment: "nuit", horizon: 128, neige: .8, foret: true, graine: 6, cascades: [40, 196] }, t, () => aurore(t, 2, 46, 1));
  eauVivante(128, 190 + (P.eau || 0) + 4, t, "nuit"); brumeVivante(128, t, "nuit", .25);      // l'eau monte : elle va jusqu'en bas de l'écran
  ctx.restore();
  // la lumière d'Asgard
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const ga = ctx.createRadialGradient(120, yb - 30 * s, 2, 120, yb - 30 * s, 40 + 50 * s); ga.addColorStop(0, `rgba(255,210,130,${.28 + .07 * av})`); ga.addColorStop(1, "rgba(255,210,130,0)"); ctx.fillStyle = ga; ctx.fillRect(0, -4, L, H + 8); ctx.restore();
  // des lambeaux de brume, sous l'arc-en-ciel, qui défilent
  for (let k = 0; k < 10; k++) { const z = ((k / 10) + P.defile * .15) % 1, y = 132 + z * z * 50, r = 6 + z * 30, x = (bruit(k) < .5 ? 60 - z * 90 : 180 + z * 90) + (bruit(k + 3) - .5) * 30; ctx.fillStyle = `rgba(150,170,205,${(.06 + .1 * z) * (P.arc ?? 1)})`; ovale(x, y, r, r * .22); }
  // Yggdrasil, le frêne du monde : Asgard flotte devant son tronc, sa couronne couvre le ciel
  ctx.save(); ctx.translate(120, yb); ctx.scale(s, s); ctx.translate(-120, -72); yggdrasil(120, 242, 380, t); ctx.restore();
  if (P.dessusYgg) P.dessusYgg(yb);          // la toute fin : l'emblème d'or, entre l'arbre et Asgard
  // l'île de nuages sous Asgard, et Asgard
  for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(200,210,235,${.5 - k * .04})`; ovale(120 + (k - 3) * 9 * s * 1.4, yb + 3 * s + (k % 2) * 2 * s, 16 * s * 1.4, 4.5 * s * 1.4); }
  ctx.save(); ctx.translate(120, yb); ctx.scale(s, s); ctx.translate(-120, -72); asgardDoree(120, 72, t, Math.max(P.fin, P.appel / 60)); ctx.restore();
  // l'appel du cor de Heimdall : des anneaux d'or qui partent de la porte
  if (P.appel > 0) for (let k = 0; k < 3; k++) { const u = ((60 - P.appel) / 60 + k / 3) % 1; ctx.strokeStyle = `rgba(255,220,140,${.5 * (1 - u)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(120, yb - 6 * s, 6 * s + u * 50, (6 * s + u * 50) * .5, 0, 0, Math.PI * 2); ctx.stroke(); }
  // l'arc-en-ciel en perspective : six bandes, du bas de l'écran jusqu'à la porte
  const ka = P.arc ?? 1;                    // à la toute fin, l'arc-en-ciel s'efface
  ctx.globalAlpha = ka;
  const hb = 82, ht = 4.2 * s, couleurs = ["#e0443a", "#f08a2a", "#f2d040", "#5ab84a", "#3a8ad8", "#8a5ad8"];
  const bord = (u, z) => { const y = yb + (H + 6 - yb) * z, demi = ht + (hb - ht) * z, arc = Math.sin(Math.PI * (1 - z)) * 16 * (1 - .7 * av); return [120 - demi + 2 * demi * u, y - arc]; };
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gg = ctx.createLinearGradient(0, yb, 0, H); gg.addColorStop(0, "rgba(255,255,255,.05)"); gg.addColorStop(1, "rgba(255,255,255,.25)"); ctx.fillStyle = gg;
  ctx.beginPath(); for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord(-.08, z)); for (let z = 1; z >= -.001; z -= .05) ctx.lineTo(...bord(1.08, z)); ctx.closePath(); ctx.fill(); ctx.restore();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = couleurs[i]; ctx.globalAlpha = ka * (.82 + .08 * Math.sin(t / 30 + i)); ctx.beginPath();
    for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord(i / 6, z)); for (let z = 1; z >= -.001; z -= .05) ctx.lineTo(...bord((i + 1) / 6, z));
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = ka;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 2.4; ctx.beginPath(); for (let z = 0; z <= 1.001; z += .05) ctx.lineTo(...bord((i + .5) / 6, z)); ctx.stroke(); } ctx.restore();
  // des traits de lumière qui filent sur l'arc (ils défilent quand on avance) et des étincelles
  for (let k = 0; k < 10; k++) { const z = 1 - ((k / 10 + P.defile) % 1), zz = z * z; const [x0, y0] = bord(.05, zz), [x1] = bord(.95, zz); ctx.fillStyle = `rgba(255,255,255,${.04 + .1 * zz})`; ctx.fillRect(x0, y0 - .2 - zz * .5, x1 - x0, .4 + zz); }
  for (let k = 0; k < 24; k++) { const z = ((bruit(k) + t / 400 + P.defile) % 1), zz = z * z, [x, y] = bord(bruit(k + 7), zz); ctx.fillStyle = `rgba(255,255,240,${.3 + .5 * Math.sin(t / 5 + k) ** 2})`; rond(x, y - 1 - zz * 3, .4 + zz * 1.2); }
  ctx.globalAlpha = 1;
  ctx.restore();
  // à la fin, on reste devant Asgard : la porte s'ouvre dans la lumière
  if (P.fin > 0) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gp = ctx.createRadialGradient(120, yb - 8 * s, 2, 120, yb - 8 * s, 90 * P.fin); gp.addColorStop(0, `rgba(255,236,180,${.45 * P.fin})`); gp.addColorStop(1, "rgba(255,236,180,0)"); ctx.fillStyle = gp; ctx.fillRect(0, 0, L, H); ctx.restore();
    // Heimdall attend devant la porte
    ctx.save(); ctx.globalAlpha = P.fin; crapaudNordique(120, yb + 1 * s, .55 * s / .26 * .3, t, { dieu: "heimdall" }); ctx.restore();
  }
}

// ============================================================
//  L'ACCUEIL : un drakkar sur le fjord, sous l'aurore boréale
// ============================================================
const IMG_FIN_OR = new Image(); IMG_FIN_OR.src = "img/fin-argent.png?v=1";      /* la fin : le lindorm d'argent et Huginn d'argent posé sur son anneau */
function vignetteAccueil(t, o = {}) {
  fjord("accueil", { moment: "nuit", horizon: 118, neige: .8, foret: true, cascades: [71, 76], graine: 7 }, t, () => aurore(t, 4, 56, 1.6));
  eauVivante(118, 180, t, "nuit"); brumeVivante(118, t, "nuit", .2);
  drakkar(118, 158, 1.3, t, { rames: 8, gonfle: .9 });
  dessinerCrapaud({ x: 110, y: 147.5 - HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t);
  texte("ᚴᚱᛅᛒᛅᚢᚦ", L / 2, 175, { taille: 9, couleur: OR_C, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif", contour: NOIR });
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
// le lièvre des neiges (lièvre arctique), assis, tourné vers la droite : élancé, tout blanc, ombré de bleu, les longues oreilles au bout noir
// la silhouette est d'un seul tenant : un contour commun, dessiné d'abord un peu plus gros, puis les formes remplies par-dessus
function lievreNeige(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = "round";
  const blanc = "#fbfdff", fremit = Math.sin(t / 5) > .85 ? .12 : 0, nez = Math.sin(t / 3) * .08;
  const ov = (cx, cy, rx, ry, a = 0) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, a, 0, Math.PI * 2); };
  // les formes du corps : la queue, la cuisse, le pied, le dos, le poitrail, les pattes de devant, la tête, le museau
  const corps = [[-5.3, -4.4, 1.2, 1.1, 0], [-2, -3.4, 3.9, 3.3, -.15], [-.4, -.55, 4.2, .8, 0], [.2, -5.2, 3.6, 2.3, -.55],
    [3, -4.6, 2, 3.4, .2], [3.6, -1.7, .55, 2, -.05], [4.7, -1.8, .55, 2, .05], [4.6, -9.4, 2.4, 1.95, -.3], [6.3, -8.7, 1.15, 1.05, 0]];
  const oreille = (px, py, an, w, h) => { ctx.save(); ctx.translate(px, py); ctx.rotate(an); ov(0, -h, w, h); ctx.restore(); };
  const oreilles = [[3.4, -10.6, -.5 + fremit, .8, 3.7], [4.2, -10.9, -.2 - fremit * .5, .9, 3.9]];
  // 1. le contour commun, bleuté
  ctx.fillStyle = "rgba(105,135,175,.8)"; for (const [cx, cy, rx, ry, a] of corps) { ov(cx, cy, rx + .28, ry + .28, a); ctx.fill(); }
  for (const [px, py, an, w, h] of oreilles) { ctx.save(); ctx.translate(px, py); ctx.rotate(an); ov(0, -h, w + .26, h + .26); ctx.fill(); ctx.restore(); }
  // 2. l'oreille du fond, plus grise, sa pointe noire
  ctx.fillStyle = "#dce4ee"; oreille(...oreilles[0]); ctx.fill();
  ctx.save(); ctx.translate(3.4, -10.6); ctx.rotate(-.5 + fremit); ctx.fillStyle = "#22232b"; ctx.beginPath(); ctx.ellipse(0, -6.4, .78, 1.1, 0, Math.PI, 0); ctx.fill(); ctx.restore();
  // 3. le corps, d'un seul blanc dégradé (plus d'ombre en bas)
  const g = ctx.createLinearGradient(0, -12, 0, 0); g.addColorStop(0, blanc); g.addColorStop(.6, "#f1f5fb"); g.addColorStop(1, "#c8d5e6");
  ctx.fillStyle = g; for (const [cx, cy, rx, ry, a] of corps) { ov(cx, cy, rx, ry, a); ctx.fill(); }
  // 4. le modelé, en ombres douces, sans traits : le galbe de la cuisse, le creux sous la joue, le pied
  ctx.save(); ctx.globalAlpha *= .35; ctx.fillStyle = "#a9bcd4";
  ov(-2.4, -1.8, 2.6, 1.3, -.1); ctx.fill(); ov(3.4, -7.3, 1.4, .7, -.3); ctx.fill(); ov(4.2, -.9, 1.5, .5); ctx.fill(); ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = .4; ctx.beginPath(); ctx.arc(-2, -3.4, 3.5, 3.7, 4.9); ctx.stroke();      // la lumière sur le dos
  ctx.strokeStyle = "rgba(150,172,205,.55)"; ctx.lineWidth = .22; ctx.beginPath(); ctx.arc(-1.8, -3, 2.4, 2.2, 3.9); ctx.stroke();      // la cuisse, à peine
  // 5. l'œil sombre, grand, sur le côté de la tête, avec son reflet
  ctx.fillStyle = "#e7ecf4"; ov(5, -9.9, .85, .75, -.2); ctx.fill();
  ctx.fillStyle = "#3a2414"; ov(5.05, -9.9, .66, .6, -.2); ctx.fill();
  ctx.fillStyle = "#0e0806"; rond(5.15, -9.9, .3); ctx.fillStyle = "rgba(255,255,255,.9)"; rond(4.85, -10.15, .16);
  // 6. le nez rose qui frémit, la bouche, les moustaches
  ctx.fillStyle = "#e49aae"; ov(7.3, -8.9 + nez, .36, .28); ctx.fill();
  ctx.strokeStyle = "rgba(120,110,130,.7)"; ctx.lineWidth = .17; ctx.beginPath(); ctx.moveTo(7.25, -8.62 + nez); ctx.lineTo(7.05, -8.1); ctx.quadraticCurveTo(6.7, -7.85, 6.4, -8.1); ctx.stroke();
  ctx.strokeStyle = "rgba(150,165,190,.8)"; ctx.lineWidth = .12; for (const [dy, ey] of [[-8.8, -9.6], [-8.6, -8.7], [-8.4, -7.8]]) { ctx.beginPath(); ctx.moveTo(6.9, dy + nez); ctx.quadraticCurveTo(8.2, (dy + ey) / 2 + nez, 9.5, ey + nez); ctx.stroke(); }
  // 7. l'oreille de devant, longue et dressée : l'intérieur rosé, la pointe noire
  ctx.save(); ctx.translate(4.2, -10.9); ctx.rotate(-.2 - fremit * .5);
  ctx.fillStyle = blanc; ov(0, -3.9, .9, 3.9); ctx.fill(); ctx.fillStyle = "#ead2d9"; ov(.15, -3.6, .45, 2.9); ctx.fill();
  ctx.fillStyle = "#22232b"; ctx.beginPath(); ctx.ellipse(0, -6.7, .88, 1.15, 0, Math.PI, 0); ctx.fill(); ctx.restore();
  ctx.restore();
}
// un animal magique : un lièvre des neiges, blanc, aux oreilles noires ;
// tr de 0 à 1 : touché par la flèche, il jaillit de la neige, un éclair, et il devient un corbeau qui s'envole et s'en va
function animalMagique(x, bas, s, t, tr = 1) {
  const lievre = tr < .45, oiseau = tr > .4;
  if (lievre) {
    const sort = tr < 0 ? 1 : Math.min(1, tr / .15), y = bas + (1 - sort) * 6 * s, a = tr < .35 ? 1 : 1 - (tr - .35) / .1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.beginPath(); ctx.rect(x - 20 * s, y - 30 * s, 40 * s, 30 * s + (bas - y)); ctx.clip();
    const g = ctx.createRadialGradient(x, y - 5 * s, 1, x, y - 5 * s, 12 * s); g.addColorStop(0, "rgba(140,210,255,.45)"); g.addColorStop(1, "rgba(140,210,255,0)"); ctx.fillStyle = g; rond(x, y - 5 * s, 12 * s);
    lievreNeige(x, y, s, t);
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
// dehors (vue de côté) avant la bourrasque ; ensuite, la marche autour de l'igloo, à hauteur de crapaud (igloo.js)
function decorIgloo(P, t) { if (P.vue && P.vue !== "dehors") vueTourIgloo(P, t); else decorIglooCote(P, t); }
function decorIglooCote(P, t) {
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
  placerDieu(figSkadi, { rocher: false, loup: false }, ...SKADI_APPUI, 168, 151, .6, t);      // Skadi, d'après le visuel
}
function devantIgloo(P, t) {
  if (P.vue && P.vue !== "dehors") { devantTourIgloo(P, t); return; }
  devantIglooCote(P, t);
  if (P.suit) { ctx.fillStyle = `rgba(240,245,250,${borneT((P.suit - 8) / (TOUR.suit.blanc - 10))})`; ctx.fillRect(0, 0, L, H); }
  if (P.blanc > 0) { ctx.fillStyle = `rgba(242,246,250,${P.blanc / APPROCHE.retour})`; ctx.fillRect(0, 0, L, H); }      // on sort du blanc de l'arrivée
}
// la rafale de la vue de côté : 0 entre deux, 1 au plus fort (une toutes les 3 secondes environ)
function ventCote(P) { const u = (partie.image % 96) / 96; return u > .55 ? Math.sin((u - .55) / .45 * Math.PI) ** 2 : 0; }
function devantIglooCote(P, t) {
  if (P.vue === "dehors" && gardien.etat !== "fini") {          // la neige soufflée de droite à gauche, et le voile des rafales
    const raf = ventCote(P);
    ctx.fillStyle = `rgba(232,240,248,${.12 + .4 * raf})`; ctx.fillRect(0, 0, L, H);
    for (let k = 0; k < 160; k++) { const v = .6 + bruit(k + 3200) * .8, x = L + 10 - ((bruit(k + 3201) * L + t * (5 + 7 * raf) * v) % (L + 20)), y = (bruit(k + 3202) * H + t * .6 * v + Math.sin(t / 8 + k) * 2) % H;
      ctx.strokeStyle = `rgba(255,255,255,${.45 + .45 * bruit(k + 3203)})`; ctx.lineWidth = .4 + bruit(k + 3204) * .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + 9 * raf * v, y - .6); ctx.stroke(); }
    return;
  }
  flocons(t, Math.round(90 * (1 - P.calme)) + 10, 3 * (1 - P.calme) + .2); if (P.calme < 1) { ctx.fillStyle = `rgba(230,240,250,${.18 * (1 - P.calme)})`; ctx.fillRect(0, 0, L, H); } }

// ============================================================
//  LES ESCALES
// ============================================================
const NIVEAUX = [
  {
    titre: "Escale 1", nom: "Le chantier de Birka", court: "Birka", sorte: "chantier", sansVol: true,
    touches: "← → : marcher. Espace ou ↑ : sauter. Clic : peindre ou effacer un bouclier. Glisser : tout un rectangle.",
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 22, y: 134, w: 20, h: 16 },
    sortie: { cx: 232, sol: 150, r: 7 },
    bonnes: 6, compteur: "Boucliers posés :", muninn: null,
    aide: "Clique sur un bouclier pour le peindre ou l'effacer. Glisse pour peindre tout un rectangle. Puis valide.",
    init: () => ({ rack: { n: 24, cols: 8, couleurs: Array(24).fill(null), peindre: false }, boucliersPoses: 0, eclat: 0, depart: 0 }),
    question: (k, P) => [() => qBoucliersPeindre(P, true), () => qBoucliersLire(P), () => qBoucliersPeindre(P, false), () => qBoucliersSomme(P), () => qBoucliersPeindrePct(P), () => qBoucliersLirePct(P)][k](),
    clic: clicChantier,
    bouton: P => question && question.peindre ? { texte: `✔ J'ai peint ${P.rack.couleurs.filter(Boolean).length} boucliers : je valide (Entrée)`, fn: () => traiterReponse(P.rack.couleurs.filter(Boolean).length === question.cible, question) } : null,
    maj: P => { if (P.eclat > 0) P.eclat--; P.boucliersPoses = anime(P.boucliersPoses, 2 * gardien.justes, .08); },
    effetBon: (P, k) => { P.eclat = 30; son("bois"); },
    effetFaux: (P, q) => { if (q.peindre) { const pos = P.rack.couleurs; pos.fill(null); for (let i = 0; i < q.cible; i++) pos[i] = "rouge"; } },
    passer: P => { P.boucliersPoses = 12; },
    attente: P => gardien.etat === "fini" ? "Tous les boucliers sont peints et posés sur le Grand Serpent ! Va au bout du ponton, dans la lumière : on va remplir les cales." : gardien.etat === "questions" ? "Les boucliers peints rejoignent le bord du drakkar…" : "Bienvenue à Birka, petit crapaud d'or ! Le drakkar « Grand Serpent » doit partir avant l'hiver, mais ses boucliers ne sont pas peints. Va voir l'idole de Njörd, le dieu des navires, à gauche.",
    transition: "Les boucliers brillent sur le Grand Serpent ! Mais avant de partir, il faut remplir les cales : Leif t'envoie à l'embarcadère, chez le marchand. « Prépare ta bourse : là-bas, les pièces se coupent en trois ! »"
  },
  {
    titre: "Escale 2", nom: "L'embarcadère de Birka", court: "Embarcadère", sorte: "embarcadere", sansVol: true,
    touches: "← → : marcher. Souris : clic sur les pièces et les parts.",
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 54, y: 134, w: 14, h: 16 }, qui: () => "Le nain marchand",
    sortie: { cx: 228, sol: 150, r: 7 },
    bonnes: 5, compteur: "Provisions :", muninn: null,
    init: initEmbarcadere,
    /* la bourse ne s'ouvre jamais d'elle-même : seulement par le bouton « Ouvrir ta bourse » */
    /* après une erreur, la même question revient (même article, mêmes nombres), avec la bourse pleine */
    apresFaux: (P, q) => { P.refaire = q; poserQuestion(); },
    question: (k, P) => { const q = P.refaire || questionEmb(k, P); if (P.refaire) { P.refaire = null; P.sac = P.sacDepart; P.morceaux = []; P.bourse = []; P.derniere = null; } if (q.payer) { if (flottantSorte !== "bourse") { flottantSorte = "bourse"; flottantPos = lirePlaceFlottant("bourse"); } flottantFerme = true; cacherFlottant(); setTimeout(majModuleEmb, 0); } return q; },
    /* payer : seulement depuis la bourse (son bouton « Payer », ou Entrée), pas de bouton dans le panneau */
    payer: P => question && question.payer && !suiteEnAttente ? { fn: () => { const ch = partsChoisies(); if (!ch.length) { $("retour").className = "aide"; $("retour").textContent = "Choisis d'abord des pièces."; return; } const s = ch.reduce((a, p) => a + p.v, 0); P.paye = { t: 0, pieces: ch.map(p => p.v) }; traiterReponse(s === question.r, question); } } : null,
    touche: (e, P) => { if (e.key !== "Enter") return false; const p = niv.payer(P); if (p) p.fn(); return !!p; },
    obstacles: (P, o) => { if (gardien.etat !== "fini") o.push({ x: 138, y: 100, w: 6, h: 50 }); },
    maj: P => { if (P.eclat > 0) P.eclat--; },
    effetBon: (P, k, q) => { P.eclat = 30; son("argent"); P.charges.push(q.achat || "eau"); P.bourse = [];
      const x0 = { eau: 60, orge: 75, poisson: 90, miel: 131, corde: 146, biere: 161 }[q.achat] || 120;      // les articles achetés partent, un par un, dans le drakkar
      P.envois = (P.envois || []).concat(Array.from({ length: q.nb || 1 }, (_, n) => ({ id: q.achat, x0, x1: 204 + (n % 5) * 4, t: -n * 7 }))); },
    effetFaux: P => { son("bois"); },
    passer: P => { P.charges = ["eau", "orge", "poisson", "biere"]; P.bourse = []; },
    attente: P => gardien.etat === "fini" ? "Les cales sont pleines et la bourse est légère ! Monte à bord par la passerelle, au bout du quai." : gardien.etat === "questions" ? "Le nain range ton argent et charge les provisions sur le quai…" : "Au bout de l'embarcadère, un nain marchand attend, assis sur son coffre. Ici, l'argent se coupe en trois pour payer le prix exact : va le voir.",
    aide: "Seules les pièces et les parts sélectionnées, en doré, sont données pour payer.",
    transition: "Le Grand Serpent glisse dans l'eau, ses boucliers peints le long du bord ! Leif le navigateur prend la barre : cap vers le large, sur la mer du Nord… On raconte qu'un serpent géant dort sous ces eaux."
  },
  {
    titre: "Escale 3", nom: "La mer du Nord", court: "Mer du Nord", sorte: "mer", percheVoyage: PERCHE_RUNES,      /* à la fin, Huginn fait payer le voyage d'une énigme et emporte le crapaud jusqu'à la rive */
    fixe: true, bonnes: 4, pointFaux: 3, compteur: "Manœuvres :", delai: AVANCE + 10, muninn: null,
    touches: "← → : tourner le drakkar (15° par appui). Entrée : valider.",
    init: () => ({ cap: 0, capAff: 0, capDepart: 0, tourne: 0, tourneAff: 0, montre: null, eclat: 0, dx: 0, dy: 0, fin: 0,
      merX: 0, merY: 0, avance: 0, vent: 0, vague: 0, menace: 0, intro: INTRO_MER, tj: 0, jormT0: INTRO_MER + 20, jormF0: Math.random() * Math.PI * 2 }),
    demarrer: () => apres(INTRO_MER + 10, poserQuestion),      /* d'abord le départ, de côté, sur une mer calme */
    question: (k, P) => { P.montre = null; P.capDepart = P.cap; P.tourne = 0; P.tourneAff = 0; return qFractionTour(k); },
    touche: toucheMer,
    bouton: P => question && question.tour ? { texte: "⚓ Je valide ma manœuvre (Entrée)", fn: () => traiterReponse(P.tourne === question.sens * question.angle, question) } : null,
    maj: P => {
      let d = ((P.cap - P.capAff) % 360 + 540) % 360 - 180; P.capAff = (P.capAff + d * .2 + 360) % 360;
      P.tourneAff += (P.tourne - P.tourneAff) * .2;
      if (P.eclat > 0) P.eclat--;
      if (P.vague > 0) P.vague--;
      if (P.menace > 0) P.menace--;
      P.tj = (P.tj || 0) + 1; if (P.intro > 0) P.intro--;
      if (P.avance > 0 || gardien.etat === "fini") P.plonge = anime(P.plonge || 0, 1, .09);      /* réussi : Jörmungandr plonge… */
      else if (P.plonge > 0) { P.plonge = 0; P.jormT0 = P.tj + 15; P.jormF0 = Math.random() * Math.PI * 2; }      /* …et, le drakkar arrêté, il revient du large */
      // une manœuvre juste : le vent se lève, la voile se gonfle, le drakkar file jusqu'à un autre point (la mer défile)
      if (P.avance > 0) { const a = radCap(P.cap), v = Math.sin(P.avance / AVANCE * Math.PI) * 2.2 * 70 / AVANCE; P.merX += Math.sin(a) * v; P.merY -= Math.cos(a) * v; P.travX = (P.travX || 0) + Math.sin(P.avance / AVANCE * Math.PI) * 1;      /* la navigation, de côté : lente */ P.avance--; }
      P.vent = anime(P.vent, P.avance > 0 ? 1 : 0, .05);
      if (gardien.etat === "fini") { P.fin++; const a = radCap(P.capAff); P.dx += Math.sin(a) * 1.2; P.dy -= Math.cos(a) * 1.2; if (P.fin === FIN_MER.cote) afficherQuestion(); if (P.fin === FIN_MER.arrivee) son("vague"); if (P.fin === FIN_MER.total) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.eclat = 30; son("magie"); if (k < 4) { P.avance = AVANCE; son("vent"); } },
    effetFaux: (P, q) => { P.montre = true; P.vague = 40; P.menace = JORM.menace; son("vague"); },      /* Jörmungandr se dresse, gueule ouverte */
    attente: P => gardien.etat === "fini" ? (P.fin > FIN_MER.cote ? "Le Grand Serpent file sur la mer du Nord. Le soir tombe, les aurores s'allument… et au fond d'un fjord, une pierre gravée luit sur la rive." : "Les manœuvres sont parfaites ! Le Grand Serpent file vers la côte des fjords…") : "Le drakkar vogue sur la mer du Nord. Pour prendre le vent et avancer, il faut tourner la proue exactement comme on te le demande.",
    aide: "Un tour complet fait 360°.",
    transition: "Huginn survole le fjord et te dépose sur la rive. Là, une grande pierre gravée garde l'entrée d'une caverne…"
  },
  {
    titre: "Escale 4", nom: "La pierre runique", court: "Runes", sorte: "runes", sansPlaceholder: true, sansVol: true,      /* on entre à pied dans la caverne : pas de corbeau */
    depart: [6, 156], blocs: [[0, 166, 240, 14]],      /* le sol du crapaud, sous le fil d'Urd */
    zone: { x: 98, y: 150, w: 22, h: 16 }, qui: () => "Urd, la Norne qui grave les runes",
    sortie: { cx: 226, sol: 166, r: 7 },
    bonnes: 5, compteur: "Lignes gravées :", muninn: null,
    init: () => ({ gravees: 0, eclat: 0, porte: 0, porteAff: 0, trouvees: [], runesPorte: melanger([...Array(16).keys()].filter(i => i !== RUNE_COMME_UN)).slice(0, 5) }),
    question: (k, P) => versRunePorte([mPorteAddition, mPorteSoustraction, mPorteTrois, mPorteDeuxRunes, mPorteTroisPlusUne][k](), RUNES[P.runesPorte[k]]),
    maj: P => { if (P.eclat > 0) P.eclat--; if (P.secoue > 0) P.secoue--; if (P.dernier && --P.dernier.t <= 0) P.dernier = null; P.porteAff = anime(P.porteAff, P.porte, .012); },
    obstacles: (P, o) => { if (P.porteAff < .7) o.push({ ...PORTE_RUNES }); },
    effetBon: (P, k, q) => { P.gravees = k; P.eclat = 30; son("rune"); if (q.sait) P.dernier = { q, t: 38 }; P.trouvees.push(k - 1); },
    effetFaux: P => { P.secoue = 38; },      /* Urd secoue la tête */
    finir: P => { P.porte = 1; son("rocher"); },
    passer: P => { P.gravees = 5; P.trouvees = [0, 1, 2, 3, 4]; },
    sortieOuverte: P => P.porteAff >= 1,
    attente: P => gardien.etat === "fini" ? "Les runes brillent, la porte de pierre s'effondre : entre dans la caverne, dans la lumière." : gardien.etat === "questions" ? "Urd grave une nouvelle ligne de runes…" : "Une porte de pierre ferme la caverne. Urd, la Norne qui grave les runes, peut l'ouvrir… si tu l'aides à déchiffrer la pierre. Va devant la pierre runique.",
    aide: "Écris seulement le nombre cherché.",
    transition: "La porte s'effondre. Tu entres dans la caverne… Au-dessus de toi, une lance d'or immense descend de la voûte : Gungnir, la lance d'Odin, qui ne manque jamais sa cible."
  },
  {
    titre: "Escale", nom: "La lance d'Odin", court: "Lance", sorte: "lance", sansVol: true, fixe: true,
    bonnes: 8, compteur: "Calculs astucieux :", muninn: null,
    qui: () => "Gungnir, la lance d'Odin",
    touches: "← → : marcher. ↑ : sauter. Écris le résultat, puis Entrée.",
    init: () => ({ t: 0, palier: 0, aff: -5.5, vit: 0, chrono: 0, choc: null, eclat: 0, fin: 0, leve: 0, cx: 10, h: 0, vy: 0, vx: 0, dir: 1, coup: 0, arrive: false }),
    question: (k, P) => { if (!P.ordre) P.ordre = melanger([0, 1, 2, 3, 4, 5, 6, 7]); return qLance(P.ordre[k % 8]); },      /* les 8 types, dans un ordre tiré au hasard à chaque série */      /* la première question vient quand les deux lances se sont plantées (ENTREE_LANCE.fin) */
    maj: P => majLance(P),
    effetBon: P => { P.eclat = 30; son("bon"); },
    finir: P => { P.fin = 1; $("aideTouches").textContent = "← → : marcher. ↑ : sauter."; },
    passer: P => { P.fin = 1; },
    attente: P => gardien.etat === "fini" ? (P.murCasse ? "Le mur a volé en éclats : le passage est libre ! Sors par la droite." : P.tombe ? "Gungnir s'illumine… et lance une onde de choc !" : "Les lances remontent dans la voûte : tu es libre ! Mais un mur de roche ferme le tunnel, à droite…") : P.t < ENTREE_LANCE.fin ? "Avance dans le tunnel… Au-dessus de toi, une lance d'or immense descend de la voûte. C'est la lance d'Odin." : "Gungnir descend par paliers. Calcule vite : 5 calculs avant qu'elle n'arrive sur toi !",
    aide: "Cherche les nombres qui vont bien ensemble, et calcule de tête.",
    transition: "Derrière le mur effondré, le tunnel descend sous la montagne… et s'arrête au bord d'un lac noir et immobile. Dans l'eau, une longue forme ondule… des anneaux verts sortent de l'eau, puis replongent."
  },
  {
    titre: "Escale 5", nom: "Le lac souterrain", court: "Lac", sorte: "lac", sansVol: true,
    depart: [6, 70], blocs: [[0, 82, 64, 98]],
    eau: { x0: 64, x1: 240, y: 126 },
    zone: { x: 46, y: 66, w: 18, h: 16 }, qui: () => "Le lindorm, le serpent du lac",
    bonnes: 5, compteur: "Énigmes du serpent :", muninn: null,
    init: () => ({ piliers: 0, pil: [0, 0, 0, 0, 0], eclat: 0, aff: .55, cible: .55, grad: 1 }),
    question: (k, P) => { P.marque = null; P.verdict = null; P.joue = null; P.geste = 0; return mLac(k); },
    /* après la réponse : la marque de l'élève sur l'échelle, puis la cascade ou le tourbillon jusqu'au bout ; ensuite seulement, on valide */
    suiteApresBon: "✅ L'eau s'est arrêtée sur ta marque.", garderTexte: true,
    /* les cinq énigmes réussies : le serpent vient à la corniche, le crapaud saute sur son dos, et il l'entraîne au fond du lac */
    finir: P => { P.fin = { t: 0 }; },
    jouerAvant: (P, q, lu, fin) => { P.marque = lu.valeur; P.joue = { fin, ok: lu.ok, arret: 0 }; son("magie"); },
    maj: P => {
      if (P.eclat > 0) P.eclat--;
      if (P.fin) {
        const Fi = P.fin; Fi.t++; P.leve = Math.min(1, (P.leve || 0) + .02);
        const pts = P.ptsSerpent, dos = pts && pts[0];      /* il saute sur la tête du serpent */
        if (Fi.t === 70) { son("saut"); Fi.de = [heros.x + HW / 2, heros.y + HH]; heros.etat = "porte"; heros.vx = heros.vy = 0; }
        if (Fi.t >= 70 && dos) {
          const u = Math.min(1, (Fi.t - 70) / 26), [x0, y0] = Fi.de, x = x0 + (dos[0] - x0) * u, y = y0 + (dos[1] - 3 - y0) * u - 22 * Math.sin(u * Math.PI);
          heros.x = x - HW / 2; heros.y = y - HH; heros.dir = 1;      /* il saute droit devant lui, vers le serpent */
          if (Fi.t === 96) { son("plouf"); heros.invisible = true; P.surTete = true; }      /* accroché : le lac le dessine sur la tête, orienté comme le serpent */
        }
        if (Fi.t > 110) P.fuite = (P.fuite || 0) + 1;      /* il s'enfonce dans l'eau et part vers la droite, le crapaud sur la tête */
        if (Fi.t === 130) son("vague");
        if (Fi.t >= 260) { P.fin = null; plateauFranchi(); }
        niv.eau.y = yEau(P.aff);
        return;
      }
      if (P.choc > 0) P.choc--;
      if (!P.joue && P.geste) P.geste = anime(P.geste, 0, .03);
      if (P.joue) {
        const J = P.joue, but = question ? question.a / question.b : P.cible;
        const ec = but - P.aff;
        P.cible = but; P.aff += Math.sign(ec) * Math.min(Math.abs(ec), .005); niv.eau.y = yEau(P.aff);
        if (Math.abs(ec) < .001 && ++J.arret === 1) P.verdict = J.ok ? "ok" : "ko";      /* la marque devient verte ou rouge ; le son vient avec la validation */
        if (J.arret > 20) { P.joue = null; J.fin(); }
        return;
      }
      // l'échelle : le niveau de la question ; après la réponse, le résultat, gradué au dénominateur commun
      const q = question || questionCorrigee;
      if (q && q.jauge) { P.grad = q.jauge.m; P.grad0 = q.jauge.g0; P.depart = q.jauge.avant; P.cible = question ? q.jauge.avant : q.a / q.b; }      // l'échelle est graduée au dénominateur commun
      if (question) P.aff = anime(P.aff, P.cible, .02); else P.aff = anime(P.aff, P.cible, .004);      // après la réponse, l'eau monte ou baisse doucement
      niv.eau.y = yEau(P.aff);
    },
    /* pas de gué : un mur invisible au bord de la corniche, le crapaud reste sur sa rive jusqu'à ce que le serpent l'emporte */
    obstacles: (P, o) => { o.push({ x: LAC.x0 - 2, y: 0, w: 2, h: LAC.corniche }); },
    effetBon: P => { P.eclat = 60; son("rune"); },
    passer: P => { P.fin = { t: 0 }; },
    attente: P => gardien.etat === "fini" ? "Le serpent vient à ta corniche et courbe le dos : « Monte, petit crapaud… et retiens ton souffle ! » Il t'entraîne dans les profondeurs du lac…" : gardien.etat === "questions" ? "Le serpent te pose ses énigmes : réussis-en cinq, et il t'emmènera." : "Un lac noir barre la caverne. Une échelle est gravée au bord de l'eau. Avance jusqu'à la corniche : le lindorm, le serpent du lac, viendra te parler.",
    aide: "Écris ta réponse en fraction, par exemple 5/8.",
    transition: "Le serpent t'entraîne au fond du lac, puis il te lâche dans une eau trouble, où l'on ne voit pas bien loin. Sa voix résonne sous l'eau : « Suis le programme, petit crapaud… »"
  },
  {
    /* les profondeurs du lac : suivre un programme « si… sinon si… sinon » sur des dalles de couleur, en vue de crapaud */
    titre: "Escale", nom: "Les profondeurs du lac", court: "Profondeurs", sorte: "profondeurs", sansVol: true,
    fixe: true, bonnes: 1, compteur: "Le chemin :", muninn: null, delai: 50,
    touches: "← → : tourner de 90°. ↑ : avancer d'une case.",
    init: () => ({ gx: 0, gz: 0, dir: 0, px: 0, pz: 0, cap: 0, ph: 0, anim: false, eclat: 0, cogne: 0, dalles: null, tourne: false, t: 0, fin: null }),
    demarrer: P => apres(30, () => { if (!question && gardien.etat === "questions") poserQuestion(); }),
    question: (k, P) => cheminProfondeurs(k, P),
    touche: (e, P) => toucheProfondeurs(e, P),
    maj: P => majProfondeurs(P),
    finir: P => { P.gx += DIRS_PROF[P.dir][0] * 2; P.gz += DIRS_PROF[P.dir][1] * 2; P.fin = { t: 0 }; },      /* le crapaud entre dans le passage */
    attente: P => gardien.etat === "fini" ? "Tu nages dans le passage de la caverne…" : "Le crapaud cherche son chemin dans l'eau trouble…",
    aide: "Après avoir tourné sur une dalle de couleur, avance pour la quitter.",
    transition: "Tu nages dans le passage noyé, sous la montagne… et tu remontes dans une salle immense, où entre un bras de mer. Au milieu, un grand disque de pierre gravé de runes. Autour de lui s'enroule un serpent gigantesque, couvert d'écailles : Jörmungandr, le serpent de mer qui a attaqué ton drakkar !"
  },
  {
    titre: "Escale 6", nom: "La salle du serpent", court: "Serpent", sorte: "disque", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Runes du disque :", muninn: null,
    touches: "Écris ta réponse, puis Entrée.",
    qui: () => "Jörmungandr, le serpent de mer",
    init: () => ({ t: 0, runes: 0, eclat: 0, fin: 0, pose: false, rot: 0, rotCible: 0, saut: 0 }),
    question: k => mDisque(k),
    maj: P => {
      P.t++; if (P.eclat > 0) P.eclat--;
      if (P.t === 60 && !P.pose) { P.pose = true; poserQuestion(); }
      // le disque tourne : un cran (1/8 de tour) par bonne réponse, puis un tour entier à la fin
      const ecart = P.rotCible - P.rot; P.rot += Math.sign(ecart) * Math.min(Math.abs(ecart), Math.max(.004, Math.abs(ecart) * .035));
      if (gardien.etat === "fini" && Math.abs(P.rotCible - P.rot) < .02) { if (P.fin === 0) son("vague"); P.fin = anime(P.fin, 1, .012); }
      if (P.fin >= 1 && !P.ouvert) { P.ouvert = true; afficherQuestion(); }      /* le disque est ouvert : le panneau montre le bouton pour sauter */
      // le saut du crapaud dans le monde ouvert par le disque
      if (P.saut > 0) { P.saut++; if (P.saut === 60) son("magie"); if (P.saut === 100) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.runes = k; P.eclat = 40; P.rotCible += Math.PI / 4; son("rune"); },
    finir: P => { son("magie"); P.rotCible += 2 * Math.PI; afficherQuestion(); },
    bouton: P => gardien.etat === "fini" && P.fin >= 1 && !P.saut ? { texte: "Sauter dans le disque (Entrée)", fn: () => { P.saut = 1; son("saut"); } } : null,
    passer: P => { P.runes = 4; P.fin = 1; P.rot = P.rotCible; },
    testAvancer: P => { if (P.t < 60) { P.t = 59; return true; } return false; },
    attente: P => gardien.etat === "fini" ? (P.fin < 1 ? "Les quatre runes brillent ! Le disque tourne, tourne… et s'ouvre : au milieu, un tourbillon de mer, qui aspire tout vers son centre noir !" : "Jörmungandr ricane : « Passe, petit crapaud… nous nous reverrons. » Le tourbillon t'attend : saute dedans !") : P.t < 60 ? "Tu entres dans la salle… Jörmungandr, enroulé autour d'un grand disque de pierre, te fixe de son œil jaune." : "Jörmungandr souffle sur le disque : des secteurs s'allument…",
    transition: ""      // remplacé par le texte d'arrivée du chemin de la lande
  },
  {
    titre: "Escale 7", nom: "La pierre des aurores", court: "Limace", sorte: "gravure", volVersChemin: true,
    fixe: true, bonnes: 3, compteur: "Gravures :", muninn: null,
    touches: "← → : marcher. ↑ : sauter. Souris : les blocs du programme.",
    init: initGravure, maj: majGravure,
    attente: panneauGravure, garderTexte: true,
    passer: P => { P.faites = [0, 1, 2]; P.pierre = 2; P.exec = null; P.sortie = 1; },
    aide: "La limace part tournée vers le haut. Le nombre de blocs est limité.",
    transition: "Au matin, Huginn, le corbeau d'Odin, t'emporte dans les airs et te dépose dans un pré où fument des sources chaudes. La neige y a fondu… et la terre bouge."
  },
  {
    titre: "Escale 8", nom: "La passerelle de glace", court: "Passerelle", sorte: "passerelle", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors"; },
    depart: [94, 140], blocs: BLOCS_GROTTE,
    obstacles: (P, o) => { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); },
    bonnes: 1, muninn: null,
    touches: "← → : marcher. Espace ou ↑ : sauter. Sur la passerelle : ← → pivoter, espace sauter (ou clic sur une dalle voisine).",
    init: () => ({ vue: "dehors", entree: 0, bute: 0, pont: null, passee: false }),
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 27 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 54) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 207) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "entree"; P.entree = 0; },
    testAvancer: P => { P.vue = "entree"; P.entree = 0; return true; },
    maj: P => { heros.taille = P.vue === "dehors" || P.vue === "entree" ? .72 : 1;      /* vue de loin : le crapaud, plus petit, à l'échelle de la passerelle */
      if (P.vue === "pont") majPont(P); if (P.vue === "entree" && ++P.entree === 34) plateauFranchi(); },
    attente: P => P.vue === "pont" ? `Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent !` : P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !",
    aide: "Pour monter, passe par l'éperon rocheux, à gauche.",
    transition: "Derrière les glaçons, le passage s'enfonce dans une grotte de glace. Ses stalactites portent d'étranges nombres gravés…"
  },
  {
    titre: "Escale 9", nom: "La grotte de glace", court: "Grotte de glace", sorte: "grotte", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors" && P.vue !== "dedans"; },
    depart: [94, 140],
    get blocs() { return P && P.vue === "dehors" ? BLOCS_GROTTE : [[0, 150, 240, 30], [226, 100, 14, 50]]; },
    get sortie() { return P && P.vue === "dedans" && gardien.etat === "fini" ? { cx: 234, sol: 100, r: 6 } : null; },
    obstacles: (P, o) => { if (P.vue === "dehors") { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); } else if (P.chute && P.G) o.push(...piliersGrotte(P.G, P.chute)); },
    bonnes: 2, compteur: "Intruses trouvées :", sansEnchainer: true, muninn: null,
    touches: "← → : marcher. Espace ou ↑ : sauter. Entrée : se placer sous la stalactite.",
    init: () => ({ G: null, montre: null, eclat: 0, chute: null, porte: false, vue: "dedans", entree: 0, dedans: 0, passage: 0, bute: 0, pont: null }),
    demarrer: P => { salleGrotte(P); apres(30, poserQuestion); },
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue === "dedans") { if (P.porte && gardien.etat !== "fini" && heros.auSol && Math.abs(heros.y + HH - 100) < 1 && heros.x + HW / 2 > 229) { P.vue = "passage"; P.passage = 0; heros.vx = 0; son("glace"); } return; }
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 27 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 54) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 207) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); },
    testAvancer: P => { if (P.vue === "dehors" || P.vue === "pont" || P.vue === "entree") { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); poserQuestion(); return true; } if (P.porte && gardien.etat !== "fini") { P.vue = "passage"; P.passage = 0; return true; } return false; },
    question: (k, P) => {
      const G = intrusGrotte([1, 3][k] ?? 3); P.G = G;      /* deux salles seulement : des centièmes, puis le piège des zéros */ P.montre = null; P.chute = null; P.porte = false;
      const n = ecrireM(G.x);
      return { matiere: "maths", placer: true, grotte: n,
        html: `Les stalactites sont rangées dans l'<b>ordre croissant</b>… sauf <b>une</b>, qui n'est pas à sa place !<div class="petit">Place-toi sous l'intruse : toutes les autres vont tomber ! Seule l'intruse tiendra… et te protégera.</div>`,
        correction: "Ce n'était pas l'intruse. Skadi t'a sauvé de justesse !" };
    },
    bouton: P => grottePrete(P) ? (sousStalactite() >= 0 ? { texte: "❄ Je me place ici (Entrée)", fn: () => verifierGrotte(P) } : { texte: "❄ Va sous une stalactite", fn: () => verifierGrotte(P) }) : null,
    maj: P => {
      if (P.vue === "pont") majPont(P);
      if (P.vue === "entree" && ++P.entree === 34) { P.vue = "dedans"; P.dedans = 0; salleGrotte(P); afficherQuestion(); apres(30, poserQuestion); }
      if (P.vue === "dedans" && P.dedans < 30) P.dedans++;
      if (P.vue === "passage") { if (++P.passage === 20) { salleGrotte(P); poserQuestion(); } if (P.passage >= 40) { P.vue = "dedans"; afficherQuestion(); } }
      if (P.vue === "dedans") { const sous = sousStalactite() >= 0; if (sous !== P.sousAff) { P.sousAff = sous; afficherQuestion(); } }
      if (P.eclat > 0) P.eclat--;
      const C = P.chute;
      if (C && !C.verdict) { C.t++; if (C.t === 14 || C.t === 22 || C.t === 30) son("glace"); if (!C.ok && C.t === Math.ceil(departChute(C.g) + 10)) { son("magie"); P.bulle = { t: 0, x0: heros.x, y0: heros.y }; } if (C.t === 52) { C.verdict = true; traiterReponse(C.ok, C.q); } }
      else if (C) C.t++;
      if (P.bulle) {      /* la bulle de Skadi : elle se forme, la stalactite s'y brise, puis elle ramène le crapaud au départ */
        const B = P.bulle, b = ++B.t, y2 = 150 - HH;
        let x = B.x0, y = B.y0;
        if (b > 12) y = B.y0 - 5 * douxB((b - 12) / 14);      /* elle se soulève à peine (la stalactite flotte juste au-dessus) */
        if (b > 30) x = B.x0 + (4 - B.x0) * douxB((b - 30) / 70);      /* puis glisse jusqu'au départ */
        if (b > 100) y = B.y0 - 5 + (y2 - B.y0 + 5) * douxB((b - 100) / 22);
        Object.assign(heros, { x, y: y + Math.sin(b / 9) * (b > 26 && b < 100 ? 1.5 : 0), vx: 0, vy: 0, dir: b > 30 && b < 100 ? -1 : 1, etat: "porte" });
        if (b === 124) son("plouf");
        if (b > 130) { P.bulle = null; Object.assign(heros, { auSol: true, dir: 1 }); }
      }
    },
    dessinerDevant: (P, t) => {
      const B = P.bulle; if (!B || P.vue !== "dedans") return;
      const cx = heros.x + HW / 2, cy = heros.y + HH / 2, b = B.t, r = 13 * Math.min(1, b / 5) * (b > 124 ? 1 + (b - 124) / 6 : 1), a = b > 124 ? Math.max(0, 1 - (b - 124) / 6) : 1;
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, r); g.addColorStop(0, "rgba(230,250,255,.08)"); g.addColorStop(.8, "rgba(160,220,255,.16)"); g.addColorStop(1, "rgba(200,240,255,.4)");
      ctx.fillStyle = g; rond(cx, cy, r);
      ctx.strokeStyle = `rgba(225,248,255,${.7 + .2 * Math.sin(t / 6)})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(cx, cy, r * .75, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      for (let j = 0; j < 4; j++) { const an = t / 14 + j * Math.PI / 2; ctx.fillStyle = "rgba(200,255,235,.8)"; rond(cx + Math.cos(an) * (r + 2), cy + Math.sin(an) * (r + 2), .5); }
      ctx.restore();
    },
    effetBon: P => { P.eclat = 30; son("bravo"); P.porte = true; heros.etat = "libre"; },
    effetFaux: P => { P.montre = [P.G.p]; son("faux"); },
    apresFaux: P => { P.bulle = null; P.vue = "dedans"; P.porte = false; P.chute = null; Object.assign(heros, { x: 4, y: 150 - HH, vx: 0, vy: 0, auSol: true, dir: 1, etat: "libre" }); poserQuestion(); },      /* ramené au départ par Skadi : une autre intruse, du même genre */
    attente: P => P.vue === "pont" ? `Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent !` : P.vue === "dehors" ? (P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !"): P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : gardien.etat === "fini" ? "La grotte s'ouvre sur l'autre rive ! Saute de stalactite en stalactite jusqu'à la lumière." : P.vue === "ecrase" ? "Aïe ! La stalactite t'est tombée dessus…" : P.porte ? "Sors de là : le passage est en haut, à droite. Monte sur les stalactites tombées pour l'atteindre !" : "Dans la grotte de glace, des nombres sont gravés sur les stalactites… Skadi t'attend au fond.",
    aide: "Place-toi sous l'intruse.",
    transition: "Tu traverses toute la grotte et ressors de l'autre côté, au matin, sur un plateau enneigé presque au sommet. La voix de Skadi résonne sur le plateau : « J'ai changé quatre corbeaux d'Odin en lièvres des neiges, et ils se cachent sous la neige. Prends mon arc magique, petit crapaud : chasse-les ! Chaque flèche qui touche rend son corbeau à Odin. »"
  },
  {
    titre: "Escale 10", nom: "La chasse magique de Skadi", court: "Chasse", sorte: "boules", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Corbeaux libérés :", delai: 95, muninn: null,
    touches: "Souris : clic pour viser. Clavier : ← → déplacer le viseur, ↑ zoomer, ↓ dézoomer, Entrée : tirer.",
    init: () => ({ vise: null, fen: { a: 0, W: 300 }, ouvre: null, choisie: false, cibles: [], touchees: [], app: 99, boule: null, impact: null, montre: null, splat: 0, fin: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => {
      const T = tirageBoules(k); P.montre = null; P.fen = { a: 0, W: 300 }; P.ouvre = null; P.vise = null; P.choisie = false;
      P.cibles = []; P.rate = null; P.app = 99;
      return { matiere: "maths", placer: true, r: T.r,
        html: `Un lièvre de Skadi se cache sous la neige, au point<div class="gros">${T.ecrit}</div>Vise juste : touché, il redeviendra corbeau !<div class="petit">De loin, on ne voit que les unités : vise une zone, puis agrandis-la.</div>`,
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
    attente: P => gardien.etat === "fini" ? "Les quatre lièvres sont redevenus des corbeaux et s'envolent vers Odin ! La voix de Skadi résonne : « Quelle chasse, petit crapaud ! »" : "Skadi t'a prêté son arc magique. Couché dans la neige, vise bien…",
    aide: "« ↩ Dézoomer », en haut à gauche, pour revoir de plus loin.",
    transition: "Le ciel s'assombrit, le vent se lève : une tempête de neige arrive ! Skadi surgit dans la tourmente : « Vite, un igloo ! »"
  },
  {
    titre: "Escale 11", nom: "L'igloo dans la tempête", court: "Igloo", sorte: "igloo", sansVol: true,
    touches: "Écris ta réponse avec l'unité (ex. 24 dm^3), puis Entrée.",
    depart: [4, 140], blocs: [[0, 150, 240, 30], [70, 142, 24, 8], [112, 136, 18, 14]],
    zone: { x: 150, y: 134, w: 22, h: 16 }, qui: () => "Skadi, la déesse de l'hiver",
    // la vue de côté seulement au début ; ensuite on tourne autour de l'igloo, à hauteur de crapaud (igloo.js)
    get fixe() { return !!P && P.vue !== "dehors"; },
    bonnes: 4, compteur: "Rangées de blocs :", muninn: null, sansEnchainer: true,
    init: () => ({ vue: "approche", app: 0, blanc: 0, couches: 0, aff: 0, eclat: 0, calme: 0, vent: .6, phi: 0, ska: TOUR.debut, rafale: 0, secousse: 0, souffle: 0 }),
    /* le type de chaque question est tiré une fois : après une erreur, on repose le même type (autres nombres) */
    question: (k, P) => { const T = P.typesQ || (P.typesQ = {}); if (!T[k]) T[k] = choisir(k < 2 ? [mVolumeBloc, mCubes] : [mFonte, mNombreBlocs, mHauteurPave]); return T[k](); },
    maj: majIgloo,
    apresMouvement: P => {
      if (P.vue !== "dehors" || P.suit || gardien.etat !== "attend" || heros.etat !== "libre" || suiteEnAttente) return;
      // le vent vient de la droite : il freine, et ses rafales repoussent le crapaud (encore plus quand il saute)
      const raf = ventCote(P), x = heros.x; heros.x = Math.max(0, heros.x - (1 + 2.1 * raf));
      if (obstacles().some(o => recouvre(boiteHeros(), o))) heros.x = x;
    },
    toucher: P => entrerTempete(P),
    testAvancer: P => avancerIglooTest(P),
    effetBon: (P, k) => { P.couches = k; P.eclat = 30; son("bois"); if (k < 4) P.pause = 36; },
    effetFaux: P => { P.rafale = 30; P.secousse = 12; son("vent"); },
    passer: P => { P.couches = 4; },
    finir: P => finirIgloo(P),
    dessinerDevant: devantIgloo,
    attente: P => gardien.etat === "fini" ? (P.final < TOUR.fin_.calme ? "La dernière rangée est posée… et la tempête tombe d'un coup !" : "L'igloo est fini, son entrée brille dans la nuit : entre te mettre au chaud !")
      : P.vue === "approche" ? "Le ciel se couvre, le vent se lève… Tu t'enfonces dans la tempête, vers Skadi."
      : P.vue === "dehors" ? (P.suit ? "Une bourrasque t'emporte…" : "La tempête te repousse en arrière ! Avance jusqu'à Skadi, près de l'igloo, en sautant par-dessus les congères.")
      : P.marche || P.pause ? "Skadi fait le tour de l'igloo dans la tempête… Ne la perds pas des yeux !" : "Skadi se retourne…",
    aide: "Réponds avec l'unité : 24 dm^3 ou 12 L.",
    transition: "La tempête hurle toujours dehors. Bien au chaud dans l'igloo, tu fermes les yeux…"
  },
  {
    titre: "Un rêve", nom: "Le lac des reflets", court: "Rêve", sorte: "reve", chemin: true, sansVol: true,
    fixe: true, bonnes: 5, pointFaux: 3, compteur: "Ruses de Loki :",      /* pas de question reposée : une erreur coûte 3 points et la ruse est perdue */ muninn: null,
    touches: "Flèches : ↑ avancer, ↓ reculer, ← → tourner. Touches 1 et 2 : Vrai ou Faux.",
    // pas de bulle dans la scène : la ruse et la distance s'affichent seulement dans le panneau de droite
    sansEnchainer: true,       // pas de question d'office : bouton Continuer, il se change en deux renards, puis il pose son énigme
    init: () => ({ t: 0, pret: false, plonge: false, px: 0, pz: 0, cap: 0, lx: 0, lz: 3.4, ox: 0, oz: 3.4, vole: false, fuite: false, pouf: 0, vit: 0, av: 0, eclat: 0, vus: 0,
      fx: .5, fz: 3.4, fdx: .5, fdz: 3.4, ftx: .5, ftz: 3.4, fu: 1, qF: 0, vrais: [], vu: 0, cache: 0, parle: false, outils: { cC: false, cLS: false, cSB: false, cBL: false, mSB: false, mLB: false, mLS: false }, R: [], Rold: [], cibles: [], erre: true, phase: "erre", plan: null, parcours: 0, appuis: { gauche: 0, droite: 0, saut: 0 }, avant: {} }),
    // Loki affirme une distance entre le crapaud et son renard (à lire sur les cercles) : vrai… ou mensonge
    question: (k, P) => { P.vus++; return qDistanceRenard(k, P); },
    maj: P => {
      if (!P.plonge) return;      // on attend que l'élève choisisse de plonger dans le rêve
      if (P.t < REVE.arrivee) P.t = REVE.arrivee;      // on s'endort, et directement la scène du rêve (sans fondu)
      if (P.t < REVE.arrivee || P.pret) P.t++;
      if (P.pouf < 199) P.pouf++; if (P.eclat > 0) P.eclat--;
      if (P.t === REVE.sommeil + 40) son("magie");
      if (!P.affiche) { P.affiche = true; afficherQuestion(); }      // le texte du rêve, une seule fois (pas à chaque image : sinon les boutons du panneau, sans cesse refaits, répondent mal)
      // l'élève dirige le crapaud sur ce plan sans bornes (pas pendant une question ni une correction)
      let bouge = false;
      const cap = P.cap || 0;
      if (P.pret) { }
      else if (P.t >= REVE.arrivee && !suiteEnAttente) {
        // pendant la course des renards, le crapaud tourne seulement sur place ; pendant la question, il peut se promener
        const f = P.phase === "course" || (question && P.plan && P.plan.X === "C") ? 0 : (touches.saut ? 1 : 0) - (touches.bas ? 1 : 0), c = (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
        P.cap = cap + c * .035; P.px += Math.sin(P.cap) * f * .035; P.pz += Math.cos(P.cap) * f * .035; bouge = f !== 0 || c !== 0; P.sens = { c, f };
        // au départ, le crapaud erre seul : au bout de 20 bonds, Loki surgit devant lui (d'un renard, dans une fumée verte) avec sa première énigme
        // il faut aussi avoir fait au moins 5 bonds en tournant à gauche, 5 en tournant à droite et 5 en avançant (on compte les bonds faits, touche maintenue ou non)
        if (P.erre) { P.parcours += Math.abs(f) * .035;
          const A = P.appuis;
          if (P.parcours >= 20 * BOND_REVE && A.gauche >= 5 && A.droite >= 5 && A.saut >= 5) { P.erre = false; P.phase = "viens"; P.lx = P.ox = P.px + Math.sin(P.cap) * 6 * BOND_REVE; P.lz = P.oz = P.pz + Math.cos(P.cap) * 6 * BOND_REVE; P.vole = true; P.pouf = RENARD_REVE.arrive; P.vu = 0; P.R = []; P.Rold = []; P.cibles = [{ x: P.lx, z: P.lz, c: "L" }]; /* Loki surgit seul, dans la fumée */ son("magie"); afficherQuestion(); } }
      }
      P.vit = anime(P.vit, bouge ? 1 : 0, .12); const av = P.av; P.av += P.vit * .045;
      if (P.vit > .5 && Math.floor(P.av * 3) > Math.floor(av * 3)) { son("saut"); const S = P.sens || {}; if (P.erre && P.appuis) { if (S.c < 0) P.appuis.gauche++; if (S.c > 0) P.appuis.droite++; if (S.f > 0) P.appuis.saut++; } }
      // Loki file vers l'horizon quand toutes ses ruses sont déjouées
      if (gardien.etat === "fini" && !P.fuite) { P.fuite = true; fuirLoki(P, P.lx + Math.sin(cap) * 14, P.lz + Math.cos(cap) * 14); }
      // quand le crapaud touche Loki, Loki se change en renard vert ; Sölvi (argent) et Brúni (brun) surgissent de sa fumée, et les trois filent
      const F = RENARD_REVE, pose = !P.vole || P.pouf >= F.arrive + F.fin * .6;
      // le crapaud n'a pas à rejoindre Loki : un bouton « Continuer » lance la ruse suivante
      // quand Loki et le renard sont à leur place, Loki pose son énigme
      if (P.phase === "course" && P.pouf >= F.arrive + F.fin && !question && !suiteEnAttente) { P.phase = "question"; poserQuestion(); }
      // la distance jusqu'à Loki, aussi dans le panneau (mise à jour quelques fois par seconde)
      if ((P.k = (P.k || 0) + 1) % 8 === 0) { const e = document.getElementById("distLoki"); if (e) e.textContent = distanceLoki(P); }
      if (P.t >= REVE.fin) plateauFranchi();
    },
    effetBon: P => { P.eclat = 30; son("rune"); P.phase = "viens"; },
    effetFaux: P => { P.phase = "viens"; },
    apresFaux: () => { etapePerdue(); if (gardien.etat === "questions" && P.phase === "viens" && !P.fuite) { planReve(P); P.phase = "course"; son("magie"); } afficherQuestion(); },      // un seul « Continuer » après une erreur
    bouton: P => P.plonge && !P.erre && P.phase === "viens" && !suiteEnAttente && !P.fuite && !question && gardien.etat === "questions" ? { texte: "Continuer (Entrée)", fn: () => { planReve(P); P.phase = "course"; son("magie"); afficherQuestion(); } }
      : !P.plonge ? { texte: "🌙 Plonge-toi dans ce rêve (Entrée)", fn: () => { P.plonge = true; P.t = REVE.arrivee; son("magie"); afficherQuestion(); } } : gardien.etat === "fini" && !P.pret ? { texte: "🌙 Continuer le rêve (Entrée)", fn: () => { P.pret = true; P.t = REVE.pause; son("allume"); afficherQuestion(); } } : null,
    testAvancer: P => { if (P.t < REVE.arrivee) { P.plonge = true; P.t = REVE.arrivee; return true; } return false; },
    passer: P => { P.pret = true; P.t = REVE.pause; },
    reglages: P => reglagesReve(P),
    attente: P => !P.plonge ? "La tempête hurle autour de l'igloo. Bien au chaud, tu fermes les yeux… et tu t'endors. Ce qui va suivre n'est qu'un rêve… et pourtant, les points gagnés ou perdus, eux, seront bien réels !"
      : P.pret ? "Le rêve continue…"
      : gardien.etat === "fini" ? "Loki éclate de rire : « Pas mal, petit crapaud ! » Il disparaît dans une fumée verte,."
      : P.t < REVE.sommeil ? "Tes paupières sont lourdes… tu sombres doucement dans le sommeil…"
      : P.t < REVE.arrivee ? "Peu à peu, des lueurs flottent dans le noir… tu fais un rêve étrange."
      : P.erre ? "Tu es seul dans une étendue sans fin, sous les aurores. Erre où tu veux, de bond en bond…"
      : P.phase === "course" ? "Loki se change en renard vert ! De sa fumée surgissent Sölvi, le renard argent, et Brúni, le renard brun… Ils filent !"
      : P.vus === 0 ? "Loki : « Je suis Loki. Je dis toujours la vérité… ou pas ! »<br>+1 si tu as raison, −3 s'il t'a eu !"
      : "Loki : « Une autre ruse ? »",
    aide: "C : toi. L : Loki. S : Sölvi, le renard argent. B : Brúni, le renard brun.",
    transition: "Loki a disparu… Autour de toi, dans le rêve, trois lueurs s'allument, chacune portant un nombre."
  },
  {
    titre: "Un rêve", nom: "Les lueurs du rêve", court: "Lueurs", sorte: "grandeur", chemin: true, sansVol: true,
    fixe: true, bonnes: 5, compteur: "Lueurs justes :", muninn: null, sansBlocage: true, delai: 45,      /* on ne bloque pas : bon ou pas, on passe au calcul suivant */
    touches: "← → : te tourner vers une lueur. ↑ : y aller.",
    init: () => ({ t: 0, plonge: true, erre: true, px: 0, pz: 0, cap: 0, capC: 0, vit: 0, av: 0, R: [], Rold: [], cibles: [], outils: {}, pierres: [], saut: null, chrono: CHRONO_GRANDEUR, fin: 0, eclat: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => qGrandeur(k, P),
    touche: (e, P) => toucheGrandeur(e, P),
    maj: P => majGrandeur(P),
    effetBon: P => { P.eclat = 24; son("rune"); },
    finir: P => { P.fin = 1; },
    attente: P => P.fin ? "Les cinq lueurs brillent ensemble… puis s'éteignent. Le rêve continue." : "Des lueurs s'allument autour de toi…",
    aide: "Tourne-toi vers une lueur avec ← →, puis bondis dessus avec ↑."
  },
  {
    titre: "Escale", nom: "Le Bifröst", court: "Bifröst", sorte: "bifrost", sansVol: true, final: true,
    fixe: true, bonnes: 7, compteur: "Bonds sur l'arc-en-ciel :", muninn: null,
    touches: "Écris un nombre, puis Entrée.",
    qui: () => "Heimdall, le gardien du pont",
    init: () => ({ t: 0, av: 0, cible: 0, defile: 0, bond: 0, appel: 0, pose: false, fin: 0, porte: 0 }),
    question: k => enigmeHeimdall(k),
    maj: P => {
      P.t++; if (P.appel > 0) P.appel--;
      if (P.t === 70 && !P.pose) { P.pose = true; P.appel = 60; son("cor"); poserQuestion(); }
      // on avance sur l'arc-en-ciel : doucement, par bonds
      const ecart = P.cible - P.av, v = Math.min(Math.abs(ecart), .0035 + Math.abs(ecart) * .02);
      if (ecart > .0005) { P.av += v; P.defile += v * 9; P.bond += .22; } else P.bond = 0;
      // au bout du pont, on reste devant Asgard : la grande porte s'ouvre, Huginn sort… et le voyage s'achève
      if (gardien.etat === "fini" && P.av > .995) { P.fin = anime(P.fin, 1, .012); if (P.fin >= 1) { ++P.porte; if (P.porte === FIN_BIFROST.dezoom) lancerMusiqueFinale(); if (P.porte === FIN_BIFROST.fin) plateauFranchi(); } }      /* la musique de fin commence quand on recule */
    },
    effetBon: (P, k) => { P.cible = k / 8; P.appel = 40; son("magie"); },
    finir: P => { P.cible = 1; son("cor"); $("aideTouches").textContent = ""; afficherQuestion(); },      /* la montée finale : plus de touches */
    passer: P => { P.cible = P.av = 1; P.fin = 1; $("aideTouches").textContent = ""; },
    testAvancer: P => { if (P.t < 70) { P.t = 69; return true; } return false; },
    attente: P => gardien.etat === "fini" ? (P.fin < 1 ? "Le dernier bond ! Te voilà au pied d'Asgard, devant la grande halle d'or d'Odin…" : "La grande porte s'ouvre dans un flot de lumière. Heimdall s'incline : « Bienvenue à Asgard, petit crapaud d'or. Tu es arrivé à temps pour Jól ! » Puis tout s'éloigne… et le lindorm et Huginn, tout en argent, viennent veiller sur Asgard.") : P.t < 70 ? "Tu poses une patte sur l'arc-en-ciel : il tient ! Il monte, monte… jusqu'à une halle d'or qui flotte devant le grand frêne Yggdrasil : Asgard." : gardien.justes === 0 ? "Au loin, le cor de Heimdall résonne. Le gardien du pont ne laisse passer que les esprits malins : ses énigmes sont les plus difficiles du voyage." : "Un bond de plus sur l'arc-en-ciel : la halle d'or se rapproche…",
  }
];
// ---------- Loki, le dieu malin, revient à chaque escale : une question sur la liste, il affirme un résultat faux ----------
let muninnAff = 0;
function dessinerMuninnScene(t) {
  const q = question || (suiteEnAttente && questionCorrigee);
  muninnAff = anime(muninnAff, q && q.muninn && niv.sorte !== "reve" ? 1 : 0, .04);
  if (muninnAff <= 0) return;
  ctx.save(); ctx.globalAlpha = muninnAff; repaireLoki(t); ctx.restore();
}
// ---------- LE RÊVE : endormi dans l'igloo, le crapaud rêve qu'il entre dans la caverne de Loki ----------
// le rêve se déroule lentement : l'endormissement (0 → 90), l'image qui émerge du flou (90 → 300), Loki qui parle (330)
const REVE = { sommeil: 50, net: 160, arrivee: 180, pause: 400, fin: 560 };      // endormissement et apparition du rêve : 3 s (180 images)
// Les trois personnages ont une lettre : L (Loki), S (Sölvi, le renard argent), B (Brúni, le renard brun).
// Chaque question porte sur l'un d'eux, X : « X est plus proche de Y que de Z » ou « X est aussi loin de Y que de Z ».
// On tranche avec la médiatrice de [YZ] (de quel côté est X ? est-il dessus ?) ou avec le cercle de centre X (Z est-il dedans, dehors, dessus ?).
const NOMS_REVE = { L: "Loki", S: "Sölvi", B: "Brúni" };
const CERCLE_REVE = { L: "S", S: "B", B: "L" };      // les trois cercles proposés : de centre L passant par S, de centre S passant par B, de centre B passant par L
function planReve(P) {
  if (P.outils) for (const k in P.outils) P.outils[k] = false;      // une nouvelle épreuve : tous les boutons de tracé se désenclenchent
  const Bd = BOND_REVE, ordre = [["C", "dist"], ["L", "plus"], ["S", "plus"], ["C", "cmp"], ["B", "aussi"]];
  const tous = [["L", "plus"], ["L", "aussi"], ["S", "plus"], ["S", "aussi"], ["B", "plus"], ["B", "aussi"], ["C", "dist"], ["C", "cmp"]];
  const [X, sorte] = gardien.justes < ordre.length ? ordre[gardien.justes] : tous[hasard(tous.length)];
  // C : le crapaud (« tu ») ; ces questions-là se lisent avec les cercles de centre C (un par bond) et la distance à Loki
  const Fr = Math.random() < .5 ? "S" : "B", [Y, Z] = { L: ["S", "B"], S: ["L", "B"], B: ["L", "S"], C: [Fr, "L"] }[X];
  let vrai = Math.random() < .5; if (P.vrais.length >= 2 && P.vrais.slice(-2).every(v => v === vrai)) vrai = !vrai; P.vrais.push(vrai);
  const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), deg = Math.PI / 180, ang = p => Math.atan2(p.x - P.px, p.z - P.pz);
  const pt = (a, n) => ({ x: P.px + Math.sin(a) * n * Bd, z: P.pz + Math.cos(a) * n * Bd });
  let pos = null;
  for (let n = 0; n < 5000 && !pos; n++) {
    const q = {}; q[Y] = pt(Math.random() * 2 * Math.PI, 8 + hasard(10)); q[Z] = pt(Math.random() * 2 * Math.PI, 8 + hasard(10));
    if (sorte === "aussi") {      // X sur la médiatrice de [YZ], ou juste à côté
      const a = q[Y], b = q[Z], d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, t = (Math.random() * 2 - 1) * 16 * Bd;
      const dec = vrai ? 0 : (Math.random() < .5 ? -1 : 1) * (.6 + Math.random() * .5) * Bd;
      q[X] = { x: (a.x + b.x) / 2 - uz * t + ux * dec, z: (a.z + b.z) / 2 + ux * t + uz * dec };
    } else if (X === "C") { q.L = pt(Math.random() * 2 * Math.PI, 8 + hasard(10)); const o = Fr === "S" ? "B" : "S"; q[o] = pt(Math.random() * 2 * Math.PI, 8 + hasard(10)); }
    else q[X] = pt(Math.random() * 2 * Math.PI, 8 + hasard(10));
    const L = q.L, dCL = Math.hypot(L.x - P.px, L.z - P.pz);
    if (dCL < 7 * Bd || dCL > 20 * Bd) continue;
    const ps = [q.L, q.S, q.B]; let ok = true;
    for (let i = 0; i < 3 && ok; i++) for (let j = i + 1; j < 3 && ok; j++) {
      if (Math.hypot(ps[i].x - ps[j].x, ps[i].z - ps[j].z) < 4 * Bd || ecart(ang(ps[i]), ang(ps[j])) < 30 * deg) ok = false;      // jamais l'un derrière l'autre
    }
    for (const p of ps) { const dC = Math.hypot(p.x - P.px, p.z - P.pz); if (dC < 7 * Bd || dC > 20 * Bd) ok = false; }      // tous loin du crapaud, mais pas trop
    if (!ok) continue;
    if (X === "C") {      // le renard et Loki sur des cercles de centre C (des nombres entiers de bonds), à 1 ou 2 bonds près l'un de l'autre pour « cmp »
      const nF = Math.round(Math.hypot(q[Fr].x - P.px, q[Fr].z - P.pz) / Bd), nL = Math.round(dCL / Bd);
      if (sorte === "cmp" && (nF === nL || Math.abs(nF - nL) > 2)) continue;
      pos = q; break;
    }
    const dY = Math.hypot(q[X].x - q[Y].x, q[X].z - q[Y].z), dZ = Math.hypot(q[X].x - q[Z].x, q[X].z - q[Z].z);
    if (sorte === "plus" && (Math.abs(dY - dZ) < .8 * Bd || Math.abs(dY - dZ) > 2.2 * Bd)) continue;      // près de la médiatrice, sans être dessus
    pos = q;
  }
  let s2 = sorte; if (!pos) { const a = P.cap || 0; pos = { L: pt(a, 11), S: pt(a + 2, 9), B: pt(a - 2, 13) }; s2 = X === "C" ? "dist" : "plus"; }      // (secours, très rare)
  // deux tracés tranchent (le cercle de centre X et la médiatrice qui ne passe pas par X) : on n'en laisse qu'un, au hasard, parmi les autres boutons
  const utiles = X === "C" ? null : [{ L: "cLS", S: "cSB", B: "cBL" }[X], { L: "mSB", S: "mLB", B: "mLS" }[X]];
  P.plan = { X, Y, Z, sorte: s2, vrai, sans: utiles ? utiles[hasard(2)] : null };
  /* plus de boutons : le tracé utile s'allume tout seul (les cercles de centre C, ou la médiatrice qui tranche) */
  if (P.outils) P.outils[X === "C" ? "cC" : { L: "mSB", S: "mLB", B: "mLS" }[X]] = true;
  P.qType = X + s2;
  fuirLoki(P, pos.L.x, pos.L.z, [{ x: pos.S.x, z: pos.S.z, c: "argent" }, { x: pos.B.x, z: pos.B.z, c: "brun" }]);
}
// une question : Loki, Sölvi et Brúni sont postés ; Loki affirme, vrai… ou mensonge
function qDistanceRenard(k, P) {
  const { X, Y, Z, sorte } = P.plan, pos = { L: { x: P.lx, z: P.lz }, S: P.R[0], B: P.R[1], C: { x: P.px, z: P.pz } }, N = NOMS_REVE;
  const legende = `<div class="petit">L : Loki · S : Sölvi, le renard argent · B : Brúni, le renard brun</div>`;
  if (X === "C") return qCrapaudReve(P, Y, sorte, pos, legende);
  const d = (a, b) => Math.hypot(pos[a].x - pos[b].x, pos[a].z - pos[b].z), dY = d(X, Y), dZ = d(X, Z), pres = dY < dZ ? Y : Z, loin = dY < dZ ? Z : Y;
  const qui = X === "L" ? "Je suis" : `${N[X]} est`, nom = c => c === "L" ? "moi" : N[c];      // Loki parle : « moi », c'est lui
  let vrai = P.plan.vrai, dit;
  if (sorte === "plus") { const p = vrai ? pres : loin, o = p === Y ? Z : Y; dit = `${qui} plus proche de ${nom(p)} que de ${nom(o)}.`; }
  else dit = `${qui} aussi loin de ${nom(Y)} que de ${nom(Z)}.`;
  // la correction, avec les deux tracés qui tranchent
  const W = CERCLE_REVE[X], V = W === Y ? Z : Y, dW = d(X, W), dV = d(X, V);
  const med = `la médiatrice de [${{ SB: "SB", BS: "SB", LB: "LB", BL: "LB", LS: "LS", SL: "LS" }[Y + Z]}]`, cer = `le cercle de centre ${X} passant par ${W}`;
  const expl = sorte === "aussi" && vrai ? `${N[X]} est sur ${med}, et ${V} est sur ${cer} : ${N[X]} est aussi loin de ${N[Y]} que de ${N[Z]}.`
    : `${N[X]} est du côté de ${N[pres]} par rapport à ${med}, et ${V} est ${dV < dW ? "dans " + cer : "hors du " + cer.slice(3)} : ${N[X]} est plus proche de ${N[pres]} que de ${N[loin]}.`;
  const correction = (vrai ? "Pour une fois, Loki a dit la vérité ! " : "Loki a menti ! ") + expl;
  return { matiere: "maths", html: `<div class="muninn-dit">Loki : « ${dit} Je dis la vérité ! »</div>Vrai ou faux ?`, choix: ["Vrai", "Faux"], bonne: vrai ? 0 : 1, correction, court: true };
}
// une question sur le crapaud (« tu ») : à combien de bonds d'un renard ? plus près d'un renard que de Loki ?
// on lit les distances avec les cercles de centre C (un par bond) ; la distance à Loki est affichée
function qCrapaudReve(P, F, sorte, pos, legende) {
  const N = NOMS_REVE, B = BOND_REVE, nF = Math.round(Math.hypot(pos[F].x - P.px, pos[F].z - P.pz) / B), nL = Math.round(Math.hypot(P.lx - P.px, P.lz - P.pz) / B);
  let vrai = P.plan.vrai, dit, expl;
  if (sorte === "dist") {
    if (P.plan.N === undefined) P.plan.N = vrai ? nF : nF + (nF <= 4 || Math.random() < .5 ? 1 : -1);
    dit = `Tu es à ${P.plan.N} bonds de ${N[F]}.`;
    expl = `${N[F]} est sur le cercle de centre C n° ${nF} : tu es à ${nF} bonds de ${N[F]}.`;
  } else {
    const pres = nF < nL ? F : "L", dire = vrai ? pres : (pres === "L" ? F : "L");
    dit = dire === "L" ? `Tu es plus près de moi que de ${N[F]}.` : `Tu es plus près de ${N[F]} que de moi.`;
    expl = `${N[F]} est sur le cercle de centre C n° ${nF}, et Loki est à ${nL} bonds de toi : tu es plus près de ${pres === "L" ? "Loki" : N[F]}.`;
  }
  const correction = (vrai ? "Pour une fois, Loki a dit la vérité ! " : "Loki a menti ! ") + expl;
  return { matiere: "maths", html: `<div class="muninn-dit">Loki : « ${dit} Je dis la vérité ! »</div>Vrai ou faux ?`, choix: ["Vrai", "Faux"], bonne: vrai ? 0 : 1, correction, court: true };
}
// les outils de tracé, des boutons du panneau (C : le crapaud, L : Loki)
function outilsReve(P) {
  return "";      /* plus de boutons de tracé (choix du prof) : le tracé utile est affiché d'office, voir planReve */
  if (!P.R || P.R.length < 2) return "";      // pas de tracés avant que les renards soient là
  const o = P.outils || {}, bt = (k, t) => P.plan && P.plan.sans === k ? "" : `<button type="button" class="outil-reve${o[k] ? " actif" : ""}" data-outil="${k}" onclick="basculerOutilReve('${k}')">${t}</button>`;
  // une énigme sur le crapaud (C) ne se résout qu'avec les cercles de centre C : ce bouton seul
  if (P.plan && P.plan.X === "C") return `<div class="outils-reve"><div class="col-outils">${bt("cC", "◎ Cercles de centre C<br>un par bond")}</div></div>`;
  // une énigme sur Loki ou un renard : les cercles qui passent par eux et les médiatrices (les cercles de centre C n'y servent pas)
  // deux colonnes : les cercles à gauche, les médiatrices à droite ; deux lignes de texte par bouton
  return `<div class="outils-reve"><div class="col-outils">${bt("cLS", "◯ Cercle de centre L<br>passant par S")}${bt("cSB", "◯ Cercle de centre S<br>passant par B")}${bt("cBL", "◯ Cercle de centre B<br>passant par L")}</div><div class="col-outils">${bt("mSB", "⟂ Médiatrice<br>de [SB]")}${bt("mLB", "⟂ Médiatrice<br>de [LB]")}${bt("mLS", "⟂ Médiatrice<br>de [LS]")}</div></div>`;
}
function basculerOutilReve(k) {
  if (!P || !P.outils) return; const on = !P.outils[k]; for (const j in P.outils) P.outils[j] = false; P.outils[k] = on; son("pion");      // un seul tracé à la fois
  document.querySelectorAll(".outil-reve").forEach(b => b.classList.toggle("actif", !!P.outils[b.dataset.outil]));
}
// la distance jusqu'à Loki, en bonds de crapaud (un bond ≈ 0,26)
// la hauteur de la caméra du rêve, réglée par l'élève avec un curseur du panneau (de 1 à 4 ; 1,6 au départ)
let HAUTEUR_CAM_REVE = 1.6;
const cameraReve = () => `<label class="curseur-cam">🎥 Caméra : basse <input type="range" min="1" max="4" step=".05" value="${HAUTEUR_CAM_REVE}" oninput="HAUTEUR_CAM_REVE = +this.value" onchange="this.blur()" onpointerup="this.blur()" aria-label="Hauteur de la caméra"> haute</label>`;
// la boîte à outils du rêve, sous les réponses, à part de la question : distance à Loki, tracés, légende, caméra
function reglagesReve(P) {
  if (!P.plonge || P.t < REVE.arrivee) return "";
  const pourC = question && P.plan && P.plan.X === "C", loki = !P.erre && P.phase !== "course" && (!question || pourC);
  const conseil = !question ? "" : `<div class="petit">${pourC ? "Reste où tu es : tourne-toi pour lire les cercles." : "Promène-toi pour bien voir la ligne."}</div>`;
  const tr = outilsReve(P);
  return `<div class="boite-reglages"><div class="titre-boite">🧭 Tes outils</div>`
    + (loki ? `<div class="ligne-loki"><span id="distLoki" class="capsule-loki">${distanceLoki(P)}</span></div>` : "")
    + conseil + tr
    + (P.R && P.R.length === 2 ? `<div class="legende-reve">C : toi · L : Loki · S : Sölvi, le renard argent · B : Brúni, le renard brun</div>` : "")
    + `<div class="sep-boite"></div>${cameraReve()}</div>`;
}
const BOND_REVE = .26;      // la longueur d'un bond : l'unité des cercles et de la distance
function distanceLoki(P) { const n = Math.round(Math.hypot(P.lx - P.px, P.lz - P.pz) / BOND_REVE); return `Distance à Loki : ${n} bond${n > 1 ? "s" : ""}`; }
// Loki se change en renard dans une fumée verte, court avec son renard (deux renards : lequel est Loki ?) et réapparaît loin, vers un autre point du plan sans fin, hors de la vue du crapaud
function fuirLoki(P, x, z, R) {
  P.ox = P.lx; P.oz = P.lz; P.vole = true; P.pouf = 0;
  if (x === undefined) {      // (ancien) Loki s'échappe hors de la vue
    const cap = P.cap || 0, a = cap + (Math.random() < .5 ? -1 : 1) * (95 + Math.random() * 85) * Math.PI / 180, d = 5 + Math.random() * 3;
    x = P.px + d * Math.sin(a); z = P.pz + d * Math.cos(a);
  }
  P.lx = x; P.lz = z;
  // les renards d'avant s'effacent ; Loki, le renard vert, file avec Sölvi (argent) et Brúni (brun) qui surgissent de sa fumée (seul s'il file pour de bon)
  P.Rold = P.R; P.R = R || [];
  const c = [{ x, z, c: "L" }, ...P.R];
  P.etaitLoki = true; P.renard = true;      // Loki devient le renard vert pour courir, puis redevient Loki une fois posté
  P.cibles = c;
}
function decorReve(P, t) {
  const k = P.plonge ? P.t : 0;
  const lisse = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // a : l'apparition du rêve, de 0 (noir du sommeil) à 1 (net)
  const a = lisse((k - REVE.sommeil) / (REVE.net - REVE.sommeil));
  ctx.fillStyle = "#0c0a16"; ctx.fillRect(0, 0, L, H);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a; if (a < 1) ctx.filter = `blur(${((1 - a) * 8 * echelle).toFixed(1)}px)`;
    const z = 1.03 + .12 * (1 - a) + .015 * a * Math.sin(t / 90); ctx.translate(L / 2, H / 2); ctx.scale(z, z); ctx.translate(-L / 2, -H / 2);
    lacReve(P, t);
    ctx.restore();
    voileReve(t);
    if (a < 1) { const v = ctx.createRadialGradient(L / 2, H / 2, 0, L / 2, H / 2, 150); v.addColorStop(0, `rgba(12,10,22,${Math.max(0, 1 - 1.6 * a)})`); v.addColorStop(1, `rgba(12,10,22,${Math.min(1, 1.6 - 1.6 * a)})`); ctx.fillStyle = v; ctx.fillRect(0, 0, L, H); }
  }
  // des étincelles : quelques-unes dans le noir, puis toutes
  const n = Math.round(6 + 18 * a);
  for (let j = 0; j < n; j++) { const y = (bruit(j + 500) * H - t * .25 * (.5 + bruit(j))) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = `rgba(210,190,255,${(.3 + .3 * Math.sin(t / 10 + j)) * (P.plonge ? .4 + .6 * lisse(k / REVE.sommeil) : .25)})`; rond(bruit(j + 600) * L, yy, .5); }
  // le sommeil : des « z » qui montent, puis s'effacent quand on plonge
  const zz = P.plonge ? 1 - lisse(k / (REVE.sommeil + 40)) : 1;
  if (zz > 0) for (let j = 0; j < 3; j++) { const u = ((t / 80 + j / 3) % 1); texte("z", 112 + j * 8 + Math.sin(t / 20 + j) * 3, 120 - u * 60, { taille: 8 + j * 3, couleur: `rgba(210,190,255,${.8 * (1 - u) * zz})` }); }
  // on s'enfonce dans le rêve : un voile de lumière violette et rose, pas un réveil
  if (k > REVE.pause + 30) { ctx.fillStyle = `rgba(200,170,255,${Math.min(1, (k - REVE.pause - 30) / (REVE.fin - REVE.pause - 30))})`; ctx.fillRect(0, 0, L, H); }
}
// un joint entre deux pierres taillées : un trait sombre ; ou, si lumineux, une lumière fluorescente qui en filtre et respire
function joint(x, y, w, h, lumineux, t, k) {
  if (!lumineux) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x, y, w, h); return; }
  const p = .55 + .45 * Math.sin(t / (24 + k % 5 * 5) + k * 1.3), c = k % 3 === 1 ? "190,140,255" : "110,255,210";
  ctx.save(); ctx.shadowColor = `rgba(${c},.95)`; ctx.shadowBlur = 5 * echelle * p;
  ctx.fillStyle = `rgba(${c},${.55 + .35 * p})`; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = `rgba(230,255,248,${.5 * p})`; ctx.fillRect(x, y + h * .35, w, h * .3); ctx.restore();
}
// le rêve : une étendue sans fin sous les aurores, où le crapaud suit Loki
function lacReve(P, t) {
  // une étendue sans fin, vide, sous les aurores (comme l'écran de chargement d'un jeu) : un sol sombre et lisse,
  // semé de points de lumière posés au sol, et des éclats qui flottent ; le crapaud pivote et avance, le monde tourne autour de lui
  // le crapaud au centre de l'écran : l'horizon plus haut, et le sol visible tout autour de lui, devant comme derrière
  // la caméra recule et « zoome » (focale FOC plus longue) : moins de grand-angle, donc moins de déformation entre le près et le loin ; le crapaud est à y = hz + K / Z0 ≈ 134 (tout est remonté de 22 : moins de ciel)
  const FOC = 200, Z0 = 7.5, K = FOC * HAUTEUR_CAM_REVE, hz = ((niv && niv.yReve) || 134) - K / Z0, cap = P.cap || 0, co = Math.cos(cap), si = Math.sin(cap);      /* hauteur de caméra = K / FOC, réglable ; l'horizon suit pour que le crapaud reste à y = 134 */      /* caméra à la même hauteur (K / FOC = 1,6), plus loin derrière et moins zoomée : on voit plus large ; le crapaud à y = hz + K / Z0 ≈ 134 */
  // un point du monde (x, z), vu depuis le crapaud qui regarde dans la direction cap : [x écran, y écran, taille] ou null
  const proj = (x, z, h = 0) => { const dx = x - (P.px || 0), dz = z - (P.pz || 0), rx = dx * co - dz * si, Z = dx * si + dz * co + Z0; return Z < .3 ? null : [120 + rx * FOC / Z, hz + K / Z - h * K / Z, Math.min(1.2, 1.54 * FOC / 90 / Z), Z]; };
  ciel("#070a1e", "#1a2a4a", 0, hz);
  // le ciel fait partie de la scène : chaque étoile et chaque voile d'aurore a sa direction fixe (son azimut) ;
  // quand le crapaud tourne, le ciel défile exactement comme le sol (même focale)
  const ecranDe = az => { const d = Math.atan2(Math.sin(az - cap), Math.cos(az - cap)); return Math.abs(d) > 1.2 ? null : 120 + FOC * Math.tan(d); };
  for (let j = 0; j < 900; j++) { const x = ecranDe(bruit(j * 3 + 1) * 2 * Math.PI); if (x === null || x < -2 || x > L + 2) continue; const y = bruit(j * 3 + 2) * (hz - 4), p = .4 + .6 * Math.abs(Math.sin(t / 30 + j)); ctx.fillStyle = `rgba(230,235,255,${.7 * p})`; rond(x, y, .35 + bruit(j * 3 + 3) * .5); }
  // les aurores, immobiles : des voiles posés dans certaines directions du ciel
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let b = 0; b < 3; b++) {
    const coul = ["90,255,170", "120,220,255", "200,120,255"][b];
    for (let x = 0; x < L; x += 2) {
      const a = cap + Math.atan((x + 1 - 120) / FOC);      // la direction de cette colonne de l'écran
      const env = Math.max(0, .5 + Math.sin(2 * a + b * 1.3) * .35 + Math.sin(5 * a + b) * .2);      // les voiles : ici présents, là absents
      if (env <= 0) continue;
      const y = -4 + b * 6 + Math.sin(3 * a + b * 2) * 6 + Math.sin(13 * a) * 1.5, hh = (hz + 8) * (.6 + .35 * Math.sin(4 * a + b));
      const g = ctx.createLinearGradient(0, y, 0, y + hh);
      g.addColorStop(0, `rgba(${coul},0)`); const raie = .7 + .3 * Math.sin(70 * a + b * 3) * Math.sin(23 * a);      // les raies verticales des voiles
      g.addColorStop(.35, `rgba(${coul},${.5 * env * raie})`); g.addColorStop(1, `rgba(${coul},0)`);
      ctx.fillStyle = g; ctx.fillRect(x, y, 2, hh);
    }
  }
  ctx.restore();
  ctx.fillStyle = degrade(hz, H, "#141a3a", "#0b0f24", "#05070f"); ctx.fillRect(0, hz, L, H - hz);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createLinearGradient(0, hz - 6, 0, hz + 14); g.addColorStop(0, "rgba(110,255,200,0)"); g.addColorStop(.35, "rgba(110,255,200,.16)"); g.addColorStop(1, "rgba(150,110,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, hz - 6, L, 20);
  const a = Z => Math.max(0, Math.min(1, 1.15 - Z / 12));
  // les points de lumière posés au sol, un par case invisible autour du crapaud
  const T = .9, ci = Math.floor((P.px || 0) / T), cj = Math.floor((P.pz || 0) / T);
  for (let i = ci - 12; i <= ci + 12; i++) for (let j = cj - 12; j <= cj + 12; j++) {
    const n = (i * 73856093) ^ (j * 19349663), b1 = bruit(n % 9973), b2 = bruit((n >> 3) % 9967), b3 = bruit((n >> 5) % 9949);
    const p = proj((i + b1) * T, (j + b2) * T); if (!p || p[0] < -4 || p[0] > L + 4 || p[1] > H + 2) continue;
    const al = a(p[3]) * (.35 + .4 * b3) * (.7 + .3 * Math.sin(t / 25 + n % 7)), c = b3 > .7 ? "200,160,255" : "120,255,215";
    ctx.fillStyle = `rgba(${c},${al})`; ovale(p[0], p[1], .5 + 1.1 * p[2], .2 + .35 * p[2]);
  }
  // les éclats de lumière qui flottent au-dessus du sol
  const T2 = 3.2, ki = Math.floor((P.px || 0) / T2), kj = Math.floor((P.pz || 0) / T2);
  for (let i = ki - 4; i <= ki + 4; i++) for (let j = kj - 4; j <= kj + 4; j++) {
    const n = Math.abs((i * 92837111) ^ (j * 689287499)), h = .15 + bruit(n % 9931) * .5 + Math.sin(t / 40 + n % 11) * .03;
    const p = proj((i + bruit(n % 9901)) * T2, (j + bruit(n % 9887)) * T2, h); if (!p || p[0] < -4 || p[0] > L + 4 || p[1] < 0) continue;
    const r = 1.6 * p[2] + .3, al = (.5 + .5 * Math.sin(t / 18 + n % 13)) * a(p[3]);
    ctx.fillStyle = `rgba(${n % 3 ? "140,255,220" : "200,160,255"},${.7 * al})`; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(t / 60 + n % 7); ctx.fillRect(-r / 2, -r / 2, r, r); ctx.restore();
  }
  ctx.restore();
  const coussin = (x, y, s, a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, 0, x, y, 20 * s); g.addColorStop(0, `rgba(170,230,255,${.45 * a})`); g.addColorStop(1, "rgba(170,230,255,0)"); ctx.fillStyle = g; ovale(x, y, 20 * s, 6 * s); ctx.restore(); ctx.strokeStyle = `rgba(200,240,255,${.7 * a})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, y, 10 * s, 2.4 * s, 0, 0, 7); ctx.stroke(); };
  // un cercle tracé au sol, centré sur le crapaud et passant par Loki : son rayon, c'est la distance à Loki
  if (P.t >= REVE.arrivee && !P.erre && !P.fuite && !(P.vole && P.pouf < RENARD_REVE.arrive)) {
    const r = Math.hypot(P.lx - P.px, P.lz - P.pz), al = Math.min(1, (P.pouf - (P.vole ? RENARD_REVE.arrive : 0)) / 30);
    // une ligne continue, phosphorescente : un halo vert large et doux, puis un trait fin presque blanc
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round"; const pul = .8 + .2 * Math.sin(t / 14);
    const cercle = (R, cx = P.px, cz = P.pz) => { ctx.beginPath(); let levé = true;
      for (let k = 0; k <= 200; k++) { const a = k / 200 * 2 * Math.PI, p = proj(cx + R * Math.sin(a), cz + R * Math.cos(a)); if (!p || p[1] > H + 20) { levé = true; continue; } if (levé) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); levé = false; } };
    const O = P.outils || {};      // les tracés demandés avec les boutons du panneau
    const Q = P.R.length === 2 ? { L: { x: P.lx, z: P.lz }, S: P.R[0], B: P.R[1] } : null;
    const cc = Q && Object.entries(CERCLE_REVE).find(([c]) => O["c" + c + CERCLE_REVE[c]]);      // le cercle allumé : [centre, point]
    if (Q && O.cC) {      // les cercles de centre C, un par bond, tous pareils ; seul celui qui passe par Loki se distingue
      for (let n = 1; n <= 22; n++) { cercle(n * BOND_REVE); ctx.strokeStyle = `rgba(140,215,255,${.45 * al * pul})`; ctx.lineWidth = .6; ctx.stroke(); }
      cercle(r);
      ctx.shadowColor = "rgba(120,255,170,.95)"; ctx.shadowBlur = 7 * echelle;
      ctx.strokeStyle = `rgba(110,255,160,${.35 * al * pul})`; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = `rgba(200,255,215,${.9 * al * pul})`; ctx.lineWidth = .7; ctx.stroke(); ctx.shadowBlur = 0;
    }
    if (cc) {
      const [c, w] = [Q[cc[0]], Q[cc[1]]]; cercle(Math.hypot(w.x - c.x, w.z - c.z), c.x, c.z);
      ctx.shadowColor = "rgba(120,255,170,.95)"; ctx.shadowBlur = 7 * echelle;
      ctx.strokeStyle = `rgba(110,255,160,${.35 * al * pul})`; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = `rgba(200,255,215,${.9 * al * pul})`; ctx.lineWidth = .7; ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // une médiatrice : la droite des points à égale distance de A et de B (trait doré), avec le milieu de [AB]
    const mediatrice = (ax, az, bx, bz, coul) => {
      const d = Math.hypot(bx - ax, bz - az); if (d < .05) return;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = -(bz - az) / d, uz = (bx - ax) / d;
      ctx.beginPath(); let leve = true;
      for (let k = -300; k <= 300; k++) { const p = proj(mx + ux * k * .15, mz + uz * k * .15); if (!p || p[1] > H + 20) { leve = true; continue; } if (leve) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); leve = false; }
      ctx.shadowColor = `rgba(${coul},.95)`; ctx.shadowBlur = 7 * echelle;
      ctx.strokeStyle = `rgba(${coul},${.4 * al * pul})`; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = `rgba(255,245,225,${.9 * al * pul})`; ctx.lineWidth = .7; ctx.stroke(); ctx.shadowBlur = 0;
      /* le segment [AB], bien visible, et son codage : deux traits égaux sur chaque moitié, l'angle droit au milieu */
      const vx = (bx - ax) / d, vz = (bz - az) / d;
      const ligne = (pts, coul, l1, l2) => { ctx.beginPath(); let lev = true;
        for (const [x, z] of pts) { const p = proj(x, z); if (!p || p[1] > H + 20) { lev = true; continue; } if (lev) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); lev = false; }
        ctx.strokeStyle = `rgba(${coul},${.45 * al})`; ctx.lineWidth = l1; ctx.stroke(); ctx.strokeStyle = `rgba(255,255,245,${.95 * al})`; ctx.lineWidth = l2; ctx.stroke(); };
      const seg = []; for (let k = 0; k <= 60; k++) seg.push([ax + (bx - ax) * k / 60, az + (bz - az) * k / 60]);
      ctx.shadowColor = "rgba(150,220,255,.9)"; ctx.shadowBlur = 5 * echelle; ligne(seg, "150,220,255", 2.6, .9); ctx.shadowBlur = 0;
      const tc = Math.min(.35, d * .06);      /* demi-longueur d'un trait de codage */
      for (const f of [.25, .75]) for (const dec of [-.07, .07]) {
        const cx = ax + (bx - ax) * f + vx * dec * d * .25, cz = az + (bz - az) * f + vz * dec * d * .25;
        ligne([[cx - ux * tc, cz - uz * tc], [cx + ux * tc, cz + uz * tc]], "150,220,255", 2, .9);
      }
      const q = Math.min(.45, d * .08);      /* le petit carré de l'angle droit */
      ligne([[mx + vx * q, mz + vz * q], [mx + vx * q + ux * q, mz + vz * q + uz * q], [mx + ux * q, mz + uz * q]], coul, 2, .9);
      const m = proj(mx, mz); if (m) { ctx.fillStyle = `rgba(255,240,200,${.9 * al})`; rond(m[0], m[1], 1.6 * m[2]); }
    };
        if (Q) for (const [k, a, b] of [["mSB", "S", "B"], ["mLB", "L", "B"], ["mLS", "L", "S"]]) if (O[k]) mediatrice(Q[a].x, Q[a].z, Q[b].x, Q[b].z, "255,140,200");
    ctx.restore();
  }
  // Loki : à chaque question, il disparaît dans une fumée verte et réapparaît plus loin ; son renard court le rejoindre
  const F = RENARD_REVE, pf = P.pouf;
  let fondu = 1; const loki = (p, a) => { a *= (1 - (P.cache || 0)) * fondu; if (!p || a <= .01) return; const g = ctx.globalAlpha; ctx.globalAlpha = g / fondu;      /* l'effacement passe par a (calque), pas deux fois */
    placerDieu(figLoki, {}, ...LOKI_APPUI, p[0], p[1] - 1.5 * p[2], p[2] * .55, t, a);      /* moins grand (avant : .75) */ ctx.globalAlpha = g; };
  const fumee = (p, u) => { if (!p || u < 0 || u > 1) return; const [x, y, s] = p; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let j = 0; j < 9; j++) { const an = j * .7 + 1, r = (6 + 18 * u) * s; ctx.fillStyle = `rgba(110,255,150,${.45 * (1 - u)})`; rond(x + Math.cos(an) * r * .8, y - 14 * s + Math.sin(an) * r * .5 - u * 10 * s, (5 + 5 * u) * s); } ctx.restore(); };
  const ici = proj(P.lx, P.lz), la = proj(P.ox, P.oz);
  const objets = [];      // Loki et les renards, dessinés du plus loin au plus près
  const tete = p => p[0] > 120 ? -1 : 1;      // un renard posté regarde vers le milieu
  if (P.t >= REVE.sommeil - 60 && !P.erre) {
    if (!P.vole) objets.push([ici, () => { if (ici) coussin(ici[0], ici[1], ici[2], .7); loki(ici, Math.min(1, Math.max(0, P.t - REVE.sommeil + 60) / 60)); }]);
    else if (pf < F.part) {
      // dans la fumée : Loki (la première fois en personne, ensuite le renard vert) ; les renards d'avant s'effacent
      const g = pf / F.part;
      objets.push([la, () => { if (!la) return; coussin(la[0], la[1], la[2], .7 * (1 - g)); fumee(la, g * 1.2);
        if (P.etaitLoki) { loki(la, 1 - g); if (g > .5) renard(la[0], la[1] - 1.5 * la[2], la[2] * 1.4, t, 1, 0, (g - .5) * 2, "vert"); }
        else renard(la[0], la[1] - 1.5 * la[2], la[2] * 1.4, t, tete(la), 0, 1, "vert");
        if (g > .5 && P.R.length) { renard(la[0] - 9 * la[2], la[1] - 1.5 * la[2], la[2] * 1.4, t, -1, 0, (g - .5) * 2, "argent"); renard(la[0] + 9 * la[2], la[1] - 1.5 * la[2], la[2] * 1.4, t, 1, 0, (g - .5) * 2, "brun"); } }]);
      for (const r of P.Rold) { const p = proj(r.x, r.z); if (p) objets.push([p, () => { fumee(p, g); renard(p[0], p[1] - 1.5 * p[2], p[2] * 1.4, t, tete(p), 0, 1 - g, r.c); }]); }
    }
    else {
      const u = Math.min(1, (pf - F.part) / (F.arrive - F.part)), e = u * u * (3 - 2 * u), v = pf >= F.arrive ? Math.min(1, (pf - F.arrive) / F.fin) : 0;
      for (const c of P.cibles) {
        const p = proj(P.ox + (c.x - P.ox) * e, P.oz + (c.z - P.oz) * e);
        if (!p) continue;
        const dir = Math.sign((c.x - P.ox) * co - (c.z - P.oz) * si) || 1, pel = c.c === "L" ? "vert" : c.c;
        if (u < 1) objets.push([p, () => renard(p[0], p[1] - 1.5 * p[2] - Math.abs(Math.sin(u * Math.PI * 5)) * 3 * p[2], p[2] * 1.4, t, dir, u * 10, P.fuite ? Math.min(1, (1 - u) * 4) : 1, pel)]);
        else if (P.fuite) { }
        else if (c.c === "L") objets.push([p, () => { coussin(p[0], p[1], p[2], .7 * v); fumee(p, v * 1.2); if (P.renard) renard(p[0], p[1] - 1.5 * p[2], p[2] * 1.4, t, dir, 0, Math.max(0, 1 - v * 2), "vert"); loki(p, Math.min(1, v * 1.4)); }]);      // posté, le renard vert redevient Loki dans une fumée
        else objets.push([p, () => { coussin(p[0], p[1], p[2] * .8, .5 * v); renard(p[0], p[1] - 1.5 * p[2], p[2] * 1.4, t, v < .5 ? dir : tete(p), 0, 1, pel); }]);
      }
    }
  }
  if (niv && niv.solReve) niv.solReve(P, proj, t);      // ce qu'une escale du rêve pose au sol (le dallage), sous le crapaud
  // la caméra est loin derrière le crapaud : ce qui s'approche trop de la caméra (bien derrière le crapaud) s'efface en douceur
  objets.sort((a, b) => (b[0] ? b[0][3] : 0) - (a[0] ? a[0][3] : 0)).forEach(o => {
    const al = o[0] ? Math.max(0, Math.min(1, (o[0][3] - 2.2) / 2)) : 1; if (al <= 0) return;
    ctx.save(); ctx.globalAlpha *= al; fondu = al; o[1](); fondu = 1; ctx.restore();
  });
  // le crapaud, de dos, au centre : quand l'élève le dirige, il bondit sur place et c'est le sol qui défile sous lui
  const v = P.vit || 0, ph = (P.av || 0) * 3 % 1, bond = v * Math.sin(ph * Math.PI), cx = 120, ce = .92 * 1.54 * FOC / 90 / Z0, y0 = hz + K / Z0, cy = y0 - bond * 8;      // y0 : le sol sous le crapaud
  coussin(cx, y0 + 1, ce, .55 + .25 * Math.sin(t / 20) - bond * .4);
  if (v > .3) coussin(cx, y0 + 1 + ph * 12, ce * (1 + ph * .4), (1 - ph) * .6 * v);       // le cercle du dernier bond, qui s'éloigne derrière
  if (!P.sansCrapaud) crapaudDosViking(cx, cy, ce, bond, t);
  if (P.eclat > 0) eclats(cx, cy - 14 * ce, 30 - P.eclat, 10, 14 * ce);
}
// Loki changé en renard : de profil, tourné vers dir (1 à droite, −1 à gauche) ; pas : la course (les pattes), a : l'opacité
const RENARD_REVE = { part: 20, arrive: 64, fin: 24 };      // Loki se change en renard (0 → part), court (part → arrive), redevient Loki (→ fin)
// trois pelages : Sölvi l'argent, Brúni le brun, Loki le vert (un peu lumineux : c'est un dieu) ; sinon un roux
const PELAGES_RENARD = {
  argent: { dos: "#eef2f7", flanc: "#b9c3cf", fonce: "#7d8898", bas: "#3b414c", oreille: "#d9b6b0", reflet: "rgba(255,255,255,.75)" },
  brun:   { dos: "#a86c3c", flanc: "#7a4a24", fonce: "#4c2c14", bas: "#24160c", oreille: "#c98b6a", reflet: "rgba(255,210,160,.45)" },
  vert:   { dos: "#3e6a46", flanc: "#2a4c32", fonce: "#18321e", bas: "#0a160e", oreille: "#6a9474", reflet: "rgba(170,230,180,.4)", lueur: true },      /* vert sombre (avant : vert vif) */
  roux:   { dos: "#f6a15a", flanc: "#e2762e", fonce: "#a84a18", bas: "#2a1a14", oreille: "#f2c09a", reflet: "rgba(255,230,190,.6)" }
};
function renard(x, y, s, t, dir, pas, a = 1, pelage) {
  if (a <= .01) return;
  const C = PELAGES_RENARD[pelage] || PELAGES_RENARD.roux, blanc = "#fbf6ee", ombreB = "#d9cfc2", court = pas > 0;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineCap = ctx.lineJoin = "round";
  // un tracé de courbes : [x, y] pour partir, puis [x1, y1, x2, y2, x, y] (Bézier) ou [x, y] (droite)
  const chemin = pts => { ctx.beginPath(); pts.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 6 ? ctx.bezierCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.closePath(); };
  const forme = (c, pts) => { ctx.fillStyle = c; chemin(pts); ctx.fill(); };
  const filet = (c, w, pts) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 6 ? ctx.bezierCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.stroke(); };
  const ph = pas * Math.PI, bob = court ? -Math.abs(Math.sin(ph)) * .6 : Math.sin(t / 24) * .15, q = court ? Math.sin(ph * .5) * 1.2 : Math.sin(t / 20) * .6;
  // l'ombre au sol, et le halo vert de Loki
  ctx.fillStyle = "rgba(0,0,0,.28)"; ovale(-1, 0, 11, 1.3);
  if (C.lueur) { const g = ctx.createRadialGradient(0, -9, 1, 0, -9, 16); g.addColorStop(0, "rgba(110,255,150,.28)"); g.addColorStop(1, "rgba(110,255,150,0)"); ctx.fillStyle = g; rond(0, -9, 16); }
  // une patte : la cuisse dans le corps, le genou qui se plie en l'air, la chaussette sombre, le pied
  const patte = (hx, hy, phase, arriere, coul) => {
    const dx = court ? Math.sin(phase) * 2.8 : 0, l = court ? Math.max(0, Math.cos(phase)) * 2 : 0, fx = hx + dx + (arriere ? -.6 : .5), fy = -.45 - l;
    if (arriere) {      // la cuisse ronde, puis le jarret qui part en arrière, puis le pied
      ctx.fillStyle = coul; ovale(hx + .4, hy + .4, 2.6, 3, .35);
      const jx = hx - 1.8 + dx * .5, jy = -3.2 - l * .5;
      filet(coul, 1.9, [[hx + .6, hy + 2], [jx, jy]]); filet(C.bas, 1.15, [[jx, jy], [fx, fy]]);
    } else {            // la patte de devant, droite et fine ; le poignet plie quand elle se lève
      const kx = hx + dx * .45 + l * .5, ky = -2.6 - l * .4;
      filet(coul, 1.75, [[hx, hy], [kx, ky]]); filet(C.bas, 1.1, [[kx, ky], [fx, fy]]);
    }
    ctx.fillStyle = C.bas; ovale(fx + .55, fy + .05, .95, .45);
  };
  ctx.save(); ctx.translate(0, bob);
  // les pattes du fond, plus sombres
  patte(-4.6, -7, ph + Math.PI, true, C.fonce); patte(6.4, -7, ph, false, C.fonce);
  // la queue en panache : touffue, plus sombre dessous, au bout blanc
  const gq = ctx.createLinearGradient(-8, -12, -8, -4); gq.addColorStop(0, C.dos); gq.addColorStop(1, C.fonce);
  forme(gq, [[-7, -10.4], [-10.5, -12.6, -15, -12.2 + q, -18.4, -10.6 + q], [-20.2, -9.8 + q, -20.6, -8.2 + q, -19.6, -7.4 + q], [-16.4, -6.2 + q * .6, -11.6, -6, -7.4, -7.4]]);
  forme(blanc, [[-17.6, -11.2 + q], [-19.4, -11 + q, -21.6, -9.8 + q, -21.8, -8.6 + q], [-21.6, -7.4 + q, -20.4, -7 + q, -19.2, -7.3 + q], [-18.4, -8 + q, -17.6, -9.6 + q, -17.6, -11.2 + q]]);
  for (let k = 0; k < 4; k++) filet("rgba(0,0,0,.16)", .3, [[-9 - k * 2.4, -9.6 + q * k / 4], [-10.6 - k * 2.4, -8.9 + q * k / 4]]);
  // le corps : le dos clair, le flanc, le ventre ; le poitrail blanc et bombé
  const gc = ctx.createLinearGradient(0, -13, 0, -5); gc.addColorStop(0, C.dos); gc.addColorStop(.55, C.flanc); gc.addColorStop(1, C.fonce);
  forme(gc, [[-8, -9.8], [-7.6, -12.4, -3, -12.6, 1, -11.8], [4, -11.3, 6.2, -12.2, 7.6, -13.4], [9.6, -12.4, 10, -9.4, 8.2, -7], [6.4, -5.2, 3, -5.8, 0, -6.2], [-3.4, -6.6, -6.4, -5.6, -7.6, -7.2], [-8.4, -8.2, -8.2, -9, -8, -9.8]]);
  forme(blanc, [[6.8, -11.6], [9.4, -11, 9.8, -8.6, 8.2, -6.8], [7, -5.6, 5.2, -6, 4.6, -7.2], [5.2, -8.6, 5.8, -10.4, 6.8, -11.6]]);
  filet(ombreB, .35, [[5, -7.4], [6.2, -6.4, 7.4, -6.4, 8.2, -7.2]]);
  filet(C.reflet, .45, [[-7.4, -10.6], [-6.4, -12.2, -2.6, -12.2, 1, -11.5], [3.6, -11, 5.4, -11.6, 7, -12.8]]);      // la lumière sur l'échine
  for (let k = 0; k < 4; k++) filet("rgba(0,0,0,.14)", .28, [[-4.6 + k * 2.6, -8.6], [-3.8 + k * 2.6, -7.2]]);      // le poil des flancs
  // les pattes de devant (de notre côté)
  patte(-5.8, -7.4, ph, true, C.flanc); patte(5.4, -7.2, ph + Math.PI, false, C.flanc);
  // la tête : l'oreille du fond, le crâne, les joues blanches en collerette, le long museau, la truffe
  const hx = 0, hy = court ? Math.sin(ph) * .3 : 0;
  ctx.save(); ctx.translate(hx, hy);
  forme(C.bas, [[9.4, -14.6], [9.4, -17, 10, -18.8, 10.6, -19.8], [11.8, -18.4, 12.4, -16.6, 12.2, -14.8]]);
  const gt = ctx.createLinearGradient(0, -17, 0, -10); gt.addColorStop(0, C.dos); gt.addColorStop(1, C.flanc);
  forme(gt, [[7.2, -12.8], [7.4, -15.6, 9.4, -16.6, 11.6, -16.2], [13.2, -15.8, 14.4, -14.6, 16.2, -13.6], [17.8, -12.8, 19, -12.4, 19.4, -11.8], [19.2, -11.2, 17.6, -11, 16, -10.8], [13.4, -10.4, 11.4, -9.4, 9.6, -9.6], [8, -9.8, 7.2, -11, 7.2, -12.8]]);
  forme(blanc, [[11.6, -11.6], [13.6, -11.8, 16.4, -11.6, 19.2, -11.6], [18.4, -10.8, 16.4, -10.4, 14.4, -10.2], [12.6, -9.6, 10.4, -8.4, 8.6, -9], [9.4, -10.4, 10.4, -11.2, 11.6, -11.6]]);      // le museau et la joue blancs
  filet(ombreB, .3, [[17.4, -10.9], [15.6, -10.6, 13.6, -10.2, 12, -9.6]]);
  filet(C.reflet, .35, [[9, -15.8], [11, -16.4, 13.2, -15.6, 15.2, -14.2]]);
  ctx.fillStyle = "#16100c"; ovale(19.5, -11.9, .75, .62);      // la truffe
  ctx.fillStyle = "rgba(255,255,255,.5)"; rond(19.3, -12.2, .2);
  // l'oreille de devant : le dos sombre, l'intérieur clair
  forme(C.bas, [[10.6, -15.4], [10.4, -18, 11, -20, 11.8, -21.2], [13.4, -19.4, 14.2, -17.4, 13.8, -15.2]]);
  forme(C.oreille, [[11.4, -15.8], [11.4, -17.8, 11.7, -19.2, 12, -19.8], [12.9, -18.6, 13.3, -17.2, 13.1, -15.8]]);
  // l'œil d'or en amande, qui cligne de temps en temps
  const clin = (t + (pelage === "vert" ? 0 : pelage === "argent" ? 40 : 80)) % 150 < 4;
  ctx.fillStyle = C.lueur ? `rgba(190,255,120,${.85 + .15 * Math.sin(t / 6)})` : "#ffcf4a"; ovale(14.2, -13.8, .95, clin ? .1 : .55, -.2);
  if (!clin) { ctx.fillStyle = "#1a0e04"; ovale(14.45, -13.85, .28, .48, 0); ctx.fillStyle = "rgba(255,255,255,.8)"; rond(14.1, -14.05, .14); }
  filet(C.bas, .3, [[13, -13.5], [13.8, -14.4, 14.8, -14.4, 15.6, -13.9]]);
  ctx.restore(); ctx.restore();
  ctx.restore();
}
// le repaire de Loki (d'après le visuel fourni) : une caverne profonde, des piliers taillés couverts de runes vertes, un trône
// de pierre moussu, des torches dans leurs supports de fer, une fumée verte ; Loki, le crapaud-dieu malin : couronne cornue,
// cape de fourrure et de racines, un œil vert qui luit et un œil d'ambre, une flamme verte dans la griffe, un bâton au cristal
const RUNES_LOKI = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
function runeVerte(ch, x, y, taille, t, k) {
  ctx.save(); ctx.shadowColor = "rgba(80,255,150,.95)"; ctx.shadowBlur = 4 * echelle;
  texte(ch, x, y, { taille, couleur: `rgba(120,255,170,${.55 + .4 * Math.sin(t / 18 + k)})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
}
function pilierRunique(x, bas, w, h, t, k0, runes = true, joints = false) {
  // un pilier taillé : des blocs empilés, des arêtes, un cadre gravé, des runes en colonne
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x - w / 2 + 2, bas - h + 2, w, h);
  ctx.fillStyle = degrade(bas - h, bas, "#3a403a", "#262b27", "#1a1e1b"); ctx.fillRect(x - w / 2, bas - h, w, h);
  ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x - w / 2, bas - h, 2, h);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x + w / 2 - 2, bas - h, 2, h);
  // les joints entre les blocs : sombres, ou (dans le rêve) pleins d'une lumière fluorescente
  for (let y = bas - h + 22, k = 0; y < bas - 4; y += 22, k++) joint(x - w / 2, y, w, .8, joints, t, k0 + k);
  ctx.strokeStyle = "rgba(10,12,10,.6)"; ctx.lineWidth = .6; ctx.strokeRect(x - w / 2 + 3, bas - h + 4, w - 6, h - 8);
  trait([[x - w / 2 + 4, bas - h * .6], [x - w / 2 + 7, bas - h * .55], [x - w / 2 + 5, bas - h * .48]], "rgba(0,0,0,.5)", .4);
  if (runes) for (let j = 0; j < Math.floor((h - 10) / 12); j++) runeVerte(RUNES_LOKI[(k0 + j * 3) % RUNES_LOKI.length], x, bas - h + 12 + j * 12, w * .5, t, j + k0);
  ctx.fillStyle = "rgba(70,110,55,.55)"; for (let k = 0; k < 5; k++) ovale(x - w / 2 + bruit(k + k0) * w, bas - 3 - bruit(k + 9 + k0) * 10, 2.5, 1);
}
function torcheFer(x, y, t) {
  trait([[x, y + 10], [x, y], [x + 4, y - 3]], "#3a3a3e", 1.1); ctx.fillStyle = "#2a2a2e"; ctx.fillRect(x - 2, y - 2, 4, 3);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y - 6, 1, x, y - 6, 26); g.addColorStop(0, `rgba(255,150,50,${.55 + .12 * Math.sin(t / 3 + x)})`); g.addColorStop(1, "rgba(255,150,50,0)"); ctx.fillStyle = g; rond(x, y - 6, 26); ctx.restore();
  const f = Math.sin(t / 2.3 + x) * .6; ctx.fillStyle = "#ff8a2a"; ctx.beginPath(); ctx.moveTo(x - 2.4, y - 2); ctx.quadraticCurveTo(x - 2.6 + f, y - 8, x + f, y - 12); ctx.quadraticCurveTo(x + 2.6 + f, y - 7, x + 2.4, y - 2); ctx.fill();
  ctx.fillStyle = "#ffe08a"; ovale(x + f * .5, y - 5, 1.1, 2.4);
  ctx.fillStyle = "rgba(60,60,60,.18)"; for (let k = 0; k < 3; k++) ovale(x + Math.sin(t / 20 + k) * 2, y - 16 - ((t / 2 + k * 8) % 24), 2 + k, 1.5 + k * .5);
}
function lokiCrapaud(x, bas, t) {
  const resp = Math.sin(t / 30) * .6;
  // la cape de fourrure, hérissée de racines et de branches
  ctx.fillStyle = degrade(bas - 62, bas, "#3a3326", "#2a2419", "#1c1811"); ctx.beginPath(); ctx.moveTo(x - 22, bas - 58 + resp); ctx.quadraticCurveTo(x - 34, bas - 30, x - 40, bas); ctx.lineTo(x + 40, bas); ctx.quadraticCurveTo(x + 34, bas - 30, x + 22, bas - 58 + resp); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,75,50,.8)"; ctx.lineWidth = .5; for (let k = 0; k < 26; k++) { const u = bruit(k + 300), v = bruit(k + 330), px = x - 34 + u * 68, py = bas - 54 + v * 52; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (u - .5) * 3, py + 3 + v * 2); ctx.stroke(); }
  for (const [sx, sy, dx, dy] of [[-20, -58, -16, -12], [-14, -60, -8, -18], [18, -58, 16, -14], [12, -60, 6, -19], [-24, -50, -14, -4], [24, -50, 14, -6]]) { trait([[x + sx, bas + sy], [x + sx + dx * .5, bas + sy + dy * .6], [x + sx + dx, bas + sy + dy]], "#4a3a26", 1); trait([[x + sx + dx * .5, bas + sy + dy * .6], [x + sx + dx * .7 + 3, bas + sy + dy * .4]], "#4a3a26", .6); }
  // les épaulières de fer gravées
  for (const sg of [-1, 1]) { ctx.fillStyle = degrade(bas - 62, bas - 50, "#6a6a70", "#3a3a40"); ctx.beginPath(); ctx.ellipse(x + sg * 16, bas - 56, 9, 5, sg * .3, 0, 7); ctx.fill(); runeVerte(sg < 0 ? "ᚱ" : "ᛚ", x + sg * 16, bas - 56, 4, t, sg + 3); }
  // le corps sous la cape : une tunique sombre, une ceinture à rune
  ctx.fillStyle = "#24211a"; ctx.fillRect(x - 10, bas - 50, 20, 44); ctx.fillStyle = "#4a4a50"; ctx.fillRect(x - 10, bas - 24, 20, 3); runeVerte("ᛟ", x, bas - 22.5, 3.4, t, 7);
  // la tête de crapaud : large, la peau gris-vert, des runes vertes sur la joue
  const hy = bas - 70 + resp;
  ctx.fillStyle = "#56624f"; ctx.beginPath(); ctx.ellipse(x, hy, 17, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(30,40,28,.45)"; for (const [dx, dy, r] of [[-9, 4, 1.6], [8, 5, 1.3], [-2, 7, 1], [11, -2, 1], [-12, -3, .9]]) rond(x + dx, hy + dy, r);
  ctx.fillStyle = "rgba(255,255,255,.08)"; ovale(x - 4, hy - 6, 8, 3);
  for (let k = 0; k < 3; k++) runeVerte(RUNES_LOKI[k * 5], x - 11 + k * 2.6, hy + 3 + k * 1.5, 2.6, t, k + 11);
  // le sourire en coin, malin
  ctx.strokeStyle = "#1a1f17"; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x - 10, hy + 4); ctx.quadraticCurveTo(x - 1, hy + 9, x + 11, hy + 2); ctx.stroke();
  ctx.fillStyle = "#d8d4c0"; for (let k = 0; k < 6; k++) { const px = x - 7 + k * 3; poly([[px, hy + 5.6 + k * .1], [px + 1.6, hy + 5.6 + k * .1], [px + .8, hy + 7.2]], "#d8d4c0"); }
  // les yeux : l'un luit en vert, l'autre est d'ambre
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const ge = ctx.createRadialGradient(x - 7, hy - 3, .5, x - 7, hy - 3, 9); ge.addColorStop(0, `rgba(120,255,160,${.8 + .2 * Math.sin(t / 7)})`); ge.addColorStop(1, "rgba(120,255,160,0)"); ctx.fillStyle = ge; rond(x - 7, hy - 3, 9); ctx.restore();
  ctx.fillStyle = "#b8ffd0"; ovale(x - 7, hy - 3, 2.4, 1.8); ctx.fillStyle = "#e8a030"; ovale(x + 7, hy - 3, 2.4, 1.8); ctx.fillStyle = "#1a1208"; ovale(x + 7, hy - 3, .5, 1.5);
  ctx.strokeStyle = "#1a1f17"; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x - 11, hy - 6.5); ctx.lineTo(x - 3, hy - 5); ctx.moveTo(x + 3, hy - 5); ctx.lineTo(x + 11, hy - 7); ctx.stroke();      // les sourcils froncés
  // la couronne de métal, sa gemme noire, et les cornes recourbées
  ctx.fillStyle = degrade(hy - 14, hy - 8, "#7a7a80", "#3e3e44"); ctx.fillRect(x - 14, hy - 13, 28, 5);
  for (const dx of [-9, 9]) { ctx.fillStyle = "#2c2c32"; rond(x + dx, hy - 10.5, 1.3); }
  poly([[x, hy - 17], [x + 3.4, hy - 11], [x, hy - 7.5], [x - 3.4, hy - 11]], "#0f1416"); ctx.fillStyle = "rgba(120,255,170,.6)"; rond(x - .8, hy - 12.5, .6);
  const corne = (x0, y0, x1, y1, x2, y2, ep) => { ctx.fillStyle = degrade(y2, y0, "#8a8478", "#4a4540", "#2a2828"); ctx.beginPath(); ctx.moveTo(x0 - ep, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.quadraticCurveTo(x1 + ep * .6, y1 + ep, x0 + ep, y0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,170,90,.35)"; ctx.lineWidth = .4; ctx.stroke(); };
  for (const sg of [-1, 1]) { corne(x + sg * 11, hy - 13, x + sg * 26, hy - 18, x + sg * 22, hy - 36, 2.4); corne(x + sg * 5, hy - 14, x + sg * 9, hy - 24, x + sg * 4, hy - 30, 1.4); }
  // la main levée, griffue, où brûle une flamme verte ; la fumée verte qui s'en échappe
  const mx = x - 32, my = bas - 52;
  trait([[x - 20, bas - 44], [x - 28, bas - 48], [mx, my]], "#3a3326", 3.4);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gm = ctx.createRadialGradient(mx, my - 4, 1, mx, my - 4, 22); gm.addColorStop(0, `rgba(110,255,150,${.75 + .2 * Math.sin(t / 5)})`); gm.addColorStop(1, "rgba(110,255,150,0)"); ctx.fillStyle = gm; rond(mx, my - 4, 22); ctx.restore();
  ctx.fillStyle = "#56624f"; ovale(mx, my, 3.6, 3); for (let k = 0; k < 4; k++) trait([[mx - 2.4 + k * 1.6, my - 1.5], [mx - 3 + k * 2.2, my - 6.5]], "#b8ffd0", .7);
  for (let k = 0; k < 4; k++) { ctx.fillStyle = `rgba(150,255,180,${.55 - k * .11})`; ovale(mx + Math.sin(t / 4 + k) * 1.6, my - 7 - k * 4, 2.8 - k * .5, 4.6 - k * .8); }
  ctx.strokeStyle = "rgba(130,230,170,.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let y = my - 10; y > my - 60; y -= 4) { const xx = mx - 6 + Math.sin(y / 9 + t / 20) * 6 - (my - y) * .15; y === my - 10 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); } ctx.stroke();
  // le bâton de bois tordu, cerclé de fer, couronné d'un cristal vert
  const bx = x + 30;
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(bx + 2, bas); ctx.quadraticCurveTo(bx - 2, bas - 50, bx + 1, bas - 96); ctx.stroke();
  ctx.strokeStyle = "#6a4c2c"; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(bx + 1, bas); ctx.quadraticCurveTo(bx - 3, bas - 50, bx, bas - 96); ctx.stroke();
  for (const y of [bas - 40, bas - 44]) { ctx.fillStyle = "#5a5a60"; ctx.fillRect(bx - 2.4, y, 5, 1.6); }
  ctx.fillStyle = "#56624f"; ovale(bx - 1, bas - 42, 3.4, 4);
  ctx.save(); ctx.shadowColor = "rgba(90,255,150,1)"; ctx.shadowBlur = 9 * echelle; poly([[bx + 1, bas - 112], [bx + 6, bas - 102], [bx + 1, bas - 92], [bx - 4, bas - 102]], `rgba(140,255,180,${.85 + .15 * Math.sin(t / 9)})`); ctx.restore();
  poly([[bx + 1, bas - 112], [bx + 3, bas - 102], [bx + 1, bas - 92]], "rgba(230,255,240,.6)");
}
function repaireLoki(t, o = {}) {
  // le fond : une caverne qui s'enfonce, une galerie lointaine dans la brume
  ctx.fillStyle = degrade(0, H, "#121915", "#1a231e", "#0c110e"); ctx.fillRect(0, 0, L, H);
  const gf = ctx.createRadialGradient(124, 96, 4, 124, 96, 70); gf.addColorStop(0, "rgba(110,140,125,.35)"); gf.addColorStop(1, "rgba(110,140,125,0)"); ctx.fillStyle = gf; ctx.fillRect(0, 0, L, H);
  ctx.fillStyle = "#1d2622"; ctx.beginPath(); ctx.moveTo(96, 150); ctx.lineTo(98, 90); ctx.quadraticCurveTo(124, 54, 150, 88); ctx.lineTo(152, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(150,180,165,.12)"; ctx.beginPath(); ctx.moveTo(104, 150); ctx.lineTo(106, 96); ctx.quadraticCurveTo(124, 70, 142, 94); ctx.lineTo(144, 150); ctx.closePath(); ctx.fill();
  // les parois : des pans de roche en couches, avec leurs fissures
  for (const [x0, sens, c] of [[0, 1, "#141b17"], [L, -1, "#141b17"]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, 0); for (let y = 0; y <= H; y += 8) ctx.lineTo(x0 + sens * (70 + Math.sin(y / 27) * 14 + bruit(y + x0) * 10), y); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0e1411"; ctx.beginPath(); ctx.moveTo(x0, 0); for (let y = 0; y <= H; y += 8) ctx.lineTo(x0 + sens * (34 + Math.sin(y / 19) * 10 + bruit(y + x0 + 5) * 8), y); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = .5; for (let k = 0; k < 7; k++) { const y = 20 + k * 20; ctx.beginPath(); ctx.moveTo(x0 + sens * 10, y); ctx.lineTo(x0 + sens * (24 + bruit(k + x0) * 30), y + 6); ctx.lineTo(x0 + sens * (40 + bruit(k + 3) * 20), y + 3); ctx.stroke(); }
  }
  // la voûte : des stalactites de tailles variées, une goutte qui tombe
  ctx.fillStyle = "#0a0f0c"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 10) ctx.lineTo(x, 16 + Math.sin(x * .07) * 6 + bruit(x) * 8); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 16; k++) { const x = 6 + k * 15 + bruit(k + 40) * 8, h = 6 + bruit(k + 41) * 20; poly([[x - 2.6, 18], [x + 2.6, 18], [x, 18 + h]], "#0d1310"); }
  { const u = (t % 90) / 90; ctx.fillStyle = `rgba(170,220,200,${.6 * (1 - u)})`; ovale(171, 34 + u * 110, .7, 1.4); }
  // le sol de pierre, des dalles, une brume verte au ras du sol
  ctx.fillStyle = degrade(138, 180, "#1e2622", "#0c100e"); ctx.beginPath(); ctx.moveTo(0, 146); ctx.quadraticCurveTo(120, 138, 240, 146); ctx.lineTo(240, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = .5; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(k * 30, 150); ctx.lineTo(k * 30 - 10 + bruit(k) * 20, 180); ctx.stroke(); }
  // les torches dans leurs supports de fer
  if (o.torches !== false) { torcheFer(92, 68, t); torcheFer(206, 74, t); }
  // les piliers runiques et le trône moussu, à gauche ; un pilier à droite
  pilierRunique(22, 150, 18, 104, t, 0, o.runes !== false, !!o.joints); pilierRunique(222, 150, 16, 88, t, 7, o.runes !== false, !!o.joints);
  ctx.fillStyle = degrade(100, 150, "#323a33", "#1c221d"); ctx.fillRect(48, 104, 30, 46); ctx.fillRect(44, 128, 38, 22); ctx.fillRect(40, 142, 46, 8);
  joint(48, 104, 30, 2, o.joints, t, 30); joint(44, 128, 38, 1.5, o.joints, t, 31); joint(40, 142, 46, 1.5, o.joints, t, 32);
  if (o.runes !== false) { for (let j = 0; j < 3; j++) runeVerte(RUNES_LOKI[(j * 4 + 2) % RUNES_LOKI.length], 63, 112 + j * 9, 6, t, j + 20);
  for (const [x, y] of [[44, 134], [82, 136]]) runeVerte("ᛉ", x + 3, y, 5, t, x); }
  ctx.fillStyle = "rgba(80,125,55,.75)"; for (let k = 0; k < 14; k++) ovale(42 + bruit(k + 60) * 42, 104 + bruit(k + 61) * 44, 2 + bruit(k) * 2.4, 1 + bruit(k + 2));
  // Loki, devant la galerie
  if (o.loki !== false) lokiCrapaud(150, 150, t);
  // la brume verte, au sol, qui dérive
  for (let k = 0; k < 6; k++) { const x = (bruit(k + 70) * (L + 80) + t * .3) % (L + 80) - 40; const g = ctx.createRadialGradient(x, 150, 2, x, 150, 40); g.addColorStop(0, "rgba(90,200,140,.16)"); g.addColorStop(1, "rgba(90,200,140,0)"); ctx.fillStyle = g; ovale(x, 150, 46, 8); }
}
// un clic sur la scène, pour les escales qui en ont besoin (peindre les boucliers)
let clicAppuye = false;
const versMonde = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * L / r.width, (ev.clientY - r.top) * H / r.height]; };
cv.addEventListener("pointerdown", ev => { if (!niv || !niv.clic || partie.fin || document.body.classList.contains("sans-nom")) return; clicAppuye = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} niv.clic(...versMonde(ev), P, false); ev.preventDefault(); });
cv.addEventListener("pointermove", ev => { if (clicAppuye && niv && niv.clic && !partie.fin) niv.clic(...versMonde(ev), P, true); if (niv && niv.survol && !partie.fin) niv.survol(...versMonde(ev), P); });
cv.addEventListener("pointerleave", () => { if (niv && niv.survol) niv.survol(null, null, P); });
addEventListener("pointerup", () => { clicAppuye = false; });
cv.style.touchAction = "none";
// les profondeurs du lac et la salle du serpent (le disque) sont retirées du parcours pour l'instant : le lac souterrain mène tout droit à la lande
for (const sorte of ["profondeurs", "disque"]) { const i = NIVEAUX.findIndex(n => n.sorte === sorte); if (i >= 0) NIVEAUX.splice(i, 1); }
// les chemins entre deux escales : on les glisse devant l'escale qu'ils préparent ; la transition de l'escale d'avant mène au chemin
for (const { avant, c, suite } of CHEMINS) {
  const i = NIVEAUX.findIndex(n => n.sorte === avant), prec = NIVEAUX[i - 1];
  c.transition = suite || prec.transition; prec.transition = c.arrivee;
  NIVEAUX.splice(i, 0, c);
}
// la vallée sombre est retirée du parcours : on la voit naître à la fin des lueurs du rêve, et le crapaud franchit sa porte tout droit vers le Bifröst
{ const iv = NIVEAUX.findIndex(n => n.decor && n.decor.vallee); if (iv > 0) { NIVEAUX[iv - 1].transition = NIVEAUX[iv].transition; NIVEAUX.splice(iv, 1); } }
// le dallage du rêve (js/dallage.js) : après les lueurs, toujours dans le rêve ; à sa fin, la porte de Heimdall mène au Bifröst
{ const ib = NIVEAUX.findIndex(n => n.sorte === "bifrost"); if (ib > 0) { NIVEAUX[ib - 1].transition = NIVEAU_DALLAGE.arrivee; NIVEAUX.splice(ib, 0, NIVEAU_DALLAGE); } }
// le prologue (js/prologue.js) : avant Birka, Huginn se présente et offre au crapaud le casque d'Odin (ne compte pas comme une escale)
NIVEAUX.unshift(NIVEAU_PROLOGUE);
// la numérotation des escales (les chemins et le rêve comptent comme des escales ; un niveau marqué horsCompte, non)
{ let num = 0; NIVEAUX.forEach(n => { if (!n.horsCompte) n.titre = `Escale ${++num}`; }); }
// les décors, rangés par sorte
const DECORS = { prologue: decorPrologue, lance: decorLance, embarcadere: decorEmbarcadere, chemin: decorChemin, gravure: decorGravure, grotte: decorGrotte, passerelle: decorPasserelle, reve: decorReve, grandeur: decorGrandeur, chantier: decorChantier, mer: decorMer, runes: decorRunes, lac: decorLac, profondeurs: decorProfondeurs, disque: decorDisque, boules: decorBoules, igloo: decorIgloo, bifrost: decorBifrost, dallage: decorDallage };
NIVEAUX.forEach(n => {
  n.dessiner = (P, t) => DECORS[n.sorte](P, t);
  const q0 = n.question, d0 = n.dessinerDevant, qui0 = n.qui;
  if (n.muninn != null) n.question = (k, P) => { if (k === n.muninn && !P.muninnFait) { P.muninnFait = true; return qMuninn(); } return q0(k, P); };
  n.dessinerDevant = (P, t) => { if (d0) d0(P, t); dessinerMuninnScene(t); };
  n.qui = (P, q) => q && q.muninn ? "Loki, le dieu malin" : qui0 ? qui0(P, q) : null;
});

// ============================================================
//  LES LUEURS DU RÊVE (ordre de grandeur, chronométré) : sur le plan sans fin du rêve, trois lueurs s'allument autour du crapaud,
//  à sa gauche, devant lui et à sa droite ; elles portent trois résultats qui ne diffèrent que par la place de la virgule.
//  ← → : il se tourne d'un quart de tour ; ↑ : il bondit sur la lueur qu'il regarde. Le temps est compté.
// ============================================================
const TEMPS_GRANDEUR = false;      // pas de temps sur ce plateau (décision du prof : le calcul chronométré aura son propre plateau ailleurs)      // un temps global : la brume du réveil monte des bords ; si elle recouvre tout, la série recommence
const CHRONO_GRANDEUR = 3000;      // un temps global : 100 secondes pour les 5 calculs
const DIST_LUEUR = 2.6;
// un nombre écrit à partir de ses chiffres (m) et du nombre de chiffres après la virgule (d)
function ecrireMd(m, d) {
  let s = String(m); if (d > 0) s = s.padStart(d + 1, "0");
  const ent = d > 0 ? s.slice(0, -d) : s, dec = d > 0 ? s.slice(-d) : "";
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (dec ? "," + dec : "");
}
function tirageGrandeur(k) {
  const sans0 = (a, b) => { let x; do x = entier(a, b); while (x % 10 === 0); return x; };
  for (;;) {
    let a, b, op, m, d;
    if (k === 0) { a = [sans0(101, 989), 1]; b = [sans0(101, 989), 2]; op = "+"; m = a[0] * 10 + b[0]; d = 2; }
    else if (k === 1) { a = [sans0(1001, 9989), 1]; b = [sans0(1001, 9989), 2]; op = "−"; m = a[0] * 10 - b[0]; d = 2; }
    else if (k === 2) { a = [sans0(12, 98), 0]; b = [sans0(12, 98), 2]; op = "×"; m = a[0] * b[0]; d = 2; }
    else if (k === 3) { a = [sans0(12, 98), 1]; b = [sans0(102, 989), 1]; op = "×"; m = a[0] * b[0]; d = 2; }
    else { a = [sans0(12, 98), 2]; b = [sans0(12, 98), 1]; op = "×"; m = a[0] * b[0]; d = 3; }
    while (d > 0 && m % 10 === 0) { m /= 10; d--; }
    if (d === 0 || m % 10 === 0) continue;
    return { expr: `${ecrireMd(...a)} ${op} ${ecrireMd(...b)}`, m, d };
  }
}
// trois lueurs autour du crapaud (gauche, devant, droite) : la bonne virgule, et la même suite de chiffres avec la virgule déplacée
function qGrandeur(k, P) {
  // les lueurs portent des valeurs ARRONDIES (deux chiffres significatifs) : compter les chiffres après la virgule ne sert plus à rien, il faut estimer
  const T = tirageGrandeur(Math.min(k, 4)), v = T.m / 10 ** T.d, e = Math.floor(Math.log10(v)) - 1, r = Math.round(v / 10 ** e);
  const o = entier(0, 2), ex = [e - o, e - o + 1, e - o + 2];
  const vals = melanger(ex.map(x => ({ v: nb(r * 10 ** x), ok: x === e })));
  const c0 = P.capC || 0; P.capC = c0; P.base = c0; P.sel = 1;      /* le crapaud garde son orientation : les nouvelles lueurs s'allument devant lui, et à 60° de chaque côté */
  P.sel = 1;
  P.pierres = vals.map((o2, i) => { const a = c0 + (i - 1) * Math.PI / 3; return { ...o2, x: P.px + Math.sin(a) * DIST_LUEUR, z: P.pz + Math.cos(a) * DIST_LUEUR, a, app: 0, etat: "" }; });
  P.saut = null;
  return { matiere: "maths", placer: true, grandeur: true, expr: T.expr,      /* le calcul s'écrit dans le ciel du rêve, au-dessus des lueurs : tout se lit au même endroit */
    html: `Quel nombre est le plus proche du résultat du calcul écrit dans le ciel ?`,
    correction: "Ce n'était pas le nombre le plus proche." };
}
const lueurVisee = P => P.sel ?? 1;      /* le crapaud tourne sur place vers une lueur (0 gauche, 1 devant, 2 droite), sans jamais avancer */
function toucheGrandeur(e, P) {
  if (!question || !question.grandeur || P.saut || suiteEnAttente) return ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key);
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const n = (P.sel ?? 1) + (e.key === "ArrowRight" ? 1 : -1); if (n >= 0 && n <= 2) { P.sel = n; P.capC = P.base + (n - 1) * Math.PI / 3; son("pion"); } return true; }
  if (e.key === "ArrowUp" || e.key === " " || e.key === "Enter") { const i = lueurVisee(P); if (i >= 0) { P.saut = { t: 0, de: [P.px, P.pz], i }; son("saut"); } return true; }
  return e.key === "ArrowDown";
}
function majGrandeur(P) {
  P.t++; if (P.verdict && ++P.verdict.t > 60 && !(P.verdict.n >= 5 && P.verdict.ok)) P.verdict = null;      /* la dernière colonne, arc-en-ciel, reste jusqu'à ce que l'arc-en-ciel la remplace */ if (P.eclat > 0) P.eclat--;
  const tourne = Math.abs(P.capC - P.cap) > .002; P.cap += (P.capC - P.cap) * .2;
  if (!P.fin) for (const p of P.pierres) p.app = Math.min(1, p.app + .05);
  if (P.saut) {      /* le bond jusqu'à la lueur choisie, puis la réponse */
    // le crapaud rejoint la lueur choisie en 3 bonds, puis la réponse est jugée ; il reste là, et les lueurs suivantes s'allumeront devant lui
    const S = P.saut, p = P.pierres[S.i], B = 14; S.t++;
    if (S.t <= 3 * B) { const k = Math.min(2, Math.floor((S.t - 1) / B)), f = (S.t - k * B) / B, e2 = f * f * (3 - 2 * f), g = (k + e2) / 3;
      P.px = S.de[0] + (p.x - S.de[0]) * g; P.pz = S.de[1] + (p.z - S.de[1]) * g; if (f === 1 / B && k > 0) son("saut"); }
    if (S.t === 3 * B) { p.etat = p.ok ? "ok" : "ko"; P.verdict = { ok: p.ok, t: 0, x: p.x, z: p.z, n: gardien.justes + (p.ok ? 1 : 0) }; const q = question; traiterReponse(p.ok, q); }
    if (S.t >= 3 * B + 10) P.saut = null;
  } else if (TEMPS_GRANDEUR && question && question.grandeur && !suiteEnAttente && P.chrono > 0) {
    if (--P.chrono === 0) { const q = question; son("faux"); traiterReponse(false, q); const r = $("retour"); if (r) r.textContent = "❌ Les aurores se sont éteintes ! Tu recommences toute la série."; P.chrono = CHRONO_GRANDEUR; gardien.justes = 0; gardien.perdues = []; majCompteur(); }      /* le disque à zéro : la série entière recommence */
  }
  if (!question && !suiteEnAttente && gardien.etat !== "fini") for (const p of P.pierres) if (!p.etat) p.app = Math.max(0, p.app - .1);
  if (P.fin > 30) for (const p of P.pierres) p.app = Math.max(0, p.app - .04);      /* la série est finie : les lueurs s'éteignent, la porte surgit */
  P.vit = anime(P.vit, P.saut || tourne ? 1 : 0, .15); P.av += P.vit * .045;
  // les 5 lueurs justes : la porte de la vallée sombre surgit du sol devant le crapaud ; il la rejoint en 3 bonds et la franchit
  // les 5 lueurs justes : le rêve s'efface et la vallée sombre (le plateau suivant) se construit sous nos yeux, élément par élément,
  // jusqu'à la porte de pierre de Heimdall ; puis on y est
  // les 5 lueurs : elles s'éteignent, et le rêve continue (la porte de Heimdall surgit maintenant à la fin du dallage du rêve)
  if (P.fin && ++P.fin === 70) plateauFranchi();
}
// le temps global : un disque de lumière posé au sol autour du crapaud, dont le rayon se réduit ; à zéro, la série est perdue
// le verdict, sans un mot : juste, une colonne de lumière verte jaillit sous le crapaud et des étincelles montent ;
// faux, le sol se fend en croix rouge sous lui, et des éclats rouges retombent
// la vallée sombre apparaît, élément par élément : le ciel et les montagnes, le lac, Yggdrasil, Asgard, le chemin, puis la porte de Heimdall
// on garde le rêve tel quel, et la vallée sombre s'y annonce : la porte de Heimdall d'abord, puis l'arbre, puis l'arc-en-ciel, enfin Asgard
const FIN_VALLEE = { porte: [55, 110], arbre: [55, 110], asgard: [55, 110], arc: [125, 170], franchir: [190, 232], lumiere: [227, 257], fin: 265 };      /* la porte, l'arbre et Asgard ensemble, puis l'arc-en-ciel */
function valleeQuiApparait(P, t) {
  const a = ([d, f]) => { const u = Math.max(0, Math.min(1, (P.fin - d) / (f - d))); return u * u * (3 - 2 * u); }, F = FIN_VALLEE;
  const uP = P.porteDeja ? 1 : a(F.porte), uA = a(F.arbre), uC = a(F.arc), uG = a(F.asgard);
  const e = gardien.etat; gardien.etat = "attend"; const P2 = { arcAff: 0, or: true };      /* la porte de Heimdall, Heimdall en or */
  const DX = 120 - PORTE_REVE.x, DY = -9;      /* tout est décalé avec la porte, qui se dresse juste devant le crapaud */
  // P.arbreHorizon = { y, f } : l'arbre (et Asgard) posé au loin, sur la ligne d'horizon y, réduit d'un facteur f autour de son pied
  const AH = P.arbreHorizon, auLoin = () => { if (AH) { const xa = YGG_VALLEE.x + DX; ctx.translate(xa, AH.y); ctx.scale(AH.f, AH.f); ctx.translate(-xa, -YGG_VALLEE.sol); } };
  if (uA > 0) { const xa = YGG_VALLEE.x + DX, sa = YGG_VALLEE.sol, ha = 380 * YGG_VALLEE.s; ctx.save(); auLoin();      /* en fondu seulement, sans grandir */ ctx.save(); ctx.globalAlpha = uA; yggdrasil(xa, sa, ha, t, { alpha: .85 }); ctx.restore(); ctx.restore(); }
  if (uG > 0) { const [ax0, ay] = ASGARD_VALLEE, ax = ax0 + DX, s = YGG_VALLEE.s; ctx.save(); auLoin(); ctx.globalAlpha = uG;
    for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(200,210,235,${.42 - k * .04})`; ovale(ax + (k - 3) * 9 * s * 1.4, ay + 3 * s + (k % 2) * 2 * s, 16 * s * 1.4, 4.5 * s * 1.4); }
    ctx.translate(ax, ay); ctx.scale(s, s); ctx.translate(-120, -72); asgardDoree(120, 72, t, 0); ctx.restore(); }
  if (uP > 0) { ctx.save(); ctx.globalAlpha = uP; ctx.translate(DX, DY);      /* la porte apparaît sur place, en fondu */ porteReve(P2, t, false); ctx.restore(); }
  if (uC > 0) { ctx.save(); ctx.globalAlpha = uC; ctx.translate(DX, DY); P2.arcAff = 5;
    const r1 = RUBAN[1].slice(), r2 = RUBAN[2].slice();      /* l'arbre au loin : l'arc monte jusqu'à Asgard, là où il est posé */
    if (AH) { RUBAN[2][1] = AH.y + AH.f * (ASGARD_VALLEE[1] - YGG_VALLEE.sol) - DY; RUBAN[1][1] = r1[1] - (r2[1] - RUBAN[2][1]) * 1.3; }
    arcDuLac(P2, t); RUBAN[1] = r1; RUBAN[2] = r2;      /* l'arc entier, en fondu */ P2.arcAff = 0; ctx.restore(); }
  if (uP > 0) { ctx.save(); ctx.globalAlpha = uP; ctx.translate(DX, DY);      /* la porte apparaît sur place, en fondu */ porteReve(P2, t, true); ctx.restore();
    // le crapaud, devant la porte ; puis il la franchit en 3 bonds et disparaît dans l'ouverture
    const [d, f] = F.franchir, k = Math.max(0, Math.min(f - d, P.fin - d)), n = Math.min(2, Math.floor(k / 14)), q = k ? (k - n * 14) / 14 : 0, g = k >= f - d ? 1 : (n + q * q * (3 - 2 * q)) / 3;
    const ce = .92 * 1.54 * 200 / 90 / 7.5 * (1 - g * .5), bond = k && k < f - d ? Math.sin(q * Math.PI) : 0, al = 1 - Math.max(0, (g - .7) / .3);
    if (al > 0) { ctx.save(); ctx.globalAlpha = al; crapaudDosViking(120, 134 - g * 13 - bond * 6, ce, bond, t); ctx.restore(); }
    if (P.fin > 1 && k && k < f - d && q === 1 / 14) son("saut"); }
  const uL = a(F.lumiere); if (uL > 0) { ctx.fillStyle = `rgba(245,240,255,${uL})`; ctx.fillRect(0, 0, L, H); }      /* il passe la porte : la lumière de l'arc-en-ciel emplit tout */
  gardien.etat = e;
}
let P_FIN = () => 0;
function verdictGrandeur(V, t, proj) {
  const p = proj(V.x, V.z); if (!p) return; const [x, y, s0] = p, s = s0 * 2.6, k = V.t, f = Math.min(1, k / 10), dernier = V.ok && V.n >= 5;
  const fin = dernier ? 1 - Math.max(0, Math.min(1, (P_FIN() - FIN_VALLEE.arc[0]) / (FIN_VALLEE.arc[1] - FIN_VALLEE.arc[0]))) : Math.max(0, 1 - Math.max(0, k - 40) / 20);
  if (dernier) {      /* la cinquième : une colonne aux couleurs de l'arc-en-ciel, qui reste jusqu'à ce qu'Asgard soit apparu */
    if (fin <= 0) return;
    const C = ["255,90,90", "255,170,70", "255,240,100", "110,230,120", "90,170,255", "170,110,255"], w = 18 * s * f, b = w / C.length;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    C.forEach((c, j) => { const g = ctx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${.8 * fin})`); ctx.fillStyle = g; ctx.fillRect(x - w / 2 + j * b, 0, b + .3, y); });
    for (let j = 0; j < 16; j++) { const u = ((k / 40 + bruit(j + 300)) % 1); ctx.fillStyle = `rgba(255,255,255,${(1 - u) * fin})`; rond(x + (bruit(j + 310) - .5) * 26 * s, y - u * 90 * s, 1.1); }
    ctx.restore(); return;
  }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  if (V.ok) {
    const g = ctx.createLinearGradient(0, y - 90 * s, 0, y); g.addColorStop(0, "rgba(120,255,160,0)"); g.addColorStop(1, `rgba(120,255,160,${.75 * fin})`);
    ctx.fillStyle = g; ctx.fillRect(x - 9 * s * f, y - 90 * s, 18 * s * f, 90 * s);
    ctx.strokeStyle = `rgba(150,255,180,${fin})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, (8 + k * 1.2) * s, (2.6 + k * .4) * s, 0, 0, 7); ctx.stroke();
    for (let j = 0; j < 14; j++) { const u = ((k / 40 + bruit(j + 300)) % 1); ctx.fillStyle = `rgba(200,255,210,${(1 - u) * fin})`; rond(x + (bruit(j + 310) - .5) * 26 * s, y - u * 70 * s, 1.1); }
  } else {      /* une erreur : la même colonne de lumière, en rouge */
    const g = ctx.createLinearGradient(0, y - 90 * s, 0, y); g.addColorStop(0, "rgba(255,80,70,0)"); g.addColorStop(1, `rgba(255,80,70,${.75 * fin})`);
    ctx.fillStyle = g; ctx.fillRect(x - 9 * s * f, y - 90 * s, 18 * s * f, 90 * s);
    ctx.strokeStyle = `rgba(255,110,100,${fin})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, (8 + k * 1.2) * s, (2.6 + k * .4) * s, 0, 0, 7); ctx.stroke();
    for (let j = 0; j < 14; j++) { const u = ((k / 40 + bruit(j + 300)) % 1); ctx.fillStyle = `rgba(255,170,160,${(1 - u) * fin})`; rond(x + (bruit(j + 310) - .5) * 26 * s, y - u * 70 * s, 1.1); }
  }
  ctx.restore();
}
// la brume du réveil : elle monte des bords de l'écran à mesure que le temps passe ; quand elle recouvre tout, le rêve se dissipe
// les aurores s'éteignent peu à peu : le ciel puis le sol plongent dans le noir ; à la nuit noire, la série recommence
function nuitGrandeur(P, t) {
  if (gardien.etat === "fini" || P.fin) return;
  const u = 1 - P.chrono / CHRONO_GRANDEUR, hz = 134 - 200 * HAUTEUR_CAM_REVE / 7.5;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(4,3,10,${Math.min(1, u * 1.05)})`); g.addColorStop(Math.max(.05, Math.min(.95, hz / H)), `rgba(4,3,10,${Math.min(1, u * 1.02)})`); g.addColorStop(1, `rgba(4,3,10,${u * .55})`);      /* le sol reste un peu visible : on voit encore le crapaud */
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  if (u > .8) { ctx.fillStyle = `rgba(4,3,10,${(u - .8) * .5 * (1 + Math.sin(t / 5)) * .5})`; ctx.fillRect(0, 0, L, H); }      /* la fin approche : les dernières lueurs du ciel vacillent */
}
function decorGrandeur(P, t) {
  ctx.fillStyle = "#0c0a16"; ctx.fillRect(0, 0, L, H);
  lacReve(P, t); voileReve(t);
  if (TEMPS_GRANDEUR) nuitGrandeur(P, t);      /* le temps global : les aurores s'éteignent, la nuit tombe ; seules les lueurs restent */
  // les lueurs : un cercle de lumière posé au sol, et le nombre qui flotte au-dessus ; vues comme le reste du rêve (même caméra)
  const FOC = 200, Z0 = 7.5, K = FOC * HAUTEUR_CAM_REVE, hz = 134 - K / Z0, co = Math.cos(P.cap), si = Math.sin(P.cap);
  const proj = (x, z) => { const dx = x - P.px, dz = z - P.pz, rx = dx * co - dz * si, Z = dx * si + dz * co + Z0; return Z < .5 ? null : [120 + rx * FOC / Z, hz + K / Z, Math.min(1.2, 1.54 * FOC / 90 / Z)]; };
  // le temps : un serpent du rêve arrive de l'horizon, droit sur le crapaud ; quand il arrive aux lueurs, le temps est écoulé
  const vise = lueurVisee(P);
  for (const [i, p] of P.pierres.entries()) {
    const q = proj(p.x, p.z); if (!q || p.app <= 0) continue;
    const [x, y, s] = q, c = p.etat === "ok" ? "120,255,160" : p.etat === "ko" ? "255,110,110" : i === vise && question ? "255,225,140" : "170,200,255", a = p.app * (.75 + .25 * Math.sin(t / 12 + i * 2));
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 1, x, y, 22 * s); g.addColorStop(0, `rgba(${c},${.55 * a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ovale(x, y, 22 * s, 7 * s);
    ctx.strokeStyle = `rgba(${c},${.8 * a})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, 13 * s, 4 * s, 0, 0, 7); ctx.stroke();
    for (let j = 0; j < 4; j++) { const u = ((t / 60 + j / 4 + i * .3) % 1); ctx.fillStyle = `rgba(${c},${.6 * (1 - u) * a})`; rond(x + Math.sin(j * 2.3 + i) * 8 * s, y - u * 26 * s, .7); }
    ctx.restore();
    texte(p.v, x, y - 16 * s - 3, { taille: 6 + 2.5 * s, couleur: `rgba(255,250,235,${p.app})`, contour: "#1a1430" });
  }
  // le calcul, écrit en lettres de lumière dans le ciel, et sous lui le temps qui reste (une bande d'aurore qui se resserre)
  const Q = question && question.grandeur ? question : (suiteEnAttente && questionCorrigee && questionCorrigee.grandeur ? questionCorrigee : null);
  if (Q) {
    ctx.save(); ctx.shadowColor = "rgba(190,160,255,.9)"; ctx.shadowBlur = 6 * echelle;
    texte(Q.expr, 120, 36, { taille: 13, couleur: "#fff6e0", contour: "#2a1a50" }); ctx.restore();
  }
  P_FIN = () => P.fin || 0;
  if (P.verdict && !(P.verdict.ok && P.verdict.n >= 5)) verdictGrandeur(P.verdict, t, proj);
  if (P.eclat > 0) { const q = P.pierres.find(p => p.etat === "ok"); const pr = q && proj(q.x, q.z); if (pr) eclats(pr[0], pr[1] - 10, t, 12, 18); }
  if (P.verdict && P.verdict.ok && P.verdict.n >= 5) verdictGrandeur(P.verdict, t, proj);
}
