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
  if (B.arrivee && ++B.arrivee === 24) { P.vue = "dehors"; P.passee = true; Object.assign(heros, { x: 180, y: 70 - HH, vx: 0, vy: 0, auSol: true, dir: 1, etat: "libre" }); afficherQuestion(); }
  if (B.chute) B.chute.t++;
  if (B.saut && ++B.saut.t >= 10) {
    const { c, r } = B.saut.a; B.pos = { c, r }; B.saut = null;
    if (c < 0) return;
    if (c >= G.cols) { compterReponse(true); son("bon"); B.arrivee = 1; return; }
    const k = B.cases[r][c];
    if (valeurEcriture(k.e) === B.n) { if (k.etat !== "allumee") { k.etat = "allumee"; k.t = 0; son("bon"); } else son("pion"); $("retour").className = "vide"; }
    else {
      // pas égale : la dalle se brise ; on revient à la vue du plateau, le crapaud tombe de la passerelle… et doit remonter
      k.etat = "brise"; compterReponse(false); son("faux"); son("glace");
      P.vue = "dehors"; P.passee = false; Object.assign(heros, { x: 66 + (c + .5) * 110 / G.cols - HW / 2, y: 54 - HH, vx: 0, vy: 0, auSol: false, dir: 1, etat: "libre" });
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
function crapaudDuDessus(x, y, a, s, alpha = 1) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(a); ctx.scale(s * .55, s * .55); crapaudDessus(); ctx.restore(); }
// la chute, vue de face : le pont de glace en travers du gouffre, la dalle qui se brise, le crapaud qui tombe… dans une congère
function chuteDeFace(B, t) {
  const u = Math.min(1, B.chute.t / 45), c = B.saut ? B.saut.a.c : B.pos.c, bx = 54 + c * 19 + 9.5, yP = 48;
  ctx.fillStyle = degrade(0, H, "#3e4e84", "#a98fb0", "#e8c4b0"); ctx.fillRect(0, 0, L, H);
  for (const [k, x] of [[0, 30], [1, 210]]) { ctx.fillStyle = "rgba(170,160,190,.6)"; ctx.beginPath(); ctx.moveTo(x - 60, 120); ctx.lineTo(x - 10, 40); ctx.lineTo(x + 40, 120); ctx.fill(); }
  ctx.fillStyle = "rgba(240,235,245,.35)"; ctx.fillRect(0, 110, L, 70);
  // les falaises, de part et d'autre du gouffre
  ctx.fillStyle = degrade(0, H, "#4a4d62", "#262a38"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, H); ctx.lineTo(44, H); ctx.lineTo(50, 120); ctx.lineTo(42, 80); ctx.lineTo(52, 50); ctx.lineTo(48, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(L, H); ctx.lineTo(196, H); ctx.lineTo(190, 118); ctx.lineTo(198, 78); ctx.lineTo(188, 50); ctx.lineTo(194, 0); ctx.fill();
  ctx.fillStyle = "rgba(240,248,255,.9)"; ctx.fillRect(0, 46, 52, 3); ctx.fillRect(188, 46, 52, 3);
  // la brume du fond, et la congère tout en bas
  for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(255,255,255,.12)"; ovale(120 + Math.sin(t / 50 + k) * 30, 100 + k * 10, 60, 6); }
  ctx.fillStyle = degrade(156, 180, "#f4f8fc", "#c4d4e2"); ctx.beginPath(); ctx.moveTo(44, 180); ctx.quadraticCurveTo(120, 150, 196, 180); ctx.fill();
  // le pont de glace, en travers ; la dalle brisée manque
  for (let k = 0; k < 7; k++) { if (k === c) continue; const x = 54 + k * 19; ctx.fillStyle = degrade(yP, yP + 6, "#eef8ff", "#9cc6e0"); ctx.fillRect(x, yP, 18.4, 6); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(x, yP - .6, 18.4, 1); for (let j = 0; j < 3; j++) poly([[x + 3 + j * 6, yP + 6], [x + 5 + j * 6, yP + 6], [x + 4 + j * 6, yP + 8 + bruit(j + k * 3) * 3]], "rgba(225,242,255,.85)"); }
  // les éclats de la dalle qui tombent
  for (let j = 0; j < 6; j++) { const y = yP + 3 + u * u * (120 + bruit(j) * 30), x = bx + (bruit(j + 5) - .5) * 14 + (bruit(j + 9) - .5) * 20 * u; ctx.fillStyle = `rgba(220,240,255,${1 - u * .7})`; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 6 * (bruit(j) - .5)); ctx.fillRect(-2.5, -1.5, 5, 3); ctx.restore(); }
  // le crapaud tombe, en tournoyant, puis s'enfonce dans la congère (pouf !)
  const atterri = B.chute.t >= 40, y = atterri ? 162 : yP - 4 + u * u * (166 - yP);
  ctx.save(); ctx.translate(bx, y); if (!atterri) ctx.rotate(u * 7); dessinerCrapaud({ x: -HW / 2, y: -HH / 2, auSol: atterri, dir: 1, vx: 0, vy: atterri ? 0 : 3, halo: false }, t); ctx.restore();
  if (atterri) { const e = Math.min(1, (B.chute.t - 40) / 15); for (let j = 0; j < 10; j++) { ctx.fillStyle = `rgba(255,255,255,${1 - e})`; rond(bx + Math.cos(j * .63) * e * 16, 164 - Math.abs(Math.sin(j * .63)) * e * 12, 1.4); } ctx.fillStyle = "rgba(255,255,255,.95)"; ovale(bx, 166, 9, 3); }
}
function dessinerPont(P, t) {
  const B = P.pont, G = GRILLE_PONT; if (!B) return;
  if (B.chute) { chuteDeFace(B, t); return; }
  // la passerelle enneigée, vue d'en haut, avec ses deux bords ; de part et d'autre, le brouillard (on ne voit pas le dessous)
  const yH = G.y0 - G.rayon - 8, yB = G.y0 + (G.lignes - 1) * G.h + G.rayon + 8;
  ctx.fillStyle = degrade(0, H, "#c3cdd9", "#d6dde6", "#c3cdd9"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 14; k++) { const x = (bruit(k + 700) * (L + 80) + t * .4 * (1 + bruit(k))) % (L + 80) - 40, y = k < 7 ? bruit(k + 710) * yH : yB + bruit(k + 710) * (H - yB); ctx.fillStyle = "rgba(245,248,252,.45)"; ovale(x, y, 30 + bruit(k) * 30, 7 + bruit(k + 3) * 6); }
  const bord = (y, sens) => { const pts = []; for (let x = 0; x <= L; x += 5) pts.push([x, y + sens * (bruit(x * 1.7 + y) - .5) * 3]); return pts; };
  const bordH = bord(yH, 1), bordB = bord(yB, -1);
  ctx.fillStyle = "rgba(60,80,110,.25)"; ctx.beginPath(); bordH.forEach(([x, y], i) => i ? ctx.lineTo(x, y + 3) : ctx.moveTo(x, y + 3)); bordB.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y + 4)); ctx.closePath(); ctx.fill();      // l'ombre de la passerelle
  ctx.fillStyle = degrade(yH, yB, "#f2f6fa", "#dfe8f0", "#d2dde8"); ctx.beginPath(); bordH.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); bordB.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,150,180,.8)"; ctx.lineWidth = .7; for (const B2 of [bordH, bordB]) { ctx.beginPath(); B2.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  for (let x = 4; x < L; x += 9) { const g = bruit(x + 3); poly([[x - 1.5, yB + 1], [x + 1.5, yB + 1], [x, yB + 3 + g * 4]], "rgba(225,242,255,.9)"); }      // des glaçons au bord
  ctx.strokeStyle = "rgba(160,185,210,.35)"; ctx.lineWidth = .5;
  for (let k = 0; k < 10; k++) { const y = yH + 6 + k * (yB - yH - 12) / 9; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= L; x += 20) ctx.lineTo(x, y + Math.sin(x / 30 + k) * 1.5); ctx.stroke(); }
  for (let k = 0; k < 30; k++) { ctx.fillStyle = "rgba(255,255,255,.8)"; rond(bruit(k + 900) * L, yH + bruit(k + 950) * (yB - yH), .5 + bruit(k) * .5); }
  // un peu de brouillard qui passe sur les bords
  for (let k = 0; k < 6; k++) { const x = (bruit(k + 800) * (L + 60) + t * .5 * (1 + bruit(k))) % (L + 60) - 30, y = k % 2 ? yH + 2 : yB - 2; ctx.fillStyle = "rgba(240,244,250,.35)"; ovale(x, y, 26 + bruit(k) * 14, 5); }
  // à gauche, le bout du surplomb rocheux d'où l'on part
  ctx.fillStyle = degrade(0, H, "#5c5f72", "#3e4152"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 0); for (let y = 0; y <= H; y += 6) ctx.lineTo(16 + (bruit(y) - .5) * 4, y); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(240,246,252,.85)"; ovale(4 + bruit(k + 10) * 10, 10 + bruit(k + 20) * 160, 3 + bruit(k) * 3, 2 + bruit(k + 3)); }
  // à droite, le haut de la cascade gelée : des colonnes de glace vues d'en haut
  for (let k = 0; k < 9; k++) { const y = G.y0 - 8 + k * 13, x = 206 + bruit(k + 60) * 6; ctx.fillStyle = degrade(y - 5, y + 5, "#f4fbff", "#9cc6e0"); ovale(x, y, 6 + bruit(k) * 3, 5); ctx.strokeStyle = "rgba(90,140,180,.5)"; ctx.lineWidth = .3; ctx.beginPath(); ctx.ellipse(x, y, 6 + bruit(k) * 3, 5, 0, 0, 7); ctx.stroke(); }
  // les dalles du pont
  for (let r = 0; r < G.lignes; r++) for (let c = 0; c < G.cols; c++) {
    const k = B.cases[r][c], [x, y] = centreDalle(c, r), R = G.rayon - 1;
    if (k.etat === "brise") { const u = Math.min(1, k.t / 25); for (let j = 0; j < 5; j++) { const dx = (bruit(j + c * 7 + r) - .5) * 10 * u, dy = (bruit(j + 20 + c + r * 3) - .5) * 10 * u; ctx.fillStyle = `rgba(200,230,250,${1 - u})`; ovale(x + dx, y + dy, 4 * (1 - .6 * u), 3 * (1 - .6 * u)); } continue; }
    const verte = k.etat === "allumee";
    if (verte) { const g = ctx.createRadialGradient(x, y, 2, x, y, R + 7); g.addColorStop(0, `rgba(60,200,130,${.55 + .15 * Math.sin(t / 10)})`); g.addColorStop(1, "rgba(60,200,130,0)"); ctx.fillStyle = g; rond(x, y, R + 7); }
    ctx.fillStyle = "rgba(90,120,150,.25)"; hexagone(x + .8, y + 1.2, R); ctx.fill();
    ctx.fillStyle = verte ? degrade(y - R, y + R, "#d4f7e4", "#6fd3a5") : degrade(y - R, y + R, "#dcf0fc", "#93c2e2"); hexagone(x, y, R); ctx.fill();
    ctx.strokeStyle = verte ? "#17824f" : "#4f7fa6"; ctx.lineWidth = verte ? 1.6 : .8; ctx.stroke();
    trait([[x - R * .55, y + R * .35], [x - R * .3, y + R * .2], [x - R * .2, y + R * .5]], "rgba(120,170,210,.5)", .3);
    ecrireDalle(k.e, x, y, verte ? "#0f4a2c" : "#163a5c", G.w * .72, G.rayon * 1.15);
  }
  // la dalle visée : un cercle doré
  if (pontPret(B)) { const [c, r] = voisine(B.pos.c, B.pos.r, B.dir); if (c >= 0 && c < G.cols && r >= 0 && r < G.lignes) { const [x, y] = centreDalle(c, r); ctx.strokeStyle = `rgba(255,205,90,${.6 + .3 * Math.sin(t / 6)})`; ctx.lineWidth = 1.1; hexagone(x, y, G.rayon + .6); ctx.stroke(); } }
  // le crapaud : en saut, il grandit puis retombe ; s'il tombe, il rapetisse dans le gouffre
  let [cx, cy] = centreDalle(B.pos.c, B.pos.r), haut = 0;
  if (B.saut) { const u = B.saut.t / 10, [x0, y0] = centreDalle(B.saut.de.c, B.saut.de.r), [x1, y1] = centreDalle(B.saut.a.c, B.saut.a.r); cx = x0 + (x1 - x0) * u; cy = y0 + (y1 - y0) * u; haut = Math.sin(Math.PI * u); }
  if (B.chute) { const u = Math.min(1, B.chute.t / 30); crapaudDuDessus(cx, cy, B.dir * Math.PI / 3 + u * 3, 1 - .75 * u, 1 - u); }
  else { ctx.fillStyle = `rgba(0,0,0,${.35 - .15 * haut})`; ovale(cx + 1 + haut * 3, cy + 1.5 + haut * 4, 6 * (1 - .2 * haut), 4.6 * (1 - .2 * haut)); crapaudDuDessus(cx, cy - haut * 3, B.dir * Math.PI / 3, 1 + .25 * haut); }
  if (B.arrivee) { ctx.fillStyle = `rgba(6,16,32,${Math.min(1, B.arrivee / 30)})`; ctx.fillRect(0, 0, L, H); }
  flocons(t, 14, .15);
}

// le crapaud vu de dessus (repris de l'ancien raid de Tyr)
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
