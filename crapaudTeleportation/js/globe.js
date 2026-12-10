// ============================================================
//  Téléportation — LE GLOBE (au fond du vortex)
//  Une carte plate (équirectangulaire) est peinte une fois : océans, pays, frontières, quadrillage tous les 15°,
//  l'équateur et le méridien de Greenwich en or. Le globe est rendu pixel par pixel (projection orthographique),
//  puis les étiquettes des coordonnées sont posées par-dessus. On le fait tourner en le faisant glisser.
// ============================================================
const RAD = Math.PI / 180;
const CARTE_L = 1440, CARTE_H = 720;          // 4 pixels par degré
let carte = null, carteData = null;
const cartesData = { simple: null, grille: null };
const avecCoordonnees = () => partie.mode === "coordonnees";     // RÈGLE : latitude et longitude affichées seulement dans ce mode

// ---------- les pays : un clic tombe-t-il dedans ? (règle pair-impair, sur tous les anneaux du pays) ----------
const PAYS_PAR_ID = {};
for (const p of PAYS_MONDE) PAYS_PAR_ID[p.id] = p;
function dansAnneau(a, lon, lat) {
  let dedans = false;
  for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) {
    const xi = a[i], yi = a[i + 1], xj = a[j], yj = a[j + 1];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}
function dansPays(id, lon, lat) {
  const p = PAYS_PAR_ID[id]; if (!p) return false;
  let dedans = false;
  for (const a of p.a) if (dansAnneau(a, lon, lat)) dedans = !dedans;
  return dedans;
}
function paysSous(lon, lat) { for (const p of PAYS_MONDE) if (dansPays(p.id, lon, lat)) return p; return null; }

// ---------- la carte plate, peinte une fois ----------
function peindreCarte() {
  carte = document.createElement("canvas"); carte.width = CARTE_L; carte.height = CARTE_H;
  const c = carte.getContext("2d");
  const X = lon => (lon + 180) / 360 * CARTE_L, Y = lat => (90 - lat) / 180 * CARTE_H;
  const g = c.createLinearGradient(0, 0, 0, CARTE_H); g.addColorStop(0, "#1d4f78"); g.addColorStop(.5, "#2b6f9e"); g.addColorStop(1, "#1d4f78");
  c.fillStyle = g; c.fillRect(0, 0, CARTE_L, CARTE_H);
  const teintes = ["#c9b77a", "#b7c27a", "#d1a56c", "#a9b98a", "#cdbf8e", "#bfa77c", "#b3b06e"];
  PAYS_MONDE.forEach((p, k) => {
    c.fillStyle = p.id === "010" ? "#eef3f6" : teintes[k % teintes.length];
    c.beginPath();
    for (const a of p.a) {
      // un anneau qui chevauche la ligne de changement de date (Fidji, Russie…) : on le « déplie », puis on le dessine deux fois
      let saute = false;
      for (let i = 2; i < a.length; i += 2) if (Math.abs(a[i] - a[i - 2]) > 180) saute = true;
      const lon = i => saute && a[i] < 0 ? a[i] + 360 : a[i];
      for (const dec of saute ? [0, -360] : [0]) { for (let i = 0; i < a.length; i += 2) i ? c.lineTo(X(lon(i) + dec), Y(a[i + 1])) : c.moveTo(X(lon(i) + dec), Y(a[i + 1])); c.closePath(); }
    }
    c.fill("evenodd");
    c.strokeStyle = "rgba(60,40,20,.55)"; c.lineWidth = 1.2; c.stroke();
  });
  // la carte sans coordonnées (modes nom, drapeau, monument), puis on ajoute le quadrillage pour le mode coordonnées
  cartesData.simple = new Uint32Array(c.getImageData(0, 0, CARTE_L, CARTE_H).data.buffer.slice(0));
  // le quadrillage tous les 15°
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.4;
  for (let lon = -180; lon <= 180; lon += 15) { c.beginPath(); c.moveTo(X(lon), 0); c.lineTo(X(lon), CARTE_H); c.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { c.beginPath(); c.moveTo(0, Y(lat)); c.lineTo(CARTE_L, Y(lat)); c.stroke(); }
  // l'équateur et Greenwich
  c.strokeStyle = "#f2c14e"; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(CARTE_L, Y(0)); c.stroke();
  c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0), CARTE_H); c.stroke();
  cartesData.grille = new Uint32Array(c.getImageData(0, 0, CARTE_L, CARTE_H).data.buffer);
}

// ---------- l'état du globe ----------
const globe = { lon0: 0, lat0: 20, R: 58, cx: L / 2, cy: 90, image: null, cle: "", survol: null, eclat: null };

// projection : (lon, lat) → écran ; visible si z > 0
function projeter(lon, lat) {
  const l = (lon - globe.lon0) * RAD, p = lat * RAD, p0 = globe.lat0 * RAD;
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  return [globe.cx + x * globe.R, globe.cy - y * globe.R, z];
}
// l'inverse : écran → (lon, lat), ou null hors du globe
function deprojeter(sx, sy) {
  const x = (sx - globe.cx) / globe.R, y = -(sy - globe.cy) / globe.R, r = Math.hypot(x, y);
  if (r > 1) return null;
  const c = Math.asin(r), p0 = globe.lat0 * RAD;
  if (r < 1e-9) return [globe.lon0, globe.lat0];
  const lat = Math.asin(Math.cos(c) * Math.sin(p0) + y * Math.sin(c) * Math.cos(p0) / r);
  const lon = globe.lon0 * RAD + Math.atan2(x * Math.sin(c), r * Math.cos(c) * Math.cos(p0) - y * Math.sin(c) * Math.sin(p0));
  let L2 = lon / RAD; L2 = ((L2 + 540) % 360) - 180;
  return [L2, lat / RAD];
}

// le rendu pixel par pixel, gardé tant que le globe ne bouge pas
function imageGlobe() {
  if (!carte) peindreCarte();
  const D = Math.max(8, Math.round(2 * globe.R * echelle)), cle = `${globe.lon0.toFixed(2)},${globe.lat0.toFixed(2)},${D},${avecCoordonnees()}`;
  carteData = avecCoordonnees() ? cartesData.grille : cartesData.simple;
  if (globe.cle === cle && globe.image) return globe.image;
  const img = globe.image && globe.image.width === D ? globe.image : document.createElement("canvas");
  img.width = D; img.height = D;
  const c = img.getContext("2d"), data = c.createImageData(D, D), sortie = new Uint32Array(data.data.buffer);
  const p0 = globe.lat0 * RAD, sp0 = Math.sin(p0), cp0 = Math.cos(p0), l0 = globe.lon0 * RAD, r0 = D / 2;
  for (let j = 0; j < D; j++) {
    const y = -(j + .5 - r0) / r0;
    for (let i = 0; i < D; i++) {
      const x = (i + .5 - r0) / r0, r2 = x * x + y * y;
      if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2);
      // le point de la sphère, puis on tourne vers (lon, lat)
      const lat = Math.asin(z * sp0 + y * cp0), lon = l0 + Math.atan2(x, z * cp0 - y * sp0);
      let u = ((lon / RAD + 180) % 360 + 360) % 360 / 360 * CARTE_L, v = (90 - lat / RAD) / 180 * CARTE_H;
      const px = carteData[Math.min(CARTE_H - 1, v | 0) * CARTE_L + (Math.min(CARTE_L - 1, u | 0))];
      // un peu d'ombre sur le bord (la sphère)
      const k = .55 + .45 * Math.pow(z, .6);
      const rr = (px & 255) * k, gg = ((px >> 8) & 255) * k, bb = ((px >> 16) & 255) * k;
      sortie[j * D + i] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
    }
  }
  c.putImageData(data, 0, 0);
  globe.image = img; globe.cle = cle;
  return img;
}

// ---------- dessiner le globe (alpha : pour l'apparition) ----------
function dessinerGlobe(t, alpha = 1, { indice = null, sansEtiquettes = false } = {}) {
  if (alpha <= 0) return;
  const { cx, cy, R } = globe;
  ctx.save(); ctx.globalAlpha = alpha;
  const img = imageGlobe();
  ctx.drawImage(img, cx - R, cy - R, 2 * R, 2 * R);
  // l'atmosphère
  ctx.strokeStyle = "rgba(170,230,255,.7)"; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  // les étiquettes des coordonnées : les parallèles le long du méridien central, les méridiens le long de l'équateur
  if (!sansEtiquettes && avecCoordonnees()) {
  const lonRef = Math.round(globe.lon0 / 15) * 15 + 7.5, latRef = Math.max(-30, Math.min(30, Math.round(globe.lat0 / 15) * 15)) - 7.5;   // jamais près des pôles, où les méridiens se serrent
  for (let lat = -75; lat <= 75; lat += 15) {
    const [x, y, z] = projeter(lonRef, lat);
    if (z > .35) texte(lat === 0 ? "0°" : `${Math.abs(lat)}° ${lat > 0 ? "N" : "S"}`, x, y, { taille: 3.4, couleur: lat === 0 ? "#ffe39a" : "#ffffff", contour: "rgba(10,30,50,.85)", police: "system-ui, sans-serif" });
  }
  for (let lon = -180; lon < 180; lon += 15) {
    const [x, y, z] = projeter(lon, latRef);
    if (z > .35) texte(lon === 0 ? "0°" : `${Math.abs(lon)}° ${lon > 0 ? "E" : "O"}`, x, y, { taille: 3.4, couleur: lon === 0 ? "#ffe39a" : "#ffffff", contour: "rgba(10,30,50,.85)", police: "system-ui, sans-serif" });
  }
  }
  // un pays qui s'allume (la bonne réponse, montrée après deux erreurs)
  if (globe.eclat) dessinerPaysAllume(globe.eclat, t);
  // l'indice : une zone autour de la destination
  if (indice) {
    const [x, y, z] = projeter(indice.lon, indice.lat);
    if (z > 0) { ctx.strokeStyle = `rgba(255,230,120,${.6 + .3 * Math.sin(t / 5)})`; ctx.setLineDash([2, 1.5]); ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  }
  // les coordonnées sous la souris
  // RÈGLE : pas de lecture fine des coordonnées sous la souris ; on les lit sur le quadrillage (tous les 15°)
  ctx.restore();
}
function dessinerPaysAllume(id, t) {
  const p = PAYS_PAR_ID[id]; if (!p) return;
  ctx.save(); ctx.fillStyle = `rgba(255,215,90,${.55 + .3 * Math.sin(t / 4)})`; ctx.strokeStyle = "#fff3c0"; ctx.lineWidth = .6;
  ctx.beginPath();
  for (const a of p.a) {
    let premier = true;
    for (let i = 0; i < a.length; i += 2) { const [x, y, z] = projeter(a[i], a[i + 1]); if (z < 0) { premier = true; continue; } premier ? ctx.moveTo(x, y) : ctx.lineTo(x, y); premier = false; }
    ctx.closePath();
  }
  ctx.fill("evenodd"); ctx.stroke(); ctx.restore();
}

// ---------- tourner le globe vers un point (animation) ----------
function viserGlobe(lon, lat, u) {
  let d = ((lon - globe.lon0 + 540) % 360) - 180;
  globe.lon0 += d * u; globe.lat0 += (Math.max(-60, Math.min(60, lat)) - globe.lat0) * u;
}
