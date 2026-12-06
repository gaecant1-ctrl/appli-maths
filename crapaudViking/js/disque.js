// ============================================================
//  ESCALE 6 — LA SALLE DU SERPENT (somme de deux fractions, résultat irréductible)
//  Sous la montagne, une salle immense, reliée à la mer : Jörmungandr, le serpent de mer, s'y repose.
//  Son corps fait une arche autour d'un grand disque de pierre qui ferme le passage. Le disque est gravé
//  en parts égales (le dénominateur commun) ; deux secteurs côte à côte s'allument, l'un bleu, l'autre vert :
//  quelle fraction du disque est allumée ? (sous forme irréductible)
// ============================================================

// ---------- les questions ----------
// k = 0 : même dénominateur (la somme se simplifie) ; 1 : un dénominateur multiple de l'autre ; 2, 3 : dénominateurs quelconques
function mDisque(k) {
  let a, b, c, d;
  const irr = (n, m) => pgcd(n, m) === 1;
  for (let essai = 0; essai < 500; essai++) {
    if (k === 0) { b = d = choisir([4, 6, 8, 9, 10, 12]); }
    else if (k === 1) { const [p, m] = choisir([[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [4, 12], [5, 10], [3, 12], [6, 12], [2, 10]]); [b, d] = Math.random() < .5 ? [p, m] : [m, p]; }
    else { [b, d] = melanger(choisir([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [6, 8], [4, 10], [6, 9], [3, 8], [4, 5], [6, 10], [10, 15], [6, 10], [10, 15], [8, 12]])); }
    a = entier(1, b - 1); c = entier(1, d - 1);
    const M = b * d / pgcd(b, d), N = a * M / b + c * M / d;
    if (!irr(a, b) || !irr(c, d) || N > M) continue;
    if (k === 0 && (irr(N, M) || N === M)) continue;                        // même dénominateur : on veut une somme à simplifier
    if (k > 0 && irr(N, M) && Math.random() < .6) continue;    // le plus souvent, une somme à simplifier
    break;
  }
  const M = b * d / pgcd(b, d), A = a * M / b, C = c * M / d, N = A + C, g = pgcd(N, M), rn = N / g, rd = M / g;
  const ecrit = (n, m) => `${n}/${m}`, res = rd === 1 ? `${rn}` : ecrit(rn, rd);
  const memeDen = b === d;
  const etapes = memeDen
    ? `Même dénominateur : ${ecrit(a, b)} + ${ecrit(c, d)} = ${ecrit(N, M)}.`
    : `Le disque est partagé en ${M} parts : ${[b !== M ? `${ecrit(a, b)} = ${ecrit(A, M)}` : "", d !== M ? `${ecrit(c, d)} = ${ecrit(C, M)}` : ""].filter(Boolean).join(" et ")}, donc ${ecrit(a, b)} + ${ecrit(c, d)} = ${ecrit(A, M)} + ${ecrit(C, M)} = ${ecrit(N, M)}.`;
  const simplifie = g > 1 ? ` On simplifie par ${g} : ${ecrit(N, M)} = ${res}.` : ` ${ecrit(N, M)} est déjà irréductible.`;
  const coul = (c, f) => `<span style="color:${c}">${f}</span>`;
  const html = `Jörmungandr allume une part du disque en <b style="color:#4aa8ff">bleu</b>, puis une autre en <b style="color:#3ddc84">vert</b>, juste à côté. Quelle fraction du disque est allumée ?<div class="gros">${coul("#4aa8ff", frac(a, b))} + ${coul("#3ddc84", frac(c, d))} = ?</div><div class="petit">Écris le résultat sous forme irréductible (simplifiée).</div>`;
  return qMaths(html, 0, etapes + simplifie, { lire: lireFraction, a: rn, b: rd, irreductible: true, placeholder: "une fraction irréductible", disque: { M, A, C, rd } });
}

// ---------- le décor : vue de crapaud, l'image de la salle en fond, habillée ----------
// l'image est calée sur la hauteur (elle déborde à gauche) ; on garde un repère image → monde
const IMG_SALLE = new Image(); IMG_SALLE.src = "img/salle-serpent.jpg?v=1";
// la tête du serpent, découpée dans l'image : on la redessine par-dessus les secteurs allumés
const IMG_TETE = new Image(); IMG_TETE.src = "img/salle-serpent-tete.png?v=1"; const TETE = [796, 136], PIVOT_TETE = [880, 140];
// le disque détouré (ses parties cachées recomposées) : il peut tourner ; et les anneaux qui passent devant lui
const IMG_DISQUE = new Image(); IMG_DISQUE.src = "img/salle-disque.png?v=1";
const IMG_ANNEAUX = new Image(); IMG_ANNEAUX.src = "img/salle-serpent-anneaux.png?v=1"; const ANNEAUX = [731, 474];
const imgPrete = im => im.complete && im.naturalWidth;
const SALLE = { s: 180 / 768, ox: -80 };
const enMonde = (x, y) => [x * SALLE.s + SALLE.ox, y * SALLE.s];
const DISQUE = (() => { const [x, y] = enMonde(905, 360); return { x, y, rMed: 65 * SALLE.s, r: 155 * SALLE.s, rRunes: 185 * SALLE.s }; })();
const lueurAdd = (x, y, r, coul, a) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, .5, x, y, r); g.addColorStop(0, `rgba(${coul},${a})`); g.addColorStop(1, `rgba(${coul},0)`); ctx.fillStyle = g; rond(x, y, r); ctx.restore(); };

function decorDisque(P, t) {
  ctx.fillStyle = "#06080a"; ctx.fillRect(0, 0, L, H);
  if (IMG_SALLE.complete && IMG_SALLE.naturalWidth) ctx.drawImage(IMG_SALLE, SALLE.ox, 0, IMG_SALLE.naturalWidth * SALLE.s, 180);
  // les torches et la flamme bleue qui vacillent
  for (const [ix, iy, c] of [[405, 188, "255,150,60"], [312, 210, "120,190,255"], [1337, 200, "255,150,60"], [145, 232, "255,150,60"]]) {
    const [x, y] = enMonde(ix, iy), f = .5 + .25 * Math.sin(t / 3 + ix) + .15 * Math.sin(t / 1.7 + iy);
    lueurAdd(x, y, 9 + 2 * f, c, .35 * f); lueurAdd(x, y - 1, 2.5, c, .7 * f);
  }
  // les reflets qui bougent sur le lac, à gauche
  for (let k = 0; k < 14; k++) { const [x, y] = enMonde(340 + bruit(k + 3) * 220, 410 + bruit(k + 8) * 140); ctx.fillStyle = `rgba(170,210,240,${.12 + .12 * Math.sin(t / 15 + k * 2)})`; ctx.fillRect(x + Math.sin(t / 25 + k) * 2, y, 3 + bruit(k) * 5, .35); }
  // la poussière qui flotte dans la lumière
  for (let k = 0; k < 18; k++) { const y = (bruit(k + 40) * H - t * .08 * (.5 + bruit(k))) % H; ctx.fillStyle = `rgba(220,230,210,${.15 + .15 * Math.sin(t / 12 + k)})`; rond(bruit(k + 41) * L + Math.sin(t / 40 + k) * 3, y < 0 ? y + H : y, .35); }

  // le disque de pierre, qui tourne sur lui-même (les secteurs et les runes tournent avec lui)
  const { x, y, r, rMed } = DISQUE, rot = P.rot || 0;
  if (imgPrete(IMG_DISQUE)) { const d = IMG_DISQUE.naturalWidth * SALLE.s; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(IMG_DISQUE, -d / 2, -d / 2, d, d); ctx.restore(); }
  // les secteurs bleu et vert, gravés en M parts
  const q = question || questionCorrigee, D = q && q.disque, a0 = -Math.PI / 2 + rot;
  if (D && P.fin < 1) {
    ctx.save(); ctx.globalAlpha = 1 - P.fin;
    const part = 2 * Math.PI / D.M, p = .8 + .2 * Math.sin(t / 10);
    const secteur = (de, n, coul) => { if (n <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.shadowColor = `rgba(${coul},1)`; ctx.shadowBlur = 5 * echelle; ctx.fillStyle = `rgba(${coul},${.55 * p})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0 + de * part, a0 + (de + n) * part); ctx.closePath(); ctx.fill(); ctx.restore(); };
    secteur(0, D.A, "40,150,255");
    secteur(D.A, D.C, "40,255,120");
    // les traits des M parts : gravés sombre, avec un liseré clair
    for (let k = 0; k < D.M; k++) { const a = a0 + k * part, c = Math.cos(a), sn = Math.sin(a); trait([[x, y], [x + c * r, y + sn * r]], "rgba(5,8,10,.85)", .55); trait([[x + c * rMed * .2, y + sn * rMed * .2], [x + c * r, y + sn * r]], "rgba(220,240,230,.35)", .18); }
    ctx.strokeStyle = "rgba(220,240,230,.5)"; ctx.lineWidth = .35; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    // après la réponse : les traits dorés de la fraction irréductible
    if (!question && D.rd !== D.M) { const pd = 2 * Math.PI / D.rd; ctx.save(); ctx.shadowColor = "rgba(255,210,100,.9)"; ctx.shadowBlur = 3 * echelle; for (let k = 0; k < D.rd; k++) { const a = a0 + k * pd; trait([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], "#ffd060", 1); } ctx.restore(); }
    ctx.restore();
  }
  // les quatre runes de la bordure, allumées une à une
  for (let k = 0; k < 4; k++) {
    if (k >= P.runes) continue;
    const a = [-140, -40, 15, 165][k] * Math.PI / 180 + rot, neuf = k === P.runes - 1 ? P.eclat / 40 : 0, f = .8 + .2 * Math.sin(t / 8 + k);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(120,255,220,${.55 * f + .4 * neuf})`; ctx.shadowColor = "rgba(120,255,220,1)"; ctx.shadowBlur = (4 + 6 * neuf) * echelle; ctx.lineWidth = 5.5 * SALLE.s * 30 / 7; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, DISQUE.rRunes, a - .22, a + .22); ctx.stroke(); ctx.restore();
  }
  // la fin : le disque s'ouvre sur un tourbillon de mer, comme un œil qui s'ouvre
  if (P.fin > 0) mondeOuvert(x, y, 150 * SALLE.s * (1 - (1 - P.fin) ** 3), t, P.fin);
  // les anneaux du serpent restent devant le disque
  if (imgPrete(IMG_ANNEAUX)) { const [ax, ay] = enMonde(...ANNEAUX); ctx.drawImage(IMG_ANNEAUX, ax, ay, IMG_ANNEAUX.naturalWidth * SALLE.s, IMG_ANNEAUX.naturalHeight * SALLE.s); }
  // la tête se balance doucement ; quand il parle, elle hoche (on l'écrase un peu depuis la nuque)
  const parle = gardien.etat === "questions" && !!question, cligne = (t % 260) < 6;
  const [px0, py0] = enMonde(...PIVOT_TETE);
  ctx.save(); ctx.translate(px0, py0); ctx.rotate(.035 * Math.sin(t / 55) + (parle ? .025 * Math.sin(t / 9) : 0)); ctx.scale(1, 1 - (parle ? .035 * (.5 + .5 * Math.sin(t / 6)) : 0)); ctx.translate(-px0, -py0);
  if (imgPrete(IMG_TETE)) { const [hx, hy] = enMonde(...TETE); ctx.drawImage(IMG_TETE, hx, hy, IMG_TETE.naturalWidth * SALLE.s, IMG_TETE.naturalHeight * SALLE.s); }
  // les deux yeux : celui de droite, bien en face, et celui de gauche, une fente vue de profil
  if (!cligne) for (const [ix, iy, taille] of [[866, 205, 1], [809, 203, .7]]) {
    const [ex, ey] = enMonde(ix, iy), f = .85 + .15 * Math.sin(t / 9);
    lueurAdd(ex, ey, (parle ? 5 : 3.5) * taille, "255,230,120", (parle ? .8 : .55) * f);
    ctx.save(); ctx.shadowColor = "rgba(255,230,120,1)"; ctx.shadowBlur = 2 * echelle; ctx.fillStyle = `rgba(255,245,190,${.9 * f})`; ovale(ex, ey, .45 * taille, .75 * taille, .3); ctx.restore();
  }
  ctx.restore();
  // le saut : le crapaud bondit du premier plan et plonge dans le tourbillon, en tournoyant, puis tout devient lumière
  if (P.saut > 0) {
    const u = Math.min(1, P.saut / 65), cx = x - 38 + 38 * u, cy = 205 + (y - 205) * u - 60 * Math.sin(Math.PI * u), sc = 2.4 - 2.15 * u;
    if (u < 1) { ctx.save(); ctx.globalAlpha = u > .85 ? (1 - u) / .15 : 1; ctx.translate(cx, cy); if (u > .6) ctx.rotate((u - .6) * 14); ctx.scale(sc, sc); dessinerCrapaud({ x: -HW / 2, y: -HH / 2, auSol: false, dir: 1, vx: 1, vy: u < .5 ? -1 : 1, halo: false, porte: true }, t); ctx.restore(); }
    if (P.saut > 55) { lueurAdd(x, y, 20 + (P.saut - 55) * 3, "200,255,235", Math.min(1, (P.saut - 55) / 30)); ctx.fillStyle = `rgba(235,255,245,${Math.min(1, Math.max(0, (P.saut - 70) / 28))})`; ctx.fillRect(0, 0, L, H); }
  }
  // la nuit autour, au début : on arrive dans la salle
  if (P.t < 50) { ctx.fillStyle = `rgba(0,0,0,${1 - P.t / 50})`; ctx.fillRect(0, 0, L, H); }
}

// le disque ouvert : un tourbillon de mer (un maelström) vu d'en haut, qui aspire tout vers son centre noir
function mondeOuvert(x, y, R, t, f) {
  if (R < .5) return;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, "#000306"); g.addColorStop(.18, "#03141e"); g.addColorStop(.5, "#0b3b4c"); g.addColorStop(1, "#1f6a78");
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  // les bras de la spirale : l'eau tourne de plus en plus vite en s'approchant du centre
  const bras = 7, tour = t / 20;
  for (let k = 0; k < bras; k++) {
    for (const [dec, coul, ep] of [[.35, "0,14,22", 2.2], [0, "200,240,245", .9], [.12, "120,200,210", .5]]) {
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) { const u = i / 50, r = R * (1 - u) ** 1.15, a = k * 2 * Math.PI / bras + dec + tour + 5 * u ** 1.3; i ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.strokeStyle = `rgba(${coul},${coul[0] === "0" ? .55 : .3 + .12 * Math.sin(t / 9 + k)})`; ctx.lineWidth = ep; ctx.stroke();
    }
  }
  // l'écume, aspirée en spirale vers le centre
  for (let k = 0; k < 70; k++) {
    const s = (bruit(k + 90) + t * .003 * (1 + bruit(k + 91))) % 1, r = R * (1 - s) ** 1.2, a = bruit(k + 92) * 6.3 + tour * 1.4 + 5 * s ** 1.3;
    ctx.fillStyle = `rgba(235,252,255,${.7 * Math.min(1, (1 - s) * 2.5)})`; rond(x + Math.cos(a) * r, y + Math.sin(a) * r, .25 + .45 * (1 - s));
  }
  // le trou noir au centre, et une lueur verte qui monte des profondeurs
  const gc = ctx.createRadialGradient(x, y, 0, x, y, R * .3); gc.addColorStop(0, "rgba(0,0,0,1)"); gc.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gc; rond(x, y, R * .3);
  lueurAdd(x, y, R * .18, "120,255,210", (.25 + .1 * Math.sin(t / 7)) * f);
  // le bord : l'écume qui bouillonne contre la pierre
  ctx.globalCompositeOperation = "lighter";
  const gb = ctx.createRadialGradient(x, y, R * .75, x, y, R); gb.addColorStop(0, "rgba(170,240,240,0)"); gb.addColorStop(1, `rgba(170,240,240,${.4 * f})`); ctx.fillStyle = gb; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.save(); ctx.shadowColor = "rgba(170,240,240,1)"; ctx.shadowBlur = 5 * echelle; ctx.strokeStyle = `rgba(225,250,250,${.75 * f})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
