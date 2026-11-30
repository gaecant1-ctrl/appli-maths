// ============================================================
//  Le crapaud et le corbeau d'Odin — LE RAID DU CRAPAUD : le jeu de Tyr, sur sa table de pierre. La carte (une figure
//  GeoGebra, sans quadrillage) est un plateau de jeu : le crapaud est le pion, et l'on mesure SON parcours sur la table,
//  en cm : chaque distance (au mm près) s'écrit sur la table quand le pion l'a parcourue ; on les additionne.
//  Raid 1 : trois trajets (halle → A → B → halle) ; raid 2 : quatre trajets. On mesure chaque saut et on additionne.
//  Le camp d'hiver : un plan, sur la table aussi ; la palissade est rectiforme (tous ses angles sont droits) : son
//  périmètre est celui du rectangle qui l'entoure, deux mesures suffisent.
//  Les coordonnées ci-dessous sont des « unités de dessin » ; sur la table, 1 unité = CM cm.
//  Si GeoGebra ne se charge pas (pas de connexion), la même carte est dessinée dans le jeu, avec les longueurs écrites.
// ============================================================
const CM = .2;                                              // la table : 200 × 140 unités = 40 cm × 28 cm
const G = (x, y) => `(${+(x * CM).toFixed(3)},${+(y * CM).toFixed(3)})`;      // un point, dans GeoGebra (en cm)
const enCm = v => Math.round(v * CM * 10) / 10;             // une longueur, au mm près
const cmTxt = v => String(v).replace(".", ",");
const KM = .5;                                               // la carte de Tyr : 200 × 140 unités = 100 km × 70 km
const enKm = v => Math.round(v * KM * 10) / 10;            // une distance, au dixième de km
const CARTE = { x0: 0, x1: 200, y0: 0, y1: 140 };          // en unités de dessin
const MAISON = [42, 22];                                    // la halle de Tyr, sur la côte de sa terre
const TERRES = [];                                          // plus de côtes ni de mer : la table, simplement
// les sites où l'on fait escale : sur la côte (au bord d'une terre, côté mer)
const SITES = [
  { nom: "Monastère", p: [30, 111] }, { nom: "Abbaye", p: [45, 122] }, { nom: "Village des pêcheurs", p: [13, 102] },
  { nom: "Port franc", p: [183, 53] }, { nom: "Comptoir", p: [160, 21] }, { nom: "Village franc", p: [172, 38] },
  { nom: "Dorestad", p: [156, 126] }, { nom: "Marché frison", p: [176, 112] }, { nom: "Île aux phoques", p: [120, 123] }
];
// ---------- la géométrie ----------
const dans = ([x, y], pts) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
function trajetEnMer(a, b) {             // le trajet ne traverse aucune terre (on ignore les 3 km près des deux bouts)
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 1.5);
  for (let k = 1; k < n; k++) { const u = k / n; if (u * d < 3 || (1 - u) * d < 3) continue; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (TERRES.some(T => dans(p, T.pts))) return false; }
  return true;
}
const longueur = ([x1, y1], [x2, y2]) => Math.hypot(x2 - x1, y2 - y1);
// ---------- les raids : la halle, puis des sites rangés autour d'elle (le parcours ne se croise pas) ----------
// des points au hasard sur la table (ni côte ni mer : une carte pour le crapaud), rangés autour de leur centre : le parcours ne se croise pas
function raidMer(n) {
  const alea = () => [entier(18, 182), entier(16, 124)];
  for (let essai = 0; essai < 2000; essai++) {
    const pts = Array.from({ length: n + 1 }, alea);
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, dep = pts[0];
    pts.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
    while (pts[0] !== dep) pts.push(pts.shift());
    if (Math.random() < .5) pts.splice(1, n, ...pts.slice(1).reverse());
    const ok = pts.every((p, k) => longueur(p, pts[(k + 1) % pts.length]) >= 40)                   /* des trajets d'au moins 8 cm */
      && pts.every((p, k) => pts.every((q, m) => m === k || longueur(p, q) >= 34));
    if (ok) return { sorte: "mer", pts, noms: pts.map(() => ""), unite: "km" };
  }
  return { sorte: "mer", pts: [[40, 30], [160, 40], [100, 115]].slice(0, n + 1), noms: ["", "", ""], unite: "cm" };
}
const raidTriangle = () => raidMer(2), raidQuadri = () => raidMer(3), raidPenta = () => raidMer(4);
// les quatre raids de Tyr : un triangle quelconque, un triangle équilatéral, un parcours rectiforme en L, un autre en croix
const formeRaid = pts => ({ sorte: "mer", pts, noms: pts.map(() => ""), unite: "km" });
function raidQuelconque() {      // trois côtés bien différents
  for (let n = 0; n < 200; n++) { const R = raidMer(2), l = R.pts.map((p, k) => longueur(p, R.pts[(k + 1) % 3])).sort((a, b) => a - b); if (l[1] - l[0] > 8 && l[2] - l[1] > 8) return R; }
  return raidMer(2);
}
function raidEquilateral() {     // trois côtés égaux (le départ est un sommet)
  const r = entier(44, 58), a0 = Math.random() * Math.PI * 2, cx = 100 + entier(-10, 10), cy = 70 + entier(-6, 6);
  return formeRaid([0, 1, 2].map(k => [Math.round((cx + r * Math.cos(a0 + k * 2 * Math.PI / 3)) * 10) / 10, Math.round((cy + r * Math.sin(a0 + k * 2 * Math.PI / 3)) * 10) / 10]));
}
function raidL() {               // un rectangle auquel on a retiré un coin : six côtés, tous les angles droits
  const W = entier(110, 150), Hh = entier(80, 100), x0 = Math.round(100 - W / 2), y0 = Math.round(70 - Hh / 2), a = entier(Math.round(W * .35), Math.round(W * .6)), b = entier(Math.round(Hh * .35), Math.round(Hh * .6));
  const pts = [[x0, y0], [x0 + W, y0], [x0 + W, y0 + Hh - b], [x0 + W - a, y0 + Hh - b], [x0 + W - a, y0 + Hh], [x0, y0 + Hh]];
  return formeRaid(pts);
}
function raidCroix() {           // une croix : douze côtés, tous les angles droits
  const w = entier(9, 14), cx = 100 + entier(-8, 8), cy = 70 + entier(-6, 6), U = entier(22, 36), D = entier(22, 36), Dr = entier(30, 58), Gc = entier(30, 58);
  const pts = [[cx - w, cy + w + U], [cx + w, cy + w + U], [cx + w, cy + w], [cx + w + Dr, cy + w], [cx + w + Dr, cy - w], [cx + w, cy - w], [cx + w, cy - w - D], [cx - w, cy - w - D], [cx - w, cy - w], [cx - w - Gc, cy - w], [cx - w - Gc, cy + w], [cx - w, cy + w]];
  return formeRaid(pts);
}
// le camp d'hiver : une palissade rectiforme (en mètres), un rectangle auquel on a retiré un ou deux coins
function campHiver() {
  const W = 10 * entier(10, 15), Hh = 10 * entier(7, 10), x0 = Math.round((200 - W) / 20) * 10, y0 = Math.round((140 - Hh) / 20) * 10;
  const a = 10 * entier(3, Math.floor(W / 20)), b = 10 * entier(2, Math.floor(Hh / 20)), c = 10 * entier(2, Math.floor(W / 30)), d = 10 * entier(2, Math.floor(Hh / 30));
  const deux = Math.random() < .6;
  const pts = deux
    ? [[x0, y0], [x0 + W - c, y0], [x0 + W - c, y0 + d], [x0 + W, y0 + d], [x0 + W, y0 + Hh], [x0 + a, y0 + Hh], [x0 + a, y0 + Hh - b], [x0, y0 + Hh - b]]
    : [[x0, y0], [x0 + W, y0], [x0 + W, y0 + Hh - b], [x0 + W - a, y0 + Hh - b], [x0 + W - a, y0 + Hh], [x0, y0 + Hh]];
  return { sorte: "camp", pts, noms: pts.map(() => ""), unite: "cm", W, Hh };
}
// ---------- les longueurs : celles que donne l'instrument (en cm, au mm près) ----------
function detailRaid(R) {
  const n = R.pts.length, seg = R.pts.map((p, k) => [p, R.pts[(k + 1) % n], R.noms[k], R.noms[(k + 1) % n]]);
  const l = seg.map(([p, q]) => enKm(longueur(p, q)));
  return { seg, l, total: Math.round(l.reduce((s, v) => s + v, 0) * 10) / 10 };
}
function lireRaid(t, q) {
  const s = t.replace(/\s/g, "").replace(/kilomètres?|km/gi, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return { aide: "Écris un nombre de kilomètres, par exemple 72,5." };
  return { ok: Math.abs(parseFloat(s) - q.r) < .05 };
}
function qRaid(R) {
  const { l, total } = detailRaid(R);
  return qMaths(`<div class="gros">Quelle distance ton drakkar a-t-il parcourue, en km ?</div>`,
    total, `${l.map((v, k) => `trajet ${k + 1} : ${cmTxt(v)} km`).join(" ; ")}. En tout : ${l.map(cmTxt).join(" + ")} = ${cmTxt(total)} km.`,
    { placeholder: "en km", raid: R, lire: lireRaid });
}

// un nouveau raid : triangle quelconque, triangle équilatéral, rectiforme en L, rectiforme en croix ; le drakkar repart du point vert
function nouveauRaid(P, k) {
  P.R = [raidQuelconque, raidEquilateral, raidL, raidCroix][Math.min(k, 3)](); P.nav = { fait: 0, u: 0, en: false, faux: 0, pose: false, ang: null };
  dessinerRaidGgb(P.R, P); mesuresCle = ""; afficherQuestion();
}
// ---------- La carte GeoGebra ----------
const ggbBase = new Set();
let ggbRaid = null, ggbChargement = false, ggbEchec = false, ggbAttente = null, ggbConstruits = [], ggbEnConstruction = false;
// la dalle de Tyr : une pierre gravée, parcourue de veines qui luisent, bordée de runes lumineuses (sous la figure GeoGebra, transparente)
function dalleTableHTML() {
  const runes = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ".repeat(6);
  const veines = [
    "M0,62 C40,58 60,40 95,46 S150,70 200,52", "M30,140 C38,110 70,104 74,80 S60,40 84,0", "M200,118 C170,112 160,90 132,96 S96,120 70,140",
    "M120,0 C118,22 140,30 136,50", "M0,20 C18,26 22,40 40,36"
  ].map((d, k) => `<path d="${d}" style="animation-delay:${-k * 1.7}s"/>`).join("");
  return `<svg class="veines" viewBox="0 0 200 140" preserveAspectRatio="none"><defs><filter id="lueurVeine" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs><g class="halo" filter="url(#lueurVeine)">${veines}</g><g class="trait">${veines}</g></svg>`
    + `<div class="cercle"></div>`
    + ["haut", "bas", "gauche", "droite"].map(c => `<div class="runes ${c}">${runes}</div>`).join("");
}
function carteRaidDiv() {
  let d = $("carteRaid");
  if (!d) {
    d = document.createElement("div"); d.id = "carteRaid"; d.hidden = true;
    d.innerHTML = `<div id="dalleTable">${dalleTableHTML()}</div><svg id="lueurTrajet"></svg><div id="ggbRaid"></div><svg id="mesuresTable"></svg><div id="libellules"></div><img id="pionCrapaud" alt="" hidden><div id="carteRaidAttente">Tyr pose sa carte sur la table de pierre… (GeoGebra se charge)</div>`;
    d.querySelector("#pionCrapaud").src = imageDrakkar();
    $("cadreJeu").append(d);
    new ResizeObserver(ajusterCarte).observe(d);
    d.querySelector("#mesuresTable").addEventListener("click", e => { const z = e.target.closest("[data-e]"); if (!z || !P || !P.R) return; naviguer(P, +z.dataset.e); mesuresCle = ""; });
  }
  return d;
}
// la taille de la carte : le cadre moins le bord de pierre (GeoGebra fixe lui-même la taille de #ggbRaid : on la recalcule)
const BORD_CARTE = { g: 16, d: 16, h: 24, b: 16 };
function tailleCarte() { const r = $("carteRaid").getBoundingClientRect(); return [Math.max(160, Math.round(r.width - BORD_CARTE.g - BORD_CARTE.d)), Math.max(140, Math.round(r.height - BORD_CARTE.h - BORD_CARTE.b))]; }
function ajusterCarte() { const d = $("carteRaid"); if (!ggbRaid || !d || d.hidden) return; const [w, h] = tailleCarte(); const g = $("ggbRaid"); g.style.width = w + "px"; g.style.height = h + "px"; const dt = $("dalleTable"); if (dt) { dt.style.width = w + "px"; dt.style.height = h + "px"; } try { ggbRaid.setSize(w, h); cadrerCarte(); } catch (e) {} }
function effacerMesures() { MESURES.liste = []; MESURES.sel = null; mesuresCle = ""; son("pion"); }
function montrerCarteRaid(oui) { const d = carteRaidDiv(); d.hidden = !oui || ggbEchec; if (!d.hidden) requestAnimationFrame(ajusterCarte); }
function chargerGeoGebra(pret) {
  ggbAttente = pret;
  if (ggbRaid) { const f = ggbAttente; ggbAttente = null; f(); return; }
  if (ggbEchec) { const f = ggbAttente; ggbAttente = null; f(); return; }
  if (ggbChargement) return;
  ggbChargement = true;
  const echec = () => { if (ggbRaid) return; ggbEchec = true; montrerCarteRaid(false); const f = ggbAttente; ggbAttente = null; if (f) f(); };
  const s = document.createElement("script"); s.src = "https://www.geogebra.org/apps/deployggb.js";
  s.onload = () => {
    carteRaidDiv(); const [rw, rh] = tailleCarte(), r = { width: rw, height: rh };
    // la barre d'outils : Déplacer, et l'instrument de mesure (Distance ou longueur)
    const params = { appName: "classic", width: Math.max(300, Math.round(r.width)), height: Math.max(240, Math.round(r.height)), showToolBar: false, showToolBarHelp: false,
      showAlgebraInput: false, showMenuBar: false, showResetIcon: false, allowStyleBar: false, enableRightClick: false, enableShiftDragZoom: false, enableLabelDrags: false,
      language: "fr", perspective: "G", transparentGraphics: true, showGrid: false, showAxes: false,
      appletOnLoad: api => { ggbRaid = api; try { preparerCarte(); } catch (e) { console.error(e); } $("carteRaidAttente").hidden = true; const f = ggbAttente; ggbAttente = null; if (f) f(); } };
    try { new GGBApplet(params, true).inject("ggbRaid"); } catch (e) { echec(); }
  };
  s.onerror = echec;
  document.head.append(s);
  setTimeout(echec, 20000);
}
const ggb = (fn, ...a) => { try { return ggbRaid[fn](...a); } catch (e) { return null; } };
// la figure du raid (ou du camp) est centrée sur la dalle, et cadrée assez large (on garde de la place pour les libellules)
function cadrerCarte() {
  const R = niv && niv.sorte === "raid" && P && P.R, pts = R ? R.pts : [[CARTE.x0, CARTE.y0], [CARTE.x1, CARTE.y1]], marge = R ? 30 : 6;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const [w, h] = tailleCarte(), x0 = (Math.min(...xs) - marge) * CM, x1 = (Math.max(...xs) + marge) * CM, y0 = (Math.min(...ys) - marge) * CM, y1 = (Math.max(...ys) + marge) * CM;
  const k = Math.max((x1 - x0) / w, (y1 - y0) / h, 50 * CM / Math.min(w, h)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  ggb("setCoordSystem", cx - k * w / 2, cx + k * w / 2, cy - k * h / 2, cy + k * h / 2);
}
function preparerCarte() {
  ggb("setAxesVisible", false, false); ggb("setGridVisible", false); cadrerCarte(); ggb("setRounding", "1");
  ggb("setGraphicsOptions", 1, { bgColor: "rgba(0,0,0,0)" });   // transparent : on voit la dalle dessous
  ggb("setRepaintingActive", false);
  ggbEnConstruction = true;
  ggbRaid.registerAddListener(nouvelObjet);
  TERRES.forEach((T, k) => {
    const nom = "terre" + k; ggb("evalCommand", `${nom}=Polygon(${T.pts.map(([x, y]) => G(x, y)).join(",")})`);
    ggb("setColor", nom, 150, 130, 80); ggb("setFilling", nom, .55); ggb("setLineThickness", nom, 2); ggb("setFixed", nom, true, false);
  });
  // le sol du camp (caché sur la carte en mer) ; pas d'échelle : on mesure sur la table, en cm
  ggb("evalCommand", `solCamp=Polygon(${G(CARTE.x0, CARTE.y0)},${G(CARTE.x1, CARTE.y0)},${G(CARTE.x1, CARTE.y1)},${G(CARTE.x0, CARTE.y1)})`);
  ggb("setColor", "solCamp", 150, 170, 110); ggb("setFilling", "solCamp", .55); ggb("setFixed", "solCamp", true, false); ggb("setVisible", "solCamp", false);
  ggb("evalCommand", `titreCarte=Text("",${G(70, 136)})`); ggb("setColor", "titreCarte", 90, 50, 20); ggb("setFixed", "titreCarte", true, false);
  for (const n of ggbRaid.getAllObjectNames()) { ggbBase.add(n); if (!/^(nomTerre|echelleRaid|titreCarte)/.test(n)) { ggb("setLabelVisible", n, false); ggb("setFixed", n, true, false); if (ggb("getObjectType", n) === "segment" && n !== "barreRaid") { ggb("setColor", n, 110, 85, 40); ggb("setLineThickness", n, 2); } } }
  ggbEnConstruction = false; ggbConstruits = [];
  ggb("setRepaintingActive", true);
}
// le raid (ou le camp) sur la carte : les étapes, le parcours, le drakkar ; l'instrument de mesure est prêt
function dessinerRaidGgb(R, P) {
  if (!ggbRaid) return;
  ggb("setRepaintingActive", false);
  for (const n of ggbConstruits) ggb("deleteObject", n);
  for (const n of ggbRaid.getAllObjectNames()) if (!ggbBase.has(n)) ggb("deleteObject", n);
  ggbConstruits = []; ggbEnConstruction = true;
  const camp = R.sorte === "camp";
  for (const n of ggbRaid.getAllObjectNames()) if (/^(terre|nomTerre)/.test(n) || (ggbBase.has(n) && ggb("getObjectType", n) === "segment" && n !== "barreRaid")) ggb("setVisible", n, !camp);
  ggb("setVisible", "solCamp", false);
  ggb("setTextValue", "titreCarte", camp ? "Plan du camp d'hiver de Tyr" : "");
  const noms = R.pts.map((p, k) => camp ? "Coin" + (k + 1) : k ? "Etape" + k : "Halle");
  R.pts.forEach(([x, y], k) => {
    const n = noms[k]; ggb("evalCommand", `${n}=${G(x, y)}`);
    const depart = !camp && !k;                // le départ : un point rond, vert
    ggb("setColor", n, camp ? 90 : depart ? 40 : 160, camp ? 60 : depart ? 170 : 40, camp ? 30 : depart ? 70 : 30); ggb("setPointSize", n, camp ? 4 : depart ? 8 : 6); ggb("setPointStyle", n, 0);
    ggb("setLabelVisible", n, false);          // une carte pour le crapaud : des points, sans nom
    ggb("setFixed", n, true, true);
  });
  styleParcours(`parcours=Polygon(${noms.join(",")})`, "parcours", camp);
  ggbEnConstruction = false;
  cadrerCarte();
  ggb("setMode", 0); MESURES.liste = []; MESURES.sel = null; mesuresCle = "";   // l'instrument de mesure est le nôtre (voir clicMesure)
  ggb("setRepaintingActive", true);
}
function styleParcours(cmd, nom, camp) {
  if (cmd) ggb("evalCommand", cmd);
  const [r, g, b] = [255, 70, 50];                 // le trajet : rouge luminescent (la lueur est dessinée dessous, voir majLueur)
  ggb("setColor", nom, r, g, b); ggb("setFilling", nom, 0); ggb("setLineThickness", nom, 5); ggb("setLineStyle", nom, 0); ggb("setFixed", nom, true, true); ggb("setLabelVisible", nom, false);
  for (const n of ggbRaid.getAllObjectNames()) if (!ggbBase.has(n) && ggb("getObjectType", n) === "segment") { ggb("setLabelVisible", n, false); ggb("setColor", n, r, g, b); ggb("setLineThickness", n, 5); ggb("setFixed", n, true, true); }
}
// tout ce que l'élève crée (ses mesures) disparaît à la question suivante
// la mesure affichée : juste « 18,4 cm » (au mm près, avec la virgule), sans nom ni fond, au milieu de ce qu'on a mesuré
const texteCm = d => `floor(round(10 (${d})) / 10) + "," + Mod(round(10 (${d})), 10) + " cm"`;
function poserMesure(nom, valeur, milieu) {
  ggbEnConstruction = true;
  ggb("evalCommand", `${nom}=Text(${texteCm(valeur)}, ${milieu} + (0, ${(.5).toFixed(1)}))`);
  ggb("setColor", nom, 25, 15, 40); ggb("setFixed", nom, true, true); ggb("setLabelVisible", nom, false);
  ggbConstruits.push(nom); ggbEnConstruction = false;
}
function nouvelObjet(nom) {
  ggbConstruits.push(nom);
  if (ggbEnConstruction) return;
  setTimeout(() => {
    const type = ggb("getObjectType", nom);
    if (type === "point") { ggb("setLabelVisible", nom, false); return; }        // pas d'étiquettes de sommets
    if (type !== "text") return;
    const m = /" = " \+ (\w+)\s*$/.exec(ggb("getCommandString", nom, false) || ""); if (!m) return;
    const d = m[1], ab = /Distance\[(\w+), (\w+)\]/.exec(ggb("getCommandString", d, false) || "");
    if (!ab || ggb("getObjectType", ab[1]) !== "point" || ggb("getObjectType", ab[2]) !== "point") return;
    ggbEnConstruction = true; ggb("deleteObject", nom); ggbEnConstruction = false;
    poserMesure(nom, d, `Midpoint(${ab[1]}, ${ab[2]})`);
  }, 30);
}
// un côté du parcours cliqué avec l'instrument : GeoGebra montre son étiquette ; on la remplace par la longueur, en cm
function etiquettesCotes() {
  for (const n of ggbRaid.getAllObjectNames()) {
    if (ggbBase.has(n) || ggb("getObjectType", n) !== "segment" || !ggb("getLabelVisible", n)) continue;
    ggb("setLabelVisible", n, false);
    const t = "mesure_" + n; if (!ggb("exists", t)) poserMesure(t, n, `Midpoint(${n})`);
  }
}
// ---------- le pion : le crapaud vu de dessus, qui saute d'étape en étape ----------
function crapaudDessus(t = 0) {          // dessiné dans ctx, centré en (0,0), tête vers la droite, ~ 24 unités de long
  const peau = (x0, y0, r) => { const g = ctx.createRadialGradient(x0 - r * .3, y0 - r * .3, r * .1, x0, y0, r); g.addColorStop(0, "#e2c46a"); g.addColorStop(.6, "#a8893a"); g.addColorStop(1, "#5b4b1f"); return g; };
  const patte = (sx, sy, cx2, cy2, ep) => { ctx.strokeStyle = "#7d6830"; ctx.lineCap = "round"; ctx.lineWidth = ep; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + cx2) / 2 + (sx > 0 ? 2 : -2), (sy + cy2) / 2, cx2, cy2); ctx.stroke();
    ctx.fillStyle = "#7d6830"; const a = Math.atan2(cy2 - sy, cx2 - sx); for (const d of [-.6, 0, .6]) { ctx.beginPath(); ctx.arc(cx2 + 2.2 * Math.cos(a + d), cy2 + 2.2 * Math.sin(a + d), .9, 0, 7); ctx.fill(); } };
  for (const s of [-1, 1]) { patte(-4, 3 * s, -11, 8 * s, 2.6); patte(-11, 8 * s, -5, 10.5 * s, 2); patte(4, 4 * s, 8, 9 * s, 1.8); }
  ctx.fillStyle = peau(0, 0, 10); ctx.beginPath(); ctx.ellipse(-1, 0, 8.5, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = peau(5, 0, 6); ctx.beginPath(); ctx.ellipse(5.5, 0, 5, 5.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(60,45,15,.5)"; for (const [x, y, r] of [[-4, -3, .9], [-2, 2.5, .8], [-6, 1, .7], [0, -1, .6], [-3, 5, .6], [-3, -5.2, .6], [1, 3.6, .5]]) rond(x, y, r);
  ctx.strokeStyle = "rgba(255,230,160,.5)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(3, 0); ctx.stroke();
  for (const s of [-1, 1]) { ctx.fillStyle = "#c9a43a"; rond(7, 3.4 * s, 2); ctx.fillStyle = "#ffd76a"; rond(7.2, 3.4 * s, 1.4); ctx.fillStyle = "#1b130e"; ctx.fillRect(6.4, 3.4 * s - .35, 1.8, .7); }
}
// la libellule, vue de dessus (deux images : les ailes battent)
function libelluleDessus(battu) {
  const ailes = (y, a) => { ctx.save(); ctx.translate(1.5 + y * .2, 0); ctx.rotate(a); ctx.fillStyle = "rgba(200,235,255,.55)"; ctx.strokeStyle = "rgba(90,140,170,.8)"; ctx.lineWidth = .35;
    ctx.beginPath(); ctx.ellipse(0, -7, 1.9, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 7, 1.9, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const b = battu ? .35 : -.15; ailes(0, b); ailes(-6, -b);
  ctx.strokeStyle = "#1f8a9a"; ctx.lineCap = "round"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = "#2a9ab0"; ctx.beginPath(); ctx.ellipse(1, 0, 3, 1.7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3fc0c8"; ctx.beginPath(); ctx.arc(4.4, 0, 1.9, 0, 7); ctx.fill();
  ctx.fillStyle = "#123a40"; ctx.beginPath(); ctx.arc(5.2, -1.1, .8, 0, 7); ctx.arc(5.2, 1.1, .8, 0, 7); ctx.fill();
}
const IMAGES_LIBELLULE = [false, true].map(battu => {
  const c = document.createElement("canvas"); c.width = c.height = 96; const ecran = ctx; ctx = c.getContext("2d");
  try { ctx.translate(52, 48); ctx.scale(3, 3); libelluleDessus(battu); } finally { ctx = ecran; }
  return c.toDataURL();
});
// les libellules se posent sur les étapes du raid pendant que le pion fait le tour : il les gobe en passant
function majLibellules(P, taille) {
  const boite = $("libellules"); if (!boite) return;
  const n = P.R && P.phase === "demo" ? P.R.pts.length - 1 : 0;
  while (boite.children.length < n) { const im = document.createElement("img"); im.className = "libellule"; im.alt = ""; boite.append(im); }
  const { l, total } = n ? detailRaid(P.R) : { l: [], total: 0 }, d = P.anim * total, t = performance.now();
  [...boite.children].forEach((im, k) => {
    const deja = l.slice(0, k + 1).reduce((s, v) => s + v, 0);
    if (k >= n || d >= deja - .05) { if (!im.hidden && k < n) son("pion"); im.hidden = true; return; }
    const q = pixelCarte(...P.R.pts[k + 1]); if (!q) { im.hidden = true; return; }
    const w = taille * .8, dx = 4 * Math.sin(t / 420 + k * 2), dy = 3 * Math.cos(t / 330 + k);
    im.hidden = false; im.src = IMAGES_LIBELLULE[Math.floor(t / 45 + k) % 2];
    im.style.width = im.style.height = w + "px"; im.style.left = q.px - w / 2 + dx + "px"; im.style.top = q.py - w / 2 + dy - 6 + "px";
    im.style.transform = `rotate(${Math.sin(t / 900 + k) * .6 - .4}rad)`;
  });
}
function imageDrakkar() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const ecran = ctx; ctx = c.getContext("2d");
  try { drakkarDessus(64, 64, Math.PI / 2, 3.2, 0); } finally { ctx = ecran; }
  return c.toDataURL();
}
function imagePion() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const ecran = ctx; ctx = c.getContext("2d");
  try { ctx.translate(69, 64); ctx.scale(4.4, 4.4); crapaudDessus(); /* centré sur son corps */ } finally { ctx = ecran; }
  return c.toDataURL();
}
// le pion : sa place en pixels (dans #carteRaid) pour un point (x, y) de la carte, et sa taille de base
function pixelCarte(x, y) {
  const cv = ggbRaid && [...$("ggbRaid").querySelectorAll("canvas")].sort((u, v) => v.width * v.height - u.width * u.height)[0];
  let v = null; try { v = JSON.parse(ggbRaid.getViewProperties()); } catch (e) {}
  if (!cv || !v) return null;
  const rc = cv.getBoundingClientRect(), rd = $("carteRaid").getBoundingClientRect();
  return { px: rc.left - rd.left + (x * CM - v.xMin) / v.invXscale, py: rc.top - rd.top + rc.height - (y * CM - v.yMin) / v.invYscale, taille: Math.max(34, Math.min(56, 18 * CM / v.invXscale)) };
}
// la place du pion rangé : sur le bord de pierre, à gauche de la carte, en bas
// ---------- l'instrument de mesure (hors de GeoGebra) : on clique une étape puis une autre, ou un côté ; la longueur s'écrit en cm ----------
const MESURES = { liste: [], sel: null };
let mesuresCle = "";
function pointsPixels() {
  const R = niv && niv.sorte === "raid" && P && P.R; if (!R || !ggbRaid) return [];
  return R.pts.map(p => pixelCarte(...p)).map(q => q ? [q.px - BORD_CARTE.g, q.py - BORD_CARTE.h] : null);
}
function clicMesure(e) {
  const pts = pointsPixels(); if (!pts.length || pts.some(q => !q)) return;
  const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const dist = ([a, b]) => Math.hypot(a - x, b - y);
  let i = -1, best = 22; pts.forEach((q, k) => { if (dist(q) < best) { best = dist(q); i = k; } });
  const ajouter = (a, b) => { if (!MESURES.liste.some(([u, v]) => (u === a && v === b) || (u === b && v === a))) MESURES.liste.push([a, b]); son("pion"); };
  if (i >= 0) {
    if (MESURES.sel === null) { MESURES.sel = i; son("pion"); }
    else { if (i !== MESURES.sel) ajouter(MESURES.sel, i); MESURES.sel = null; }
  } else {
    // un côté du parcours, cliqué près de son milieu… ou n'importe où le long
    const n = pts.length; let k0 = -1, dmin = 10;
    for (let k = 0; k < n; k++) { const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % n], vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(x - ax - u * vx, y - ay - u * vy); if (d < dmin) { dmin = d; k0 = k; } }
    if (k0 >= 0) ajouter(k0, (k0 + 1) % n);
    MESURES.sel = null;
  }
  mesuresCle = ""; e.preventDefault();
}
function majMesures(P) {
  const sv = $("mesuresTable"); if (!sv) return;
  const pts = pointsPixels(); if (!pts.length || pts.some(q => !q) || !P.nav) { if (mesuresCle) { sv.innerHTML = ""; mesuresCle = ""; } return; }
  const N = P.nav, n = pts.length, fini = N.fait >= n;
  const cle = JSON.stringify([pts, N.fait, N.en ? Math.round(N.u * 40) : -1, N.faux > 0]); if (cle === mesuresCle) return; mesuresCle = cle;
  let h = "";
  // le sillage : les trajets déjà faits, et celui qu'on fait
  for (let k = 0; k < Math.min(N.fait, n); k++) { const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % n]; h += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="sillage"/>`; }
  if (N.en) { const [ax, ay] = pts[N.fait % n], [bx, by] = pts[(N.fait + 1) % n], e = N.u * N.u * (3 - 2 * N.u); h += `<line x1="${ax}" y1="${ay}" x2="${ax + (bx - ax) * e}" y2="${ay + (by - ay) * e}" class="sillage"/>`; }
  // les longueurs des trajets faits
  for (let k = 0; k < Math.min(N.fait, n); k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % n], mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L; if (ny > 0) { nx = -nx; ny = -ny; }
    h += `<text x="${mx + nx * 13}" y="${my + ny * 13}" class="cm">${cmTxt(enKm(longueur(P.R.pts[k], P.R.pts[(k + 1) % n])))} km</text>`;
  }
  // les étapes : la suivante brille ; on clique dessus pour y voguer
  if (!fini) pts.forEach(([x, y], k) => { const suiv = k === (N.fait + 1) % n && !N.en; h += `<circle cx="${x}" cy="${y}" r="15" class="etape${suiv ? " prochaine" : ""}${suiv && N.faux > 0 ? " faux" : ""}" data-e="${k}"/>`; });
  sv.innerHTML = h;
}
// la lueur rouge du trajet, sous la figure GeoGebra (transparente)
let lueurCle = "";
function majLueur(P) {
  const sv = $("lueurTrajet"); if (!sv) return;
  const pts = P.R ? P.R.pts.map(p => pixelCarte(...p)) : [];
  if (!pts.length || pts.some(q => !q)) { if (lueurCle) { sv.innerHTML = ""; lueurCle = ""; } return; }
  const d = pts.map(q => `${(q.px - BORD_CARTE.g).toFixed(1)},${(q.py - BORD_CARTE.h).toFixed(1)}`).join(" ");
  if (d === lueurCle) return; lueurCle = d;
  sv.innerHTML = `<defs><filter id="flouTrajet" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>`
    + `<polygon class="halo" points="${d}" filter="url(#flouTrajet)"/><polygon class="coeur" points="${d}"/>`;
}
// le pion se range SUR la table : dans le coin de la dalle le plus loin du parcours
function pixelRepos(P) {
  const rd = $("carteRaid").getBoundingClientRect(), m = 42;
  const coins = [[BORD_CARTE.g + m, rd.height - BORD_CARTE.b - m], [rd.width - BORD_CARTE.d - m, rd.height - BORD_CARTE.b - m], [BORD_CARTE.g + m, BORD_CARTE.h + m], [rd.width - BORD_CARTE.d - m, BORD_CARTE.h + m]];
  const pts = P.R.pts.map(p => pixelCarte(...p)).filter(Boolean).map(q => [q.px, q.py]);
  const dSeg = ([x, y], [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - u * vx, y - ay - u * vy); };
  const loin = c => Math.min(...pts.map((p, k) => dSeg(c, p, pts[(k + 1) % pts.length])));
  const c = pts.length ? coins.reduce((a, b) => loin(b) > loin(a) + 8 ? b : a) : coins[0];
  return { px: c[0], py: c[1] };
}
function poserPion(px, py, taille, saut, a) {
  const im = $("pionCrapaud"); if (!im) return;
  const h = Math.sin(Math.PI * saut), t = taille * (1 + .45 * h);
  im.hidden = false; im.style.width = im.style.height = t + "px";
  im.style.left = px - t / 2 + "px"; im.style.top = py - t / 2 + "px"; /* vu de dessus : le saut se voit à la taille et à l'ombre, le pion reste sur la ligne */
  im.style.transform = `rotate(${-a}rad)`; im.style.filter = `drop-shadow(${3 + 8 * h}px ${5 + 12 * h}px ${2 + 4 * h}px rgba(0,0,0,${.45 - .2 * h}))`;
}
// le pion explique le parcours (P.phase "demo"), puis se range sur le côté ("range", puis "repos") pour laisser la place aux mesures
// plus de pion ni de libellules sur la carte : seulement la lueur du parcours et les longueurs qu'on fait apparaître
// le drakkar de Tyr : on clique l'étape suivante (elle brille), il y vogue ; à l'arrivée, la longueur du trajet s'écrit
function naviguer(P, e) {
  const N = P.nav, n = P.R ? P.R.pts.length : 0; if (!N || N.en || N.fait >= n || question || suiteEnAttente) return;
  if (e !== (N.fait + 1) % n) { N.faux = 30; son("faux"); return; }
  N.en = true; N.u = 0; son("glisse");
}
function majPion(P) {
  const im = $("pionCrapaud"), lb = $("libellules"); if (lb) lb.innerHTML = "";
  if (!P.R || !ggbRaid || !P.nav) { if (im) im.hidden = true; return; }
  const N = P.nav, n = P.R.pts.length, i = N.fait % n, j = (N.fait + 1) % n;
  const a = pixelCarte(...P.R.pts[i]), b = pixelCarte(...P.R.pts[j]); if (!a || !b) { im.hidden = true; return; }
  if (N.faux > 0) N.faux--;
  let x = a.px, y = a.py, ang = N.ang ?? Math.atan2(b.py - a.py, b.px - a.px);
  if (N.en) {
    const L = Math.hypot(b.px - a.px, b.py - a.py) || 1; N.u = Math.min(1, N.u + 2.2 / L);
    const e = N.u * N.u * (3 - 2 * N.u); x = a.px + (b.px - a.px) * e; y = a.py + (b.py - a.py) * e; ang = Math.atan2(b.py - a.py, b.px - a.px);
    if (N.u >= 1) { N.en = false; N.fait++; N.u = 0; N.ang = ang; son("pion"); afficherQuestion(); }
  }
  const t = a.taille * 1.35; im.hidden = false; im.style.width = im.style.height = t + "px";
  im.style.left = x - t / 2 + "px"; im.style.top = y - t / 2 + "px"; im.style.transform = `rotate(${ang + Math.sin(performance.now() / 400) * .04}rad)`;
  im.style.filter = "drop-shadow(3px 5px 2px rgba(0,0,0,.45))";
  majLueur(P); majMesures(P);
}
const PAS_SAUT = 9 * CM;            // un saut du pion couvre ~ 1,8 cm de la table
function pionSurParcours(R, u) {    // la position du pion à l'avancée u (0 → 1) : [x, y, saut, direction]
  const { seg, l, total } = detailRaid(R); let d = u * total;
  for (let k = 0; k < seg.length; k++) {
    if (d <= l[k] || k === seg.length - 1) {
      const [p, q] = seg[k], n = Math.max(1, Math.round(l[k] / PAS_SAUT)), v = l[k] ? Math.min(1, d / l[k]) : 0;
      const sauts = v * n, f = v >= 1 ? 0 : sauts - Math.floor(sauts), vt = Math.min(1, (Math.floor(sauts) + (1 - Math.cos(Math.PI * f)) / 2) / n);
      return [p[0] + (q[0] - p[0]) * vt, p[1] + (q[1] - p[1]) * vt, f, Math.atan2(q[1] - p[1], q[0] - p[0])];
    }
    d -= l[k];
  }
  return [...R.pts[0], 0, 0];
}

// ---------- La halle, vue de l'intérieur, à hauteur de crapaud : la table de pierre de Tyr ----------
const INTRO_TABLE = 90;            // après l'arrivée devant la halle (INTRO_HALL)
// la grande halle de Tyr, vue à hauteur de crapaud (inspirée d'une halle viking : charpente en voûte, piliers sculptés,
// foyer long au centre, lumière qui tombe du toit, tapisseries — dont le loup Fenrir, qui a pris la main de Tyr)
// X : de côté (en « unités de l'avant », 0 au centre), Y : la hauteur, z : la profondeur (0 devant, 1 au mur du fond)
const HALLE = { k: 2.25, horizon: 96, sol: 200, mur: 130, avant: 140, faite: 250 };
const proj = (X, Y, z) => { const s = 1 / (1 + HALLE.k * z); return [120 + X * s, HALLE.horizon + (HALLE.sol - HALLE.horizon) * s - Y * s, s]; };
const quad = (pts, c) => poly(pts.map(([X, Y, z]) => proj(X, Y, z).slice(0, 2)), c);
const ligne = (a, b, c, ep) => { const [x1, y1] = proj(...a), [x2, y2] = proj(...b); ctx.strokeStyle = c; ctx.lineWidth = ep; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
// une poutre épaisse entre deux points 3D (un quadrilatère d'épaisseur e, en unités de l'avant)
function poutre(a, b, e, c, dessus) {
  const [x1, y1, s1] = proj(...a), [x2, y2, s2] = proj(...b), L0 = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L0, ny = (x2 - x1) / L0;
  poly([[x1 + nx * e * s1, y1 + ny * e * s1], [x2 + nx * e * s2, y2 + ny * e * s2], [x2 - nx * e * s2, y2 - ny * e * s2], [x1 - nx * e * s1, y1 - ny * e * s1]], c);
  if (dessus) { ctx.strokeStyle = dessus; ctx.lineWidth = Math.max(.25, e * .25 * (s1 + s2)); ctx.beginPath(); ctx.moveTo(x1 - nx * e * s1 * .45, y1 - ny * e * s1 * .45); ctx.lineTo(x2 - nx * e * s2 * .45, y2 - ny * e * s2 * .45); ctx.stroke(); }
}
// un dessin à plat posé sur un mur (tapisserie) : on transforme le carré unité vers trois coins du mur
function surMur(a, b, c, dessin) {
  const [ax, ay] = proj(...a), [bx, by] = proj(...b), [cx, cy] = proj(...c);
  ctx.save(); ctx.transform(bx - ax, by - ay, cx - ax, cy - ay, ax, ay); dessin(); ctx.restore();
}
function tapisserieLoup(t) {
  ctx.fillStyle = "#d8c49a"; ctx.fillRect(0, 0, 1, 1); ctx.strokeStyle = "#7a2a18"; ctx.lineWidth = .04; ctx.strokeRect(.04, .05, .92, .9);
  ctx.fillStyle = "#3a3634";                                   // Fenrir, le loup enchaîné
  ctx.beginPath(); ctx.moveTo(.18, .62); ctx.quadraticCurveTo(.3, .38, .55, .42); ctx.lineTo(.68, .3); ctx.lineTo(.74, .36); ctx.lineTo(.84, .38); ctx.lineTo(.8, .46);
  ctx.lineTo(.7, .5); ctx.lineTo(.72, .74); ctx.lineTo(.66, .74); ctx.lineTo(.62, .56); ctx.lineTo(.4, .58); ctx.lineTo(.36, .76); ctx.lineTo(.3, .76); ctx.lineTo(.3, .6); ctx.lineTo(.14, .7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e0b040"; ctx.beginPath(); ctx.arc(.74, .38, .015, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a8070"; ctx.lineWidth = .02; ctx.setLineDash([.03, .02]); ctx.beginPath(); ctx.moveTo(.66, .72); ctx.lineTo(.9, .84); ctx.stroke(); ctx.setLineDash([]);
}
function tapisserieGuerriers() {
  ctx.fillStyle = "#cdb88c"; ctx.fillRect(0, 0, 1, 1); ctx.strokeStyle = "#7a2a18"; ctx.lineWidth = .04; ctx.strokeRect(.04, .05, .92, .9);
  for (const [x, c] of [[.3, "#8a2a1a"], [.62, "#2f4a6a"]]) {
    ctx.fillStyle = c; ctx.fillRect(x - .06, .4, .12, .3); ctx.fillStyle = "#e0c8a0"; ctx.beginPath(); ctx.arc(x, .32, .06, 0, 7); ctx.fill();
    ctx.fillStyle = "#c9a43a"; ctx.beginPath(); ctx.arc(x + .1, .52, .08, 0, 7); ctx.fill(); ctx.strokeStyle = "#555"; ctx.lineWidth = .02; ctx.beginPath(); ctx.moveTo(x - .08, .65); ctx.lineTo(x - .16, .2); ctx.stroke();
  }
}
function profondeurHalle(t, auFond) {
  const H0 = HALLE, B = 1, M = H0.mur, A = H0.avant, F = H0.faite;
  ctx.fillStyle = "#140b05"; ctx.fillRect(0, 0, L, H);
  // le toit : deux pans de planches qui fuient vers le faîte
  quad([[-M, A, 0], [0, F, 0], [0, F, B], [-M, A, B]], "#2a170b"); quad([[M, A, 0], [0, F, 0], [0, F, B], [M, A, B]], "#24140a");
  for (let k = 1; k < 10; k++) { const u = k / 10; ligne([-M * (1 - u), A + (F - A) * u, 0], [-M * (1 - u), A + (F - A) * u, B], "rgba(0,0,0,.45)", .4); ligne([M * (1 - u), A + (F - A) * u, 0], [M * (1 - u), A + (F - A) * u, B], "rgba(0,0,0,.45)", .4); }
  // les murs de côté (planches verticales) et le mur du fond
  quad([[-M, 0, 0], [-M, A, 0], [-M, A, B], [-M, 0, B]], "#3a2313"); quad([[M, 0, 0], [M, A, 0], [M, A, B], [M, 0, B]], "#35200f");
  for (let z = .04; z < 1; z += .045) { ligne([-M, 0, z], [-M, A, z], "rgba(0,0,0,.3)", .35); ligne([M, 0, z], [M, A, z], "rgba(0,0,0,.3)", .35); }
  const [bx0, byS] = proj(-M, 0, B), [bx1] = proj(M, 0, B), [, byA] = proj(0, A, B), [, byF] = proj(0, F, B);
  ctx.fillStyle = degrade(byF, byS, "#3a2312", "#6a4020"); poly([[bx0, byS], [bx0, byA], [120, byF], [bx1, byA], [bx1, byS]], ctx.fillStyle);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .3; for (let x = bx0 + 3; x < bx1; x += 3.4) { ctx.beginPath(); ctx.moveTo(x, byS); ctx.lineTo(x, Math.max(byA - (Math.abs(x - 120) < (bx1 - bx0) / 2 ? (1 - Math.abs(x - 120) / ((bx1 - bx0) / 2)) * (byA - byF) : 0), byF)); ctx.stroke(); }
  // le dieu sculpté du mur du fond (Tyr, l'épée à la main gauche), dans son cadre
  { const [px, py, s] = proj(-38, 120, B), w = 46 * s, h = 92 * s;
    ctx.fillStyle = "#4a2c15"; ctx.fillRect(px - w / 2, py - h, w, h); ctx.strokeStyle = "#8a5a2a"; ctx.lineWidth = .6; ctx.strokeRect(px - w / 2 + .6, py - h + .6, w - 1.2, h - 1.2);
    ctx.fillStyle = "#8a5a30"; ctx.beginPath(); ctx.arc(px, py - h * .78, w * .15, 0, 7); ctx.fill();
    poly([[px - w * .14, py - h * .7], [px + w * .14, py - h * .7], [px + w * .06, py - h * .55], [px - w * .06, py - h * .55]], "#b08050");
    poly([[px - w * .26, py - h * .62], [px + w * .26, py - h * .62], [px + w * .2, py - h * .08], [px - w * .2, py - h * .08]], "#7a4e28");
    ctx.strokeStyle = "#c9a060"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(px - w * .1, py - h * .35); ctx.lineTo(px - w * .1, py - h * .02); ctx.stroke(); }
  // le sol de planches, et le foyer long au milieu, bordé de pierres
  quad([[-M, 0, 0], [M, 0, 0], [M, 0, B], [-M, 0, B]], "#3a2616");
  for (let X = -M; X <= M; X += 13) ligne([X, 0, 0], [X, 0, B], "rgba(0,0,0,.35)", .35);
  quad([[-16, 0, .04], [16, 0, .04], [16, 0, .52], [-16, 0, .52]], "#5a5550");
  quad([[-11, 0, .05], [11, 0, .05], [11, 0, .51], [-11, 0, .51]], "#2a1408");
  for (let z = .08; z < .5; z += .05) { const [x, y, s] = proj(0, 0, z), fl = .6 + .4 * Math.sin(t / 5 + z * 30); ctx.fillStyle = `rgba(255,${110 + 60 * fl},40,${.5 * fl})`; ovale(x, y, 9 * s, 1.6 * s); }
  for (const z of [.4, .26, .12]) {                                     // les flammes
    const [x, y, s] = proj(0, 0, z), f = Math.sin(t / 3 + z * 9) * 2;
    const g = ctx.createRadialGradient(x, y - 10 * s, 1, x, y - 10 * s, 40 * s); g.addColorStop(0, "rgba(255,190,90,.5)"); g.addColorStop(1, "rgba(255,140,50,0)"); ctx.fillStyle = g; ctx.fillRect(x - 40 * s, y - 50 * s, 80 * s, 60 * s);
    for (const [dx, hh, c] of [[-4, 26, "#ff7a1a"], [3, 32, "#ffb030"], [0, 20, "#ffe27a"]]) poly([[x + (dx - 6) * s, y], [x + (dx + f) * s, y - hh * s], [x + (dx + 6) * s, y]], c);
  }
  // les longues tables et leurs bancs, le long des murs
  for (const sg of [-1, 1]) {
    quad([[sg * 72, 28, .12], [sg * 98, 28, .12], [sg * 98, 28, .9], [sg * 72, 28, .9]], "#6a4424");
    quad([[sg * 72, 28, .12], [sg * 72, 22, .12], [sg * 72, 22, .9], [sg * 72, 28, .9]], "#3e2714");
    quad([[sg * 56, 14, .14], [sg * 64, 14, .14], [sg * 64, 14, .88], [sg * 56, 14, .88]], "#5a3a1e");
    for (let z = .18; z < .88; z += .14) { const [x, y, s] = proj(sg * 84, 28, z); ctx.fillStyle = "#b08040"; ctx.fillRect(x - 2 * s, y - 7 * s, 4 * s, 7 * s); ctx.fillStyle = "#d8c08a"; ovale(x + 7 * s * -sg, y - .5 * s, 4 * s, 1.2 * s); }
  }
  // les tapisseries : des guerriers à gauche, le loup Fenrir à droite
  surMur([-M + 1, 126, .18], [-M + 1, 126, .4], [-M + 1, 62, .18], tapisserieGuerriers);
  surMur([M - 1, 130, .14], [M - 1, 130, .42], [M - 1, 58, .14], tapisserieLoup);
  // les boucliers et les lances le long des murs
  for (let z = .5; z < .95; z += .09) for (const sg of [-1, 1]) {
    const [x, y, s] = proj(sg * (M - 2), 60, z);
    ctx.strokeStyle = "#7a6a50"; ctx.lineWidth = .6 * s; ctx.beginPath(); ctx.moveTo(x - sg * 6 * s, y + 20 * s); ctx.lineTo(x - sg * 4 * s, y - 50 * s); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.scale(.5, 1); bouclierRond(0, 0, 12 * s, [ROUGE, BLEU, OR][Math.round(z * 11) % 3], "#f0e2c0"); ctx.restore();
  }
  // la lumière qui tombe du toit, dans la fumée
  { const [x0, y0] = proj(-8, F - 12, .78), [x1] = proj(8, F - 12, .78), [x2, y2] = proj(-30, 0, .55), [x3] = proj(30, 0, .55);
    const pulse = .8 + .2 * Math.sin(t / 50);
    ctx.fillStyle = `rgba(255,248,225,${.9 * pulse})`; poly([[x0, y0], [x1, y0], [x1 + 1, y0 + 3], [x0 - 1, y0 + 3]], ctx.fillStyle);
    const g = ctx.createLinearGradient(0, y0, 0, y2); g.addColorStop(0, `rgba(255,245,215,${.32 * pulse})`); g.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = g; poly([[x0, y0], [x1, y0], [x3, y2], [x2, y2]], g); }
  for (let k = 0; k < 6; k++) { const u = ((t * .12 + k * 30) % 180) / 180, [x, y, s] = proj(Math.sin(t / 60 + k) * 20, 40 + u * 260, .6); ctx.fillStyle = `rgba(200,185,170,${.07 * Math.sin(Math.PI * u)})`; ovale(x, y, (18 + u * 20) * s, (7 + u * 6) * s); }
  // les travées : piliers sculptés (la rune de Tyr), entrait, arbalétriers, contrefiches — du fond vers l'avant
  const X_ENTRAIT = M * (1 - (190 - A) / (F - A)), X_CONTRE = M * (1 - (205 - A) / (F - A));
  let fondFait = false;
  for (const z of [.86, .62, .4, .2, .04]) {
    if (z < .8 && !fondFait && auFond) { auFond(); fondFait = true; }
    const brume = Math.max(0, z) * .55, bois = "#5a3519", fonce = "#3a210f";
    for (const sg of [-1, 1]) {
      poutre([sg * 104, 0, z], [sg * 104, A, z], 7, bois, "rgba(255,190,120,.25)");
      const [rx, ry, s] = proj(sg * 104, 96, z), lu = .6 + .4 * Math.sin(t / 22 + z * 7 + sg);
      ctx.save(); ctx.shadowColor = "rgba(255,190,90,.9)"; ctx.shadowBlur = 5 * s * echelle; texte("ᛏ", rx, ry, { taille: 22 * s, couleur: `rgba(255,214,140,${lu})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
      ctx.fillStyle = fonce; for (const Y of [60, 132]) { const [bx, by, s2] = proj(sg * 104, Y, z); ctx.fillRect(bx - 8 * s2, by - 2 * s2, 16 * s2, 4 * s2); }
      poutre([sg * 104, 112, z], [sg * X_CONTRE, 205, z], 3.5, fonce);
      poutre([sg * M, A, z], [0, F, z], 6, bois, "rgba(255,190,120,.18)");
    }
    poutre([-X_ENTRAIT, 190, z], [X_ENTRAIT, 190, z], 5, bois, "rgba(255,190,120,.3)");
    // l'entrait haut, sculpté : une frise d'entrelacs
    { const [x1, y1, s] = proj(-X_ENTRAIT, 190, z), [x2] = proj(X_ENTRAIT, 190, z); ctx.strokeStyle = "rgba(30,15,5,.75)"; ctx.lineWidth = .6 * s; ctx.beginPath();
      for (let x = x1; x < x2; x += 9 * s) { ctx.moveTo(x, y1); ctx.bezierCurveTo(x + 2 * s, y1 - 4 * s, x + 7 * s, y1 + 4 * s, x + 9 * s, y1); } ctx.stroke(); }
    if (brume > 0) { const [, yh] = proj(0, F, z), [xg, yb] = proj(-M, 0, z), [xd] = proj(M, 0, z); ctx.fillStyle = `rgba(40,22,10,${brume * .35})`; ctx.fillRect(xg, yh, xd - xg, yb - yh); }
  }
  // la chaleur du foyer, dans tout le bas de la halle
  const b = ctx.createRadialGradient(120, 120, 4, 120, 120, 110); b.addColorStop(0, "rgba(255,160,70,.22)"); b.addColorStop(1, "rgba(255,140,60,0)"); ctx.fillStyle = b; ctx.fillRect(0, 0, L, H);
}
// la table de pierre de Tyr, au fond de la halle (z ≈ .7–.8) : une dalle presque noire, sa frise et ses runes qui luisent
const TABLE_TYR = { x: 52, haut: 30, ep: 6, z0: .68, z1: .8, pied: 36 };
function tablePierre(t) {
  const T = TABLE_TYR, lu = .5 + .3 * Math.sin(t / 25);
  // l'ombre sous la table
  quad([[-T.x, 0, T.z0], [T.x, 0, T.z0], [T.x, 0, T.z1], [-T.x, 0, T.z1]], "rgba(0,0,0,.45)");
  // les deux piliers
  for (const sg of [-1, 1]) {
    quad([[sg * T.pied - 8, 0, T.z0 + .01], [sg * T.pied + 8, 0, T.z0 + .01], [sg * T.pied + 8, T.haut - T.ep, T.z0 + .01], [sg * T.pied - 8, T.haut - T.ep, T.z0 + .01]], "#1b1c20");
    const [x, y, s] = proj(sg * T.pied, 12, T.z0 + .01);
    ctx.save(); ctx.shadowColor = "rgba(90,210,255,.95)"; ctx.shadowBlur = 5 * s * echelle;
    texte(sg < 0 ? "ᛏ" : "ᚱ", x, y, { taille: 16 * s, couleur: `rgba(200,245,255,${.55 + .45 * Math.sin(t / 20 + sg)})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
  }
  // le dessus de la dalle (on le voit d'un peu haut) : la carte du raid y luit déjà
  quad([[-T.x, T.haut, T.z0], [T.x, T.haut, T.z0], [T.x, T.haut, T.z1], [-T.x, T.haut, T.z1]], "#202126");
  { const a = proj(-20, T.haut, .72), b = proj(25, T.haut, .7), c = proj(8, T.haut, .78);
    ctx.save(); ctx.shadowColor = "rgba(255,60,40,.9)"; ctx.shadowBlur = 4 * echelle; ctx.strokeStyle = `rgba(255,90,60,${lu + .2})`; ctx.lineWidth = .7;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.stroke(); ctx.restore(); }
  // la tranche avant, et sa frise gravée qui luit
  quad([[-T.x, T.haut - T.ep, T.z0], [T.x, T.haut - T.ep, T.z0], [T.x, T.haut, T.z0], [-T.x, T.haut, T.z0]], "#2e2f35");
  { const [x1, y1, s] = proj(-T.x, T.haut - T.ep / 2, T.z0), [x2] = proj(T.x, T.haut - T.ep / 2, T.z0);
    ctx.save(); ctx.shadowColor = "rgba(90,210,255,.9)"; ctx.shadowBlur = 3 * echelle; ctx.strokeStyle = `rgba(150,230,255,${lu})`; ctx.lineWidth = .4;
    ctx.beginPath(); for (let x = x1 + 2 * s; x < x2 - 4 * s; x += 5 * s) { ctx.moveTo(x + 4 * s, y1); ctx.arc(x + 2 * s, y1, 2 * s, 0, Math.PI); } ctx.stroke(); ctx.restore(); }
}
// le crapaud traverse la halle par petits bonds (en perspective), puis saute sur la table de Tyr
function crapaudHalle(u, t) {
  const T = TABLE_TYR, depart = [-96, 0, .26], pied = [-26, 0, .6], dessus = [-22, T.haut, .73];
  let X, Y, z, saut;
  if (u < .7) { const v = u / .7, n = 3, s2 = v * n, f = v >= 1 ? 0 : s2 - Math.floor(s2), w = (Math.floor(s2) + f) / n;
    X = depart[0] + (pied[0] - depart[0]) * w; z = depart[2] + (pied[2] - depart[2]) * w; Y = 10 * Math.sin(Math.PI * f); saut = f > 0; }
  else { const v = (u - .7) / .3; X = pied[0] + (dessus[0] - pied[0]) * v; z = pied[2] + (dessus[2] - pied[2]) * v; Y = dessus[1] * v + 26 * Math.sin(Math.PI * v); saut = v < 1; }
  const [x, y, s] = proj(X, Y, z), k = s / 1.15;
  if (Y > 0 && z < T.z0) { const [sx, sy] = proj(X, 0, z); ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(sx, sy, 5 * k, 1 * k); }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  dessinerCrapaud({ x: -HW / 2, y: -HH, auSol: !saut, dir: 1, vx: saut ? 1.5 : 0, vy: Y > 5 ? -2 : 2, halo: false }, t);
  ctx.restore();
  return [x, y - 6 * k];
}
function interieurTable(P, t) {
  // au fond : Tyr, debout derrière sa table de pierre, sous la lumière qui tombe du toit
  profondeurHalle(t, () => {
    const [x, y, s] = proj(18, 0, .84); crapaudNordique(x, y, 3.1 * s, t, { dieu: "tyr" });
    tablePierre(t);
  });
  const fin = INTRO_HALL + INTRO_TABLE, gagne = gardien.etat === "fini";
  const u = gagne ? 1 : Math.max(0, Math.min(1, (P.intro - (fin - 120)) / 100));
  const [x, y] = crapaudHalle(u, t);
  if (gagne) eclats(x, y, t, 10, 10);
}
// ---------- DEHORS, devant la halle de Tyr : la table de pierre magique, sous les aurores ----------
// (l'intérieur de la halle cassait la magie) ; Tyr, de nuit, est une grande silhouette de lumière derrière sa table
const TABLE_D = { x0: 62, x1: 178, dessus: 108, ep: 14, sol: 152, piliers: [90, 150] };
// une vraie table de pierre, vue de face, à hauteur de crapaud (on ne voit pas le dessus) : une dalle épaisse et brute
// posée sur deux pierres levées, de la neige sur le bord, des runes qui luisent ; une lueur rouge monte de la carte
// la dalle de Tyr : une grande pierre plate posée sur la grève ; on voit son dessus (la carte y luit déjà) et sa tranche gravée de runes
function dalleGreve(t) {
  const lu = .5 + .3 * Math.sin(t / 25), fond = 138, avant = 158, ep = 5;
  const dessus = [[80, fond], [160, fond + 1], [186, avant], [54, avant - 1]];
  ctx.fillStyle = "rgba(0,0,0,.45)"; ovale(120, avant + ep + 1, 72, 5);
  poly([[54, avant - 1], [186, avant], [185, avant + ep], [55, avant + ep - .5]], "#1e1f25");
  ctx.save(); ctx.shadowColor = "rgba(90,210,255,.95)"; ctx.shadowBlur = 3 * echelle;
  texte("ᛏᚢᚱ ᚨᚢᛋᚹᚨᚱᛞ ᛏᚢᚱ ᚱᚨᛁᛞ", 120, avant + ep / 2 + .8, { taille: 4.6, couleur: `rgba(170,235,255,${lu + .2})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
  ctx.fillStyle = degrade(fond, avant, "#2a2b32", "#3a3b43"); ctx.beginPath(); dessus.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 40; k++) { const u = bruit(k + 500), v = bruit(k + 540), y = fond + v * (avant - fond), w0 = 80 + (54 - 80) * v, w1 = 160 + (186 - 160) * v; ctx.fillStyle = k % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.25)"; rond(w0 + u * (w1 - w0), y, .4 + bruit(k) * .5); }
  ctx.save(); ctx.shadowColor = "rgba(90,210,255,.9)"; ctx.shadowBlur = 2 * echelle; ctx.strokeStyle = `rgba(150,230,255,${lu})`; ctx.lineWidth = .5;
  ctx.beginPath(); [[86, fond + 2], [154, fond + 3], [174, avant - 2], [66, avant - 3]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.shadowColor = "rgba(255,60,40,.95)"; ctx.shadowBlur = 5 * echelle; ctx.strokeStyle = `rgba(255,90,60,${lu + .25})`; ctx.lineWidth = .9;
  ctx.beginPath(); ctx.moveTo(96, 152); ctx.lineTo(140, 143); ctx.lineTo(150, 153); ctx.closePath(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#3fbf6a"; rond(96, 152, 1.3);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(120, 148, 2, 120, 148, 50); gl.addColorStop(0, `rgba(255,70,40,${.18 * lu + .08})`); gl.addColorStop(1, "rgba(255,70,40,0)"); ctx.fillStyle = gl; ovale(120, 146, 58, 14); ctx.restore();
}
function tableDehors(t) {
  const T = TABLE_D, lu = .5 + .3 * Math.sin(t / 25), b = T.dessus + T.ep;
  ctx.fillStyle = "rgba(10,20,40,.35)"; ovale((T.x0 + T.x1) / 2, T.sol + 1, (T.x1 - T.x0) / 2 + 6, 4);
  // les deux pierres levées, irrégulières
  for (const [k, x] of T.piliers.entries()) {
    const g = k * 7, pts = [[x - 11 + bruit(g) * 2, T.sol], [x - 12 + bruit(g + 1) * 3, b + 10], [x - 9, b], [x + 9, b], [x + 12 - bruit(g + 2) * 3, b + 12], [x + 11 - bruit(g + 3) * 2, T.sol]];
    ctx.fillStyle = degrade(b, T.sol, "#2c2d33", "#18191d"); ctx.beginPath(); pts.forEach(([u, v], i) => i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(x - 10, b + 2, 3, T.sol - b - 4);
    ctx.save(); ctx.shadowColor = "rgba(90,210,255,.95)"; ctx.shadowBlur = 5 * echelle;
    texte(k ? "ᚱ" : "ᛏ", x, (b + T.sol) / 2 + 3, { taille: 12, couleur: `rgba(200,245,255,${.5 + .45 * Math.sin(t / 20 + k)})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
  }
  // la lueur rouge de la carte, qui monte au-dessus de la dalle
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(120, T.dessus, 2, 120, T.dessus, 60); gl.addColorStop(0, `rgba(255,70,40,${.35 * lu + .15})`); gl.addColorStop(1, "rgba(255,70,40,0)"); ctx.fillStyle = gl; ovale(120, T.dessus - 2, 60, 12); ctx.restore();
  // la dalle : un bloc épais aux bords ébréchés
  const haut = [], bas = [];
  for (let x = T.x0; x <= T.x1; x += 6) { haut.push([x, T.dessus + (bruit(x * 3) - .5) * 1.6]); bas.push([x, b + (bruit(x * 5 + 1) - .5) * 2.4]); }
  ctx.fillStyle = degrade(T.dessus, b, "#3d3e46", "#26272d", "#1b1c21"); ctx.beginPath();
  ctx.moveTo(T.x0 + 2, T.dessus + 1); haut.forEach(([u, v]) => ctx.lineTo(u, v)); ctx.lineTo(T.x1 + 1, T.dessus + 3); ctx.lineTo(T.x1 - 1, b - 2);
  bas.slice().reverse().forEach(([u, v]) => ctx.lineTo(u, v)); ctx.lineTo(T.x0 - 1, b - 3); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 40; k++) { ctx.fillStyle = k % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.2)"; rond(T.x0 + bruit(k + 50) * (T.x1 - T.x0), T.dessus + 2 + bruit(k + 70) * (T.ep - 3), .5 + bruit(k) * .6); }
  trait([[104, b - 1], [108, T.dessus + 8], [112, T.dessus + 5]], "rgba(0,0,0,.45)", .5);
  // les runes gravées sur la tranche, qui luisent
  ctx.save(); ctx.shadowColor = "rgba(90,210,255,.95)"; ctx.shadowBlur = 4 * echelle;
  texte("ᛏᚢᚱ ᚨᚢᛋᚹᚨᚱᛞ ᛏᚢᚱ", 120, T.dessus + T.ep / 2 + 1.5, { taille: 7, couleur: `rgba(170,235,255,${lu + .25})`, police: "'Noto Sans Runic', 'Segoe UI Historic', 'Apple Symbols', serif" }); ctx.restore();
  // la neige sur le bord, avec quelques coulures
  ctx.fillStyle = "rgba(244,250,255,.95)"; ctx.beginPath(); ctx.moveTo(T.x0 + 2, T.dessus + 1.5); haut.forEach(([u, v]) => ctx.lineTo(u, v - 1.4)); ctx.lineTo(T.x1 + 1, T.dessus + 2); haut.slice().reverse().forEach(([u, v]) => ctx.lineTo(u, v + 1)); ctx.closePath(); ctx.fill();
  for (const x of [74, 101, 133, 166]) { ctx.fillStyle = "rgba(244,250,255,.9)"; ovale(x, T.dessus + 2.2, 1.2, 1.8); }
}
// le crapaud arrive par la gauche à petits bonds dans la neige, puis saute sur la table
function crapaudDehors(u, t) {
  const T = TABLE_D, depart = [-8, 162], pied = [52, 158], dessus = [92, T.dessus - .5];
  let x, y, saut;
  if (u < .72) { const v = u / .72, n = 3, s2 = v * n, f = v >= 1 ? 0 : s2 - Math.floor(s2), w = (Math.floor(s2) + f) / n;
    x = depart[0] + (pied[0] - depart[0]) * w; y = depart[1] + (pied[1] - depart[1]) * w - 9 * Math.sin(Math.PI * f); saut = f > 0; }
  else { const v = (u - .72) / .28; x = pied[0] + (dessus[0] - pied[0]) * v; y = pied[1] + (dessus[1] - pied[1]) * v - 22 * Math.sin(Math.PI * v); saut = v < 1; }
  dessinerCrapaud({ x: x - HW / 2, y: y - HH, auSol: !saut, dir: 1, vx: saut ? 1.5 : 0, vy: saut ? -1 : 0, halo: false }, t);
  return [x, y - 6];
}
function exterieurTable(P, t) {
  const fin = INTRO_HALL + INTRO_TABLE, k = Math.min(P.intro, fin), gagne = gardien.etat === "fini";
  fjord("halle-table", { moment: "nuit", horizon: 112, neige: .9, foret: true, graine: 14, cascades: [141] }, t, () => aurore(t, 4, 54, 1.4));
  ctx.fillStyle = degrade(118, 180, "#d4e0ec", "#93a8bc"); ctx.beginPath(); ctx.moveTo(0, 124); ctx.quadraticCurveTo(120, 116, 240, 124); ctx.lineTo(240, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
  halleRoyale(206, 124, 70, 40, t, { nuit: true });                    // la halle, au fond
  ctx.save(); ctx.globalAlpha = .85; crapaudNordique(120, 124, 2.4, t, { dieu: "tyr" }); ctx.restore();    // Tyr, derrière sa table
  tableDehors(t);
  for (const x of [50, 190]) { trait([[x, 156], [x, 132]], "#4a3420", 1.2); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, 130, 1, x, 130, 14); g.addColorStop(0, `rgba(255,170,70,${.55 + .1 * Math.sin(t / 4 + x)})`); g.addColorStop(1, "rgba(255,170,70,0)"); ctx.fillStyle = g; rond(x, 130, 14); ctx.restore(); ctx.fillStyle = "#ffcf6a"; ovale(x, 130, 1.4, 2.4 + Math.sin(t / 3 + x) * .4); }
  const u = gagne ? 1 : Math.max(0, Math.min(1, (k - 20) / (fin - 40)));
  const [x, y] = crapaudDehors(u, t);
  if (gagne) eclats(x, y, t, 10, 10);
  flocons(t, 20, .2);
}
// ---------- L'ARRIVÉE : la nuit, au bord du fjord ; on prépare un voyage. Dehors, la table de pierre de Tyr ; au fond, le drakkar
// à quai. Le crapaud arrive au pied de la table, puis la vue s'élève vers le dessus de la table : la carte du raid ----------
const INTRO_PORT = 200;
function portNuit(P, t) {
  const k = Math.min(P.intro, INTRO_PORT), z = k < 130 ? 1 : 1 + Math.pow((k - 130) / 70, 2) * 5, cx = 120, cy = 149;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  fjord("fjord-table", { moment: "nuit", horizon: 104, neige: .9, foret: true, graine: 15, cascades: [161] }, t, () => aurore(t, 4, 52, 1.5));
  eauVivante(104, 132, t, "nuit");
  // au fond, le drakkar à quai, éclairé par une torche : on le prépare pour le voyage
  ctx.fillStyle = "#3a281a"; ctx.fillRect(0, 124, 62, 3); for (let x = 4; x < 60; x += 12) ctx.fillRect(x, 126, 1.6, 6);
  drakkar(30, 125, .75, t, { gonfle: .1, roulis: .012, dir: -1 });
  for (const [x, h] of [[50, 5], [56, 5]]) { ctx.fillStyle = "#5a3a1e"; ctx.fillRect(x - 2, 124 - h, 4, h); }
  { const x = 60; trait([[x, 124], [x, 112]], "#3a2616", .8); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, 111, 1, x, 111, 11); g.addColorStop(0, `rgba(255,170,70,${.55 + .1 * Math.sin(t / 4)})`); g.addColorStop(1, "rgba(255,170,70,0)"); ctx.fillStyle = g; rond(x, 111, 11); ctx.restore(); ctx.fillStyle = "#ffcf6a"; ovale(x, 110.6, 1, 1.8); }
  // la rive : une grève de galets sombres, mouillés, où brillent les reflets des torches
  ctx.fillStyle = degrade(128, 180, "#2c2f38", "#17191f"); ctx.beginPath(); ctx.moveTo(0, 134); ctx.quadraticCurveTo(80, 126, 150, 131); ctx.quadraticCurveTo(200, 134, 240, 130); ctx.lineTo(240, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(160,190,220,.35)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(0, 134); ctx.quadraticCurveTo(80, 126, 150, 131); ctx.quadraticCurveTo(200, 134, 240, 130); ctx.stroke();
  for (let k = 0; k < 70; k++) { const x = bruit(k + 300) * 240, y = 136 + bruit(k + 340) * 44, r = .8 + bruit(k + 380) * 2.2 * (y - 120) / 60; ctx.fillStyle = k % 3 ? "#3a3e48" : "#4a4e58"; ovale(x, y, r * 1.3, r * .7); ctx.fillStyle = "rgba(200,220,240,.18)"; ovale(x - r * .3, y - r * .3, r * .5, r * .2); }
  // les préparatifs autour de la table : tonneaux, coffre, boucliers, rames
  for (const [x, h] of [[200, 10], [208, 10], [204, 8]]) { const y = x === 204 ? 150 : 160; ctx.fillStyle = "#6a4422"; ctx.fillRect(x - 3.6, y - h, 7.2, h); ctx.fillStyle = "#2a1c10"; ctx.fillRect(x - 3.6, y - h * .75, 7.2, .8); ctx.fillRect(x - 3.6, y - h * .3, 7.2, .8); }
  ctx.fillStyle = "#5a3a1e"; ctx.fillRect(214, 152, 14, 8); ctx.fillStyle = OR; ctx.fillRect(220, 154, 2, 2);
  bouclierRond(26, 156, 4.4, ROUGE, CREME); bouclierRond(34, 158, 4.4, BLEU, OR);
  trait([[216, 150], [238, 136]], "#6a4a2a", 1); trait([[220, 151], [240, 140]], "#6a4a2a", 1);
  // la dalle de pierre de Tyr, posée sur la grève, entre deux torches
  dalleGreve(t);
  for (const x of [48, 192]) { trait([[x, 160], [x, 132]], "#4a3420", 1.2); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, 130, 1, x, 130, 15); g.addColorStop(0, `rgba(255,170,70,${.55 + .1 * Math.sin(t / 4 + x)})`); g.addColorStop(1, "rgba(255,170,70,0)"); ctx.fillStyle = g; rond(x, 130, 15); ctx.restore(); ctx.fillStyle = "#ffcf6a"; ovale(x, 129.6, 1.4, 2.6 + Math.sin(t / 3 + x) * .4); }
  // le crapaud arrive par petits bonds, jusqu'au pied de la table
  const u = Math.max(0, Math.min(1, (k - 12) / 100)), n = 4, s2 = u * n, f = u >= 1 ? 0 : s2 - Math.floor(s2), x = -8 + (44 + 8) * (Math.floor(s2) + f) / n, y = 168 - 7 * Math.sin(Math.PI * f);
  dessinerCrapaud({ x: x - HW / 2, y: y - HH, auSol: f === 0, dir: 1, vx: f ? 1.5 : 0, vy: f ? -1 : 0, halo: false }, t);
  flocons(t, 18, .2);
  ctx.restore();
  // la vue s'élève vers le dessus de la table : la carte
  if (k > 150) { ctx.fillStyle = `rgba(8,10,18,${Math.min(1, (k - 150) / 45)})`; ctx.fillRect(0, 0, L, H); }
}
// ---------- La carte dessinée dans le jeu (sous GeoGebra, ou à sa place s'il ne se charge pas : les longueurs y sont écrites) ----------
const CX = x => 10 + x * 1.1, CY = y => 168 - y * 1.1;
function decorRaid(P, t) {
  if (P.intro < INTRO_PORT) { portNuit(P, t); return; }
  ctx.fillStyle = degrade(0, H, "#8f8a80", "#6e6a62"); ctx.fillRect(0, 0, L, H);
  const R = P.R, camp = R && R.sorte === "camp";
  ctx.fillStyle = "#d9d2c2"; ctx.fillRect(CX(0), CY(140), 220, 154);
  if (!camp) for (const T of TERRES) { poly(T.pts.map(([x, y]) => [CX(x), CY(y)]), "rgba(120,150,90,.75)"); texte(T.nom, CX(T.lab[0]), CY(T.lab[1]) - 2, { taille: 3.6, couleur: "#465a32", align: "left" }); }
  ctx.strokeStyle = "#6a3a16"; ctx.lineWidth = 1; ctx.strokeRect(CX(0), CY(140), 220, 154);
  if (!R) return;
  const { seg, l } = detailRaid(R);
  if (camp) poly(R.pts.map(([x, y]) => [CX(x), CY(y)]), "rgba(110,70,30,.25)");
  ctx.setLineDash(camp ? [] : [3, 2]); trait([...R.pts, R.pts[0]].map(([x, y]) => [CX(x), CY(y)]), camp ? "#6e461e" : "#c8281e", camp ? 1.6 : 1.1); ctx.setLineDash([]);
  if (!ggbRaid) seg.forEach(([p, q], k) => texte(`${cmTxt(l[k])} cm`, CX((p[0] + q[0]) / 2), CY((p[1] + q[1]) / 2) - 2, { taille: 3.6, couleur: "#1a1a5a", contour: "rgba(240,230,200,.9)" }));
  if (!camp) R.pts.forEach(([x, y], k) => { ctx.fillStyle = k ? "#a02820" : "#28aa46"; rond(CX(x), CY(y), k ? 1.8 : 2.6); });
  { const [dx, dy, f, a] = pionSurParcours(R, P.anim), z = .45 * (1 + .4 * Math.sin(Math.PI * f)); ctx.save(); ctx.translate(CX(dx), CY(dy) - 4 * Math.sin(Math.PI * f)); ctx.rotate(-a); ctx.scale(z, z); crapaudDessus(t); ctx.restore(); }
  for (let k = 0; k < P.butin; k++) { ctx.fillStyle = "#8a5a2a"; ctx.fillRect(14 + k * 12, 6, 9, 6); ctx.fillStyle = OR; ctx.fillRect(14 + k * 12, 5, 9, 1.6); rond(18.5 + k * 12, 9, .8); }
}
