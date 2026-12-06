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
// 4 : somme ou différence, dénominateurs quelconques (on cherche un dénominateur commun : 1/3 + 1/4 = 4/12 + 3/12)
function mLac(k) {
  let a, b, c, d, plus = k % 2 === 0;
  if (k === 4) {
    [b, d] = melanger(choisir([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8], [4, 10], [6, 9], [2, 7], [3, 8], [6, 4]]));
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
  const debut = a === b ? `L'eau du lac arrive tout en haut de l'échelle gravée : ${frac(a, b)}.` : `L'eau du lac arrive aux ${frac(a, b)} de l'échelle gravée dans la pierre.`;
  const html = plus
    ? `L'eau du lac arrive aux ${frac(a, b)} de l'échelle gravée dans la pierre. Une cascade jaillit de la voûte : le lac monte encore de ${frac(c, d)} de l'échelle.<div class="gros">Jusqu'où monte l'eau ?</div><div class="petit">Donne la fraction de l'échelle qui est sous l'eau.</div>`
    : `${debut} Le serpent plonge et ouvre une fissure au fond du lac : un tourbillon se forme, et l'eau baisse de ${frac(c, d)} de l'échelle.<div class="gros">Jusqu'où l'eau arrive-t-elle maintenant ?</div><div class="petit">Donne la fraction de l'échelle qui reste sous l'eau.</div>`;
  return qMaths(html, 0, correction, { lire: lireFraction, a: N / g, b: M / g, placeholder: "une fraction", jauge: { avant: a / b, g0: b, m: M, plus } });
}


// ---------- le décor ----------
const LAC = { corniche: 82, x0: 64, x1: 184, zero: 170, un: 92, piliers: [88, 107, 126, 145, 164], echelle: 54, chute: 150 };
const yEau = v => LAC.zero - (LAC.zero - LAC.un) * v;
const BLOC_PILIER = x => ({ x: x - 6, y: LAC.corniche, w: 12, h: H - LAC.corniche });

// le lindorm, le serpent du lac : il nage d'un bout à l'autre du lac, ses anneaux sortent de l'eau en ondulant ;
// pendant les questions, il vient près de la corniche et dresse la tête hors de l'eau
const SERPENT_N = 26;
function pointsSerpent(P, t, ys) {
  const w = P.leve || 0, pts = [];
  for (let i = 0; i < SERPENT_N; i++) {
    // en nageant : la tête suit un aller-retour d'un bout à l'autre du lac, le corps suit le même chemin, en retard
    const u = (t - i * 9) / 170, sx = 124 + 48 * Math.sin(u), sy = ys + 3 + 4.5 * Math.sin(i * .5 - t / 9) + 9 * Math.sin(u) ** 2;      // il plonge pour faire demi-tour au bout du lac
    // dressé : le cou monte hors de l'eau près de la corniche, le reste du corps ondule sous la surface, derrière lui
    const nx = 96 + i * 3.8, ny = i < 7 ? ys - 22 * Math.pow(1 - i / 7, 1.2) + 1.5 * Math.sin(t / 25) * (1 - i / 7) : ys + 2.5 + 3.5 * Math.sin(i * .55 - t / 10);
    pts.push([sx + (nx - sx) * w, sy + (ny - sy) * w]);
  }
  return pts;
}
function serpentLac(pts, t, ys, dessus, parle) {
  ctx.save();
  if (dessus) { ctx.beginPath(); ctx.rect(0, 0, L, ys); ctx.clip(); }      // seconde passe : seulement ce qui sort de l'eau
  const ep = i => 4.4 * (1 - i / SERPENT_N) + .9;
  // le corps, de la queue vers la tête
  for (let i = SERPENT_N - 1; i > 0; i--) { const [x0, y0] = pts[i], [x1, y1] = pts[i - 1]; trait([[x0, y0], [x1, y1]], "#24584c", ep(i) * 2); }
  for (let i = SERPENT_N - 1; i > 0; i--) { const [x0, y0] = pts[i], [x1, y1] = pts[i - 1]; trait([[x0, y0 + ep(i) * .45], [x1, y1 + ep(i) * .45]], "#7ab89a", ep(i) * .7); }
  // la crête du dos, des écailles claires
  for (let i = 2; i < SERPENT_N - 2; i += 2) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); poly([[-1, -ep(i) * .8], [0, -ep(i) * 1.6], [1, -ep(i) * .8]], "#1a4038"); ctx.fillStyle = "rgba(170,230,200,.5)"; rond(0, 0, ep(i) * .35); ctx.restore(); }
  // la tête : allongée, une collerette, l'œil jaune ; la langue fourchue quand il parle
  const [hx, hy] = pts[0], [px, py] = pts[1], a = Math.atan2(hy - py, hx - px);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.scale(1.45, 1.45);
  poly([[-2, -3.8], [-4.5, -6.5], [-1, -3.2], [-1.5, -6.8], [1, -3]], "#3a8a70");     // la collerette
  ctx.fillStyle = "#2a6656"; ovale(2, 0, 5.4, 3.1); ctx.fillStyle = "#3a7a66"; ovale(5, -.3, 3, 2.1);
  ctx.fillStyle = "#8ac8a8"; ovale(3, 1.4, 4, 1.1);
  ctx.fillStyle = "#f0d040"; rond(3.6, -1.4, 1); ctx.fillStyle = "#101010"; ovale(3.8, -1.4, .3, .8);
  ctx.fillStyle = "#102018"; rond(7.4, -.8, .3);
  if (parle && Math.sin(t / 7) > .2) { trait([[7.8, .3], [11, .4]], "#c83a3a", .4); trait([[11, .4], [12.2, -.4]], "#c83a3a", .3); trait([[11, .4], [12.2, 1.2]], "#c83a3a", .3); }
  ctx.restore();
  ctx.restore();
}
// les remous là où les anneaux traversent la surface
function remousSerpent(pts, t, ys) {
  ctx.strokeStyle = "rgba(210,245,240,.45)"; ctx.lineWidth = .4;
  for (let i = 1; i < SERPENT_N; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - ys) * (y1 - ys) < 0) { const x = (x0 + x1) / 2, r = 3 + Math.sin(t / 6 + i) * .8; ctx.beginPath(); ctx.ellipse(x, ys + .3, r, r * .25, 0, 0, Math.PI * 2); ctx.stroke(); } }
}

function decorLac(P, t) {
  const C = LAC.corniche, ys = yEau(P.aff);
  // la paroi du fond : la roche bleu-vert, les reflets de l'eau qui dansent dessus
  ctx.fillStyle = degrade(0, H, "#0a1416", "#122228", "#0a1214"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 22; k++) { const x = bruit(k + 3) * L, y = 10 + bruit(k + 8) * 150, w = 14 + bruit(k + 1) * 30; poly([[x, y], [x + w, y + 4], [x + w * .8, y + w * .6], [x - 3, y + w * .5]], `rgba(${40 + 20 * bruit(k)},${70 + 20 * bruit(k + 2)},${80},.1)`); }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 14; k++) { const x = LAC.x0 + bruit(k + 60) * (LAC.x1 - LAC.x0), y = ys - 8 - bruit(k + 61) * 50; ctx.fillStyle = `rgba(120,220,220,${.05 + .05 * Math.sin(t / 14 + k * 2)})`; ovale(x + Math.sin(t / 20 + k) * 3, y, 8 + bruit(k) * 8, 1.2); }
  ctx.restore();
  // la voûte, ses pointes de roche
  ctx.fillStyle = "#060a0c"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 8) ctx.lineTo(x, 10 + bruit(x + 1) * 8 + (bruit(x) < .25 ? 12 : 0)); ctx.closePath(); ctx.fill();
  // à gauche, la lumière froide qui vient de la porte runique effondrée
  { const g = ctx.createLinearGradient(0, 0, 50, 0); g.addColorStop(0, "rgba(150,190,255,.22)"); g.addColorStop(1, "rgba(150,190,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 20, 50, 62); }
  // le fond de la salle : des stalactites et des stalagmites, au loin, plus sombres
  for (let k = 0; k < 9; k++) { const x = 70 + k * 13 + bruit(k + 90) * 8, h = 14 + bruit(k + 91) * 26; poly([[x - 3, 16], [x + 3, 16], [x, 16 + h]], "rgba(60,90,96,.5)"); }
  for (let k = 0; k < 8; k++) { const x = 72 + k * 15 + bruit(k + 95) * 8, h = 12 + bruit(k + 96) * 30; poly([[x - 4, LAC.zero + 6], [x + 4, LAC.zero + 6], [x + .5, LAC.zero + 6 - h]], "rgba(50,76,80,.6)"); }
  ctx.fillStyle = "rgba(40,60,64,.7)"; ctx.fillRect(LAC.x0, LAC.zero + 2, LAC.x1 - LAC.x0, H - LAC.zero);
  // des vers luisants, dans la voûte
  for (let k = 0; k < 26; k++) { ctx.fillStyle = `rgba(150,255,220,${.35 + .35 * Math.sin(t / 17 + k * 1.7)})`; rond(bruit(k + 80) * L, 14 + bruit(k + 81) * 22, .5); }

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

  // le serpent : tout le corps sous l'eau (l'eau le teinte), puis ce qui dépasse, par-dessus
  P.leve = anime(P.leve || 0, gardien.etat === "questions" ? 1 : 0, .012);
  const parle = gardien.etat === "questions" && !!question, pts = pointsSerpent(P, t, ys);
  serpentLac(pts, t, ys, false, parle);
  // l'eau du lac, entre les deux corniches
  { const g = ctx.createLinearGradient(0, ys, 0, H); g.addColorStop(0, "rgba(30,90,100,.82)"); g.addColorStop(1, "rgba(6,24,30,.96)"); ctx.fillStyle = g; ctx.fillRect(LAC.x0, ys, LAC.x1 - LAC.x0, H - ys); }
  ctx.fillStyle = `rgba(200,250,250,${.55 + .2 * Math.sin(t / 9)})`; ctx.fillRect(LAC.x0, ys - .3, LAC.x1 - LAC.x0, .7);
  for (let k = 0; k < 10; k++) { const x = LAC.x0 + ((bruit(k + 30) * 120 + t * .15 * (k % 2 ? 1 : -1)) % 120 + 120) % 120; ctx.fillStyle = "rgba(180,240,240,.25)"; ctx.fillRect(x, ys + 2 + bruit(k + 31) * 8, 6 + bruit(k) * 6, .4); }
  if (ecart < -.003) {
    ctx.save(); ctx.translate(F, ys + 1); ctx.strokeStyle = "rgba(220,250,250,.6)"; ctx.lineWidth = .5;
    for (let j = 0; j < 4; j++) { ctx.beginPath(); for (let a = 0; a < Math.PI * 3; a += .2) { const r = 1 + a * 1.6 + j * .5; const an = a + t / 6 + j * 1.6; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r * .28); } ctx.stroke(); }
    ctx.restore();
  }

  serpentLac(pts, t, ys, true, parle); remousSerpent(pts, t, ys);

  // les deux corniches de roche, et le tunnel à droite
  const corniche = (x0, x1, bord) => {
    ctx.fillStyle = degrade(C, H, "#3a4446", "#1a2224"); ctx.beginPath(); ctx.moveTo(x0, H); ctx.lineTo(x0, C); ctx.lineTo(x1, C); for (let y = C; y <= H; y += 8) ctx.lineTo(bord + (bruit(y + x0) - .5) * 5, y); ctx.lineTo(bord, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5a6a66"; ctx.fillRect(x0, C - 1, x1 - x0, 2.2);
    for (let k = 0; k < 10; k++) { ctx.fillStyle = "rgba(90,140,90,.5)"; rond(x0 + bruit(k + x0) * (x1 - x0), C - .6, .7); }
  };
  corniche(0, LAC.x0, LAC.x0); corniche(LAC.x1, L, LAC.x1);
  ctx.fillStyle = "#040606"; ctx.beginPath(); ctx.moveTo(206, C); ctx.lineTo(206, 56); ctx.quadraticCurveTo(222, 40, 238, 56); ctx.lineTo(238, C); ctx.closePath(); ctx.fill();
  if (gardien.etat === "fini") { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(222, 70, 2, 222, 70, 26); g.addColorStop(0, `rgba(180,230,255,${.45 * P.pil[4]})`); g.addColorStop(1, "rgba(180,230,255,0)"); ctx.fillStyle = g; ctx.fillRect(200, 40, 40, 42); ctx.restore(); }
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
  ctx.fillStyle = `rgba(200,250,250,.6)`; ctx.fillRect(X - 7, ys - .3, 14, .7);
  texte("1", X, LAC.un - 4.5, { taille: 4.5, couleur: "#d8ece8" }); texte("0", X, LAC.zero + 3.8, { taille: 4.5, couleur: "#d8ece8" });

  halo(56, C - 8, 16, t, enAttente());
}
