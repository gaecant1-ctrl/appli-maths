// ============================================================
//  PLATEAU 9 — LA TEMPÊTE DE SABLE (l'arrivée vue de côté ; puis, derrière le chacal, la vue à hauteur de crapaud)
//  L'ibis dépose le crapaud près d'Oupouaout, le chacal « ouvreur des chemins ». Le vent se lève. Des stèles sortent du sable :
//  une opération y est gravée, mais le sable cache un nombre. On clique sur la pierre qui va dans le trou.
//  Juste : le vent balaie le sable. Faux : la pierre retombe, le chacal montre pourquoi, et une autre stèle du même type vient.
//  Après la sixième, la tempête tombe d'un coup : la grande pyramide était là depuis le début.
// ============================================================
const TEMPETE = { sol: 134, stele: { x: 120, w: 122, h: 60 }, crapaud: 24, chacal: 205,
  pierres: [{ x: 31, y: 160 }, { x: 80, y: 172 }, { x: 160, y: 172 }, { x: 209, y: 160 }], pw: 42, ph: 25,
  vol: 15, part: 62, marche: 92, suit: 78, hz: 92, pas: 4.2,   // la ligne d'horizon, et la distance entre deux stèles (1 = de nous à la stèle quand on lui fait face)
  intro: { pose: 70, lache: 76, ibis: 34, chacal: 104, leve: 120, fin: 200 },
  fin: { tourbillon: 50, voile: 86, tombe: 104, clair: 170, parle: 160, entre: 262, fin: 352 } };

// ---------- Les nombres : des fractions exactes {n, d}, ou une valeur approchée {n, d, approx} écrite avec une virgule ----------
const nbT = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = pgcd(Math.abs(n), d) || 1; return { n: n / g, d: d / g }; };
const memeT = (a, b) => a.n * b.d === b.n * a.d;
const approcheT = (n, d) => { const c = Math.round(100 * n / d), v = nbT(c, 100); v.approx = String((c / 100).toFixed(2)).replace(".", ","); return v; };
// comment on l'écrit : « 7 », « 3/7 », ou « 3,01 » quand on demande un décimal et qu'il tombe juste
function ecrireT(v, decimal = false) {
  if (v.approx) return v.approx;
  if (v.d === 1) return String(v.n).replace("-", "−");
  if (decimal && 100 % v.d === 0) return String(v.n / v.d).replace(".", ",").replace("-", "−");
  return `${String(v.n).replace("-", "−")}/${v.d}`;
}
// ---------- Les six stèles : une seule opération, le nombre caché ; aux 4e et 6e, seule une fraction convient ----------
const auHasardT = (a, b) => a + hasard(b - a + 1);
function trouT(k) {
  let a, b, c, x, op, pieges, methode;
  if (k === 0) {                                                                   // ▒ + b = c
    b = auHasardT(13, 48); const v = auHasardT(14, 59); c = v + b; x = nbT(v); op = "+";
    pieges = [nbT(c + b), nbT(v + 10), nbT(v - 10 > 0 ? v - 10 : v + 20), nbT(v + 1)];
    methode = `On retire ce qu'on a ajouté : ${c} − ${b} = ${v}.`;
  } else if (k === 1) {                                                            // ▒ − b = c
    do { b = auHasardT(12, 39); c = auHasardT(14, 58); } while (Math.abs(b - c) < 3); x = nbT(b + c); op = "−";
    pieges = [nbT(Math.abs(c - b)), nbT(b + c - 10), nbT(b + c + 10), nbT(b + c + 1)];
    methode = `Avant qu'on enlève ${b}, il y avait plus : ${c} + ${b} = ${b + c}.`;
  } else if (k === 2) {                                                            // a × ▒ = c, qui tombe juste
    a = auHasardT(4, 9); const v = choisir([4, 6, 7, 8, 9, 11, 12].filter(n => n !== a)); c = a * v; x = nbT(v); op = "×";
    pieges = [nbT(c - a), nbT(a, c), nbT(v + 1), nbT(v - 1)];
    methode = `On cherche combien de fois ${a} il faut pour faire ${c} : ${c} ÷ ${a} = ${v}.`;
  } else if (k === 4) {                                                            // ▒ ÷ b = c
    do { b = auHasardT(3, 9); c = auHasardT(4, 12); } while (b === c); x = nbT(b * c); op = "÷";
    pieges = [nbT(c, b), nbT(b + c), nbT(b * c + b), nbT(b * c - c)];
    methode = `On remonte la piste à l'envers : ${c} × ${b} = ${b * c}.`;
  } else {                                                                         // a × ▒ = c : le quotient est une fraction (plus petite que 1, puis plus grande)
    do { a = choisir([3, 6, 7, 9, 11]); c = k === 3 ? auHasardT(2, a - 1) : auHasardT(a + 1, Math.min(3 * a - 1, 20)); } while (pgcd(a, c) !== 1 || a - c === 0);
    x = nbT(c, a); op = "×";
    pieges = [nbT(a, c), approcheT(c, a), nbT(Math.abs(a - c)), nbT(c)];
    methode = `Le nombre qui, multiplié par ${a}, donne ${c}, c'est le quotient ${c} ÷ ${a}. Il s'écrit ${c}/${a}, et c'est sa valeur exacte.`;
  }
  const choix = [x]; for (const p of pieges) if (choix.length < 4 && p.n > 0 && !choix.some(q => memeT(p, q))) choix.push(p);
  for (let m = 2; choix.length < 4; m++) { const p = nbT(x.n + m * x.d, x.d); if (!choix.some(q => memeT(p, q))) choix.push(p); }
  // le trou est devant l'opération ; pour « × » il peut aussi venir après
  const apres = op === "×" ? Math.random() < .7 : false, autre = op === "×" ? a : b;
  const ecrit = v => apres ? `${autre} ${op} ${v}` : `${v} ${op} ${autre}`;
  const calcul = v => op === "+" ? nbT(v.n + b * v.d, v.d) : op === "−" ? nbT(v.n - b * v.d, v.d) : op === "×" ? nbT(v.n * a, v.d) : nbT(v.n, v.d * b);
  return { k, op, autre, c, x, apres, choix, ecrit, calcul, methode, texte: ecrit("▒") + ` = ${c}` };
}
// ce que dit le chacal quand la pierre choisie ne va pas : il la met dans le trou, et on voit
function pourquoiT(T, v) {
  const r = ecrireT(T.calcul(v), !!v.approx), e = `${T.ecrit(ecrireT(v))} = ${r}`;
  return (v.approx ? `${e} : presque, mais pas exactement ${T.c}. ` : `${e}, pas ${T.c}. `) + T.methode;
}
function qTempete(k, P) {
  const vus = P.vusT || (P.vusT = new Set()); let T, n = 0; do T = trouT(k); while (vus.has(T.texte) && n++ < 40); vus.add(T.texte);
  const dit = k === 0 ? "Le sable cache un nombre. Clique sur la pierre qui va dans le trou." : k === 3 ? "Ici, aucun nombre entier ne convient. Et pourtant, le nombre existe…" : k === 5 ? "La dernière. Regarde bien." : "Quelle pierre va dans le trou ?";
  const q = qChoix("maths", `<div class="replique"><img src="${portrait("chacal")}" alt=""><span>« ${dit} »</span></div><b>${T.texte}</b>`, T.choix.map(v => ecrireT(v)), "", { pierres: true, trou: T, repliques: [[portrait("chacal"), T.methode]] });
  q.valeurs = q.choix.map(s => T.choix.find(v => ecrireT(v) === s));
  P.cadre = { q, T, t0: partie.image }; P.vise = -1; P.vol = P.juste = P.rate = null;
  if (P.refaire) { P.rafale = 26; P.refaire = false; son("vent"); }                // après une erreur, le sable recouvre tout et découvre une autre stèle
  $("retour").className = "vide";
  return q;
}

// ---------- Choisir une pierre : clic, doigt, ou ← → puis ↓ ----------
const libreT = () => niv && niv.sorte === "tempete" && question && question.pierres && !suiteEnAttente && !partie.fin && !P.vol && !P.rafale && !enigme;
function pierreSous(e) {
  const R = $("jeu").getBoundingClientRect(), x = (e.clientX - R.left) / R.width * L, y = (e.clientY - R.top) / R.height * H;
  return TEMPETE.pierres.findIndex(p => Math.abs(x - p.x) < TEMPETE.pw / 2 + 3 && y > p.y - TEMPETE.ph - 5 && y < p.y + 6);
}
function lancerPierre(i) { if (!libreT() || i < 0 || partie.image - P.cadre.t0 < 8) return; P.vol = { i, t: 0 }; P.vise = -1; son("saut"); }
$("jeu").addEventListener("pointermove", e => { if (!niv || niv.sorte !== "tempete") { $("jeu").style.cursor = ""; return; } const i = libreT() ? pierreSous(e) : -1; P.vise = i; $("jeu").style.cursor = i >= 0 ? "pointer" : ""; });
$("jeu").addEventListener("click", e => { if (libreT()) lancerPierre(pierreSous(e)); });

// ---------- Le déroulement ----------
function majTempete(P) {
  const D = TEMPETE, I = D.intro;
  for (const c of ["rafale", "secousse"]) if (P[c]) P[c]--;
  // la force du vent : elle monte de stèle en stèle, et tombe d'un coup à la fin
  const F = P.final || 0, cible = F ? (F < D.fin.voile ? 1 : F < D.fin.tombe ? 1 : 0) : P.intro ? (P.intro > I.leve ? .34 : 0) : .34 + .1 * Math.min(5, gardien.justes);
  P.vent += (cible - P.vent) * (F >= D.fin.tombe ? .05 : .035);
  if (P.intro) {
    const f = ++P.intro;
    if (f === I.ibis) repliqueSobek("ibis", "« Voilà, petit crapaud, tu es arrivé. Oupouaout va te guider. Bonne route ! »", true);
    if (f === I.chacal) repliqueSobek("chacal", "« Je suis Oupouaout, l'ouvreur des chemins. Le vent se lève… Reste près de moi. »");
    if (f === I.leve) son("vent");
    if (f >= I.fin) { P.intro = 0; P.pret = true; attendreSuite(() => { P.pret = false; P.suit = 1; $("retour").className = "vide"; afficherQuestion(); }); }
    return;
  }
  if (P.suit) {                                                                     // le crapaud suit le chacal ; une bourrasque passe, et l'on se retrouve derrière ses yeux
    if (P.suit % 12 === 1 && P.suit < 60) son("saut"); if (P.suit === 40) son("vent");
    if (++P.suit > D.suit) { P.suit = 0; P.vue = true; P.dist = -D.pas; P.marche = 1; P.depart = true; P.eclaircie = 22; }
    return;
  }
  if (P.eclaircie) P.eclaircie--;
  if (F) {
    P.final++;
    if (P.juste) P.juste.t++;
    if (F === D.fin.tourbillon) { son("vent"); $("retour").className = "vide"; }
    if (F === D.fin.voile) { P.cadre = P.juste = null; P.pyramide = true; }
    if (F === D.fin.clair) son("magie");
    if (F === D.fin.parle) repliqueSobek("chacal", "« La pyramide était là depuis le début. Comme le nombre sous le sable : on ne le voyait pas, mais il existait. »", true);
    if (F === D.fin.fin) plateauFranchi();
    return;
  }
  if (libreT()) {                                                                   // au clavier
    if (touches.gauche || touches.droite) { P.vise = P.vise < 0 ? (touches.droite ? 0 : 3) : (P.vise + (touches.droite ? 1 : 3)) % 4; touches.gauche = touches.droite = false; }
    if ((touches.bas || touches.saut) && P.vise >= 0) { touches.bas = touches.saut = false; lancerPierre(P.vise); }
  }
  if (P.vol && ++P.vol.t === D.vol) {                                               // la pierre touche la stèle : le verdict
    const i = P.vol.i, q = question, v = q.valeurs[i], bon = i === q.bonne; P.vol = null;
    if (!bon) q.repliques = [[portrait("chacal"), "« " + pourquoiT(q.trou, v) + " »"]];
    if (bon) P.juste = { i, t: 0 }; else { P.rate = { i, t: 0 }; P.secousse = 14; }
    son("rocher"); choisirReponse(i); return;
  }
  if (P.rate) P.rate.t++;
  if (P.juste && ++P.juste.t === D.part) { P.marche = 1; P.ancien = P.cadre; P.ancienJuste = P.juste; P.cadre = null; P.juste = null; }   // en route vers la stèle suivante
  if (P.marche) {                                                                   // on avance d'une stèle à la suivante, par bonds
    if (P.marche === 1) P.base = P.dist;
    if (P.marche % 18 === 4 && P.marche < 80) son("saut");
    P.dist = P.base + D.pas * pente01(0, D.marche, ++P.marche);
    if (P.marche > D.marche) { P.dist = P.base + D.pas; P.marche = 0; P.ancien = null; if (P.depart) { P.depart = false; poserQuestion(); } }
  }
}

// ---------- Le décor, peint une fois ----------
function peindreCielTempete() {
  ctx.fillStyle = degrade(0, 118, "#060a1e", "#141a3c", "#3a2f52", "#5c4760"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 120; k++) { const y = bruit(k + 1600) ** 1.3 * 100; ctx.fillStyle = `rgba(255,248,228,${.25 + bruit(k + 1601) * .65})`; rond(bruit(k + 1602) * L, y, .2 + bruit(k + 1603) ** 3 * .8); }
  const g = ctx.createRadialGradient(204, 28, 4, 204, 28, 60); g.addColorStop(0, "rgba(220,222,255,.4)"); g.addColorStop(1, "rgba(160,170,230,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, 100);
  ctx.fillStyle = "#f6eed6"; rond(204, 28, 9); ctx.fillStyle = "rgba(170,160,160,.4)"; for (const [x, y, r] of [[201, 26, 2], [207, 31, 1.5], [206, 24, 1.1], [202, 33, 1.2]]) rond(x, y, r);
}
// une chaîne de dunes, qui se répète sans couture : le dos éclairé par la lune, la crête nette en S, la face cachée dans l'ombre
function dunesTempete(base, hauteurs, clair, moyen, ombre, germe) {
  const n = hauteurs.length, pas = L / n;
  for (let tour = 0; tour < 2; tour++) for (let m = -1; m <= n; m++) {
    const j = (m + n) % n; if ((j + tour) % 2) continue;
    const h = hauteurs[j], x = (m + .5) * pas + (bruit(j + germe) - .5) * pas * .3, g = x - pas * 1.05, d = x + pas * 1.2;
    ctx.fillStyle = degrade(base - h, base + 4, ombre, melange(ombre.slice(1), moyen.slice(1), .55)); ctx.beginPath(); ctx.moveTo(g, base + 6); ctx.bezierCurveTo(g + pas * .5, base, x - pas * .3, base - h * .9, x, base - h); ctx.bezierCurveTo(x + pas * .22, base - h * .86, x + pas * .7, base + 1, d, base + 6); ctx.fill();
    ctx.fillStyle = degrade(base - h, base + 4, clair, moyen); ctx.beginPath(); ctx.moveTo(x, base - h); ctx.bezierCurveTo(x + pas * .22, base - h * .86, x + pas * .7, base + 1, d, base + 6); ctx.lineTo(x - pas * .12, base + 6); ctx.bezierCurveTo(x + pas * .34, base - h * .25, x - pas * .26, base - h * .5, x, base - h); ctx.fill();
    ctx.strokeStyle = "rgba(255,236,214,.5)"; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(x - pas * .2, base - h * .9); ctx.quadraticCurveTo(x - pas * .06, base - h * .99, x, base - h); ctx.bezierCurveTo(x + pas * .12, base - h * .94, x + pas * .2, base - h * .8, x + pas * .3, base - h * .62); ctx.stroke();
  }
}
const peindreDunesLoin = () => dunesTempete(112, [20, 13, 24, 15], "#8c7688", "#6a5870", "#3c3452", 1620);
const peindreDunesPres = () => { dunesTempete(136, [34, 20], "#b2947e", "#86707a", "#4a3c52", 1640);
  ctx.strokeStyle = "rgba(255,232,206,.15)"; ctx.lineWidth = .4; for (let k = 0; k < 34; k++) { const x = 6 + bruit(k + 1650) * (L - 22), y = 122 + bruit(k + 1651) * 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 1.1, x + 9, y); ctx.stroke(); } };
function peindreSolTempete() {
  ctx.fillStyle = degrade(TEMPETE.sol, H, "#94796e", "#6a5460", "#352a3c"); ctx.fillRect(0, TEMPETE.sol, L, H - TEMPETE.sol);
  ctx.fillStyle = "rgba(255,230,202,.35)"; ctx.fillRect(0, TEMPETE.sol, L, .7);
  for (let r = 0; r < 11; r++) {                                                    // les rides du sable, de plus en plus larges vers nous
    const y = TEMPETE.sol + 3 + r * r * .36 + r * .9, e = .3 + r * .07;
    for (const [d, c] of [[0, "rgba(40,28,44,.28)"], [-e * 1.2, "rgba(255,226,196,.17)"]]) { ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); for (let x = 0; x <= L; x += 3) ctx.lineTo(x, y + d + Math.sin(x * Math.PI * 2 / L * (6 + r % 3) + r * 1.9) * (.5 + r * .12) + Math.sin(x * Math.PI * 2 / L * 3 + r) * .6); ctx.stroke(); }
  }
}
function peindreGrandePyramide() {
  const S = TEMPETE.sol, X = 112, haut = 10, dem = 154;
  poly([[X - dem, S + 1], [X, haut], [X - 16, S + 1]], "#4c435e"); poly([[X - 16, S + 1], [X, haut], [X + dem, S + 1]], "#b8a190");
  ctx.save(); ctx.beginPath(); ctx.moveTo(X - dem, S + 1); ctx.lineTo(X, haut); ctx.lineTo(X + dem, S + 1); ctx.closePath(); ctx.clip();
  ctx.fillStyle = degrade(haut, S, "rgba(255,246,226,.3)", "rgba(80,60,80,.28)"); ctx.fillRect(-60, 0, 360, S + 2);
  for (let y = haut + 5, r = 0; y < S; y += 4.4, r++) {                             // les assises de pierre, et leurs joints
    const u = (y - haut) / (S - haut), xm = X - 16 * u; ctx.fillStyle = "rgba(34,24,40,.34)"; ctx.fillRect(X - dem * u, y, dem * 2 * u, .55); ctx.fillStyle = "rgba(255,240,216,.16)"; ctx.fillRect(xm, y + .55, dem * u, .5);
    for (let x = X - dem * u + (r % 2) * 4; x < X + dem * u; x += 8 + bruit(r * 40 + Math.round(x)) * 4) { ctx.fillStyle = x < xm ? "rgba(20,14,30,.22)" : "rgba(60,40,48,.24)"; ctx.fillRect(x, y - 3.8, .45, 3.8); if (bruit(r * 31 + Math.round(x * 3)) > .72) { ctx.fillStyle = x < xm ? "rgba(16,10,26,.16)" : "rgba(255,238,206,.13)"; ctx.fillRect(x, y - 3.8, 7, 3.8); } }
  }
  ctx.restore();
  poly([[X - 14.6, 22], [X, haut], [X + 14.6, 22], [X - 1.6, 22]], "rgba(240,206,120,.85)"); poly([[X - 14.6, 22], [X, haut], [X - 1.6, 22]], "rgba(90,64,50,.55)");   // le sommet doré
  trait([[X, haut], [X + dem, S]], "rgba(255,244,220,.65)", .7); trait([[X, haut], [X - 16, S]], "rgba(255,236,206,.3)", .5);
  // l'entrée : un couloir noir sous deux dalles en chevron
  ctx.fillStyle = "#6e5a56"; poly([[X - 17, S + 1], [X - 15, S - 28], [X + 15, S - 28], [X + 17, S + 1]], "#8a7268"); poly([[X - 18, S - 27], [X, S - 40], [X + 18, S - 27], [X + 14, S - 24], [X, S - 34], [X - 14, S - 24]], "#c8b098"); ctx.strokeStyle = "#2c2030"; ctx.lineWidth = .6; ctx.stroke();
  ctx.fillStyle = "#07040a"; poly([[X - 9, S + 1], [X - 8, S - 23], [X + 8, S - 23], [X + 9, S + 1]], "#07040a"); ctx.strokeStyle = "#3a2a30"; ctx.stroke();
}
// la pierre gravée d'une stèle, ou d'une pierre à choisir : un bloc usé, peint une fois
function contourBloc(w, h, germe) {
  const p = [[-.5, 0], [-.49, -.55], [-.44, -.9], [-.2, -1], [.12, -.97], [.4, -.93], [.5, -.62], [.48, 0]].map(([x, y], k) => [x * w + (bruit(germe + k) - .5) * w * .035, y * h + (y ? (bruit(germe + k + 9) - .5) * h * .07 : 0)]);
  ctx.beginPath(); ctx.moveTo(...p[0]); for (let k = 1; k < p.length; k++) { const [x0, y0] = p[k - 1], [x, y] = p[k]; ctx.lineTo(x0 + (x - x0) * .16, y0 + (y - y0) * .16); ctx.lineTo(x0 + (x - x0) * .84, y0 + (y - y0) * .84); ctx.quadraticCurveTo(x, y, ...(p[k + 1] ? [x + (p[k + 1][0] - x) * .16, y + (p[k + 1][1] - y) * .16] : [x, y])); } ctx.closePath();
}
function peindreBloc(w, h, germe) {
  ctx.save(); ctx.translate(L / 2, 100);
  ctx.fillStyle = "#3a2a34"; ctx.save(); ctx.translate(2.4, .4); contourBloc(w, h, germe); ctx.fill(); ctx.restore();
  contourBloc(w, h, germe); ctx.save(); ctx.clip(); ctx.drawImage(texturePierre(w, h + 8, 6), -w / 2, -h - 4, w, h + 8);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, -h); g.addColorStop(0, "rgba(52,38,70,.5)"); g.addColorStop(.55, "rgba(110,90,120,.12)"); g.addColorStop(1, "rgba(255,244,224,.28)"); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h - 4, w, h + 8); ctx.restore();
  for (let k = 0; k < 2 + w / 40; k++) { const x = (bruit(germe + k + 30) - .5) * w * .9, y = -h * (k % 2 ? .95 : .25); trait([[x, y], [x + 2, y + 4], [x + .6, y + 8]], "rgba(58,36,30,.6)", .4); }
  contourBloc(w, h, germe); ctx.strokeStyle = "#241820"; ctx.lineWidth = .9; ctx.stroke(); ctx.save(); contourBloc(w, h, germe); ctx.clip(); ctx.strokeStyle = "rgba(255,246,226,.6)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-w * .2, -h); ctx.lineTo(w * .4, -h * .95); ctx.lineTo(w * .5, -h * .6); ctx.stroke(); ctx.restore();
  ctx.restore();
}
const blocT = (cle, x, y, e, fn) => ctx.drawImage(fondPeint(cle, fn), x - L / 2 * e, y - 100 * e, L * e, H * e);

// un nombre gravé, centré en (x, y) : une fraction s'écrit avec sa barre
const policeT = t => { ctx.font = `bold ${t}px 'Times New Roman', Times, serif`; };
function nombreT(v, x, y, taille, couleur) {
  const une = (s, X, Y) => { ctx.fillStyle = "rgba(255,246,224,.7)"; ctx.fillText(s, X + .4, Y + .45); ctx.fillStyle = couleur; ctx.fillText(s, X, Y); };
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (v.d === 1 || v.approx) { policeT(taille); une(ecrireT(v), x, y + .4); }
  else { const p = taille * .8; policeT(p); const w = Math.max(ctx.measureText(v.n).width, ctx.measureText(v.d).width) + 2.4; une(String(v.n), x, y - p * .5); une(String(v.d), x, y + p * .58); ctx.fillStyle = couleur; ctx.fillRect(x - w / 2, y - .35, w, .85); }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}
// la cassure dans la stèle : un éclat de pierre manque, le sable s'y est tassé jusqu'au bord
function contourTrou(e = 1) {
  const p = [[-12.5, -8], [-8, -13], [-1, -12], [6, -14], [12, -10], [13.5, -2], [12, 6], [13, 11], [6, 13.5], [-2, 12.4], [-9, 14], [-13.4, 8], [-12, 1]], m = (a, b) => [(a[0] + b[0]) / 2 * e, (a[1] + b[1]) / 2 * e], n = p.length;
  ctx.beginPath(); ctx.moveTo(...m(p[n - 1], p[0])); for (let k = 0; k < n; k++) ctx.quadraticCurveTo(p[k][0] * e, p[k][1] * e, ...m(p[k], p[(k + 1) % n])); ctx.closePath();
}
function peindreSableTrou() {
  ctx.save(); ctx.translate(L / 2, 100);
  contourTrou(1.04); ctx.fillStyle = "rgba(255,244,220,.3)"; ctx.fill(); contourTrou(); ctx.fillStyle = degrade(-14, 14, "#b89878", "#cdae8a", "#c6a683"); ctx.fill();
  ctx.save(); contourTrou(); ctx.clip();
  const o = ctx.createLinearGradient(-10, -14, 8, 14); o.addColorStop(0, "rgba(112,78,62,.42)"); o.addColorStop(.5, "rgba(150,110,84,.1)"); o.addColorStop(1, "rgba(255,236,202,.35)"); ctx.fillStyle = o; ctx.fillRect(-15, -15, 30, 30);
  ctx.fillStyle = "rgba(255,232,196,.3)"; ctx.beginPath(); ctx.moveTo(-15, 5); ctx.bezierCurveTo(-7, -3, 1, -2, 6, 3); ctx.bezierCurveTo(9, 6, 12, 6, 15, 4); ctx.lineTo(15, 16); ctx.lineTo(-15, 16); ctx.fill();   // le sable s'est tassé en pente
  for (let k = 0; k < 260; k++) { ctx.fillStyle = k % 2 ? "rgba(255,236,204,.5)" : "rgba(104,70,54,.32)"; ctx.fillRect(-14 + bruit(k + 1680) * 28, -14 + bruit(k + 1681) * 28, .45, .45); }
  ctx.strokeStyle = "rgba(96,62,44,.2)"; for (const w of [5, 3, 1.4]) { ctx.lineWidth = w; ctx.save(); ctx.translate(.6, .7); contourTrou(); ctx.stroke(); ctx.restore(); }   // l'ombre douce du bord
  ctx.restore(); ctx.restore();
}
function peindrePiece() {
  ctx.save(); ctx.translate(L / 2, 100); contourTrou(); ctx.save(); ctx.clip(); ctx.drawImage(texturePierre(30, 30, 6), -15, -15, 30, 30); ctx.fillStyle = "rgba(255,244,216,.3)"; ctx.fillRect(-15, -15, 30, 30); ctx.restore();
  contourTrou(); ctx.strokeStyle = "rgba(120,82,56,.75)"; ctx.lineWidth = .7; ctx.stroke(); ctx.restore();
}
// la stèle : l'opération, et le trou plein de sable (ou la pierre qui vient de s'y loger)
function steleTempete(C, x, t, juste, sortie = 1) {
  const D = TEMPETE, S = D.stele, y = D.sol + 3 + (1 - sortie) * (S.h + 6);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 90, 0, 180, D.sol + 3); ctx.clip();
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 70); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
  blocT("steleTempete", x, y, 1, () => peindreBloc(S.w, S.h, 1660));
  if (C) {
    const T = C.T, yc = y - S.h / 2 - 2, taille = 17, trou = 27, a = Math.min(1, Math.max(0, (t - C.t0 - 4) / 14)); ctx.save(); ctx.globalAlpha *= a; policeT(taille);
    const jetons = T.apres ? [String(T.autre), T.op, null, "=", String(T.c)] : [null, T.op, String(T.autre), "=", String(T.c)], larg = jetons.map(j => j === null ? trou : ctx.measureText(j).width), esp = 5, total = larg.reduce((p, q) => p + q, 0) + esp * 4;
    let X = x - total / 2, xt = 0; const or = juste ? Math.min(1, juste.t / 10) : 0, encre = or ? melange("33201a", "9a4c0a", or) : "#33201a";
    if (or) { const h = ctx.createRadialGradient(x, yc, 2, x, yc, 62); h.addColorStop(0, `rgba(255,214,110,${.55 * or})`); h.addColorStop(1, "rgba(255,190,80,0)"); ctx.fillStyle = h; ctx.fillRect(x - 62, yc - 62, 124, 124); }
    jetons.forEach((j, k) => { const c = X + larg[k] / 2; if (j === null) xt = c; else { ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(255,246,224,.7)"; ctx.fillText(j, c + .4, yc + .9); ctx.fillStyle = encre; ctx.fillText(j, c, yc + .4); } X += larg[k] + esp; });
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; C.trou = [xt, yc];
    ctx.save(); ctx.translate(xt, yc);
    if (juste) { blocT("pieceTempete", 0, 0, 1, peindrePiece); nombreT(T.x, 0, 0, T.x.d === 1 ? 15 : 14, encre); }   // la pierre comble la cassure, bord à bord
    else {
      blocT("sableTempete", 0, 0, 1, peindreSableTrou);
      for (let k = 0; k < 14; k++) { const v = (t / 26 + k / 14) % 1, px = -9 + bruit(k + 1690) * 20 - v * 16, py = 11 + v * v * 17; ctx.fillStyle = `rgba(226,192,150,${.75 * (1 - v)})`; ctx.fillRect(px, py, 1, .6); }   // un filet de sable s'en échappe
    }
    ctx.restore();
    ctx.restore();
  }
  ctx.restore();
  // le sable amassé au pied
  ctx.fillStyle = degrade(D.sol - 7, D.sol + 6, "#a98c7c", "#80686a"); ctx.beginPath(); ctx.moveTo(x - 78, D.sol + 5); ctx.bezierCurveTo(x - 62, D.sol + 2, x - 56, D.sol - 5, x - 40, D.sol - 2); ctx.bezierCurveTo(x - 10, D.sol + 2, x + 20, D.sol + 3, x + 42, D.sol - 3); ctx.bezierCurveTo(x + 56, D.sol - 7, x + 64, D.sol + 2, x + 80, D.sol + 5); ctx.closePath(); ctx.fill();
}
function pierreTempete(i, v, x, y, e, t, etat = {}) {
  const D = TEMPETE; ctx.save(); ctx.globalAlpha *= etat.a ?? 1;
  if (!etat.vol) { ctx.fillStyle = "rgba(24,14,30,.35)"; ovale(x + 3, y + 1, D.pw * .6, 3.4, 0); }
  if (etat.lueur) { const g = ctx.createRadialGradient(x, y - 12, 4, x, y - 12, 36); g.addColorStop(0, etat.lueur); g.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = g; ctx.fillRect(x - 36, y - 46, 72, 66); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(etat.ang || 0); ctx.scale(e, e);
  blocT("pierreTempeteC" + i, 0, 0, 1, () => peindreBloc(D.pw, D.ph, 1700 + i * 23)); nombreT(v, 0, -D.ph / 2 - .4, v.d === 1 || v.approx ? 13 : 12.2, etat.couleur || "#33201a"); ctx.restore();
  if (!etat.vol) { ctx.fillStyle = degrade(y - 4, y + 5, "#9a7f74", "#705a62"); ctx.beginPath(); ctx.moveTo(x - 28, y + 4); ctx.bezierCurveTo(x - 20, y + 2, x - 20, y - 4, x - 12, y - 1.6); ctx.bezierCurveTo(x, y + 1, x + 8, y, x + 15, y - 2.6); ctx.bezierCurveTo(x + 21, y - 4, x + 22, y + 2, x + 29, y + 4); ctx.fill(); }
  ctx.restore();
}

// ---------- La tempête : des nappes de sable qui défilent, des grains, des filets au ras du sol ----------
const modTL = (a, n) => ((a % n) + n) % n;
let nappeT = null;
function nappeSable() {                                                              // un nuage de sable qui se répète sans couture
  if (nappeT) return nappeT;
  const c = nappeT = document.createElement("canvas"); c.width = 1440; c.height = 360; const g = c.getContext("2d"); g.scale(2, 2);   // une période de 480, plus de quoi remplir l'écran
  for (let k = 0; k < 150; k++) { const x = bruit(k + 1750) * 480, y = bruit(k + 1751) * 180, r = 20 + bruit(k + 1752) * 54, a = .09 + bruit(k + 1753) * .2, cl = k % 3 ? "206,168,126" : "112,82,78";
    for (const d of [-480, 0, 480, 960]) { g.save(); g.translate(x + d, y); g.scale(1.9, .62); const h = g.createRadialGradient(0, 0, 0, 0, 0, r); h.addColorStop(0, `rgba(${cl},${a})`); h.addColorStop(1, `rgba(${cl},0)`); g.fillStyle = h; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } }
  return c;
}
function nappes(t, force, vitesses) {
  if (force <= .01) return; const c = nappeSable(); ctx.save(); ctx.globalAlpha *= Math.min(1, force * .62);
  for (const [v, e, dy] of vitesses) { ctx.drawImage(c, modTL(t * v / e, 480) * 2, 0, L / e * 2, 360, 0, dy, L, 180 * e); }
  ctx.restore();
}
function grains(t, force, n, germe, avant) {
  ctx.lineCap = "round"; const m = Math.round(n * force);
  for (let k = 0; k < m; k++) {
    const v = 5 + bruit(k + germe) * 7 + (avant ? 4 : 0), x = L + 20 - modTL(t * v + bruit(k + germe + 1) * 400, L + 60), y = (bruit(k + germe + 2) * 1.05) * H + Math.sin(t / 11 + k) * 3 + x * .03, l = v * (avant ? 1.5 : 1);
    ctx.strokeStyle = k % 4 ? `rgba(240,208,166,${.2 + bruit(k + germe + 3) * .35})` : `rgba(90,64,66,${.35})`; ctx.lineWidth = (avant ? .55 : .35) + bruit(k + germe + 4) * .4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - l * .07); ctx.stroke();
  }
}
function decorTempete(P, t) { if (P.vue) vueCrapaud(P, t); else arriveeTempete(P, t); }
function arriveeTempete(P, t) {                                                       // l'arrivée, vue de côté : l'ibis dépose le crapaud, qui part derrière le chacal
  const D = TEMPETE, S = D.sol, V = P.vent, I = P.intro, G = P.suit || 0, e = 1.35;
  ctx.drawImage(fondPeint("cielTempete", peindreCielTempete), 0, 0, L, H); ctx.drawImage(fondPeint("dunesLoin", peindreDunesLoin), 0, 0, L, H);
  voileT(V * .42 + V * V * .48); nappes(t, V * .9, [[1.6, 1, -10]]);
  ctx.drawImage(fondPeint("dunesPres", peindreDunesPres), 0, 0, L, H);
  voileT(V * .2 + V * V * .3); nappes(t + 70, V * .85, [[2.8, 1.25, -30]]);
  ctx.drawImage(fondPeint("solTempete", peindreSolTempete), 0, 0, L, H);
  ctx.save(); ctx.translate(D.chacal + Math.max(0, G - 6) * 1.1, S + 1); ctx.scale(e, e); chacal(0, 0, t, G > 6, G > 2 ? 1 : -1); ctx.restore();
  if (!I || I >= D.intro.lache) {
    const g = Math.max(0, G - 14), saute = g > 0, v = (g % 12) / 12;
    dessinerCrapaud({ x: D.crapaud + g * 2.3 - HW / 2, y: S - HH - (saute ? Math.sin(v * Math.PI) * 9 : 0), auSol: !saute, dir: 1, vx: saute ? 1 : 0, vy: 0 }, t);
  }
  if (I) { const f = I, Y = S - 12; if (f < D.intro.lache) { const q = Math.min(1, f / D.intro.pose), u = 1 - (1 - q) * (1 - q); ibisPorteur(-20 + (D.crapaud + 21) * u, 14 + (Y - 14) * u, t, true); } else { const q = (f - D.intro.lache) / 90; if (q < 1) ibisPorteur(D.crapaud + 1 + q * 250, Y - q * q * 150, t, false); } }
}
const voileT = a => { ctx.fillStyle = `rgba(112,84,84,${Math.min(1, a)})`; ctx.fillRect(-5, -5, L + 10, H + 10); };

// ============================================================
//  LA VUE À HAUTEUR DE CRAPAUD. Un point à la profondeur z (1 = là où se dresse la stèle) et décalé de X s'affiche en
//  (120 + X / z, horizon + 45 / z). On marche : z diminue, tout grandit et passe à côté de nous.
// ============================================================
const solVC = z => TEMPETE.hz + 45 / z;
// l'écart du chemin : il contourne chaque stèle par la droite, puis revient dans l'axe
function chemin(w) { const s = modTL(w, TEMPETE.pas); return 98 * pente01(0, .55, s) * (1 - pente01(1.5, 3.5, s)); }
// tout ce qui est à une profondeur z : on dessine autour de (0, 0), posé au sol, à l'échelle 1 / z
function poserVC(X, z, fn) { if (z < .12) return; ctx.save(); ctx.translate(120 + X / z, solVC(z)); ctx.scale(1 / z, 1 / z); fn(z); ctx.restore(); }

// une dune isolée, au bord du chemin : dos clair sous la lune, crête en S, face dans l'ombre
function duneVC(w, h, miroir, alpha) {
  ctx.save(); ctx.globalAlpha *= alpha; if (miroir) ctx.scale(-1, 1);
  ctx.fillStyle = degrade(-h, 3, "#564660", "#4a3c50"); ctx.beginPath(); ctx.moveTo(-w, 3); ctx.bezierCurveTo(-w * .5, 0, -w * .28, -h * .92, 0, -h); ctx.bezierCurveTo(w * .25, -h * .8, w * .6, 1, w, 3); ctx.fill();
  ctx.fillStyle = degrade(-h, 3, "#c4a488", "#8c7470"); ctx.beginPath(); ctx.moveTo(0, -h); ctx.bezierCurveTo(w * .25, -h * .8, w * .6, 1, w, 3); ctx.lineTo(-w * .16, 3); ctx.bezierCurveTo(w * .32, -h * .25, -w * .22, -h * .5, 0, -h); ctx.fill();
  ctx.strokeStyle = "rgba(255,236,210,.45)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-w * .18, -h * .9); ctx.quadraticCurveTo(-w * .06, -h, 0, -h); ctx.bezierCurveTo(w * .1, -h * .93, w * .2, -h * .78, w * .32, -h * .58); ctx.stroke();
  ctx.restore();
}
// le sol : des rides de sable qui viennent vers nous, plus serrées vers l'horizon
function solVue(d, c, t, V) {
  const hz = TEMPETE.hz; ctx.fillStyle = degrade(hz, H, "#6e5a68", "#96796c", "#7c6262", "#4a3a48"); ctx.fillRect(-5, hz, L + 10, H - hz + 5);
  ctx.lineCap = "round"; const pasR = .085;
  for (let n = Math.ceil((d + .46) / pasR); n * pasR - d < 3.4; n++) {
    const z = n * pasR - d, y = solVC(z), f = 1 - pente01(1.6, 3.4, z), e = 1 / z, ph = bruit(modTL(n, 400) + 2000) * 9;
    ctx.beginPath(); for (let x = -6; x <= L + 6; x += 6) { const X = (x - 120) * z + c; ctx.lineTo(x, y + (Math.sin(X / 13 + ph) * 1.1 + Math.sin(X / 31 + ph * 2) * 1.5) * e); }
    ctx.strokeStyle = `rgba(48,32,46,${.4 * f})`; ctx.lineWidth = .75 * e; ctx.stroke(); ctx.save(); ctx.translate(0, -.7 * e); ctx.strokeStyle = `rgba(255,230,200,${.27 * f})`; ctx.stroke(); ctx.restore();
  }
}
// les empreintes du chacal : le chemin à suivre
function empreintes(d, c, loin) {
  const e = .13; for (let n = Math.floor((d + loin - .06) / e); n * e - d > .46; n--) {
    const w = n * e, z = w - d, cote = modTL(n, 2) ? 1 : -1;
    poserVC(chemin(w) - c + cote * 5, z, () => { ctx.globalAlpha *= .62 * (1 - pente01(1.4, 3, z)); ctx.fillStyle = "#33222e"; ctx.scale(1, .42); ovale(0, 0, 1.9, 1.9, 0); for (const k of [-1.7, -.6, .6, 1.7]) ovale(k, -3 - (Math.abs(k) < 1 ? .9 : 0), .65, 1, 0); });
  }
}

// ============================================================
//  OUPOUAOUT, le chacal : le même partout (plateaux 9, 10 et 11, et son portrait). Pelage noir, grand collier d'or et de
//  turquoise, yeux d'or cernés. Trois poses : de profil (28 de haut), assis de face et de dos (64 de haut).
// ============================================================
const NOIR_CH = "#14111b", REFLET_CH = "rgba(160,160,212,.55)", OR_CH = "#e0b040", TURQ_CH = "#2f8a94";
const forme = (c, pts) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let k = 1; k < pts.length; k++) pts[k].length > 2 ? ctx.bezierCurveTo(...pts[k]) : ctx.lineTo(...pts[k]); ctx.closePath(); ctx.fill(); };
const filet = (c, w, pts) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let k = 1; k < pts.length; k++) pts[k].length > 2 ? ctx.bezierCurveTo(...pts[k]) : ctx.lineTo(...pts[k]); ctx.stroke(); };
function chacal(x, base, t, marche, dir = 1, reflet = REFLET_CH) {                    // de profil, la tête du côté dir
  ctx.save(); ctx.translate(x, base); ctx.scale(dir * .84, .84);
  const ph = t / 3.4, loin = "#221d2c", saut = marche ? Math.abs(Math.sin(ph)) * -.5 : Math.sin(t / 26) * .12;
  // une patte : elle se plie en se levant ; l'arrière a son jarret
  const patte = (hx, hy, phase, arriere, c) => {
    const dx = marche ? Math.sin(phase) * 3.4 : 0, l = marche ? Math.max(0, Math.cos(phase)) * 2.6 : 0, fx = hx + dx + (arriere ? -.6 : .3), fy = -.7 - l;
    if (arriere) { forme(c, [[hx - 3.2, hy - 1], [hx - 3.6, hy + 4, hx - .6, hy + 5, hx + .4 + dx * .3, -6.8], [hx + 3.6 + dx * .2, hy + 3, hx + 3.4, hy, hx + 2, hy - 2.4]]); filet(c, 1.9, [[hx + .6 + dx * .3, -7.4], [fx - 1.6, -4.4 - l * .6]]); filet(c, 1.45, [[fx - 1.6, -4.4 - l * .6], [fx, fy]]); }
    else { filet(c, 2.7, [[hx, hy], [hx + dx * .35 + l * .5, -6]]); filet(c, 1.6, [[hx + dx * .35 + l * .5, -6], [fx, fy]]); }
    ctx.fillStyle = c; ovale(fx + .8, fy + .1, 1.7, .75, 0);
  };
  ctx.save(); ctx.translate(0, saut);
  patte(-5.6, -11, ph + Math.PI, true, loin); patte(8.2, -11, ph, false, loin);
  const q = Math.sin(t / (marche ? 6 : 22)) * (marche ? 1.2 : .7);
  forme(NOIR_CH, [[-8.6, -15.4], [-12.4, -15.6, -14.6, -11, -14.4 + q * .5, -6.4], [-14.4 + q, -3.6, -13.6 + q, -1.8, -12.6 + q, -1.4], [-11.2 + q, -3, -10.6 + q * .6, -6, -10.6, -8.6], [-10.4, -10.6, -9.4, -11.6, -8, -12]]);   // la queue, touffue
  forme(loin, [[11, -25.4], [10.4, -29, 11.2, -32, 12.2, -33.6], [13.6, -31, 14.2, -28.4, 13.4, -25.6]]);   // l'oreille du fond
  const g = ctx.createLinearGradient(0, -20, 0, -8); g.addColorStop(0, "#35304a"); g.addColorStop(.35, "#1c1826"); g.addColorStop(1, "#0f0c15");
  forme(g, [[-9.6, -12], [-10, -17, -5, -17.4, -1, -16.3], [2.6, -15.4, 5, -17, 7, -19.4], [7.6, -21, 7.8, -22.6, 8, -24.4], [11.6, -21], [10.8, -18, 11.6, -13.6, 9, -10.6], [6.4, -8.4, 3.6, -9.6, 0, -11.3], [-3, -12.6, -4.6, -11.6, -5.4, -9.4], [-8, -8.4, -9.4, -9.8, -9.6, -12]]);
  patte(-7, -11.4, ph, true, NOIR_CH); patte(7, -11, ph + Math.PI, false, NOIR_CH);
  filet(reflet, .5, [[-9.2, -13.6], [-8.8, -17, -5, -17.1, -1, -16.1], [2.6, -15.3, 4.6, -16.6, 6.2, -18.4]]);   // la lune sur l'échine
  for (const [d, c, w] of [[0, OR_CH, 1.5], [1.35, TURQ_CH, 1.1], [2.5, OR_CH, 1.1]]) filet(c, w, [[6.6 - d * .55, -19.6 + d * .7], [7.6 - d * .3, -17.4 + d, 9.4 + d * .1, -16.8 + d, 11.1 + d * .12, -18.4 + d]]);   // le grand collier
  // la tête : le crâne étroit, le long museau fin
  forme(NOIR_CH, [[7.7, -23.6], [8, -27, 11.2, -27.6, 13, -26], [14.6, -25, 17.4, -24.6, 19.8, -23.3], [20.9, -22.6, 20.4, -21.4, 19.2, -21.2], [16.6, -20.8, 14.4, -20.6, 12.6, -20.2], [10, -19.6, 8, -21, 7.7, -23.6]]);
  forme(NOIR_CH, [[7.9, -25], [6.6, -29, 7, -32.6, 8, -35], [10.4, -32.4, 12, -29.4, 11.8, -26]]); forme("#5a4034", [[8.9, -26.4], [8.1, -29.4, 8.1, -31.6, 8.5, -33], [10, -31, 10.8, -29, 10.7, -26.8]]);   // l'oreille
  filet(reflet, .42, [[13, -25.9], [14.6, -24.9, 17.4, -24.5, 19.6, -23.3]]); filet(reflet, .4, [[8.1, -34.6], [10.3, -32.2, 11.8, -29.4, 11.8, -26.6]]);
  filet("rgba(150,140,180,.5)", .3, [[19, -21.9], [17, -22.1, 15.6, -22, 14.4, -21.6]]); ctx.fillStyle = "#3a3444"; ovale(20, -22.9, .7, .6, 0);
  filet(OR_CH, .45, [[13.4, -23.9], [12, -23.6, 10.6, -23.9, 9.4, -23]]);              // le trait de khôl, à l'égyptienne
  ctx.fillStyle = `rgba(255,212,96,${.8 + .2 * Math.sin(t / 7)})`; ovale(12.5, -24.2, 1.05, t % 130 < 4 ? .12 : .68, .12); if (t % 130 >= 4) { ctx.fillStyle = "#1c0e04"; rond(12.7, -24.2, .42); }
  ctx.restore(); ctx.restore();
}
// le grand collier, vu de face (ou de dos) : un croissant d'or et de turquoise, et ses perles en gouttes
function collierFace(y, w, perles) {
  for (const [d, e, c] of [[0, 2, OR_CH], [1.9, 1.7, TURQ_CH], [3.5, 1.6, "#a8442e"], [5, 1.7, OR_CH]]) filet(c, e, [[-w - d * .45, y + d * .35 - 2], [-w * .6, y + d + 3.2, w * .6, y + d + 3.2, w + d * .45, y + d * .35 - 2]]);
  if (perles) for (let k = -4; k <= 4; k++) { ctx.fillStyle = k % 2 ? TURQ_CH : OR_CH; ovale(k * 1.75, y + 8.4 - k * k * .24, .62, 1.05, 0); }
  filet("rgba(255,246,206,.6)", .35, [[-w * .8, y - .6], [-w * .5, y + 1.8, w * .5, y + 1.8, w * .8, y - .6]]);
}
// assis, de face ; en plein brouillard, ses yeux sont dessinés à part, par-dessus le sable
function chacalFace(t, parle, reflet = REFLET_CH) {
  const s = Math.sin(t / 24) * .5, souffle = Math.sin(t / 18) * .25;
  ctx.fillStyle = "rgba(20,10,26,.38)"; ovale(0, .6, 17, 2.5, 0);
  forme(NOIR_CH, [[9, -4], [14, -2.4, 17, -3.4, 18.6 + s, -7], [19.6 + s, -9.4, 21.6 + s, -8.6, 21.2 + s, -5.6], [20.4, -1, 15, 1.8, 8, .6]]);   // la queue, enroulée au sol
  const vol = (x, y, r) => { const g = ctx.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, "#3b3650"); g.addColorStop(.6, "#1e1a29"); g.addColorStop(1, NOIR_CH); return g; };
  for (const c of [-1, 1]) { forme(vol(c * 8 + 1.5, -11, 11), [[c * 4, -17], [c * 10, -18, c * 13.6, -10, c * 11.6, -2.4], [c * 10.6, .8, c * 5, 1, c * 4, -1]]); ctx.fillStyle = NOIR_CH; ovale(c * 10, -.5, 3.6, 1.5, 0); }   // les cuisses repliées
  forme(vol(2, -22, 17), [[-6.6 - souffle, -25], [-7.6, -17, -6.6, -11, -5.8, -1], [-5.6, .6, -1.6, .6, -1.5, -1], [-1.3, -8, -.6, -11, 0, -12], [.6, -11, 1.3, -8, 1.5, -1], [1.6, .6, 5.6, .6, 5.8, -1], [6.6, -11, 7.6, -17, 6.6 + souffle, -25], [5, -33, -5, -33, -6.6 - souffle, -25]]);   // le poitrail, les deux pattes avant
  for (const c of [-1, 1]) { ctx.fillStyle = "#1a1622"; ovale(c * 3.7, -.5, 2.9, 1.5, 0); for (const k of [-.9, .1, 1.1]) filet("rgba(150,146,190,.5)", .28, [[c * 3.7 + k, .7], [c * 3.7 + k, -.5]]); }
  filet("rgba(150,146,200,.22)", .5, [[0, -19], [0, -13]]);
  forme(NOIR_CH, [[-5.4, -25], [-4.8, -31, -4.4, -36, -4.6, -40], [4.6, -40], [4.4, -36, 4.8, -31, 5.4, -25], [2, -22.6, -2, -22.6, -5.4, -25]]);   // le cou
  collierFace(-28.6, 5.4, true);
  filet(reflet, .5, [[7.4, -24], [8.4, -18, 7.4, -12, 6.6, -6]]); filet(reflet, .5, [[10.4, -15.6], [12.8, -11, 12.6, -6, 11.4, -2.4]]);
  ctx.save(); ctx.translate(s * .5, -43 - (parle ? Math.abs(Math.sin(t / 5)) * .6 : 0));
  const tic = t % 170 < 8 ? Math.sin(t % 170 / 8 * Math.PI) * .12 : 0;
  for (const c of [-1, 1]) {                                                            // les hautes oreilles ; de temps en temps, l'une d'elles frémit
    ctx.save(); ctx.translate(c * 3.6, -5); ctx.rotate(c * tic * (c > 0 ? 1 : 0)); ctx.translate(-c * 3.6, 5);
    forme(NOIR_CH, [[c * .9, -5.6], [c * 1.8, -13, c * 4.8, -19.6, c * 7.2, -23.4], [c * 9, -16, c * 8.8, -8, c * 6.7, -1.6]]);
    const g = ctx.createLinearGradient(0, -20, 0, -3); g.addColorStop(0, "#80583a"); g.addColorStop(1, "#33243a"); forme(g, [[c * 2.9, -6.4], [c * 3.8, -12.6, c * 5.4, -17, c * 6.8, -20], [c * 7.9, -14, c * 7.5, -8, c * 5.8, -3.6]]);
    filet("rgba(20,14,24,.6)", .4, [[c * 4.6, -5.6], [c * 5.4, -10, c * 6.2, -14, c * 6.7, -17.4]]);
    ctx.restore();
  }
  const gt = ctx.createLinearGradient(-6, -6, 6, 10); gt.addColorStop(0, "#221e2e"); gt.addColorStop(.5, "#2d283c"); gt.addColorStop(1, "#100d16");
  forme(gt, [[-6.9, -2.4], [-6.4, -8.4, -2.4, -8.6, 0, -8.2], [2.4, -8.6, 6.4, -8.4, 6.9, -2.4], [6.7, 2, 3.4, 4.2, 2.7, 9], [2.6, 13.4, 1.4, 14.2, 0, 14.2], [-1.4, 14.2, -2.6, 13.4, -2.7, 9], [-3.4, 4.2, -6.7, 2, -6.9, -2.4]]);   // la tête, le long museau
  forme("rgba(130,126,172,.2)", [[-1.1, -6], [-.4, 0, -1.5, 5, -1.4, 10], [1.4, 10], [1.5, 5, .4, 0, 1.1, -6]]);   // l'arête du museau
  for (const c of [-1, 1]) { filet(OR_CH, .55, [[c * 1.6, -.5], [c * 2.6, -3.1, c * 4.8, -3.2, c * 6.2, -2.2]]); filet(OR_CH, .5, [[c * 3.2, .1], [c * 4, 1.6, c * 5.2, 1.8, c * 6, 1.2]]); }   // le khôl d'or
  filet(reflet, .42, [[6.8, -2.4], [6.5, 2, 3.4, 4.2, 2.8, 8.6]]); filet(reflet, .45, [[7.3, -22.6], [9, -16, 8.8, -9, 7, -3]]);
  ctx.fillStyle = "#07050a"; ovale(0, 11.4, 1.8, 1.2, 0); ctx.fillStyle = "rgba(210,210,240,.5)"; ovale(-.5, 10.9, .6, .28, 0); filet("rgba(150,146,190,.5)", .3, [[-1.7, 13.2], [-.6, 13.9, .6, 13.9, 1.7, 13.2]]);
  if (parle) { ctx.fillStyle = "#6e2a2a"; ovale(0, 13.9, 1.2, .25 + Math.abs(Math.sin(t / 4)) * .7, 0); }
  ctx.restore();
}
function oeilChacal(X, y, k, s, a, ouvert) {                                           // un œil d'or, en amande
  ctx.fillStyle = `rgba(255,222,116,${a})`; ovale(X, y, 1.9 * k, 1.1 * k * ouvert, s * -.28); if (ouvert < .5) return;
  ctx.fillStyle = `rgba(44,18,4,${a})`; ovale(X, y, .55 * k, .92 * k, 0); ctx.fillStyle = `rgba(255,255,240,${a})`; rond(X - .5 * k, y - .4 * k, .24 * k);
}
function chacalAssis(t, parle, reflet) { chacalFace(t, parle, reflet); const s = Math.sin(t / 24) * .25; for (const c of [-1, 1]) oeilChacal(c * 3.6 + s, -44.4, .92, c, 1, t % 110 < 5 ? .12 : 1); }
// de dos : les hanches, la longue queue touffue qui balance, le collier, les oreilles
function chacalDos(t, marche, reflet = REFLET_CH) {
  const p = marche ? Math.sin(t / 3.2) : 0, q = Math.sin(t / 6.4) * (marche ? 2.2 : .7), dh = p * .7;
  ctx.fillStyle = "rgba(20,10,26,.38)"; ovale(0, .5, 13, 2.2, 0);
  ctx.save(); ctx.translate(0, Math.abs(p) * -.8);
  for (const c of [-1, 1]) { const y = Math.max(0, -p * c) * 2.4; filet("#221d2c", 3, [[c * 3.2, -16], [c * 3.4, -1.2 - y]]); }   // les pattes avant, au fond
  for (const c of [-1, 1]) {
    const y = Math.max(0, p * c) * 4.2;
    forme(NOIR_CH, [[c * 1, -25], [c * 9, -26], [c * 12.4, -17, c * 9.6, -12.6, c * 8, -9.6 - y * .6], [c * 9.2, -6 - y, c * 8, -3 - y, c * 8, -.8 - y], [c * 4.6, -.8 - y], [c * 4.8, -5 - y, c * 5, -7 - y, c * 4.4, -10 - y * .5], [c * 3, -14, c * 1, -16, 0, -17]]);
    ovale(c * 6.4, -.7 - y, 2.6, 1.4, 0); if (y > 1) { ctx.fillStyle = "#4a3b4c"; ovale(c * 6.4, -.3 - y, 1.7, .9, 0); }
    filet(reflet, .4, [[c * 10.7, -20], [c * 11.2, -16, c * 9.6, -12.4, c * 8.2, -9.6 - y * .6]]);
  }
  const g = ctx.createRadialGradient(2.6, -32, 1, 0, -26, 16); g.addColorStop(0, "#423c58"); g.addColorStop(.55, "#1f1b2a"); g.addColorStop(1, NOIR_CH);
  forme(g, [[-9.6, -21 + dh], [-11, -32, -6, -39, 0, -39], [6, -39, 11, -32, 9.6, -21 - dh], [7, -15, -7, -15, -9.6, -21 + dh]]);
  forme(NOIR_CH, [[-5.2, -34], [-4, -47], [4, -47], [5.2, -34]]); for (const [y, c, w] of [[-36.4, OR_CH, 1.5], [-38, TURQ_CH, 1.2], [-39.4, OR_CH, 1.2]]) filet(c, w, [[-5 + (y + 36) * -.12, y - 1.2], [-2, y + .8, 2, y + .8, 5 - (y + 36) * -.12, y - 1.2]]);
  ctx.fillStyle = OR_CH; ovale(0, -34, .9, 1.7, 0);                                     // le contrepoids du collier, sur la nuque
  forme(NOIR_CH, [[-6.5, -46], [-6.4, -53.4, 6.4, -53.4, 6.5, -46], [5.4, -42, -5.4, -42, -6.5, -46]]);
  for (const c of [-1, 1]) { forme(NOIR_CH, [[c * 1, -50], [c * 2, -58, c * 4.8, -63.6, c * 7, -67], [c * 9, -59, c * 8.6, -52, c * 6.4, -45.4]]); filet(reflet, .42, [[c * 7.1, -66], [c * 8.7, -59, c * 8.4, -52, c * 6.7, -46.4]]); }
  filet(reflet, .45, [[6.6, -36], [10, -31.4, 10.4, -25, 9.8, -21]]);
  forme(NOIR_CH, [[-1.8, -27], [-3.4 + q * .3, -20, -3.6 + q, -13, -2 + q * 1.5, -6], [-.6 + q * 1.7, -3.4, 1.2 + q * 1.7, -3.6, 2 + q * 1.5, -7], [3.6 + q, -13, 2.8 + q * .3, -20, 1.8, -27]]);   // la queue
  filet("rgba(160,160,212,.4)", .5, [[1.6, -25], [2.8 + q * .3, -19, 3.2 + q, -13, 1.9 + q * 1.5, -8]]);
  ctx.restore();
}
// où se tient le chacal : à droite de la stèle, tourné vers nous ; en marche, il passe devant et se retourne à mi-chemin
function placeChacal(P) {
  const D = TEMPETE, F = P.final || 0;
  if (P.pyramide) { const u = pente01(D.fin.entre - 16, D.fin.entre + 34, F); return { X: 44 - 52 * u, z: 1, dos: F > D.fin.entre - 16, marche: u > 0 && u < 1, a: 1 - pente01(.8, 1, u), e: .62 - .16 * u }; }
  if (!P.marche) return { X: 93, z: 1.06, a: 1, e: 1 };
  const m = P.marche / D.marche, va = pente01(0, .2, m), vient = pente01(.74, .98, m), X = chemin(P.dist + 1.9) - chemin(P.dist); if (P.depart) return { X: 93 * vient + X * (1 - vient), z: 1.9 - .84 * vient, dos: m < .8, marche: m < .96, a: 1, e: 1 };
  return { X: (93 * (1 - va) + X * va) * (1 - vient) + 93 * vient, z: 1.06 + .84 * va - .84 * vient, dos: m > .06 && m < .8 && !(m > .4 && m < .52), marche: !(m > .4 && m < .52), a: 1, e: 1 };
}
function yeuxFace(P, t) {
  const c = placeChacal(P); if (c.dos || c.a < .05) return;
  const a = c.a * (P.pyramide ? 1 : Math.max(.75, P.vent)), k = c.e / c.z, x = 120 + c.X / c.z + Math.sin(t / 24) * .25 * k, y = solVC(c.z) - 44.4 * k, cl = t % 110 < 5 ? .12 : 1, halo = 3 + 9 * pente01(.3, .8, P.vent);
  for (const s of [-1, 1]) { const X = x + s * 3.6 * k, g = ctx.createRadialGradient(X, y, 0, X, y, halo * k); g.addColorStop(0, `rgba(255,200,70,${.7 * a})`); g.addColorStop(1, "rgba(255,170,40,0)"); ctx.fillStyle = g; ctx.fillRect(X - halo * k, y - halo * k, halo * 2 * k, halo * 2 * k); oeilChacal(X, y, k * .92, s, a, cl); }
}

function vueCrapaud(P, t) {
  const D = TEMPETE, hz = D.hz, F = P.final || 0, V = Math.min(1, P.vent + (P.rafale ? .35 * Math.sin(P.rafale / 26 * Math.PI) : 0)), marche = P.marche > 0, d = P.dist, c = chemin(d);
  const bond = marche ? Math.abs(Math.sin((P.marche - 4) / 18 * Math.PI)) : 0, entre = pente01(D.fin.entre, D.fin.fin - 4, F);
  ctx.save(); if (P.secousse) ctx.translate((bruit(t) - .5) * P.secousse * .22, (bruit(t + 9) - .5) * P.secousse * .14);
  if (marche) ctx.translate(0, bond * 1.6 * Math.min(1, P.marche / 8, (D.marche - P.marche) / 8));   // le regard monte et descend avec les bonds
  if (entre) { const k = 1 + entre * entre * 6; ctx.translate(112 + 8 * Math.min(1, entre * 3), D.sol - 9); ctx.scale(k, k); ctx.translate(-112, -D.sol + 9); }   // vers l'entrée, de plus en plus grande
  ctx.drawImage(fondPeint("cielTempete", peindreCielTempete), 0, 0, L, H);
  const loin = fondPeint("dunesLoin", peindreDunesLoin), o = -modTL(c * .12 + d * 1.5, L); ctx.drawImage(loin, o, hz - 111, L + .6, H); ctx.drawImage(loin, o + L - .3, hz - 111, L + .3, H);
  voileT(V * .42 + V * V * .48); nappes(t * .6, V * .9, [[1.1, 1, -14]]);
  if (P.pyramide) { solVue(d, c, t, V); ctx.drawImage(fondPeint("grandePyramide", peindreGrandePyramide), 0, 0, L, H); torchesT(t); }
  else {
    solVue(d, c, t, V);
    ctx.fillStyle = degrade(hz - 22, hz + 24, "rgba(132,102,94,0)", `rgba(140,108,98,${.35 + .6 * V})`, "rgba(132,102,94,0)"); ctx.fillRect(-5, hz - 22, L + 10, 46);   // le sable noie l'horizon
  }
  empreintesSi(P, d, c);
  // tout ce qui se dresse sur le chemin, du plus loin au plus près
  const objets = [], ajoute = (z, fn) => { if (z > .12 && z < 5) objets.push([z, fn]); };
  if (!P.pyramide) for (let n = Math.floor((d + .3) / .62); n * .62 - d < 4.4; n++) {
    const z = n * .62 - d + .05, g = modTL(n, 97), cote = modTL(n, 2) ? 1 : -1, X = cote * (190 + bruit(g + 2100) * 110) - c;
    ajoute(z, () => { const a = (1 - pente01(1.6, 4.2, z) * (.35 + .65 * V)) * pente01(.16, .4, z); if (a > .03) poserVC(X, z, () => duneVC(80 + bruit(g + 2101) * 60, 24 + bruit(g + 2102) * 22, cote < 0, a * (1 - V * .35))); });
  }
  const stele = (C, z, juste) => ajoute(z, () => poserVC(-c, z, () => { ctx.globalAlpha *= 1 - pente01(1.3, 3.9, z) * (.55 + .45 * V); ctx.translate(-D.stele.x, -D.sol - 3); steleTempete(C, D.stele.x, t, juste); }));
  if (marche) { const s = P.dist - P.base; if (P.ancien) stele(P.ancien, 1 - s, P.ancienJuste); stele(null, 1 + D.pas - s, null); }
  else if (!P.pyramide) stele(P.cadre, 1, P.juste);
  const K = placeChacal(P), corps = P.pyramide ? (1 - P.vent) : 1 - (K.dos ? .55 : .9) * pente01(.36, .82, P.vent);
  ajoute(K.z, () => poserVC(K.X, K.z, () => { ctx.globalAlpha *= Math.max(0, corps * K.a) * (K.dos && !P.pyramide ? .85 : 1); ctx.scale(K.e, K.e); if (K.dos) chacalDos(t, K.marche); else chacalFace(t, F > D.fin.parle && F < D.fin.entre - 20); }));
  objets.sort((a, b) => b[0] - a[0]).forEach(o => o[1]());
  if (!P.marche || !P.ancien) { if (P.cadre) pierresVC(P, t, P.cadre, P.juste, 0, 0); } else pierresVC(P, t, P.ancien, P.ancienJuste, P.dist - P.base, c);
  if (P.vol && P.cadre && P.cadre.trou) {                                           // la pierre vole jusqu'au trou
    const p = D.pierres[P.vol.i], v = P.vol.t / D.vol, w = v * v * (3 - 2 * v), [xt, yt] = P.cadre.trou;
    pierreTempete(P.vol.i, P.cadre.q.valeurs[P.vol.i], p.x + (xt - p.x) * w, p.y + (yt + 8 - p.y) * w - Math.sin(v * Math.PI) * 22, 1 - .34 * w, t, { vol: true, ang: Math.sin(v * Math.PI) * .5 * (p.x < 120 ? 1 : -1) });
  }
  if (P.rate && P.rate.t < 16 && P.cadre) for (let k = 0; k < 16; k++) { const [xt, yt] = P.cadre.trou, v = P.rate.t / 16, an = k / 16 * Math.PI * 2; ctx.fillStyle = `rgba(220,186,146,${1 - v})`; rond(xt + Math.cos(an) * v * 22, yt + Math.sin(an) * v * 14 + v * v * 16, .9); }   // elle ne tient pas : des éclats
  if (P.juste && P.juste.t < 34 && P.cadre) for (let k = 0; k < 60; k++) { const v = P.juste.t / 34 * (.7 + bruit(k + 1800) * .6), an = bruit(k + 1801) * Math.PI * 2, r = 8 + v * (40 + bruit(k + 1802) * 80); if (v > 1) continue; ctx.fillStyle = `rgba(244,212,164,${.85 * (1 - v)})`; rond(P.cadre.trou[0] + Math.cos(an) * r, P.cadre.trou[1] + Math.sin(an) * r * .7, .6 + v * 1.4); }   // le vent balaie le sable, qui nous passe autour
  ctx.restore();
  // nous : le crapaud, de dos, au premier plan
  const x = 120, y = 178 - entre * 26 - (marche ? bond * 8 : 0), a = P.pyramide ? (1 - P.vent) * (1 - pente01(.45, .8, entre)) : 1;
  if (a > .02) { const b = marche ? bond : entre ? Math.abs(Math.sin(F / 7)) : 0; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = "rgba(24,12,28,.4)"; ovale(x, 178.5 - entre * 26, 12 - b * 3, 1.8, 0); crapaudDeDos(x, y - (entre ? b * 5 : 0), 1.75 - entre * .5, b, t, !marche && !P.pyramide && V > .6); ctx.restore(); }
}
const empreintesSi = (P, d, c) => { if (!P.pyramide) empreintes(d, c, placeChacal(P).z); };
function torchesT(t) {                                                               // deux torches devant l'entrée
  const S = TEMPETE.sol; for (const bx of [92, 132]) {
    const h = ctx.createRadialGradient(bx, S - 15, 1, bx, S - 15, 34); h.addColorStop(0, "rgba(255,180,80,.42)"); h.addColorStop(1, "rgba(255,140,50,0)"); ctx.fillStyle = h; ctx.fillRect(bx - 34, S - 49, 68, 68);
    trait([[bx, S + 1], [bx, S - 11]], "#3e2c2a", 1.5); ctx.fillStyle = "#7a5c40"; ctx.fillRect(bx - 2.8, S - 13, 5.6, 2.4); ["#ffe08a", "#ff9a3a", "#d24a1a"].forEach((c, k) => { ctx.fillStyle = c; ovale(bx + Math.sin(t / 3 + k + bx) * .5, S - 16.5 + k * 1.1, 2.3 - k * .5, 4.2 - k * .9, 0); });
  }
  poly([[103.6, S + .6], [104.4, S - 22.6], [119.6, S - 22.6], [120.4, S + .6]], "rgba(8,4,8,.82)");   // le couloir reste noir
}
// les pierres à choisir, entre la stèle et nous ; quand on repart, elles passent sous nos pattes
function pierresVC(P, t, C, juste, s, c) {
  const D = TEMPETE, q = C.q, fige = P.rate || juste || suiteEnAttente, age = t - C.t0;
  D.pierres.forEach((p, i) => {
    if ((juste && juste.i === i) || (P.vol && P.vol.i === i && C === P.cadre)) return;
    const z0 = 45 / (p.y - D.hz), z = z0 - s; if (z < .2) return; const k = z0 / z, X = 120 + ((p.x - 120) - c / z0) * k, Y = D.hz + (p.y - D.hz) * k;
    const sort = juste ? 0 : 1 - pente01(6 + i * 4, 20 + i * 4, age), vise = P.vise === i && !fige && !P.vol, bonne = P.rate && i === q.bonne, ratee = P.rate && i === P.rate.i;
    ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); ctx.beginPath(); ctx.rect(-60, -80, 120, 87); ctx.clip();
    pierreTempete(i, q.valeurs[i], 0, sort * 32 - (vise ? 2.4 : 0), 1, t, { a: P.rate && !bonne && !ratee ? .6 : 1, lueur: bonne ? `rgba(150,230,120,${.45 + .15 * Math.sin(t / 5)})` : ratee ? "rgba(240,90,60,.35)" : vise ? "rgba(255,214,120,.5)" : null, couleur: bonne ? "#2c6a1c" : ratee ? "#8a2414" : null, ang: ratee ? .1 * Math.min(1, P.rate.t / 6) : 0 });
    ctx.restore();
  });
}
// le sable en pleine figure : des nuages qui grossissent, des grains qui jaillissent du fond et nous frôlent
function nuagesDeFace(t, force) {
  if (force < .02) return; const c = nappeSable();
  for (let k = 0; k < 3; k++) { const v = modTL(t / 80 + k / 3, 1), e = 1 + v * 1.7; ctx.save(); ctx.globalAlpha *= Math.min(1, force * Math.sin(v * Math.PI)); ctx.drawImage(c, (120 - 120 / e + k * 130) * 2, (90 - 90 / e) * 2, L / e * 2, H / e * 2, 0, 0, L, H); ctx.restore(); }
}
function grainsDeFace(t, force, n, vite, germe, degage) {
  ctx.lineCap = "round"; const m = Math.round(n * force);
  for (let k = 0; k < m; k++) {
    const cycle = t * vite * (.7 + bruit(k + germe) * .6) + bruit(k + germe + 1) * 40, tour = modTL(Math.floor(cycle), 500), z = 1.05 - modTL(cycle, 1), an = bruit(k * 7 + tour * 3 + germe + 2) * Math.PI * 2, r = 22 + bruit(k * 5 + tour + germe + 3) * 64;
    const pt = z => [120 + (Math.cos(an) * r - 14 * (1 - z)) / z, 86 + Math.sin(an) * r * .7 / z], [x1, y1] = pt(z), [x2, y2] = pt(z + .05 + vite); if (x1 < -30 || x1 > L + 30 || y1 < -30 || y1 > H + 30) continue;
    if (degage && Math.max(y1, y2) > 72 && Math.max(x1, x2) > 6 && Math.min(x1, x2) < L - 6) continue;   // devant une stèle, rien ne passe sur les nombres
    ctx.strokeStyle = k % 4 ? `rgba(246,214,170,${Math.min(.75, (1.05 - z) * 1.1)})` : `rgba(84,58,62,${Math.min(.5, 1.05 - z)})`; ctx.lineWidth = Math.min(1.7, .28 / z); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
}
function devantTempete(P, t) {                                                       // le sable devant nous : il voile les bords, jamais la stèle ni les pierres
  const D = TEMPETE, F = P.final || 0, raf = P.rafale ? Math.sin(P.rafale / 26 * Math.PI) : 0, V = Math.min(1, P.vent + .5 * raf), course = P.marche ? Math.sin(P.marche / D.marche * Math.PI) : 0;
  if (!P.vue) { nappes(t * 1.1 + 30, V * .3, [[5.2, 1.5, -50]]); grains(t, V, 90, 1820, false); grains(t, V, 46, 1860, true); }
  else if (V > .01) {
    nuagesDeFace(t, V * (.16 + .34 * course)); grainsDeFace(t, V, 70 + 60 * course, .022, 2200, !P.marche && !P.pyramide); grains(t, V, 26, 1820, false);
    const g = ctx.createRadialGradient(L / 2, 112, 78, L / 2, 112, 180); g.addColorStop(0, "rgba(96,70,70,0)"); g.addColorStop(1, `rgba(96,70,70,${.9 * V})`); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
  }
  if (P.vue) yeuxFace(P, t);
  const plein = Math.max(raf ** 2 * .95, P.suit ? pente01(46, D.suit - 4, P.suit) : 0, P.eclaircie ? pente01(0, 22, P.eclaircie) : 0, F ? pente01(D.fin.tourbillon, D.fin.voile, F) * (1 - pente01(D.fin.tombe - 6, D.fin.clair - 10, F)) : 0);
  if (plein > .01) {
    ctx.save(); ctx.globalAlpha = Math.min(1, plein * 1.1); ctx.fillStyle = degrade(0, H, "#8a6a62", "#b08e74", "#7a5c5c"); ctx.fillRect(0, 0, L, H); ctx.restore();
    if (P.vue) { nuagesDeFace(t * 2, plein * .7); grainsDeFace(t, plein, 130, .05, 2500); } else { nappes(t * 1.4, plein, [[7, 1.1, -10], [9.5, 1.6, -50]]); grains(t * 1.3, plein, 110, 1900, true); }
  }
  if (F > D.fin.fin - 26) { ctx.fillStyle = `rgba(4,2,8,${Math.min(1, (F - D.fin.fin + 26) / 24)})`; ctx.fillRect(0, 0, L, H); }
}
