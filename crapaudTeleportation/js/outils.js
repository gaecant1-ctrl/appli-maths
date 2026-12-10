// ============================================================
//  Téléportation — LES OUTILS DE DESSIN
//  Un monde de 320 × 180 (16:9). Les outils viennent du crapaud viking ; le crapaud d'or est le même
//  que dans les autres jeux, sans casque ni écharpe.
// ============================================================
const L = 320, H = 180;
const NOIR = "#16130f", OR = "#d9a441", OR_C = "#f3d48c", BLANC = "#fbf6ec";
const cv = document.getElementById("jeu");
let ctx = cv.getContext("2d");
let echelle = 1;
const $ = id => document.getElementById(id);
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
const lueurAdd = (x, y, r, coul, a) => { if (r <= .5) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, .5, x, y, r); g.addColorStop(0, `rgba(${coul},${a})`); g.addColorStop(1, `rgba(${coul},0)`); ctx.fillStyle = g; rond(x, y, r); ctx.restore(); };
const hasard = n => Math.floor(Math.random() * n);
const entier = (a, b) => a + hasard(b - a + 1);
const choisir = t => t[hasard(t.length)];
const melanger = t => { t = [...t]; for (let k = t.length - 1; k > 0; k--) { const j = hasard(k + 1); [t[k], t[j]] = [t[j], t[k]]; } return t; };
const nb = x => String(Math.round(x * 1000) / 1000).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const fr = s => String(s).replace(/ ([?!:;»])/g, " $1").replace(/« /g, "« ");

// ---------- LE CRAPAUD D'OR ----------
// c : { x, y (coin haut gauche de la boîte 12 × 10), dir (1 ou -1), auSol, vx, vy }
const HW = 12, HH = 10;
function dessinerCrapaud(c, t) {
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
  ctx.restore();
}
