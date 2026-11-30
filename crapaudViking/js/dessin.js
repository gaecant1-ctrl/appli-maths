// ============================================================
//  Le crapaud et le corbeau d'Odin : la saga du Nord — LE DESSIN
//  Un monde de 240 × 180. Le crapaud d'or (le même que dans les autres jeux) porte ici un casque viking :
//  rond, en fer, SANS cornes (les vrais Vikings n'en avaient pas !). Les habitants du Nord sont des crapauds, eux aussi.
// ============================================================
const L = 240, H = 180;
const NOIR = "#16130f", FER = "#8e979e", FER_F = "#4b5258", BOIS = "#6a4526", BOIS_F = "#3f2713", BOIS_C = "#9a6a3a";
const ROUGE = "#a3261e", OR = "#d9a441", OR_C = "#f3d48c", NEIGE = "#eef3f6", BLANC = "#fbf6ec", BLEU = "#2f5d86", VERT = "#3f6b3a";
const CREME = "#f4e6c6", TERRE_F = "#6a3a16";
const cv = document.getElementById("jeu");
let ctx = cv.getContext("2d");
let echelle = 1;
const melange = (a, b, u) => { const p = s => s.match(/\w\w/g).map(h => parseInt(h, 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * u)).join(",")})`; };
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

// ---------- Le ciel, la mer, les montagnes du Nord ----------
function ciel(haut, bas, y1 = 0, y2 = H) { ctx.fillStyle = degrade(y1, y2, haut, bas); ctx.fillRect(0, y1, L, y2 - y1); }
function etoiles(t, n = 40, hMax = 90) {
  for (let k = 0; k < n; k++) { const a = .35 + .35 * Math.sin(t / 20 + k * 1.7); ctx.fillStyle = `rgba(235,245,255,${a})`; ctx.fillRect(bruit(k) * L, bruit(k + 50) * hMax, .7, .7); }
}
// l'aurore boréale : des voiles verts et violets qui ondulent
function aurore(t, y0 = 8, h = 50, force = 1) {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let b = 0; b < 3; b++) {
    const coul = ["90,255,170", "120,220,255", "200,120,255"][b];
    for (let x = 0; x < L; x += 2) {
      const y = y0 + b * 9 + Math.sin(x / 26 + t / 40 + b * 2) * 8 + Math.sin(x / 9 + t / 25) * 2;
      const hh = h * (.5 + .5 * Math.sin(x / 31 + t / 55 + b));
      const g = ctx.createLinearGradient(0, y, 0, y + hh);
      g.addColorStop(0, `rgba(${coul},0)`); g.addColorStop(.35, `rgba(${coul},${.11 * force})`); g.addColorStop(1, `rgba(${coul},0)`);
      ctx.fillStyle = g; ctx.fillRect(x, y, 2, hh);
    }
  }
  ctx.restore();
}
// la mer froide : un aplat, des rides qui bougent
function mer(y, t, { x0 = 0, x1 = L, couleur = "#24506e", fonce = "#0f2638", vague = "rgba(220,240,255,.4)", amp = 1 } = {}) {
  ctx.fillStyle = degrade(y, H, couleur, fonce); ctx.fillRect(x0, y, x1 - x0, H - y);
  ctx.strokeStyle = vague; ctx.lineWidth = .5; ctx.lineCap = "round";
  for (let r = 0; r < 5; r++) {
    const yy = y + 3 + r * 6, d = (t * (.25 + r * .08) + r * 7) % 16;
    ctx.beginPath();
    for (let x = x0 - 16 + d; x < x1; x += 16) { ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 4, yy - amp * 1.6, x + 8, yy); }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(x0, y, x1 - x0, .6);
}
function nuage(x, y, w, couleur = "rgba(240,246,252,.85)") {
  ctx.fillStyle = couleur;
  ovale(x, y, w * .5, w * .16); ovale(x - w * .18, y - w * .1, w * .2, w * .16); ovale(x + w * .12, y - w * .14, w * .24, w * .2);
}
// une montagne, avec ou sans neige au sommet
function montagne(x, y, w, h, couleur, neige = true) {
  ctx.fillStyle = couleur; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .12, y - h * .85); ctx.lineTo(x, y - h); ctx.lineTo(x + w * .15, y - h * .8); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  if (neige) poly([[x - w * .12 - 1, y - h * .85 + 3], [x - w * .12, y - h * .85], [x, y - h], [x + w * .15, y - h * .8], [x + w * .17, y - h * .72], [x + w * .06, y - h * .76], [x - .5, y - h * .7], [x - w * .07, y - h * .8]], "rgba(240,246,250,.92)");
}
// un sapin
function sapin(x, base, h, couleur = "#1f3a2c", neige = 0) {
  ctx.fillStyle = "#3a2616"; ctx.fillRect(x - .5, base - h * .18, 1, h * .18);
  for (let k = 0; k < 3; k++) { const y = base - h * .15 - k * h * .26, w = h * (.36 - k * .09); poly([[x - w, y], [x, y - h * .38], [x + w, y]], couleur); if (neige) poly([[x - w * .5, y - h * .19], [x, y - h * .38], [x + w * .5, y - h * .19], [x, y - h * .25]], `rgba(240,246,250,${neige})`); }
}
// des flocons qui tombent
function flocons(t, n = 40, vent = .3) {
  ctx.fillStyle = "rgba(255,255,255,.8)";
  for (let k = 0; k < n; k++) { const v = .3 + bruit(k) * .5, y = (bruit(k + 9) * H + t * v) % H, x = (bruit(k + 3) * L + t * vent * v + Math.sin(t / 30 + k) * 3) % L; rond(x, y, .5 + bruit(k + 5) * .4); }
}
// une maison longue viking : murs de planches, toit d'herbe (de tourbe) bombé
function maisonLongue(x, base, w, h, { neige = false, fumee = true, t = 0 } = {}) {
  ctx.fillStyle = BOIS_F; ctx.fillRect(x, base - h * .45, w, h * .45);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .3; for (let k = x + 2.5; k < x + w; k += 2.5) { ctx.beginPath(); ctx.moveTo(k, base - h * .45); ctx.lineTo(k, base); ctx.stroke(); }
  ctx.fillStyle = neige ? "#e3ebf0" : "#5f7a3a"; ctx.beginPath(); ctx.moveTo(x - 2, base - h * .42); ctx.quadraticCurveTo(x + w / 2, base - h * 1.25, x + w + 2, base - h * .42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = neige ? "#b9c8d2" : "#3f5a2a"; ctx.fillRect(x - 2, base - h * .45, w + 4, 1);
  ctx.fillStyle = "#1a0f08"; ctx.fillRect(x + w * .45, base - h * .3, w * .12, h * .3);
  ctx.fillStyle = "rgba(255,180,80,.75)"; ctx.fillRect(x + w * .2, base - h * .32, 1.6, 1.6);
  // les têtes de dragon croisées, au bout du faîte
  trait([[x - 1, base - h * .5], [x - 3, base - h * .72]], BOIS, .8); trait([[x + w + 1, base - h * .5], [x + w + 3, base - h * .72]], BOIS, .8);
  if (fumee) for (let k = 0; k < 4; k++) { const u = ((t * .4 + k * 20) % 80) / 80; ctx.fillStyle = `rgba(210,215,220,${.16 * (1 - u)})`; rond(x + w * .6 + u * 8, base - h * .9 - u * 30, 1.2 + u * 3); }
}

// ---------- Les objets du Nord ----------
// un bouclier rond : quatre quartiers peints, l'umbo (la bosse de fer) au centre
function bouclierRond(x, y, r, couleur = ROUGE, couleur2 = CREME) {
  ctx.fillStyle = couleur; rond(x, y, r);
  ctx.fillStyle = couleur2; for (const a of [0, Math.PI]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a, a + Math.PI / 2); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = "#3a2616"; ctx.lineWidth = Math.max(.3, r * .14); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = FER; rond(x, y, r * .3); ctx.fillStyle = "rgba(255,255,255,.5)"; rond(x - r * .08, y - r * .1, r * .1);
}
// les runes du futhark récent (16 runes), tracées trait par trait (0 = haut, 1 = bas)
const RUNES = "ᚠᚢᚦᚬᚱᚴᚼᚾᛁᛅᛋᛏᛒᛘᛚᛦ";
const TRAITS_RUNES = [
  [[[0, 0], [0, 1]], [[0, .4], [.5, .12]], [[0, .65], [.5, .37]]],                    // ᚠ fé
  [[[0, 1], [0, 0], [.5, .35], [.5, 1]]],                                              // ᚢ úr
  [[[0, 0], [0, 1]], [[0, .25], [.45, .5], [0, .75]]],                                 // ᚦ þurs
  [[[0, 0], [0, 1]], [[0, .15], [.5, .4]], [[0, .4], [.5, .65]]],                      // ᚬ óss
  [[[0, 1], [0, 0], [.45, .22], [0, .45], [.45, 1]]],                                  // ᚱ reið
  [[[0, 0], [0, 1]], [[0, .4], [.45, .1]]],                                            // ᚴ kaun
  [[[0, 0], [0, 1]], [[-.4, .3], [.4, .7]], [[.4, .3], [-.4, .7]]],                    // ᚼ hagall
  [[[0, 0], [0, 1]], [[-.35, .62], [.35, .38]]],                                       // ᚾ nauðr
  [[[0, 0], [0, 1]]],                                                                  // ᛁ ísa
  [[[0, 0], [0, 1]], [[-.35, .35], [.35, .65]]],                                       // ᛅ ár
  [[[-.3, 0], [-.3, .45], [.3, .55], [.3, 1]]],                                        // ᛋ sól
  [[[0, 0], [0, 1]], [[-.4, .35], [0, 0], [.4, .35]]],                                 // ᛏ týr
  [[[0, 0], [0, 1]], [[0, 0], [.4, .25], [0, .5], [.4, .75], [0, 1]]],                 // ᛒ bjarkan
  [[[0, 0], [0, 1]], [[-.4, 0], [0, .35], [.4, 0]]],                                   // ᛘ maðr
  [[[0, 0], [0, 1]], [[0, 0], [.45, .3]]],                                             // ᛚ lögr
  [[[0, 0], [0, 1]], [[-.4, .65], [0, 1], [.4, .65]]]                                  // ᛦ yr
];
function rune(k, x, y, h, couleur = NOIR, ep = .6) { for (const tr of TRAITS_RUNES[k % 16]) trait(tr.map(([u, v]) => [x + u * h, y + v * h]), couleur, ep); }
// une pierre runique dressée, avec le grand serpent gravé en bandeau ; n runes allumées (sur 4 lignes)
function pierreRunique(x, base, s, t, allumees = 0, eclat = 0) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, "#8d8f8a"); g.addColorStop(.6, "#6f736e"); g.addColorStop(1, "#4d514d");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.bezierCurveTo(-11, -14, -9, -30, -2, -34); ctx.bezierCurveTo(5, -35, 10, -28, 9.5, -16); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
  // le serpent : un bandeau qui fait le tour de la pierre
  ctx.strokeStyle = eclat ? `rgba(255,${200 + 40 * eclat},120,.95)` : "#a8402e"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-7, -2); ctx.bezierCurveTo(-9, -14, -8, -27, -2, -30); ctx.bezierCurveTo(4, -31, 8, -25, 7.5, -16); ctx.lineTo(7, -2); ctx.stroke();
  ctx.fillStyle = "#a8402e"; ovale(7.2, -1.6, 1.8, 1.2);
  // les runes, sur quatre lignes : celles qui sont allumées brillent
  for (let l = 0; l < 4; l++) for (let k = 0; k < 3; k++) {
    const i = l * 3 + k, on = l < allumees;
    rune(i * 5 + 3, -4 + k * 3.6, -25 + l * 5.6, 3.6, on ? `rgba(255,220,120,${.8 + .2 * Math.sin(t / 6 + i)})` : "rgba(30,30,30,.55)", .45);
  }
  if (allumees) { const gg = ctx.createRadialGradient(0, -16, 2, 0, -16, 22); gg.addColorStop(0, `rgba(255,210,120,${.12 * allumees})`); gg.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = gg; rond(0, -16, 22); }
  ctx.restore();
}
// le drakkar vu de côté : coque à clins, tête de dragon à la proue, boucliers, voile rayée (y = ligne de flottaison)
function drakkar(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  ctx.rotate(Math.sin(t / 16) * (o.roulis ?? .02));
  if (o.voile !== false) {
    trait([[0, -5], [0, -36]], "#3a2616", 1.1);
    trait([[-14, -33], [14, -33]], "#3a2616", .9);
    const g = o.gonfle ?? .8;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-14, -33); ctx.lineTo(14, -33); ctx.quadraticCurveTo(15 + 3 * g, -22, 13, -12); ctx.quadraticCurveTo(0, -11 + 3 * g, -13, -12); ctx.quadraticCurveTo(-15 - g, -22, -14, -33); ctx.closePath(); ctx.clip();
    for (let k = -14; k < 16; k += 4.6) { ctx.fillStyle = Math.round((k + 14) / 4.6) % 2 ? (o.voile2 || CREME) : (o.voile1 || ROUGE); ctx.fillRect(k, -34, 4.6, 24); }
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(-14, -18, 30, 8);
    ctx.restore();
    trait([[-14, -33], [-6, -6]], "rgba(60,40,20,.6)", .3); trait([[14, -33], [6, -6]], "rgba(60,40,20,.6)", .3);
  }
  if (o.rames) for (let k = 0; k < o.rames; k++) { const rx = -15 + k * 30 / o.rames, a = Math.sin(t / 7 + k * .2) * 1.4; trait([[rx, -4], [rx - 3 + a, 6]], "#3a2616", .55); }
  // la coque
  ctx.fillStyle = o.coque || "#4a2e17"; ctx.beginPath();
  ctx.moveTo(-27, -13); ctx.quadraticCurveTo(-26, -1, -15, .5); ctx.lineTo(15, .5); ctx.quadraticCurveTo(26, -1, 27, -13);
  ctx.lineTo(25.4, -13); ctx.quadraticCurveTo(23, -6.4, 15, -6); ctx.lineTo(-15, -6); ctx.quadraticCurveTo(-23, -6.4, -25.4, -13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,220,170,.28)"; ctx.lineWidth = .35;
  for (const yy of [-4.5, -3, -1.5]) { ctx.beginPath(); ctx.moveTo(-24 + (yy + 6) * .6, yy - 3); ctx.quadraticCurveTo(-18, yy + .4, 0, yy + .5); ctx.quadraticCurveTo(18, yy + .4, 24 - (yy + 6) * .6, yy - 3); ctx.stroke(); }
  // les boucliers le long du bord
  if (o.boucliers !== false) { const n = o.nbBoucliers ?? 9; for (let k = 0; k < n; k++) bouclierRond(-14 + k * 28 / Math.max(1, n - 1), -6.2, 1.7, [ROUGE, OR, BLEU][k % 3], k % 2 ? "#f0e2c0" : "#2a2a2a"); }
  // la tête de dragon (à la proue, à droite) et la queue enroulée (à la poupe)
  ctx.fillStyle = o.coque || "#4a2e17";
  ctx.beginPath(); ctx.moveTo(25.4, -13); ctx.quadraticCurveTo(29, -18, 27, -22); ctx.lineTo(31, -23.5); ctx.lineTo(29.6, -21.6); ctx.lineTo(32, -21.4); ctx.lineTo(28.4, -20); ctx.quadraticCurveTo(30, -16, 27, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = OR; rond(28.6, -22, .5);
  trait([[-25.6, -13], [-27.6, -18], [-26, -21], [-24, -19.6], [-25.2, -18.2]], o.coque || "#4a2e17", 1.4);
  ctx.restore();
}
// le drakkar vu de dessus (escale de la mer) : pointé vers le haut quand angle = 0
function drakkarDessus(x, y, angle, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  ctx.fillStyle = "rgba(255,255,255,.18)"; ovale(0, 14, 5, 9);
  ctx.fillStyle = "#4a2e17"; ctx.beginPath(); ctx.moveTo(0, -17); ctx.bezierCurveTo(6, -10, 6, 10, 0, 17); ctx.bezierCurveTo(-6, 10, -6, -10, 0, -17); ctx.fill();
  ctx.fillStyle = "#8a5a30"; ctx.beginPath(); ctx.moveTo(0, -14); ctx.bezierCurveTo(4.4, -8, 4.4, 8, 0, 14); ctx.bezierCurveTo(-4.4, 8, -4.4, -8, 0, -14); ctx.fill();
  ctx.strokeStyle = "rgba(60,30,10,.5)"; ctx.lineWidth = .3; for (let k = -10; k <= 10; k += 2.5) { ctx.beginPath(); ctx.moveTo(-3.6, k); ctx.lineTo(3.6, k); ctx.stroke(); }
  for (let k = -9; k <= 9; k += 3) { bouclierRond(-4.6, k, 1.1, [ROUGE, OR, BLEU][(k + 9) / 3 % 3]); bouclierRond(4.6, k, 1.1, [BLEU, ROUGE, OR][(k + 9) / 3 % 3]); }
  for (let k = -8; k <= 8; k += 4) { const a = Math.sin(t / 7) * 1.5; trait([[-5, k], [-10, k + a]], "#3a2616", .5); trait([[5, k], [10, k + a]], "#3a2616", .5); }
  ctx.fillStyle = ROUGE; ctx.fillRect(-7, -2.2, 14, 2.4); ctx.fillStyle = CREME; for (let k = -5; k < 7; k += 4) ctx.fillRect(k, -2.2, 2, 2.4);
  ctx.fillStyle = OR; rond(0, -15.4, .8);
  ctx.restore();
}

// ---------- LE CRAPAUD D'OR (le même que dans les autres jeux), coiffé d'un casque viking ----------
const HW = 12, HH = 10;
// un casque rond en fer, avec sa crête et son bandeau (dans le repère du crapaud : l'avant est vers +x)
function casqueViking(x, y, r = 3) {
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y);
  g.addColorStop(0, "#e4e8ea"); g.addColorStop(.5, "#959ea5"); g.addColorStop(1, "#4b5258");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6a4a22"; ctx.fillRect(x - r - .2, y - .8, 2 * r + .4, .9);
  ctx.fillStyle = "#5d666c"; ctx.fillRect(x - .3, y - r, .6, r - .8);
  ctx.fillStyle = OR; rond(x - r * .7, y - .35, .25); rond(x + r * .7, y - .35, .25);
  ctx.fillStyle = "rgba(255,255,255,.55)"; ovale(x - r * .4, y - r * .62, r * .32, r * .15, -.5);
}
let dernierCrapaud = null;                 // où le crapaud a été dessiné la dernière fois (pour que Huginn vienne le prendre ou le déposer là)
function dessinerCrapaud(c, t) {
  if (!c.porte) {
    const m = ctx.getTransform(), px = c.x + HW / 2, py = c.y + HH;
    if (typeof echelle === "number" && echelle) dernierCrapaud = [(m.a * px + m.c * py + m.e) / echelle, (m.b * px + m.d * py + m.f) / echelle];
    if (typeof crapaudTenu === "function" && crapaudTenu()) return;
  }
  const cx = c.x + HW / 2, bas = c.y + HH, enVol = !c.auSol;
  if (!enVol && !c.nage) { ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(cx, bas + .3, 6.4, 1.1); }
  ctx.save();
  ctx.translate(cx, bas);
  ctx.shadowColor = "rgba(255,226,160,.8)"; ctx.shadowBlur = c.halo === false ? 0 : 2 * echelle;
  ctx.scale(c.dir, 1);
  const respire = enVol ? 0 : Math.sin(t / 9) * .2;
  const peauSombre = c.peauSombre || "#a2863a";
  const lat = enVol ? Math.min(1, Math.abs(c.vx) / 1.5) : 0;
  if (enVol) { const k = Math.max(-1, Math.min(1, c.vy / 5)); ctx.translate(0, -4); ctx.rotate(k * .28 * lat); ctx.translate(0, 4); }
  ctx.fillStyle = peauSombre;
  const pli = enVol ? Math.max(0, Math.min(1, (c.vy + 2) / 5)) : 0;
  const patte = (dx, dy, couleur, ep) => {
    const m = (a, b) => a + (b - a) * pli, p = (bond, place) => place + (bond - place) * lat;
    const hx = -3.6 + dx, hy = -2.4 + dy;
    const gx = p(m(-7.4, -6.6), m(-6.4, -6.6)) + dx, gy = p(m(.4, .2), m(1, .2)) + dy;
    const cx2 = p(m(-12, -3.8), m(-5.4, -3.8)) + dx, cy2 = p(m(1.2, 1.2), m(4.4, 1.2)) + dy;
    const angle = p(m(Math.PI, 0), m(Math.PI / 2, 0));
    ctx.strokeStyle = couleur; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = 3 * ep; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(gx, gy); ctx.stroke();
    ctx.lineWidth = 1.7 * ep; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(cx2, cy2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,230,160,${.55 * ep})`; ctx.lineWidth = .45;
    ctx.beginPath(); ctx.moveTo(hx, hy - 1.2 * ep); ctx.lineTo(gx, gy - 1.3 * ep); ctx.lineTo(cx2, cy2 - .7 * ep); ctx.stroke();
    ctx.fillStyle = couleur; ctx.beginPath(); ctx.moveTo(cx2, cy2);
    for (const a of [-.5, 0, .5]) ctx.lineTo(cx2 + 2.8 * Math.cos(angle + a), cy2 + 2.8 * Math.sin(angle + a));
    ctx.closePath(); ctx.fill();
  };
  if (enVol) { patte(1.2, -.5, "#7d6830", .85); patte(0, 0, peauSombre, 1); }
  else { ovale(-4.2, -1.6, 3.4, 1.9, -.15); ovale(-5.6, -.3, 2.4, .8); }
  const g = ctx.createRadialGradient(-1, -6.4, .5, 0, -3.6, 8);
  const [c1, c2, c3] = c.peau || ["#d4b45a", "#9a7f34", "#5b4b1f"];
  g.addColorStop(0, c1); g.addColorStop(.55, c2); g.addColorStop(1, c3);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-6.4, -1.2);
  ctx.bezierCurveTo(-6.8, -5.6 - respire, -2.6, -8 - respire, 1.6, -7.6 - respire);
  ctx.bezierCurveTo(4.6, -7.3, 6.8, -5.4, 6.9, -3);
  ctx.bezierCurveTo(7, -1.4, 5.6, -.6, 3.6, -.5);
  ctx.lineTo(-5, -.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(225,205,150,.55)"; ovale(2.6, -1.4, 3.2, 1);
  ctx.fillStyle = "rgba(60,45,15,.55)";
  for (const [wx, wy, r] of [[-3.6, -4.6, .55], [-1.6, -6, .5], [-4.6, -2.8, .45], [.4, -5, .45], [-2.4, -3.2, .4], [2.2, -6.3, .35]]) rond(wx, wy, r);
  ctx.strokeStyle = "rgba(255,228,160,.55)"; ctx.lineWidth = .35;
  ctx.beginPath(); ctx.moveTo(-5.6, -4); ctx.bezierCurveTo(-4.4, -6.6 - respire, -1.2, -7.8 - respire, 1.8, -7.5 - respire); ctx.stroke();
  ctx.fillStyle = peauSombre;
  if (enVol) {
    ctx.strokeStyle = peauSombre; ctx.lineCap = "round"; ctx.lineWidth = 1.3;
    for (const [x0, x1, x2] of [[2.8, 6, 3.6], [1, 4, 1.6]]) { ctx.beginPath(); ctx.moveTo(x0, -1.8); ctx.lineTo(x2 + (x1 - x2) * lat, .2 + (1 - lat) * 1.4 - (1 - pli) * 1.2 * lat); ctx.stroke(); }
  } else { ovale(3.2, -.6, 1.1, .7); ovale(1, -.5, 1, .6); }
  ctx.strokeStyle = "#3b2f12"; ctx.lineWidth = .35; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(6.6, -2.9); ctx.quadraticCurveTo(4.4, -2.5, 2.2, -3.1); ctx.stroke();
  ctx.fillStyle = "#8a7130"; ovale(3.4, -6.9, 2.1, 1.7);
  const iris = ctx.createRadialGradient(3.6, -7.1, .2, 3.6, -7.1, 1.4);
  iris.addColorStop(0, "#f6d36a"); iris.addColorStop(1, "#b5801f");
  ctx.fillStyle = iris; rond(3.7, -7, 1.3);
  ctx.fillStyle = "#120d05"; ovale(3.8, -7, .85, .32);
  ctx.fillStyle = "rgba(255,255,255,.75)"; rond(3.3, -7.5, .22);
  ctx.strokeStyle = "#4e401a"; ctx.lineWidth = .45;
  ctx.beginPath(); ctx.arc(3.7, -7, 1.4, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = "rgba(70,55,20,.6)"; ovale(.9, -6.6, 1.2, .5, -.2);
  ctx.shadowBlur = 0;
  // l'écharpe de Noël : rouge à rayures blanches, un pan qui flotte derrière
  if (c.echarpe === true) {
    const vol = Math.min(1, Math.abs(c.vx || 0) / 2 + (enVol ? .5 : 0)), f = Math.sin(t / 5) * (.4 + vol * .8);
    const pan = [[.6, -5.4], [-2.6 - vol * 2, -4.6 + f - vol], [-3.4 - vol * 2.4, -3.2 + f * 1.2 - vol], [.8, -3.6]];
    poly(pan, "#b8262a"); trait([[-1, -4.6 + f * .5], [-1.2, -3.4 + f * .6]], "#fff4e8", .45); trait([[-2.4, -4.3 + f * .8], [-2.7, -3.1 + f]], "#fff4e8", .45);
    const fx = -3.4 - vol * 2.4, fy = -3.2 + f * 1.2 - vol; for (let k = 0; k < 3; k++) trait([[fx + k * .5, fy - .6 + k * .5], [fx - .8 + k * .5, fy - .2 + k * .5]], "#fff4e8", .3);
    poly([[.2, -7.5], [2.2, -7.6], [3.2, -.6], [1.2, -.5]], "#c8302e");
    for (const v of [.2, .45, .7]) { const y = -7.5 + 7 * v; trait([[.2 + v * 1, y], [2.2 + v * 1, y - .05]], "#fff4e8", .55); }
    ctx.fillStyle = "rgba(0,0,0,.18)"; poly([[2.2, -7.6], [3.2, -.6], [2.7, -.6], [1.8, -7.6]], "rgba(0,0,0,.18)");
  }
  if (c.casque !== false) casqueViking(1.2, -7.9 - respire, 3);
  ctx.restore();
}
// ---------- LES DIEUX DU NORD : des silhouettes de lumière, évanescentes comme les aurores boréales, vues de face ----------
// Elles flottent au-dessus du sol ; leur robe se défait en rideaux d'aurore ; leur attribut est tracé en traits de lumière.
const DIEUX = {
  njord:    { a: "120,225,255", b: "60,140,205", c: "170,255,230", attribut: "rame", barbe: true },
  urd:      { a: "200,150,255", b: "110,70,205", c: "140,255,215", attribut: "baton", cheveux: true },
  skadi:    { a: "225,242,255", b: "140,180,235", c: "180,232,255", attribut: "arc", cheveux: true },
  freyja:   { a: "255,195,215", b: "220,120,170", c: "255,222,140", attribut: "collier", cheveux: true },
  tyr:      { a: "255,180,130", b: "200,95,80", c: "255,222,170", attribut: "epee", barbe: true, casque: true },
  heimdall: { a: "255,246,214", b: "205,190,140", c: "180,255,222", attribut: "cor", barbe: true, casque: true },
  bragi:    { a: "205,255,175", b: "110,190,115", c: "255,232,150", attribut: "harpe", barbe: true },
  odin:     { a: "175,195,255", b: "80,92,195", c: "205,165,255", attribut: "lance", barbe: true, chapeau: true, borgne: true },
  loki:     { a: "190,255,150", b: "70,150,80", c: "255,210,90", attribut: "flamme", cheveux: true },
  valkyrie: { a: "232,232,255", b: "150,150,205", c: "160,255,222", attribut: "lance", cheveux: true, ailes: true, casque: true }
};
// x = milieu, bas = le sol ; o : { dieu } (dir est ignoré : la divinité nous fait face)
function crapaudNordique(x, bas, s, t, o = {}) {
  const D = DIEUX[o.dieu] || DIEUX.njord, ph = (x * 7 + bas) % 31, f = Math.sin(t / 28 + ph) * 1.2;
  const A = a => `rgba(${D.a},${a})`, B = a => `rgba(${D.b},${a})`, C = a => `rgba(${D.c},${a})`;
  ctx.save(); ctx.translate(x, bas - 2 + f); ctx.scale(s, s);
  // le reflet de lumière sur le sol
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gs = ctx.createRadialGradient(0, 2 - f / s, 1, 0, 2 - f / s, 12); gs.addColorStop(0, A(.35)); gs.addColorStop(1, A(0)); ctx.fillStyle = gs; ovale(0, 2 - f / s, 12, 2.4); ctx.restore();
  // l'aura
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const ga = ctx.createRadialGradient(0, -18, 2, 0, -18, 24); ga.addColorStop(0, A(.3)); ga.addColorStop(.5, B(.12)); ga.addColorStop(1, B(0)); ctx.fillStyle = ga; rond(0, -18, 24);
  // les ailes de lumière (les Valkyries)
  if (D.ailes) for (const sg of [-1, 1]) { const bat = Math.sin(t / 18) * 1.5; ctx.fillStyle = A(.18); ctx.beginPath(); ctx.moveTo(sg * 3, -22); ctx.quadraticCurveTo(sg * 14, -34 - bat, sg * 18, -20 - bat); ctx.quadraticCurveTo(sg * 12, -18, sg * 4, -14); ctx.closePath(); ctx.fill(); for (let k = 0; k < 4; k++) trait([[sg * 4, -20 + k * 1.5], [sg * (13 + k), -28 + k * 3 - bat]], C(.35), .3); }
  ctx.restore();
  // la robe : un voile translucide qui s'efface vers le bas…
  const gr = ctx.createLinearGradient(0, -23, 0, 0); gr.addColorStop(0, B(.62)); gr.addColorStop(.6, B(.32)); gr.addColorStop(1, B(0));
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-4.6, -22); ctx.quadraticCurveTo(-7, -12, -9.5 + Math.sin(t / 16) * .6, 0); for (let u = -9; u <= 9; u += 1.5) ctx.lineTo(u + Math.sin(t / 13 + u) * .5, 0 - Math.abs(Math.sin(t / 10 + u * .7)) * 3); ctx.quadraticCurveTo(7, -12, 4.6, -22); ctx.closePath(); ctx.fill();
  // … qui se défait en rideaux d'aurore
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let u = -8; u <= 8; u += 1.15) { const y0 = -21 + Math.abs(u) * .5, y1 = 1 - Math.abs(Math.sin(t / 10 + u)) * 4, sw = Math.sin(t / 12 + u * .8) * .7, al = .12 + .14 * Math.sin(t / 9 + u * 1.7) + .1; trait([[u * .55, y0], [u * .8 + sw, (y0 + y1) / 2], [u + sw * 1.6, y1]], (Math.round(u * 2) % 2 ? A : C)(al), .55); }
  // les épaules, les bras
  trait([[-5, -21.6], [0, -22.6], [5, -21.6]], A(.7), .7);
  const main = D.attribut === "epee" ? -1 : 1;                  // Tyr n'a plus que la main gauche : le loup Fenrir a dévoré l'autre
  trait([[-main * 5, -21.2], [-main * 7.6, -15], [-main * 6.6, -9.5]], A(.5), 1.1);
  trait([[main * 5, -21.2], [main * 8, -17], [main * 8.6, -14.6]], A(.55), 1.1);
  if (D.attribut !== "epee" || main === 1) { ctx.fillStyle = A(.8); rond(main * 8.6, -14.6, .9); }
  // la tête : une lueur, deux yeux plus brillants
  const gt = ctx.createRadialGradient(0, -26.8, .3, 0, -26.6, 4.2); gt.addColorStop(0, "rgba(255,255,255,.95)"); gt.addColorStop(.45, A(.75)); gt.addColorStop(1, A(.05));
  ctx.fillStyle = gt; ovale(0, -26.6, 3.3, 3.9);
  if (D.cheveux) for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { const ond = Math.sin(t / 14 + k + sg) * 1.2; trait([[sg * 2.4, -29 + k * .6], [sg * (3.8 + k * .4) + ond * .4, -23], [sg * (4.4 + k * .6) + ond, -15 + k]], k % 2 ? A(.45) : C(.35), .45); }
  if (D.barbe) for (let k = -2; k <= 2; k++) trait([[k * .6, -23.6], [k * .9 + Math.sin(t / 15 + k) * .3, -19.4 + Math.abs(k) * .5]], A(.55), .45);
  for (const sg of [-1, 1]) { const vif = D.borgne && sg > 0 ? .15 : 1; ctx.fillStyle = `rgba(255,255,255,${vif})`; ovale(sg * 1.2, -27, .55, .4); if (vif === 1) { ctx.fillStyle = C(.6); rond(sg * 1.2, -27, 1.1); } }
  // les coiffes
  if (D.chapeau) { ctx.fillStyle = B(.75); ovale(0, -29.6, 6.4, 1.2); ctx.beginPath(); ctx.moveTo(-3, -29.8); ctx.quadraticCurveTo(0, -36.5, 3, -29.8); ctx.closePath(); ctx.fill(); trait([[-6.4, -29.6], [6.4, -29.6]], A(.6), .3); }
  else if (D.casque) { ctx.fillStyle = A(.55); ctx.beginPath(); ctx.arc(0, -28.4, 3.5, Math.PI, 0); ctx.closePath(); ctx.fill(); trait([[-3.6, -28.4], [3.6, -28.4]], C(.8), .5); }
  // les attributs, en traits de lumière dorée
  const or = (a = .9) => `rgba(255,236,170,${a})`, hx = main * 8.6, hy = -14.6;
  ctx.save(); ctx.shadowColor = or(.9); ctx.shadowBlur = 3 * echelle;
  if (D.attribut === "rame") { trait([[hx + 2, -33], [hx - 1.6, 2]], or(), .7); poly([[hx - 1.6, 2], [hx - 3.2, -5], [hx - .4, -5.4]], or(.7)); }
  if (D.attribut === "baton") { trait([[hx, -34], [hx, 1]], or(), .7); rune(3, hx - 1.6, -40, 5, C(.95), .6); }
  if (D.attribut === "arc") { ctx.strokeStyle = or(); ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(hx - 5, hy, 9, -1.1, 1.1); ctx.stroke(); trait([[hx - 5 + 9 * Math.cos(-1.1), hy + 9 * Math.sin(-1.1)], [hx - 5 + 9 * Math.cos(1.1), hy + 9 * Math.sin(1.1)]], or(.6), .25); }
  if (D.attribut === "collier") { for (let k = -4; k <= 4; k++) { ctx.fillStyle = or(); rond(k * .8, -21.2 + (16 - k * k) * .12, .45); } for (let k = 0; k < 2; k++) { const u = ((t * .5 + k * 40) % 80) / 80; ctx.fillStyle = or(1 - u); ovale((k ? 1.2 : -1.2), -26 + u * 22, .4, .6); } }
  if (D.attribut === "epee") { trait([[hx, hy], [hx - .6, -36]], or(), .9); trait([[hx - 2.4, hy - 1.6], [hx + 2.2, hy - 1.8]], or(), .7); }
  if (D.attribut === "cor") { ctx.strokeStyle = or(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 5, hy - 6, hx + 2, -31); ctx.stroke(); ctx.fillStyle = or(.8); rond(hx + 2, -31, 1.1); }
  if (D.attribut === "harpe") { trait([[hx - 1, hy + 5], [hx, hy - 7], [hx + 5, hy - 5], [hx + 4, hy + 5], [hx - 1, hy + 5]], or(), .55); for (let k = 0; k < 4; k++) trait([[hx + .3 + k * 1, hy - 6 + k * .5], [hx + .3 + k * 1, hy + 4.6]], or(.5), .2); }
  if (D.attribut === "flamme") { const f = Math.sin(t / 3) * .6; ctx.fillStyle = or(.9); ctx.beginPath(); ctx.moveTo(hx - 1.4, hy - 1); ctx.quadraticCurveTo(hx - 1.6 + f, hy - 4, hx + f, hy - 7); ctx.quadraticCurveTo(hx + 1.8, hy - 3.6, hx + 1.4, hy - 1); ctx.fill(); ctx.fillStyle = C(.9); ovale(hx + f * .4, hy - 2.4, .6, 1.2); }
  if (D.attribut === "lance") { trait([[hx, -36], [hx, 1]], or(), .6); poly([[hx - 1.1, -35], [hx, -39], [hx + 1.1, -35]], or()); }
  ctx.restore();
  // les étincelles qui montent
  for (let k = 0; k < 9; k++) { const u = ((t * (.35 + bruit(k + ph) * .3) + k * 13) % 50) / 50; ctx.fillStyle = (k % 2 ? A : C)((1 - u) * .8); rond((bruit(k + ph * 3) - .5) * 16 + Math.sin(t / 10 + k) * 1.5, -4 - u * 38, .35 + (1 - u) * .35); }
  ctx.restore();
  ctx.restore();
}
// le corbeau d'Odin (Huginn, la Pensée) ; ailes : 0 (repliées) à 1 (battantes) ; dir : 1 regarde à droite
function corbeau(x, y, s, t, ailes = 0, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const bat = ailes > 0 ? Math.sin(t / 2.2) * ailes : 0, N1 = "#14151b", N2 = "#2c3040";
  const aile = (dx, coul) => { const h = -3.4 - 8 * bat; ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(-2 + dx, -3.8); ctx.quadraticCurveTo(-3 + dx, h - 1, -6.5 + dx, h + 1.5); ctx.quadraticCurveTo(-1 + dx, -1.6, 2 + dx, -3.2); ctx.closePath(); ctx.fill(); };
  if (ailes > 0) aile(1.2, N2);
  poly([[-3.4, -3], [-8.4, -1.6], [-8, .2], [-3, -1.4]], N1);
  ctx.fillStyle = N1; ovale(0, -3, 4.3, 2.6, -.18); rond(3.9, -5.4, 2.1);
  poly([[5.4, -6.1], [8.8, -5.2], [5.4, -4.5]], "#2e2e30");
  ctx.fillStyle = "#f2c94c"; rond(4.5, -5.9, .45); ctx.fillStyle = NOIR; rond(4.6, -5.9, .2);
  if (ailes > 0) aile(-.4, "#1f2230"); else { ctx.fillStyle = N2; ovale(-.8, -3.3, 3.3, 1.5, -.15); }
  trait([[-.2, -.6], [-.5, 1.6]], "#3a3a3a", .45); trait([[1, -.6], [1.1, 1.6]], "#3a3a3a", .45);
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

// ============================================================
//  LES NOUVEAUX VENUS DE LA SAGA
// ============================================================
// Muninn, le frère de Huginn (la Mémoire d'Odin… qui oublie tout) : plus gris, une plume ébouriffée, des points d'interrogation
function muninn(x, y, s, t, ailes = 0, dir = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const bat = ailes > 0 ? Math.sin(t / 2.4) * ailes : 0, N1 = "#3a3d48", N2 = "#555a68";
  if (ailes > 0) { ctx.fillStyle = N2; ctx.beginPath(); ctx.moveTo(-1, -3.8); ctx.quadraticCurveTo(-2, -12 - 6 * bat, -6, -8 - 8 * bat); ctx.quadraticCurveTo(0, -2, 2, -3.2); ctx.closePath(); ctx.fill(); }
  poly([[-3.4, -3], [-8, -1.2], [-7.4, .4], [-3, -1.4]], N1);
  ctx.fillStyle = N1; ovale(0, -3, 4.2, 2.7, -.1); rond(3.8, -5.6, 2.2);
  trait([[3, -7.6], [2.2, -9.6]], N2, .6); trait([[3.6, -7.7], [3.8, -9.8]], N2, .5); trait([[4.2, -7.6], [5.2, -9.2]], N2, .45);
  poly([[5.4, -6], [8.2, -5.8], [5.4, -4.8]], "#2e2e30");
  ctx.fillStyle = "#fff"; rond(4.5, -6, .75); ctx.fillStyle = NOIR; rond(4.5 + Math.sin(t / 14) * .3, -6 + Math.cos(t / 11) * .3, .35);
  if (!ailes) { ctx.fillStyle = N2; ovale(-.8, -3.3, 3.3, 1.5, -.15); }
  trait([[-.2, -.6], [-.5, 1.6]], "#3a3a3a", .45); trait([[1, -.6], [1.1, 1.6]], "#3a3a3a", .45);
  ctx.restore();
  // les points d'interrogation qui flottent au-dessus de sa tête
  for (let k = 0; k < 2; k++) { const u = ((t * .7 + k * 30) % 60) / 60; ctx.globalAlpha = 1 - u; texte("?", x + (k ? 3 : -2) * s, y - 10 * s - u * 8, { taille: 3.4 * s, couleur: "#fff4c0", contour: "#3a3d48" }); }
  ctx.globalAlpha = 1;
}
// Jörmungandr, le serpent du monde, vu de côté : sa tête qui sort de l'eau (ou de la neige) ; bonnet : un bonnet de Noël
function teteSerpent(x, y, s, t, { bonnet = false, ouvert = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const o = Math.sin(t / 30) * 1.2, g = ctx.createLinearGradient(-6, -26, 6, 0); g.addColorStop(0, "#5fae6a"); g.addColorStop(1, "#1f5a3a");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-8 + o, -14, -2 + o, -22); ctx.lineTo(5 + o, -22); ctx.quadraticCurveTo(3 + o, -12, 6, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c8d880"; for (let k = 0; k < 5; k++) ovale(2.4 + o * (k / 5), -3 - k * 3.6, 1.6, .8);
  ctx.fillStyle = "#2f7a48"; ctx.beginPath(); ctx.ellipse(o + 2, -25, 8, 5, -.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3f9a5a"; ctx.beginPath(); ctx.moveTo(o + 6, -27); ctx.lineTo(o + 15, -25 - ouvert); ctx.lineTo(o + 15, -22 + ouvert); ctx.lineTo(o + 6, -21); ctx.closePath(); ctx.fill();
  if (ouvert > 0) { ctx.fillStyle = "#7a1a2a"; poly([[o + 7, -24], [o + 15, -25 + ouvert * .4], [o + 15, -22.6 - ouvert * .4]], "#7a1a2a"); }
  ctx.fillStyle = "#ffe066"; ovale(o + 4, -27.4, 2, 1.6); ctx.fillStyle = NOIR; ovale(o + 4.4, -27.4, .45, 1.3);
  trait([[o + 14, -23.6], [o + 16.6, -23.8], [o + 17.6, -22.6]], "#c0303a", .4);
  for (const dx of [-4, -1, 2]) poly([[o + dx, -29], [o + dx + 1.4, -33], [o + dx + 2.4, -28.6]], "#1f5a3a");
  if (bonnet) { poly([[o - 4, -29.4], [o + 6, -30.6], [o - 6, -40]], "#c8302e"); ctx.fillStyle = "#fff"; ctx.fillRect(o - 5, -30.8, 12, 2); rond(o - 6.4, -40.4, 1.6); }
  ctx.restore();
}
// des anneaux du serpent qui ondulent à la surface (x0..x1, au niveau y)
function anneauxSerpent(x0, x1, y, t, s = 1) {
  for (let x = x0; x < x1; x += 22 * s) {
    const h = (6 + 2 * Math.sin(t / 20 + x)) * s;
    ctx.fillStyle = "#2f7a48"; ctx.beginPath(); ctx.ellipse(x, y, 7 * s, h, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#5fae6a"; ctx.beginPath(); ctx.ellipse(x, y - h + 1.2 * s, 3 * s, 1 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
}
// un bonhomme de neige (tombe : 0 debout, 1 écroulé)
function bonhommeNeige(x, base, s, t, tombe = 0, { bonnet = "#2f5d86" } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  if (tombe > 0) { ctx.fillStyle = "rgba(255,255,255,.95)"; ovale(0, -1.5, 6 + tombe * 2, 2.6); ctx.fillStyle = "#f4f8fb"; rond(-3 + tombe * 6, -2.4, 2.2); ctx.fillStyle = "#e88a2a"; poly([[-3 + tombe * 6, -3], [-1 + tombe * 6, -2.4], [-3 + tombe * 6, -1.8]], "#e88a2a"); ctx.globalAlpha = 1 - tombe; }
  ctx.fillStyle = "#f4f8fb"; rond(0, -4, 4.4); rond(0, -10.4, 3.2); rond(0, -15, 2.4);
  ctx.fillStyle = "rgba(150,180,210,.35)"; ovale(1.6, -3, 2.4, 3); ovale(1.2, -9.8, 1.6, 2.2);
  ctx.fillStyle = NOIR; rond(-.8, -15.4, .35); rond(.8, -15.4, .35); rond(0, -10.8, .35); rond(0, -9.4, .35);
  poly([[0, -14.8], [3, -14.3], [0, -13.9]], "#e88a2a");
  trait([[-3, -10.6], [-6, -12.6]], BOIS_F, .5); trait([[3, -10.6], [6, -12.2]], BOIS_F, .5);
  poly([[-2.4, -16.4], [2.4, -16.4], [.6, -20.4]], bonnet); ctx.fillStyle = "#fff"; rond(.8, -20.6, .7);
  ctx.globalAlpha = 1; ctx.restore();
}
// une luge de bois (x = milieu, bas = le dessous des patins)
function luge(x, bas, s) {
  ctx.save(); ctx.translate(x, bas); ctx.scale(s, s);
  trait([[-8, 0], [6, 0], [8.4, -1.4], [8.6, -3.4]], "#8a5a2a", .8);
  ctx.fillStyle = BOIS_C; ctx.fillRect(-7.6, -3.2, 14, 1.6); ctx.fillStyle = ROUGE; ctx.fillRect(-7.6, -1.9, 14, .5);
  for (const dx of [-5, 3]) trait([[dx, -1.6], [dx, 0]], "#6a4526", .6);
  ctx.restore();
}
// Hrímþurs, le géant du givre : peau bleue, barbe de glaçons, fourrure (x = milieu, bas = le sol ; recul : penché en arrière)
function geantGivre(x, bas, s, t, { recul = 0, assis = 0, rire = 0 } = {}) {
  ctx.save(); ctx.translate(x, bas); ctx.scale(s, s); ctx.rotate(recul * .25 + assis * .4);
  ctx.translate(0, assis * 10);
  const peau = "#8fb8d8", sombre = "#5a86aa";
  // les jambes et la fourrure
  ctx.fillStyle = sombre; ctx.fillRect(-9, -22, 7, 22 - assis * 8); ctx.fillRect(2, -22, 7, 22 - assis * 8);
  ctx.fillStyle = "#e8e4d8"; ctx.fillRect(-11, -4 + assis * -8, 9, 4); ctx.fillRect(1, -4 + assis * -8, 9, 4);
  ctx.fillStyle = "#7a5a3a"; poly([[-12, -32], [12, -32], [13, -18], [6, -20], [0, -16], [-6, -20], [-13, -18]], "#7a5a3a");
  // le torse
  const g = ctx.createLinearGradient(-14, -70, 14, -30); g.addColorStop(0, "#b8d8f0"); g.addColorStop(1, sombre);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-14, -32); ctx.quadraticCurveTo(-18, -60, -8, -68); ctx.lineTo(8, -68); ctx.quadraticCurveTo(18, -60, 14, -32); ctx.closePath(); ctx.fill();
  // les bras (vers la corde, à gauche)
  trait([[-10, -58], [-22, -48], [-30, -44]], peau, 5); ctx.fillStyle = peau; rond(-31, -44, 3.2);
  // la tête
  ctx.fillStyle = peau; ovale(0, -76, 9, 10);
  ctx.fillStyle = "#e8f6ff"; for (let k = -6; k <= 6; k += 2) poly([[k - 1.2, -72], [k + 1.2, -72], [k, -58 - Math.abs(k) * .6 + Math.sin(t / 15 + k) * .4]], "#e8f6ff");
  ctx.fillStyle = "#e8f6ff"; ovale(-3.4, -79, 2.6, 1); ovale(3.4, -79, 2.6, 1);
  ctx.fillStyle = "#1a3a5a"; rond(-3.4, -77.4, 1.1); rond(3.4, -77.4, 1.1);
  if (rire) { ctx.fillStyle = "#2a1a2a"; ovale(0, -72.4, 3.6, 1.6 + rire); }
  else trait([[-3, -72.4], [3, -72.8]], "#1a3a5a", .8);
  for (let k = 0; k < 7; k++) poly([[-8 + k * 2.6, -84], [-6.6 + k * 2.6, -92 - (k % 2) * 3], [-5.4 + k * 2.6, -84]], "#d8eefc");
  ctx.restore();
}
// le sapin de Jól : décoré d'une boule ou d'une bougie par bonne réponse (n), l'étoile au sommet
function sapinJol(x, base, h, t, n = 0, etoile = 0) {
  ctx.fillStyle = "#4a2e17"; ctx.fillRect(x - 3, base - 10, 6, 10);
  for (let k = 0; k < 5; k++) { const y = base - 8 - k * h * .18, w = h * (.48 - k * .085); poly([[x - w, y], [x, y - h * .3], [x + w, y]], k % 2 ? "#1f5a3a" : "#24683f"); poly([[x - w * .7, y - h * .1], [x, y - h * .3], [x + w * .5, y - h * .12]], "rgba(240,246,250,.75)"); }
  const BOULES = [[-14, 20, ROUGE], [12, 26, OR], [-6, 40, BLEU], [10, 48, ROUGE], [-10, 60, OR], [4, 70, BLEU], [-2, 32, OR], [14, 62, ROUGE]];
  BOULES.slice(0, n * 2).forEach(([dx, dy, c], k) => { ctx.fillStyle = c; rond(x + dx * h / 90, base - dy * h / 90, 2.2); ctx.fillStyle = `rgba(255,250,220,${.5 + .4 * Math.sin(t / 6 + k)})`; rond(x + dx * h / 90 - .6, base - dy * h / 90 - .6, .7); });
  if (n) { ctx.strokeStyle = `rgba(255,220,120,${.5 + .2 * Math.sin(t / 8)})`; ctx.lineWidth = .6; ctx.setLineDash([1, 2]); for (let k = 0; k < Math.min(4, n); k++) { const y = base - 20 - k * h * .17; ctx.beginPath(); ctx.moveTo(x - h * (.36 - k * .07), y); ctx.quadraticCurveTo(x, y + 4, x + h * (.36 - k * .07), y - 5); ctx.stroke(); } ctx.setLineDash([]); }
  // l'étoile
  const ey = base - 8 - h * .9 - 2, r = 4 + etoile * 1.5;
  if (etoile) { const g = ctx.createRadialGradient(x, ey, 1, x, ey, 20 * etoile + 4); g.addColorStop(0, `rgba(255,230,140,${.7 * etoile})`); g.addColorStop(1, "rgba(255,230,140,0)"); ctx.fillStyle = g; rond(x, ey, 20 * etoile + 4); }
  ctx.fillStyle = etoile ? "#ffe680" : "#9a8a5a"; ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, ey + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
}
// une bougie (allumée ou non)
function bougie(x, base, h, allumee, t) {
  ctx.fillStyle = "#efe2c0"; ctx.fillRect(x - 1.2, base - h, 2.4, h);
  if (allumee) { const g = ctx.createRadialGradient(x, base - h - 2, .5, x, base - h - 2, 8); g.addColorStop(0, "rgba(255,200,100,.6)"); g.addColorStop(1, "rgba(255,200,100,0)"); ctx.fillStyle = g; rond(x, base - h - 2, 8); ctx.fillStyle = "#ffcc55"; ovale(x, base - h - 1.6 + Math.sin(t / 3) * .2, .9, 1.8); }
}

// ============================================================
//  LES IDOLES DE BOIS SCULPTÉ : le jour, les dieux parlent à travers elles (leurs yeux s'allument)
//  o : { dieu (njord, skadi, freyja, tyr), parle (0 à 1), neige (givre sur la tête) }
// ============================================================
const IDOLES = {
  njord:  { lueur: "120,225,255", peinture: "rgba(40,90,150,.45)", barbe: true, motif: "vagues", attribut: "rame" },
  skadi:  { lueur: "200,235,255", peinture: "rgba(220,235,250,.4)", tresses: true, motif: "flocons", attribut: "arc" },
  freyja: { lueur: "255,200,120", peinture: "rgba(170,40,30,.42)", tresses: true, motif: "entrelacs", attribut: "collier" },
  tyr:    { lueur: "255,150,90", peinture: "rgba(150,30,20,.5)", barbe: true, casque: true, motif: "entrelacs", attribut: "epee" }
};
function bandeSculptee(y0, y1, w, motif) {
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, y0, w, y1 - y0); ctx.clip();
  const ym = (y0 + y1) / 2, a = (y1 - y0) * .36;
  if (motif === "vagues") for (let u = -w / 2 - 2; u < w / 2; u += 2.6) { ctx.strokeStyle = "rgba(20,10,4,.7)"; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(u, ym + a * .3, a * .9, Math.PI, Math.PI * 1.9); ctx.stroke(); }
  else if (motif === "flocons") for (let u = -w / 2 + 1.6; u < w / 2; u += 3.2) for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3; trait([[u - Math.cos(an) * a, ym - Math.sin(an) * a], [u + Math.cos(an) * a, ym + Math.sin(an) * a]], "rgba(20,10,4,.65)", .4); }
  else for (const ph of [0, Math.PI]) { ctx.strokeStyle = "rgba(20,10,4,.7)"; ctx.lineWidth = 1.1; ctx.beginPath(); for (let u = -w / 2; u <= w / 2; u += .5) { const y = ym + Math.sin(u * 1.2 + ph) * a; u === -w / 2 ? ctx.moveTo(u, y) : ctx.lineTo(u, y); } ctx.stroke(); ctx.strokeStyle = "rgba(200,150,90,.4)"; ctx.lineWidth = .35; ctx.stroke(); }
  ctx.restore();
  trait([[-w / 2, y0], [w / 2, y0]], "rgba(20,10,4,.6)", .5); trait([[-w / 2, y1], [w / 2, y1]], "rgba(20,10,4,.6)", .5);
}
function idoleBois(x, base, s, t, o = {}) {
  const I = IDOLES[o.dieu] || IDOLES.njord, parle = o.parle ?? 0, w = 10, H2 = 46, fy = -38;
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(2, .5, 10, 2);
  // le poteau : bois sombre, veiné, plus étroit en haut ; les fentes, la mousse au pied
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + .6, -H2 + 5); ctx.quadraticCurveTo(0, -H2 - 2, w / 2 - .6, -H2 + 5); ctx.lineTo(w / 2, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#2a180c"); g.addColorStop(.35, "#6a4426"); g.addColorStop(.6, "#5a381e"); g.addColorStop(1, "#24140a");
  ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
  for (let k = 0; k < 16; k++) { const u = -w / 2 + k * w / 16 + Math.sin(k) * .3; trait([[u, 0], [u + Math.sin(k * 3) * .4, -H2]], k % 3 ? "rgba(0,0,0,.18)" : "rgba(255,220,170,.08)", .3); }
  trait([[-1.2, -2], [-1.6, -9], [-1, -14]], "rgba(0,0,0,.5)", .5); trait([[2.4, -16], [2.1, -22]], "rgba(0,0,0,.45)", .4);
  for (let k = 0; k < 8; k++) { ctx.fillStyle = o.neige ? "rgba(240,246,250,.8)" : k % 2 ? "rgba(90,120,50,.75)" : "rgba(130,150,70,.6)"; ovale(-w / 2 + bruit(k) * w, -bruit(k + 3) * 6, 1.4 + bruit(k + 1), .8); }
  // la peinture d'autrefois, presque effacée
  ctx.fillStyle = I.peinture; ovale(-2.6, fy + 3, 1.8, 2.6); ovale(3, fy + 2.4, 1.3, 2.2); ctx.fillRect(-w / 2, -24, w, 1.2); ctx.fillRect(-w / 2, -14, w, .9);
  ctx.restore();
  // les bandes sculptées
  bandeSculptee(-11, -6, w - .6, I.motif); bandeSculptee(-31, -27.2, w - 1, I.motif);
  // les bras en bas-relief, et l'attribut du dieu
  ctx.strokeStyle = "rgba(20,10,4,.65)"; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-4.4, -26); ctx.quadraticCurveTo(-5, -20, -1.6, -18.4); if (I.attribut !== "epee") { ctx.moveTo(4.4, -26); ctx.quadraticCurveTo(5, -20, 1.6, -18.4); } ctx.stroke();
  if (I.attribut === "rame") { trait([[3.4, -25], [-2.6, -13]], "#8a5a30", .9); poly([[-2.6, -13], [-4, -10], [-1.2, -11.4]], "#8a5a30"); }
  if (I.attribut === "arc") { ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(-1, -20, 4.6, -.9, .9); ctx.stroke(); trait([[-1 + 4.6 * Math.cos(-.9), -20 + 4.6 * Math.sin(-.9)], [-1 + 4.6 * Math.cos(.9), -20 + 4.6 * Math.sin(.9)]], "rgba(220,200,160,.7)", .25); }
  if (I.attribut === "collier") for (let k = -3; k <= 3; k++) { ctx.fillStyle = `rgba(230,180,70,${.8 + .2 * Math.sin(t / 7 + k)})`; rond(k * .95, -32 + (9 - k * k) * .14, .55); }
  if (I.attribut === "epee") { trait([[0, -24.6], [0, -10]], "#9aa2a8", .9); trait([[-2, -24], [2, -24]], "#6a5a3a", .8); ctx.fillStyle = "#6a5a3a"; rond(0, -25.4, .7); }
  // le visage : arcade, grands yeux en amande (qui s'allument quand le dieu parle), long nez
  trait([[-4.2, fy - 2.4], [-1, fy - 1.6], [0, fy - 2.6], [1, fy - 1.6], [4.2, fy - 2.4]], "rgba(20,10,4,.8)", .8);
  for (const sg of [-1, 1]) {
    ctx.fillStyle = "#1a0e06"; ovale(sg * 2.1, fy - .2, 1.6, .8);
    const p = (.25 + .75 * parle) * (.75 + .25 * Math.sin(t / 8));
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const ge = ctx.createRadialGradient(sg * 2.1, fy - .2, 0, sg * 2.1, fy - .2, 2.5 + 2.5 * parle); ge.addColorStop(0, `rgba(${I.lueur},${.9 * p})`); ge.addColorStop(1, `rgba(${I.lueur},0)`); ctx.fillStyle = ge; rond(sg * 2.1, fy - .2, 2.5 + 2.5 * parle); ctx.restore();
    ctx.fillStyle = `rgba(${I.lueur},${p})`; ovale(sg * 2.1, fy - .2, .8, .35);
  }
  trait([[0, fy - 1.4], [-.4, fy + 3.2], [.6, fy + 3.6]], "rgba(20,10,4,.75)", .6);
  if (I.barbe) { ctx.strokeStyle = "rgba(20,10,4,.75)"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-3.4, fy + 6); ctx.quadraticCurveTo(-2, fy + 4.2, 0, fy + 4.6); ctx.quadraticCurveTo(2, fy + 4.2, 3.4, fy + 6); ctx.stroke(); for (let k = -3; k <= 3; k++) trait([[k * .9, fy + 5.6], [k * 1.1, fy + 10]], "rgba(20,10,4,.55)", .4); }
  else { trait([[-1, fy + 5.4], [0, fy + 5.8], [1, fy + 5.4]], "rgba(20,10,4,.7)", .45); }
  if (I.tresses) for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { const y = fy + 1 + k * 2.4; trait([[sg * 4.2, y], [sg * 3.6, y + 1.2], [sg * 4.2, y + 2.4]], "rgba(20,10,4,.6)", .45); }
  // la coiffe : un bonnet cerclé, ou le casque de Tyr
  if (I.casque) { ctx.fillStyle = "rgba(20,10,4,.35)"; ctx.beginPath(); ctx.arc(0, fy - 3.4, 4.6, Math.PI, 0); ctx.closePath(); ctx.fill(); trait([[0, fy - 8], [0, fy - 3.4]], "rgba(20,10,4,.7)", .6); }
  trait([[-4.6, fy - 4], [4.6, fy - 4]], "rgba(20,10,4,.7)", .9); trait([[-4.6, fy - 3.2], [4.6, fy - 3.2]], "rgba(200,150,90,.35)", .3);
  if (o.neige) { ctx.fillStyle = "rgba(245,249,252,.95)"; ovale(0, -H2 + 1, 4.6, 1.6); ovale(-2, -H2 + 2.4, 2, .8); ovale(-w / 2 + .6, -20, 1.2, .5); ovale(w / 2 - .6, -28, 1, .45); }
  // les offrandes au pied : un bol, des pièces
  ctx.fillStyle = "#5a4a3a"; ovale(-8, -1, 2.6, 1.2); ctx.fillStyle = "#3a2a1a"; ovale(-8, -1.6, 2.2, .6);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(230,190,90,${.7 + .3 * Math.sin(t / 6 + k)})`; rond(-6 + k * 1.4, -.4, .45); }
  ctx.restore();
}
