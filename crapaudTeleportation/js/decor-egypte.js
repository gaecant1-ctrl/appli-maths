// ============================================================
//  Téléportation — DÉCOR : LES PYRAMIDES DE GIZEH, en plein soleil
//  Illustration à aplats, codes forts de l'Égypte : les trois pyramides en gradins (la pointe lisse de Khéphren),
//  l'entrée de Khéops et son chevron de pierre, le Sphinx et son némès rayé, Le Caire au loin (la citadelle,
//  ses minarets-crayons), une caravane sur le plateau, le chameau et sa couverture à pompons,
//  la tente du marchand (tissu khayamiya, cônes d'épices, lanternes fanous), le palmier dattier.
//  Même principe que Paris : les couches fixes sont peintes une fois (coucheFixe), seul ce qui bouge est redessiné.
// ============================================================
const GIZEH = {
  soleil: [52, 24],
  kheops: { cx: 196, base: 131, demi: 66, haut: 97, mil: 14, n: 44 },
  khephren: { cx: 112, base: 129, demi: 58, haut: 85, mil: 12, n: 38, cap: .2 },
  mykerinos: { cx: 292, base: 129, demi: 27, haut: 37, mil: 6, n: 17 },
  entree: [178, 113],
  sol: 146                                  // le sable du premier plan commence ici
};
const SABLE = "#e9c98e", SABLE_F = "#d2a463", PIERRE = "#e6c07a", PIERRE_O = "#a5713b";

// ---------- LE CIEL : un bleu profond qui pâlit dans la brume de chaleur ----------
function cielEgypte() {
  const g = ctx.createLinearGradient(0, 0, 0, 132);
  g.addColorStop(0, "#2a64b4"); g.addColorStop(.35, "#5f9ad6"); g.addColorStop(.7, "#b9d4e4"); g.addColorStop(.9, "#f1e3bf"); g.addColorStop(1, "#f7e8c4");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, 134);
  // le soleil, blanc et écrasant, et son grand halo
  const [sx, sy] = GIZEH.soleil;
  lueurAdd(sx, sy, 90, "255,246,214", .5); lueurAdd(sx, sy, 34, "255,252,236", .8);
  ctx.fillStyle = "#fffdf2"; rond(sx, sy, 8);
}
// des cirrus : de longs filaments blancs, très hauts
function cirrus(x, y, l) {
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) { ctx.lineWidth = 1.4 - k * .25; ctx.beginPath(); ctx.moveTo(x + k * 6, y + k * 1.6); ctx.quadraticCurveTo(x + l * .5 + k * 4, y - 3 + k * 1.2, x + l - k * 5, y + 1 + k * 1.8); ctx.stroke(); }
}

// ---------- LE CAIRE AU LOIN : la citadelle, son dôme et ses minarets-crayons, dans la brume ----------
function leCaire() {
  const c = "rgba(150,140,175,.55)", c2 = "rgba(130,124,165,.6)";
  for (let x = -2; x < 60; x += 5) { const h = 3 + bruit(x * .8) * 6; ctx.fillStyle = c; ctx.fillRect(x, 127 - h, 5.4, h + 4); }
  // la citadelle : un grand dôme, des demi-dômes, deux minarets très fins
  const cx = 26;
  ctx.fillStyle = c2; ctx.fillRect(cx - 9, 117, 18, 10);
  ctx.beginPath(); ctx.ellipse(cx, 117, 6, 6.5, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 7, 119, 3, 2.6, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + 7, 119, 3, 2.6, 0, Math.PI, 0); ctx.fill();
  trait([[cx, 110.5], [cx, 108.6]], c2, .4);
  for (const mx of [cx - 12, cx + 12]) { ctx.fillStyle = c2; ctx.fillRect(mx - .6, 104, 1.2, 23); poly([[mx - .8, 104], [mx + .8, 104], [mx, 100]], c2); ctx.fillRect(mx - 1, 111, 2, .6); ctx.fillRect(mx - 1, 116, 2, .6); }
  // d'autres minarets dans la ville
  for (const [mx, h] of [[6, 14], [44, 12], [52, 9]]) { ctx.fillStyle = c; ctx.fillRect(mx - .5, 127 - h, 1, h); ctx.beginPath(); ctx.ellipse(mx, 127 - h, .9, 1.3, 0, Math.PI, 0); ctx.fill(); }
}

// ---------- UNE PYRAMIDE EN GRADINS ----------
// Deux faces : celle de gauche au soleil, celle de droite à l'ombre. Les arêtes sont en escalier (les assises de pierre).
// cap : la part du sommet qui a gardé son revêtement lisse de calcaire blanc (Khéphren).
function pyramideGizeh({ cx, base, demi, haut, mil, n, cap = 0 }, voile = 0) {
  const A = [cx, base - haut], M = [cx + mil, base];
  const yk = k => base - haut * k / n, xg = k => cx - demi * (1 - k / n), xd = k => cx + demi * (1 - k / n), xm = k => cx + mil * (1 - k / n);
  const gauche = [[xg(0), base]]; for (let k = 1; k <= n; k++) gauche.push([xg(k - 1), yk(k)], [xg(k), yk(k)]);
  const droite = [A]; for (let k = n; k >= 1; k--) droite.push([xd(k - 1), yk(k)], [xd(k - 1), yk(k - 1)]);
  // la face au soleil
  ctx.save();
  ctx.beginPath(); gauche.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(...M); ctx.closePath();
  ctx.fillStyle = degrade(A[1], base, "#f0cf8c", PIERRE, "#d9aa62"); ctx.fill();
  ctx.clip();
  // les assises : une ligne d'ombre sous chaque rang, un liseré de lumière dessus
  for (let k = 1; k < n; k++) {
    trait([[xg(k), yk(k)], [xm(k), yk(k)]], "rgba(140,90,40,.28)", .28);
    trait([[xg(k), yk(k) - .35], [xm(k), yk(k) - .35]], "rgba(255,244,214,.22)", .2);
  }
  // l'érosion : des pierres manquantes, des taches
  for (let i = 0; i < n * 3; i++) { const u = bruit(i + cx) , v = bruit(i * 3 + cx); const k = Math.floor(v * n); const x = lerp(xg(k), xm(k), u), y = yk(k) - .2 - bruit(i + 7) * 1.2; ctx.fillStyle = `rgba(${bruit(i + 2) < .5 ? "150,100,50,.25" : "255,240,205,.25"})`; ctx.fillRect(x, y, .8 + bruit(i + 4) * 2, .8); }
  ctx.restore();
  // la face à l'ombre
  ctx.save();
  ctx.beginPath(); droite.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(...M); ctx.closePath();
  ctx.fillStyle = degrade(A[1], base, "#b58147", PIERRE_O, "#8b5a2b"); ctx.fill();
  ctx.clip();
  for (let k = 1; k < n; k++) trait([[xm(k), yk(k)], [xd(k), yk(k)]], "rgba(70,40,15,.32)", .28);
  ctx.restore();
  // l'arête entre les deux faces
  trait([A, M], "rgba(120,78,35,.5)", .35);
  // la pointe lisse : le revêtement de calcaire qui reste au sommet
  if (cap) {
    const u0 = 1 - cap, y0 = base - haut * u0;
    const bord = Array.from({ length: 9 }, (_, i) => { const x = lerp(cx - demi * cap, cx + demi * cap, i / 8); return [x, y0 + (bruit(i + cx) - .5) * 2.2]; });
    ctx.save(); ctx.beginPath(); ctx.moveTo(A[0], A[1]); for (const p of bord) ctx.lineTo(...p); ctx.closePath(); ctx.clip();
    poly([A, [cx - demi * cap - 1, y0 + 2], [cx + mil * cap, y0 + 2]], "#f4e6c4");
    poly([A, [cx + mil * cap, y0 + 2], [cx + demi * cap + 1, y0 + 2]], "#c4a982");
    ctx.restore();
  }
  // la brume de chaleur sur les pyramides lointaines
  if (voile) { ctx.save(); ctx.globalAlpha = voile; ctx.beginPath(); gauche.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (const p of droite) ctx.lineTo(...p); ctx.lineTo(cx + demi, base); ctx.closePath(); ctx.fillStyle = "#f4e4c0"; ctx.fill(); ctx.restore(); }
  // le sable qui s'est accumulé au pied
  ctx.fillStyle = "rgba(232,200,140,.9)"; ovale(cx - demi * .3, base + .5, demi * .8, 2); ovale(cx + demi * .5, base + .5, demi * .6, 1.6);
}
// l'entrée de Khéops : une ouverture sombre sous un chevron de grands blocs, et le trou des pilleurs, plus bas
function entreeKheops() {
  const [x, y] = GIZEH.entree;
  // deux grands blocs posés en chevron, au-dessus d'une ouverture basse
  poly([[x - 4.6, y - 2], [x, y - 6.2], [x + 4.6, y - 2], [x + 3.2, y - 2], [x, y - 4.8], [x - 3.2, y - 2]], "#f3d79c");
  poly([[x, y - 6.2], [x + 4.6, y - 2], [x + 3.2, y - 2], [x, y - 4.8]], "#d6a560");
  trait([[x - 4.6, y - 2], [x, y - 6.2], [x + 4.6, y - 2]], "rgba(120,78,35,.55)", .3);
  trait([[x, y - 6.2], [x, y - 4.8]], "rgba(120,78,35,.45)", .25);
  poly([[x - 2.2, y - 2], [x + 2.2, y - 2], [x + 2.2, y + 2.4], [x - 2.2, y + 2.4]], "#2c1b10");
  ctx.fillStyle = "rgba(255,230,180,.25)"; ctx.fillRect(x - 2.2, y - 2, 4.4, .4);
  // le trou des pilleurs, sous l'entrée, et l'éboulis
  ctx.fillStyle = "#3a2414"; ctx.beginPath(); ctx.moveTo(x + 5, y + 11); ctx.lineTo(x + 9, y + 10); ctx.lineTo(x + 10, y + 14); ctx.lineTo(x + 6, y + 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d6ad6a"; for (let k = 0; k < 7; k++) ovale(x + 4 + bruit(k + 50) * 10, y + 16 + bruit(k + 60) * 2, 1.2, .7);
}
function pyramidesGizeh() {
  // les petites pyramides des reines, tout au fond
  for (const [cx, d, h] of [[252, 7, 9], [264, 6, 8]]) pyramideGizeh({ cx, base: 129, demi: d, haut: h, mil: 2, n: 5 }, .35);
  pyramideGizeh(GIZEH.mykerinos, .28);
  pyramideGizeh(GIZEH.khephren, .18);
  pyramideGizeh(GIZEH.kheops, 0);
  entreeKheops();
}

// ---------- LE PLATEAU DE SABLE ----------
function solPlateau() {
  ctx.fillStyle = degrade(128, GIZEH.sol, "#ecd29c", "#e3bf80"); ctx.fillRect(0, 129, L, GIZEH.sol - 129);
  // des dunes douces, des pierres éboulées
  ctx.fillStyle = "rgba(255,240,205,.5)"; ovale(60, 136, 70, 3); ovale(250, 140, 90, 3.4);
  ctx.fillStyle = "rgba(180,130,70,.25)"; ovale(160, 141, 60, 1.6);
  for (let k = 0; k < 26; k++) { const x = bruit(k + 300) * L, y = 132 + bruit(k + 310) * 12; ctx.fillStyle = `rgba(${bruit(k) < .5 ? "190,150,95" : "160,115,65"},.7)`; ovale(x, y, .8 + bruit(k + 5) * 1.6, .5 + bruit(k + 6) * .6); }
}

// ---------- LE SPHINX : un lion couché, la tête coiffée du némès rayé, sculpté dans la roche en couches ----------
function sphinxGizeh() {
  const b = GIZEH.sol;
  // la fosse où il est couché : une banquette de roche derrière lui
  poly([[0, b - 8], [8, b - 11], [140, b - 10], [146, b - 6], [146, b], [0, b]], "#c79b5d");
  ctx.fillStyle = "rgba(120,80,40,.25)"; for (let k = 0; k < 3; k++) ctx.fillRect(0, b - 9 + k * 3, 146, .4);
  // le corps : la croupe, le dos, l'épaule, le poitrail
  const corps = new Path2D();
  corps.moveTo(20, b); corps.lineTo(18, b - 10); corps.quadraticCurveTo(20, b - 22, 32, b - 23); corps.quadraticCurveTo(60, b - 26, 84, b - 24);
  corps.quadraticCurveTo(96, b - 23, 100, b - 14); corps.lineTo(104, b - 6); corps.lineTo(104, b); corps.closePath();
  ctx.fillStyle = degrade(b - 26, b, "#dcb575", "#c39656", "#a7783f"); ctx.fill(corps);
  ctx.save(); ctx.clip(corps);
  // les couches de la roche : des bandes plus ou moins érodées, c'est la signature du Sphinx
  for (let k = 0; k < 7; k++) { const y = b - 24 + k * 3.4; ctx.fillStyle = k % 2 ? "rgba(255,236,190,.22)" : "rgba(120,78,35,.2)"; ctx.fillRect(0, y, 120, 1.6 + (k % 3) * .5); }
  for (let k = 0; k < 30; k++) { ctx.fillStyle = "rgba(110,70,30,.25)"; ovale(20 + bruit(k + 400) * 84, b - 22 + bruit(k + 410) * 20, .6 + bruit(k + 420) * 1.6, .4); }
  ctx.restore();
  // la patte arrière repliée, la queue enroulée sur le flanc
  ctx.strokeStyle = "rgba(110,70,30,.55)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(34, b - 8, 10, 6, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, b - 3); ctx.quadraticCurveTo(40, b - 1, 52, b - 5); ctx.stroke();
  // les pattes avant, allongées devant lui
  poly([[92, b - 8], [124, b - 8], [128, b - 5], [128, b], [92, b]], "#cfa565");
  poly([[96, b - 5], [122, b - 5], [125, b - 2.6], [125, b], [96, b]], "#b88a4c");
  for (const x of [124, 126]) trait([[x, b - 7.4], [x, b - .5]], "rgba(110,70,30,.5)", .3);
  // la tête : le némès (une coiffe de tissu rayé) arrondi sur le crâne, qui tombe en pans derrière et devant l'oreille
  const crane = new Path2D();
  crane.moveTo(100, b - 42); crane.quadraticCurveTo(96, b - 48, 88, b - 45.5); crane.quadraticCurveTo(83, b - 43, 83, b - 36);
  crane.lineTo(80, b - 22); crane.lineTo(96, b - 21); crane.lineTo(97, b - 33); crane.lineTo(100, b - 36); crane.closePath();
  // un halo d'ombre derrière la tête, pour la détacher de la pyramide
  ctx.save(); ctx.shadowColor = "rgba(90,55,20,.55)"; ctx.shadowBlur = 6 * echelle; ctx.fillStyle = "#b8894b"; ctx.fill(crane); ctx.restore();
  ctx.fillStyle = degrade(b - 48, b - 21, "#cf9f5c", "#a87a40"); ctx.fill(crane);
  ctx.save(); ctx.clip(crane);
  for (let y = b - 47; y < b - 21; y += 1.8) { ctx.fillStyle = "rgba(110,70,30,.38)"; ctx.fillRect(78, y, 24, .8); }
  ctx.fillStyle = "rgba(255,238,200,.25)"; ovale(91, b - 44, 6, 1.6, -.2);
  ctx.restore();
  // le pan avant, qui descend devant l'oreille jusqu'à l'épaule
  poly([[97, b - 35], [100.6, b - 35], [102.4, b - 22], [97.6, b - 21]], "#c89a5a");
  for (let y = b - 34; y < b - 22; y += 1.8) trait([[97.4, y], [101.4 + (y - b + 34) * .1, y]], "rgba(110,70,30,.4)", .55);
  // le visage, de profil : front, arcade, nez (cassé), lèvres, menton
  const visage = [[100, b - 42], [104, b - 42.2], [106.4, b - 39.6], [107.2, b - 37.4], [110, b - 34.4], [109.4, b - 33], [108.2, b - 32.6], [109, b - 31.4], [108.4, b - 30.2], [108.8, b - 29.2], [107.4, b - 27.2], [104, b - 26.4], [100.6, b - 27.6], [100.6, b - 35.4]];
  poly(visage, "#e8c387");
  ctx.beginPath(); visage.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.strokeStyle = "rgba(95,58,25,.7)"; ctx.lineWidth = .4; ctx.stroke();
  ctx.fillStyle = "rgba(150,100,50,.3)"; poly([[100.6, b - 35.4], [104, b - 33], [104, b - 26.4], [100.6, b - 27.6]], "rgba(150,100,50,.25)");     // la joue dans l'ombre
  trait([[100, b - 42], [104.2, b - 42.4]], "rgba(110,70,30,.7)", .7);                 // le bandeau du némès
  trait([[102.6, b - 38.4], [106.4, b - 38.6]], "rgba(90,55,25,.65)", .45);            // le sourcil
  ctx.fillStyle = "#3e2512"; ovale(104.8, b - 37, 1.5, .6, -.08);                     // l'œil en amande
  trait([[103.2, b - 36.2], [106.4, b - 36.6]], "rgba(90,55,25,.5)", .3);              // la paupière
  ctx.fillStyle = "rgba(120,78,35,.6)"; ovale(99.4, b - 33.6, 1.2, 2.2);              // l'oreille, devant le pan
  trait([[107.6, b - 31.6], [109, b - 31.6]], "rgba(110,70,30,.6)", .3);              // la bouche
  ctx.fillStyle = "rgba(255,244,214,.4)"; ovale(105, b - 40.6, 2.2, .6);              // le soleil sur le front
  // les contours, pour qu'il se lise de loin
  ctx.strokeStyle = "rgba(95,58,25,.7)"; ctx.lineWidth = .45; ctx.stroke(crane); ctx.stroke(corps);
  // son ombre, courte, vers la droite
  ctx.fillStyle = "rgba(120,80,40,.25)"; ovale(116, b + .6, 18, 1.4);
}

// ---------- LE SABLE DU PREMIER PLAN : des rides du vent, des traces de pas ----------
function sableAvant() {
  const b = GIZEH.sol;
  ctx.fillStyle = degrade(b, H, SABLE, "#e0b877", SABLE_F); ctx.fillRect(0, b, L, H - b);
  // les rides du vent, en vagues
  for (let r = 0; r < 12; r++) {
    const y = b + 3 + r * (2 + r * .25);
    ctx.strokeStyle = r % 2 ? "rgba(255,244,214,.45)" : "rgba(170,120,60,.28)"; ctx.lineWidth = .35 + r * .03; ctx.beginPath();
    for (let x = -4; x <= L + 4; x += 4) { const yy = y + Math.sin(x * .07 + r * 1.7) * (.8 + r * .08); x < 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.stroke();
  }
  // les traces du chameau, qui arrivent de la gauche
  for (let k = 0; k < 10; k++) { const x = 30 + k * 10 + (k % 2) * 3, y = 176 - k * .5 + (k % 2) * 1.5; ctx.fillStyle = "rgba(150,105,55,.35)"; ovale(x, y, 1.6, .7); }
}

// ---------- LA TENTE DU MARCHAND : tissu khayamiya, tapis, cônes d'épices, jarres ----------
const TENTE = { x0: 226, x1: 314, sol: 172, toit: 120, bord: 128 };
function motifKhayamiya(x, y, w, h) {
  ctx.fillStyle = "#b8322a"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#1f4f8a"; ctx.fillRect(x, y, w, h * .18); ctx.fillRect(x, y + h * .82, w, h * .18);
  for (let k = 0; k * 7 < w; k++) {
    const cx = x + 3.5 + k * 7, cy = y + h / 2;
    poly([[cx, cy - h * .28], [cx + 2.6, cy], [cx, cy + h * .28], [cx - 2.6, cy]], "#e9b83c");
    poly([[cx, cy - h * .14], [cx + 1.2, cy], [cx, cy + h * .14], [cx - 1.2, cy]], "#1f4f8a");
  }
}
function tenteFixe() {
  const { x0, x1, sol, toit, bord } = TENTE, xc = 270;
  // l'ombre de la tente sur le sable
  ctx.fillStyle = "rgba(120,75,35,.3)"; poly([[x0 + 4, sol], [x1 + 6, sol], [x1 + 10, sol + 3], [x0 + 10, sol + 3]], "rgba(120,75,35,.3)");
  // le fond, dans l'ombre, et le tapis suspendu
  poly([[x0 + 2, bord], [x1 - 2, bord], [x1 - 2, sol], [x0 + 2, sol]], "#3b2316");
  ctx.save(); ctx.beginPath(); ctx.rect(244, 132, 44, 22); ctx.clip();
  ctx.fillStyle = "#7d2a22"; ctx.fillRect(244, 132, 44, 22);
  ctx.strokeStyle = "#e2c48c"; ctx.lineWidth = .6; ctx.strokeRect(246, 134, 40, 18);
  for (let k = 0; k < 4; k++) { const cx = 251 + k * 10; poly([[cx, 137], [cx + 3.4, 143], [cx, 149], [cx - 3.4, 143]], k % 2 ? "#1f4f8a" : "#d9a441"); ctx.fillStyle = "#f2e2c0"; rond(cx, 143, .9); }
  ctx.restore();
  // les mâts de bois
  for (const x of [x0 + 2, x1 - 2]) trait([[x, sol], [x, bord]], "#6b4423", 1.4);
  trait([[xc, bord], [xc, toit - 4]], "#6b4423", 1.4);
  // le toit : deux pans de tissu khayamiya tendus, avec leurs plis
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x0 - 3, bord); ctx.lineTo(xc, toit); ctx.lineTo(x1 + 3, bord); ctx.closePath(); ctx.clip();
  motifKhayamiya(x0 - 3, toit, x1 - x0 + 6, bord - toit);
  ctx.fillStyle = "rgba(255,230,190,.18)"; poly([[x0 - 3, bord], [xc, toit], [xc, bord]], "rgba(255,230,190,.18)");
  ctx.fillStyle = "rgba(40,10,5,.22)"; poly([[xc, toit], [x1 + 3, bord], [xc, bord]], "rgba(40,10,5,.22)");
  ctx.restore();
  // la table basse, les cônes d'épices dans leurs coupelles, la théière de cuivre
  poly([[234, 152], [306, 152], [304, 156], [236, 156]], "#8a5a2e"); ctx.fillStyle = "#5e3b1d"; ctx.fillRect(238, 156, 2, 16); ctx.fillRect(300, 156, 2, 16);
  const epices = ["#c0392b", "#e1b12c", "#9c6b30", "#6b8e23", "#e67e22", "#8e2b4a"];
  epices.forEach((c, k) => {
    const x = 240 + k * 10.5;
    ctx.fillStyle = "#d9c7a0"; ovale(x, 151.6, 4.4, 1.1);
    poly([[x - 3.8, 151.4], [x + 3.8, 151.4], [x, 143.4 - (k % 2) * 1.2]], c);
    poly([[x, 143.4 - (k % 2) * 1.2], [x + 3.8, 151.4], [x + 1.4, 151.4]], "rgba(0,0,0,.18)");
    ctx.fillStyle = "rgba(255,255,255,.25)"; ovale(x - 1.2, 148.6, .6, 1.4, -.4);
  });
  // la théière (sur la table, à droite)
  ctx.fillStyle = "#c98b3a"; ovale(302, 149.6, 2.6, 2.2); poly([[300.4, 148], [303.6, 148], [303, 146], [301, 146]], "#b07a30"); trait([[304.6, 149], [307, 146.6]], "#c98b3a", .6);
  // les jarres et les tapis roulés, sur le sable
  for (const [x, h, c] of [[232, 10, "#b5651d"], [238, 8, "#9b5223"]]) { ctx.fillStyle = c; ovale(x, sol - h / 2, 3, h / 2); ctx.fillRect(x - 1.4, sol - h - 1.4, 2.8, 1.6); ctx.fillStyle = "rgba(255,230,190,.25)"; ovale(x - 1, sol - h / 2 - 1, .8, h / 3); }
  for (let k = 0; k < 3; k++) { const y = sol - 2.4 - k * 3.6, c = ["#1f4f8a", "#b8322a", "#2f6b3e"][k]; ctx.fillStyle = c; ctx.fillRect(286, y - 1.8, 24, 3.6); ctx.fillStyle = "rgba(255,230,190,.5)"; ovale(310, y, 1.2, 1.8); ctx.fillStyle = "#e9b83c"; ctx.fillRect(290, y - .3, 16, .6); }
}
// ce qui bouge sur la tente : la frange festonnée, les lanternes qui se balancent
function tenteVivante(t) {
  const { x0, x1, bord } = TENTE;
  // la frange : des festons qui ondulent au vent
  for (let k = 0; x0 - 3 + k * 6 < x1 + 3; k++) {
    const x = x0 - 3 + k * 6, o = Math.sin(t / 9 + k * .8) * .6;
    ctx.fillStyle = k % 2 ? "#e9b83c" : "#1f4f8a";
    ctx.beginPath(); ctx.moveTo(x, bord); ctx.lineTo(x + 6, bord); ctx.quadraticCurveTo(x + 3 + o, bord + 5.2, x, bord); ctx.fill();
    ctx.fillStyle = "#b8322a"; rond(x + 3 + o * .6, bord + 4.6, .7);
  }
  // les lanternes (fanous) : du cuivre ajouré, des verres colorés, une lueur chaude
  for (const [x, l, c, k] of [[240, 9, "255,120,80", 0], [262, 12, "120,200,255", 1], [296, 8, "120,255,170", 2]]) {
    const a = Math.sin(t / 22 + k * 2) * .12;
    ctx.save(); ctx.translate(x, bord + 1); ctx.rotate(a);
    trait([[0, 0], [0, l]], "#3b2316", .3);
    poly([[-1.6, l], [1.6, l], [2.4, l + 3], [1.6, l + 6], [-1.6, l + 6], [-2.4, l + 3]], "#8a5a2e");
    ctx.fillStyle = `rgba(${c},.85)`; ctx.fillRect(-1.2, l + .8, 2.4, 4.4);
    ctx.fillStyle = "#8a5a2e"; ctx.fillRect(-.2, l + .8, .4, 4.4); ctx.fillRect(-1.2, l + 2.8, 2.4, .4);
    poly([[-1.2, l], [1.2, l], [0, l - 2]], "#6b4423");
    ctx.restore();
    lueurAdd(x + Math.sin(a) * -(l + 3), bord + l + 4, 6, c, .35);
  }
}

// ---------- LE CHAMEAU : un dromadaire, sa couverture rayée à pompons ; il rumine, remue la queue, cligne ----------
function chameau(t) {
  const s = 172;                                   // ses pieds
  const rumine = Math.sin(t / 6) * .5, queue = Math.sin(t / 14) * .25, cligne = (t % 170) < 5;
  // son ombre, courte, vers la droite
  ctx.fillStyle = "rgba(120,75,35,.3)"; ovale(158, s + .8, 26, 2);
  const brun = "#c08f55", brunO = "#956232", brunC = "#d8ad72";
  // les pattes de derrière (la plus loin, plus sombre)
  for (const [x, c] of [[136, brunO], [130, brun]]) { trait([[x, 148], [x - 1, 160], [x + .6, 171]], c, 2.6); ctx.fillStyle = c; ovale(x - .2, 160, 1.7, 1.4); ovale(x + 1.2, 171.4, 2.4, .9); }
  for (const [x, c] of [[166, brunO], [160, brun]]) { trait([[x, 148], [x + 1, 160], [x + .4, 171]], c, 2.4); ctx.fillStyle = c; ovale(x + .8, 160, 1.6, 1.4); ovale(x + 1.4, 171.4, 2.4, .9); }
  // la queue
  ctx.save(); ctx.translate(126, 140); ctx.rotate(queue); trait([[0, 0], [-1.2, 6], [-.6, 11]], brunO, .9); ctx.fillStyle = "#5e3b1d"; ovale(-.6, 12, .9, 1.6); ctx.restore();
  // le corps et la bosse
  ctx.fillStyle = degrade(126, 152, brunC, brun, brunO);
  ctx.beginPath(); ctx.moveTo(126, 142); ctx.quadraticCurveTo(126, 134, 134, 132); ctx.quadraticCurveTo(142, 120, 152, 130); ctx.quadraticCurveTo(160, 132, 166, 138);
  ctx.quadraticCurveTo(170, 148, 164, 151); ctx.lineTo(132, 152); ctx.quadraticCurveTo(125, 150, 126, 142); ctx.fill();
  // le cou, qui descend puis remonte vers la tête
  ctx.fillStyle = brun; ctx.beginPath(); ctx.moveTo(162, 135); ctx.quadraticCurveTo(172, 146, 178, 138); ctx.quadraticCurveTo(181, 132, 181, 126);
  ctx.lineTo(184.4, 126); ctx.quadraticCurveTo(185, 136, 180, 145); ctx.quadraticCurveTo(172, 154, 164, 146); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,230,190,.25)"; ovale(176, 141, 3, 1.2, -.7);
  // la tête : le museau allongé, la lèvre qui rumine, l'oreille, l'œil aux longs cils
  ctx.fillStyle = brun; ovale(184, 124.6, 4.6, 2.8, .25);
  ctx.fillStyle = brunC; ovale(188.4, 126.6 + rumine * .4, 2.2, 1.6, .3);
  ctx.fillStyle = brunO; ovale(188.6, 128.2 + rumine, 1.8, .7, .2);
  ctx.fillStyle = "#3b2316"; rond(189.8, 125.8, .35);                                  // la narine
  ctx.fillStyle = brunO; ovale(181, 121.4, .9, 1.6, -.4);                              // l'oreille
  if (cligne) trait([[183.2, 123.4], [185, 123.4]], "#3b2316", .4);
  else { ctx.fillStyle = "#2a1a0e"; ovale(184.2, 123.4, .9, .7); trait([[183.2, 122.6], [185.4, 122.4]], "#2a1a0e", .3); }
  // le licol coloré
  trait([[182, 122.6], [186, 127.6]], "#c0392b", .6); trait([[183.6, 121.8], [183.6, 127]], "#e9b83c", .5);
  // la couverture de selle, rayée, posée sur la bosse, avec ses pompons qui se balancent
  ctx.save();
  ctx.beginPath(); ctx.moveTo(133, 134); ctx.quadraticCurveTo(142, 121.4, 152, 130.6); ctx.lineTo(156, 146); ctx.lineTo(132, 146); ctx.closePath(); ctx.clip();
  const bandes = ["#b8322a", "#e9b83c", "#1f4f8a", "#f4ead2", "#2f6b3e"];
  for (let k = 0; k < 12; k++) { ctx.fillStyle = bandes[k % 5]; ctx.fillRect(130 + k * 2.4, 118, 2.4, 30); }
  ctx.fillStyle = "rgba(255,240,210,.2)"; ctx.fillRect(130, 118, 8, 30);
  ctx.restore();
  for (let k = 0; k < 7; k++) { const x = 133.5 + k * 3.6, o = Math.sin(t / 10 + k) * .5; trait([[x, 146], [x + o, 149]], "#3b2316", .25); ctx.fillStyle = bandes[k % 5]; rond(x + o, 149.6, .9); }
}

// ---------- LE PALMIER DATTIER, au premier plan à gauche : il encadre l'image ----------
function palmeDattier(x, y, a, l) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  // la nervure qui s'arque, et les folioles de part et d'autre
  const pts = Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [u * l, u * u * l * .42]; });
  trait(pts, "#3b5426", 1.1);
  for (let i = 1; i < 16; i++) {
    const [px, py] = pts[i], f = 8 * Math.sin(Math.PI * Math.min(1, i / 15 + .08)), r = i / 16 * .6;
    ctx.lineCap = "round";
    trait([[px, py], [px + 2.4, py - f * .55], [px + 3.6 + r * 2, py - f * .35 + r * 4]], i % 2 ? "#4c7a30" : "#3d6627", 1.1);
    trait([[px, py], [px + 2.4, py + f * .7], [px + 3.2, py + f + r * 2]], i % 2 ? "#355a22" : "#2c4c1c", 1.1);
  }
  ctx.restore();
}
function palmier() {
  // le tronc : des écailles en losange, il penche un peu
  const pts = Array.from({ length: 16 }, (_, i) => { const u = i / 15; return [2 + u * 16 + Math.sin(u * 3) * 2, 182 - u * 150]; });
  for (let i = 0; i < 15; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], w = 7 - i * .18; poly([[x - w / 2, y], [x + w / 2, y], [x2 + w / 2 - .2, y2], [x2 - w / 2 + .2, y2]], i % 2 ? "#6e5232" : "#5e4429"); trait([[x - w / 2, y], [x2 + w / 2, y2 + 2]], "rgba(40,25,10,.4)", .3); }
  const [hx, hy] = pts[15];
  // les régimes de dattes
  for (const [dx, c] of [[-3, "#c06a1e"], [3, "#d98a2b"]]) { ctx.fillStyle = c; for (let k = 0; k < 9; k++) rond(hx + dx + (k % 3) * 1.2 - 1.2, hy + 3 + Math.floor(k / 3) * 1.4, .8); }
  // les palmes, en couronne
  for (const [a, l] of [[-3.0, 30], [-2.5, 38], [-2.0, 30], [-1.5, 24], [-1.0, 26], [-.5, 36], [-.05, 42], [.45, 40], [.95, 30], [1.6, 24], [2.3, 28]]) palmeDattier(hx, hy, a, l);
}

// ---------- CE QUI BOUGE ----------
// les milans qui tournent au-dessus des pyramides
function milans(t) {
  for (let k = 0; k < 3; k++) {
    const a = t / (90 + k * 20) + k * 2.1, x = 190 + Math.cos(a) * (40 + k * 12), y = 30 + k * 8 + Math.sin(a) * (8 + k * 3), b = Math.sin(t / 7 + k) * .6;
    ctx.fillStyle = "rgba(60,45,40,.8)";
    ctx.beginPath(); ctx.moveTo(x - 4, y - .6 - b); ctx.quadraticCurveTo(x - 2, y - 1.4, x, y); ctx.quadraticCurveTo(x + 2, y - 1.4, x + 4, y - .6 - b); ctx.quadraticCurveTo(x + 2, y - .4, x, y + .8); ctx.quadraticCurveTo(x - 2, y - .4, x - 4, y - .6 - b); ctx.fill();
  }
}
// la brume de chaleur : l'air tremble au ras de l'horizon
function brumeChaleur(t) {
  for (let k = 0; k < 7; k++) {
    const y = 124 + k * 1.6, d = Math.sin(t / 8 + k * 1.3) * 3;
    ctx.fillStyle = `rgba(255,248,226,${.1 + .05 * Math.sin(t / 5 + k)})`;
    ctx.fillRect(d - 4, y, L + 8, .6);
  }
}
// une caravane qui traverse le plateau, au loin
function caravane(t) {
  const x0 = ((t * .08) % (L + 120)) - 60, y = 139;
  for (let k = 0; k < 4; k++) {
    const x = x0 - k * 9, p = Math.sin(t / 6 + k) * .4, c = "rgba(110,75,45,.75)";
    if (k === 0) { ctx.fillStyle = c; ctx.fillRect(x + 4, y - 4.6, 1, 4.6); rond(x + 4.5, y - 5.2, .7); continue; }          // le guide, à pied
    ctx.fillStyle = c; ovale(x, y - 3.4, 2.6, 1.3); ovale(x - .4, y - 4.6, 1.2, 1);
    trait([[x + 2.2, y - 3.6], [x + 3.4, y - 5.4]], c, .6); ovale(x + 3.8, y - 5.6, .8, .5);
    for (const dx of [-1.6, -.8 + p, .8, 1.6 - p]) trait([[x + dx, y - 2.6], [x + dx, y]], c, .35);
  }
}
// le sable que le vent soulève, en longues traînées
function sableQuiVole(t) {
  for (let k = 0; k < 6; k++) {
    const v = .5 + bruit(k) * .5, x = ((t * v + bruit(k + 9) * 400) % (L + 80)) - 40, y = 150 + bruit(k + 20) * 26 + Math.sin(t / 20 + k) * 1.5;
    const g = ctx.createLinearGradient(x - 24, 0, x, 0); g.addColorStop(0, "rgba(255,240,205,0)"); g.addColorStop(1, "rgba(255,240,205,.35)");
    ctx.fillStyle = g; ctx.fillRect(x - 24, y, 24, .7);
  }
}

// ---------- LE DÉCOR COMPLET ----------
function decorPyramides(t) {
  coucheFixe("gizeh-ciel", cielEgypte);
  for (const [x0, y, l, v] of [[30, 16, 60, .012], [200, 10, 80, .008], [120, 46, 40, .016]]) cirrus(((x0 + t * v) % (L + 100)) - 50, y, l);
  milans(t);
  coucheFixe("gizeh-plateau", () => { leCaire(); pyramidesGizeh(); solPlateau(); });
  brumeChaleur(t);
  caravane(t);
  coucheFixe("gizeh-avant", () => { sphinxGizeh(); sableAvant(); tenteFixe(); });
  tenteVivante(t);
  chameau(t);
  drapeauFlottant("egypte", 270, 101, 13, 8.6, t, 15);
  coucheFixe("gizeh-palmier", palmier);
  sableQuiVole(t);
}
