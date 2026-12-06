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
// peindre un bouclier : un clic dessus
// peindre les boucliers : un clic sur l'un d'eux ; en glissant, le pinceau continue (ou la gomme, si on a commencé sur un bouclier peint)
let pinceau = null;
function clicChantier(x, y, P, glisse) {
  if (!P.rack || !P.rack.peindre || !question || !question.peindre || suiteEnAttente) return;
  const pos = positionsBoucliers(P.rack), i = pos.findIndex(p => Math.hypot(p.x - x, p.y - y) <= p.r * 1.1);
  if (i < 0) return;
  if (!glisse) pinceau = P.rack.couleurs[i] ? null : "rouge";
  if (P.rack.couleurs[i] === pinceau) return;
  P.rack.couleurs[i] = pinceau; son(pinceau ? "pion" : "bois"); afficherQuestion();
}

// ============================================================
//  ESCALE 2 — LA MER DU NORD (les angles et les caps) — vue de dessus
// ============================================================
const ROSE = { x: 120, y: 92, r: 62 };
const radCap = c => c * Math.PI / 180;
// Jörmungandr, vu de dessus, fait le tour du drakkar : son long corps ondule sous l'eau, ses anneaux crèvent la surface
// dans l'écume ; monte (0 à 1) : à chaque erreur, sa tête se dresse hors de l'eau, gueule ouverte
const AVANCE = 70;          // la durée d'une avancée du drakkar, après une manœuvre juste
// la traversée jusqu'au fjord, vue à hauteur de crapaud : la vue de dessus se fond (fin 40 → 70), puis le drakkar file
// sur la mer, le soir tombe, et la côte du fjord arrive avec la caverne et la pierre runique (accostage vers la fin)
const FIN_MER = { fondu: 40, cote: 55, arrivee: 220, total: 270 };
function decorTraversee(P, t) {
  const u = Math.max(0, (P.fin - FIN_MER.cote) / (FIN_MER.total - FIN_MER.cote)), nuit = lisse(Math.min(1, u * 1.3));
  const vit = 1 - lisse(Math.max(0, (u - .7) / .3)), x = (P.fin - FIN_MER.cote) * 2.2 - Math.max(0, P.fin - FIN_MER.arrivee) * 1.1;
  // le ciel du soir qui devient la nuit, les étoiles, puis les aurores
  ctx.fillStyle = degrade(0, 124, melange("5f98c6", "02061a", nuit), melange("aacde4", "0a1838", nuit), melange("f4d8b0", "1a3858", nuit)); ctx.fillRect(0, 0, L, 124);
  if (nuit > .3) { ctx.globalAlpha = (nuit - .3) / .7; etoiles(t, 50, 90); ctx.globalAlpha = 1; }
  if (nuit > .6) aurore(t, 6, 46, (nuit - .6) * 2.5);
  ctx.fillStyle = `rgba(255,236,200,${.9 * (1 - nuit)})`; rond(200, 36 + nuit * 70, 8);
  // deux rangées de montagnes enneigées qui défilent lentement
  const rangee = (vitesse, base, amp, coul, g) => {
    ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(0, 124);
    for (let px = 0; px <= L; px += 4) { const w = px + x * vitesse; ctx.lineTo(px, base - amp * (.5 + .3 * Math.sin(w * .021 + g) + .2 * Math.sin(w * .057 + g * 2) + .15 * bruit(Math.floor(w / 9) + g))); }
    ctx.lineTo(L, 124); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(250,250,255,${.5 - .3 * nuit})`; ctx.lineWidth = 1; ctx.beginPath();
    for (let px = 0; px <= L; px += 4) { const w = px + x * vitesse; ctx.lineTo(px, base - amp * (.5 + .3 * Math.sin(w * .021 + g) + .2 * Math.sin(w * .057 + g * 2) + .15 * bruit(Math.floor(w / 9) + g)) + 1); } ctx.stroke();
  };
  rangee(.12, 112, 56, melange("8a9ab8", "1e2a44", nuit), 1);
  rangee(.3, 122, 30, melange("5a6a82", "141e32", nuit), 5);
  // la mer
  ctx.fillStyle = degrade(122, 180, melange("3a6a8e", "0e2236", nuit), melange("1a3a52", "060e1a", nuit)); ctx.fillRect(0, 122, L, 58);
  for (let k = 0; k < 40; k++) { const px = ((bruit(k) * 300 - x * (.6 + bruit(k + 3))) % 260 + 260) % 260 - 10, py = 126 + bruit(k + 5) * 52; ctx.strokeStyle = `rgba(220,235,255,${.25 + .1 * Math.sin(t / 9 + k)})`; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 4, py - 1.4, px + 8, py); ctx.stroke(); }
  if (nuit > .6) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(110,255,200,${(nuit - .6) * .15})`; ctx.fillRect(0, 124, L, 30); ctx.restore(); }
  // la côte du fjord qui arrive par la droite : la falaise, l'entrée de la caverne, la pierre runique qui luit
  const cx = 250 - lisse(Math.max(0, Math.min(1, (u - .45) / .55))) * 110;
  if (cx < 250) {
    const falaise = () => { ctx.beginPath(); ctx.moveTo(cx - 4, 134); ctx.lineTo(cx + 8, 127); ctx.lineTo(cx + 20, 112); ctx.lineTo(cx + 30, 72); ctx.lineTo(cx + 48, 34); ctx.lineTo(cx + 70, 26); ctx.lineTo(cx + 130, 20); ctx.lineTo(cx + 130, 134); ctx.closePath(); };
    // son reflet dans la mer, puis la falaise, une arête enneigée, la rive de rochers, l'entrée de la caverne
    ctx.save(); ctx.translate(0, 268); ctx.scale(1, -1); ctx.globalAlpha = .25; ctx.fillStyle = melange("4a5262", "161a24", nuit); falaise(); ctx.fill(); ctx.restore();
    ctx.fillStyle = melange("4a5262", "161a24", nuit); falaise(); ctx.fill();
    trait([[cx + 30, 72], [cx + 48, 34], [cx + 70, 26], [cx + 130, 20]], `rgba(240,246,252,${.45 - .2 * nuit})`, 1.4);
    for (let k = 0; k < 9; k++) { ctx.fillStyle = melange("5a6270", "1e2430", nuit); ovale(cx + 2 + k * 14 + bruit(k) * 4, 133, 5 + bruit(k + 2) * 3, 2.2); }
    ctx.fillStyle = melange("2a3040", "06080c", nuit); ctx.beginPath(); ctx.moveTo(cx + 64, 132); ctx.lineTo(cx + 64, 116); ctx.quadraticCurveTo(cx + 76, 102, cx + 88, 116); ctx.lineTo(cx + 88, 132); ctx.closePath(); ctx.fill();
    // la pierre runique, sur la rive : ses runes luisent dans la nuit
    ctx.fillStyle = melange("8a8d88", "3c4456", nuit); ctx.beginPath(); ctx.moveTo(cx + 34, 132); ctx.quadraticCurveTo(cx + 32, 108, cx + 40, 104); ctx.quadraticCurveTo(cx + 48, 106, cx + 46, 132); ctx.closePath(); ctx.fill();
    if (nuit > .4) { ctx.save(); ctx.shadowColor = "rgba(140,255,215,.9)"; ctx.shadowBlur = 4 * echelle; for (let k = 0; k < 3; k++) rune(k * 5 + 2, cx + 37 + (k % 2) * 3, 108 + k * 6, 4, `rgba(140,255,215,${(nuit - .4) * 1.6})`, .5); ctx.restore(); }
  }
  // le drakkar, le crapaud à bord ; il ralentit en arrivant
  const dy = Math.sin(t / 12) * 1.2 * (.4 + vit * .6);
  drakkar(96, 140 + dy, 1.6, t, { rames: 8, gonfle: .4 + .5 * vit, roulis: .02 + .02 * vit });
  dessinerCrapaud({ x: 87, y: 127 + dy - HH, auSol: true, dir: 1, vx: 0, vy: 0 }, t);
  // l'écume de l'étrave, tant qu'il avance
  for (let k = 0; k < 8; k++) { const px = 120 - ((t * 2 + k * 9) % 70), a = vit * (1 - ((t * 2 + k * 9) % 70) / 70); ctx.fillStyle = `rgba(235,248,255,${.5 * a})`; ovale(px, 141 + (k % 2) * 2, 3, .8); }
}
function decorMer(P, t) {
  if (P.fin > FIN_MER.cote) { decorTraversee(P, t); if (P.fin < FIN_MER.cote + 20) { ctx.fillStyle = `rgba(250,248,240,${1 - (P.fin - FIN_MER.cote) / 20})`; ctx.fillRect(0, 0, L, H); } return; }
  ctx.fillStyle = degrade(0, H, "#2b5d7e", "#163a52"); ctx.fillRect(0, 0, L, H);
  const mod = (v, m) => ((v % m) + m) % m;
  ctx.strokeStyle = "rgba(200,230,255,.18)"; ctx.lineWidth = .5;
  for (let k = 0; k < 50; k++) { const x = mod(bruit(k) * L + t * .2 - P.merX, L + 20) - 10, y = mod(bruit(k + 7) * H - P.merY, H + 10) - 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 1.2, x + 6, y); ctx.stroke(); }
  // des îlots et des écueils, au loin : ils défilent quand le drakkar avance
  for (let k = 0; k < 14; k++) {
    const x = mod(bruit(k + 31) * 520 - P.merX, 520) - 140, y = mod(bruit(k + 37) * 420 - P.merY, 420) - 120, r = 5 + bruit(k + 41) * 9;
    if (x < -30 || x > L + 30 || y < -30 || y > H + 30 || Math.hypot(x - ROSE.x, (y - ROSE.y) * 1.2) < ROSE.r + r + 6) continue;
    ctx.strokeStyle = `rgba(230,245,255,${.35 + .15 * Math.sin(t / 9 + k)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#5d6a52"; ovale(x, y, r, r * .75); ctx.fillStyle = "#7a8468"; ovale(x - r * .2, y - r * .15, r * .6, r * .4); ctx.fillStyle = NEIGE; ovale(x - r * .2, y - r * .25, r * .3, r * .18);
  }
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
  if (P.vague > 0) { const u = 1 - P.vague / 40, bx = R.x + P.dx + Math.sin(a) * 26, by = R.y + P.dy - Math.cos(a) * 26;
    for (let k = 0; k < 16; k++) { const b = a - Math.PI / 2 + (k / 15 - .5) * 2.4, d = 4 + u * 16 * (.6 + .4 * bruit(k)); ctx.fillStyle = `rgba(240,250,255,${.8 * (1 - u)})`; rond(bx + Math.cos(b) * d, by + Math.sin(b) * d, 1.2 + bruit(k + 3) * 1.4); }
    ctx.strokeStyle = `rgba(240,250,255,${.7 * (1 - u)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bx, by, 6 + u * 18, a - Math.PI / 2 - 1.1, a - Math.PI / 2 + 1.1); ctx.stroke(); }
  // la pierre de soleil de Leif, en bas à droite : elle brille quand le cap est juste
  ctx.fillStyle = "rgba(22,19,15,.6)"; rond(222, 162, 12);
  ctx.fillStyle = `rgba(230,240,255,${.5 + .3 * Math.sin(t / 10) + P.eclat / 40})`; ovale(222, 162, 7, 5, .5);
  if (P.eclat > 0) eclats(222, 162, t, 12, 10);
  // une île et des phoques, au loin, à la fin
  if (P.fin) { ctx.globalAlpha = Math.min(1, P.fin / 60); ctx.fillStyle = "#5d6a52"; ovale(30, 30, 18, 8); ctx.fillStyle = NEIGE; ovale(30, 28, 8, 3); ctx.globalAlpha = 1; }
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
const PORTE_RUNES = { x: 202, y: 70, w: 14, h: 80 };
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
  // la porte de pierre scellée : elle remplit l'arche de la caverne ; ses quatre runes sont gravées, ternes,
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
  // les quatre cartouches de runes
  for (let k = 0; k < 4; k++) {
    const y = 80 + k * 17, i = P.runesPorte[k], us = TRAITS_RUNES[i].flat().map(p => p[0]), xr = 218 - (Math.min(...us) + Math.max(...us)) / 2 * 9, allumee = P.trouvees.includes(k), neuve = allumee && k === P.trouvees[P.trouvees.length - 1] ? P.eclat / 30 : 0;
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(211.5, y - 1.5, 13, 14); trait([[211.5, y + 12.5], [224.5, y + 12.5], [224.5, y - 1.5]], "rgba(160,175,205,.18)", .35);
    if (allumee) {
      const p = .8 + .2 * Math.sin(t / 8 + k);
      const g = ctx.createRadialGradient(218, y + 5.5, 1, 218, y + 5.5, 12 + 10 * neuve); g.addColorStop(0, `rgba(255,205,100,${.35 * p + .5 * neuve})`); g.addColorStop(1, "rgba(255,205,100,0)"); ctx.fillStyle = g; ctx.fillRect(200, y - 12, 36, 34);
      ctx.save(); ctx.shadowColor = "rgba(255,205,100,.95)"; ctx.shadowBlur = (4 + 6 * neuve) * echelle;
      rune(i, xr, y + 1, 9, `rgba(255,205,100,${p})`, 1.1 + .6 * neuve); rune(i, xr, y + 1, 9, `rgba(255,248,215,${.6 * p})`, .45);
      ctx.restore();
    } else { rune(i, xr + .4, y + 1.5, 9, "rgba(170,185,215,.16)", .9); rune(i, xr, y + 1, 9, "rgba(6,8,14,.75)", 1); }
  }
  };
  // tant qu'elle tient, la porte est entière ; quand les quatre runes sont allumées, ses blocs s'effondrent un à un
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
  placerDieu(figUrd, {}, ...URD_APPUI, 108, 151, .4, t);      // Urd, la Norne, d'après le visuel
}

// ============================================================
//  LA GROTTE DE GLACE : onze stalactites rangées dans l'ordre croissant… sauf une, l'intruse. Le crapaud se place dessous :
//  toutes les autres tombent, seule l'intruse tient (et le protège s'il est bien placé).
// ============================================================
const N_STAL = 10, BOUTS = Array.from({ length: N_STAL + 1 }, (_, k) => 58 + bruit(k * 7 + 3) * 22);
const xDesordre = k => 26 + k * 21.1, xRange = k => 22 + k * 19.6;          // 10 places au départ ; 11 places une fois rangées (avec le nombre)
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
const BLOCS_GROTTE = [[0, 150, 240, 30], [70, 132, 16, 18], [30, 106, 40, 44], [0, 80, 30, 70], [0, 0, 8, 44], [128, 128, 16, 22], [150, 112, 26, 38], [176, 70, 64, 80], [206, 0, 34, 44]];
const PONT_GROTTE = [[10, 53, 56, 6], [66, 54, 40, 5], [106, 58, 36, 5], [142, 62, 34, 5]];
function dehorsGrotte(P, t) {
  fjord("grotte-dehors", { moment: "aube", horizon: 128, neige: .9, foret: true, gele: true, graine: 4, sansDroite: true }, t);
  falaiseNord([[172, 150], [174, 70], [204, 70], [205, 34], [214, 10], [228, 0], [240, 0], [240, 150]], "aube", 5, { neige: .9 });
  // le vrai passage, tout en haut, derrière un rideau de glaçons : sa lueur ne se voit bien que de près
  ctx.beginPath(); ctx.moveTo(212, 70); ctx.lineTo(212, 56); ctx.quadraticCurveTo(224, 40, 240, 48); ctx.lineTo(240, 70); ctx.closePath();
  ctx.fillStyle = degrade(44, 70, "#123a52", "#0a1a30"); ctx.fill(); ctx.strokeStyle = "rgba(200,230,250,.6)"; ctx.lineWidth = 1; ctx.stroke();
  const pres = Math.max(0, 1 - Math.hypot(heros.x - 214, heros.y - 60) / 70);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  let g = ctx.createRadialGradient(228, 60, 2, 228, 60, 30); g.addColorStop(0, `rgba(120,255,200,${.12 + .5 * pres + .05 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(228, 60, 30);
  // la fausse lueur, à mi-hauteur, à travers la glace épaisse : bien visible, elle attire
  g = ctx.createRadialGradient(192, 102, 2, 192, 102, 26); g.addColorStop(0, `rgba(120,255,200,${.4 + .1 * Math.sin(t / 15)})`); g.addColorStop(1, "rgba(120,255,200,0)"); ctx.fillStyle = g; rond(192, 102, 26); ctx.restore();
  for (let k = 0; k < 7; k++) { const x = 213 + k * 4, h = 4 + bruit(k + 70) * 7; poly([[x - 1.4, 44], [x + 1.4, 44], [x, 44 + h]], "rgba(225,242,255,.9)"); }
  // la cascade gelée : un mince filet le long de la paroi, puis le grand mur de glace
  const colonne = (x, y0, y1, w) => { const gc = ctx.createLinearGradient(x - w, 0, x + w, 0); gc.addColorStop(0, "rgba(150,195,230,.92)"); gc.addColorStop(.5, "rgba(242,250,255,.97)"); gc.addColorStop(1, "rgba(105,155,200,.92)");
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * 1.3, y1); ctx.lineTo(x - w * 1.3, y1); ctx.closePath(); ctx.fill(); };
  colonne(207.5, 14, 72, 1.8); colonne(205.5, 30, 72, 1.4);
  for (let i = 0; i < 10; i++) colonne(179 + i * 4.6, 70, 150, 2.4 + bruit(i + 9) * 1.2);
  ctx.fillStyle = "rgba(240,248,255,.95)"; ctx.fillRect(174, 68.5, 66, 2);
  // le sol enneigé et le torrent gelé
  ctx.fillStyle = degrade(148, 180, "#e4ecf4", "#a4b8cc"); ctx.fillRect(0, 149, 176, 31); ctx.fillRect(176, 150, 64, 30);
  ctx.fillStyle = "rgba(150,200,230,.55)"; ctx.beginPath(); ctx.moveTo(0, 164); ctx.quadraticCurveTo(90, 158, 176, 152); ctx.lineTo(220, 152); ctx.quadraticCurveTo(110, 168, 0, 175); ctx.closePath(); ctx.fill();
  // l'éperon rocheux, à gauche : deux marches, une niche, et le surplomb d'où part le pont
  falaiseNord([[0, 0], [12, 0], [10, 28], [12, 50], [66, 54], [64, 60], [30, 60], [12, 59], [4, 46], [0, 46], [0, 80], [30, 80], [30, 106], [70, 106], [70, 150], [0, 150]], "aube", 9, { neige: .9 });
  ctx.fillStyle = "rgba(240,248,255,.92)"; for (const [x, y, w] of [[0, 79, 30], [30, 105, 40], [12, 52, 54]]) ctx.fillRect(x, y, w, 1.6);
  // les blocs de glace du torrent, et le tas de glace au pied de la cascade
  for (const i of [1, 5, 6]) { const [x, y, w, h] = BLOCS_GROTTE[i]; ctx.fillStyle = degrade(y, y + h, "#e8f4fc", "#9cc0dc", "#6a90b0"); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 3); ctx.quadraticCurveTo(x, y, x + 3, y); ctx.lineTo(x + w - 3, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 3); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x + 1, y, w - 2, 1.2); trait([[x + w * .3, y + 3], [x + w * .45, y + h * .5]], "rgba(255,255,255,.4)", .4); }
  // le pont de neige gelée : une arche qui s'appuie sur le surplomb et sur le haut de la cascade
  const dessus = [[60, 54.5], [86, 54], [106, 55.5], [126, 58], [146, 62], [162, 64.5], [178, 69]], dessous = [[178, 73], [160, 69], [130, 64], [104, 62.5], [80, 62], [62, 61]];
  ctx.fillStyle = degrade(52, 72, "#ffffff", "#b8d4ea", "#7fa4c4"); ctx.beginPath(); dessus.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); dessous.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  trait(dessus, "rgba(255,255,255,.95)", 1);
  for (let j = 0; j < 22; j++) { const x = 64 + j * 5.2, y = x < 104 ? 62 : x < 130 ? 62.5 + (x - 104) * .06 : 64 + (x - 130) * .18, h = 2 + bruit(j + 80) * 5; poly([[x - 1.2, y - .5], [x + 1.2, y - .5], [x, y + h]], "rgba(225,242,255,.85)"); }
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
  ctx.fillStyle = degrade(0, 22, "#d8ecf8", "#7aa8cc"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 6) ctx.lineTo(x, 14 + Math.sin(x * .3) * 2 + bruit(x) * 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = degrade(146, 180, "#a8cce4", "#5a86a8"); ctx.beginPath(); ctx.moveTo(0, 150); for (let x = 0; x <= L; x += 8) ctx.lineTo(x, 148 + Math.sin(x * .07) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (const [x, h] of [[12, 10], [228, 13]]) poly([[x - 3, 150], [x, 150 - h], [x + 3, 150]], "rgba(200,230,250,.8)");
  const G = P.G, C = P.chute, SOL = 151, q = question || (suiteEnAttente && questionCorrigee);
  const forme = (x, y0, y1, w) => { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "rgba(160,210,240,.95)"); g.addColorStop(.45, "rgba(245,252,255,.98)"); g.addColorStop(1, "rgba(110,170,215,.95)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x - w * .6, y0 + (y1 - y0) * .6, x, y1); ctx.quadraticCurveTo(x + w * .6, y0 + (y1 - y0) * .6, x + w, y0); ctx.closePath(); ctx.fill(); };
  const lueur = (x, y, c, r = 22) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(x, y, 1, x, y, r); gl.addColorStop(0, `rgba(${c},.7)`); gl.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gl; rond(x, y, r); ctx.restore(); };
  if (!G) return;
  // Skadi, grande et évanescente, flotte dans le fond de la grotte, derrière les stalactites
  placerDieu(figSkadi, { rocher: false, loup: false }, ...SKADI_APPUI, 120, 146 + Math.sin(t / 50) * 2, .92, t, .4 + .06 * Math.sin(t / 40));      // Skadi, évanescente, dans le fond
  // à droite, le mur de glace ; le passage vers la salle suivante est en haut : on n'y arrive qu'en montant sur une stalactite tombée
  ctx.fillStyle = degrade(100, 150, "#dcecf8", "#8fb4d4", "#6a90b0"); ctx.fillRect(226, 100, 14, 50); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(226, 99, 14, 1.6);
  ctx.beginPath(); ctx.moveTo(228, 99); ctx.lineTo(228, 84); ctx.quadraticCurveTo(234, 72, 240, 74); ctx.lineTo(240, 99); ctx.closePath();
  const ouvert = P.porte || gardien.etat === "fini"; ctx.fillStyle = ouvert ? "#0a1a30" : "rgba(190,220,240,.9)"; ctx.fill();
  if (ouvert) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g2 = ctx.createRadialGradient(236, 88, 2, 236, 88, 24); g2.addColorStop(0, `rgba(140,255,215,${.5 + .1 * Math.sin(t / 12)})`); g2.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g2; rond(236, 88, 24); ctx.restore(); }
  // les stalactites : à la vérification, toutes tombent, sauf l'intruse
  const place = C ? C.g : sousStalactite();
  G.liste.forEach((v, k) => {
    const sx = xRange(k), bout = BOUTS[k], L2 = bout - 12, taille = 5, tombe = C && k !== G.p, d = departChute(k);
    const u = tombe ? Math.min(1, Math.max(0, (C.t - d) / 14)) : 0;
    if (tombe && u > 0) {
      forme(sx, 12, 18, 4.4);
      const yHaut = 12 + u * u * (SOL - L2 * .45 - 12), yBas = yHaut + L2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, SOL + .5); ctx.clip(); forme(sx, Math.min(yHaut, SOL - L2 * .45), Math.min(yBas, SOL + L2 * .55), 4.4); ctx.restore();
      if (u >= 1) { ctx.fillStyle = "rgba(230,245,255,.8)"; ovale(sx, SOL, 6, 1.4); const e = C.t - d - 14; if (e < 10) for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(240,250,255,${1 - e / 10})`; rond(sx + Math.cos(j) * e * .8, SOL - Math.abs(Math.sin(j * 2)) * e * .6, .7); } }
      texte(ecrireM(v), sx, Math.min(yHaut, SOL - L2 * .45) - 5, { taille, couleur: "#d8ecf8", contour: "#0c2038" });
      return;
    }
    const tremble = C && C.t < d ? Math.sin(C.t * 2.5 + k) * .7 : 0, dessus = !C && k === place, bonne = (suiteEnAttente && P.montre && P.montre.includes(k)) || (C && C.verdict && !C.ok && k === G.p);
    forme(sx + tremble, 12, bout, 4.4);
    if (C && C.verdict && C.ok && k === G.p) lueur(sx, bout - 12, "255,214,110", 26);
    if (dessus) lueur(sx, bout - 12, "120,220,255", 16); if (bonne) lueur(sx, bout - 12, "125,255,154");
    const ug = ((t * .4 + k * 37) % 160) / 160; if (!C && ug < .35) { ctx.fillStyle = `rgba(220,245,255,${.8 * (1 - ug / .35)})`; ovale(sx, bout + 2 + ug * 200, .6, 1); }
    texte(ecrireM(v), sx, bout + 7, { taille, couleur: dessus || bonne ? "#ffffff" : "#e8f6ff", contour: "#0c2038" });
  });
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
const FIN_BIFROST = { dezoom: 30, embleme: 220, fin: 400 };
function decorBifrost(P, t) {
  const pf = P.porte || 0, F = FIN_BIFROST;
  if (pf <= F.dezoom) { decorBifrostScene(P, t); return; }
  // on recule le long de l'arc-en-ciel : l'inverse de la montée, Asgard (et Heimdall devant sa porte) repart au loin
  const u = Math.min(1, (pf - F.dezoom) / (F.fin - F.dezoom)), e = u * u * (3 - 2 * u), Q = Object.create(P);
  Q.av = 1 - e; Q.defile = P.defile - 9 * e; Q.bond = 0; Q.arc = Math.max(0, 1 - (pf - F.dezoom) / 90); Q.eau = 20 * e;
  // et l'on place, en bas, sur l'eau, le serpent du monde et Huginn, tout en or
  if (pf > F.embleme && IMG_EMBLEME.naturalWidth) Q.dessusYgg = yb => {
    const a = Math.min(1, (pf - F.embleme) / 110), ew = 170, eh = ew * IMG_EMBLEME.naturalHeight / IMG_EMBLEME.naturalWidth, ex = (L - ew) / 2, ey = H - eh - 6 + (1 - a) * 8 + Math.sin(t / 40) * 1.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const go = ctx.createRadialGradient(L / 2, ey + eh / 2, 10, L / 2, ey + eh / 2, 120); go.addColorStop(0, `rgba(255,210,120,${a * (.16 + .05 * Math.sin(t / 20))})`); go.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = go; ctx.fillRect(0, 0, L, H); ctx.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.drawImage(embleme(true), ex, ey, ew, eh); ctx.restore();
  };
  decorBifrostScene(Q, t);
}
function decorBifrostScene(P, t) {
  const av = P.av, d = 1 - .84 * av, s = .26 / d, bob = -Math.abs(Math.sin(P.bond)) * 2.5;
  const yb = 70 + 50 * av * av;             // le pied de la halle descend vers nous à mesure qu'on approche
  ctx.save(); ctx.translate(0, bob);
  // le fjord, la nuit, sous les aurores : il s'enfonce doucement à mesure qu'on monte sur l'arc-en-ciel
  ciel("#02061a", "#0a1838", -4, 40);
  ctx.save(); ctx.translate(0, 28 * av - (P.eau || 0));      // P.eau : à la toute fin, l'eau monte jusqu'aux racines d'Yggdrasil
  fjord("bifrost-vue", { moment: "nuit", horizon: 128, neige: .8, foret: true, graine: 6, cascades: [40, 196] }, t, () => aurore(t, 2, 46, 1));
  eauVivante(128, 190, t, "nuit"); brumeVivante(128, t, "nuit", .25);
  ctx.restore();
  if (P.eau) { ctx.fillStyle = "#171d25"; ctx.fillRect(0, H - P.eau - 1, L, P.eau + 1); }      // l'eau monte : on prolonge le fjord jusqu'en bas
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
const IMG_EMBLEME = new Image(); IMG_EMBLEME.src = "img/embleme.png";
// l'emblème passé à l'or (pour la toute fin du voyage) : on le teinte une fois pour toutes, dans un canevas à part
let EMBLEME_OR = null;
function embleme(or) {
  if (!or) return IMG_EMBLEME;
  if (!EMBLEME_OR && IMG_EMBLEME.naturalWidth) {
    const c = document.createElement("canvas"), w = c.width = IMG_EMBLEME.naturalWidth, h = c.height = IMG_EMBLEME.naturalHeight, g = c.getContext("2d");
    g.drawImage(IMG_EMBLEME, 0, 0);
    g.globalCompositeOperation = "multiply"; const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, "#ffe9a8"); d.addColorStop(.45, "#f2c25a"); d.addColorStop(.7, "#c8902e"); d.addColorStop(1, "#ffdc85"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "screen"; g.fillStyle = "rgba(120,70,0,.25)"; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-in"; g.drawImage(IMG_EMBLEME, 0, 0);
    EMBLEME_OR = c;
  }
  return EMBLEME_OR || IMG_EMBLEME;
}
function vignetteAccueil(t, o = {}) {
  fjord("accueil", { moment: "nuit", horizon: 118, neige: .8, foret: true, cascades: [71, 76], graine: 7 }, t, () => aurore(t, 4, 56, 1.6));
  eauVivante(118, 180, t, "nuit"); brumeVivante(118, t, "nuit", .2);
  // l'emblème : le corbeau d'Odin et Jörmungandr, le serpent du monde, enlacés en forme d'infini, qui luit sous les aurores
  if (IMG_EMBLEME.naturalWidth) {
    const w = 178, h = w * IMG_EMBLEME.naturalHeight / IMG_EMBLEME.naturalWidth, x = (L - w) / 2, y = 6 + Math.sin(t / 40) * 1.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(L / 2, y + h / 2, 10, L / 2, y + h / 2, 120); g.addColorStop(0, "rgba(140,255,215,.12)"); g.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6 * echelle; ctx.globalAlpha = .95; ctx.drawImage(embleme(o.or), x, y, w, h); ctx.restore();
    if (o.or) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const go = ctx.createRadialGradient(L / 2, y + h / 2, 10, L / 2, y + h / 2, 110); go.addColorStop(0, `rgba(255,210,120,${.18 + .06 * Math.sin(t / 20)})`); go.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = go; ctx.fillRect(0, 0, L, H); ctx.restore(); }
  }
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
// un animal magique : un lièvre des neiges, blanc, aux oreilles noires ;
// tr de 0 à 1 : touché par la flèche, il jaillit de la neige, un éclair, et il devient un corbeau qui s'envole et s'en va
function animalMagique(x, bas, s, t, tr = 1) {
  const lievre = tr < .45, oiseau = tr > .4;
  if (lievre) {
    const sort = tr < 0 ? 1 : Math.min(1, tr / .15), y = bas + (1 - sort) * 6 * s, a = tr < .35 ? 1 : 1 - (tr - .35) / .1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.beginPath(); ctx.rect(x - 20 * s, y - 30 * s, 40 * s, 30 * s + (bas - y)); ctx.clip();
    const g = ctx.createRadialGradient(x, y - 5 * s, 1, x, y - 5 * s, 12 * s); g.addColorStop(0, "rgba(140,210,255,.45)"); g.addColorStop(1, "rgba(140,210,255,0)"); ctx.fillStyle = g; rond(x, y - 5 * s, 12 * s);
    ctx.fillStyle = "#f8fbff"; ctx.strokeStyle = "rgba(90,130,170,.8)"; ctx.lineWidth = .4;
    ovale(x, y - 3.2 * s, 4.6 * s, 3.2 * s); rond(x + 3.4 * s, y - 6.4 * s, 2.4 * s);
    for (const [dx, an] of [[2.6, -.25], [4.2, .15]]) { ctx.save(); ctx.translate(x + dx * s, y - 8 * s); ctx.rotate(an); ctx.fillStyle = "#f8fbff"; ovale(0, -3 * s, .9 * s, 3 * s); ctx.fillStyle = "#2a2a34"; ovale(0, -5.4 * s, .7 * s, .8 * s); ctx.restore(); }
    ctx.fillStyle = "#1b2a3a"; rond(x + 4.2 * s, y - 6.8 * s, .45 * s); ctx.fillStyle = "#d88aa0"; rond(x + 5.6 * s, y - 6 * s, .35 * s);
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
function decorIgloo(P, t) {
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
function devantIgloo(P, t) { flocons(t, Math.round(90 * (1 - P.calme)) + 10, 3 * (1 - P.calme) + .2); if (P.calme < 1) { ctx.fillStyle = `rgba(230,240,250,${.18 * (1 - P.calme)})`; ctx.fillRect(0, 0, L, H); } }

// ============================================================
//  LES ESCALES
// ============================================================
const NIVEAUX = [
  {
    titre: "Escale 1", nom: "Le chantier de Birka", court: "Birka", sorte: "chantier", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 22, y: 134, w: 20, h: 16 },
    sortie: { cx: 232, sol: 150, r: 7 },
    bonnes: 6, compteur: "Boucliers posés :", muninn: null,
    init: () => ({ rack: { n: 24, cols: 8, couleurs: Array(24).fill(null), peindre: false }, boucliersPoses: 0, eclat: 0, depart: 0 }),
    question: (k, P) => [() => qBoucliersPeindre(P, true), () => qBoucliersLire(P), () => qBoucliersPeindre(P, false), () => qBoucliersSomme(P), () => qBoucliersPeindrePct(P), () => qBoucliersLirePct(P)][k](),
    clic: clicChantier,
    bouton: P => question && question.peindre ? { texte: `✔ J'ai peint ${P.rack.couleurs.filter(Boolean).length} boucliers : je valide (Entrée)`, fn: () => traiterReponse(P.rack.couleurs.filter(Boolean).length === question.cible, question) } : null,
    maj: P => { if (P.eclat > 0) P.eclat--; P.boucliersPoses = anime(P.boucliersPoses, 2 * gardien.justes, .08); },
    effetBon: (P, k) => { P.eclat = 30; son("bois"); },
    effetFaux: (P, q) => { if (q.peindre) { const pos = P.rack.couleurs; pos.fill(null); for (let i = 0; i < q.cible; i++) pos[i] = "rouge"; } },
    passer: P => { P.boucliersPoses = 12; },
    attente: P => gardien.etat === "fini" ? "Tous les boucliers sont peints et posés sur le Grand Serpent ! Va au bout du ponton, dans la lumière : on va remplir les cales." : gardien.etat === "questions" ? "Les boucliers peints rejoignent le bord du drakkar…" : "Bienvenue à Birka, petit crapaud d'or ! Le drakkar « Grand Serpent » doit partir avant l'hiver, mais ses boucliers ne sont pas peints. Va voir l'idole de Njörd, le dieu des navires, à gauche.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va toucher l'idole de Njörd, à gauche. Les fractions se voient sur le râtelier de boucliers. Quand il faut peindre, clique sur les boucliers (clique encore pour effacer) puis valide : par exemple, 3/8 de 24 boucliers, c'est 24 : 8 × 3 = 9 boucliers. Quand des boucliers sont déjà peints, compte-les et écris la fraction simplifiée (3/4 et non 18/24). Pour finir, les pourcentages : 25 %, c'est 25 sur 100, donc 1/4 ; et 5 boucliers rouges sur 20, c'est 25 sur 100 (× 5), donc 25 %.",
    transition: "Les boucliers brillent sur le Grand Serpent ! Mais avant de partir, il faut remplir les cales : Leif t'envoie à l'embarcadère, chez le marchand. « Et méfie-toi : il ne vend qu'au poids de l'argent ! »"
  },
  {
    titre: "Escale 2", nom: "L'embarcadère de Birka", court: "Embarcadère", sorte: "embarcadere", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 54, y: 134, w: 14, h: 16 }, qui: () => "Le nain marchand",
    sortie: { cx: 228, sol: 150, r: 7 },
    bonnes: 4, compteur: "Provisions :", muninn: null,
    init: initEmbarcadere,
    question: (k, P) => { const q = questionEmb(k, P); if (q.payer) setTimeout(majModuleEmb, 0); return q; },
    bouton: P => question && question.payer && !suiteEnAttente ? { texte: "🪙 Payer (Entrée)", fn: () => { const ch = partsChoisies(); if (!ch.length) { $("retour").className = "aide"; $("retour").textContent = "Choisis d'abord des pièces."; return; } const s = ch.reduce((a, p) => a + p.v, 0); P.paye = { t: 0, pieces: ch.map(p => p.v) }; traiterReponse(s === question.r, question); } } : null,
    obstacles: (P, o) => { if (gardien.etat !== "fini") o.push({ x: 138, y: 100, w: 6, h: 50 }); },
    maj: P => { if (P.eclat > 0) P.eclat--; },
    effetBon: (P, k, q) => { P.eclat = 30; son("argent"); P.charges.push(q.achat || "eau"); P.bourse = []; },
    effetFaux: P => { son("bois"); },
    passer: P => { P.charges = ["eau", "orge", "poisson", "biere"]; P.bourse = []; },
    attente: P => gardien.etat === "fini" ? "Les cales sont pleines et la bourse est légère ! Monte à bord par la passerelle, au bout du quai." : gardien.etat === "questions" ? "Le nain range ton argent et charge les provisions sur le quai…" : "Au bout de l'embarcadère, un nain marchand tient son étal. Ici, l'argent se coupe et se pèse : va le voir.",
    aide: "← → pour marcher. Va voir le nain marchand. Une pièce se coupe au burin en 2 ou en 3 (1\u00a0=\u00a02/2\u00a0=\u00a03/3), et un morceau se recoupe. Sors des pièces de ta bourse, coupe-les, choisis les parts qui font le prix, puis paie. Les prix s'écrivent en nombres mixtes : 2\u00a0+\u00a01/3 pièce.",
    transition: "Le Grand Serpent glisse dans l'eau, ses boucliers peints le long du bord ! Leif le navigateur prend la barre : cap vers le large, sur la mer du Nord… On raconte qu'un serpent géant dort sous ces eaux."
  },
  {
    titre: "Escale 3", nom: "La mer du Nord", court: "Mer du Nord", sorte: "mer", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Manœuvres :", delai: AVANCE + 10, muninn: null,
    touches: "Clavier : ← → pour faire tourner le drakkar ; Entrée pour valider la manœuvre.",
    init: () => ({ cap: 0, capAff: 0, capDepart: 0, tourne: 0, tourneAff: 0, montre: null, eclat: 0, dx: 0, dy: 0, fin: 0,
      merX: 0, merY: 0, avance: 0, vent: 0, vague: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => { P.montre = null; P.capDepart = P.cap; P.tourne = 0; P.tourneAff = 0; return qFractionTour(k); },
    touche: toucheMer,
    bouton: P => question && question.tour ? { texte: "⚓ Je valide ma manœuvre (Entrée)", fn: () => traiterReponse(P.tourne === question.sens * question.angle, question) } : null,
    maj: P => {
      let d = ((P.cap - P.capAff) % 360 + 540) % 360 - 180; P.capAff = (P.capAff + d * .2 + 360) % 360;
      P.tourneAff += (P.tourne - P.tourneAff) * .2;
      if (P.eclat > 0) P.eclat--;
      if (P.vague > 0) P.vague--;
      // une manœuvre juste : le vent se lève, la voile se gonfle, le drakkar file jusqu'à un autre point (la mer défile)
      if (P.avance > 0) { const a = radCap(P.cap), v = Math.sin(P.avance / AVANCE * Math.PI) * 2.2; P.merX += Math.sin(a) * v; P.merY -= Math.cos(a) * v; P.avance--; }
      P.vent = anime(P.vent, P.avance > 0 ? 1 : 0, .05);
      if (gardien.etat === "fini") { P.fin++; const a = radCap(P.capAff); P.dx += Math.sin(a) * 1.2; P.dy -= Math.cos(a) * 1.2; if (P.fin === FIN_MER.cote) afficherQuestion(); if (P.fin === FIN_MER.arrivee) son("vague"); if (P.fin === FIN_MER.total) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.eclat = 30; son("magie"); if (k < 4) { P.avance = AVANCE; son("vent"); } },
    effetFaux: (P, q) => { P.montre = true; P.vague = 40; son("vague"); },
    attente: P => gardien.etat === "fini" ? (P.fin > FIN_MER.cote ? "Le Grand Serpent file sur la mer du Nord. Le soir tombe, les aurores s'allument… et au fond d'un fjord, une pierre gravée luit sur la rive." : "Les manœuvres sont parfaites ! Le Grand Serpent file vers la côte des fjords…") : "Le drakkar vogue sur la mer du Nord. Pour prendre le vent et avancer, il faut tourner la proue exactement comme on te le demande.",
    aide: "Tu vois la mer d'en haut, le drakkar au centre de la rose des vents. On te demande de le faire tourner d'une fraction de tour : ← → le font tourner, vers la gauche ou vers la droite, par pas de 15°. Calcule d'abord l'angle : un tour, c'est 360°, donc 1/8 de tour = 360° : 8 = 45° et 3/8 de tour = 3 × 45° = 135°. Le trait doré marque le cap de départ (0°) ; l'éventail doré montre ce que tu as déjà tourné, et l'angle atteint s'affiche au bout. Une manœuvre juste : le vent se lève, la voile se gonfle et le drakkar avance jusqu'à un autre point de la mer. Une erreur : une vague déferle sur la proue, et la bonne manœuvre est montrée.",
    transition: "Le drakkar entre dans un fjord. Sur la rive, une grande pierre gravée garde l'entrée d'une caverne…"
  },
  {
    titre: "Escale 4", nom: "La pierre runique", court: "Runes", sorte: "runes",
    depart: [6, 140], blocs: [[0, 150, 240, 30]],
    zone: { x: 98, y: 134, w: 22, h: 16 }, qui: () => "Urd, la Norne qui grave les runes",
    sortie: { cx: 226, sol: 150, r: 7 },
    bonnes: 4, compteur: "Lignes gravées :", muninn: null,
    init: () => ({ gravees: 0, eclat: 0, porte: 0, porteAff: 0, trouvees: [], runesPorte: melanger([...Array(16).keys()]).slice(0, 4) }),
    question: (k, P) => versRunePorte(choisir([[mEqAddition, mEqSoustraction], [mEqProduit, mRunesBalance], [mEqDeuxEtapes, mRunesSysteme], [mEqDeuxCotes, mEqDeuxEtapes]][k])(), RUNES[P.runesPorte[k]]),
    maj: P => { if (P.eclat > 0) P.eclat--; if (P.dernier && --P.dernier.t <= 0) P.dernier = null; P.porteAff = anime(P.porteAff, P.porte, .012); },
    obstacles: (P, o) => { if (P.porteAff < .7) o.push({ ...PORTE_RUNES }); },
    effetBon: (P, k, q) => { P.gravees = k; P.eclat = 30; son("rune"); if (q.sait) P.dernier = { q, t: 38 }; P.trouvees.push(k - 1); },
    finir: P => { P.porte = 1; son("rocher"); },
    passer: P => { P.gravees = 4; P.trouvees = [0, 1, 2, 3]; },
    sortieOuverte: P => P.porteAff >= 1,
    attente: P => gardien.etat === "fini" ? "Les runes brillent, la porte de pierre s'effondre : entre dans la caverne, dans la lumière." : gardien.etat === "questions" ? "Urd grave une nouvelle ligne de runes…" : "Une porte de pierre ferme la caverne. Urd, la Norne qui grave les runes, peut l'ouvrir… si tu l'aides à déchiffrer la pierre. Va devant la pierre runique.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va devant la pierre runique. Chaque ligne de runes cache une équation : trouve le nombre caché par la rune. Écris seulement le nombre. Avec les quatre lignes, la porte de la caverne s'ouvre.",
    transition: "La porte s'effondre. La caverne s'enfonce sous la montagne… et s'arrête au bord d'un lac noir et immobile. De l'autre côté, un tunnel continue. Dans l'eau, une longue forme ondule… des anneaux verts sortent de l'eau, puis replongent."
  },
  {
    titre: "Escale 5", nom: "Le lac souterrain", court: "Lac", sorte: "lac", sansVol: true,
    depart: [6, 70], blocs: [[0, 82, 64, 98], [184, 82, 56, 98]],
    eau: { x0: 64, x1: 184, y: 126 },
    zone: { x: 46, y: 66, w: 18, h: 16 }, qui: () => "Le lindorm, le serpent du lac",
    sortie: { cx: 222, sol: 82, r: 7 },
    bonnes: 5, compteur: "Piliers du gué :", muninn: null,
    init: () => ({ piliers: 0, pil: [0, 0, 0, 0, 0], eclat: 0, aff: .55, cible: .55, grad: 1 }),
    question: k => mLac(k),
    maj: P => {
      if (P.eclat > 0) P.eclat--;
      // l'échelle : le niveau de la question ; après la réponse, le résultat, gradué au dénominateur commun
      const q = question || questionCorrigee;
      if (q && q.jauge) { P.grad = q.jauge.m; P.grad0 = q.jauge.g0; P.depart = q.jauge.avant; P.cible = question ? q.jauge.avant : q.a / q.b; }      // l'échelle est graduée au dénominateur commun
      if (question) P.aff = anime(P.aff, P.cible, .02); else P.aff = anime(P.aff, P.cible, .004);      // après la réponse, l'eau monte ou baisse doucement
      niv.eau.y = yEau(P.aff);
      P.pil = P.pil.map((u, k) => anime(u, k < P.piliers ? 1 : 0, .012));
    },
    obstacles: (P, o) => LAC.piliers.forEach((x, k) => { if (P.pil[k] >= .98) o.push(BLOC_PILIER(x)); }),
    effetBon: (P, k) => { P.piliers = k; P.eclat = 60; son("rocher"); },
    passer: P => { P.piliers = 5; P.pil = [1, 1, 1, 1, 1]; },
    sortieOuverte: P => P.pil[4] >= 1,
    attente: P => gardien.etat === "fini" ? "Les cinq piliers du gué sont sortis de l'eau ! Le serpent replonge en sifflant : « Passe, petit crapaud… et ne glisse pas ! » Saute de pilier en pilier jusqu'au tunnel." : gardien.etat === "questions" ? "Le serpent siffle, et l'eau du lac lui obéit…" : "Un lac noir barre la caverne : pas moyen de passer ! Une échelle est gravée dans la pierre, au bord de l'eau. Avance au bord de la corniche : un long serpent nage dans l'eau : c'est le lindorm, le serpent du lac. Il viendra te parler.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Va au bord de la corniche. L'échelle gravée dans la pierre, au bord de l'eau, va de 0 à 1 : on lit le niveau de l'eau en fraction de l'échelle. Pour ajouter ou soustraire deux fractions, il faut le même dénominateur : on ajoute (ou on soustrait) les numérateurs et on garde le dénominateur. Si les dénominateurs sont différents, on écrit d'abord les deux fractions avec un dénominateur commun, un nombre qui est dans les deux tables (pour 1/3 + 1/4 : 12, donc 4/12 + 3/12). L'échelle est graduée avec ce dénominateur commun. On n'ajoute jamais les dénominateurs ! Écris ta réponse comme une fraction, par exemple 5/8. Chaque bonne réponse fait sortir un pilier du gué. Si tu tombes à l'eau, tu reviens au bord.",
    transition: "Le tunnel s'enfonce encore sous la montagne… et débouche dans une salle immense, où entre un bras de mer. Au milieu, un grand disque de pierre gravé de runes. Autour de lui s'enroule un serpent gigantesque, couvert d'écailles : Jörmungandr, le serpent de mer qui a attaqué ton drakkar !"
  },
  {
    titre: "Escale 6", nom: "La salle du serpent", court: "Serpent", sorte: "disque", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Runes du disque :", muninn: null,
    touches: "Lis le disque, puis écris ta réponse (une fraction irréductible) et valide avec Entrée.",
    qui: () => "Jörmungandr, le serpent de mer",
    init: () => ({ t: 0, runes: 0, eclat: 0, fin: 0, pose: false, rot: 0, rotCible: 0, saut: 0 }),
    question: k => mDisque(k),
    maj: P => {
      P.t++; if (P.eclat > 0) P.eclat--;
      if (P.t === 60 && !P.pose) { P.pose = true; poserQuestion(); }
      // le disque tourne : un cran (1/8 de tour) par bonne réponse, puis un tour entier à la fin
      const ecart = P.rotCible - P.rot; P.rot += Math.sign(ecart) * Math.min(Math.abs(ecart), Math.max(.004, Math.abs(ecart) * .035));
      if (gardien.etat === "fini" && Math.abs(P.rotCible - P.rot) < .02) { if (P.fin === 0) son("vague"); P.fin = anime(P.fin, 1, .012); }
      // le saut du crapaud dans le monde ouvert par le disque
      if (P.saut > 0) { P.saut++; if (P.saut === 60) son("magie"); if (P.saut === 100) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.runes = k; P.eclat = 40; P.rotCible += Math.PI / 4; son("rune"); },
    finir: P => { son("magie"); P.rotCible += 2 * Math.PI; afficherQuestion(); },
    bouton: P => gardien.etat === "fini" && P.fin >= 1 && !P.saut ? { texte: "Sauter dans le disque (Entrée)", fn: () => { P.saut = 1; son("saut"); } } : null,
    passer: P => { P.runes = 4; P.fin = 1; P.rot = P.rotCible; },
    testAvancer: P => { if (P.t < 60) { P.t = 59; return true; } return false; },
    attente: P => gardien.etat === "fini" ? (P.fin < 1 ? "Les quatre runes brillent ! Le disque tourne, tourne… et s'ouvre : au milieu, un tourbillon de mer, qui aspire tout vers son centre noir !" : "Jörmungandr ricane : « Passe, petit crapaud… nous nous reverrons. » Le tourbillon t'attend : saute dedans !") : P.t < 60 ? "Tu entres dans la salle… Jörmungandr, enroulé autour d'un grand disque de pierre, te fixe de son œil jaune." : "Jörmungandr souffle sur le disque : des secteurs s'allument…",
    aide: "Le disque est partagé en parts égales : compte les parts bleues et les parts vertes. Pour ajouter deux fractions, on les écrit avec le même dénominateur, puis on ajoute les numérateurs. Ensuite, on simplifie : on divise le numérateur et le dénominateur par un même nombre, jusqu'à ce qu'on ne puisse plus (par exemple 6/8 = 3/4). Écris la fraction irréductible. Chaque bonne réponse allume une rune de la bordure ; avec les quatre, Jörmungandr te laisse passer.",
    transition: ""      // remplacé par le texte d'arrivée du chemin de la lande
  },
  {
    titre: "Escale 7", nom: "La pierre des aurores", court: "Limace", sorte: "gravure", volVersChemin: true,
    fixe: true, bonnes: 3, compteur: "Gravures :", muninn: null,
    touches: "Compose le programme de la limace dans la fenêtre « Programme » : glisse les blocs, change les nombres, puis lance.",
    init: initGravure, maj: majGravure,
    attente: panneauGravure, garderTexte: true,
    passer: P => { P.faites = [0, 1, 2]; P.pierre = 2; P.exec = null; P.sortie = 1; },
    aide: "La limace lumineuse suit ton programme, comme le lutin de Scratch : elle part tournée vers le haut (0°) ; « tourner ↻ » tourne dans le sens des aiguilles d'une montre. Quand elle laisse une trace, sa bave brille dans la nuit ; sinon, elle rampe sans rien marquer. Sa trace doit repasser exactement dans les gravures effacées : si elle s'en écarte, elle s'égare. Un tour complet, c'est 360° : pour n rayons réguliers, on tourne de 360° : n entre deux rayons (10 rayons : 36°). Pour un polygone régulier à n côtés, on tourne aussi de 360° : n à chaque coin. Le nombre de blocs est limité : utilise « répéter ».",
    transition: "Au matin, Huginn, le corbeau d'Odin, t'emporte dans les airs et te dépose dans un pré où fument des sources chaudes. La neige y a fondu… et la terre bouge."
  },
  {
    titre: "Escale 8", nom: "La passerelle de glace", court: "Passerelle", sorte: "passerelle", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors"; },
    depart: [94, 140], blocs: BLOCS_GROTTE,
    obstacles: (P, o) => { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); },
    bonnes: 1, muninn: null,
    touches: "← → pour marcher, espace ou ↑ pour sauter : trouve le passage. Sur la passerelle (vue de dessus) : ← → font pivoter le crapaud, espace le fait sauter (ou clique une dalle voisine).",
    init: () => ({ vue: "dehors", entree: 0, bute: 0, pont: null, passee: false }),
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 58 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 70) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 175) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "entree"; P.entree = 0; },
    testAvancer: P => { P.vue = "entree"; P.entree = 0; return true; },
    maj: P => { if (P.vue === "pont") majPont(P); if (P.vue === "entree" && ++P.entree === 34) plateauFranchi(); },
    attente: P => P.vue === "pont" ? `La passerelle de neige gelée est faite de dalles de glace. Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent ! Pivote avec ← → et saute avec espace ; tu peux d'abord longer le bord pour choisir ta première dalle.` : P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !",
    aide: "Grimpe par l'éperon rocheux, à gauche, jusqu'au surplomb (en bas, la glace de la cascade est trop épaisse). La passerelle de neige gelée se traverse en vue de dessus : chaque dalle porte une écriture d'un nombre (décimal, fraction, décomposition, dixièmes, centièmes, pourcentage…). Ne saute que sur les dalles égales au nombre annoncé : un seul chemin traverse. Une mauvaise dalle se brise et tu tombes : remonte par l'éperon. Pour comparer, écris tout en décimal : 25/10 = 2,5 ; 2 + 5/100 = 2,05 ; 250 centièmes = 2,5 ; 250 % = 250/100 = 2,5 (100 %, c'est 1).",
    transition: "Derrière les glaçons, le passage s'enfonce dans une grotte de glace. Ses stalactites portent d'étranges nombres gravés…"
  },
  {
    titre: "Escale 9", nom: "La grotte de glace", court: "Grotte de glace", sorte: "grotte", sansVol: true,
    get fixe() { return !!P && P.vue !== "dehors" && P.vue !== "dedans"; },
    depart: [94, 140],
    get blocs() { return P && P.vue === "dehors" ? BLOCS_GROTTE : [[0, 150, 240, 30], [226, 100, 14, 50]]; },
    get sortie() { return P && P.vue === "dedans" && gardien.etat === "fini" ? { cx: 234, sol: 100, r: 6 } : null; },
    obstacles: (P, o) => { if (P.vue === "dehors") { const [x, y, w, h] = PONT_GROTTE[0]; o.push({ x, y, w, h, traversable: true }); } else if (P.chute && P.G) o.push(...piliersGrotte(P.G, P.chute)); },
    bonnes: 4, compteur: "Intruses trouvées :", sansEnchainer: true, muninn: null,
    touches: "← → pour marcher, espace ou ↑ pour sauter. Va sous l'intruse et appuie sur Entrée ; puis sors de là en sautant sur les stalactites tombées.",
    init: () => ({ G: null, montre: null, eclat: 0, chute: null, porte: false, vue: "dedans", entree: 0, dedans: 0, passage: 0, bute: 0, pont: null }),
    demarrer: P => { salleGrotte(P); apres(30, poserQuestion); },
    touche: (e, P) => P.vue === "pont" && touchePont(e, P),
    clic: (x, y, P, glisse) => { if (!glisse && P.vue === "pont") clicPont(x, y, P); },
    apresMouvement: P => {
      if (P.vue === "dedans") { if (P.porte && gardien.etat !== "fini" && heros.auSol && Math.abs(heros.y + HH - 100) < 1 && heros.x + HW / 2 > 229) { P.vue = "passage"; P.passage = 0; heros.vx = 0; son("glace"); } return; }
      if (P.vue !== "dehors" || !heros.auSol) return;
      // au bout du surplomb, la passerelle : on passe en vue de dessus, dalle par dalle
      if (Math.abs(heros.y + HH - PONT_GROTTE[0][1]) < 1 && heros.x + HW / 2 > 58 && !P.passee) { P.vue = "pont"; P.pont = nouveauPont(0); heros.vx = 0; son("glace"); afficherQuestion(); return; }
      if (Math.abs(heros.y + HH - 70) < 1 && heros.x + HW / 2 > 214) { P.vue = "entree"; P.entree = 0; heros.vx = 0; son("glace"); afficherQuestion(); }
      else if (P.bute < 2 && heros.y + HH > 100 && heros.x + HW >= 175) { P.bute = 2; son("glace"); afficherQuestion(); }
    },
    passer: P => { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); },
    testAvancer: P => { if (P.vue === "dehors" || P.vue === "pont" || P.vue === "entree") { P.vue = "dedans"; P.dedans = 30; salleGrotte(P); poserQuestion(); return true; } if (P.porte && gardien.etat !== "fini") { P.vue = "passage"; P.passage = 0; return true; } return false; },
    question: (k, P) => {
      const G = intrusGrotte(k); P.G = G; P.montre = null; P.chute = null; P.porte = false;
      const n = ecrireM(G.x);
      return { matiere: "maths", placer: true, grotte: n,
        html: `Les stalactites sont rangées dans l'<b>ordre croissant</b>… sauf <b>une</b>, qui n'est pas à sa place !<div class="petit">Trouve l'intruse, va dessous et appuie sur Entrée. Attention : toutes les autres vont tomber ! Seule l'intruse tiendra… et te protégera.</div>`,
        correction: `L'intruse, c'est ${n} : ${ecrireM(G.inf)} < ${n} < ${ecrireM(G.sup)}, elle devrait être entre ${ecrireM(G.inf)} et ${ecrireM(G.sup)}. Pour comparer deux décimaux, on compare la partie entière, puis les dixièmes, puis les centièmes… (on peut ajouter des zéros : ${nb(G.x / 1000)} = ${(G.x / 1000).toFixed(3).replace(".", ",")}).` };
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
      if (C && !C.verdict) { C.t++; if (C.t === 14 || C.t === 22 || C.t === 30) son("glace"); if (!C.ok && C.t === Math.ceil(departChute(C.g) + 14)) { son("rocher"); P.vue = "ecrase"; } if (C.t === 52) { C.verdict = true; traiterReponse(C.ok, C.q); } }
      else if (C) C.t++;
    },
    effetBon: P => { P.eclat = 30; son("bravo"); P.porte = true; heros.etat = "libre"; },
    effetFaux: P => { P.montre = [P.G.p]; son("faux"); },
    // il se sort du pétrin : il remonte sur la stalactite qui l'a aplati, puis doit sauter jusqu'au passage
    apresFaux: P => { const C = P.chute, h = (BOUTS[C.g] - 12) * .45; P.vue = "dedans"; P.porte = true; Object.assign(heros, { x: xRange(C.g) - HW / 2, y: 151 - h - HH, vx: 0, vy: -4, auSol: false, etat: "libre" }); son("saut"); },
    attente: P => P.vue === "pont" ? `La passerelle de neige gelée est faite de dalles de glace. Ne saute que sur les dalles <b>égales à</b><div class="gros">${ecrireC(P.pont.n)}</div>quelle que soit leur écriture : les autres se brisent ! Pivote avec ← → et saute avec espace ; tu peux d'abord longer le bord pour choisir ta première dalle.` : P.vue === "dehors" ? (P.passee ? "Te voilà en haut de la cascade gelée ! Le passage est tout au bout, derrière les glaçons." : P.bute ? "La lueur est là, derrière la cascade… mais ici, la glace est bien trop épaisse ! Il doit y avoir un autre passage, plus haut. Et pour monter… regarde vers la gauche." : "En haut du torrent, le soir tombe. Derrière la cascade gelée brille une lueur bleue… Trouve le passage vers la grotte !"): P.vue === "entree" ? "Un passage, derrière les glaçons ! Tu te glisses dans la grotte…" : gardien.etat === "fini" ? "La grotte s'ouvre sur l'autre rive ! Saute de stalactite en stalactite jusqu'à la lumière." : P.vue === "ecrase" ? "Aïe ! La stalactite t'est tombée dessus…" : P.porte ? "Sors de là : le passage est en haut, à droite. Monte sur les stalactites tombées pour l'atteindre !" : "Dans la grotte de glace, des nombres sont gravés sur les stalactites… Skadi t'attend au fond.",
    aide: "Les stalactites sont rangées du plus petit au plus grand nombre, de gauche à droite… sauf une. Lis-les dans l'ordre : l'intruse est celle qui casse l'ordre croissant (plus grande que sa voisine de droite, ou plus petite que sa voisine de gauche). Pour comparer deux nombres décimaux : d'abord la partie entière, puis les dixièmes, puis les centièmes… Attention : 3,5 est plus grand que 3,465 (5 dixièmes contre 4), même s'il a moins de chiffres. Place-toi sous l'intruse : toutes les autres tombent, elle seule tient.",
    transition: "Tu traverses toute la grotte et ressors de l'autre côté, au matin, sur un plateau enneigé presque au sommet. La voix de Skadi résonne sur le plateau : « J'ai changé quatre corbeaux d'Odin en lièvres des neiges, et ils se cachent sous la neige. Prends mon arc magique, petit crapaud : chasse-les ! Chaque flèche qui touche rend son corbeau à Odin. »"
  },
  {
    titre: "Escale 10", nom: "La chasse magique de Skadi", court: "Chasse", sorte: "boules", sansVol: true,
    fixe: true, bonnes: 4, compteur: "Corbeaux libérés :", delai: 95, muninn: null,
    touches: "Le viseur suit la souris : clique pour viser, puis « Viser » pour agrandir ; « Tirer » quand tu y es. « ↩ Dézoomer » en haut à gauche. Clavier : ← → déplacer le viseur, ↑ viser, ↓ dézoomer, Entrée tirer.",
    init: () => ({ vise: null, fen: { a: 0, W: 300 }, ouvre: null, choisie: false, cibles: [], touchees: [], app: 99, boule: null, impact: null, montre: null, splat: 0, fin: 0 }),
    demarrer: () => apres(40, poserQuestion),
    question: (k, P) => {
      const T = tirageBoules(k); P.montre = null; P.fen = { a: 0, W: 300 }; P.ouvre = null; P.vise = null; P.choisie = false;
      P.cibles = []; P.rate = null; P.app = 99;
      return { matiere: "maths", placer: true, r: T.r,
        html: `Un lièvre de Skadi se cache sous la neige, au point<div class="gros">${T.ecrit}</div>Vise juste : touché, il redeviendra corbeau !<div class="petit">De loin, on ne voit que les unités : le viseur suit ta souris : clique pour viser une zone, puis « Viser » pour l'agrandir. À la bonne précision, il se colle aux piquets.</div>`,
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
    aide: "Skadi a changé quatre corbeaux en lièvres, cachés sous la neige : vise le bon point de la rangée de piquets ; touché, le lièvre redevient corbeau. De loin, on ne voit que 0, 1, 2, 3. Le viseur suit ta souris : clique pour viser une zone, puis « Viser » : l'intervalle où se trouve ton viseur s'agrandit et se partage en 10. Quand on voit assez finement pour atteindre le nombre, le viseur se colle aux piquets. Entre 1 et 2, on voit les dixièmes (1,1 ; 1,2…) ; entre 1,3 et 1,4, les centièmes (1,31 ; 1,32…). Seuls les deux bouts sont écrits : compte les piquets. Attention : 1,07 n'est pas 1,7 ! « ↩ Dézoomer », en haut à gauche, pour revoir de plus loin. Quand ton viseur est au bon endroit : « Tirer » !",
    transition: "Le ciel s'assombrit, le vent se lève : une tempête de neige arrive ! Skadi surgit dans la tourmente : « Vite, un igloo ! »"
  },
  {
    titre: "Escale 11", nom: "L'igloo dans la tempête", court: "Igloo", sorte: "igloo", sansVol: true,
    depart: [4, 140], blocs: [[0, 150, 240, 30], [70, 142, 24, 8], [112, 136, 18, 14]],
    zone: { x: 150, y: 134, w: 22, h: 16 }, qui: () => "Skadi, la déesse de l'hiver",
    sortie: { cx: 208, sol: 150, r: 6 },
    bonnes: 4, compteur: "Rangées de blocs :", muninn: null,
    init: () => ({ couches: 0, aff: 0, eclat: 0, calme: 0 }),
    question: k => choisir(k < 2 ? [mVolumeBloc, mCubes] : [mLitres, mNombreBlocs, mHauteurPave])(),
    maj: P => { if (P.eclat > 0) P.eclat--; P.aff = anime(P.aff, P.couches, .04); if (gardien.etat === "fini") P.calme = anime(P.calme, 1, .01); },
    apresMouvement: P => {
      if (gardien.etat === "fini" || heros.etat !== "libre" || suiteEnAttente || gardien.etat === "questions") return;
      const x = heros.x; heros.x = Math.max(0, heros.x - .7);
      if (obstacles().some(o => recouvre(boiteHeros(), o))) heros.x = x;
    },
    effetBon: (P, k) => { P.couches = k; P.eclat = 30; son("bois"); },
    passer: P => { P.couches = 4; },
    dessinerDevant: devantIgloo,
    attente: P => gardien.etat === "fini" ? "L'igloo est fini, la tempête se calme… Entre te mettre au chaud, dans la lumière !" : gardien.etat === "questions" ? "Une rangée de blocs de neige se taille et se pose toute seule…" : "La tempête te repousse en arrière ! Avance jusqu'à Skadi, près de l'igloo, en sautant par-dessus les congères.",
    aide: "← → pour marcher, espace ou ↑ pour sauter. Le vent te pousse vers la gauche : avance quand même jusqu'à Skadi. Ses questions portent sur les volumes : volume d'un pavé = longueur × largeur × hauteur ; un cube de 1 dm de côté a un volume de 1 dm³, c'est-à-dire 1 litre. Chaque bonne réponse ajoute une rangée de blocs à l'igloo.",
    transition: "La tempête hurle toujours dehors. Bien au chaud dans l'igloo, tu fermes les yeux…"
  },
  {
    titre: "Un rêve", nom: "Le rêve de la caverne", court: "Rêve", sorte: "reve", chemin: true, sansVol: true,
    fixe: true, bonnes: 5, pointFaux: 3, compteur: "Ruses de Loki déjouées :", muninn: null,
    touches: "Loki affirme des choses : réponds Vrai ou Faux (touches 1 et 2). Puis clique sur « Se réveiller ».",
    qui: () => "Loki, le dieu malin",
    init: () => ({ t: 0, pose: false, pret: false, plonge: false }),
    question: () => qMuninn(),
    maj: P => {
      if (!P.plonge) return;      // on attend que l'élève choisisse de plonger dans le rêve
      if (P.t < REVE.arrivee || P.pret) P.t++;
      if (P.t === REVE.sommeil + 40) son("magie");
      if (P.t === REVE.sommeil || P.t === REVE.net) afficherQuestion();   // le texte suit le rêve
      if (P.t >= REVE.arrivee && !P.pose) { P.pose = true; poserQuestion(); }
      if (P.t >= REVE.fin) plateauFranchi();
    },
    bouton: P => !P.plonge ? { texte: "🌙 Plonge-toi dans ce rêve (Entrée)", fn: () => { P.plonge = true; afficherQuestion(); } } : gardien.etat === "fini" && !P.pret ? { texte: "☀ Se réveiller (Entrée)", fn: () => { P.pret = true; P.t = REVE.pause; son("allume"); afficherQuestion(); } } : null,
    testAvancer: P => { if (P.t < REVE.arrivee) { P.plonge = true; P.t = REVE.arrivee; return true; } return false; },
    passer: P => { P.pret = true; P.t = REVE.pause; },
    attente: P => !P.plonge ? "La tempête hurle autour de l'igloo. Bien au chaud, tu fermes les yeux… et tu t'endors. Ce qui va suivre n'est qu'un rêve… et pourtant, les points gagnés ou perdus, eux, seront bien réels !" : gardien.etat === "fini" ? "Loki éclate de rire : « Pas mal, petit crapaud… Tu ne te laisses pas berner ! » Sa voix s'éloigne, le rêve se brouille…" : P.t < REVE.sommeil ? "Tes paupières sont lourdes… tu sombres doucement dans le sommeil…" : P.t < REVE.net ? "Peu à peu, des images flottent dans le noir… tu fais un rêve étrange." : "Dans ton rêve, tu entres dans une caverne pleine de runes vertes. Loki t'attend, un sourire en coin : « Je vais te dire des choses vraies… ou pas. À toi de trouver ! Si tu as raison, +1 point… mais si je t'ai eu, −3 ! »",
    aide: "Loki affirme une règle ou un résultat : parfois c'est vrai, parfois c'est une erreur que l'on fait souvent. Réfléchis bien (et vérifie sur un exemple) avant de répondre Vrai ou Faux.",
    transition: "Tu te réveilles : ce n'était qu'un rêve… La tempête est passée. Tu redescends de la montagne toute la journée, et la nuit tombe vite, en hiver. Au bord du fjord, on prépare un voyage : sur sa grande dalle de pierre, Tyr cherche un chef de raid pour mener son drakkar…"
  },
  {
    titre: "Escale", nom: "Le Bifröst", court: "Bifröst", sorte: "bifrost", sansVol: true, final: true,
    fixe: true, bonnes: 7, compteur: "Bonds sur l'arc-en-ciel :", muninn: null,
    touches: "Résous les énigmes de Heimdall (écris un nombre, puis Entrée) : chaque bonne réponse te fait avancer sur l'arc-en-ciel, vers Asgard.",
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
      if (gardien.etat === "fini" && P.av > .995) { P.fin = anime(P.fin, 1, .012); if (P.fin >= 1 && ++P.porte === FIN_BIFROST.fin) plateauFranchi(); }
    },
    effetBon: (P, k) => { P.cible = k / 8; P.appel = 40; son("magie"); },
    finir: P => { P.cible = 1; son("cor"); lancerMusiqueFinale(); afficherQuestion(); },
    passer: P => { P.cible = P.av = 1; P.fin = 1; },
    testAvancer: P => { if (P.t < 70) { P.t = 69; return true; } return false; },
    attente: P => gardien.etat === "fini" ? (P.fin < 1 ? "Le dernier bond ! Te voilà au pied d'Asgard, devant la grande halle d'or d'Odin…" : "La grande porte s'ouvre dans un flot de lumière. Heimdall s'incline : « Bienvenue à Asgard, petit crapaud d'or. Tu es arrivé à temps pour Jól ! » Puis tout s'éloigne… et le serpent du monde et Huginn, tout en or, viennent veiller sur Asgard.") : P.t < 70 ? "Tu poses une patte sur l'arc-en-ciel : il tient ! Il monte, monte… jusqu'à une halle d'or qui flotte devant le grand frêne Yggdrasil : Asgard." : gardien.justes === 0 ? "Au loin, le cor de Heimdall résonne. Le gardien du pont ne laisse passer que les esprits malins : ses énigmes sont les plus difficiles du voyage." : "Un bond de plus sur l'arc-en-ciel : la halle d'or se rapproche…",
    aide: "Les énigmes de Heimdall sont des petits problèmes : lis bien, fais un schéma ou essaie avec un exemple, et vérifie ta réponse avant de l'écrire. Astuces : on peut « remonter » un calcul à l'envers ; on peut compter des parts égales ; on peut comparer deux situations pour voir ce qui change.",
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
const REVE = { sommeil: 90, net: 300, arrivee: 330, pause: 400, fin: 470 };
// l'image du rêve (le visuel de la caverne de Loki)
const IMG_REVE = new Image(); IMG_REVE.src = "img/reve-loki-doux.jpg?v=1";
function decorReve(P, t) {
  const k = P.plonge ? P.t : 0, img = IMG_REVE.complete && IMG_REVE.naturalWidth ? IMG_REVE : null;
  const lisse = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // a : l'apparition du rêve, de 0 (noir du sommeil) à 1 (l'image nette)
  const a = lisse((k - REVE.sommeil) / (REVE.net - REVE.sommeil));
  ctx.fillStyle = "#0c0a16"; ctx.fillRect(0, 0, L, H);
  if (img && a > 0) {
    // l'image sort du flou et s'approche doucement, comme si l'on glissait dans le rêve ; puis elle respire
    // l'image remplit tout l'écran (calée sur la hauteur, elle déborde sur les côtés) et glisse lentement de gauche à droite
    const z = 1.04 + .14 * (1 - a) + .02 * a * Math.sin(t / 90), dy = Math.sin(t / 55) * 1.2 * a;
    const w = H * img.naturalWidth / img.naturalHeight, deborde = Math.max(0, w - L), pan = deborde / 2 * Math.sin(t / 420);
    ctx.save(); ctx.globalAlpha = a; if (a < 1) ctx.filter = `blur(${((1 - a) * 10 * echelle).toFixed(1)}px)`;
    ctx.translate(L / 2, H / 2 + dy); ctx.scale(z, z); ctx.drawImage(img, -w / 2 + pan, -H / 2, w, H); ctx.restore();
    // le voile du rêve : des bords sombres et violets, des étincelles qui flottent
    const g = ctx.createRadialGradient(L / 2, H / 2, 60, L / 2, H / 2, 150); g.addColorStop(0, "rgba(60,40,90,0)"); g.addColorStop(1, `rgba(30,20,60,${.55 + .08 * Math.sin(t / 30)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
    // le noir s'ouvre d'abord au centre, puis gagne les bords
    if (a < 1) { const v = ctx.createRadialGradient(L / 2, H / 2, 0, L / 2, H / 2, 150); v.addColorStop(0, `rgba(12,10,22,${Math.max(0, 1 - 1.6 * a)})`); v.addColorStop(1, `rgba(12,10,22,${Math.min(1, 1.6 - 1.6 * a)})`); ctx.fillStyle = v; ctx.fillRect(0, 0, L, H); }
  }
  // des étincelles : quelques-unes dans le noir, puis toutes
  const n = Math.round(6 + 18 * a);
  for (let j = 0; j < n; j++) { const y = (bruit(j + 500) * H - t * .25 * (.5 + bruit(j))) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = `rgba(210,190,255,${(.3 + .3 * Math.sin(t / 10 + j)) * (P.plonge ? .4 + .6 * lisse(k / REVE.sommeil) : .25)})`; rond(bruit(j + 520) * L + Math.sin(t / 30 + j) * 4, yy, .5 + bruit(j) * .5); }
  // le sommeil : des « z » qui montent, puis s'effacent et ralentissent quand on plonge
  const zz = P.plonge ? 1 - lisse(k / (REVE.sommeil + 40)) : 1;
  if (zz > 0) for (let j = 0; j < 3; j++) { const u = ((t / 80 + j / 3) % 1); texte("z", 112 + j * 8 + Math.sin(t / 20 + j) * 3, 120 - u * 60, { taille: 8 + j * 3, couleur: `rgba(210,190,255,${.8 * (1 - u) * zz})` }); }
  // le réveil : un fondu au noir
  if (k > REVE.pause) { ctx.fillStyle = `rgba(14,10,30,${Math.min(1, (k - REVE.pause) / (REVE.fin - REVE.pause))})`; ctx.fillRect(0, 0, L, H); }
}
// le repaire de Loki (d'après le visuel fourni) : une caverne profonde, des piliers taillés couverts de runes vertes, un trône
// de pierre moussu, des torches dans leurs supports de fer, une fumée verte ; Loki, le crapaud-dieu malin : couronne cornue,
// cape de fourrure et de racines, un œil vert qui luit et un œil d'ambre, une flamme verte dans la griffe, un bâton au cristal
const RUNES_LOKI = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
function runeVerte(ch, x, y, taille, t, k) {
  ctx.save(); ctx.shadowColor = "rgba(80,255,150,.95)"; ctx.shadowBlur = 4 * echelle;
  texte(ch, x, y, { taille, couleur: `rgba(120,255,170,${.55 + .4 * Math.sin(t / 18 + k)})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
}
function pilierRunique(x, bas, w, h, t, k0) {
  // un pilier taillé : des blocs empilés, des arêtes, un cadre gravé, des runes en colonne
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x - w / 2 + 2, bas - h + 2, w, h);
  ctx.fillStyle = degrade(bas - h, bas, "#3a403a", "#262b27", "#1a1e1b"); ctx.fillRect(x - w / 2, bas - h, w, h);
  ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x - w / 2, bas - h, 2, h);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(x + w / 2 - 2, bas - h, 2, h);
  for (let y = bas - h + 22; y < bas - 4; y += 22) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x - w / 2, y, w, .8); }
  ctx.strokeStyle = "rgba(10,12,10,.6)"; ctx.lineWidth = .6; ctx.strokeRect(x - w / 2 + 3, bas - h + 4, w - 6, h - 8);
  trait([[x - w / 2 + 4, bas - h * .6], [x - w / 2 + 7, bas - h * .55], [x - w / 2 + 5, bas - h * .48]], "rgba(0,0,0,.5)", .4);
  for (let j = 0; j < Math.floor((h - 10) / 12); j++) runeVerte(RUNES_LOKI[(k0 + j * 3) % RUNES_LOKI.length], x, bas - h + 12 + j * 12, w * .5, t, j + k0);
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
  torcheFer(92, 68, t); torcheFer(206, 74, t);
  // les piliers runiques et le trône moussu, à gauche ; un pilier à droite
  pilierRunique(22, 150, 18, 104, t, 0); pilierRunique(222, 150, 16, 88, t, 7);
  ctx.fillStyle = degrade(100, 150, "#323a33", "#1c221d"); ctx.fillRect(48, 104, 30, 46); ctx.fillRect(44, 128, 38, 22); ctx.fillRect(40, 142, 46, 8);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(48, 104, 30, 2); ctx.fillRect(44, 128, 38, 1.5); ctx.fillRect(40, 142, 46, 1.5);
  for (let j = 0; j < 3; j++) runeVerte(RUNES_LOKI[(j * 4 + 2) % RUNES_LOKI.length], 63, 112 + j * 9, 6, t, j + 20);
  for (const [x, y] of [[44, 134], [82, 136]]) runeVerte("ᛉ", x + 3, y, 5, t, x);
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
// les chemins entre deux escales : on les glisse devant l'escale qu'ils préparent ; la transition de l'escale d'avant mène au chemin
for (const { avant, c, suite } of CHEMINS) {
  const i = NIVEAUX.findIndex(n => n.sorte === avant), prec = NIVEAUX[i - 1];
  c.transition = suite || prec.transition; prec.transition = c.arrivee;
  NIVEAUX.splice(i, 0, c);
}
// la numérotation des escales (les chemins et le rêve comptent comme des escales ; un niveau marqué horsCompte, non)
{ let num = 0; NIVEAUX.forEach(n => { if (!n.horsCompte) n.titre = `Escale ${++num}`; }); }
// les décors, rangés par sorte
const DECORS = { embarcadere: decorEmbarcadere, chemin: decorChemin, gravure: decorGravure, grotte: decorGrotte, passerelle: decorPasserelle, reve: decorReve, chantier: decorChantier, mer: decorMer, runes: decorRunes, lac: decorLac, disque: decorDisque, boules: decorBoules, igloo: decorIgloo, bifrost: decorBifrost };
NIVEAUX.forEach(n => {
  n.dessiner = (P, t) => DECORS[n.sorte](P, t);
  const q0 = n.question, d0 = n.dessinerDevant, qui0 = n.qui;
  if (n.muninn != null) n.question = (k, P) => { if (k === n.muninn && !P.muninnFait) { P.muninnFait = true; return qMuninn(); } return q0(k, P); };
  n.dessinerDevant = (P, t) => { if (d0) d0(P, t); dessinerMuninnScene(t); };
  n.qui = (P, q) => q && q.muninn ? "Loki, le dieu malin" : qui0 ? qui0(P, q) : null;
});
