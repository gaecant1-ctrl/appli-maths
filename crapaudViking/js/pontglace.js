// ============================================================
//  Le crapaud et le corbeau d'Odin — LE PONT DE GLACE, devant la grotte (vu de dessus, case par case, comme les ponts de
//  lanternes du crapaud dragon). La passerelle du plateau (du surplomb jusqu'au haut de la cascade gelée) devient, vue de dessus, un pont de dalles. Chaque dalle
//  porte une écriture d'un nombre (décimal, fraction décimale, décomposition, « centièmes », pourcentage, fraction simple…), comme
//  le nuage de l'appli « Écritures d'un nombre ». On ne saute que sur les dalles ÉGALES au nombre annoncé ; les autres
//  se brisent : on revient à la vue du plateau, le crapaud tombe de la passerelle et doit remonter par l'éperon.
//  Un nid d'abeille : ← → font pivoter le crapaud d'un sixième de tour ; espace : sauter (ou clic sur une dalle voisine).
// ============================================================
const GRILLE_PONT = { cols: 7, lignes: 5, rayon: 12.6 };      // un nid d'abeille : 7 hexagones de long, 5 rangées
GRILLE_PONT.w = Math.sqrt(3) * GRILLE_PONT.rayon; GRILLE_PONT.h = 1.5 * GRILLE_PONT.rayon;
GRILLE_PONT.x0 = (L - (GRILLE_PONT.cols + .5) * GRILLE_PONT.w) / 2 + GRILLE_PONT.w / 2; GRILLE_PONT.y0 = (H - (GRILLE_PONT.lignes - 1) * GRILLE_PONT.h) / 2 + 6;
const centreDalle = (c, r) => [GRILLE_PONT.x0 + (c + (r & 1) * .5) * GRILLE_PONT.w, GRILLE_PONT.y0 + r * GRILLE_PONT.h];
// les six directions (0 : vers la droite, puis dans le sens des aiguilles d'une montre, de 60° en 60°) et la voisine dans chacune
const voisine = (c, r, d) => { const imp = r & 1; return [[c + 1, r], [c + imp, r + 1], [c - 1 + imp, r + 1], [c - 1, r], [c - 1 + imp, r - 1], [c + imp, r - 1]][d]; };
const hexagone = (x, y, R) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; k ? ctx.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)) : ctx.moveTo(x + R * Math.cos(a), y + R * Math.sin(a)); } ctx.closePath(); };
const ecrireC = n => nb(n / 100);                                   // un nombre en centièmes, écrit en décimal

// les écritures égales au nombre n (en centièmes), et des pièges qui y ressemblent
function ecrituresPont(n) {
  const e = Math.floor(n / 100), d = Math.floor(n / 10) % 10, c = n % 10, r = n % 100, egales = new Set(), pieges = new Set();
  egales.add(ecrireC(n)); egales.add(`${n} centièmes`); egales.add(`${n}/100`); egales.add(`${e} + ${r}/100`); egales.add(`${n} %`);      // 100 % = 1, donc 2,35 = 235 %
  if (c === 0) { egales.add(`${n / 10}/10`); egales.add(`${n / 10} dixièmes`); egales.add(`${e} + ${d}/10`); egales.add(`${d}/10 + ${e}`); egales.add(`${ecrireC(n)}0`); }
  else { egales.add(`${e} + ${d}/10 + ${c}/100`); egales.add(`${e} + ${c}/100 + ${d}/10`); egales.add(`${d}/10 + ${c}/100 + ${e}`); egales.add(`${c}/100 + ${e} + ${d}/10`); }      // la décomposition, dans l'ordre ou non
  const simples = { 50: [2, 1], 25: [4, 1], 75: [4, 3], 20: [5, 1], 40: [5, 2], 60: [5, 3], 80: [5, 4] };
  if (simples[r]) { const [q, a] = simples[r]; egales.add(`${e * q + a}/${q}`); }
  // les pièges : chiffres décalés, zéro oublié ou ajouté, chiffres échangés, mauvais dénominateur, mauvaise unité, voisins…
  const P2 = x => pieges.add(x);
  P2(ecrireC(n * 10)); P2(ecrireC(n + 1)); P2(ecrireC(n - 1)); P2(ecrireC(n + 10)); P2(ecrireC(n - 10)); P2(ecrireC(n + 100));
  P2(`${n}/10`); P2(`${n}/1000`); P2(`${ecrireC(n)} %`); P2(`${nb(n / 10)} %`); P2(`${n * 10} %`); P2(`${n} dixièmes`); P2(`${n} millièmes`); P2(`${e} + ${r}/10`); P2(`${e} + ${r}/1000`);
  if (c === 0) { P2(ecrireC(e * 100 + d)); P2(`${e} + ${d}/100`); P2(`${n / 10}/100`); P2(`${n / 10} centièmes`); P2(`${n / 10} millièmes`); P2(nb(d + e / 10)); P2(`${e}${d}0/10`); if (d > 1) P2(`${e} + 1/${d}`); P2(`${d}/${e}`); P2(ecrireC(e * 100 + d * 11)); P2(`${d}/100 + ${e}`); }
  else { P2(ecrireC(e * 100 + c * 10 + d)); P2(`${e} + ${d}/100 + ${c}/10`); P2(`${e} + ${d}/10 + ${c}/1000`); P2(`${e} + ${d}${c}/10`); P2(ecrireC(e * 100 + d * 10)); P2(ecrireC(e * 100 + c)); P2(`${e}${d}/10 + ${c}/100`); P2(`${Math.floor(n / 10)} centièmes`); P2(nb(e + d / 100 + c / 1000)); P2(`${e} + ${c}/10 + ${d}/100`); P2(`${c}/10 + ${e} + ${d}/100`); P2(`${d}/100 + ${c}/10 + ${e}`); }      // les chiffres échangés entre dixièmes et centièmes, dans un ordre ou un autre
  for (const p of [...pieges]) if (valeurEcriture(p) === n || valeurEcriture(p) == null) pieges.delete(p);
  return { egales: [...egales], pieges: [...pieges] };
}
// la valeur (en centièmes) d'une écriture du pont, pour la correction et pour éliminer un piège qui serait juste
function valeurEcriture(s) {
  const t = s.replace(/\s/g, "");
  let m;
  if ((m = t.match(/^(\d+)centièmes$/))) return +m[1];
  if ((m = t.match(/^(\d+)dixièmes$/))) return +m[1] * 10;
  if ((m = t.match(/^(\d+)millièmes$/))) return +m[1] / 10;
  if ((m = t.match(/^(\d+(,\d+)?)%$/))) return parseFloat(m[1].replace(",", "."));
  let v = 0;
  for (const terme of t.split("+")) {
    if ((m = terme.match(/^(\d+)\/(\d+)$/))) v += 100 * +m[1] / +m[2];
    else if ((m = terme.match(/^(\d+)(,(\d+))?$/))) v += 100 * parseFloat(terme.replace(",", "."));
    else return null;
  }
  return Math.round(v * 1000) / 1000;
}
// un long chemin d'un bord à l'autre, qui serpente sans jamais se toucher lui-même (chaque case n'a pour voisines du chemin
// que la précédente et la suivante) : un seul passage, pas de raccourci. On cherche au hasard, en gardant le plus long trouvé.
function cheminLong(G) {
  const dans = (c, r) => c >= 0 && c < G.cols && r >= 0 && r < G.lignes, cle = (c, r) => c + "," + r;
  let meilleur = null;
  for (let essai = 0; essai < 300; essai++) {
    const pile = [[0, entier(0, G.lignes - 1)]], vus = new Set([cle(...pile[0])]); let pas = 0;
    const libre = (c, r, de) => dans(c, r) && !vus.has(cle(c, r)) && [0, 1, 2, 3, 4, 5].every(d => { const [a, b] = voisine(c, r, d); return (a === de[0] && b === de[1]) || !vus.has(cle(a, b)); });
    const marcher = () => {
      if (++pas > 4000) return false;
      const [c, r] = pile[pile.length - 1];
      if (c === G.cols - 1 && pile.length >= 15) return true;
      const ds = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5);
      for (const d of ds) { const [c2, r2] = voisine(c, r, d); if ((c2 === G.cols - 1 && pile.length < 15) || c2 === 0) continue;      /* une seule entrée (colonne de gauche), une seule sortie */ if (!libre(c2, r2, [c, r])) continue;
        pile.push([c2, r2]); vus.add(cle(c2, r2)); if (marcher()) return true; pile.pop(); vus.delete(cle(c2, r2)); }
      return false;
    };
    if (marcher() && (!meilleur || pile.length > meilleur.length)) meilleur = pile.slice();
    if (meilleur && meilleur.length >= 18) break;
  }
  if (!meilleur) { meilleur = []; const r = entier(0, G.lignes - 1); for (let c = 0; c < G.cols; c++) meilleur.push([c, r]); }
  return new Set(meilleur.map(([c, r]) => cle(c, r)));
}
// un nouveau passage : un nombre (au dixième au début, puis au centième), un chemin d'égales d'un bord à l'autre
function nouveauPont(essai = 0) {
  const G = GRILLE_PONT, cent = essai > 0 || Math.random() < .5;
  let n; do n = entier(1, 4) * 100 + entier(1, 9) * 10 + (cent ? entier(1, 9) : 0); while (n % 100 === 0);
  const { egales, pieges } = ecrituresPont(n);
  const chemin = cheminLong(G);
  const choisir = l => l[Math.floor(Math.random() * l.length)];
  const cases = Array.from({ length: G.lignes }, (_, rr) => Array.from({ length: G.cols }, (_, cc) => ({ e: chemin.has(cc + "," + rr) ? choisir(egales) : choisir(pieges), etat: "libre", t: 0 })      /* un seul passage : seules les dalles du chemin sont égales */));
  return { n, cases, pos: { c: -1, r: entier(0, G.lignes - 1) }, dir: 0,      // le crapaud ne part pas forcément en face du chemin : il peut longer le bord
    saut: null, chute: null, arrivee: 0, t: 0, essai };
}
const pontPret = B => B && !B.saut && !B.chute && !B.arrivee && !suiteEnAttente && !partie.fin;
function sauterPont(P, c, r) {
  const B = P.pont, G = GRILLE_PONT; if (!pontPret(B)) return;
  if (r < 0 || r >= G.lignes || c < -1 || c > G.cols || (c === -1 && B.pos.c === -1 && Math.abs(r - B.pos.r) !== 1)) return;
  B.saut = { de: { ...B.pos }, a: { c, r }, t: 0 }; son("saut");
}
function touchePont(e, P) {
  const B = P.pont; if (P.vue !== "pont" || !pontPret(B)) return false;
  // ← et → font pivoter le crapaud d'un sixième de tour (← vers sa gauche, → vers sa droite) ; ↑ et ↓ ne servent pas ici
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { B.dir = (B.dir + (e.key === "ArrowRight" ? 1 : 5)) % 6; son("pion"); return true; }
  if (e.key === "ArrowUp" || e.key === "ArrowDown") return true;
  if (e.key === " " || e.key === "Spacebar") { sauterPont(P, ...voisine(B.pos.c, B.pos.r, B.dir)); return true; }
  return false;
}
// un clic sur une dalle voisine (ou sur le bord d'arrivée) : le crapaud se tourne et saute
function clicPont(x, y, P) {
  const B = P.pont; if (!pontPret(B)) return;
  // la voisine (parmi les six) dont le centre est le plus près du clic
  let best = -1, dmin = GRILLE_PONT.rayon * 1.1;
  for (let d = 0; d < 6; d++) { const [c, r] = voisine(B.pos.c, B.pos.r, d), [cx, cy] = centreDalle(c, r), dd = Math.hypot(cx - x, cy - y); if (dd < dmin) { dmin = dd; best = d; } }
  if (best < 0) return;
  B.dir = best; sauterPont(P, ...voisine(B.pos.c, B.pos.r, best));
}
function majPont(P) {
  const B = P.pont, G = GRILLE_PONT; if (!B) return;
  B.t++; for (const l of B.cases) for (const k of l) k.t++;
  if (B.arrivee && ++B.arrivee === 24) { P.vue = "dehors"; P.passee = true; Object.assign(heros, { x: 208, y: 54 - HH, vx: 0, vy: 0, auSol: true, dir: 1, etat: "libre" }); afficherQuestion(); }
  if (B.chute && ++B.chute.t === 18) {
    P.vue = "dehors"; P.passee = false; Object.assign(heros, { x: 30 + (B.chute.c + .5) * 178 / G.cols - HW / 2, y: 58 - HH, vx: 0, vy: 3, auSol: false, dir: 1, etat: "libre" });
    afficherQuestion();
  }
  if (B.saut && ++B.saut.t >= 10) {
    const { c, r } = B.saut.a; B.pos = { c, r }; B.saut = null;
    if (c < 0) return;
    if (c >= G.cols) { compterReponse(true); son("bon"); B.arrivee = 1; return; }
    const k = B.cases[r][c];
    if (valeurEcriture(k.e) === B.n) { if (k.etat !== "allumee") { k.etat = "allumee"; k.t = 0; son("bon"); } else son("pion"); $("retour").className = "vide"; }
    else {
      // pas égale : la dalle se brise ; on revient à la vue du plateau, le crapaud tombe de la passerelle… et doit remonter
      k.etat = "brise"; compterReponse(false); son("faux"); son("glace");
      B.chute = { t: 0, c };      /* on le voit d'abord s'enfoncer dans le trou, vu de dessus ; puis on repasse en vue de face */
      const dec = /^\d+(,\d+)?$/.test(k.e), r2 = $("retour"); r2.className = "ko";
      r2.textContent = fr(lignes(`❌ ${k.e} n'est pas égal à ${ecrireC(B.n)}${dec ? "" : ` : ${k.e} = ${ecrireC(valeurEcriture(k.e))}`}. — La dalle se brise et tu tombes de la passerelle ! Remonte par l'éperon : un nouveau nombre t'attendra sur la passerelle.`));
      attendreSuite(() => afficherQuestion());
    }
    afficherQuestion();
  }
}
// une écriture sur une dalle : les fractions empilées, les mots sur deux lignes ; on la met en page en grand, puis on la réduit
// pour qu'elle remplisse au mieux la dalle (sans jamais déborder ni devenir énorme)
function ecrireDalle(s, x, y, couleur, maxL = 16.4, maxH = 15) {
  const fonte = t => `bold ${t}px Georgia, serif`, larg = (u, t) => { ctx.font = fonte(t); return ctx.measureText(u).width; };
  const tN = 10, tF = 8, tM = 6.4, ecart = 1.6;
  let W, Hh, dessin;
  const mots = s.match(/^(\d+) (dixièmes|centièmes|millièmes)$/);
  if (mots) {
    W = Math.max(larg(mots[1], tN), larg(mots[2], tM)); Hh = tN + tM + 1;
    dessin = () => { ctx.font = fonte(tN); ctx.fillText(mots[1], 0, -Hh / 2 + tN / 2); ctx.font = fonte(tM); ctx.fillText(mots[2], 0, Hh / 2 - tM / 2); };
  } else {
    // une ligne de termes (« 4 + 44/100 ») ; trois termes se rangent sur deux lignes : « 4 + 4/10 » puis « + 4/100 »
    const termes = s.split(" + "), lignesT = termes.length > 2 ? [termes.slice(0, 2), termes.slice(2)] : [termes];
    const lp = larg("+", tN) + 2 * ecart;
    const ligne = (ts, plusDevant) => { const frac = ts.map(u => u.split("/")), lt = frac.map(f => f.length > 1 ? Math.max(larg(f[0], tF), larg(f[1], tF)) + 2 : larg(f[0], tN));
      return { frac, lt, plusDevant, w: lt.reduce((u, v) => u + v, 0) + lp * (ts.length - 1 + (plusDevant ? 1 : 0)), h: frac.some(f => f.length > 1) ? 2 * tF + 2 : tN }; };
    const L2 = lignesT.map((ts, i) => ligne(ts, i > 0)), sep = 1.5;
    W = Math.max(...L2.map(l => l.w)); Hh = L2.reduce((u, l) => u + l.h, 0) + sep * (L2.length - 1);
    dessin = () => {
      let yy = -Hh / 2;
      for (const l of L2) {
        const cy = yy + l.h / 2; let xx = -l.w / 2;
        if (l.plusDevant) { ctx.font = fonte(tN); ctx.fillText("+", xx + lp / 2, cy + .4); xx += lp; }
        l.frac.forEach((f, i) => {
          const cx = xx + l.lt[i] / 2;
          if (f.length > 1) { ctx.font = fonte(tF); ctx.fillText(f[0], cx, cy - tF / 2 - .6); ctx.fillText(f[1], cx, cy + tF / 2 + 1); ctx.fillRect(cx - l.lt[i] / 2 + .4, cy - .4, l.lt[i] - .8, .9); }
          else { ctx.font = fonte(tN); ctx.fillText(f[0], cx, cy + .4); }
          xx += l.lt[i];
          if (i < l.frac.length - 1) { ctx.font = fonte(tN); ctx.fillText("+", xx + lp / 2, cy + .4); xx += lp; }
        });
        yy += l.h + sep;
      }
    };
  }
  const k = Math.min(maxL / W, maxH / Hh, .62);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = couleur; ctx.textAlign = "center"; ctx.textBaseline = "middle"; dessin(); ctx.restore();
}
function crapaudDuDessus(x, y, a, s, alpha = 1) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(a); ctx.scale(s * .44, s * .44); crapaudDessus();      /* à la même échelle que vu de face : ≈ 0,42 d'une dalle */ ctx.restore(); }
function dessinerPont(P, t) {
  const B = P.pont, G = GRILLE_PONT; if (!B) return;
  // vue d'en haut : le gouffre plein de brume, la passerelle de glace qui le traverse, le surplomb rocheux à gauche, le haut de la cascade gelée à droite
  const yH = G.y0 - G.rayon - 6, yB = G.y0 + (G.lignes - 1) * G.h + G.rayon + 6, xG = 30, xD = 208;
  // le gouffre : une brume pâle, plus dense au centre ; tout au fond, des rochers qu'on devine à peine
  { const g = ctx.createRadialGradient(L / 2, H / 2, 20, L / 2, H / 2, 170); g.addColorStop(0, "#eef2f7"); g.addColorStop(1, "#b4c2d2"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); }
  for (let k = 0; k < 9; k++) { const x = bruit(k + 720) * L, y = bruit(k + 730) * H, r = 10 + bruit(k + 740) * 16; ctx.fillStyle = "rgba(110,128,150,.10)"; ovale(x, y, r, r * .6, bruit(k) * 3); }
  for (let k = 0; k < 10; k++) {      /* des nappes de brume qui dérivent lentement dans le gouffre */
    const x = (bruit(k + 700) * (L + 120) + t * .25 * (1 + bruit(k))) % (L + 120) - 60, y = bruit(k + 710) * H;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 40); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ovale(x, y, 46, 16);
  }
  // la passerelle : une dalle de glace épaisse ; son ombre portée sur la brume, sa tranche visible en bas
  ctx.fillStyle = "rgba(70,92,120,.16)"; ctx.fillRect(xG + 4, yH + 6, xD - xG, yB - yH);
  ctx.fillStyle = degrade(yB, yB + 4, "#9fbcd4", "#6f8fac"); ctx.fillRect(xG, yB, xD - xG, 4);
  for (let x = xG + 3; x < xD - 2; x += 6) { const h = 1.5 + bruit(x + 3) * 3; poly([[x - 1, yB + 4], [x + 1, yB + 4], [x, yB + 4 + h]], "rgba(215,235,250,.9)"); }      /* de petits glaçons sous la tranche */
  ctx.fillStyle = degrade(yH, yB, "#f6fafd", "#e4edf5", "#d8e4ee"); ctx.fillRect(xG, yH, xD - xG, yB - yH);
  ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fillRect(xG, yH, xD - xG, 1.6);      /* le liseré de neige, en haut */
  ctx.strokeStyle = "rgba(110,140,170,.7)"; ctx.lineWidth = .6; ctx.strokeRect(xG, yH, xD - xG, yB - yH);
  for (let k = 0; k < 18; k++) { ctx.fillStyle = "rgba(255,255,255,.7)"; rond(xG + 3 + bruit(k + 900) * (xD - xG - 6), yH + 3 + bruit(k + 950) * (yB - yH - 6), .4 + bruit(k) * .4); }      /* des grains de givre */
  // à gauche, le bout du surplomb rocheux, vu d'en haut : la roche, sa neige, quelques fissures
  { const bordR = []; for (let y = -4; y <= H + 9; y += 9) bordR.push([xG + 3 + (bruit(y + 31) - .5) * 3.5, y]);
    const contour = dx => { ctx.beginPath(); ctx.moveTo(0, -4); bordR.forEach(([x, y], k) => { const [x0, y0] = bordR[Math.max(0, k - 1)]; k ? ctx.quadraticCurveTo(x0 + dx, y0, (x0 + x) / 2 + dx, (y0 + y) / 2) : ctx.lineTo(x + dx, y); }); ctx.lineTo(0, H + 9); ctx.closePath(); };
    ctx.fillStyle = "rgba(40,50,70,.22)"; contour(3); ctx.fill();      /* son ombre sur la brume */
    ctx.save(); contour(0); ctx.clip();
    ctx.fillStyle = degrade(0, H, "#767a8c", "#5d6276", "#4c5164"); ctx.fillRect(0, 0, xG + 6, H);
    for (let k = 0; k < 14; k++) { const x = bruit(k + 40) * (xG - 2), y = bruit(k + 50) * H, r = 2 + bruit(k + 60) * 3.5; ctx.fillStyle = k % 2 ? "rgba(140,146,166,.35)" : "rgba(50,55,72,.25)"; ovale(x, y, r, r * .7, bruit(k) * 3); }      /* les blocs de roche */
    for (let k = 0; k < 9; k++) { const x0 = 3 + bruit(k + 10) * (xG - 8), y0 = 6 + k * 20 + bruit(k + 20) * 8;      /* de la neige posée dans les creux de la roche, en petits amas */
      for (let m = 0; m < 5; m++) { const r = 1.2 + bruit(k * 7 + m) * 2.2; ctx.fillStyle = `rgba(240,245,250,${.55 + .3 * bruit(k + m * 3)})`; ovale(x0 + (bruit(k * 3 + m) - .5) * 9, y0 + (bruit(k * 5 + m) - .5) * 5, r * 1.4, r * .8); } }
    ctx.strokeStyle = "rgba(242,246,251,.9)"; ctx.lineWidth = 4; contour(-1); ctx.stroke(); ctx.strokeStyle = "rgba(190,205,222,.7)"; ctx.lineWidth = 1; contour(-3); ctx.stroke();      /* un liseré de neige le long du bord */
    ctx.restore();
    ctx.strokeStyle = "rgba(40,44,58,.7)"; ctx.lineWidth = .6; contour(0); ctx.stroke();
  }
  // à droite, le haut de la cascade gelée : la glace bleutée, ses colonnes arrondies, la neige au bord
  { ctx.fillStyle = "rgba(40,60,90,.18)"; ctx.fillRect(xD - 2, 0, 4, H);
    ctx.fillStyle = degrade(0, H, "#d6e8f6", "#a9c9e2", "#d0e4f4"); ctx.fillRect(xD, 0, L - xD, H);
    for (let k = 0; k < 7; k++) { const x = xD + 3 + k * 4.6; const g = ctx.createLinearGradient(x - 2, 0, x + 2, 0); g.addColorStop(0, "rgba(120,160,200,.35)"); g.addColorStop(.5, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(120,160,200,.35)"); ctx.fillStyle = g; ctx.fillRect(x - 2, 0, 4, H); }
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fillRect(xD, 0, 2, H);
  }
  // un voile de brume qui passe par-dessus les bords de la passerelle
  for (let k = 0; k < 5; k++) { const x = (bruit(k + 800) * (L + 60) + t * .35 * (1 + bruit(k))) % (L + 60) - 30, y = k % 2 ? yH : yB; const g = ctx.createRadialGradient(x, y, 2, x, y, 30); g.addColorStop(0, "rgba(250,252,255,.45)"); g.addColorStop(1, "rgba(250,252,255,0)"); ctx.fillStyle = g; ovale(x, y, 34, 7); }
  // les dalles du pont
  for (let r = 0; r < G.lignes; r++) for (let c = 0; c < G.cols; c++) {
    const k = B.cases[r][c], [x, y] = centreDalle(c, r), R = G.rayon - 1;
    if (k.etat === "brise") { const gt = ctx.createRadialGradient(x, y, 1, x, y, R); gt.addColorStop(0, "#ffffff"); gt.addColorStop(1, "#dde6ef"); ctx.fillStyle = gt; hexagone(x, y, R * .92); ctx.fill();      /* le trou : on voit le brouillard blanc du gouffre */
      const u = Math.min(1, k.t / 25); for (let j = 0; j < 5; j++) { const dx = (bruit(j + c * 7 + r) - .5) * 10 * u, dy = (bruit(j + 20 + c + r * 3) - .5) * 10 * u; ctx.fillStyle = `rgba(200,230,250,${1 - u})`; ovale(x + dx, y + dy, 4 * (1 - .6 * u), 3 * (1 - .6 * u)); } continue; }
    const verte = k.etat === "allumee";
    if (verte) { const g = ctx.createRadialGradient(x, y, 2, x, y, R + 7); g.addColorStop(0, `rgba(60,200,130,${.55 + .15 * Math.sin(t / 10)})`); g.addColorStop(1, "rgba(60,200,130,0)"); ctx.fillStyle = g; rond(x, y, R + 7); }
    ctx.fillStyle = "rgba(90,120,150,.25)"; hexagone(x + .8, y + 1.2, R); ctx.fill();
    ctx.fillStyle = verte ? degrade(y - R, y + R, "#d4f7e4", "#6fd3a5") : degrade(y - R, y + R, "#dcf0fc", "#93c2e2"); hexagone(x, y, R); ctx.fill();
    ctx.strokeStyle = verte ? "#17824f" : "#4f7fa6"; ctx.lineWidth = verte ? 1.6 : .8; ctx.stroke();
    trait([[x - R * .55, y + R * .35], [x - R * .3, y + R * .2], [x - R * .2, y + R * .5]], "rgba(120,170,210,.5)", .3);
    ecrireDalle(k.e, x, y, verte ? "#0f4a2c" : "#163a5c", G.w * .72, G.rayon * 1.15);
  }
  // le crapaud : en saut, il grandit puis retombe ; s'il tombe, il rapetisse dans le gouffre
  let [cx, cy] = centreDalle(B.pos.c, B.pos.r), haut = 0;
  if (B.saut) { const u = B.saut.t / 10, [x0, y0] = centreDalle(B.saut.de.c, B.saut.de.r), [x1, y1] = centreDalle(B.saut.a.c, B.saut.a.r); cx = x0 + (x1 - x0) * u; cy = y0 + (y1 - y0) * u; haut = Math.sin(Math.PI * u); }
  if (B.chute) { const u = Math.min(1, B.chute.t / 14); ctx.save(); hexagone(cx, cy, G.rayon * .95); ctx.clip(); crapaudDuDessus(cx, cy + u * 2, B.dir * Math.PI / 3, 1 - .8 * u * u, 1 - u * u); ctx.restore(); }      /* il s'enfonce dans le trou, sans tourner */
  else { ctx.fillStyle = `rgba(0,0,0,${.35 - .15 * haut})`; ovale(cx + 1 + haut * 3, cy + 1.5 + haut * 4, 6 * (1 - .2 * haut), 4.6 * (1 - .2 * haut)); crapaudDuDessus(cx, cy - haut * 3, B.dir * Math.PI / 3, 1 + .25 * haut); }
  if (B.arrivee) { ctx.fillStyle = `rgba(6,16,32,${Math.min(1, B.arrivee / 30)})`; ctx.fillRect(0, 0, L, H); }
  flocons(t, 14, .15);
}

// le crapaud vu de dessus (repris de l'ancien raid de Tyr)
function crapaudDessus(t = 0) {          // dessiné dans ctx, centré en (0,0), tête vers la droite, ~ 24 unités de long : le même crapaud d'or, accroupi, coiffé de son casque viking
  const [c1, c2, c3] = ["#d4b45a", "#9a7f34", "#5b4b1f"], sombre = "#a2863a";
  // les pattes repliées sous lui : on n'en voit que le bout, avec les doigts
  ctx.fillStyle = sombre;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(-7, 8.6 * s, 4.4, 2.4, .35 * s, 0, 7); ctx.fill();      /* les cuisses */
    ctx.beginPath(); ctx.ellipse(-1.5, 10.4 * s, 3.4, 1.6, -.15 * s, 0, 7); ctx.fill();      /* les pieds arrière, ramenés vers l'avant */
    ctx.beginPath(); ctx.ellipse(6.5, 7.6 * s, 2.4, 1.4, .5 * s, 0, 7); ctx.fill();      /* les mains */
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(1.5 + d * .3, (10.6 + d * 1.1) * s, .8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(8.4, (7.8 + d * .9) * s, .6, 0, 7); ctx.fill(); }
  }
  // le corps, large et rond, en dégradé d'or ; les pustules sombres et le reflet sur le dos
  const g = ctx.createRadialGradient(-2, -2.5, 1, 0, 0, 11); g.addColorStop(0, c1); g.addColorStop(.55, c2); g.addColorStop(1, c3);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-.5, 0, 10.5, 8.8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(60,45,15,.55)"; for (const [x, y, r] of [[-6, -3.5, .9], [-4, 3, .8], [-7.5, 1.5, .7], [-2.5, -5.6, .7], [-5, 6, .6], [-1, 6.4, .55], [-8, -5, .5]]) rond(x, y, r);
  ctx.strokeStyle = "rgba(255,228,160,.55)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(-2, -1.5, 6.5, 4.6, 0, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  // les yeux d'or, saillants, de part et d'autre de la tête
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#8a7130"; rond(6.6, 5.2 * s, 2.5);
    const ir = ctx.createRadialGradient(6.9, 5.2 * s, .2, 6.9, 5.2 * s, 1.8); ir.addColorStop(0, "#f6d36a"); ir.addColorStop(1, "#b5801f"); ctx.fillStyle = ir; rond(7, 5.3 * s, 1.7);
    ctx.fillStyle = "#120d05"; ctx.beginPath(); ctx.ellipse(7.3, 5.3 * s, .45, 1.1, 0, 0, 7); ctx.fill();
  }
  // le casque viking, vu d'en haut : un dôme de fer, son bandeau de cuir, la crête d'avant en arrière, deux rivets d'or
  const cx = 2.6, r = 4.6, gc = ctx.createRadialGradient(cx - 1.6, -1.6, .3, cx, 0, r); gc.addColorStop(0, "#e4e8ea"); gc.addColorStop(.55, "#959ea5"); gc.addColorStop(1, "#4b5258");
  ctx.fillStyle = "#6a4a22"; rond(cx, 0, r + .8);
  ctx.fillStyle = gc; rond(cx, 0, r);
  ctx.fillStyle = "#5d666c"; ctx.fillRect(cx - r + .4, -.4, 2 * r - .8, .8);
  ctx.fillStyle = "#e0b84a"; rond(cx - r - .4, 0, .45); rond(cx + r + .4, 0, .45);
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(cx - 1.6, -1.8, 1.4, .6, -.6, 0, 7); ctx.fill();
}
