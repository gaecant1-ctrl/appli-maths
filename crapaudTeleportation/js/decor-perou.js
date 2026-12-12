// ============================================================
//  Téléportation — DÉCOR : LE MACHU PICCHU, par la grande porte inca
//  Illustration à aplats : le crapaud est à l'intérieur d'une maison inca. Devant lui, la porte en trapèze
//  (plus étroite en haut, la marque des Incas), taillée dans un mur de grosses pierres polygonales emboîtées
//  sans ciment. Dans le mur, des niches en trapèze : l'une garde le quipu du gardien.
//  Par la porte : le pic du Huayna Picchu, la cité et sa place verte, les terrasses, les nuages, un condor,
//  et sur la pelouse devant la porte, un lama.
//  Même principe que Paris : les couches fixes sont peintes une fois (coucheFixe), seul ce qui bouge est redessiné.
// ============================================================
const PEROU = {
  porte: { bas: 182, haut: 24, xb0: 72, xb1: 248, xh0: 100, xh1: 220, prof: 9 },   // la porte : le trapèze et l'épaisseur du mur
  niche: { x0: 16, x1: 48, haut: 74, bas: 122, retrait: 5 },                         // la niche du quipu, à gauche
  niche2: { x0: 272, x1: 304, haut: 74, bas: 122, retrait: 5 },                      // la niche de droite, avec un vase
  pic: { x: 166, sommet: 38 },
  lama: [206, 172]
};
const PIERRE_PE = "#b3a68f", PIERRE_PEC = "#cbbfa6", PIERRE_PEO = "#7d705c", JOINT_PE = "#4f4639";
const CHAUME = "#c9a25a", CHAUME_O = "#9a7638", VERT_PE = ["#2f5a3a", "#3f6f44", "#55864a", "#6f9e52"];

// le trapèze de l'ouverture, côté vue (les bords intérieurs, après l'épaisseur du mur)
function ouverturePerou(dedans = 0) {
  const P = PEROU.porte, d = dedans ? P.prof : 0;
  return [[P.xb0 + d, P.bas], [P.xh0 + d * .9, P.haut + d * .55], [P.xh1 - d * .9, P.haut + d * .55], [P.xb1 - d, P.bas]];
}
function cheminPoly(pts) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function trapezeNiche(n, dedans = 0) {
  const r = dedans ? n.retrait : 0, w = n.x1 - n.x0, rh = w * .14;      // plus étroite en haut
  return [[n.x0 + r, n.bas - r * .4], [n.x0 + rh + r * .8, n.haut + r * .6], [n.x1 - rh - r * .8, n.haut + r * .6], [n.x1 - r, n.bas - r * .4]];
}
// une pierre polygonale aux bords arrondis (comme un coussin) : on arrondit chaque coin par le milieu des côtés
function pierreCoussin(pts, coul, eclat) {
  // des arêtes droites et des coins seulement adoucis : la pierre taillée, pas le galet
  const lp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], n = pts.length, f = .2;
  ctx.fillStyle = coul; ctx.beginPath();
  for (let k = 0; k < n; k++) { const c = pts[k], A = lp(c, pts[(k + n - 1) % n], f), B = lp(c, pts[(k + 1) % n], f); k ? ctx.lineTo(A[0], A[1]) : ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(c[0], c[1], B[0], B[1]); }
  ctx.closePath(); ctx.fill();
  // le bombé : une lueur en haut à gauche, une ombre en bas à droite
  const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
  ctx.save(); ctx.clip();
  ctx.fillStyle = "rgba(255,248,230,.22)"; ovale(cx - 3, cy - 3, 9, 5);
  ctx.fillStyle = "rgba(60,50,35,.18)"; ovale(cx + 5, cy + 5, 12, 6);
  if (eclat) { ctx.fillStyle = "rgba(90,75,55,.25)"; for (let k = 0; k < 3; k++) rond(cx - 4 + bruit(eclat + k) * 8, cy - 2 + bruit(eclat + k + 5) * 5, .5); }
  ctx.restore();
}
// ---------- LE MUR DE PIERRES EMBOÎTÉES ----------
function murInca() {
  const P = PEROU.porte;
  ctx.save();
  // le mur occupe tout, sauf l'ouverture de la porte
  ctx.beginPath(); ctx.rect(-2, -2, L + 4, H + 4); const o = ouverturePerou(0); ctx.moveTo(o[0][0], o[0][1]); for (const [x, y] of o.slice(1)) ctx.lineTo(x, y); ctx.closePath(); ctx.clip("evenodd");
  ctx.fillStyle = JOINT_PE; ctx.fillRect(0, 0, L, H);
  // une grille déformée : chaque pierre partage ses coins avec ses voisines, donc tout s'emboîte
  const lignes = [], NY = 11, NX = 16;
  for (let i = 0; i <= NY; i++) { const ligne = []; for (let j = 0; j <= NX; j++) { const bord = i === 0 || i === NY; ligne.push([j * 21.4 - 6 + (i % 2) * 8 + (bruit(i * 31 + j) - .5) * 9, i * 17 - 4 + (bord ? 0 : (bruit(i * 17 + j * 3) - .5) * 9)]); } lignes.push(ligne); }
  const teintes = [PIERRE_PE, PIERRE_PEC, "#bdb098", "#a99a80", "#c2b59c"];
  for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) {
    // parfois une grande pierre sur deux cases
    const grande = bruit(i * 13 + j * 7) > .72 && j < NX - 1, j2 = grande ? j + 2 : j + 1;
    const a = lignes[i][j], b = lignes[i][j2], c = lignes[i + 1][j2], d = lignes[i + 1][j];
    const cx = (a[0] + c[0]) / 2, cy = (a[1] + c[1]) / 2, ser = p => [p[0] + (cx - p[0]) * .05, p[1] + (cy - p[1]) * .08];
    const pts = grande ? [a, lignes[i][j + 1], b, c, lignes[i + 1][j + 1], d] : [a, b, c, d];
    pierreCoussin(pts.map(ser), teintes[Math.floor(bruit(i * 7 + j * 11) * teintes.length)], i * 50 + j);
    if (grande) j++;
  }
  ctx.restore();
  // le grand linteau, d'une seule pierre, au-dessus de la porte
  pierreCoussin([[P.xh0 - 14, 6], [P.xh1 + 14, 4], [P.xh1 + 10, P.haut + 1], [P.xh0 - 10, P.haut + 1]], PIERRE_PEC, 7);
  // l'épaisseur du mur dans l'ouverture : les côtés à l'ombre, le dessous du linteau
  const o0 = ouverturePerou(0), o1 = ouverturePerou(1);
  poly([o0[0], o0[1], o1[1], o1[0]], "#7d705c"); poly([o0[3], o0[2], o1[2], o1[3]], "#958770"); poly([o0[1], o0[2], o1[2], o1[1]], "#5e5446");
  for (const k of [0, 1]) for (let r = 1; r < 9; r++) { const f = r / 9, a = k ? [o0[3], o0[2], o1[2], o1[3]] : [o0[0], o0[1], o1[1], o1[0]];
    trait([[a[0][0] + (a[1][0] - a[0][0]) * f, a[0][1] + (a[1][1] - a[0][1]) * f], [a[3][0] + (a[2][0] - a[3][0]) * f, a[3][1] + (a[2][1] - a[3][1]) * f]], JOINT_PE, .5); }
  // le seuil, une grande dalle
  poly([[P.xb0 - 6, 176], [P.xb1 + 6, 176], [P.xb1 + 10, 184], [P.xb0 - 10, 184]], PIERRE_PEC); trait([[P.xb0 - 6, 176], [P.xb1 + 6, 176]], "#e2d8c2", .5);
  // les deux niches en trapèze, creusées dans le mur
  for (const n of [PEROU.niche, PEROU.niche2]) { const a = trapezeNiche(n), b = trapezeNiche(n, 1); poly(a, "#7d705c"); poly(b, "#3b342a"); poly([a[1], a[2], b[2], b[1]], "#5e5446"); poly([a[0], a[3], b[3], b[0]], "#a99a80"); }
  // le quipu accroché dans la niche de gauche
  const n = PEROU.niche, cx = (n.x0 + n.x1) / 2, top = n.haut + 9;
  trait([[cx - 9, top], [cx + 9, top]], "#c99b5a", 1.1); ctx.fillStyle = "#8a5a2e"; rond(cx - 9, top, .9); rond(cx + 9, top, .9);
  for (let k = 0; k < 7; k++) { const x = cx - 7.5 + k * 2.5, l = 20 + (k % 3) * 4; trait([[x, top], [x + .4, top + l]], ["#e8d6a8", "#b0453a", "#c99b5a", "#7a4a2a"][k % 4], .6);
    ctx.fillStyle = "#4a3420"; for (const f of [.3, .55, .8]) if (bruit(k * 3 + f * 10) > .3) rond(x + .2 * f, top + l * f, .6); }
  // un vase inca (un aryballe) dans la niche de droite
  const n2 = PEROU.niche2, vx = (n2.x0 + n2.x1) / 2, vy = n2.bas - 3;
  ctx.fillStyle = "#b5532e"; ovale(vx, vy - 9, 7, 8); poly([[vx - 2, vy - 16], [vx + 2, vy - 16], [vx + 2.6, vy - 22], [vx - 2.6, vy - 22]], "#b5532e"); ovale(vx, vy - 22.4, 3.4, 1.2);
  ctx.fillStyle = "#e8d6a8"; ctx.fillRect(vx - 6.6, vy - 11, 13.2, 1.6); ctx.fillStyle = "#3b2a1e"; for (let k = 0; k < 5; k++) poly([[vx - 5 + k * 2.4, vy - 9], [vx - 3.8 + k * 2.4, vy - 6.4], [vx - 2.6 + k * 2.4, vy - 9]], "#3b2a1e");
  ctx.fillStyle = "rgba(0,0,0,.25)"; ovale(vx, vy + 1, 6, 1);
}
// ---------- LA VUE PAR LA PORTE ----------
function vuePorte() {
  const { x, sommet } = PEROU.pic;
  ctx.fillStyle = degrade(20, 110, "#5f9fd2", "#9cc9e6", "#dcecf2"); ctx.fillRect(60, 20, 200, 100);
  // les montagnes lointaines, bleutées, puis vertes
  poly([[60, 92], [84, 60], [100, 72], [118, 54], [136, 70], [200, 62], [214, 48], [232, 64], [252, 56], [262, 70], [262, 120], [60, 120]], "#8aa6b2");
  poly([[60, 104], [80, 80], [96, 92], [118, 76], [140, 96], [200, 90], [222, 74], [246, 86], [262, 82], [262, 130], [60, 130]], "#5e8a6a");
  // le Huayna Picchu, très raide, avec sa paroi de roche
  poly([[x - 44, 112], [x - 30, 84], [x - 18, 58], [x - 8, sommet + 4], [x, sommet], [x + 8, sommet + 5], [x + 18, 62], [x + 26, 80], [x + 46, 112]], VERT_PE[1]);
  poly([[x, sommet], [x + 8, sommet + 5], [x + 18, 62], [x + 26, 80], [x + 46, 112], [x + 4, 112]], "rgba(20,45,28,.35)");
  poly([[x - 4, sommet + 8], [x + 4, sommet + 9], [x + 9, 56], [x + 3, 76], [x - 6, 70]], "rgba(140,105,70,.5)");
  for (let k = 0; k < 4; k++) trait([[x - 5 + k * .4, sommet + 5 + k * 2.2], [x + 3 + k * .4, sommet + 5 + k * 2.2]], "#cbbfa6", .5);
  for (let k = 0; k < 22; k++) { const fy = sommet + 10 + bruit(k + 40) * 66, w = (fy - sommet) * .5, fx = x - w * .8 + bruit(k + 80) * w * 1.4; ctx.fillStyle = k % 2 ? "#4f8250" : "#355e3c"; ovale(fx, fy, 2.4, 1.6); }
  // le col et la cité
  ctx.fillStyle = degrade(104, 150, "#7aaa52", "#5f8f3e"); ctx.beginPath(); ctx.moveTo(60, 120); ctx.quadraticCurveTo(150, 100, 262, 114); ctx.lineTo(262, 150); ctx.lineTo(60, 150); ctx.closePath(); ctx.fill();
  poly([[124, 116], [158, 110], [196, 116], [186, 126], [134, 126]], "#a3d06e");                          // la grande place
  // les terrasses sur la gauche
  for (let k = 0; k < 6; k++) { const y = 112 + k * 5; poly([[60, y + 4], [118 - k * 4, y], [118 - k * 4, y + 3.4], [60, y + 7.4]], k % 2 ? "#86b55a" : "#79aa4f"); trait([[60, y + 7.4], [118 - k * 4, y + 3.4]], "#cbbfa6", .7); }
  // les maisons à toit de chaume, autour de la place
  for (const [hx, hy, w] of [[128, 112, 8], [138, 110, 7], [148, 108, 8], [176, 109, 7], [186, 111, 8], [198, 114, 7], [206, 118, 8], [140, 128, 8], [152, 129, 7], [170, 129, 8], [184, 128, 7], [216, 122, 7]]) {
    ctx.fillStyle = PIERRE_PE; ctx.fillRect(hx, hy - 4, w, 4); poly([[hx - .6, hy - 4], [hx + w / 2, hy - 4 - w * .55], [hx + w + .6, hy - 4]], CHAUME);
    poly([[hx + w / 2 - .8, hy], [hx + w / 2 - .5, hy - 2.6], [hx + w / 2 + .5, hy - 2.6], [hx + w / 2 + .8, hy]], "#3a352e");
  }
  // la pelouse devant la porte, bordée d'un muret, au-dessus du vide
  poly([[60, 142], [262, 140], [262, 184], [60, 184]], "#7fb04f");
  poly([[60, 140], [262, 138], [262, 143], [60, 145]], PIERRE_PE); for (let k = 0; k < 20; k++) trait([[62 + k * 10, 140], [62 + k * 10, 144.6]], PIERRE_PEO, .3);
  for (let k = 0; k < 16; k++) { const gx = 70 + bruit(k + 200) * 180, gy = 150 + bruit(k + 230) * 28; trait([[gx, gy], [gx + .4, gy - 2]], "#5d8f3a", .35); }
  // le drapeau sur son mât, au bord de la pelouse
}
// ---------- CE QUI BOUGE (dans l'ouverture) ----------
function dansLaPorte(dessin) { ctx.save(); cheminPoly(ouverturePerou(1)); ctx.clip(); dessin(); ctx.restore(); }
function nuagesPerou(t) {
  for (let k = 0; k < 4; k++) {
    const x = ((t * (.05 + k * .012) + k * 70) % 300) + 10, y = [44, 88, 30, 100][k] + Math.sin(t / 40 + k) * 2;
    ctx.fillStyle = "rgba(255,255,255,.75)"; ovale(x, y, 18, 3); ovale(x + 9, y - 2.4, 9, 3); ovale(x - 9, y - .6, 7, 2.4);
  }
}
function condor(t) {
  const x = 196 + Math.cos(t / 90) * 26, y = 52 + Math.sin(t / 60) * 6, b = Math.sin(t / 30) * .8;
  ctx.fillStyle = "#1e1b18"; ctx.beginPath(); ctx.moveTo(x - 10, y + b); ctx.quadraticCurveTo(x - 5, y - 2, x, y); ctx.quadraticCurveTo(x + 5, y - 2, x + 10, y + b);
  ctx.quadraticCurveTo(x + 5, y - .5, x, y + 1); ctx.quadraticCurveTo(x - 5, y - .5, x - 10, y + b); ctx.fill();
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) trait([[x + s * (8.6 + k * .5), y + b], [x + s * (10 + k * .6), y + b + .5 + k * .3]], "#1e1b18", .3);
  ctx.fillStyle = "#f2eee4"; ovale(x, y - .2, 1, .4);
}
function lamaPerou(t) {
  const [x, y] = PEROU.lama, s = 1.6, mache = Math.sin(t / 6) > .6 ? .4 : 0, tete = Math.sin(t / 50) * .8, queue = Math.sin(t / 9) * .4;
  ctx.save(); ctx.translate(x, y); ctx.scale(-s, s);
  ctx.fillStyle = "rgba(40,60,30,.3)"; ovale(0, 0, 7, 1.2);
  const laine = "#f2ead8", laineO = "#d9ccb0";
  for (const lx of [-4, -1.6, 3, 5]) { ctx.fillStyle = laineO; ctx.fillRect(lx - .5, -5, 1, 5); }
  ctx.fillStyle = laine; ovale(0, -6, 7, 3.2);
  poly([[4.4, -7], [6.4, -14 + tete], [8.4, -14 + tete], [7.4, -6]], laine);
  ctx.fillStyle = laine; ovale(8.4, -15 + tete, 2.6, 1.6);
  poly([[7.6, -16.2 + tete], [7.2, -19 + tete], [8.4, -16.6 + tete]], laineO); poly([[8.8, -16.4 + tete], [9.2, -19.2 + tete], [9.8, -16.4 + tete]], laineO);
  ctx.fillStyle = "#2a241c"; rond(9.2, -15.4 + tete, .35); rond(10.8, -14.6 + tete + mache, .3);
  ctx.fillStyle = "#c8323c"; ctx.fillRect(7.6, -17.4 + tete, .8, 1);                                  // un pompon rouge à l'oreille
  ctx.fillStyle = laine; ovale(-7, -6.6 + queue, 1.4, 1.8);
  ctx.restore();
}
function herbesPerou(t) { for (let k = 0; k < 10; k++) { const x = 84 + k * 17, y = 172 + (k % 3) * 2, b = Math.sin(t / 11 + k) * 1.2; trait([[x, y], [x + b, y - 4]], "#5d8f3a", .4); trait([[x + 1, y], [x + 1 + b * .7, y - 3]], "#8fc05a", .35); } }

// ---------- LE DÉCOR COMPLET ----------
function decorMachuPicchu(t) {
  coucheFixe("perou-vue", vuePorte);
  dansLaPorte(() => { nuagesPerou(t); condor(t); });
  drapeauFlottant("perou", 96, 128, 11, 7.4, t, 14);
  lamaPerou(t);
  herbesPerou(t);
  coucheFixe("perou-mur", murInca);
}

// ---------- LA LOUPE DE L'ÉNIGME : le quipu, deux cordes A et B ----------
// sur chaque corde : les centaines en haut, les dizaines au milieu, les unités en bas ; un nœud = 1
function quipuImage(ca, cb, taille = 240) {
  const c = document.createElement("canvas"); c.width = c.height = taille;
  const g = c.getContext("2d");
  g.fillStyle = "#efe4cf"; g.fillRect(0, 0, taille, taille);
  // la corde principale
  g.strokeStyle = "#8a5a2e"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(20, 24); g.lineTo(220, 24); g.stroke();
  // les trois niveaux, repérés par des bandes pâles
  const niveaux = [72, 128, 184];
  for (const [k, y] of niveaux.entries()) { g.fillStyle = "rgba(160,120,70,.12)"; g.fillRect(14, y - 22, 212, 44); g.fillStyle = "#8a6a44"; g.font = "bold 11px Georgia, serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(["centaines", "dizaines", "unités"][k], 150, y - 14); }
  for (const [i, ch] of [ca, cb].entries()) {
    const x = 50 + i * 64, coul = i ? "#7a4a2a" : "#e8d6a8";
    g.strokeStyle = coul; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 2, 220); g.stroke();
    g.fillStyle = "#4a3420"; g.font = "bold 18px Georgia, serif"; g.textAlign = "center"; g.fillText("AB"[i], x, 10 + 4);
    for (const [k, y] of niveaux.entries()) {
      const n = ch[k];
      for (let j = 0; j < n; j++) { const ny = y - (n - 1) * 3.6 + j * 7.2; g.fillStyle = i ? "#4e2c16" : "#b8995c"; g.beginPath(); g.ellipse(x + 1, ny, 6.4, 3.4, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "rgba(40,25,10,.5)"; g.lineWidth = 1; g.stroke(); }
    }
  }
  return c.toDataURL();
}
