// ============================================================
//  ESCALE — LA LANCE D'ODIN (calcul astucieux, en temps limité)
//  Derrière la porte runique, dans la caverne : Gungnir, la lance d'Odin, qui ne manque jamais sa cible,
//  descend de la voûte, la pointe vers le crapaud. Elle descend par paliers pendant toute la série
//  (temps global). Si sa pointe arrive sur le crapaud, son casque le sauve : −2 points, et toute la série recommence.
// ============================================================

// ---------- le temps : la lance descend d'un palier toutes les DUREE_PALIER images ----------
const LANCE = { paliers: 8, dureePalier: 360, rallonge: 30, haut: 52, bas: 138, x: 120, sol: 150 };      /* 8 paliers de 12 s (1 min 36 s pour les 8 calculs) ; à chaque série ratée, +1 s par palier */

// ---------- les questions : 8 sortes de calcul astucieux ----------
const enGros = (s, r, c) => qMaths(`Calcule astucieusement :<div class="gros">${s}</div>`, r, c);
function qLance(k) {
  if (k === 0) {      // regrouper deux termes qui font 100
    const a = entier(11, 89), b = 100 - a, c = entier(12, 88), t = melanger([a, b, c]);      /* dans n'importe quel ordre */
    return enGros(t.join(" + "), 100 + c, `${a} + ${b} = 100`);
  }
  if (k === 1) {      // un produit qui fait 100 (ou 10)
    const [p, q] = choisir([[4, 25], [2, 50], [5, 20], [2, 5]]), n = entier(11, 49), t = choisir([[p, n, q], [q, n, p], [n, p, q].reverse()]);
    return enGros(t.join(" × "), p * q * n, `${p} × ${q} = ${p * q}`);
  }
  if (k === 2) {      // × 9, × 11, × 99
    const m = choisir([9, 11, 99]), n = entier(2, 10);      /* le multiplicateur : un nombre entre 1 et 10 */
    return enGros(choisir([`${n} × ${m}`, `${m} × ${n}`]), n * m, `${n} × ${m}`);
  }
  if (k === 3) {      // ajouter ou soustraire 99, 98, 199
    const m = choisir([99, 98, 199]), plus = Math.random() < .5, a = plus ? entier(123, 678) : entier(m + 25, m + 480);
    return enGros(`${a} ${plus ? "+" : "−"} ${m}`, plus ? a + m : a - m, "");
  }
  if (k === 4) {      // factoriser une somme : 37 × 64 + 37 × 36 = 37 × 100
    const a = entier(12, 89), b = entier(11, 89), c = 100 - b;
    return enGros(`(${a} × ${b}) + (${a} × ${c})`, a * 100, "");      /* parenthèses : pas de priorités opératoires en 6e */
  }
  if (k === 5) {      // factoriser une différence : 23 × 112 − 23 × 12 = 23 × 100
    const a = entier(12, 89), c = entier(11, 89), b = c + 100;
    return enGros(`(${a} × ${b}) − (${a} × ${c})`, a * 100, "");
  }
  if (k === 6) {      // diviser par morceaux : (100n + an) : n = 100 + a, a entre 1 et 10 (324 : 3 = 300 : 3 + 24 : 3)
    const n = entier(2, 9), a = entier(1, 10);
    return enGros(`${100 * n + a * n} : ${n}`, 100 + a, "");
  }
  // les décimaux : des termes qui font 10, ou un produit qui fait 10
  if (Math.random() < .5) {
    const a = entier(11, 89) / 10, b = Math.round((10 - a) * 10) / 10, c = entier(11, 89) / 10, t = choisir([[a, c, b], [b, c, a]]);
    return enGros(t.map(nb).join(" + "), Math.round((10 + c) * 10) / 10, "");
  }
  const [p, q] = choisir([[2.5, 4], [0.5, 20], [1.25, 8]]), n = entier(3, 19);
  return enGros(choisir([[p, n, q], [q, n, p]]).map(nb).join(" × "), p * q * n, "");
}

// ---------- le temps qui passe, le choc sur le casque, la fin ----------
// l'entrée : le crapaud avance dans le tunnel jusqu'au milieu ; deux lances tombent de la voûte et se plantent de part et d'autre de lui
const ENTREE_LANCE = { marche: 0, gauche: 10, droite: 26, fin: 50, ecart: 17 };      /* l'horloge P.t part quand le crapaud arrive au milieu ; ecart : de quoi bouger un peu entre les deux lances */
const HAUT_CRAPAUD = 11;      /* du sol au haut du casque */
// la fin : le crapaud, libre, bondit vers la droite ; un mur de roche ferme le tunnel. Quand il s'éloigne de dessous Gungnir,
// elle tombe et se plante ; une onde de choc court sur le sol et brise le mur ; il peut sortir
const FIN_LANCE = { chute: 12, impact: 22, onde: 2.6 };      /* onde : sa vitesse (pixels par image) */
const MUR_LANCE = { x: 196, w: 18 };
const chuteLance = (P, t0) => Math.max(0, Math.min(1, (P.t - t0) / 9));      /* 0 : en haut, 1 : plantée */
function majLance(P) {
  if (P.arrive) P.t++;      /* l'entrée : l'élève mène le crapaud au milieu ; alors les lances tombent */
  if (P.t === ENTREE_LANCE.gauche + 9 || P.t === ENTREE_LANCE.droite + 9) { son("rocher"); P.secousse = 8; }
  if (P.secousse > 0) P.secousse--;
  if (P.t === ENTREE_LANCE.fin) { poserQuestion(); son("cor"); }      /* Gungnir descend de la voûte : le temps commence */
  bougerCrapaudLance(P);
  // les lances qui encadrent le crapaud remontent d'un cran à chaque bonne réponse (et retombent si la série recommence)
  const lv = gardien.etat === "fini" ? 1 : gardien.justes * .018, av = P.leve; P.leve = anime(P.leve, lv, gardien.etat === "fini" ? .02 : .004);      /* un peu (≈ 3 pixels) par bonne réponse : elles bloquent toujours ; à la 8e, elles remontent dans la voûte et libèrent le passage */
  if (av > .02 && P.leve < .005 && lv === 0) { son("rocher"); P.secousse = 8; }
  if (P.eclat > 0) P.eclat--;
  if (P.choc) { if (++P.choc.t > 70) P.choc = null; }
  // la lance rejoint son palier : elle tombe d'un coup sec, rebondit un peu
  const vise = P.fin ? P.palier : P.choc ? (P.choc.t > 18 ? 0 : LANCE.paliers) : P.palier;      /* au choc : la pointe frappe le casque, puis remonte */
  P.vit = (P.vit + (vise - P.aff) * (P.choc && P.choc.t > 18 ? .01 : .09)) * .72; P.aff += P.vit;
  // la fin : les lances sont remontées, le crapaud sort par la droite ; alors Gungnir tombe, se plante, le sol tremble et s'ouvre
  if (P.fin) {
    P.fin++;
    if (P.tombe) {
      const k = ++P.tombe, casse = FIN_LANCE.impact + Math.round((MUR_LANCE.x - LANCE.x) / (FIN_LANCE.onde * 1.15));
      if (k === FIN_LANCE.impact) { son("magie"); P.secousse = 10; }
      if (k === casse) { son("rocher"); son("glace"); P.secousse = 14; P.murCasse = 1; afficherQuestion(); }
    }
    if (P.murCasse) P.murCasse++;
    if (P.sorti && ++P.sorti === 20) plateauFranchi();
    return;
  }
  // le temps ne court que pendant la série (pas pendant le bouton « Continuer »)
  if (P.t < ENTREE_LANCE.fin || gardien.etat !== "questions" || suiteEnAttente || P.choc) return;
  if (++P.chrono < LANCE.dureePalier + (P.rate || 0) * LANCE.rallonge) return;
  P.chrono = 0; P.palier++; son("pion");
  if (P.palier < LANCE.paliers) return;
  // la pointe arrive sur le crapaud : son casque le sauve ; −5 points, et toute la série recommence
  P.choc = { t: 0 }; P.palier = 0; P.rate = (P.rate || 0) + 1; son("glace");      /* la série suivante : 1 s de plus par palier */
  const pf = niv.pointFaux; niv.pointFaux = 5;      /* la lance qui touche : −5 points (une erreur de calcul reste à −2), même entre deux calculs */
  traiterReponse(false, question || { correction: "", html: "" }); niv.pointFaux = pf;
  gardien.justes = 0; P.ordre = null; majCompteur();      /* la nouvelle série : un nouvel ordre */
  const r = $("retour"); if (r) r.textContent = "🪖 Ton casque t'a sauvé ! La lance remonte : tu recommences toute la série.";
}

// ---------- le crapaud entre les lances : il se déplace en sautant ; s'il touche la pointe de Gungnir, −1 point ----------
function bougerCrapaudLance(P) {
  if (P.coup > 0) P.coup--;
  if (P.etinc && ++P.etinc.t > 24) P.etinc = null;
  if (P.sorti) return;
  const X = LANCE.x, libre = !suiteEnAttente && !P.choc && (!P.arrive || P.t >= ENTREE_LANCE.fin);
  if (!P.arrive && P.cx >= X - 3) { P.arrive = true; P.cx = Math.min(P.cx, X + 3); }
  if (P.fin && !P.tombe && P.cx > X + 30) { P.tombe = 1; afficherQuestion(); }      /* il s'éloigne de dessous Gungnir : elle tombe */
  if (P.murCasse && P.cx > L + 10) { P.sorti = 1; return; }      /* il est sorti, par la brèche */
  // le même mouvement que sur les autres plateaux : il marche (← →) et saute (↑)
  const auSol = P.h <= 0, vMarche = auSol ? 2.6 : 1.9;
  if (libre) {
    if (touches.saut && auSol) { P.vy = 6; son("saut"); }
    if (touches.gauche) { P.vx = -vMarche; P.dir = -1; }
    else if (touches.droite) { P.vx = vMarche; P.dir = 1; }
    else P.vx *= auSol ? .55 : .8;
  } else P.vx *= .5;
  P.vy = Math.max(P.vy - .5, -7); P.h += P.vy; P.cx += P.vx;
  if (P.h <= 0) { P.h = 0; P.vy = 0; }
  // les deux lances plantées le retiennent (tant qu'elles ne sont pas remontées)
  if (!P.arrive) P.cx = Math.max(6, P.cx);
  else if (P.leve < .9) { const m = ENTREE_LANCE.ecart - 9; P.cx = Math.max(X - m, Math.min(X + m, P.cx)); }
  else P.cx = Math.max(10, Math.min(P.murCasse ? L + 40 : MUR_LANCE.x - 13, P.cx));      /* libre : pas en arrière ; le mur l'arrête tant qu'il tient */
  // la pointe de Gungnir : s'il la touche (en sautant), −1 point, et il retombe
  const tip = LANCE.haut + (LANCE.bas - LANCE.haut) * P.aff / LANCE.paliers, haut = LANCE.sol - P.h - HAUT_CRAPAUD;
  if (!P.coup && !P.choc && !P.fin && Math.abs(P.cx - X) < 9 && haut < tip + .5) {
    P.coup = 40; P.vy = Math.min(P.vy, -1); P.etinc = { t: 0, y: tip }; son("glace");
    parcours.points = Math.max(0, parcours.points - 1); eleve.points = parcours.points; sauverEleve(); majPoints(-1);
    const r = $("retour"); if (r && !suiteEnAttente) { r.className = "ko"; r.textContent = "⚡ Tu as touché la pointe de Gungnir : −1 point !"; }
    if (parcours.points <= 0) apres(30, finDePartie);
  }
}

// ---------- le dessin ----------
// le mur de roche qui ferme le tunnel, à droite ; brisé par l'onde de choc, il vole en éclats
function murLance(P) {
  const { x: x0, w } = MUR_LANCE, S = LANCE.sol, k = P.murCasse || 0;
  if (!k) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, S); ctx.clip();      /* le mur s'arrête au sol */
    ctx.fillStyle = "#151c20"; ctx.fillRect(x0, 0, w, S);
    for (let j = 0; j < 14; j++) { const y = 6 + j * 11, dx = bruit(j + 500) * 4; poly([[x0 - 2 + dx, y], [x0 + w + 1, y + 2 + bruit(j + 501) * 3], [x0 + w - 1, y + 12], [x0 + dx, y + 11]], `rgb(${44 + bruit(j) * 18 | 0},${54 + bruit(j + 1) * 14 | 0},${58 + bruit(j + 2) * 14 | 0})`); trait([[x0 + dx, y + 11], [x0 + w - 1, y + 12]], "rgba(0,0,0,.5)", .5); }
    ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(x0 - 1, 0, 1.5, S);
    ctx.restore(); ctx.fillStyle = "rgba(0,0,0,.4)"; ovale(x0 + w / 2, S + 1, w * .7, 1.5);
    return;
  }
  // l'écroulement : chaque bloc du mur se détache (ceux du bas d'abord, frappés par l'onde), bascule et tombe ; ils roulent un peu et s'empilent en tas
  for (let j = 13; j >= 0; j--) {
    const y0 = 6 + j * 11, dx = bruit(j + 500) * 4, d = (13 - j) * 1.2, tt = Math.max(0, k - d), sz = 9 + bruit(j + 503) * 3;
    const vx = (bruit(j + 504) - .35) * 2.4, vy = -1.2 - bruit(j + 505) * 1.4, repos = LANCE.sol - 3 - (j % 4) * 4 - bruit(j + 506) * 3;
    let x = x0 + w / 2 + dx + vx * tt, y = y0 + 6 + vy * tt + .22 * tt * tt, a = (bruit(j + 507) - .5) * .25 * tt;
    if (y > repos) { y = repos; const tSol = (-vy + Math.sqrt(vy * vy + .88 * (repos - y0 - 6))) / .44; x = x0 + w / 2 + dx + vx * (tSol + Math.min(10, tt - tSol) * .3); a = (bruit(j + 507) - .5) * .25 * tSol; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    poly([[-sz / 2, -sz * .45], [sz / 2, -sz * .35], [sz * .45, sz * .45], [-sz * .5, sz * .4]], `rgb(${44 + bruit(j) * 18 | 0},${54 + bruit(j + 1) * 14 | 0},${58 + bruit(j + 2) * 14 | 0})`);
    trait([[-sz * .5, sz * .4], [sz * .45, sz * .45]], "rgba(0,0,0,.5)", .5); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(-sz / 2, -sz * .45, sz, 1);
    ctx.restore();
  }
  // des petits cailloux qui tombent de la voûte, au-dessus de la brèche
  if (k < 70) for (let j = 0; j < 10; j++) { const tt = k - j * 5; if (tt < 0) continue; const y = 10 + .2 * tt * tt; if (y > LANCE.sol) continue; ctx.fillStyle = "#3a4448"; rond(x0 - 4 + bruit(j + 560) * (w + 10), y, .8 + bruit(j + 561)); }
}
// le sol frappé par Gungnir : des fissures partent du pied de la lance, puis, à droite, la roche s'effondre et ouvre un passage vers le bas
function ondeGungnir(k, tip, t) {
  const X = LANCE.x, I = FIN_LANCE.impact;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  // Gungnir se charge : sa pointe s'illumine de plus en plus
  const ch = Math.min(1, k / I), g = ctx.createRadialGradient(X, tip - 6, 0, X, tip - 6, 8 + ch * 22);
  g.addColorStop(0, `rgba(255,240,190,${.3 + .6 * ch})`); g.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = g; rond(X, tip - 6, 8 + ch * 22);
  // puis l'onde part : des anneaux d'or qui grandissent depuis la pointe
  if (k >= I) for (const d of [0, 6, 12]) {
    const r = (k - I - d) * FIN_LANCE.onde * 1.15; if (r <= 0 || r > MUR_LANCE.x - X + 30) continue;
    const a = Math.max(0, 1 - r / (MUR_LANCE.x - X + 30)) * (d ? .45 : .9);
    ctx.strokeStyle = `rgba(255,225,150,${a})`; ctx.lineWidth = d ? 1 : 2.2; ctx.beginPath(); ctx.arc(X, tip - 6, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// une lance plantée dans le sol, la pointe en bas (yp : la pointe), la hampe vers le haut
function lancePlantee(x, yp, vib) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, LANCE.sol + .5); ctx.clip();      /* la pointe s'enfonce dans le sol : on n'en voit que le haut */
  ctx.translate(x, yp); ctx.rotate(vib * .02);
  const g = ctx.createLinearGradient(-2, 0, 2, 0); g.addColorStop(0, "#3a2410"); g.addColorStop(.5, "#8a5c2c"); g.addColorStop(1, "#4a2e14");
  ctx.fillStyle = g; ctx.fillRect(-1.5, -yp - 14, 3, yp + 2);      /* la hampe monte jusque dans la voûte */
  for (const y of [-16, -46]) { const o = ctx.createLinearGradient(-2.3, 0, 2.3, 0); o.addColorStop(0, "#8a6418"); o.addColorStop(.5, "#ffe08a"); o.addColorStop(1, "#9a7020"); ctx.fillStyle = o; ctx.fillRect(-2.3, y, 4.6, 2); }
  const o = ctx.createLinearGradient(-4, 0, 4, 0); o.addColorStop(0, "#7a5410"); o.addColorStop(.5, "#f2d070"); o.addColorStop(1, "#7a5410"); ctx.fillStyle = o;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4.5, -7, 2, -13); ctx.lineTo(-2, -13); ctx.quadraticCurveTo(-4.5, -7, 0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// le fond de la caverne : strates de roche, parois en relief, stalactites qui gouttent, runes d'Odin gravées, lumière froide de l'entrée, flaque, brume
function fondCaverneLance(t, S, X) {
  // la paroi du fond, en strates de roche bleu-gris (plus claire au centre, autour de Gungnir)
  ctx.fillStyle = degrade(0, S, "#0a1114", "#16232a", "#101a1f"); ctx.fillRect(0, 0, L, S);
  const strates = ["#1b2a31", "#17252b", "#1d2d34", "#152127", "#1a282e", "#131e23"];
  for (let n = 0; n < strates.length; n++) {
    const y0 = 22 + n * 22; ctx.fillStyle = strates[n]; ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x <= L; x += 10) ctx.lineTo(x, y0 + Math.sin(x / 37 + n * 1.3) * 4 + bruit(x + n * 31) * 3);
    for (let x = L; x >= 0; x -= 10) ctx.lineTo(x, y0 + 14 + Math.sin(x / 41 + n) * 4 + bruit(x + n * 37) * 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,160,170,.07)"; ctx.lineWidth = .6; ctx.beginPath();      /* le fil clair du haut de chaque strate */
    for (let x = 0; x <= L; x += 10) { const y = y0 + Math.sin(x / 37 + n * 1.3) * 4 + bruit(x + n * 31) * 3; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  { const g = ctx.createRadialGradient(X, 70, 10, X, 70, 120); g.addColorStop(0, "rgba(90,120,130,.16)"); g.addColorStop(1, "rgba(90,120,130,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, S); }
  // des fissures dans la roche
  for (let n = 0; n < 7; n++) { let x = 20 + bruit(n + 610) * 200, y = 26 + bruit(n + 611) * 60; const pts = [[x, y]]; for (let m = 0; m < 5; m++) { x += (bruit(n * 9 + m) - .5) * 10; y += 5 + bruit(n * 7 + m) * 6; pts.push([x, y]); } trait(pts, "rgba(3,6,8,.55)", .6); }
  // les runes d'Odin gravées dans la paroi, de part et d'autre de Gungnir : elles luisent doucement
  ctx.save(); ctx.font = "9px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const runes = "ᚷᚢᛜᚾᛁᚱ";
  for (let n = 0; n < 6; n++) {
    const x = n < 3 ? X - 62 + n * 13 : X + 36 + (n - 3) * 13, y = 92 + (n % 3 === 1 ? -4 : 0), a = .25 + .2 * Math.sin(t / 25 + n);
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillText(runes[n], x + .5, y + .5);
    ctx.shadowColor = "rgba(255,200,90,.9)"; ctx.shadowBlur = 4 * (typeof echelle === "number" ? echelle : 1); ctx.fillStyle = `rgba(255,205,110,${a})`; ctx.fillText(runes[n], x, y); ctx.shadowBlur = 0;
  }
  ctx.restore();
  // la lumière froide qui entre par la gauche (la porte effondrée), avec de la poussière qui flotte dedans
  { ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createLinearGradient(0, 0, 110, 0); g.addColorStop(0, "rgba(120,170,230,.20)"); g.addColorStop(1, "rgba(120,170,230,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(0, S); ctx.lineTo(120, S); ctx.lineTo(40, 50); ctx.closePath(); ctx.fill();
    for (let n = 0; n < 14; n++) { const x = (bruit(n + 640) * 90 + t * (.08 + bruit(n + 641) * .1)) % 100, y = 60 + bruit(n + 642) * 85 + Math.sin(t / 30 + n) * 3; ctx.fillStyle = `rgba(200,225,255,${.25 * (1 - x / 100)})`; rond(x, y, .5); }
    ctx.restore(); }
  // les stalagmites du fond, estompées
  for (let k = 0; k < 9; k++) { const x = 14 + k * 26 + bruit(k + 295) * 10, h = 12 + bruit(k + 296) * 20; if (Math.abs(x - X) < 28 || x > 186) continue; poly([[x - 5, S], [x + 5, S], [x + 1, S - h], [x - .5, S - h]], "#1a272c"); trait([[x - 4, S], [x - .3, S - h]], "rgba(140,180,190,.12)", .6); }
  // les parois de côté, en relief : la roche avance vers nous à gauche et à droite
  ctx.fillStyle = "#0b1316"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, 0);
  for (let y = 0; y <= 60; y += 6) ctx.lineTo(14 + Math.sin(y / 9) * 4 + bruit(y + 660) * 4, y); ctx.lineTo(0, 66); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L - 30, 0); for (let y = 0; y <= S; y += 6) ctx.lineTo(L - 22 - Math.sin(y / 11) * 5 - bruit(y + 670) * 4, y); ctx.lineTo(L, S); ctx.closePath(); ctx.fill();
  trait(Array.from({ length: 26 }, (_, n) => [L - 22 - Math.sin(n * 6 / 11) * 5 - bruit(n * 6 + 670) * 4, n * 6]), "rgba(120,160,170,.12)", .7);
  // la voûte, et ses stalactites : effilées, un reflet sur le côté, et des gouttes qui tombent
  ctx.fillStyle = "#060a0c"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); for (let x = L; x >= 0; x -= 6) ctx.lineTo(x, 9 + bruit(x + 101) * 6); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 15; k++) {
    const x = 6 + k * 16 + bruit(k + 290) * 8, h = 10 + bruit(k + 291) * 26, w = 2.5 + bruit(k + 292) * 2.5; if (Math.abs(x - X) < 12) continue;
    poly([[x - w, 10], [x + w, 10], [x + w * .3, 10 + h * .7], [x, 10 + h], [x - w * .3, 10 + h * .7]], "#121c20");
    trait([[x - w * .7, 11], [x - .4, 10 + h * .9]], "rgba(150,190,200,.22)", .5);
    if (k % 4 === 1) {      /* une goutte qui se forme, tombe, et fait un petit rond par terre */
      const c = (t + k * 37) % 90, yb = 10 + h;
      if (c < 50) { ctx.fillStyle = `rgba(170,210,220,${c / 50 * .8})`; rond(x, yb + c / 50, .6 + c / 100); }
      else { const y = yb + (c - 50) * (c - 50) * .1; if (y < S) { ctx.fillStyle = "rgba(170,210,220,.8)"; rond(x, y, .6); } else { const r = (y - S) * .08; ctx.strokeStyle = `rgba(170,210,220,${Math.max(0, .5 - r * .1)})`; ctx.lineWidth = .4; ctx.beginPath(); ctx.ellipse(x, S + 2, r, r * .3, 0, 0, Math.PI * 2); ctx.stroke(); } }
    }
  }
  // des vers luisants dans la voûte
  for (let k = 0; k < 26; k++) { ctx.fillStyle = `rgba(150,255,220,${.25 + .35 * Math.sin(t / 17 + k * 1.7)})`; rond(bruit(k + 180) * L, 8 + bruit(k + 181) * 12, .45); }
  // le sol : un bord inégal, des galets éclairés par le dessus, une flaque qui reflète l'or de Gungnir
  ctx.fillStyle = degrade(S, H, "#2b363a", "#1b2428", "#0d1315"); ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, S);
  for (let x = 0; x <= L; x += 8) ctx.lineTo(x, S + (bruit(x + 700) - .5) * 1.2); ctx.lineTo(L, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(200,225,230,.10)"; ctx.fillRect(0, S, L, .8);
  ctx.fillStyle = "rgba(150,190,200,.10)"; ovale(X + 2, S + 9, 26, 3.2);      /* la flaque */
  { const g = ctx.createRadialGradient(X, S + 9, 0, X, S + 9, 18); g.addColorStop(0, "rgba(255,210,120,.18)"); g.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = g; ovale(X, S + 9, 20, 2.6); }
  for (let k = 0; k < 22; k++) {
    const x = bruit(k + 310) * L, y = S + 4 + bruit(k + 311) * 24, r = 1.5 + bruit(k + 312) * 3 * (y - S) / 20;
    if (Math.abs(x - X) < 28 && y < S + 13) continue;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(x + .6, y + r * .35, r, r * .4);
    ctx.fillStyle = `rgb(${46 + bruit(k) * 20 | 0},${58 + bruit(k) * 16 | 0},${62 + bruit(k) * 14 | 0})`; ovale(x, y, r, r * .55);
    ctx.fillStyle = "rgba(200,225,230,.18)"; ovale(x - r * .3, y - r * .25, r * .45, r * .18);
  }
  // une brume légère qui traîne au ras du sol
  for (let k = 0; k < 5; k++) { const x = ((t * .15 + k * 60) % (L + 80)) - 40; ctx.fillStyle = "rgba(150,180,190,.05)"; ovale(x, S - 2 + bruit(k + 720) * 3, 34, 4); }
}

function decorLance(P, t) {
  const { x: X, sol: S } = LANCE;
  ctx.save(); if (P.secousse > 0) ctx.translate((bruit(P.t) - .5) * P.secousse * .5, (bruit(P.t + 9) - .5) * P.secousse * .4);
  fondCaverneLance(t, S, X);

  // Gungnir : la pointe à la hauteur du palier ; au-dessus, la hampe jusqu'à la voûte
  const tip0 = LANCE.haut + (LANCE.bas - LANCE.haut) * P.aff / LANCE.paliers, uc = 0;
  const tip = tip0 + (S + 12 - tip0) * uc * uc, PT = 17, ht = tip - PT, hb = -14, HAMPE = ht - hb;      /* la hampe est immense : elle sort de la voûte */
  if (uc > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, S + .5); ctx.clip(); }      /* plantée : la pointe disparaît dans le sol */
  // (la hampe monte jusque dans la voûte : pas de chaîne)
  // la hampe de frêne, gravée, et ses bagues d'or
  { const g = ctx.createLinearGradient(X - 2, 0, X + 2, 0); g.addColorStop(0, "#3a2410"); g.addColorStop(.5, "#8a5c2c"); g.addColorStop(1, "#4a2e14"); ctx.fillStyle = g; }
  ctx.fillRect(X - 1.8, hb, 3.6, HAMPE);
  for (let y = ht - 15; y > 0; y -= 11) trait([[X - 1.6, y], [X + 1.6, y + 2]], "rgba(0,0,0,.4)", .35);
  for (const y of [ht - 4, ht - 30]) { const g = ctx.createLinearGradient(X - 2.6, 0, X + 2.6, 0); g.addColorStop(0, "#8a6418"); g.addColorStop(.5, "#ffe08a"); g.addColorStop(1, "#9a7020"); ctx.fillStyle = g; ctx.fillRect(X - 2.6, y, 5.2, 2.2); }
  // la pointe d'or, en feuille, gravée de runes qui brillent de plus en plus quand elle approche
  const proche = Math.min(1, P.aff / LANCE.paliers);
  { const g = ctx.createLinearGradient(X - 5, 0, X + 5, 0); g.addColorStop(0, "#8a6014"); g.addColorStop(.45, "#ffe9a0"); g.addColorStop(.55, "#f2c650"); g.addColorStop(1, "#7a5410"); ctx.fillStyle = g; }
  ctx.beginPath(); ctx.moveTo(X, tip); ctx.quadraticCurveTo(X + 5.5, ht + 7, X + 2.4, ht); ctx.lineTo(X - 2.4, ht); ctx.quadraticCurveTo(X - 5.5, ht + 7, X, tip); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,6,.7)"; ctx.lineWidth = .35; ctx.stroke(); trait([[X, ht + 1], [X, tip - 1.5]], "rgba(90,60,10,.6)", .35);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  { const g = ctx.createRadialGradient(X, ht + 8, 0, X, ht + 8, 12 + 8 * proche); g.addColorStop(0, `rgba(255,${200 - 120 * proche | 0},${120 - 90 * proche | 0},${.25 + .35 * proche + .1 * Math.sin(t / 6)})`); g.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = g; rond(X, ht + 8, 12 + 8 * proche); }
  for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(255,${230 - 100 * proche | 0},${150 - 110 * proche | 0},${.5 + .4 * proche})`; ctx.fillRect(X - .45, ht + 2.5 + k * 3.6, .9, 2); ctx.fillRect(X - 1.2, ht + 3.2 + k * 3.6, 2.4, .5); }
  ctx.restore();

  // les deux lances qui encadrent le crapaud : elles tombent de la voûte, se plantent dans le sol, et vibrent un peu
  for (const [sg, t0] of [[-1, ENTREE_LANCE.gauche], [1, ENTREE_LANCE.droite]]) {
    const u = chuteLance(P, t0); if (u <= 0) continue;
    const vib = u >= 1 ? Math.sin((P.t - t0) * 1.6) * Math.max(0, 1 - (P.t - t0 - 9) / 24) * 1.5 : 0;
    lancePlantee(X + sg * ENTREE_LANCE.ecart, S + 9 - (1 - u * u) * 150 - P.leve * (S + 24), vib);      /* P.leve : elles se relèvent d'un cran par bonne réponse */
    if (u >= 1 && P.t - t0 < 30 && P.leve < .01) { const k = (P.t - t0 - 9) / 21; ctx.fillStyle = `rgba(120,130,130,${1 - k})`; for (let j = 0; j < 6; j++) rond(X + sg * ENTREE_LANCE.ecart + (j - 2.5) * 2.2 * (1 + k * 2), S - Math.sin(Math.PI * Math.min(1, k * 1.4)) * (3 + j % 3 * 2), .7); }      /* des éclats de roche */
  }
  if (uc > 0) ctx.restore();
  murLance(P);
  if (P.tombe) ondeGungnir(P.tombe, tip, t);
  // le crapaud : il avance dans le tunnel jusqu'au milieu, puis reste sous la lance
  // la pose du bond, comme partout ailleurs dans le jeu : pattes tendues en montant, repliées en retombant (vx, vy à l'échelle du moteur)
  const xc = P.cx, hc = P.h, auSol = hc <= 0, dir = P.dir || 1;
  const c = { x: xc - HW / 2, y: S - HH - hc, auSol, dir, vx: auSol ? 0 : P.vx, vy: auSol ? 0 : -P.vy };
  if (P.choc && P.choc.t < 14 && Math.abs(xc - X) < 10) { ctx.save(); ctx.translate(X, S); ctx.scale(1 + .06 * Math.sin(P.choc.t), 1 - .08 * Math.sin(P.choc.t / 14 * Math.PI)); ctx.translate(-X, -S); dessinerCrapaud(c, t); ctx.restore(); }
  else dessinerCrapaud(c, t);
  // le choc : la pointe frappe le casque — des étincelles, un éclair d'or sur le casque
  if (P.choc && P.choc.t < 40) {
    const u = P.choc.t / 40, yc = LANCE.bas;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(X, yc, 0, X, yc, 26); g.addColorStop(0, `rgba(255,236,160,${.8 * (1 - u)})`); g.addColorStop(1, "rgba(255,200,80,0)"); ctx.fillStyle = g; rond(X, yc, 26);
    for (let j = 0; j < 14; j++) { const a = -Math.PI + (j / 13) * Math.PI, d = 4 + u * 30 * (.6 + bruit(j + 5) * .6); ctx.fillStyle = `rgba(255,${220 - j * 6},120,${1 - u})`; rond(X + Math.cos(a) * d, yc + Math.sin(a) * d * .7 + u * u * 14, .9); }
    ctx.restore();
  }
  if (P.etinc) { const u = P.etinc.t / 24; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let j = 0; j < 10; j++) { const a = (j / 10) * Math.PI * 2, d = 3 + u * 16; ctx.fillStyle = `rgba(255,${200 + j * 5},120,${1 - u})`; rond(X + Math.cos(a) * d, P.etinc.y + Math.sin(a) * d * .7, .8); } ctx.restore(); }
  // les bonnes réponses : un éclat d'or sur la pointe
  if (P.eclat > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,240,170,${P.eclat / 30 * .6})`; rond(X, ht + 6, 10 + (30 - P.eclat) * .5); ctx.restore(); }
  ctx.restore();
}
