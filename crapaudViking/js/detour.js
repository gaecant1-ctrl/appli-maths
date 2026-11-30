// ============================================================
//  ESCALE — LA GALERIE DE LA TAUPE (distances : le plus court chemin qui contourne un obstacle)
//  Vue de dessus, la nuit, dans un pré tiède près des sources chaudes (la neige y a fondu, la terre est meuble). Une taupe
//  demande de l'aide : elle creuse sa galerie,
//  de A jusqu'à son garde-manger en B, mais elle ne peut pas creuser à travers des fondations de pierre (maison longue,
//  rocher enfoui, grande halle), dont les coins  portent des lettres. Le programme : « s'orienter vers le point … », puis « avancer jusqu'en … ». Il faut le plus court chemin :
//  des segments tendus d'un coin à l'autre, comme une corde tendue, du bon côté de l'obstacle : il enjambe les creux.
//  1 unité du monde = 1 m.
// ============================================================
const ZONES = [
  { nom: "la maison longue", mur: "les fondations de pierre de la maison longue", sorte: "maison", pts: [[0, 0], [40, 0], [40, 30], [70, 30], [70, 60], [0, 60]] },
  { nom: "le rocher enfoui", mur: "le rocher enfoui", sorte: "rocher", pts: [[0, 0], [75, 0], [75, 20], [28, 20], [28, 42], [75, 42], [75, 62], [0, 62]] },
  { nom: "la grande halle", mur: "les fondations de pierre de la grande halle", sorte: "halle", pts: [[0, 0], [90, 0], [90, 22], [56, 22], [56, 62], [34, 62], [34, 22], [0, 22]] }
];
const CHAMP_D = { x0: 12, x1: 228, y0: 14, y1: 166 };
const LETTRES_D = "CDEFGHJKLMN";
// --- la géométrie
function dansPoly([x, y], pts) {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; }
  return d;
}
const distBordPoly = (p, pts) => Math.min(...pts.map((a, i) => distSeg(p, [a, pts[(i + 1) % pts.length]])));
const interieurPoly = (p, pts) => dansPoly(p, pts) && distBordPoly(p, pts) > .35;       // longer un mur ou passer par un coin est permis
function segLibre(a, b, pts) {
  const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .4));
  for (let k = 1; k < n; k++) if (interieurPoly([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], pts)) return false;
  return true;
}
const longueurChemin = L => L.reduce((s, p, k) => k ? s + Math.hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) : 0, 0);
function plusCourt(A, B, pts) {               // Dijkstra sur le graphe de visibilité : A, B et les sommets
  const N = [A, B, ...pts], n = N.length, d = Array(n).fill(Infinity), pre = Array(n).fill(-1), vu = Array(n).fill(false); d[0] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!vu[i] && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || d[u] === Infinity) break; vu[u] = true; if (u === 1) break;
    for (let v = 0; v < n; v++) if (!vu[v] && v !== u && segLibre(N[u], N[v], pts)) { const w = d[u] + Math.hypot(N[v][0] - N[u][0], N[v][1] - N[u][1]); if (w < d[v]) { d[v] = w; pre[v] = u; } }
  }
  const ch = []; for (let v = 1; v >= 0; v = pre[v]) ch.unshift(v);
  return { long: d[1], ch };
}
// l'enveloppe convexe (la corde tendue tout autour de la zone)
function enveloppeConvexe(pts) {
  const P2 = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), bas = [], haut = [];
  for (const p of P2) { while (bas.length > 1 && x(bas[bas.length - 2], bas[bas.length - 1], p) <= 0) bas.pop(); bas.push(p); }
  for (const p of P2.reverse()) { while (haut.length > 1 && x(haut[haut.length - 2], haut[haut.length - 1], p) <= 0) haut.pop(); haut.push(p); }
  return bas.slice(0, -1).concat(haut.slice(0, -1));
}
// --- une manche : une zone tournée, retournée, posée au milieu du champ ; A et B de part et d'autre
function nouvelleManche(Z) {
  for (let essai = 0; essai < 800; essai++) {
    const rot = hasard(4), miroir = Math.random() < .5, s = .95 + Math.random() * .3;
    let pts = Z.pts.map(([x, y]) => [miroir ? -x : x, y]);
    for (let r = 0; r < rot; r++) pts = pts.map(([x, y]) => [-y, x]);
    pts = pts.map(([x, y]) => [x * s, y * s]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), cx = 120 + (Math.random() - .5) * 20, cy = 90 + (Math.random() - .5) * 14;
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    pts = pts.map(([x, y]) => [Math.round(x - mx + cx), Math.round(y - my + cy)]);
    if (pts.some(([x, y]) => x < CHAMP_D.x0 + 26 || x > CHAMP_D.x1 - 26 || y < CHAMP_D.y0 + 14 || y > CHAMP_D.y1 - 14)) continue;
    // A et B sont dehors, de part et d'autre de la zone ; le plus court chemin devra enjamber un creux de la zone
    const env = enveloppeConvexe(pts), r = (a, b) => a + Math.random() * (b - a), dehors = () => { for (let k = 0; k < 60; k++) { const q = [Math.round(r(CHAMP_D.x0 + 8, CHAMP_D.x1 - 8)), Math.round(r(CHAMP_D.y0 + 8, CHAMP_D.y1 - 10))]; if (!dansPoly(q, env) && distBordPoly(q, env) >= 10) return q; } return null; };
    const A = dehors(), B = dehors();
    if (!A || !B || Math.hypot(A[0] - B[0], A[1] - B[1]) < 70 || segLibre(A, B, pts)) continue;
    const opt = plusCourt(A, B, pts);
    if (opt.long === Infinity || opt.ch.length < 4) continue;
    // le chemin doit sauter par-dessus un creux : deux coins qui se suivent sur le chemin, mais pas voisins sur le bord de la zone
    const n = pts.length, coins = opt.ch.slice(1, -1).map(k => k - 2);
    if (!coins.some((c, k) => k && Math.min((c - coins[k - 1] + n) % n, (coins[k - 1] - c + n) % n) > 1)) continue;
    // l'autre côté doit être nettement plus long (sinon on ne voit pas la différence)
    // tout autre chemin (forcé par un autre coin) doit être nettement plus long : sinon on ne voit pas la différence
    const ligne = opt.ch.map(k => k === 0 ? A : k === 1 ? B : pts[k - 2]), surChemin = v => ligne.some((q, k) => k && distSeg(v, [ligne[k - 1], q]) < .5);   // un coin aligné sur le chemin ne change rien
    const autre = Math.min(...pts.map((v, i) => opt.ch.includes(i + 2) || surChemin(v) ? Infinity : plusCourt(A, v, pts).long + plusCourt(v, B, pts).long));
    if (autre < opt.long * 1.12) continue;
    const noms = pts.map((_, i) => LETTRES_D[i]);
    return { Z, pts, A, B, opt, noms };
  }
  return null;
}
function initDetour() {
  // trois zones différentes ; si un tirage échoue (rare), on prend une autre zone
  const manches = [];
  for (const Z of melanger([...ZONES, ...ZONES])) { if (manches.length === 3) break; if (manches.some(m => m.Z === Z)) continue; const m = nouvelleManche(Z); if (m) manches.push(m); }
  return { manches, manche: 0, prog: [], exec: null, faite: null, eclat: 0, attente: 0, sortie: 0, fondu: 0, rate: null, msg: null, vue: "face", rencontre: 0, bascule: 0, pal: { or: "B", av: "B" } };
}
const pointD = (M, nom) => nom === "B" ? M.B : nom === "A" ? M.A : M.pts[M.noms.indexOf(nom)];
// --- le panneau et la fenêtre du programme
function panneauDetour(P) {
  if (P.vue === "face" && gardien.etat === "fini") return fr("« Merci, petit crapaud ! Mes trois garde-manger sont reliés : je passerai l'hiver bien au chaud. » La taupe retourne sous la terre tiède… et un grand corbeau tourne au-dessus du pré.");
  if (P.vue === "face") return fr(P.rencontre ? `<div class="programme"><div class="prog-intro"><i>« Oh ! Un crapaud ! Aide-moi, s'il te plaît… Je dois relier mes trois garde-manger avant l'hiver, mais des pierres enfouies bloquent mes galeries. Et moi, je n'y vois presque rien ! Toi qui vois tout d'en haut, trouve-moi chaque fois le plus court chemin : creuser, c'est épuisant. »</i></div></div>`
    : "Au matin, tu arrives dans un pré tiède, autour des sources chaudes : la neige y a fondu, la terre est meuble. Là-bas, un petit monticule de terre bouge… Avance.");
  if (gardien.etat === "fini") return fr("« Merci, petit crapaud ! Mes trois garde-manger sont reliés : je passerai l'hiver bien au chaud. » La taupe disparaît sous la terre tiède ; ses taupinières dessinent ses galeries.");
  const M = P.manches[P.manche], enCours = !!P.exec;
  const demande = ["« Je n'y vois presque rien ! Mon garde-manger est en B, mais je ne peux pas creuser à travers ${M.Z.nom}. Trouve-moi le plus court chemin : je n'ai plus de forces pour les détours. »",
    "« Encore un garde-manger, en B ! Mais ${M.Z.nom} me barre le passage. Le plus court chemin, s'il te plaît : creuser, c'est épuisant ! »",
    "« Le dernier ! Mes vers sont en B, de l'autre côté de ${M.Z.nom}. Le plus court chemin, et je suis sauvée ! »"][P.manche].replace(/\$\{M\.Z\.nom\}/g, M.Z.nom);
  const consigne = `<div class="be-consigne"><i>${demande}</i><br>✦ Programme la taupe pour qu'elle aille de <b>A</b> à <b>B</b> par le <b>plus court chemin</b>, sans traverser ${M.Z.nom}. Pour aller à un point, il faut d'abord l'orienter vers ce point, puis la faire avancer jusqu'en ce point.</div>`;
  majFlottant(fr(`<div class="programme bloc-editeur${enCours ? " en-cours" : ""}">
    ${consigne}
    ${P.msg ? `<div class="be-msg ${P.msg.ok ? "ok" : "ko"}">${P.msg.ok ? "✔" : "✘"} ${P.msg.s}</div>` : ""}
    <div class="be-zones">
      <div class="be-palette">
        <div class="be-titre">Blocs</div>
        ${blocDt({ t: "or", p: P.pal.or }, "pal-or", false, M)}${blocDt({ t: "av", p: P.pal.av }, "pal-av", false, M)}
        <div class="be-poubelle" data-be="poubelle">🗑 glisse ici pour supprimer</div>
      </div>
      <div class="be-programme" data-be="prog" data-chemin="">
        <div class="be-chapeau">quand la taupe part de A</div>
        ${blocsHTML(P.prog, "", (I, k, a) => blocDt(I, k, a, M), enCours ? cheminActifDt(P) : null)}
        ${P.prog.length ? "" : `<div class="be-vide">glisse les blocs ici</div>`}
      </div>
    </div>
    <div class="prog-actions"><button type="button" data-dt="effacer"${enCours ? " disabled" : ""}>Tout effacer</button><button type="button" data-dt="lancer"${enCours || !P.prog.length ? " disabled" : ""}>▶ Donner le programme à la taupe</button></div>
  </div>`), "Programme de la taupe");
  return fr(`<div class="programme"><div class="prog-intro"><b>Détour ${P.manche + 1} sur 3 : ${M.Z.nom}.</b></div>${consigne}
    <div class="prog-intro">Le plan est à l'échelle : la barre en bas à gauche mesure 20 m.</div>
    <div class="prog-actions"><button type="button" data-fl="ouvrir">▣ Afficher la fenêtre du programme</button></div></div>`);
}
function blocDt(I, k, actif, M) {
  const choix = [...M.noms, "B"].map(n => `<option${n === I.p ? " selected" : ""}>${n}</option>`).join("");
  const sel = `<select class="be-choix" data-be-n="${k}" data-champ="p">${choix}</select>`;
  return I.t === "or" ? `<div class="be-bloc be-d${actif ? " actif" : ""}" data-be-bloc="${k}" data-t="or">s'orienter vers le point ${sel}</div>`
    : `<div class="be-bloc be-av${actif ? " actif" : ""}" data-be-bloc="${k}" data-t="av">avancer jusqu'en ${sel}</div>`;
}
const cheminActifDt = P => P.exec && P.exec.plat[P.exec.i - 1] ? P.exec.plat[P.exec.i - 1].chemin : null;
function editeurDetour() {
  if (!niv || niv.sorte !== "detour" || !P || !P.manches || P.vue !== "dessus" || gardien.etat === "fini" || partie.fin) return null;
  return {
    prog: P.prog, verrou: !!P.exec || P.attente > 0, max: 12,
    nouveau: t => ({ t, p: P.pal[t] }),
    regler: (k, champ, v) => { if (k.startsWith("pal-")) P.pal[k.slice(4)] = v; else { const I = blocDe(P.prog, k); if (I) I.p = v; } }
  };
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-dt]");
  if (!b || b.disabled || !editeurDetour() || P.exec) return;
  if (b.dataset.dt === "effacer") P.prog = [];
  if (b.dataset.dt === "lancer") {
    const M = P.manches[P.manche];
    P.exec = { plat: aplatir(P.prog), i: 0, phase: "pause", t: 0, pos: [...M.A], h: 0, hDe: 0, hA: 0, trace: [[...M.A]] };
    P.rate = null; P.msg = null; P.faite = null; $("retour").className = "vide"; son("allume");
  }
  afficherQuestion();
});
// --- l'exécution
function majDetour(P) {
  if (P.bascule) { if (++P.bascule === 20) { P.vue = P.vue === "face" ? "dessus" : "face"; afficherQuestion(); } if (P.bascule >= 40) P.bascule = 0; return; }
  if (P.eclat > 0) P.eclat--;
  if (P.rate) P.rate.t++;
  // à la fin, retour au pré vu de côté : la taupe remercie ; Huginn viendra chercher le crapaud
  if (P.sortie) { P.sortie++; if (P.sortie === 20) son("magie"); if (P.sortie === 50) P.bascule = 1; if (P.sortie === 130) plateauFranchi(); return; }
  if (P.vue === "face") { if (P.rencontre && ++P.rencontre === 25) afficherQuestion(); return; }
  if (P.attente) { P.fondu = Math.min(1, P.fondu + .04); if (--P.attente === 0) { P.manche++; Object.assign(P, { prog: [], exec: null, rate: null, faite: null }); afficherQuestion(); } return; }
  P.fondu = Math.max(0, P.fondu - .05);
  const E = P.exec; if (!E) return;
  const M = P.manches[P.manche];
  if (E.phase === "pause") {
    if (++E.t < 6) return; E.t = 0;
    if (E.i >= E.plat.length) {
      const L = Math.round(longueurChemin(E.trace)), Lo = Math.round(M.opt.long), fin = E.pos;
      if (Math.hypot(fin[0] - M.B[0], fin[1] - M.B[1]) > .5) { E.phase = "rate"; compterReponse(false); son("faux"); messageGr("Le programme est fini, mais la taupe n'est pas arrivée en B : le dernier bloc doit l'amener jusqu'au point B.", false); }
      else if (longueurChemin(E.trace) > M.opt.long + .5) { E.phase = "rate"; compterReponse(false); son("faux"); messageGr(`La taupe est arrivée en B, mais sa galerie mesure environ ${L} m. Il existe un chemin plus court (environ ${Lo} m) : passe de l'autre côté, ou ne rentre pas dans les creux : va tout droit d'un coin à l'autre.`, false); }
      else { E.phase = "fin"; compterReponse(true); gardien.justes++; majCompteur(); P.eclat = 40; son("rune"); P.faite = E.trace.slice();
        messageGr(`Bravo : environ ${L} m, c'est le plus court chemin ! Il est fait de segments tendus d'un coin à l'autre, comme une corde tendue qui contourne ${M.Z.nom}.`, true); }
      E.t = 0; afficherQuestion(); return;
    }
    const I = E.plat[E.i++].I; afficherQuestion();
    const Q = pointD(M, I.p), dx = Q[0] - E.pos[0], dy = Q[1] - E.pos[1], d = Math.hypot(dx, dy);
    if (I.t === "or") {                          // s'orienter vers : il tourne sur place, par le plus petit angle
      E.phase = "tourne"; E.t = 0; E.hDe = E.h; if (d > .01) { let a = Math.atan2(dx, -dy) * 180 / Math.PI, v = ((a - E.h) % 360 + 540) % 360 - 180; E.hA = E.h + v; } else E.hA = E.h;
    } else {                                     // avancer jusqu'en : tout droit DANS SA DIRECTION, de la distance qui la sépare du point
      const [cx, cy] = cap(E.h); E.vise = I.p; E.voulu = Q; E.cible = [E.pos[0] + cx * d, E.pos[1] + cy * d]; E.phase = "marche";
    }
    return;
  }
  if (E.phase === "marche") {
    const dx = E.cible[0] - E.pos[0], dy = E.cible[1] - E.pos[1], d = Math.hypot(dx, dy), v = 1.6;
    const p = d <= v ? [...E.cible] : [E.pos[0] + dx / d * v, E.pos[1] + dy / d * v];
    if (segLibre(E.pos, p, M.pts) === false || interieurPoly(p, M.pts)) {
      E.phase = "rate"; E.t = 0; P.rate = { pos: [...E.pos], t: 0 }; compterReponse(false); son("faux");
      messageGr(`Aïe ! La taupe bute contre ${M.Z.mur} : elle ne peut pas creuser à travers. Il faut contourner en passant par les coins.`, false); afficherQuestion(); return;
    }
    E.pos = p; E.trace[E.trace.length] = [...p]; if (partie.image % 4 === 0) son("creuse");
    if (d <= v && Math.hypot(E.pos[0] - E.voulu[0], E.pos[1] - E.voulu[1]) > .8) {
      E.phase = "rate"; E.t = 0; P.rate = { pos: [...E.pos], t: 0 }; compterReponse(false); son("faux");
      messageGr(`La taupe a creusé tout droit… mais elle n'était pas tournée vers ${E.vise} : elle est passée à côté ! Oriente-la d'abord vers ${E.vise}.`, false); afficherQuestion(); return;
    }
    if (d <= v) { E.pos = [...E.voulu]; E.trace[E.trace.length - 1] = [...E.voulu]; E.trace = E.trace.filter((q, k) => k === 0 || k === E.trace.length - 1 || Math.hypot(q[0] - E.trace[k - 1][0], q[1] - E.trace[k - 1][1]) > 0); E.phase = "pause"; E.t = 0; }
    return;
  }
  if (E.phase === "tourne") { E.t++; const u = Math.min(1, E.t / 10); E.h = E.hDe + (E.hA - E.hDe) * lisse(u); if (u >= 1) { E.h = E.hA; E.phase = "pause"; E.t = 0; } return; }
  if (E.phase === "fin") { if (++E.t >= 70) { E.phase = "garde"; if (gardien.justes >= 3) { gardien.etat = "fini"; P.sortie = 1; } else P.attente = 50; afficherQuestion(); } return; }
  if (E.phase === "rate") { if (++E.t >= 70) { P.exec = null; P.rate = null; if (parcours.points <= 0) finDePartie(); else afficherQuestion(); } }
}
// --- le décor : le champ de neige vu de dessus, la nuit
function zoneDessus(M, t) {
  const pts = M.pts, s = M.Z.sorte, chemin = () => { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.save(); ctx.translate(2.5, 2.5); chemin(); ctx.fill(); ctx.restore();
  ctx.save(); chemin();
  if (s === "lac") { const g = ctx.createLinearGradient(0, 40, 0, 140); g.addColorStop(0, "#7ea8cc"); g.addColorStop(1, "#4a7aa4"); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    for (let k = 0; k < 14; k++) { const x = 60 + bruit(k + 3) * 120, y = 40 + bruit(k + 7) * 100; trait([[x, y], [x + 6 + bruit(k) * 8, y + 3], [x + 10, y - 2]], "rgba(230,245,255,.45)", .35); }
    ctx.fillStyle = "rgba(255,255,255,.12)"; for (let k = 0; k < 6; k++) ovale(60 + bruit(k + 21) * 120, 40 + bruit(k + 23) * 100, 10, 2, -.3); }
  else if (s === "rocher") { const g = ctx.createLinearGradient(0, 30, 0, 150); g.addColorStop(0, "#6a7080"); g.addColorStop(1, "#3e4452"); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    for (let k = 0; k < 18; k++) { const x = 40 + bruit(k + 5) * 160, y = 20 + bruit(k + 9) * 140; trait([[x, y], [x + 5 + bruit(k) * 6, y + 2], [x + 8, y - 2]], "rgba(20,24,34,.5)", .4); }
    for (let k = 0; k < 50; k++) { ctx.fillStyle = k % 2 ? "rgba(230,240,250,.3)" : "rgba(20,24,34,.3)"; rond(40 + bruit(k + 51) * 160, 20 + bruit(k + 53) * 140, .5 + bruit(k) * 1.2); } }
  else if (s === "enclos") { ctx.fillStyle = "#2c2a22"; ctx.fill(); ctx.clip(); for (let k = 0; k < 60; k++) { ctx.fillStyle = k % 2 ? "rgba(230,240,250,.25)" : "rgba(90,70,50,.4)"; rond(40 + bruit(k + 5) * 160, 20 + bruit(k + 9) * 140, .8 + bruit(k) * 1.4); } }
  else { const g = ctx.createLinearGradient(0, 30, 0, 150); g.addColorStop(0, s === "halle" ? "#5a4630" : "#4e4a30"); g.addColorStop(1, s === "halle" ? "#3a2c1e" : "#34301e"); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    for (let k = 0; k < 120; k++) { ctx.fillStyle = k % 3 ? "rgba(20,14,8,.25)" : "rgba(230,240,250,.35)"; rond(30 + bruit(k + 11) * 180, 14 + bruit(k + 13) * 150, .5 + bruit(k) * .9); } }
  ctx.restore();
  // le bord : une palissade de pieux, un mur de pierres, ou le bord de la glace
  ctx.save(); chemin();
  if (s === "enclos") { ctx.strokeStyle = "#5a3e24"; ctx.lineWidth = 2.2; ctx.stroke(); pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let k = 0; k < n; k++) { ctx.fillStyle = "#7a5634"; rond(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 1.1); } }); }
  else if (s === "rocher") { ctx.strokeStyle = "#20242e"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = "rgba(230,240,250,.45)"; ctx.lineWidth = .6; ctx.stroke(); }
  else { ctx.strokeStyle = "#1a120a"; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = "rgba(230,240,250,.5)"; ctx.lineWidth = .6; ctx.stroke(); }
  ctx.restore();
  // les sommets, avec leur lettre poussée vers l'extérieur
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    let ux = (p[0] - a[0]) / Math.hypot(p[0] - a[0], p[1] - a[1]) - (b[0] - p[0]) / Math.hypot(b[0] - p[0], b[1] - p[1]), uy = (p[1] - a[1]) / Math.hypot(p[0] - a[0], p[1] - a[1]) - (b[1] - p[1]) / Math.hypot(b[0] - p[0], b[1] - p[1]);
    let n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
    if (dansPoly([p[0] + ux * 3, p[1] + uy * 3], pts)) { ux = -ux; uy = -uy; }
    ctx.fillStyle = "#ffe7a0"; rond(p[0], p[1], 1.2);
    texte(M.noms[i], p[0] + ux * 7, p[1] + uy * 7 + 2, { taille: 7, couleur: "#ffe7a0", contour: "rgba(10,12,24,.95)" });
  });
}
function gardeManger(x, y, t) {      // le garde-manger de la taupe : un nid de terre et de paille, plein de vers
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, 1, x, y, 13); g.addColorStop(0, `rgba(255,200,140,${.32 + .12 * Math.sin(t / 8)})`); g.addColorStop(1, "rgba(255,200,140,0)"); ctx.fillStyle = g; rond(x, y, 13); ctx.restore();
  ctx.fillStyle = "#3a2618"; rond(x, y, 5); ctx.fillStyle = "#5a3a22"; rond(x, y, 3.6);
  for (let k = 0; k < 10; k++) { const a = k * .63; trait([[x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6], [x + Math.cos(a + .5) * 5.2, y + Math.sin(a + .5) * 5.2]], "#c8a050", .35); }
  for (let k = 0; k < 4; k++) { const a = t / 20 + k * 1.6; trait([[x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8], [x + Math.cos(a + .6) * 2.4, y + Math.sin(a + .6) * 2.4 + Math.sin(t / 6 + k) * .4]], "#e88a8a", .6); }
}
// la taupe, vue de dessus : un corps de velours noir, le museau rose en avant, ses grandes mains en pelle
function taupe(x, y, h, t, creuse) {
  const g = creuse ? Math.sin(t / 1.8) : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(h * Math.PI / 180); ctx.scale(.9, .9);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(.8, 1.6, 3.4, 5);
  // les mains en pelle, qui creusent
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 2.6, -1.6); ctx.rotate(sg * (.5 + g * .4)); ctx.fillStyle = "#f0b0a8"; ovale(sg * .8, -.4, 1.5, 1.1); for (let k = -1; k <= 1; k++) trait([[sg * 1.4, -.4 + k * .6], [sg * 2.4, -.6 + k * .7]], "#f6f0e8", .3); ctx.restore(); }
  for (const sg of [-1, 1]) { ctx.fillStyle = "#f0b0a8"; ovale(sg * 1.8, 4.2, .8, .6); }
  // le corps de velours
  const gc = ctx.createRadialGradient(-.8, -.4, .3, 0, 1, 4.6); gc.addColorStop(0, "#5a5a68"); gc.addColorStop(1, "#1a1a22"); ctx.fillStyle = gc; ovale(0, 1, 3.2, 4.4);
  trait([[0, 5.2], [Math.sin(t / 8) * .4, 6.6]], "#f0b0a8", .45);
  // la tête et le museau rose, les moustaches
  ctx.fillStyle = "#2a2a32"; ovale(0, -3, 2, 2.2); ctx.fillStyle = "#f0a0a8"; ovale(0, -5.2, .8, 1.1); ctx.fillStyle = "#c86a78"; rond(-.25, -5.9, .2); rond(.25, -5.9, .2);
  for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) trait([[sg * .5, -5], [sg * 2.4, -5.4 + k * .9]], "rgba(240,240,250,.5)", .15);
  ctx.restore();
}
// la galerie de la taupe : une ligne de terre retournée, et des taupinières tout du long
function galerie(tr, p, fini) {
  ctx.save(); ctx.shadowColor = `rgba(255,200,140,${.8 * p})`; ctx.shadowBlur = (fini ? 6 : 0) * echelle; trait(tr, fini ? `rgba(255,205,140,${.8 * p})` : "rgba(70,48,30,.6)", fini ? 1.4 : 1.2); ctx.restore();
  let reste = 4, n = 0;
  for (let k = 1; k < tr.length; k++) {
    const [ax, ay] = tr[k - 1], [bx, by] = tr[k], d = Math.hypot(bx - ax, by - ay); if (!d) continue;
    const ux = (bx - ax) / d, uy = (by - ay) / d;
    let u = reste; for (; u < d; u += 7) { const x = ax + ux * u, y = ay + uy * u, r = 1.6 + bruit(n++) * .8; ctx.fillStyle = "rgba(0,0,0,.4)"; rond(x + .7, y + .7, r * 1.15); ctx.fillStyle = "#8a6038"; rond(x, y, r * 1.15); ctx.fillStyle = "#b08050"; rond(x - r * .3, y - r * .3, r * .5); ctx.fillStyle = "rgba(40,24,12,.5)"; rond(x + r * .2, y + r * .2, r * .25); }
    reste = u - d;
  }
}
function decorDetour(P, t) {
  const M = P.manches[Math.min(P.manche, 2)];
  if (P.vue === "face") { decorRencontre(P, t); if (P.bascule) { ctx.fillStyle = `rgba(250,250,245,${1 - Math.abs(P.bascule - 20) / 20})`; ctx.fillRect(0, 0, L, H); } return; }
  // le pré tiède des sources chaudes, de jour, vu d'en haut : l'herbe, la terre meuble, la neige seulement sur les bords
  ctx.fillStyle = degrade(0, H, "#6a8a4a", "#5e7e42", "#56763c"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 260; k++) { ctx.fillStyle = k % 3 ? "rgba(90,130,60,.45)" : "rgba(120,90,50,.35)"; ovale(bruit(k + 1) * L, bruit(k + 2) * H, .6 + bruit(k) * 1.4, .4 + bruit(k + 5) * .6, bruit(k + 7) * 3); }
  const neigeBord = ctx.createRadialGradient(120, 90, 90, 120, 90, 160); neigeBord.addColorStop(0, "rgba(220,232,245,0)"); neigeBord.addColorStop(1, "rgba(220,232,245,.75)"); ctx.fillStyle = neigeBord; ctx.fillRect(0, 0, L, H);
  // les sources chaudes, dans les coins, et leur vapeur
  for (const [x, y] of [[226, 22], [14, 96]]) { if (Math.hypot(x - M.A[0], y - M.A[1]) < 18 || Math.hypot(x - M.B[0], y - M.B[1]) < 18) continue;
    ctx.fillStyle = "#4a5a4e"; ovale(x, y, 9, 6); ctx.fillStyle = "#3a8a9a"; ovale(x, y, 7, 4.4); ctx.fillStyle = "rgba(200,245,250,.35)"; ovale(x - 2, y - 1, 3, 1.2);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 4; k++) { const u = ((t * .4 + k * 18) % 70) / 70; ctx.fillStyle = `rgba(220,235,240,${.18 * (1 - u)})`; rond(x + Math.sin(t / 20 + k) * 3 + u * 6, y - u * 16, 3 + u * 6); } ctx.restore(); }
  const soleil = ctx.createRadialGradient(200, 10, 10, 200, 10, 220); soleil.addColorStop(0, "rgba(255,245,210,.25)"); soleil.addColorStop(1, "rgba(255,245,210,0)"); ctx.fillStyle = soleil; ctx.fillRect(0, 0, L, H);
  // quelques sapins vus de dessus, dans les coins
  for (const [x, y, r] of [[8, 10, 9], [230, 172, 10], [232, 8, 8], [6, 172, 8], [120, 174, 6]]) { if (Math.hypot(x - M.A[0], y - M.A[1]) < 16 || Math.hypot(x - M.B[0], y - M.B[1]) < 16) continue;
    ctx.fillStyle = "rgba(0,0,0,.3)"; rond(x + 2, y + 2, r); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; poly([[x, y], [x + Math.cos(a - .3) * r * .5, y + Math.sin(a - .3) * r * .5], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + .3) * r * .5, y + Math.sin(a + .3) * r * .5]], k % 2 ? "#14301f" : "#1c3e28"); } ctx.fillStyle = "rgba(230,240,250,.5)"; rond(x, y, r * .25); }
  zoneDessus(M, t);
  // l'échelle
  trait([[14, 172], [34, 172]], "#e8f0ff", .8); trait([[14, 170.5], [14, 173.5]], "#e8f0ff", .6); trait([[34, 170.5], [34, 173.5]], "#e8f0ff", .6); texte("20 m", 24, 168.5, { taille: 4.4, couleur: "#e8f0ff", contour: "rgba(10,12,24,.9)" });
  // A, B
  ctx.strokeStyle = "#e8f0ff"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(M.A[0] - 2, M.A[1] - 2); ctx.lineTo(M.A[0] + 2, M.A[1] + 2); ctx.moveTo(M.A[0] - 2, M.A[1] + 2); ctx.lineTo(M.A[0] + 2, M.A[1] - 2); ctx.stroke();
  texte("A", M.A[0] - 6, M.A[1] - 4, { taille: 7, couleur: "#ffffff", contour: "rgba(10,12,24,.95)" });
  gardeManger(M.B[0], M.B[1], t);
  // l'étiquette de B : du côté où il y a le plus de place (loin des murs et des lettres des coins)
  const posB = [[7, -5], [-7, -5], [7, 8], [-7, 8], [0, -8], [0, 11]].map(([dx, dy]) => [M.B[0] + dx, M.B[1] + dy]).sort((u, v) => Math.min(distBordPoly(v, M.pts), ...M.pts.map(w => Math.hypot(w[0] - v[0], w[1] - v[1]) - 4)) - Math.min(distBordPoly(u, M.pts), ...M.pts.map(w => Math.hypot(w[0] - u[0], w[1] - u[1]) - 4)))[0];
  texte("B", posB[0], posB[1], { taille: 7, couleur: "#ffffff", contour: "rgba(10,12,24,.95)" });
  // la galerie de la taupe
  const E = P.exec, tr = P.faite || (E ? E.trace : null);
  if (tr && tr.length > 1) galerie(tr, P.faite ? .85 + .15 * Math.sin(t / 8) : 1, !!P.faite);
  if (P.fondu > 0) { ctx.fillStyle = `rgba(16,24,40,${P.fondu * .9})`; ctx.fillRect(0, 0, L, H); }
  // la taupe, avec une petite flèche dorée qui montre où elle regarde
  if (P.fondu < .5 && !P.sortie) {
    const pos = E ? E.pos : M.A, h = E ? E.h : 0, [dx, dy] = cap(h), [x, y] = pos;
    taupe(x, y, h, t, E && E.phase === "marche");
    const fl = (a, b) => [x + dx * a - dy * b, y + dy * a + dx * b];
    trait([fl(12, 0), fl(17, 0)], "rgba(20,14,6,.7)", 2); poly([fl(21, 0), fl(16, -3), fl(16, 3)], "rgba(20,14,6,.7)");
    trait([fl(12, 0), fl(17, 0)], "rgba(255,215,110,.95)", 1); poly([fl(20, 0), fl(16.5, -2.2), fl(16.5, 2.2)], "rgba(255,215,110,.95)");
    if (P.rate) { const u = Math.min(1, P.rate.t / 10); ctx.fillStyle = `rgba(255,110,140,${.8 * (1 - u)})`; rond(pos[0], pos[1], 4 + 6 * u); }
  }
  if (P.eclat > 0) eclats(M.B[0], M.B[1], t, 12, 12);
  if (P.bascule) { ctx.fillStyle = `rgba(250,250,245,${1 - Math.abs(P.bascule - 20) / 20})`; ctx.fillRect(0, 0, L, H); }
  if (P.sortie) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(140,255,215,${.25 * Math.min(1, P.sortie / 40)})`; ctx.fillRect(0, 0, L, H); ctx.restore(); }
}

// ============================================================
//  la rencontre : de côté, de jour, dans le pré des sources chaudes ; la taupe sort de sa taupinière et appelle à l'aide
// ============================================================
const TAUPE_X = 172;
function taupeCote(x, base, s, t, o = {}) {        // tournée vers la gauche (vers le crapaud)
  const sort = o.sort == null ? 1 : o.sort, souffle = Math.sin(t / 10) * .3, renifle = Math.sin(t / 3.2) * .5;
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-40, -60, 80, 58); ctx.clip(); ctx.translate(0, (1 - sort) * 18);
  // l'arrière-train et la petite queue, encore dans la terre
  // le corps de velours : sombre, avec un reflet bleuté
  const gc = ctx.createRadialGradient(-2, -12 - souffle, 1, 0, -8, 14); gc.addColorStop(0, "#6a6c7c"); gc.addColorStop(.45, "#34343e"); gc.addColorStop(1, "#18181e");
  ctx.fillStyle = gc; ctx.beginPath(); ctx.ellipse(1, -7.5, 12 + souffle, 7.6 + souffle, -.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = gc; ctx.beginPath(); ctx.ellipse(-9, -9, 6.4, 5.4, -.2, 0, Math.PI * 2); ctx.fill();          // la tête, dans la fourrure
  ctx.strokeStyle = "rgba(180,190,220,.35)"; ctx.lineWidth = .35; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(-1 + k * 3, -9 + bruit(k) * 2, 4, -2.6, -1.6); ctx.stroke(); }
  ctx.fillStyle = "rgba(200,210,240,.18)"; ovale(-3, -12.6, 7, 1.6, -.1);
  // le long museau rose, qui renifle, avec ses narines
  ctx.save(); ctx.translate(-13.6, -8.6); ctx.rotate(.06 + renifle * .04);
  const gm = ctx.createLinearGradient(0, -2, 0, 2); gm.addColorStop(0, "#f8c8c4"); gm.addColorStop(1, "#d88890"); ctx.fillStyle = gm;
  ctx.beginPath(); ctx.moveTo(1, -2.2); ctx.quadraticCurveTo(-5, -2, -7.4, -.6); ctx.quadraticCurveTo(-8.4, .4, -7.2, 1.2); ctx.quadraticCurveTo(-4, 2, 1, 1.8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a04858"; ovale(-7.4, .1, .45, .6); ctx.fillStyle = "rgba(255,255,255,.5)"; ovale(-4, -1.2, 2.2, .4);
  for (let k = -1; k <= 1; k++) trait([[-5.6, k * .7], [-9.6 - Math.abs(k), k * 2.2 - .4 + renifle * .2]], "rgba(250,250,250,.75)", .18);
  ctx.restore();
  // le tout petit œil, caché dans le velours
  ctx.fillStyle = "#0a0a0e"; rond(-11, -10.6, .6); ctx.fillStyle = "rgba(255,255,255,.8)"; rond(-11.2, -10.9, .2);
  // la grande main en pelle, rose, tournée vers l'extérieur, avec ses cinq griffes ; elle salue
  const main = (dx, dy, rot) => { ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
  trait([[0, 0], [-3, -2.4]], "#3a3a44", 2.6);
  const gp = ctx.createRadialGradient(-5, -3.6, .4, -5, -3.6, 4); gp.addColorStop(0, "#fbd4ce"); gp.addColorStop(1, "#e09a98"); ctx.fillStyle = gp; ovale(-5, -3.6, 3.6, 2.9, -.4);
  for (let k = 0; k < 5; k++) { const a = -2.2 + k * .42, x0 = -5 + Math.cos(a) * 3.2, y0 = -3.6 + Math.sin(a) * 2.6; trait([[x0, y0], [x0 + Math.cos(a) * 1.8, y0 + Math.sin(a) * 1.8]], "#f4eee4", .55); }
  ctx.restore(); };
  main(-4, 0, .5);                                                       // sa main en pelle, posée devant elle sur la terre, sous le museau
  ctx.restore();
  // la taupinière d'où elle sort : de la terre fraîche, en mottes
  ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-14, -6, 0, -4.4); ctx.quadraticCurveTo(14, -6, 22, 0); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 16; k++) { ctx.fillStyle = k % 3 ? "#6e4a2c" : "#8a6038"; rond(-18 + bruit(k + 3) * 36, -1 - bruit(k + 5) * 3.6 * (1 - Math.abs(bruit(k + 3) - .5) * 1.4), .9 + bruit(k) * 1.1); }
  ctx.restore();
}
function decorRencontre(P, t) {
  fjord("taupe-jour", { moment: "jour", horizon: 118, neige: .5, foret: true, graine: 8 }, t);
  eauVivante(118, 132, t, "jour"); brumeVivante(118, t, "jour", .15);
  // le pré tiède : de l'herbe verte au milieu de la neige
  ctx.fillStyle = degrade(130, 180, "#f2f6fa", "#d4e0ea"); ctx.fillRect(0, 130, L, 50);
  ctx.fillStyle = degrade(136, 180, "#7a9a52", "#4e6e38"); ctx.beginPath(); ctx.moveTo(10, 180); ctx.quadraticCurveTo(30, 138, 120, 136); ctx.quadraticCurveTo(220, 134, 240, 150); ctx.lineTo(240, 180); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 70; k++) { const x = 30 + bruit(k + 2) * 210, y = 140 + bruit(k + 4) * 38; trait([[x, y], [x + (bruit(k) - .5) * 2, y - 2 - bruit(k + 1) * 2]], k % 2 ? "#9aba62" : "#5e8040", .4); }
  // la source chaude qui fume, à droite
  ctx.fillStyle = "#5a6a5a"; ovale(214, 151, 20, 5); ctx.fillStyle = "#3a9aaa"; ovale(214, 150.4, 17, 3.8); ctx.fillStyle = "rgba(220,250,255,.5)"; ovale(208, 149.6, 6, 1);
  for (let k = 0; k < 7; k++) { const u = ((t * .35 + k * 14) % 80) / 80; ctx.fillStyle = `rgba(250,252,255,${.35 * (1 - u)})`; rond(206 + k * 3 + Math.sin(t / 25 + k) * 4, 146 - u * 50, 3 + u * 8); }
  // les pierres d'une vieille fondation, au fond, à moitié enfouies
  for (let k = 0; k < 7; k++) { const x = 60 + k * 9 + bruit(k) * 3; ctx.fillStyle = k % 2 ? "#8a8c88" : "#7a7c78"; ovale(x, 137, 4.4, 2.2); ctx.fillStyle = "rgba(255,255,255,.25)"; ovale(x - 1, 136.2, 2.2, .7); }
  // des taupinières dans l'herbe
  for (const [x, y, r] of [[88, 156, 3], [112, 162, 2.6], [134, 154, 2.4], [70, 168, 3.2]]) { ctx.fillStyle = "#5a3a22"; ovale(x, y, r * 1.6, r * .9); ctx.fillStyle = "#7a5432"; ovale(x - .6, y - .6, r, r * .5); }
  // la taupe
  const sort = Math.min(1, P.rencontre / 24);
  taupeCote(TAUPE_X, 152, 1.6, t, { sort: P.rencontre ? sort : .25 + .1 * Math.sin(t / 8) });
  if (!P.rencontre) { for (let k = 0; k < 3; k++) { const u = ((t * .8 + k * 10) % 30) / 30; ctx.fillStyle = `rgba(110,74,44,${1 - u})`; rond(TAUPE_X - 10 + k * 10 + (u - .5) * 8, 146 - Math.sin(u * Math.PI) * 8, 1.2); } }
  else if (P.rencontre > 24) { const ex = TAUPE_X - 34, ey = 104; ctx.fillStyle = "rgba(255,252,240,.95)"; ctx.beginPath(); ctx.ellipse(ex, ey, 20, 9, 0, 0, Math.PI * 2); ctx.fill(); poly([[ex + 8, ey + 7], [ex + 16, ey + 18], [ex + 14, ey + 6]], "rgba(255,252,240,.95)"); texte(P.sortie ? "Merci !" : "Au secours !", ex, ey + 1.6, { taille: 5.4, couleur: "#3a2a1a" }); }
}
