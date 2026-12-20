// ============================================================
//  Le crapaud, Ulysse et la chouette : une odyssée ! — LE DESSIN
//  Le style des vases grecs à figures noires : silhouettes noir lustré, détails « incisés » couleur terre cuite,
//  touches de pourpre et de blanc. Monde : 240 × 180 (y vers le bas) ; le canevas est à la résolution de l'écran.
// ============================================================
const L = 240, H = 180;
const NOIR = "#1b130e", TERRE = "#c8642c", TERRE_C = "#e08a4c", TERRE_F = "#8f3f17", CREME = "#f4e6c6", POURPRE = "#7c2418", OCRE = "#d99a3a", BLANC = "#fbf3e2";
const cv = document.getElementById("jeu");
let ctx = cv.getContext("2d");
let echelle = 1;
const degrade = (y1, y2, ...c) => { const g = ctx.createLinearGradient(0, y1, 0, y2); c.forEach((x, k) => g.addColorStop(k / (c.length - 1), x)); return g; };
const rond = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const ovale = (x, y, rx, ry, a = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, Math.PI * 2); ctx.fill(); };
const bruit = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const trait = (pts, couleur, ep = .5) => { ctx.strokeStyle = couleur; ctx.lineWidth = ep; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
const poly = (pts, couleur) => { ctx.fillStyle = couleur; ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
function texte(s, x, y, { taille = 5, couleur = NOIR, gras = true, align = "center", police = "Georgia, serif", contour = null } = {}) {
  ctx.font = `${gras ? "bold " : ""}${taille}px ${police}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  if (contour) { ctx.strokeStyle = contour; ctx.lineWidth = taille * .28; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = couleur; ctx.fillText(s, x, y);
}

// ---------- La frise de méandres (la « grecque »), en bas d'un sol ou d'un mur ----------
function meandre(x0, x1, y, h, couleur = NOIR, fond = null) {
  if (fond) { ctx.fillStyle = fond; ctx.fillRect(x0, y, x1 - x0, h); }
  const u = h / 6; ctx.strokeStyle = couleur; ctx.lineWidth = u * .9; ctx.lineCap = "square";
  ctx.beginPath();
  for (let x = x0; x < x1; x += 6 * u) {
    ctx.moveTo(x, y + 5 * u); ctx.lineTo(x + 4 * u, y + 5 * u); ctx.lineTo(x + 4 * u, y + u); ctx.lineTo(x + u, y + u); ctx.lineTo(x + u, y + 3.2 * u); ctx.lineTo(x + 2.6 * u, y + 3.2 * u);
  }
  ctx.stroke();
}
// une bande de motifs : des « oves » ou des points, comme sur les vases
function frisePoints(x0, x1, y, couleur, pas = 4) { ctx.fillStyle = couleur; for (let x = x0 + pas / 2; x < x1; x += pas) rond(x, y, pas * .22); }

// ---------- La mer et le ciel ----------
function ciel(haut, bas, y1 = 0, y2 = H) { ctx.fillStyle = degrade(y1, y2, haut, bas); ctx.fillRect(0, y1, L, y2 - y1); }
function etoiles(t, n = 40, hMax = 90) {
  for (let k = 0; k < n; k++) { const a = .35 + .35 * Math.sin(t / 20 + k * 1.7); ctx.fillStyle = `rgba(255,245,215,${a})`; ctx.fillRect(bruit(k) * L, bruit(k + 50) * hMax, .7, .7); }
}
// la mer : un aplat, des vagues stylisées (les spirales des vases), qui bougent
function mer(y, t, { x0 = 0, x1 = L, couleur = "#1d4f7a", fonce = "#123552", vague = "rgba(244,230,198,.55)", amp = 1.2 } = {}) {
  ctx.fillStyle = degrade(y, H, couleur, fonce); ctx.fillRect(x0, y, x1 - x0, H - y);
  ctx.strokeStyle = vague; ctx.lineWidth = .6; ctx.lineCap = "round";
  for (let r = 0; r < 4; r++) {
    const yy = y + 4 + r * 7, d = (t * (.3 + r * .1) + r * 9) % 18;
    ctx.beginPath();
    for (let x = x0 - 18 + d; x < x1; x += 18) { ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 4.5, yy - amp * 2, x + 9, yy); ctx.quadraticCurveTo(x + 11, yy + amp, x + 12.5, yy - amp * .5); }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(x0, y, x1 - x0, .6);
}
function nuage(x, y, w, couleur = "rgba(255,248,232,.9)") {
  ctx.fillStyle = couleur;
  ovale(x, y, w * .5, w * .16); ovale(x - w * .18, y - w * .1, w * .2, w * .16); ovale(x + w * .12, y - w * .14, w * .24, w * .2);
}
// une montagne, une île au loin
function ile(x, y, w, h, couleur) { ctx.fillStyle = couleur; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.bezierCurveTo(x - w * .3, y - h * .6, x - w * .15, y - h, x, y - h); ctx.bezierCurveTo(x + w * .2, y - h, x + w * .32, y - h * .5, x + w / 2, y); ctx.closePath(); ctx.fill(); }
function olivier(x, base, s, couleur = "#3e4a24", feuille = "#6f8a3c") {
  ctx.strokeStyle = "#4a3320"; ctx.lineWidth = 1.6 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, base); ctx.bezierCurveTo(x - 2 * s, base - 6 * s, x + 2 * s, base - 9 * s, x, base - 13 * s); ctx.stroke();
  ctx.fillStyle = couleur; for (const [dx, dy, r] of [[-5, -15, 5], [4, -16, 5.5], [0, -20, 5], [-1, -13, 4]]) ovale(x + dx * s, base + dy * s, r * s, r * .7 * s);
  ctx.fillStyle = feuille; for (let k = 0; k < 14; k++) ovale(x + (bruit(k + x) - .5) * 16 * s, base - (12 + bruit(k * 3 + x) * 10) * s, .9 * s, .4 * s, bruit(k) * 3);
}
// une colonne dorique
function colonne(x, base, h, w = 6, couleur = "#e8d6b0", ombre = "#b89a6a") {
  ctx.fillStyle = couleur; ctx.fillRect(x - w / 2, base - h, w, h);
  ctx.fillStyle = ombre; ctx.fillRect(x + w / 2 - w * .3, base - h, w * .3, h);
  ctx.strokeStyle = "rgba(120,90,50,.45)"; ctx.lineWidth = .3;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + k * w / 4, base - h); ctx.lineTo(x - w / 2 + k * w / 4, base); ctx.stroke(); }
  ctx.fillStyle = couleur; ctx.fillRect(x - w * .8, base - h - 2, w * 1.6, 2); ctx.fillRect(x - w * .7, base - 1.5, w * 1.4, 1.5);
}

// ---------- ULYSSE : un guerrier à figure noire (casque à cimier pourpre, bouclier rond, lance) ----------
const HW = 12, HH = 10;                              // le crapaud d'or (Ulysse, lui, est dessiné plus grand)
function dessinerUlysse(h, t, { arc = false, attache = false } = {}) {
  const cx = h.x, bas = h.y, enVol = !h.auSol;
  if (!enVol && !h.nage) { ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(cx, bas + .3, 5, .9); }
  ctx.save(); ctx.translate(cx, bas); ctx.scale(h.dir || 1, 1);
  // un léger halo doré : le héros se détache, même sur un fond sombre (Athéna veille sur lui)
  ctx.shadowColor = "rgba(255,226,160,.85)"; ctx.shadowBlur = 2.2 * echelle;
  const m = h.auSol && Math.abs(h.vx) > .3 ? Math.sin(h.pas || 0) : 0, saut = enVol ? 1 : 0;
  // les jambes (avec les cnémides, les jambières de bronze)
  const jambe = (s, fonce) => {
    const kx = s * 1.6 + saut * (s > 0 ? 1.5 : -1), ky = -4 + saut * 1, px = s * 2.8 + saut * (s > 0 ? 2.5 : -2), py = saut * -1.5;
    trait([[0, -8], [kx, ky], [px, py]], fonce ? "#2e2018" : NOIR, 1.7);
    trait([[kx * .9, ky + .8], [px * .95, py - .8]], OCRE, .45);
    trait([[px, py], [px + 1.4, py]], NOIR, 1);
  };
  jambe(-m, true); jambe(m, false);
  // la tunique courte et la cape pourpre
  poly([[-2.8, -6.5], [3, -6.5], [2.6, -12.4], [-2.4, -12.4]], NOIR);
  poly([[-2.4, -12.2], [-5, -6 + Math.sin(t / 8) * .5], [-3.2, -6.4]], POURPRE);
  trait([[-2.6, -8.2], [2.8, -8.2]], TERRE, .4);                         // la ceinture incisée
  trait([[-1.8, -6.8], [-1.6, -8]], TERRE, .3); trait([[.4, -6.8], [.4, -8]], TERRE, .3); trait([[2, -6.8], [2, -8]], TERRE, .3);
  // la tête, la barbe, l'œil
  ctx.fillStyle = NOIR; rond(.6, -14.4, 2.3);
  poly([[1.2, -13.3], [3.1, -13.6], [2.4, -11.6], [.6, -12.2]], NOIR);
  ctx.fillStyle = BLANC; rond(1.9, -14.8, .45); ctx.fillStyle = NOIR; rond(2.05, -14.8, .22);
  // le casque corinthien et son cimier
  poly([[-1.8, -14.2], [-1.4, -16.6], [1.2, -17.2], [2.9, -15.8], [2.8, -15.2], [-.2, -15.6], [-.6, -14]], NOIR);
  trait([[-1.6, -15.2], [2.4, -15.9]], TERRE, .35);
  ctx.fillStyle = POURPRE; ctx.beginPath(); ctx.moveTo(-.8, -17); ctx.bezierCurveTo(-1, -20.5, 2.6, -21, 3.2, -18.6); ctx.bezierCurveTo(2.2, -19.6, 0, -19.6, -2.8, -16.2); ctx.closePath(); ctx.fill();
  if (arc) {
    // l'arc tendu (épreuve finale)
    ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(4.2, -11, 5.2, -1.25, 1.25); ctx.stroke();
    trait([[4.2 + 5.2 * Math.cos(-1.25), -11 + 5.2 * Math.sin(-1.25)], [0, -11], [4.2 + 5.2 * Math.cos(1.25), -11 + 5.2 * Math.sin(1.25)]], BLANC, .25);
    trait([[0, -11], [3.8, -11.5]], NOIR, 1.1);
  } else {
    // la lance, derrière ; le bouclier rond, devant (bord crème, emblème : la chouette d'Athéna, un simple œil)
    trait([[-2.6, -1], [3.2, -21]], "#3a2616", .5); poly([[3.2, -21], [2.7, -19.4], [3.6, -19.6]], NOIR);
    if (!attache) {
      ctx.fillStyle = NOIR; rond(2.1, -9.6, 3.5);
      ctx.strokeStyle = CREME; ctx.lineWidth = .5; ctx.beginPath(); ctx.arc(2.1, -9.6, 3.1, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = CREME; rond(1.4, -10, .55); rond(2.8, -10, .55); ctx.fillStyle = NOIR; rond(1.4, -10, .25); rond(2.8, -10, .25);
    }
  }
  ctx.restore();
}

// ---------- LE CRAPAUD D'OR : de profil ici ; de dos et de dessus dans escales.js, avec les mêmes couleurs ----------
const PEAU = { reflet: "#ffefad", clair: "#efcd6a", or: "#cfa23c", moyen: "#a67c28", fonce: "#8a6826", trait: "#3c2b0d", ventre: "#f8ebc2" };
// une verrue : une petite bosse, avec son ombre dessous et son reflet dessus
function verrue(x, y, r) { ctx.fillStyle = "rgba(120,86,28,.28)"; rond(x, y + r * .18, r * .9); ctx.fillStyle = "rgba(226,188,92,.75)"; rond(x - r * .08, y - r * .08, r * .7); ctx.fillStyle = "rgba(255,243,190,.4)"; rond(x - r * .25, y - r * .28, r * .26); }
// un pied : des doigts écartés au bout arrondi, et la palmure entre eux
function piedCrapaud(x, y, angle, l, couleur, palme = true) {
  const D = [-.55, 0, .55].map(a => [x + Math.cos(angle + a) * l, y + Math.sin(angle + a) * l]);
  if (palme) { ctx.save(); ctx.globalAlpha *= .6; forme(couleur, [[x, y], D[0], [(D[0][0] + D[1][0] + x) / 3, (D[0][1] + D[1][1] + y) / 3], D[1], [(D[2][0] + D[1][0] + x) / 3, (D[2][1] + D[1][1] + y) / 3], D[2]]); ctx.restore(); }
  for (const d of D) { filet(couleur, .55, [[x, y], d]); ctx.fillStyle = couleur; rond(d[0], d[1], .4); }
}
function dessinerCrapaud(c, t) {
  const cx = c.x + HW / 2, bas = c.y + HH, enVol = !c.auSol, marche = !enVol && Math.abs(c.vx) > .15, pas = marche ? Math.sin(t / 2.6) : 0;
  if (!enVol && !c.nage) { ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(cx, bas + .3, 6.4, 1.1); }
  ctx.save(); ctx.translate(cx, bas); ctx.scale(c.dir, 1); ctx.lineJoin = ctx.lineCap = "round";
  const respire = enVol ? 0 : Math.sin(t / 9) * .2, gorge = enVol ? 0 : Math.max(0, Math.sin(t / 5)) * .32, lat = enVol ? Math.min(1, Math.abs(c.vx) / 1.5) : 0, pli = enVol ? Math.max(0, Math.min(1, (c.vy + 2) / 5)) : 0;
  if (enVol) { const k = Math.max(-1, Math.min(1, c.vy / 5)); ctx.translate(0, -4); ctx.rotate(k * .28 * lat); ctx.translate(0, 4); }
  const { reflet, clair, or, moyen, fonce, ventre } = PEAU;
  // une patte arrière en vol : tendue derrière lui quand il s'élance, repliée quand il retombe
  const arriere = (dx, dy, loin) => {
    const m = (a, b) => a + (b - a) * pli, p = (bond, place) => place + (bond - place) * lat, c1 = loin ? fonce : moyen, c2 = loin ? moyen : or;
    const A = [-3.6 + dx, -2.5 + dy], G = [p(m(-7.4, -6.6), m(-6.4, -6.6)) + dx, p(m(.2, .1), m(.9, .1)) + dy], P = [p(m(-11.4, -3.8), m(-5.4, -3.8)) + dx, p(m(1.2, 1.2), m(4.2, 1.2)) + dy];
    piedCrapaud(P[0], P[1], p(m(Math.PI, 0), m(Math.PI / 2, 0)), 2.7, c1); filet(c1, 1.7, [G, P]); filet(c1, 3.3, [A, G]); filet(c2, 1, [G, P]); filet(c2, 2.2, [[A[0], A[1] - .25], [G[0], G[1] - .25]]);
    if (!loin) { filet(reflet, .35, [[A[0] - .3, A[1] - 1.3], [G[0] + .2, G[1] - 1.35]]); for (const v of [.3, .62]) filet("rgba(120,86,28,.2)", .6, [[A[0] + (G[0] - A[0]) * v, A[1] + (G[1] - A[1]) * v - 1], [A[0] + (G[0] - A[0]) * v + .5, A[1] + (G[1] - A[1]) * v + .5]]); }
  };
  // une patte avant : posée, les doigts écartés ; tendue devant lui pour se recevoir
  const avant = (dx, loin, k) => {
    const c1 = loin ? fonce : moyen, c2 = loin ? moyen : or, A = [3 + dx, -2.9];
    if (enVol) { const x = (dx ? 1.6 : 3.4) + 2.4 * lat, y = 1.6 - lat * 1.4 - (1 - pli) * 1.2 * lat, G = [(A[0] + x) / 2 + .5, (A[1] + y) / 2 + .5]; piedCrapaud(x, y, .5 + pli * .5, 1.3, c1, false); filet(c1, 1.5, [A, G, [x, y]]); filet(c2, .8, [A, G, [x, y]]); return; }
    const lev = Math.max(0, marche ? Math.cos(t / 2.6 + k) : 0) * .7, x = 3.2 + dx + (marche ? Math.sin(t / 2.6 + k) * .9 : 0), y = -.5 - lev, G = [1.9 + dx, -1.6];
    piedCrapaud(x, y + .1, .1, 1.5, c1, false); filet(c1, 1.75, [A, G]); filet(c1, 1.35, [G, [x, y]]); filet(c2, 1, [[A[0] - .1, A[1] - .1], [G[0] - .1, G[1] - .1]]); filet(c2, .7, [G, [x, y - .1]]);
  };
  if (marche) ctx.translate(0, -Math.abs(pas) * .35);
  if (enVol) arriere(1.2, -.5, true); else piedCrapaud(-2.2 + pas * .5, -.4, .05, 1.9, fonce);
  avant(1.3, true, Math.PI);
  // le corps et la tête d'un seul trait ; un léger halo doré le détache des fonds sombres
  const corps = [[-6.5, -1.4], [-7, -4.6 - respire, -4.7, -7.1 - respire, -1.4, -7.5 - respire], [.4, -7.7 - respire, 1.4, -7.1, 2.2, -7.2], [4, -7.5, 5.7, -6.5, 6.6, -5.3], [7.3, -4.4, 7.2, -3.7, 6.7, -3.1], [5.9, -1.9 + gorge, 4.4, -1.1 + gorge, 2.6, -1], [0, -.45, -3, -.35, -5, -.5], [-6, -.6, -6.4, -.9, -6.5, -1.4]];
  const g = ctx.createLinearGradient(0, -7.8, 0, -.4); for (const [k, v] of [[0, clair], [.28, or], [.6, "#b98c30"], [.78, "#dcbf78"], [1, ventre]]) g.addColorStop(k, v);
  ctx.shadowColor = "rgba(255,226,160,.8)"; ctx.shadowBlur = 2 * echelle; forme(g, corps); ctx.shadowBlur = 0;
  ctx.save(); ctx.beginPath(); for (const q of corps) q.length === 2 ? ctx.moveTo(...q) : ctx.bezierCurveTo(...q); ctx.clip();
  forme("rgba(252,240,202,.9)", [[7.4, -3.6], [5.4, -2.9, 3.6, -2.9, 2.4, -3], [1, -2.2, -.6, -1.6, -3, -1.3], [-3, 0, 7, 1, 7.4, -3.6]]);                       // la gorge et le ventre crème
  for (const [x, y] of [[3.2, -1.9], [4.4, -2.2], [1.8, -1.6], [5.4, -2.5], [.4, -1.2]]) { ctx.fillStyle = "rgba(150,112,44,.16)"; ovale(x, y, .34, .22, 0); }
  for (const [x, y, a, b, q] of [[-3.8, -5.2, 1.5, .8, -.6], [-.9, -4.4, 1.3, .7, -.1], [-5.3, -2.9, .9, .7, .3], [1.2, -3.8, .7, .45, .2]]) { ctx.fillStyle = "rgba(130,94,30,.2)"; ovale(x, y, a, b, q); }      // les taches
  filet("rgba(255,246,200,.55)", .6, [[-5.9, -4], [-4.7, -6.4 - respire, -1.8, -7.2 - respire, 1.6, -6.95]]);
  ctx.restore(); filet("rgba(90,66,22,.34)", .24, [...corps]);
  for (const [x, y, r] of [[-3.9, -5.6, .55], [-2.2, -6.4, .5], [-5.3, -4.1, .45], [-2.5, -4.6, .5], [-.9, -5.2, .38], [-4.2, -3.8, .36], [-.8, -3.5, .36], [-5.6, -2.6, .34]]) verrue(x, y - respire * .5, r);
  { const q = ctx.createLinearGradient(0, -6.9, 0, -5.1); q.addColorStop(0, reflet); q.addColorStop(1, moyen); forme("rgba(120,86,28,.26)", [[-1.3, -5.9], [-1, -7.1, 1.4, -6.9, 1.9, -6], [2, -5, -.8, -4.7, -1.3, -5.9]]); forme(q, [[-1.1, -6.1], [-.8, -7, 1.3, -6.9, 1.7, -6.1], [1.7, -5.3, -.7, -5.1, -1.1, -6.1]]); }   // la grosse glande derrière l'œil
  ctx.fillStyle = "rgba(120,86,28,.3)"; ovale(2.2, -4.9, .62, .72, 0); ctx.fillStyle = "#c79a3a"; ovale(2.25, -4.95, .42, .52, 0);                                             // le tympan
  // la gueule : un large sourire, la narine
  filet(PEAU.trait, .36, [[6.95, -3.9], [5.4, -3.1, 3.8, -3.1, 2.7, -3.7], [2.5, -3.85, 2.4, -4.05, 2.45, -4.25]]); filet("rgba(255,246,200,.6)", .22, [[6.7, -4.3], [5.4, -3.55, 4, -3.55, 3.1, -3.95]]);
  ctx.fillStyle = PEAU.trait; ovale(6.25, -5.1, .26, .17, .5);
  // l'œil d'or sous sa paupière ; il cligne
  ctx.fillStyle = moyen; ovale(3.75, -6.85, 2.05, 1.8, 0); ctx.fillStyle = or; ovale(3.65, -7.05, 1.8, 1.5, 0);
  if (!enVol && t % 170 > 164) { filet(PEAU.trait, .35, [[2.5, -6.8], [3.2, -6.3, 4.4, -6.3, 5.1, -6.8]]); filet("rgba(255,246,200,.6)", .22, [[2.8, -7.9], [3.4, -8.3, 4.2, -8.3, 4.7, -7.9]]); }
  else {
    ctx.fillStyle = PEAU.trait; rond(3.85, -6.95, 1.42); const iris = ctx.createRadialGradient(3.7, -7.2, .2, 3.85, -6.95, 1.3); iris.addColorStop(0, "#fff0a0"); iris.addColorStop(.6, "#f5b93a"); iris.addColorStop(1, "#c8721c"); ctx.fillStyle = iris; rond(3.85, -6.95, 1.24);
    ctx.fillStyle = "#120d05"; ovale(4, -6.9, .9, .42, 0); ctx.fillStyle = "#fff"; rond(3.5, -7.45, .28); rond(4.5, -6.6, .13);
    filet(fonce, .5, [[2.4, -7.2], [2.8, -8.5, 4.8, -8.6, 5.3, -7.3]]); filet(reflet, .2, [[2.7, -8], [3.3, -8.75, 4.3, -8.75, 4.8, -8.1]]);
  }
  avant(0, false, 0);
  if (enVol) arriere(0, 0, false);
  else {                                                                   // assis : la grosse cuisse repliée, le long pied à plat
    piedCrapaud(-2.6 - pas * .5, -.35, .05, 2.2, moyen); filet(moyen, 1.3, [[-5.8, -.7], [-2.8 - pas * .5, -.5]]); filet(or, .7, [[-5.6, -.85], [-2.9 - pas * .5, -.7]]);
    const q = ctx.createRadialGradient(-4.6, -3.6, .3, -4.1, -2.4, 3.3); q.addColorStop(0, clair); q.addColorStop(.5, or); q.addColorStop(1, moyen); ctx.fillStyle = "rgba(110,78,24,.3)"; ovale(-4.1, -2.3, 2.95, 1.95, -.35); ctx.fillStyle = q; ovale(-4.15, -2.4, 2.75, 1.75, -.35);
    for (const k of [0, 1, 2]) filet("rgba(120,86,28,.2)", .55, [[-5.4 + k * 1.15, -3 - k * .35], [-5.1 + k * 1.15, -2.6 - k * .3, -5 + k * 1.15, -2.2 - k * .3, -5.1 + k * 1.15, -1.7 - k * .3]]);
  }
  // quand il attend depuis un moment, une mouche passe… un coup de langue, et il l'avale
  if (!enVol && !marche && typeof heros !== "undefined" && c === heros && c.auSol) {
    const u = t % 640 - 540;
    if (u > 0 && u < 88) { const v = Math.min(1, u / 60), X = 24 - v * 10 + Math.sin(u / 4) * 1.6 * (1 - v), Y = -9 + Math.sin(u / 5) * 2.2 * (1 - v) + v * 2, l = u > 74 ? Math.sin((u - 74) / 14 * Math.PI) : 0, pris = u > 81;
      if (l) { const bx = 6.6 + (X - 6.6) * l, by = -3.9 + (Y + 3.9) * l; filet("#c8505a", .8, [[6.6, -3.9], [(6.6 + bx) / 2, by + 1.4, bx - 1, by + .4, bx, by]]); ctx.fillStyle = "#e0707a"; rond(bx, by, .75); if (pris) { ctx.fillStyle = "#1c1610"; rond(bx, by - .3, .5); } }
      if (!pris) { ctx.fillStyle = "rgba(235,245,255,.75)"; const b = Math.sin(u * 2) * .5; ovale(X - .4, Y - .7 + b * .4, .65, .32, -.6); ovale(X + .4, Y - .7 - b * .4, .65, .32, .6); ctx.fillStyle = "#1c1610"; ovale(X, Y, .62, .44, 0); } }
  }
  ctx.restore();
}

// ---------- Les autres personnages (figures noires) ----------
// o : { robe (longue robe), barbe, cheveux (longs), couronne, bras ("leve", "tend", "bas"), couleur (de la robe), echelle }
function figure(x, base, o = {}) {
  const s = o.echelle || 1, d = o.dir || 1, t = o.t || 0;
  ctx.save(); ctx.translate(x, base); ctx.scale(s * d, s);
  const robe = o.couleur || NOIR;
  if (o.robe) {
    poly([[-3.4, 0], [3.6, 0], [2.4, -12.4], [-2.2, -12.4]], robe);
    for (let k = -2; k <= 2; k++) trait([[k * 1.1, -1], [k * .7, -10]], o.couleur ? "rgba(0,0,0,.25)" : TERRE, .3);
    if (o.couleur) { ctx.fillStyle = "rgba(255,255,255,.12)"; poly([[-3.4, 0], [-1, 0], [-1.2, -12], [-2.2, -12.4]], "rgba(255,255,255,.12)"); }
    frisePoints(-3.2, 3.4, -1.2, o.couleur ? "rgba(255,240,200,.6)" : TERRE, 1.4);
  } else {
    trait([[0, -8], [-1.4, -4], [-2.4, 0]], NOIR, 1.7); trait([[0, -8], [1.6, -4], [2.6, 0]], NOIR, 1.7);
    poly([[-2.8, -6.5], [3, -6.5], [2.6, -12.4], [-2.4, -12.4]], robe);
    trait([[-2.6, -8.2], [2.8, -8.2]], TERRE, .4);
  }
  // les bras
  const bras = o.bras || "bas";
  if (bras === "leve") trait([[1.8, -11.6], [4, -14], [4.6, -17]], o.peau || NOIR, 1.2);
  else if (bras === "tend") trait([[1.8, -11.6], [4.5, -11], [7, -11.4]], o.peau || NOIR, 1.2);
  else trait([[1.8, -11.6], [3, -8.5], [3.2, -6.6]], o.peau || NOIR, 1.2);
  // la tête
  ctx.fillStyle = o.peau || NOIR; rond(.4, -14.4, 2.3);
  if (o.cheveux) { ctx.fillStyle = o.cheveuxCouleur || NOIR; ctx.beginPath(); ctx.moveTo(-1.8, -16); ctx.bezierCurveTo(-4, -14, -3.6, -10, -2.2, -8.6); ctx.lineTo(-.6, -12.4); ctx.closePath(); ctx.fill(); rond(-.4, -15.4, 2.1); }
  if (o.barbe) poly([[.9, -13.3], [3, -13.6], [2.1, -11], [.3, -12]], NOIR);
  ctx.fillStyle = BLANC; rond(1.7, -14.8, .45); ctx.fillStyle = NOIR; rond(1.85, -14.8, .22);
  if (o.couronne) { ctx.fillStyle = OCRE; for (const [dx, dy] of [[-1.4, -16.6], [0, -17.2], [1.4, -16.8], [2.4, -16]]) ovale(dx, dy, .7, .4, .6); }
  if (o.bandeau) trait([[-1.8, -15.6], [2.4, -16.1]], o.bandeau, .6);
  ctx.restore();
}
// une galère grecque : coque noire en croissant, œil à la proue, rames, mât et voile (y = ligne de flottaison)
function galere(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  const roulis = Math.sin(t / 14) * .03; ctx.rotate(roulis);
  // le mât et la voile
  if (o.voile !== false) {
    trait([[0, 0], [0, -30]], "#3a2616", 1);
    trait([[-11, -27], [11, -27]], "#3a2616", .8);
    const g = o.gonfle ?? 1;
    ctx.fillStyle = o.voileCouleur || CREME; ctx.beginPath(); ctx.moveTo(-11, -27); ctx.quadraticCurveTo(0, -27 + 2 * g, 11, -27); ctx.lineTo(10, -10); ctx.quadraticCurveTo(0, -10 + 4 * g, -10, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(124,36,24,.6)"; ctx.lineWidth = .5; for (let k = -6; k <= 6; k += 4) { ctx.beginPath(); ctx.moveTo(k, -27); ctx.lineTo(k * .95, -10 + Math.abs(k) * -.1 + 3 * g); ctx.stroke(); }
  }
  // les rames
  for (let k = 0; k < (o.rames ?? 7); k++) { const rx = -14 + k * 4.3, a = Math.sin(t / 7 + k * .2) * 1.5; trait([[rx, -1], [rx - 3 + a, 6]], NOIR, .5); }
  // la coque
  ctx.fillStyle = NOIR; ctx.beginPath();
  ctx.moveTo(-22, -9); ctx.quadraticCurveTo(-20, -2, -16, 0); ctx.lineTo(16, 0); ctx.quadraticCurveTo(21, -1, 25, -4); ctx.lineTo(23, -2.2); ctx.quadraticCurveTo(21, -4, 20, -4.5);
  ctx.lineTo(-17, -4.5); ctx.quadraticCurveTo(-20, -5, -21, -9.5); ctx.closePath(); ctx.fill();
  trait([[-17, -2.6], [19, -2.6]], TERRE, .35);
  // l'œil apotropaïque, à la proue
  ctx.fillStyle = BLANC; ovale(17, -2.6, 1.6, 1); ctx.fillStyle = NOIR; rond(17.4, -2.6, .55);
  // la poupe recourbée
  trait([[-21, -9.5], [-22.5, -12], [-21, -13]], NOIR, 1);
  ctx.restore();
}
// un mouton (le troupeau du Cyclope) : toison crème, tête et pattes noires
function mouton(x, y, s, t, k = 0, belier = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(t / 10 + k) * .25;
  trait([[-2, 0], [-2.2, 2.6]], NOIR, .7); trait([[2, 0], [2.2, 2.6]], NOIR, .7);
  ctx.fillStyle = CREME; ovale(0, -.6, 3.6, 2.4); ovale(-1.6, -1.8 + b * .2, 1.6, 1.4); ovale(1.2, -2 + b * .2, 1.8, 1.4);
  ctx.fillStyle = NOIR; ovale(3.6, -1.6 + b, 1.2, 1.5, .4);
  if (belier) { ctx.strokeStyle = TERRE_F; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(3.3, -2.4 + b, 1.1, Math.PI * .9, Math.PI * 2.4); ctx.stroke(); }
  ctx.restore();
}
function cochon(x, y, s, t, k = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(t / 7 + k) * .3;
  trait([[-2, 0], [-2, 2]], NOIR, .8); trait([[2, 0], [2, 2]], NOIR, .8);
  ctx.fillStyle = "#d98a7a"; ovale(0, -.6, 3.8, 2.3); ovale(3.5, -1.2 + b, 1.6, 1.5);
  ctx.fillStyle = "#b86a5a"; ovale(4.9, -1 + b, .6, .7); ctx.fillStyle = NOIR; rond(3.9, -1.8 + b, .3);
  poly([[2.6, -2.4 + b], [3.4, -3.6 + b], [3.8, -2.4 + b]], "#b86a5a");
  trait([[-3.8, -1], [-4.6, -1.8], [-4.2, -2.4]], "#b86a5a", .4);
  ctx.restore();
}
// la chouette d'Athéna (d'après les drachmes d'Athènes) ; ailes : 0 (repliées) à 1 (déployées)
function chouette(x, y, s, t, ailes = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bat = ailes > 0 ? Math.sin(t / 2) * ailes : 0;
  ctx.fillStyle = "#6b5440";
  if (ailes > 0) { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 2.5, -4); ctx.quadraticCurveTo(sg * (7 + 2 * bat), -8 - 5 * bat, sg * (11 + bat), -2 - 4 * bat); ctx.quadraticCurveTo(sg * 6, 0, sg * 2.5, 0); ctx.closePath(); ctx.fill(); } }
  ctx.fillStyle = "#8a7050"; ovale(0, -3, 3.6, 4.6);
  ctx.fillStyle = "#c9b48c"; ovale(0, -1.8, 2.4, 3);
  ctx.strokeStyle = "#8a7050"; ctx.lineWidth = .3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(0, -3.5 + k * 1.2, 1.4, .3, Math.PI - .3); ctx.stroke(); }
  ctx.fillStyle = "#8a7050"; rond(0, -8, 3.2); poly([[-2.6, -10], [-2.2, -12], [-1, -10.6]], "#6b5440"); poly([[2.6, -10], [2.2, -12], [1, -10.6]], "#6b5440");
  ctx.fillStyle = "#f6e9c8"; rond(-1.3, -8.2, 1.3); rond(1.3, -8.2, 1.3);
  const cl = (t % 140) < 5 ? .15 : 1;
  ctx.fillStyle = "#e9a21f"; ovale(-1.3, -8.2, .85, .85 * cl); ovale(1.3, -8.2, .85, .85 * cl);
  ctx.fillStyle = NOIR; ovale(-1.3, -8.2, .4, .4 * cl); ovale(1.3, -8.2, .4, .4 * cl);
  poly([[-.4, -7.4], [.4, -7.4], [0, -6.2]], "#d9a441");
  trait([[-1, 1.5], [-1, 2.4]], "#d9a441", .4); trait([[1, 1.5], [1, 2.4]], "#d9a441", .4);
  ctx.restore();
}
// la sortie : une colonne de lumière dorée posée au sol ; fermée, on la devine à peine
function dessinerSortie(t) {
  const S = niv.sortie; if (!S) return;
  const ouvert = sortieOuverte(), a = ouvert ? .75 + .25 * Math.sin(t / 10) : .22;
  const g = ctx.createLinearGradient(0, S.sol - 46, 0, S.sol);
  g.addColorStop(0, "rgba(255,236,170,0)"); g.addColorStop(1, `rgba(255,226,140,${.55 * a})`);
  ctx.fillStyle = g; ctx.fillRect(S.cx - S.r, S.sol - 46, 2 * S.r, 46);
  ctx.fillStyle = `rgba(255,232,160,${.6 * a})`; ovale(S.cx, S.sol, S.r, S.r * .28);
  if (ouvert) for (let k = 0; k < 6; k++) { const u = ((t * .6 + k * 9) % 46) / 46; ctx.fillStyle = `rgba(255,245,200,${1 - u})`; rond(S.cx + (bruit(k) - .5) * S.r * 1.5, S.sol - u * 46, .6); }
}
