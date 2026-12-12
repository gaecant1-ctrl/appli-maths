// ============================================================
//  Téléportation — DÉCOR : LA GRANDE MURAILLE DE CHINE, un matin de brume
//  Illustration à aplats, codes forts de la Chine : des montagnes en couches comme sur un lavis d'encre,
//  la muraille qui serpente sur les crêtes, la tour de guet et son drapeau, le chemin de ronde crénelé
//  vu par les yeux du crapaud, le vieux pin tordu et ses lanternes rouges, l'étal de raviolis à la vapeur,
//  un cerf-volant dragon, des grues, la brume qui glisse dans les vallées.
//  Même principe que Paris : les couches fixes sont peintes une fois (coucheFixe), seul ce qui bouge est redessiné.
// ============================================================
const CHINE = {
  tour: { x: 240, w: 26, haut: 46, bas: 74 },          // la tour de guet, sur le sommet
  chemin: { g0: [-34, 186], g1: [186, 118], d0: [352, 186], d1: [214, 118] }   // le chemin de ronde : bord gauche et bord droit, du près au loin
};
const BRIQUE = "#c4ad86", BRIQUE_C = "#dcc7a0", BRIQUE_O = "#8c7655", ROUGE_CH = "#c8261c", OR_CH = "#e8b84a";

// une crête de montagne : des pics doux, comme au pinceau
function crete(x, y0, amp, s) {
  const a = (Math.sin(x * .017 + s) + 1) / 2, b = (Math.sin(x * .043 + s * 2.3) + 1) / 2, c = (Math.sin(x * .11 + s * 5) + 1) / 2;
  return y0 - amp * (.62 * Math.pow(a, 1.7) + .28 * b + .1 * c);
}
function montagne(y0, amp, s, coul, bas = 140) {
  ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(0, bas);
  for (let x = 0; x <= L; x += 2) ctx.lineTo(x, crete(x, y0, amp, s));
  ctx.lineTo(L, bas); ctx.closePath(); ctx.fill();
}
// un voile de brume posé au pied d'une crête
function voileBrume(y, h, a) { const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, "rgba(245,238,228,0)"); g.addColorStop(.5, `rgba(245,238,228,${a})`); g.addColorStop(1, "rgba(245,238,228,0)"); ctx.fillStyle = g; ctx.fillRect(0, y - h, L, 2 * h); }

// ---------- LE CIEL ET LES MONTAGNES LOINTAINES ----------
function cielChine() {
  const g = ctx.createLinearGradient(0, 0, 0, 120);
  g.addColorStop(0, "#86a9bf"); g.addColorStop(.45, "#c9d2cf"); g.addColorStop(.8, "#f1dcc2"); g.addColorStop(1, "#f6e3c9");
  ctx.fillStyle = g; ctx.fillRect(0, 0, L, 130);
  // le soleil pâle du matin, à travers la brume
  lueurAdd(92, 46, 60, "255,236,205", .45);
  ctx.fillStyle = "rgba(255,244,222,.95)"; rond(92, 46, 8);
  // de longs nuages effilés
  for (const [x, y, w] of [[40, 24, 70], [210, 16, 90], [300, 34, 50]]) { ctx.fillStyle = "rgba(255,248,238,.55)"; ovale(x, y, w / 2, 1.6); ovale(x + w * .15, y + 2.4, w / 3, 1.1); }
  // les montagnes, de la plus lointaine (pâle, bleutée) à la plus proche (verte)
  montagne(84, 34, 1.3, "#b9c4c6"); voileBrume(86, 6, .55);
  montagne(96, 32, 4.1, "#9eb0b1"); voileBrume(98, 6, .5);
  montagne(108, 30, 2.2, "#819a95");
  // la muraille lointaine, qui serpente sur cette crête, avec ses petites tours
  murailleLointaine(108, 30, 2.2);
  voileBrume(112, 7, .55);
  montagne(122, 22, 5.6, "#6a8676"); voileBrume(124, 6, .45);
}
function murailleLointaine(y0, amp, s) {
  const y = x => crete(x, y0, amp, s) + 1.4;
  ctx.strokeStyle = "#cdbb98"; ctx.lineWidth = 1.3; ctx.lineCap = "round"; ctx.beginPath();
  for (let x = 0; x <= 200; x += 2) x ? ctx.lineTo(x, y(x)) : ctx.moveTo(x, y(x));
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,80,62,.45)"; ctx.lineWidth = .4; ctx.beginPath();
  for (let x = 0; x <= 200; x += 2) x ? ctx.lineTo(x, y(x) + .8) : ctx.moveTo(x, y(x) + .8);
  ctx.stroke();
  // les petites tours, posées sur la muraille
  for (const x of [14, 52, 96, 138, 182]) { const yy = y(x); ctx.fillStyle = "#c9b693"; ctx.fillRect(x - 1.6, yy - 3.6, 3.2, 3.6); ctx.fillStyle = "rgba(90,80,62,.5)"; ctx.fillRect(x + .4, yy - 3.6, 1.2, 3.6); ctx.fillStyle = "rgba(60,50,40,.6)"; ctx.fillRect(x - .5, yy - 2.6, .8, 1.2); }
}

// ---------- LE CERF-VOLANT DRAGON (il ondule) et les grues ----------
function cerfVolant(t) {
  const hx = 150 + Math.sin(t / 40) * 4, hy = 24 + Math.sin(t / 27) * 2.5;
  // la ficelle, qui descend vers le chemin de ronde
  trait([[hx, hy + 2], [hx - 10, hy + 60], [118, 182]], "rgba(70,60,50,.35)", .25);
  // la queue : des disques rouges et or, de plus en plus petits, qui ondulent
  for (let k = 14; k >= 1; k--) {
    const x = hx + 4 + k * 3.4, y = hy + 1 + Math.sin(t / 6 - k * .6) * (1 + k * .18) + k * .55, r = 2.4 - k * .1;
    ctx.fillStyle = k % 2 ? ROUGE_CH : OR_CH; rond(x, y, r);
    ctx.fillStyle = "rgba(255,255,255,.25)"; rond(x - r * .3, y - r * .3, r * .35);
  }
  // la tête du dragon : rouge, des cornes, un œil, une barbiche
  ctx.fillStyle = ROUGE_CH; ovale(hx, hy, 4.2, 3.2);
  poly([[hx - 2, hy - 2.6], [hx - 4.4, hy - 6.4], [hx - .6, hy - 3]], OR_CH);
  poly([[hx + 1.2, hy - 2.8], [hx + 1.4, hy - 6.6], [hx + 2.8, hy - 2.4]], OR_CH);
  ctx.fillStyle = OR_CH; ovale(hx - 3.2, hy + 1, 2.2, 1.4);
  ctx.fillStyle = "#fff6dc"; rond(hx - 1, hy - .6, 1.1); ctx.fillStyle = NOIR; rond(hx - 1.2, hy - .6, .55);
  trait([[hx - 4.6, hy + 1.6], [hx - 7, hy + 3 + Math.sin(t / 5)], [hx - 8.5, hy + 2]], OR_CH, .35);
  trait([[hx - 4.4, hy + .6], [hx - 7.4, hy - .6 + Math.sin(t / 6)]], OR_CH, .3);
}
function grues(t) {
  for (let k = 0; k < 3; k++) {
    const x = (t * .18 + k * 18 + 40) % (L + 60) - 30, y = 52 - k * 3 + Math.sin(t / 30 + k) * 1.5, b = Math.sin(t / 5 + k * 1.3) * 1.6;
    trait([[x - 3.4, y - b], [x, y], [x + 3.4, y - b]], "rgba(60,62,66,.6)", .45);
    trait([[x, y], [x + 2.4, y + .2]], "rgba(60,62,66,.6)", .3);
  }
}

// ---------- LA COLLINE, LA MURAILLE QUI GRIMPE ET LA TOUR DE GUET ----------
function collineChine() {
  // la colline verte, éclairée par la gauche
  const pts = [[108, 132], [140, 122], [172, 112], [200, 98], [222, 84], [242, 72], [256, 68], [270, 71], [292, 82], [320, 90], [320, 134], [108, 134]];
  poly(pts, "#55715d");
  poly([[200, 98], [222, 84], [242, 72], [256, 68], [252, 90], [230, 112], [200, 122]], "rgba(150,170,120,.25)");
  // des bosquets de pins, en petites masses sombres
  for (let k = 0; k < 26; k++) {
    const x = 120 + bruit(k + 40) * 196, yh = x < 256 ? 132 - (x - 108) * .45 : 68 + (x - 256) * .35, y = yh + 4 + bruit(k + 90) * 16;
    if (y > 132) continue;
    ctx.fillStyle = "#3e5747"; ovale(x, y, 3.2 + bruit(k) * 2, 1.6); ovale(x + 1.4, y - 1.2, 2.2, 1.2);
    ctx.fillStyle = "rgba(160,180,130,.25)"; ovale(x - 1, y - 1.4, 1.8, .6);
  }
  murailleGrimpe();
  tourDeGuet();
}
// la muraille grimpe du bout du chemin de ronde jusqu'au pied de la tour
function murailleGrimpe() {
  const G = [[186, 118], [204, 104], [224, 88], [242, 74]], D = [[214, 118], [228, 106], [244, 91], [258, 75]];
  // la face extérieure, dans l'ombre, sous le bord droit
  poly([...D, [258, 81], [245, 99], [230, 114], [216, 126]], BRIQUE_O);
  for (let k = 0; k < 9; k++) { const u = k / 9, a = lerpP(D[0], D[3], u); trait([[a[0], a[1] + 1.5], [a[0] + 1.6, a[1] + 6]], "rgba(60,48,32,.35)", .25); }
  // le dessus : le chemin, en escalier
  poly([...G, ...[...D].reverse()], BRIQUE);
  for (let k = 1; k < 16; k++) { const u = k / 16, a = lerpP(G[0], G[3], u), b = lerpP(D[0], D[3], u); trait([a, b], "rgba(110,92,66,.55)", .3); }
  // les créneaux, de chaque côté, de plus en plus petits vers la tour
  for (const [bord, dx] of [[G, -1], [D, 1]]) {
    for (let k = 0; k < 12; k++) {
      const u = k / 12, p = lerpP(bord[0], bord[3], u), h = 3.2 - 1.8 * u, w = 1.8 - .8 * u;
      ctx.fillStyle = dx < 0 ? BRIQUE_C : BRIQUE; ctx.fillRect(p[0] - w / 2 + dx * .4, p[1] - h, w, h);
    }
  }
}
function tourDeGuet() {
  const { x, w, haut, bas } = CHINE.tour;
  // le corps de la tour, éclairé à gauche
  poly([[x, bas], [x + 1, haut], [x + w - 1, haut], [x + w, bas]], BRIQUE);
  poly([[x + w * .62, haut], [x + w - 1, haut], [x + w, bas], [x + w * .62, bas]], "rgba(100,80,55,.4)");
  // les assises de briques
  for (let y = haut + 3; y < bas; y += 2.6) trait([[x + .6, y], [x + w - .6, y]], "rgba(110,92,66,.35)", .2);
  // le bandeau, puis les créneaux du sommet
  ctx.fillStyle = BRIQUE_C; ctx.fillRect(x - .6, haut - 1, w + 1.2, 1.6);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k > 3 ? "#a88f6a" : BRIQUE_C; ctx.fillRect(x - .4 + k * (w + .8) / 6 + .4, haut - 4.4, (w + .8) / 6 - 1.6, 3.6); }
  // les fenêtres en arc, sombres, avec une lueur dans l'une
  for (const [fx, fy] of [[x + 5, haut + 9], [x + 12, haut + 9], [x + 19, haut + 9], [x + 8.5, haut + 19], [x + 16, haut + 19]]) {
    ctx.fillStyle = "#3a2e22"; ctx.fillRect(fx - 1.6, fy, 3.2, 4); ctx.beginPath(); ctx.arc(fx, fy, 1.6, Math.PI, 0); ctx.fill();
  }
  // la porte du bas
  ctx.fillStyle = "#2e241a"; ctx.fillRect(x + w / 2 - 2.6, bas - 7, 5.2, 7); ctx.beginPath(); ctx.arc(x + w / 2, bas - 7, 2.6, Math.PI, 0); ctx.fill();
  // le socle du mât, au centre du toit
  ctx.fillStyle = "#6e5a40"; ctx.fillRect(x + w / 2 - 1.2, haut - 2.2, 2.4, 1.4);
}

// ---------- LE CHEMIN DE RONDE, vu par les yeux du crapaud ----------
// u = 0 tout près, u = 1 au bout ; une répartition en perspective (les créneaux rétrécissent vers le loin)
const uPersp = (k, n) => { const z = 1 + k * 7 / n; return (1 - 1 / z) / (1 - 1 / 8); };
function cheminDeRonde() {
  const { g0, g1, d0, d1 } = CHINE.chemin;
  // les dalles du chemin
  const g = ctx.createLinearGradient(0, 118, 0, 180); g.addColorStop(0, "#b7a27c"); g.addColorStop(1, "#d2bf99");
  poly([g0, d0, d1, g1], g);
  // les joints des dalles : des rangées en perspective, et des lignes qui filent vers le loin
  for (let k = 1; k < 18; k++) { const u = uPersp(k, 18), a = lerpP(g0, g1, u), b = lerpP(d0, d1, u); trait([a, b], "rgba(120,100,72,.45)", .35 - .2 * u); }
  for (let k = 1; k < 9; k++) { const v = k / 9; trait([lerpP(g0, d0, v), lerpP(g1, d1, v)], "rgba(120,100,72,.3)", .25); }
  // des herbes folles entre les dalles
  for (let k = 0; k < 14; k++) { const u = bruit(k + 5) * .7, v = bruit(k + 17), a = lerpP(lerpP(g0, d0, v), lerpP(g1, d1, v), u), s = 1.4 - u; trait([a, [a[0] - .6 * s, a[1] - 1.8 * s]], "#6f8a4e", .3); trait([a, [a[0] + .7 * s, a[1] - 1.5 * s]], "#7f9a58", .3); }
  parapet(g0, g1, 40, 7, -1);
  parapet(d0, d1, 30, 5, 1);
}
// un parapet crénelé le long d'un bord du chemin (h0 : hauteur tout près ; h1 : au loin)
function parapet(p0, p1, h0, h1, cote) {
  const N = 30, haut = u => { const p = lerpP(p0, p1, u); return [p[0], p[1] - lerp(h0, h1, u)]; };
  // la face intérieure du parapet
  ctx.fillStyle = cote < 0 ? "#b39c76" : "#a48d68"; ctx.beginPath();
  for (let k = 0; k <= N; k++) { const p = lerpP(p0, p1, uPersp(k, N)); k ? ctx.lineTo(...p) : ctx.moveTo(...p); }
  for (let k = N; k >= 0; k--) ctx.lineTo(...haut(uPersp(k, N)));
  ctx.closePath(); ctx.fill();
  // les assises de briques
  for (let r = 1; r < 6; r++) {
    ctx.strokeStyle = "rgba(100,82,58,.35)"; ctx.lineWidth = .3; ctx.beginPath();
    for (let k = 0; k <= N; k++) { const u = uPersp(k, N), p = lerpP(p0, p1, u), h = lerp(h0, h1, u) * r / 6; k ? ctx.lineTo(p[0], p[1] - h) : ctx.moveTo(p[0], p[1] - h); }
    ctx.stroke();
  }
  // les créneaux : un sur deux est plein, de plus en plus petits vers le loin
  for (let k = 0; k < N; k += 2) {
    const u0 = uPersp(k, N), u1 = uPersp(k + 1, N), a = haut(u0), b = haut(u1), hm = lerp(h0, h1, u0) * .32;
    poly([a, b, [b[0], b[1] - hm], [a[0], a[1] - hm]], cote < 0 ? BRIQUE_C : "#bba57f");
    trait([[a[0], a[1] - hm], [b[0], b[1] - hm]], "rgba(255,240,210,.5)", .3 * (1 - u0) + .1);
    // la meurtrière, dans les créneaux tout proches
    if (u0 < .45) { const m = lerpP(a, b, .5); ctx.fillStyle = "rgba(50,40,28,.7)"; ctx.fillRect(m[0] - .4 * (1 - u0), m[1] - hm * .75, .8 * (1 - u0), hm * .45); }
  }
  // l'arête du parapet, côté chemin
  ctx.strokeStyle = "rgba(80,64,44,.5)"; ctx.lineWidth = .4; ctx.beginPath();
  for (let k = 0; k <= N; k++) { const p = lerpP(p0, p1, uPersp(k, N)); k ? ctx.lineTo(...p) : ctx.moveTo(...p); }
  ctx.stroke();
}

// ---------- L'ÉTAL DE RAVIOLIS, sur le chemin de ronde ----------
function etalRaviolis() {
  const x0 = 236, x1 = 316, toit = 108, plan = 146;
  // les poteaux de bois laqué rouge
  for (const x of [x0 + 3, x1 - 3]) { ctx.fillStyle = "#8e2018"; ctx.fillRect(x - 1.4, toit + 4, 2.8, 176 - toit); ctx.fillStyle = "rgba(255,200,160,.25)"; ctx.fillRect(x - 1.2, toit + 4, .7, 176 - toit); }
  // le comptoir
  poly([[x0 - 2, plan], [x1 + 2, plan], [x1 + 2, plan + 4], [x0 - 2, plan + 4]], "#7a4a26");
  poly([[x0, plan + 4], [x1, plan + 4], [x1, 176], [x0, 176]], "#9b5e30");
  for (let x = x0 + 6; x < x1; x += 8) trait([[x, plan + 5], [x, 175]], "rgba(60,30,12,.35)", .4);
  ctx.fillStyle = OR_CH; ctx.fillRect(x0, plan + 8, x1 - x0, 1);
  // le toit : une bâche rouge à bord festonné et liseré d'or, aux coins relevés
  poly([[x0 - 8, toit + 6], [x0 - 4, toit - 4], [x1 + 4, toit - 4], [x1 + 8, toit + 6]], ROUGE_CH);
  poly([[x0 - 4, toit - 4], [x1 + 4, toit - 4], [x1 + 2, toit - 1], [x0 - 2, toit - 1]], "rgba(255,170,120,.3)");
  ctx.fillStyle = ROUGE_CH; for (let x = x0 - 6; x < x1 + 7; x += 5) { ctx.beginPath(); ctx.arc(x + 2.5, toit + 6, 2.5, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = OR_CH; ctx.fillRect(x0 - 8, toit + 5, x1 - x0 + 16, .8);
  poly([[x0 - 8, toit + 6], [x0 - 12, toit + 1], [x0 - 7, toit + 3]], ROUGE_CH);
  poly([[x1 + 8, toit + 6], [x1 + 12, toit + 1], [x1 + 7, toit + 3]], ROUGE_CH);
  // l'enseigne : le caractère « 茶 » (le thé), en or sur fond rouge sombre
  poly([[x0 + 30, toit + 10], [x0 + 50, toit + 10], [x0 + 50, toit + 20], [x0 + 30, toit + 20]], "#6d140f");
  ctx.strokeStyle = OR_CH; ctx.lineWidth = .5; ctx.strokeRect(x0 + 30.6, toit + 10.6, 18.8, 8.8);
  texte("茶", x0 + 40, toit + 15.4, { taille: 7, couleur: OR_CH, police: "serif" });
  // sur le comptoir : la pile de paniers vapeur en bambou
  for (let k = 0; k < 3; k++) { const y = plan - 3 - k * 3.6; poly([[x0 + 10, y + 3.4], [x0 + 26, y + 3.4], [x0 + 26, y], [x0 + 10, y]], k % 2 ? "#d6b16e" : "#c9a15c"); trait([[x0 + 10, y + 3.4], [x0 + 26, y + 3.4]], "#8a6a36", .4); for (let i = 1; i < 6; i++) trait([[x0 + 10 + i * 2.7, y + .3], [x0 + 10 + i * 2.7, y + 3.1]], "rgba(130,96,48,.45)", .2); }
  ctx.fillStyle = "#c9a15c"; ovale(x0 + 18, plan - 10.8, 8.4, 1.6); ctx.fillStyle = "#e0c088"; ovale(x0 + 18, plan - 11.4, 5, 1);
  // une assiette de raviolis
  ctx.fillStyle = "#f2ede2"; ovale(x0 + 40, plan - .8, 8, 1.8); ctx.fillStyle = "#6a9ac6"; ovale(x0 + 40, plan - .8, 6.6, 1.3);
  for (const dx of [-4, -1, 2, 5]) { ctx.fillStyle = "#f7ecd4"; ovale(x0 + 40 + dx, plan - 2, 1.9, 1.3); ctx.fillStyle = "rgba(200,170,120,.6)"; ovale(x0 + 40 + dx, plan - 1.4, 1.6, .4); }
  // la théière et deux tasses
  ctx.fillStyle = "#4f6e5a"; ovale(x0 + 60, plan - 3.4, 4.2, 3.4); ctx.fillStyle = "#5f8068"; ovale(x0 + 59, plan - 4.6, 2.4, 1.4);
  trait([[x0 + 64, plan - 4], [x0 + 67, plan - 6.4]], "#4f6e5a", .9); ctx.strokeStyle = "#4f6e5a"; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(x0 + 55.8, plan - 3.6, 2, Math.PI * .6, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = "#3e5a48"; ovale(x0 + 60, plan - 7, 1.4, .6); rond(x0 + 60, plan - 7.6, .5);
  for (const dx of [70, 75]) { ctx.fillStyle = "#f2ede2"; poly([[x0 + dx - 1.6, plan - 2.4], [x0 + dx + 1.6, plan - 2.4], [x0 + dx + 1.1, plan], [x0 + dx - 1.1, plan]], "#f2ede2"); ctx.fillStyle = "#6a9ac6"; ctx.fillRect(x0 + dx - 1.4, plan - 1.6, 2.8, .4); }
  // une lanterne ronde sous le toit, à droite
  lanterne(x1 - 10, toit + 16, 1, 0);
}
// la vapeur qui monte des paniers et de la théière
function vapeurEtal(t) {
  for (let k = 0; k < 9; k++) {
    const u = (t / 70 + k / 9) % 1, base = k % 3 === 2 ? [303, 138] : [254 + (k % 3) * 2, 135];
    const x = base[0] + Math.sin(u * 6 + k) * 2 * u, y = base[1] - u * 26;
    ctx.fillStyle = `rgba(255,255,255,${.4 * Math.sin(u * Math.PI)})`; ovale(x, y, 1.4 + u * 2.6, 1 + u * 1.6);
  }
}

// ---------- LE VIEUX PIN et SES LANTERNES ROUGES ----------
function pinTordu() {
  // le tronc tordu, qui sort du bord gauche et s'avance au-dessus du vide
  ctx.strokeStyle = "#4a3a2c"; ctx.lineCap = "round";
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-4, 92); ctx.bezierCurveTo(12, 78, 4, 52, 22, 38); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, 40); ctx.bezierCurveTo(36, 30, 52, 34, 76, 22); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 50); ctx.bezierCurveTo(-2, 40, 4, 22, -4, 12); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(46, 30); ctx.bezierCurveTo(52, 18, 62, 14, 70, 8); ctx.stroke();
  ctx.strokeStyle = "rgba(255,230,200,.25)"; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-2, 89); ctx.bezierCurveTo(12, 76, 3, 52, 21, 37); ctx.stroke();
  // les aiguilles, en nuages plats et sombres (comme sur les peintures)
  for (const [x, y, rx, ry] of [[-2, 10, 16, 5], [16, 26, 15, 4.6], [40, 22, 16, 4.4], [66, 10, 14, 4.2], [80, 22, 12, 3.8], [6, 44, 10, 3.6], [-2, 30, 10, 4]]) {
    ctx.fillStyle = "#24402f"; ovale(x, y, rx, ry);
    ctx.fillStyle = "#2f5038"; ovale(x - rx * .15, y - ry * .35, rx * .8, ry * .55);
    ctx.fillStyle = "rgba(170,200,140,.22)"; ovale(x - rx * .3, y - ry * .55, rx * .5, ry * .25);
  }
}
// une lanterne rouge : x, y = le haut ; s = la taille ; b = le balancement
function lanterne(x, y, s, b) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(b); ctx.scale(s, s);
  lueurAdd(0, 6, 9, "255,120,60", .35);
  ctx.fillStyle = "#3a2a1e"; ctx.fillRect(-2.2, 0, 4.4, 1.4);
  const g = ctx.createRadialGradient(-1.2, 4.4, .5, 0, 5.6, 5.6); g.addColorStop(0, "#ff6a3a"); g.addColorStop(.6, ROUGE_CH); g.addColorStop(1, "#7e130d");
  ctx.fillStyle = g; ovale(0, 5.8, 4.6, 4.4);
  ctx.strokeStyle = "rgba(90,15,8,.55)"; ctx.lineWidth = .25; for (const k of [-2.6, 0, 2.6]) { ctx.beginPath(); ctx.ellipse(0, 5.8, Math.abs(k) * .9 + .3, 4.4, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = OR_CH; ctx.fillRect(-2.4, 1.2, 4.8, .9); ctx.fillRect(-2.4, 9.8, 4.8, .9);
  // le gland
  trait([[0, 10.7], [0, 12.4]], OR_CH, .4); for (const dx of [-.7, 0, .7]) trait([[0, 12.4], [dx, 15.4]], ROUGE_CH, .35);
  ctx.restore();
}
function lanternesPin(t) {
  for (const [x, y, fil, s, k] of [[24, 36, 10, 1, 0], [44, 31, 16, .9, 1], [62, 24, 9, .8, 2]]) {
    const b = Math.sin(t / 22 + k * 1.7) * .12;
    trait([[x, y], [x - Math.sin(b) * fil, y + fil]], "rgba(40,30,20,.7)", .3);
    lanterne(x - Math.sin(b) * fil, y + fil, s, b);
  }
}

// ---------- LA BRUME qui glisse dans la vallée ----------
function brumeChine(t) {
  for (let k = 0; k < 6; k++) {
    const x = ((t * (.05 + k * .012) + k * 70) % (L + 160)) - 80, y = 104 + (k % 3) * 9;
    ctx.fillStyle = `rgba(248,242,232,${.22 + .06 * (k % 2)})`; ovale(x, y, 50 + k * 6, 3.4 + (k % 2) * 1.4);
  }
}

// ---------- LE DÉCOR COMPLET ----------
function decorMuraille(t) {
  coucheFixe("chine-ciel", cielChine);
  grues(t);
  cerfVolant(t);
  brumeChine(t);
  coucheFixe("chine-colline", collineChine);
  drapeauFlottant("chine", CHINE.tour.x + CHINE.tour.w / 2, 25, 11, 7.3, t, 18.8);
  coucheFixe("chine-chemin", () => { cheminDeRonde(); etalRaviolis(); });
  vapeurEtal(t);
  coucheFixe("chine-pin", pinTordu);
  lanternesPin(t);
}
