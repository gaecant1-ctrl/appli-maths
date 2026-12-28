// ============================================================
//  ESCALE 5 — LE LAC SOUTERRAIN (somme et différence de deux fractions)
//  Derrière la porte runique, au fond de la caverne : un lac noir, entre deux corniches. Une échelle graduée
//  de 0 à 1 est gravée dans la paroi du fond. le lindorm, un serpent d'eau, garde le lac :
//  une cascade fait monter l'eau (somme), un tourbillon la fait baisser (différence).
//  Chaque bonne réponse fait sortir de l'eau un pilier du gué.
// ============================================================

// ---------- les questions ----------
// k = 0 : somme, même dénominateur ; 1 : différence, même dénominateur ;
// 2 : somme, un dénominateur multiple de l'autre ; 3 : différence, un dénominateur multiple de l'autre ;
// 4 : somme ou différence, dénominateurs quelconques mais petits (dénominateur commun ≤ 12 : 1/3 + 1/4 = 4/12 + 3/12)
function mLac(k) {
  let a, b, c, d, plus = k % 2 === 0;
  if (k === 4) {
    // de petits dénominateurs, et un dénominateur commun jusqu'à 12 (en 6e, le cas général est une découverte)
    [b, d] = melanger(choisir([[2, 3], [2, 3], [3, 4], [3, 4], [2, 5], [4, 6]]));
    const M = b * d / pgcd(b, d);
    plus = Math.random() < .5;
    do { a = entier(1, b - 1); c = entier(1, d - 1); } while (pgcd(a, b) > 1 || pgcd(c, d) > 1 || (plus ? a * M / b + c * M / d > M : a * M / b - c * M / d <= 0));
  } else if (k < 2) {
    d = b = choisir([5, 6, 7, 8, 9, 10, 12]);
    if (k === 0) { a = entier(1, d - 2); c = entier(1, d - 1 - a); }
    else { a = entier(3, d); c = entier(1, a - 1); }
  } else {
    const [p, m] = choisir([[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [4, 12], [5, 10], [3, 12], [6, 12]]);
    const kk = m / p;
    if (k === 2) {
      // a/p + c/m, ou c/m + a/p ; le lac ne déborde pas
      const x = entier(1, p - 1), y = entier(1, m - x * kk);
      [a, b, c, d] = Math.random() < .5 ? [x, p, y, m] : [y, m, x, p];
    } else {
      if (Math.random() < .5) { const x = entier(1, p), y = entier(1, x * kk - 1); [a, b, c, d] = [x, p, y, m]; }   // a/p − c/m
      else { const x = entier(1, p - 1), y = entier(x * kk + 1, m); [a, b, c, d] = [y, m, x, p]; }                  // c/m − a/p
    }
  }
  const M = b * d / pgcd(b, d), A = a * M / b, C = c * M / d, N = plus ? A + C : A - C, g = pgcd(N, M);
  const ecrit = (n, m) => `${n}/${m}`, simple = g > 1 ? ` = ${M / g === 1 ? N / g : `${N / g}/${M / g}`}` : "";
  const memeDen = b === d;
  const conv = memeDen ? "" : `On cherche un dénominateur commun : ${M} (${M} est dans la table de ${b} et dans celle de ${d}). On met tout en ${M}e : ${[b !== M ? `${ecrit(a, b)} = ${ecrit(A, M)}` : "", d !== M ? `${ecrit(c, d)} = ${ecrit(C, M)}` : ""].filter(Boolean).join(" et ")}. `;
  const regle = memeDen ? `Même dénominateur : on ${plus ? "ajoute" : "soustrait"} les numérateurs et on garde le dénominateur. ` : conv;
  const correction = `${regle}${ecrit(a, b)} ${plus ? "+" : "−"} ${ecrit(c, d)} = ${memeDen ? "" : `${ecrit(A, M)} ${plus ? "+" : "−"} ${ecrit(C, M)} = `}${ecrit(N, M)}${simple}.${memeDen ? "" : (plus ? " On n'ajoute" : " On ne soustrait") + " jamais les dénominateurs !"}`;
  /* le serpent parle (comme Loki) : son nom, puis sa phrase entre guillemets ; au futur, l'action n'a pas encore eu lieu */
  /* dans l'énoncé, les fractions sont simplifiées (6/8 s'écrit 3/4) : l'échelle, elle, garde les graduations du bon dénominateur */
  const fs = (n, m) => { const h = pgcd(n, m); return frac(n / h, m / h); };
  const debut = a === b ? `L'eau arrive tout en haut de l'échelle.` : `L'eau arrive ${a / pgcd(a, b) === 1 ? "au" : "aux"} ${fs(a, b)} de l'échelle.`;
  const html = `<div class="muninn-dit">Le serpent du lac : « ${debut} Le niveau va ${plus ? "monter" : "baisser"} de ${fs(c, d)} de l'échelle. »</div>`
    + `<div class="gros">Jusqu'où l'eau ${plus ? "montera" : "descendra"}-t-elle ?</div>`;
  return qMaths(html, 0, "L'eau ne s'est pas arrêtée à ta marque.", { lire: lireFraction, a: N / g, b: M / g, placeholder: "une fraction", jauge: { avant: a / b, g0: b, m: M, plus } });
}


// ---------- le décor ----------
const LAC = { corniche: 82, x0: 64, x1: 240, zero: 170, un: 92, piliers: [88, 107, 126, 145, 164], echelle: 54, chute: 150 };
const yEau = v => LAC.zero - (LAC.zero - LAC.un) * v;

// le lindorm, le serpent du lac : il nage d'un bout à l'autre du lac, ses anneaux sortent de l'eau en ondulant ;
// pendant les questions, il vient près de la corniche et dresse la tête hors de l'eau
const SERPENT_N = 26;
function pointsSerpent(P, t, ys) {
  const w = P.leve || 0, pts = [];
  for (let i = 0; i < SERPENT_N; i++) {
    // en nageant : la tête suit un aller-retour d'un bout à l'autre du lac, le corps suit le même chemin, en retard
    /* il nage de long en large, et aussi en profondeur : il descend vers le fond puis remonte près de la surface (le corps suit la tête, en retard) */
    const u = (t - i * 9) / 170, prof = Math.max(0, Math.min(46, H - ys - 12)), fond = prof * (.5 - .5 * Math.cos(u * 1.7 + 1.1));
    const sx = 124 + 48 * Math.sin(u), sy = ys + 3 + 4.5 * Math.sin(i * .5 - t / 9) + 9 * Math.sin(u) ** 2 + fond;
    // dressé : le cou monte hors de l'eau près de la corniche, le reste du corps ondule sous la surface, derrière lui
    const nx = 96 + i * 3.8, ny = i < 7 ? ys - 22 * Math.pow(1 - i / 7, 1.2) + 1.5 * Math.sin(t / 25) * (1 - i / 7) : ys + 2.5 + 3.5 * Math.sin(i * .55 - t / 10);
    let px = sx + (nx - sx) * w, py = sy + (ny - sy) * w;
    /* le geste du serpent, après la réponse : il frappe la voûte (la cascade) ou plonge ouvrir la fissure (le tourbillon) */
    const gw = P.geste || 0;
    if (gw > 0) {
      const F = LAC.chute; let gx, gy;
      if (P.gesteHaut) {      /* dressé jusqu'à la voûte, la tête contre la roche, au-dessus de la chute */
        if (i < 10) { const v = i / 9; gx = F - 4 + 10 * Math.sin(v * Math.PI) * .6 + v * 4; gy = 24 + (ys - 24) * v; }
        else { gx = F + (i - 9) * 3.4; gy = ys + 3 + 2.5 * Math.sin(i * .6 - t / 8); }
      } else {      /* la tête au fond de l'eau, le dos en arche hors de l'eau, la queue qui fouette */
        if (i < 8) { gx = F - 2 + i * 2.2; gy = ys + 30 - i * 4.2; }
        else { const v = (i - 8) / (SERPENT_N - 9); gx = F + 15 + v * 40; gy = ys + 2 - 10 * Math.sin(v * Math.PI) + 1.5 * Math.sin(t / 5 + i); }
      }
      px += (gx - px) * gw; py += (gy - py) * gw;
    }
    if (P.fuite) {      /* la fin : il se couche dans l'eau, la tête vers la droite, s'enfonce et file vers la droite */
      const f = P.fuite, k = Math.min(1, f / 40);
      const fx = 100 + f * 1.3 - i * 3.7, fy = ys - 6 + Math.max(0, f - 20) * .45 + i * .3 + 3 * Math.sin(i * .6 - t / 8);
      px += (fx - px) * k; py += (fy - py) * k;
    }
    pts.push([px, py + (P.descente || 0)]);      /* la descente : il emporte le crapaud vers le fond */
  }
  return pts;
}
function serpentLac(pts, t, ys, dessus, parle) {
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round";
  if (dessus) { ctx.beginPath(); ctx.rect(0, 0, L, ys); ctx.clip(); }      // seconde passe : seulement ce qui sort de l'eau
  const N = SERPENT_N, sg = pts[0][0] <= pts[Math.min(8, N - 1)][0] ? -1 : 1;      // sg : la tête regarde à gauche (−1) ou à droite (1) ; le dos reste en haut
  // l'épaisseur : un cou un peu plus fin sous la tête, un corps puissant, une queue effilée
  const ep = i => (.6 + 3.5 * Math.pow(1 - i / N, .75)) * (i < 3 ? .8 + i * .07 : 1);
  const nor = i => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(N - 1, i + 1)], dx = ax - bx, dy = ay - by, l = Math.hypot(dx, dy) || 1; return [dy / l * sg, -dx / l * sg]; };
  const D = pts.map((p, i) => { const [nx, ny] = nor(i), w = ep(i); return { x: p[0], y: p[1], nx, ny, w }; });
  const at = (d, k) => [d.x + d.nx * d.w * k, d.y + d.ny * d.w * k];      // k = 1 : le dos, −1 : le ventre
  const bande = (k1, k2, c) => { ctx.fillStyle = c; ctx.beginPath(); D.forEach((d, i) => { const [x, y] = at(d, k1); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); for (let i = N - 1; i >= 0; i--) ctx.lineTo(...at(D[i], k2)); ctx.closePath(); ctx.fill(); };
  // la nageoire du dos, rouge sombre, tendue entre des épines
  ctx.fillStyle = "rgba(150,40,36,.85)"; ctx.beginPath();
  for (let i = 1; i < N - 3; i++) { const d = D[i], h = d.w * (1.1 + .25 * Math.sin(i * 1.7 + t / 12)); const [x0, y0] = at(d, .8); i === 1 ? ctx.moveTo(x0, y0) : ctx.lineTo(x0, y0); ctx.lineTo(d.x + d.nx * (d.w * .8 + h), d.y + d.ny * (d.w * .8 + h)); }
  ctx.lineTo(...at(D[N - 3], .8)); for (let i = N - 3; i >= 1; i--) ctx.lineTo(...at(D[i], .6)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a1412"; ctx.lineWidth = .3; for (let i = 1; i < N - 3; i++) { const d = D[i], h = d.w * (1.1 + .25 * Math.sin(i * 1.7 + t / 12)); ctx.beginPath(); ctx.moveTo(...at(d, .6)); ctx.lineTo(d.x + d.nx * (d.w * .8 + h), d.y + d.ny * (d.w * .8 + h)); ctx.stroke(); }
  // le corps : le contour sombre, le dos vert profond, une bande plus claire, le ventre pâle à plaques
  bande(1.12, -1.12, "#06120f");
  bande(1, -1, "#1d4a40");
  bande(.85, .15, "#2c6c5a");
  bande(.6, .3, "rgba(90,170,140,.35)");
  bande(-.35, -1, "#a9d6bb");
  ctx.strokeStyle = "rgba(40,80,66,.55)"; ctx.lineWidth = .28;
  for (let i = 1; i < N - 1; i++) { ctx.beginPath(); ctx.moveTo(...at(D[i], -.38)); ctx.lineTo(...at(D[i], -.98)); ctx.stroke(); }      // les plaques du ventre
  // les écailles, en petits arcs, et le reflet mouillé sur le dos
  ctx.strokeStyle = "rgba(150,230,200,.3)"; ctx.lineWidth = .22;
  for (let i = 1; i < N - 2; i++) for (const k of [.55, .05]) { const d = D[i], [x, y] = at(d, k + (i % 2) * .2), r = d.w * .32; if (r < .35) continue; const a = Math.atan2(d.ny, d.nx); ctx.beginPath(); ctx.arc(x, y, r, a + Math.PI * .55, a + Math.PI * 1.45); ctx.stroke(); }
  ctx.strokeStyle = "rgba(210,255,240,.5)"; ctx.lineWidth = .4; ctx.beginPath(); for (let i = 2; i < N - 4; i++) { const [x, y] = at(D[i], .72); i === 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  // la tête du lindorm : un museau de dragon, l'arcade sur l'œil d'or, deux cornes, la collerette ; la gueule s'ouvre quand il parle
  const [hx, hy] = pts[0], [px, py] = pts[2], a = Math.atan2(hy - py, hx - px), ouvre = parle ? Math.max(0, Math.sin(t / 7)) : 0;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.scale(1.6, 1.6 * (Math.cos(a) < 0 ? -1 : 1));      /* tête vers la gauche : on la retourne, pour garder les cornes en haut */
  const f = (pts2, c) => { ctx.fillStyle = c; ctx.beginPath(); pts2.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 4 ? ctx.quadraticCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
  // la collerette, des épines reliées par une peau rouge
  f([[-.6, -2.4], [-5.4, -6.2], [-3.4, -2.6], [-7, -3.2], [-3.6, -.6], [-6.4, 1.4], [-2.6, 1.2], [-4.2, 3.6], [-.4, 2.2]], "rgba(150,40,36,.9)");
  ctx.strokeStyle = "#4a1412"; ctx.lineWidth = .25; for (const [ex, ey] of [[-5.4, -6.2], [-7, -3.2], [-6.4, 1.4], [-4.2, 3.6]]) { ctx.beginPath(); ctx.moveTo(-.8, -.2); ctx.lineTo(ex, ey); ctx.stroke(); }
  // les cornes, couleur d'os, recourbées vers l'arrière
  f([[.6, -2.6], [-1.8, -5.8, -5.2, -6.4], [-2, -4.6, -.6, -2.2]], "#d6ccaa"); f([[2, -2.8], [.2, -6.6, -2.6, -8], [-.2, -5.4, 1.2, -2.6]], "#e8dfc0");
  // la mâchoire du bas (elle s'ouvre), l'intérieur de la gueule, la langue
  ctx.save(); ctx.translate(.8, .9); ctx.rotate(ouvre * .35);
  f([[-1, -.2], [3, .2, 8.6, -.1], [9.2, .5, 8.2, 1.2], [4, 2.4, -1.2, 2.2]], "#a9d6bb");
  ctx.strokeStyle = "rgba(40,80,66,.6)"; ctx.lineWidth = .22; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(k * 1.6, .3); ctx.lineTo(k * 1.6 - .2, 1.7); ctx.stroke(); }
  ctx.restore();
  if (ouvre > .05) { f([[1.2, .5], [8.8, .2], [8.6, .9 + ouvre * 3.2], [1.4, 1.6]], "#3a0c10"); if (ouvre > .3) { trait([[7, .9 + ouvre], [11, 1 + ouvre * 1.4]], "#d8404a", .4); trait([[11, 1 + ouvre * 1.4], [12.2, .3 + ouvre * 1.4]], "#d8404a", .3); trait([[11, 1 + ouvre * 1.4], [12.2, 1.8 + ouvre * 1.4]], "#d8404a", .3); } }
  // le crâne et le long museau, en dégradé ; les crocs
  const gh = ctx.createLinearGradient(0, -3.6, 0, 1); gh.addColorStop(0, "#3a8670"); gh.addColorStop(1, "#1d4a40");
  f([[-1.4, -2.4], [1.6, -3.8, 4.6, -2.8], [7.2, -2.1, 9.6, -1.4], [10.6, -.8, 10, .4], [6, .9, 1, 1], [-1.6, 1.2, -1.4, -2.4]], gh);
  ctx.fillStyle = "#f2efe2"; for (const x of [3, 4.6, 6.2, 7.8]) { ctx.beginPath(); ctx.moveTo(x, .55); ctx.lineTo(x + .45, .55); ctx.lineTo(x + .2, 1.5 + (x === 4.6 ? .5 : 0)); ctx.closePath(); ctx.fill(); }
  trait([[1, .7], [6, .65, 9.8, .2]], "#0b1c18", .3);      // la ligne de la bouche
  ctx.fillStyle = "rgba(210,255,240,.35)"; ctx.beginPath(); ctx.ellipse(5.4, -2.5, 3, .45, -.12, 0, Math.PI * 2); ctx.fill();      // le reflet sur le museau
  ctx.fillStyle = "#081410"; ctx.beginPath(); ctx.ellipse(9.1, -1.3, .45, .25, -.3, 0, Math.PI * 2); ctx.fill();      // la narine
  // l'œil d'or qui luit, la pupille fendue, l'arcade sourcilière
  const gl = ctx.createRadialGradient(3, -1.6, .2, 3, -1.6, 3); gl.addColorStop(0, "rgba(255,220,80,.5)"); gl.addColorStop(1, "rgba(255,220,80,0)"); ctx.fillStyle = gl; rond(3, -1.6, 3);
  ctx.fillStyle = "#ffd23a"; ctx.beginPath(); ctx.ellipse(3, -1.5, 1.15, .8, -.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#120a02"; ctx.beginPath(); ctx.ellipse(3.15, -1.5, .25, .72, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.8)"; rond(2.7, -1.8, .2);
  f([[1.4, -2.2], [3, -3.4, 5, -2.4], [3.2, -2.6, 1.4, -2.2]], "#123a32");
  ctx.restore();
  ctx.restore();
}
// les remous là où les anneaux traversent la surface
function remousSerpent(pts, t, ys) {
  ctx.strokeStyle = "rgba(210,245,240,.45)"; ctx.lineWidth = .4;
  for (let i = 1; i < SERPENT_N; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - ys) * (y1 - ys) < 0) { const x = (x0 + x1) / 2, r = 3 + Math.sin(t / 6 + i) * .8; ctx.beginPath(); ctx.ellipse(x, ys + .3, r, r * .25, 0, 0, Math.PI * 2); ctx.stroke(); } }
}

// le fond de la salle du lac, sur le même principe que la caverne de Gungnir : strates de roche bleu-vert, fissures,
// reflets de l'eau qui dansent sur la paroi, lumière froide de l'entrée, stalactites qui gouttent dans le lac, vers luisants, brume sur l'eau
function fondCaverneLac(t, ys) {
  const Z = LAC.zero;
  ctx.fillStyle = degrade(0, H, "#09141a", "#132630", "#0b171c"); ctx.fillRect(0, 0, L, H);
  const strates = ["#16272e", "#132329", "#182a31", "#112026", "#15262c", "#101d22"];
  for (let n = 0; n < strates.length; n++) {
    const y0 = 20 + n * 24; ctx.fillStyle = strates[n]; ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x <= L; x += 10) ctx.lineTo(x, y0 + Math.sin(x / 33 + n * 1.7) * 4 + bruit(x + n * 41) * 3);
    for (let x = L; x >= 0; x -= 10) ctx.lineTo(x, y0 + 15 + Math.sin(x / 45 + n) * 4 + bruit(x + n * 43) * 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,190,190,.07)"; ctx.lineWidth = .6; ctx.beginPath();
    for (let x = 0; x <= L; x += 10) { const y = y0 + Math.sin(x / 33 + n * 1.7) * 4 + bruit(x + n * 41) * 3; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  for (let n = 0; n < 7; n++) { let x = 70 + bruit(n + 810) * 160, y = 24 + bruit(n + 811) * 50; const pts = [[x, y]]; for (let m = 0; m < 5; m++) { x += (bruit(n * 11 + m) - .5) * 10; y += 5 + bruit(n * 5 + m) * 6; pts.push([x, y]); } trait(pts, "rgba(3,7,9,.5)", .6); }
  // les reflets de l'eau qui dansent sur la paroi, au-dessus du lac
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 18; k++) { const x = LAC.x0 + bruit(k + 60) * (LAC.x1 - LAC.x0), y = ys - 8 - bruit(k + 61) * 55; ctx.fillStyle = `rgba(120,220,220,${.05 + .05 * Math.sin(t / 14 + k * 2)})`; ovale(x + Math.sin(t / 20 + k) * 3, y, 8 + bruit(k) * 8, 1.2); }
  // la lumière froide qui entre par la gauche, avec de la poussière qui flotte
  { const g = ctx.createLinearGradient(0, 0, 90, 0); g.addColorStop(0, "rgba(120,170,230,.20)"); g.addColorStop(1, "rgba(120,170,230,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, LAC.corniche); ctx.lineTo(100, LAC.corniche); ctx.lineTo(30, 22); ctx.closePath(); ctx.fill();
    for (let n = 0; n < 12; n++) { const x = (bruit(n + 840) * 80 + t * (.08 + bruit(n + 841) * .1)) % 90, y = 30 + bruit(n + 842) * 48 + Math.sin(t / 30 + n) * 3; ctx.fillStyle = `rgba(200,225,255,${.25 * (1 - x / 90)})`; rond(x, y, .5); } }
  ctx.restore();
  // au fond, de l'autre côté du lac : des stalagmites estompées sur la berge lointaine
  for (let k = 0; k < 9; k++) { const x = 74 + k * 18 + bruit(k + 95) * 8, h = 12 + bruit(k + 96) * 26; poly([[x - 5, Z + 6], [x + 5, Z + 6], [x + 1, Z + 6 - h], [x - .5, Z + 6 - h]], "#172a2f"); trait([[x - 4, Z + 6], [x - .3, Z + 6 - h]], "rgba(140,200,200,.12)", .6); }
  ctx.fillStyle = "rgba(30,50,54,.8)"; ctx.fillRect(LAC.x0, Z + 2, LAC.x1 - LAC.x0, H - Z);
  // la paroi de droite, en relief
  ctx.fillStyle = "#0a1418"; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L - 26, 0); for (let y = 0; y <= H; y += 6) ctx.lineTo(L - 16 - Math.sin(y / 11) * 5 - bruit(y + 870) * 4, y); ctx.lineTo(L, H); ctx.closePath(); ctx.fill();
  trait(Array.from({ length: 31 }, (_, n) => [L - 16 - Math.sin(n * 6 / 11) * 5 - bruit(n * 6 + 870) * 4, n * 6]), "rgba(120,190,190,.12)", .7);
  // la voûte et ses stalactites, effilées, avec un reflet ; certaines gouttent dans le lac (un petit rond sur l'eau)
  ctx.fillStyle = "#060b0d"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 6) ctx.lineTo(x, 9 + bruit(x + 1) * 6); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 15; k++) {
    const x = 6 + k * 16 + bruit(k + 90) * 8, h = 10 + bruit(k + 91) * 28, w = 2.5 + bruit(k + 92) * 2.5; if (Math.abs(x - LAC.chute) < 9) continue;
    poly([[x - w, 10], [x + w, 10], [x + w * .3, 10 + h * .7], [x, 10 + h], [x - w * .3, 10 + h * .7]], "#11201f");
    trait([[x - w * .7, 11], [x - .4, 10 + h * .9]], "rgba(150,210,210,.22)", .5);
    if (k % 3 === 1 && x > LAC.x0 + 4) {
      const c = (t + k * 41) % 100, yb = 10 + h;
      if (c < 55) { ctx.fillStyle = `rgba(170,220,225,${c / 55 * .8})`; rond(x, yb + c / 55, .6 + c / 110); }
      else { const y = yb + (c - 55) * (c - 55) * .1; if (y < ys) { ctx.fillStyle = "rgba(170,220,225,.8)"; rond(x, y, .6); } else { const r = (y - ys) * .06; ctx.strokeStyle = `rgba(190,240,240,${Math.max(0, .55 - r * .08)})`; ctx.lineWidth = .4; ctx.beginPath(); ctx.ellipse(x, ys + .5, r, r * .28, 0, 0, Math.PI * 2); ctx.stroke(); } }
    }
  }
  for (let k = 0; k < 26; k++) { ctx.fillStyle = `rgba(150,255,220,${.3 + .35 * Math.sin(t / 17 + k * 1.7)})`; rond(bruit(k + 80) * L, 8 + bruit(k + 81) * 13, .45); }
}
// une brume légère qui traîne au ras de l'eau (dessinée après l'eau)
function brumeLac(t, ys) { for (let k = 0; k < 5; k++) { const x = LAC.x0 + ((t * .12 + k * 50) % (LAC.x1 - LAC.x0 + 60)) - 30; ctx.fillStyle = "rgba(160,200,205,.05)"; ovale(x, ys - 2 + bruit(k + 920) * 3, 30, 3.5); } }

function decorLac(P, t) {
  const C = LAC.corniche, ys = yEau(P.aff);
  fondCaverneLac(t, ys);

  // les piliers du gué : ils sortent de l'eau un à un, gravés d'une rune qui s'allume
  LAC.piliers.forEach((x, k) => {
    const u = P.pil[k]; if (u <= 0) return;
    const top = H + 8 - (H + 8 - C) * u;
    ctx.fillStyle = degrade(top, H, "#5a6a6a", "#3a4a4c", "#22302e"); ctx.fillRect(x - 6, top, 12, H - top);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x - 6, top, 12, 1.2); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x + 3.5, top, 2.5, H - top);
    for (let j = 1; j < 5; j++) trait([[x - 6, top + j * 18], [x + 6, top + j * 18 + .5]], "rgba(0,0,0,.35)", .4);
    ctx.save(); ctx.shadowColor = "rgba(120,255,220,.9)"; ctx.shadowBlur = 3 * echelle; rune([2, 6, 10, 14, 4][k], x - 3, top + 6, 7, `rgba(140,255,220,${.5 + .4 * u})`, .7); ctx.restore();
    // l'eau qui ruisselle du pilier qui vient de sortir
    if (u < 1 || P.eclat > 0) for (let j = 0; j < 4; j++) { const yy = top + ((t * 1.5 + j * 9) % 30); if (yy < ys) { ctx.fillStyle = "rgba(180,230,240,.6)"; rond(x - 6 + j * 4, yy, .5); } }
  });

  // la cascade qui tombe de la voûte (on ajoute) ou le tourbillon (on retire)
  const ecart = P.cible - P.aff, F = LAC.chute;
  if (ecart > .003) {
    const g = ctx.createLinearGradient(F - 4, 0, F + 4, 0); g.addColorStop(0, "rgba(150,210,230,.2)"); g.addColorStop(.5, "rgba(230,250,255,.8)"); g.addColorStop(1, "rgba(150,210,230,.2)");
    ctx.fillStyle = g; ctx.fillRect(F - 4, 18, 8, ys - 18);
    for (let j = 0; j < 8; j++) { const yy = 18 + ((t * 4 + j * 19) % (ys - 18)); ctx.fillStyle = "rgba(255,255,255,.7)"; rond(F - 3 + bruit(j) * 6, yy, .6); }
    ctx.fillStyle = "rgba(230,250,255,.5)"; for (let j = 0; j < 6; j++) rond(F + Math.cos(t / 3 + j) * 6, ys - Math.abs(Math.sin(t / 4 + j)) * 3, 1);
    ctx.fillStyle = "#0a1012"; ctx.beginPath(); ctx.ellipse(F, 16, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  if (P.choc > 0) {      /* le coup du serpent : des éclats de roche qui tombent de la voûte, ou des bulles qui remontent */
    const u = 1 - P.choc / 40;
    for (let j = 0; j < 9; j++) {
      if (P.gesteHaut) { ctx.fillStyle = `rgba(150,160,155,${1 - u})`; rond(F - 8 + bruit(j + 5) * 16, 20 + u * (ys - 20) * (.4 + bruit(j) * .6), .8 + bruit(j + 9)); }
      else { ctx.fillStyle = `rgba(210,245,250,${.8 * (1 - u)})`; rond(F - 6 + bruit(j + 5) * 12 + Math.sin(u * 9 + j) * 1.5, ys + 26 - u * 28 * (.5 + bruit(j) * .5), .7 + bruit(j + 3) * .8); }
    }
  }
  // le serpent : tout le corps sous l'eau (l'eau le teinte), puis ce qui dépasse, par-dessus
  if (!P.fin) P.leve = anime(P.leve || 0, gardien.etat === "questions" && question && !P.joue ? 1 : 0, .012);      /* il dresse la tête pour parler ; en attente de « Continuer », il nage */
  const parle = gardien.etat === "questions" && !!question, pts = pointsSerpent(P, t, ys); P.ptsSerpent = pts;
  serpentLac(pts, t, ys, false, parle);
  // l'eau du lac, entre les deux corniches
  { const g = ctx.createLinearGradient(0, ys, 0, H); g.addColorStop(0, "rgba(30,90,100,.82)"); g.addColorStop(1, "rgba(6,24,30,.96)"); ctx.fillStyle = g; ctx.fillRect(LAC.x0, ys, LAC.x1 - LAC.x0, H - ys); }
  ctx.fillStyle = `rgba(200,250,250,${.55 + .2 * Math.sin(t / 9)})`; ctx.fillRect(LAC.x0, ys - .3, LAC.x1 - LAC.x0, .7);
  for (let k = 0; k < 10; k++) { const x = LAC.x0 + ((bruit(k + 30) * 176 + t * .15 * (k % 2 ? 1 : -1)) % 176 + 176) % 176; ctx.fillStyle = "rgba(180,240,240,.25)"; ctx.fillRect(x, ys + 2 + bruit(k + 31) * 8, 6 + bruit(k) * 6, .4); }
  if (ecart < -.003) {
    ctx.save(); ctx.translate(F, ys + 1); ctx.strokeStyle = "rgba(220,250,250,.6)"; ctx.lineWidth = .5;
    for (let j = 0; j < 4; j++) { ctx.beginPath(); for (let a = 0; a < Math.PI * 3; a += .2) { const r = 1 + a * 1.6 + j * .5; const an = a + t / 6 + j * 1.6; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r * .28); } ctx.stroke(); }
    ctx.restore();
  }

  brumeLac(t, ys);
  serpentLac(pts, t, ys, true, parle); remousSerpent(pts, t, ys);
  if (P.surTete) {      /* le crapaud accroché sur la tête du serpent, tourné comme lui */
    const [hx, hy] = pts[0], [nx, ny] = pts[2], dir = 1;      /* toujours tourné vers la droite, là où ils vont : il ne se retourne jamais */
    let ang = Math.atan2(hy - ny, hx - nx); if (hx < nx) ang += Math.PI;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.translate(-dir * 1.5, -2.2);
    if (hy > ys + 2) ctx.globalAlpha = Math.max(.12, .7 - (hy - ys - 2) / 40);      /* sous l'eau : voilé, de plus en plus en s'enfonçant */
    dessinerCrapaud({ x: -HW / 2, y: -HH, auSol: true, dir, vx: 0, vy: 0, halo: false, porte: true }, t);
    ctx.restore();
  }

  // la corniche de roche, à gauche (à droite, le lac va jusqu'au bout de la salle)
  const corniche = (x0, x1, bord) => {
    ctx.fillStyle = degrade(C, H, "#3a4446", "#1a2224"); ctx.beginPath(); ctx.moveTo(x0, H); ctx.lineTo(x0, C); ctx.lineTo(x1, C); for (let y = C; y <= H; y += 8) ctx.lineTo(bord + (bruit(y + x0) - .5) * 5, y); ctx.lineTo(bord, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5a6a66"; ctx.fillRect(x0, C - 1, x1 - x0, 2.2);
    // la roche de la corniche : des strates, des fissures, des blocs plus clairs ou plus sombres, la lumière de l'entrée sur le haut
    for (let k = 0; k < 6; k++) { const y = C + 10 + k * 15; trait(Array.from({ length: 9 }, (_, n) => [x0 + n * (x1 - x0) / 8, y + Math.sin(n + k) * 2 + bruit(n + k * 9 + 950) * 2]), "rgba(0,0,0,.28)", .5); }
    for (let k = 0; k < 9; k++) { const x = x0 + 4 + bruit(k + 960) * (x1 - x0 - 12), y = C + 6 + bruit(k + 961) * (H - C - 14), w = 6 + bruit(k + 962) * 8; poly([[x, y], [x + w, y + 1], [x + w - 1, y + 6], [x + 1, y + 5]], bruit(k + 963) < .5 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.14)"); }
    for (let k = 0; k < 4; k++) { let x = x0 + 8 + bruit(k + 970) * (x1 - x0 - 16), y = C + 3; const pts = [[x, y]]; for (let m = 0; m < 4; m++) { x += (bruit(k * 5 + m + 971) - .5) * 6; y += 4 + bruit(k * 3 + m) * 5; pts.push([x, y]); } trait(pts, "rgba(0,0,0,.4)", .5); }
    { const g = ctx.createLinearGradient(x0, C, x0, C + 30); g.addColorStop(0, "rgba(140,180,230,.12)"); g.addColorStop(1, "rgba(140,180,230,0)"); ctx.fillStyle = g; ctx.fillRect(x0, C, x1 - x0, 30); }
    for (let k = 0; k < 10; k++) { ctx.fillStyle = "rgba(90,140,90,.5)"; rond(x0 + bruit(k + x0) * (x1 - x0), C - .6, .7); }
  };
  corniche(0, LAC.x0, LAC.x0);
  // l'échelle gravée dans la pierre de la corniche de gauche, au bord de l'eau : de 0 (en bas) à 1 (en haut)
  const X = LAC.echelle;
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(X - 7, LAC.un - 9, 14, LAC.zero - LAC.un + 16); ctx.strokeStyle = "rgba(160,180,175,.35)"; ctx.lineWidth = .5; ctx.strokeRect(X - 7, LAC.un - 9, 14, LAC.zero - LAC.un + 16);
  ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(X - 4.5, LAC.un, 9, LAC.zero - LAC.un);
  ctx.strokeStyle = "rgba(220,240,235,.8)"; ctx.lineWidth = .5; ctx.strokeRect(X - 4.5, LAC.un, 9, LAC.zero - LAC.un);
  const n = P.grad || 1;
  for (let k = 1; k < n; k++) { const y = LAC.zero - (LAC.zero - LAC.un) * k / n; trait([[X - 4.5, y], [X + 4.5, y]], "rgba(220,240,235,.9)", .45); }
  // en rouge, les graduations de la situation de départ (le dénominateur de la première fraction), qui dépassent de l'échelle
  const n0 = P.grad0 || 0;
  if (n0 > 1 && n0 !== n) for (let k = 1; k < n0; k++) { const y = LAC.zero - (LAC.zero - LAC.un) * k / n0; trait([[X - 6.5, y], [X + 1.5, y]], "#ff5a4a", .8); }
  if (n0 > 1) { const y = yEau(P.depart); trait([[X - 7.5, y], [X - 4.5, y]], "#ff5a4a", 1.4); }
  ctx.fillStyle = "rgba(30,90,100,.4)"; ctx.fillRect(X - 7, ys, 14, LAC.zero - ys + 7);
  if (P.marque != null) {      /* la réponse de l'élève, marquée sur l'échelle : l'eau s'y arrêtera-t-elle ? */
    const y = yEau(Math.min(1.06, Math.max(0, P.marque))), ok = P.verdict === "ok", ko = P.verdict === "ko";
    const c = ok ? "#7dffa0" : ko ? "#ff6a5a" : "#ffd36a";
    trait([[X - 4.5, y], [X + 4.5, y]], c, .9);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X + 5, y); ctx.lineTo(X + 10, y - 3); ctx.lineTo(X + 10, y + 3); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = `rgba(200,250,250,.6)`; ctx.fillRect(X - 7, ys - .3, 14, .7);
  texte("1", X, LAC.un - 4.5, { taille: 4.5, couleur: "#d8ece8" }); texte("0", X, LAC.zero + 3.8, { taille: 4.5, couleur: "#d8ece8" });

  halo(56, C - 8, 16, t, enAttente());
}
