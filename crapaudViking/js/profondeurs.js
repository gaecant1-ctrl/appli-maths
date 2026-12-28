// ============================================================
//  LES PROFONDEURS DU LAC (suivre un programme)
//  Le serpent du lac a déposé le crapaud au fond de l'eau, une eau trouble où l'on ne voit pas loin.
//  Le fond est couvert de dalles. Vue de crapaud (de dos, un peu de haut).
//  Le programme, donné une fois :
//    si tu es sur une dalle rouge : tourne à gauche de 90° ;
//    sinon, si tu es sur une dalle verte : tourne à droite de 90° ;
//    sinon : avance d'une case.
//  L'élève l'applique lui-même (← → ↑) jusqu'à la dalle dorée. Une touche contraire au programme ne fait rien. Pas de points perdus.
// ============================================================

const PROF = { S: 1.3, FOC: 190, Z0: 3.6, CAM: 2.6, Y: 142, VUE: 11 };      /* S : une case ; caméra assez haute : la case suivante se voit au-dessus du crapaud ; VUE : au-delà, l'eau trouble cache tout */
const DIRS_PROF = [[0, 1], [1, 0], [0, -1], [-1, 0]];      /* 0 : devant au départ ; +1 : un quart de tour à droite */
const DALLES_PROF = { r: [196, 58, 48], v: [70, 170, 80], o: [235, 190, 70], n: [138, 140, 124] };      /* rouge, verte, dorée (l'arrivée), ordinaire */
const cleProf = (x, z) => x + "," + z;

// ---------- un chemin : des virages sur des dalles rouges (à gauche) ou vertes (à droite), l'arrivée sur la dalle dorée ----------
// un seul chemin, long (7 virages) ; il finit devant un passage de la caverne : la case au-delà de la dalle dorée reste libre, c'est l'entrée.
function cheminProfondeurs(k, P) {
  const virages = 7;
  let dalles, essai = 0;
  do {
    dalles = new Map(); const pris = new Set([cleProf(P.gx, P.gz)]);
    let x = P.gx, z = P.gz, d = P.dir, ok = true;
    for (let v = 0; v <= virages && ok; v++) {
      const n = entier(v === 0 ? 2 : 1, 3);
      for (let s = 0; s < n; s++) { x += DIRS_PROF[d][0]; z += DIRS_PROF[d][1]; if (pris.has(cleProf(x, z))) { ok = false; break; } pris.add(cleProf(x, z)); }
      if (!ok) break;
      if (v < virages) { const gauche = Math.random() < .5; dalles.set(cleProf(x, z), gauche ? "r" : "v"); d = (d + (gauche ? 3 : 1)) % 4; }
      else { dalles.set(cleProf(x, z), "o"); P.passage = { x, z, d };      /* le passage s'ouvre juste après la dalle dorée, dans le sens de la marche */
        for (let s = 1; s <= 2 && ok; s++) if (pris.has(cleProf(x + DIRS_PROF[d][0] * s, z + DIRS_PROF[d][1] * s))) ok = false;
        for (let s = 1; s <= 2; s++) pris.add(cleProf(x + DIRS_PROF[d][0] * s, z + DIRS_PROF[d][1] * s)); }
    }
    // pour que l'on ne puisse pas deviner le chemin : quelques dalles de couleur ailleurs, qu'on ne croise pas si l'on suit le programme
    if (ok) { let leurres = 0, n = 0; while (leurres < 10 && n++ < 300) {
      const lx = P.gx + entier(-7, 7), lz = P.gz + entier(-4, 9), c = cleProf(lx, lz);
      if (pris.has(c) || dalles.has(c)) continue; dalles.set(c, Math.random() < .5 ? "r" : "v"); leurres++; } }
    if (ok) break;
  } while (++essai < 300);
  P.dalles = dalles; P.tourne = false;
  const carre = c => `<span class="dalle-prof" style="background:rgb(${DALLES_PROF[c].join(",")})"></span>`;
  return { matiere: "maths", placer: true,
    html: `<div class="gros">Le programme</div><div class="programme-prof">Si tu es sur une dalle rouge ${carre("r")} : tourne à gauche de 90°.<br>Sinon, si tu es sur une dalle verte ${carre("v")} : tourne à droite de 90°.<br>Sinon : avance d'une case.</div><div class="gros">La dalle dorée ${carre("o")} mène au passage de la caverne.</div>`,
    correction: "" };
}

// ---------- ce que dit le programme, là où est le crapaud ----------
// sur une dalle de couleur, on tourne ; une fois tourné, on avance pour la quitter
function attenduProf(P) {
  const c = P.dalles && P.dalles.get(cleProf(P.gx, P.gz));
  if (!P.tourne && c === "r") return "ArrowLeft";
  if (!P.tourne && c === "v") return "ArrowRight";
  return "ArrowUp";
}
function toucheProfondeurs(e, P) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "ArrowUp" && e.key !== "ArrowDown") return false;
  if (!question || suiteEnAttente || P.fin || P.arrive || e.repeat) return true;
  /* les touches attendent leur tour : un appui pendant un mouvement n'est pas perdu */
  (P.file || (P.file = [])).push(e.key); if (!P.anim) faireProfondeurs(P);
  return true;
}
function faireProfondeurs(P) {
  const k = P.file && P.file.shift(); if (!k) return;
  if (k !== attenduProf(P)) {      /* contraire au programme : le crapaud ne bouge pas */
    P.file = []; P.cogne = 14;
    const r = $("retour"); r.className = "aide"; r.textContent = "Ce n'est pas ce que dit le programme.";
    return;
  }
  if ($("retour").className === "aide") $("retour").className = "vide";
  if (k === "ArrowLeft") { P.dir = (P.dir + 3) % 4; P.tourne = true; P.anim = true; }
  else if (k === "ArrowRight") { P.dir = (P.dir + 1) % 4; P.tourne = true; P.anim = true; }
  else { P.gx += DIRS_PROF[P.dir][0]; P.gz += DIRS_PROF[P.dir][1]; P.tourne = false; P.anim = true; P.ph = 0; P.arrivee = true; }
}
function majProfondeurs(P) {
  P.t++; if (P.eclat > 0) P.eclat--; if (P.cogne > 0) P.cogne--;
  if (P.fin && ++P.fin.t >= 170) { P.fin = null; plateauFranchi(); }
  // le crapaud glisse vers sa case, et pivote vers sa direction (le plus court chemin)
  const tx = P.gx * PROF.S, tz = P.gz * PROF.S, cible = P.dir * Math.PI / 2;
  const dc = Math.atan2(Math.sin(cible - P.cap), Math.cos(cible - P.cap));
  P.cap += Math.sign(dc) * Math.min(Math.abs(dc), .11);
  const dx = tx - P.px, dz = tz - P.pz, d = Math.hypot(dx, dz), v = Math.min(d, .085);
  if (d > 0) { P.px += dx / d * v; P.pz += dz / d * v; }
  P.ph = d > 0 ? Math.min(1, (P.ph || 0) + .07) : 0;
  P.anim = d > .001 || Math.abs(dc) > .001;
  if (!P.anim) {
    P.px = tx; P.pz = tz; P.cap = cible;
    if (P.arrivee) {
      P.arrivee = false;
      if (P.dalles && P.dalles.get(cleProf(P.gx, P.gz)) === "o") {      /* la dalle dorée : chemin réussi ; le suivant part d'ici */
        P.arrive = true; P.eclat = 60; P.file = [];
        apres(40, () => { P.arrive = false; traiterReponse(true, question); });
        return;
      }
    }
    if (P.file && P.file.length && question && !suiteEnAttente) faireProfondeurs(P);
  }
}

// ---------- le décor : le fond du lac, couvert de dalles, vu de derrière le crapaud ----------
function decorProfondeurs(P, t) {
  const { S, FOC, Z0, CAM, Y, VUE } = PROF, K = FOC * CAM, hz = Y - K / Z0, co = Math.cos(P.cap), si = Math.sin(P.cap);
  const brume = Z => Math.max(0, Math.min(1, 1 - (Z - 5) / (VUE - 5)));      /* l'eau trouble : net tout près, perdu au loin */
  const EAU = "8,46,54";
  // l'eau au-dessus, plus claire vers la surface ; le fond, du sable sombre qui se perd dans l'eau
  ciel("#1c6470", `rgb(${EAU})`, 0, hz + 1);
  { const g = ctx.createLinearGradient(0, hz, 0, H); g.addColorStop(0, `rgb(${EAU})`); g.addColorStop(.35, "#1d3e3a"); g.addColorStop(1, "#3b4a36"); ctx.fillStyle = g; ctx.fillRect(0, hz, L, H - hz); }
  // des rais de lumière qui tombent de la surface et ondulent
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let j = 0; j < 5; j++) {
    const az = j * 1.3 + .4, dd = Math.atan2(Math.sin(az - P.cap), Math.cos(az - P.cap)); if (Math.abs(dd) > 1) continue;
    const x = 120 + FOC * Math.tan(dd) * .6 + Math.sin(t / 60 + j) * 6, w = 10 + j % 3 * 6;
    const g = ctx.createLinearGradient(0, 0, 0, H * .8); g.addColorStop(0, `rgba(170,240,230,${.16 + .05 * Math.sin(t / 40 + j)})`); g.addColorStop(1, "rgba(170,240,230,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, 0); ctx.lineTo(x + w / 2, 0); ctx.lineTo(x + w * 1.6 + 18, H * .8); ctx.lineTo(x - w * .3 + 18, H * .8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // les dalles, du plus loin au plus près ; découpées au ras de la caméra, effacées en douceur derrière le crapaud
  const R = 9, fx = Math.sin(P.cap), fz = Math.cos(P.cap);
  const cs = (x, z) => { const dx = x - P.px, dz = z - P.pz; return [dx * co - dz * si, dx * si + dz * co + Z0]; };
  const ZN = .45, ecran = ([rx, Z]) => [120 + rx * FOC / Z, hz + K / Z];
  const coupe = poly => { const out = []; for (let n = 0; n < poly.length; n++) { const A = poly[n], B = poly[(n + 1) % poly.length], ia = A[1] >= ZN, ib = B[1] >= ZN;
    if (ia) out.push(A); if (ia !== ib) { const u = (ZN - A[1]) / (B[1] - A[1]); out.push([A[0] + (B[0] - A[0]) * u, ZN]); } } return out; };
  const flou = d => Math.max(0, Math.min(1, (d + 1.1 * S) / (.6 * S)));
  const liste = [];
  for (let i = P.gx - R; i <= P.gx + R; i++) for (let j = P.gz - R; j <= P.gz + R; j++) {
    const devant = (i * S - P.px) * fx + (j * S - P.pz) * fz, Zc = cs(i * S, j * S)[1]; if (Zc > VUE + 1) continue;
    const a = brume(Math.max(Zc, ZN)) * flou(devant); if (a <= 0) continue;
    liste.push([Zc, i, j, a]);
  }
  liste.sort((u, v) => v[0] - u[0]).forEach(([Zc, i, j, a]) => {
    const c = P.dalles && P.dalles.get(cleProf(i, j)) || "n", m = .44 * S;
    const q = coupe([[i * S - m, j * S - m], [i * S + m, j * S - m], [i * S + m, j * S + m], [i * S - m, j * S + m]].map(([x, z]) => cs(x, z))); if (q.length < 3) return;
    const col = DALLES_PROF[c], lum = c === "o" ? .85 + .15 * Math.sin(t / 9) : 1;
    ctx.fillStyle = `rgba(${col.map(v => Math.round(v * lum)).join(",")},${(c === "n" ? .55 : .95) * a})`;
    ctx.beginPath(); q.map(ecran).forEach((p, n) => n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    if (c === "o") {      /* la dalle dorée luit */
      const p = ecran(cs(i * S, j * S)), e = FOC / 32 / Math.max(ZN, Zc);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(p[0], p[1] - 4 * e, 1, p[0], p[1] - 4 * e, 14 * e);
      g.addColorStop(0, `rgba(255,220,120,${(.45 + .4 * P.eclat / 60) * a})`); g.addColorStop(1, "rgba(255,220,120,0)"); ctx.fillStyle = g; ctx.fillRect(p[0] - 16 * e, p[1] - 20 * e, 32 * e, 26 * e); ctx.restore();
    }
  });
  // le passage de la caverne : une paroi de roche, au bout du chemin, percée d'une ouverture sombre
  if (P.passage) {
    const { x, z, d } = P.passage, [ux, uz] = DIRS_PROF[d], vx = -uz, vz = ux;      /* u : vers le passage ; v : le long de la paroi */
    const bx = (x + ux * .9) * S, bz = (z + uz * .9) * S;      /* la paroi se dresse au bord de la dalle dorée */
    const P3 = (l, h) => { const q = cs(bx + vx * l * S, bz + vz * l * S); return q[1] < ZN ? null : [120 + q[0] * FOC / q[1], hz + K / q[1] - h * FOC / q[1]]; };
    const Zp = cs(bx, bz)[1], a = Math.min(1, 2 * brume(Math.max(Zp, ZN))) * flou((bx - P.px) * fx + (bz - P.pz) * fz);      /* la paroi reste opaque : on ne voit pas les dalles à travers */
    const roche = [[-5, 0], [-5, .9], [-4, 1.4], [-3, 1.2], [-2, 1.8], [-.9, 1.6], [0, 2], [1, 1.7], [2.1, 2.1], [3, 1.5], [4, 1.6], [5, .8], [5, 0]].map(([l, h]) => P3(l, h));
    const trou = []; for (let n = 0; n <= 12; n++) { const an = Math.PI * n / 12; trou.push(P3(-.55 * Math.cos(an), 1.05 * Math.sin(an) + .05)); }
    if (a > 0 && !roche.some(q => !q) && !trou.some(q => !q)) {
      const poly = (pts, coul) => { ctx.fillStyle = coul; ctx.beginPath(); pts.forEach((q, n) => n ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); };
      poly(roche, `rgba(66,58,50,${a})`);
      ctx.strokeStyle = `rgba(30,26,22,${a})`; ctx.lineWidth = 1; ctx.beginPath(); roche.slice(1, -1).forEach((q, n) => n ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();      /* la crête de la paroi, bien nette sur l'eau */
      const e0 = FOC / 32 / Math.max(Zp, ZN);
      for (let n = 0; n < 11; n++) { const q = P3(-4.4 + n * .88, .3 + (n * 7 % 5) * .25); if (Math.abs(-4.4 + n * .88) < .9 && (n * 7 % 5) * .25 < 1.15) continue; ctx.fillStyle = `rgba(${n % 2 ? "96,86,72" : "44,38,32"},${.7 * a})`; ovale(q[0], q[1], (2.6 + n % 3) * e0, (1.2 + n % 2 * .6) * e0); }      /* des bosses et des creux dans la roche */
      poly(trou, `rgba(4,12,16,${a})`);      /* l'ouverture, toute noire */
      ctx.save(); ctx.globalCompositeOperation = "lighter"; const c0 = P3(0, .45), e = FOC / 32 / Math.max(Zp, ZN);
      const g = ctx.createRadialGradient(c0[0], c0[1], 1, c0[0], c0[1], 12 * e); g.addColorStop(0, `rgba(120,200,190,${.18 * a})`); g.addColorStop(1, "rgba(120,200,190,0)"); ctx.fillStyle = g; ctx.fillRect(c0[0] - 14 * e, c0[1] - 14 * e, 28 * e, 28 * e); ctx.restore();
    }
  }
  // l'eau trouble, en voile sur le lointain
  { const g = ctx.createLinearGradient(0, hz - 30, 0, hz + 30); g.addColorStop(0, `rgba(${EAU},0)`); g.addColorStop(.5, `rgba(${EAU},.75)`); g.addColorStop(1, `rgba(${EAU},0)`); ctx.fillStyle = g; ctx.fillRect(0, hz - 30, L, 60); }
  // des bulles qui montent
  for (let j = 0; j < 22; j++) { const y = H - ((t * (.3 + bruit(j + 70) * .4) + bruit(j + 71) * H) % (H + 10)); ctx.fillStyle = `rgba(210,250,250,${.25 + .2 * bruit(j + 72)})`; rond((bruit(j + 73) * L + Math.sin(t / 30 + j) * 4 - P.cap * 60 % L + L) % L, y, .5 + bruit(j + 74) * .9); }
  // le crapaud, de dos, au milieu : il nage (un coup de pattes à chaque case) ; il secoue la tête quand la touche est contraire au programme
  const brasse = P.ph > 0 ? Math.sin(P.ph * Math.PI) : 0, non = P.cogne > 0 ? Math.sin(P.cogne * 1.3) * 2.5 * P.cogne / 14 : 0;
  crapaudDosViking(120 + non, Y - 6 + Math.sin(t / 20) * 1.2, .95, .5 * brasse, t);
  // un léger vignetage : l'eau sombre sur les bords
  { const v = ctx.createRadialGradient(120, 100, 40, 120, 100, 160); v.addColorStop(0, "rgba(4,20,24,0)"); v.addColorStop(1, "rgba(4,20,24,.7)"); ctx.fillStyle = v; ctx.fillRect(0, 0, L, H); }
  if (P.fin) { ctx.fillStyle = `rgba(4,20,24,${Math.min(1, P.fin.t / 150)})`; ctx.fillRect(0, 0, L, H); }
}
