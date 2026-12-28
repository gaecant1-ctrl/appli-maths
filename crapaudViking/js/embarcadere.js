// ============================================================
//  ESCALE — L'EMBARCADÈRE DE BIRKA (les fractions comme nombres : l'argent partagé en tiers)
//  Avant le départ, on achète les provisions chez un nain marchand. Une pièce se coupe en 3, et seulement en 3 (1 = 3/3).
//  Les prix s'écrivent en nombres mixtes (2 pièces + 1/3 pièce) ; toutes les sommes sont comptées en tiers de pièce (UE = 3).
//  La progression est celle de Mamie Maths :
//   on paie avec la bourse — 1) un prix ; 2) plusieurs articles à 1/3 ou 2/3 ; 3) 3, 4 ou 5 articles à plus d'une pièce, avec retenue (4 × (1 + 2/3) : 8/3 = 2 + 2/3) ;
//   4) beaucoup d'articles à 1/3 ou 2/3 ; 5) un article quand 3 coûtent T pièces. Tout se paie avec la bourse.
// ============================================================
const UE = 3;                  // l'unité de compte : le tiers de pièce
const ARTICLES_EMB = [
  { id: "eau", nom: "un tonneau d'eau douce", s: "tonneau d'eau", pl: "tonneaux d'eau" }, { id: "orge", nom: "un sac d'orge", s: "sac d'orge", pl: "sacs d'orge" },
  { id: "poisson", nom: "un ballot de poisson séché", s: "ballot de poisson", pl: "ballots de poisson" }, { id: "miel", nom: "un pot de miel", s: "pot de miel", pl: "pots de miel" },
  { id: "corde", nom: "une corde", s: "corde", pl: "cordes", f: true }, { id: "biere", nom: "un tonneau de bière", s: "tonneau de bière", pl: "tonneaux de bière" }
];
const unE = a => `${a.f ? "une" : "un"} ${a.s}`, UnE = a => unE(a).replace(/^u/, "U");
const fracR = r => frac(r, 3), fracRT = r => `${r}/3`;
const GLYPHES = { "1/3": "⅓", "2/3": "⅔" };
// v (en tiers) en nombre mixte : « 2 pièces + 1/3 pièce » (HTML, texte simple, ou étiquette « 2 + ⅓ »)
// une expression ne se coupe jamais en fin de ligne : espaces insécables à l'intérieur ; dans une suite d'égalités,
// on ne peut passer à la ligne qu'avant un « = »
const insec = t => String(t).replace(/ /g, "\u00a0");
const etapes = (...e) => e.map(insec).join(" =\u00a0");          // la coupure tombe AVANT le « = », jamais après
const partsMixte = (v, f) => { const w = Math.floor(v / UE), r = v % UE, p = []; if (w || !r) p.push(`${w} pièce${w > 1 ? "s" : ""}`); if (r) p.push(`${f(r)} pièce`); return p.join(" + "); };
const mixte = v => `<span class="nowrap">${partsMixte(v, fracR)}</span>`, mixteT = v => insec(partsMixte(v, fracRT));
const mixteTxt = v => { const w = Math.floor(v / UE), r = v % UE; return (w || !r ? String(w) : "") + (w && r ? " + " : "") + (r ? GLYPHES[fracRT(r)] : ""); };
// les étapes des corrections, écrites comme dans Mamie Maths
const pasTrois = (a, b) => { let n; do n = entier(a, b); while (n % 3 === 0); return n; };       // un nombre qui n'est pas un multiple de 3
const tiersEnMixte = t => { const w = Math.floor(t / 3), r = t % 3; return w ? [`${t}/3`, `${3 * w}/3 + ${r}/3`, mixteT(t)] : [`${t}/3 pièce`]; };
const divTrois = T => { const w = Math.floor(T / 3), r = T % 3; return w ? [`${T} : 3`, `(${3 * w} + ${r}) : 3`, `${w} + ${r}/3`] : [`${T} : 3`, `${T}/3`]; };
function initEmbarcadere() {
  const prix = {}, valeurs = melanger([1, 2, 4, 5, 7, 8]);
  ARTICLES_EMB.forEach((a, k) => prix[a.id] = a.id === "biere" ? pasTrois(4, 8) * UE : valeurs[k]);
  return { prix, situation: null, sac: 0, sacDepart: 0, morceaux: [], bourse: [], derniere: null, charges: [], eclat: 0, paye: null, porte: 0 };
}
// un article pas encore acheté, si possible (jamais la bière, gardée pour les rameurs)
function articleNeuf(P, sauf = []) {
  const l = ARTICLES_EMB.filter(a => a.id !== "biere" && !sauf.includes(a)), n = l.filter(a => !P.charges.includes(a.id));
  return choisir(n.length ? n : l);
}
// les planchettes montrent toujours le prix dit par la question
function questionEmb(k, P) {
  P.inconnu = null; P.nbAchat = 1;      // combien d'articles on achète (ils partent, un par un, dans le drakkar)
  // on paie avec la bourse
  const payer = (r, achat, rappel, html, correction) => {
    P.sac = P.sacDepart = Math.floor(r / UE) + 2; P.morceaux = []; P.bourse = []; P.derniere = null;
    return { matiere: "maths", placer: true, payer: true, r, achat, nb: P.nbAchat, rappel, html: `${html}<div class="petit">Tu peux couper une pièce en 3.</div>${BOUTON_BOURSE}`, correction: "Le nain recompte : ce n'est pas le prix exact." };       /* pas de correction avec le calcul (choix du prof) */
  };
  if (k === 0) {                                                                    // 1) payer un prix
    const a = articleNeuf(P), p = choisir([4, 5, 7, 8]), w = Math.floor(p / 3); P.prix[a.id] = p;
    return payer(p, a.id, `Paie ${unE(a)}.`, `<div class="gros">Paie <b>${unE(a)}</b>.</div>`,
      `À payer : ${mixteT(p)}. On donne ${w} pièce${w > 1 ? "s" : ""} entière${w > 1 ? "s" : ""}, puis on coupe une pièce en 3 (${etapes("1", "3/3")}) et on en donne ${p % 3} part${p % 3 > 1 ? "s" : ""}.`);
  }
  if (k === 1) {                                                                    // 2) payer plusieurs articles à 1/3 ou 2/3
    const a = articleNeuf(P), u = choisir([1, 2]), n = u === 1 ? pasTrois(4, 8) : pasTrois(2, 5), t = n * u; P.nbAchat = n; P.prix[a.id] = u;
    return payer(t, a.id, `Paie ${n} ${a.pl}.`, `<div class="gros">Paie <b>${n} ${a.pl}</b>.</div>`,
      `${etapes(`P`, `${n} × ${u}/3`, ...tiersEnMixte(t))}. Rappel : ${insec("3 parts de 1/3")} font 1 pièce.`);
  }
  if (k === 2) {                                                                    // 3) payer plusieurs articles à plus d'une pièce
    const a = articleNeuf(P), n = choisir([3, 4, 5]), u = choisir(n === 5 ? [4, 5] : [4, 5, 7, 8]), t = n * u; P.nbAchat = n;      /* 3, 4 ou 5 articles : les tiers font toujours une retenue */ P.prix[a.id] = u;
    return payer(t, a.id, `Paie ${n} ${a.pl}.`, `<div class="gros">Paie <b>${n} ${a.pl}</b>.</div>`);
  }
  const a = articleNeuf(P, P.situation ? [ARTICLES_EMB.find(x => x.id === P.situation)] : []); P.situation = a.id;
  if (k === 3) {                                                                    // 4) payer beaucoup d'articles à 1/3 ou 2/3
    const u = choisir([1, 2]), n = u === 1 ? pasTrois(7, 14) : pasTrois(4, 8), t = n * u; P.nbAchat = n; P.prix[a.id] = u;
    return payer(t, a.id, `Paie ${n} ${a.pl}.`, `<div class="gros">Paie <b>${n} ${a.pl}</b>.</div>`,
      `${etapes(`P`, `${n} × ${u}/3`, ...tiersEnMixte(t))}.`);
  }
  // 5) partager en 3 : payer un article quand on connaît le prix de 3
  const T = pasTrois(7, 20); P.prix[a.id] = T; P.inconnu = a.id;      /* sa planchette montre « ? » : le prix d'un est ce qu'on cherche */
  return payer(T, a.id, `3 ${a.pl} : <b>${T} pièces</b>.<br>Paie ${unE(a)}.`, `<b>3 ${a.pl}</b> coûtent <b>${T} pièces</b> en tout.<div class="gros">Paie ${unE(a)}.</div>`,
    `${etapes("P", ...divTrois(T))}, donc ${mixteT(T)}.`);
}
// --- le module de la bourse, dans le panneau. Une pièce partagée reste UNE pièce, découpée en parts ; chaque part se
// choisit séparément. La coupe (toujours en 3) s'applique à la dernière pièce entière choisie.
const nouvellePiece = () => ({ parts: [{ v: UE, choisie: false }] });
const nomPart = v => v === UE ? "1" : GLYPHES[fracRT(v)] || fracRT(v);
function svgPiece(piece, c) {
  const R0 = 17, cx = 20, cy = 20, pt = a => [cx + R0 * Math.cos(a), cy + R0 * Math.sin(a)];
  let a = -Math.PI / 2, d = "";
  piece.parts.forEach((p, k) => {
    const da = p.v / UE * Math.PI * 2, a1 = a + da, m = (a + a1) / 2, dx = p.choisie ? Math.cos(m) * 2.6 : 0, dy = p.choisie ? Math.sin(m) * 2.6 : 0;
    const der = P.derniere && P.derniere[0] === c && P.derniere[1] === k;
    const attrs = `${c >= 0 ? `data-emb-part="${c}:${k}" ` : ""}fill="${p.choisie ? "url(#gaC)" : "url(#gaA)"}" stroke="${der ? "#ffe680" : p.choisie ? "#c58a2e" : "#6a7078"}" stroke-width="${der ? 2.2 : p.choisie ? 1.6 : .9}" transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})"`;
    if (p.v === UE) d += `<circle cx="${cx}" cy="${cy}" r="${R0}" ${attrs}/>`;
    else { const [x0, y0] = pt(a), [x1, y1] = pt(a1); d += `<path d="M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${R0} ${R0} 0 ${da > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" ${attrs}/>`; }
    const [lx, ly] = p.v === UE ? [cx, cy] : [cx + Math.cos(m) * R0 * .58 + dx, cy + Math.sin(m) * R0 * .58 + dy], nom = nomPart(p.v);
    d += `<text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-size="${nom.length > 1 ? 6 : 11}" font-weight="800" fill="#3a3e46" pointer-events="none">${nom}</text>`;
    a = a1;
  });
  return `<svg viewBox="-2 -2 44 44" aria-hidden="true"><defs><radialGradient id="gaA" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d4d8de"/><stop offset="1" stop-color="#8a9098"/></radialGradient>
    <radialGradient id="gaC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff8dc"/><stop offset=".55" stop-color="#ecd690"/><stop offset="1" stop-color="#b89440"/></radialGradient></defs>${d}</svg>`;
}
const partDerniere = () => P.derniere && P.bourse[P.derniere[0]] && P.bourse[P.derniere[0]].parts[P.derniere[1]];
const peutPartager = p => !!p && p.choisie && p.v === UE;      // une pièce entière, en 3 tiers ; un tiers ne se recoupe pas
function moduleEmb(P) {
  const une = partDerniere();
  return `<div class="emb-module" id="embModule">
    ${question && question.rappel ? `<div class="emb-rappel">${fr(sansCoupureHTML(question.rappel))}</div>` : ""}
    <div class="emb-sac"><span class="emb-titre">👛 ${P.sac} pièce${P.sac > 1 ? "s" : ""}</span>
      <span class="emb-boutons"><button type="button" data-emb-sortir${P.sac ? "" : " disabled"}>Sortir une pièce</button></span></div>
    <div class="emb-bourse">${P.bourse.length ? P.bourse.map((piece, c) => `<div class="emb-piece">${svgPiece(piece, c)}</div>`).join("") : `<span class="emb-vide">la table est vide</span>`}</div>
    <div class="emb-actions"><button type="button" data-emb-partage="3"${peutPartager(une) ? "" : " disabled"}>Couper la pièce en 3</button></div>
    <div class="emb-outils"><button type="button" data-emb-reprendre title="toutes tes pièces redeviennent entières, dans ta bourse"${P.sac === P.sacDepart ? " disabled" : ""}>↺ Recommencer</button></div>
    <div class="emb-payer"><button type="button" data-emb-payer${P.bourse.some(pc => pc.parts.some(p => p.choisie)) ? "" : " disabled"}>🪙 Payer</button></div>
  </div>`;
}
// le module s'ouvre dans la fenêtre flottante (déplaçable par sa barre de titre, redimensionnable par son coin) ;
// le panneau garde l'énoncé et un bouton pour la rouvrir
const BOUTON_BOURSE = `<div class="programme"><div class="prog-actions"><button type="button" data-fl="ouvrir">▣ Ouvrir ta bourse</button></div></div>`;
const moduleEmbVoulu = () => niv && niv.sorte === "embarcadere" && question && question.payer && !suiteEnAttente && !partie.fin;
function majModuleEmb() { if (moduleEmbVoulu()) majFlottant(moduleEmb(P), "Ta bourse", "bourse"); }
const partsChoisies = () => P.bourse.flatMap(pc => pc.parts.filter(p => p.choisie));
document.addEventListener("click", e => {
  if (!niv || niv.sorte !== "embarcadere" || !question || !question.payer || suiteEnAttente) return;
  const b = e.target.closest("[data-emb-part]"), d = e.target.closest("[data-emb-partage]"), so = e.target.closest("[data-emb-sortir]");
  if (so && !so.disabled && P.sac > 0) { P.sac--; P.bourse.push(nouvellePiece()); son("argent"); majModuleEmb(); return; }
  // tout reprendre : les pièces redeviennent entières et retournent dans la bourse (une coupe malheureuse ne bloque jamais)
  const re = e.target.closest("[data-emb-reprendre]");
  if (re && !re.disabled) { P.sac = P.sacDepart; P.bourse = []; P.morceaux = []; P.derniere = null; son("pion"); majModuleEmb(); return; }
  const pa = e.target.closest("[data-emb-payer]");
  if (pa && !pa.disabled) { const bt = niv.payer && niv.payer(P); if (bt) bt.fn(); return; }
  if (b) { const [c, k] = b.dataset.embPart.split(":").map(Number), p = P.bourse[c].parts[k]; p.choisie = !p.choisie; P.derniere = p.choisie ? [c, k] : null; son("pion"); majModuleEmb(); return; }
  if (d && !d.disabled) {
    const p = partDerniere(), n = +d.dataset.embPartage;
    if (!peutPartager(p)) return;
    const [c, k] = P.derniere;
    P.bourse[c].parts.splice(k, 1, ...Array(n).fill(0).map(() => ({ v: p.v / n, choisie: false }))); P.derniere = null; son("argent"); majModuleEmb();
  }
});
// --- le dessin
function pieceArgent(x, y, v, t) {      // v : 3 une pièce entière, 1 un tiers (posés à plat, vus de face)
  const r = 3.6;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-1, -1.2, .3, 0, 0, r); g.addColorStop(0, "#ffffff"); g.addColorStop(.5, "#d4d8de"); g.addColorStop(1, "#8a9098");
  const forme = (dx, dy) => { ctx.beginPath(); if (v === UE) ctx.arc(dx, dy, r, 0, Math.PI * 2); else { ctx.moveTo(dx, dy + 1.6); ctx.arc(dx, dy + 1.6, r, -Math.PI * 5 / 6, -Math.PI / 6); ctx.closePath(); } };
  ctx.fillStyle = "rgba(0,0,0,.3)"; forme(.6, .6); ctx.fill();
  ctx.fillStyle = g; forme(0, 0);
  ctx.fill(); ctx.strokeStyle = "#6a7078"; ctx.lineWidth = .3; ctx.stroke();
  // les petits traits gravés (une inscription, sur les pièces venues d'Orient)
  ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(90,96,104,.6)"; ctx.lineWidth = .25;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-2.2, k * 1.1); ctx.quadraticCurveTo(-.6, k * 1.1 - .7, .6, k * 1.1); ctx.quadraticCurveTo(1.4, k * 1.1 + .5, 2.2, k * 1.1); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r - .7, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// le nain marchand, assis sur son coffre, de face : tunique de laine au galon tissé, cape bleue agrafée d'une broche,
// barbe de feu en deux tresses baguées d'or, gros nez, sourcils broussailleux, bonnet bordé de fourrure ; une pièce d'argent à la main
function nainMarchand(x, bas, s, t, parle) {
  ctx.save(); ctx.translate(x, bas); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = "round";
  const f = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, k) => k === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 4 ? ctx.quadraticCurveTo(...p) : p.length === 6 ? ctx.bezierCurveTo(...p) : ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
  const lin = (y1, y2, ...c) => { const g = ctx.createLinearGradient(0, y1, 0, y2); c.forEach((x, k) => g.addColorStop(k / (c.length - 1), x)); return g; };
  const PEAU = "#eab394", PEAU2 = "#cf8d70", souffle = Math.sin(t / 30) * .15, m = parle ? Math.sin(t / 5) * .6 : 0;
  // la cape bleue, derrière, qui tombe des épaules
  f([[-6.8, -13.6], [-9.4, -6, -8.6, 0], [8.6, 0], [9.4, -6, 6.8, -13.6]], lin(-14, 0, "#2f5d86", "#1d3c5a"));
  // la tunique de laine, évasée, et son galon tissé en bas
  f([[-6.4, -13.4], [-7.6, -6, -7.8, 0], [7.8, 0], [7.6, -6, 6.4, -13.4], [0, -12.4 + souffle, -6.4, -13.4]], lin(-14, 0, "#7a5232", "#5a3a22", "#3e2616"));
  ctx.fillStyle = "#8a2a22"; ctx.fillRect(-7.8, -2.2, 15.6, 1.8); ctx.fillStyle = "#d8b25a"; for (let k = -7; k < 8; k += 1.6) { ctx.beginPath(); ctx.moveTo(k, -2.2); ctx.lineTo(k + .8, -1.3); ctx.lineTo(k, -.4); ctx.lineTo(k - .8, -1.3); ctx.closePath(); ctx.fill(); }
  trait([[-7.8, -2.3], [7.8, -2.3]], "#d8b25a", .3); trait([[-7.8, -.35], [7.8, -.35]], "#d8b25a", .3);
  for (const v of [-4, -1.4, 1.4, 4]) trait([[v * .9, -11], [v, -3]], "rgba(30,16,6,.25)", .35);      // les plis de la laine
  // la ceinture de cuir, la boucle de bronze, la bourse du marchand qui pend
  f([[-7.2, -9.8], [7.2, -9.8], [7.3, -8.3], [-7.3, -8.3]], "#4a2c16"); ctx.fillStyle = "#d8a84a"; ctx.fillRect(-1.3, -10.3, 2.6, 2.4); ctx.fillStyle = "#4a2c16"; ctx.fillRect(-.6, -9.6, 1.2, 1);
  f([[3.6, -8.4], [2.6, -7, 2.8, -4.6], [4.6, -3.8, 6.4, -4.6], [6.6, -7, 5.6, -8.4]], lin(-8.6, -3.8, "#a0703a", "#6a4422")); trait([[3.4, -7.8], [5.8, -7.8]], "#d8b25a", .4); ctx.fillStyle = "#d8b25a"; rond(4.6, -4.4, .35);
  // les bras, en manches de laine ; à gauche, la main tient une pièce d'argent qui brille
  trait([[-6, -12.8], [-8.6, -8.4], [-7, -5.2]], "#5a3a22", 2.8); trait([[-6.6, -12.6], [-8.8, -8.4]], "rgba(255,220,180,.12)", .6);
  ctx.fillStyle = "#8a2a22"; ctx.fillRect(-8.3, -6.4, 2.6, .9);
  ctx.fillStyle = PEAU; rond(-6.9, -4.8, 1.35); ctx.fillStyle = PEAU2; rond(-6.3, -4.5, .5);
  const eclat = .6 + .4 * Math.sin(t / 9); ctx.fillStyle = lin(-6.4, -3.2, "#f4f6fa", "#9aa6b6"); rond(-7.9, -5.2, 1.05); ctx.strokeStyle = "#6a7686"; ctx.lineWidth = .18; ctx.beginPath(); ctx.arc(-7.9, -5.2, .75, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = `rgba(255,255,255,${eclat})`; rond(-8.2, -5.5, .3);
  // la tête, au-dessus d'un cou épais : le visage large, les joues rouges
  f([[-1.8, -15.4], [1.8, -15.4], [2, -13], [-2, -13]], PEAU2);
  ctx.fillStyle = lin(-23, -15, PEAU, "#e1a283"); ovale(0, -19.2, 4.1, 3.9);
  ctx.fillStyle = PEAU2; ovale(-4, -19, .9, 1.4); ovale(4, -19, .9, 1.4);      // les oreilles
  ctx.fillStyle = "rgba(220,90,70,.35)"; ovale(-2.4, -18, 1.3, .9); ovale(2.4, -18, 1.3, .9);
  // la barbe de feu : large, ondulée, en deux tresses baguées d'or
  const gb = lin(-19, -8, "#d87a32", "#b8582a", "#8a3a1a");
  f([[-4.2, -19.6], [-5.4, -15, -3.6, -12], [-3, -11, -2.6, -10.2], [-1.4, -11.6], [0, -10.4], [1.4, -11.6], [2.6, -10.2], [3, -11, 3.6, -12], [5.4, -15, 4.2, -19.6], [3.4, -17.4, 1.2, -16.6], [0, -17, -1.2, -16.6], [-3.4, -17.4, -4.2, -19.6]], gb);
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? "#b8582a" : "#d06c2e"; ovale(sg * 2.6, -9.6 + k * 1.05, .75, .6); }      // la tresse
    ctx.fillStyle = "#e8c45a"; ctx.fillRect(sg * 2.6 - .8, -7.3, 1.6, .7); ctx.fillStyle = "#d06c2e"; ovale(sg * 2.6, -5.9, .55, .7);
    for (let k = 0; k < 5; k++) trait([[sg * (1 + k * .6), -16.4 + k * .3], [sg * (1.4 + k * .65), -12.6 + k * .2]], "rgba(90,30,8,.35)", .25);      // les mèches
  }
  trait([[-3.2, -17.6], [-1.6, -16.6]], "rgba(255,210,150,.4)", .3);
  // la bouche (qui s'ouvre quand il parle), la moustache qui retombe par-dessus
  ctx.fillStyle = "#5a1a12"; ovale(0, -15.9, 1, parle ? .3 + Math.abs(Math.sin(t / 4)) * .55 : .22);
  f([[0, -17.3], [-1.6, -17.6, -3.2, -16.4], [-3.6, -15.6], [-2.2, -16, -.6, -16.4], [0, -16.8], [.6, -16.4, 2.2, -16, 3.6, -15.6], [3.2, -16.4], [1.6, -17.6, 0, -17.3]], "#c0602a");
  // le gros nez rond et brillant
  ctx.fillStyle = lin(-20, -16.8, "#e9a084", "#c9765a"); ovale(0, -18.2, 1.45, 1.55); ctx.fillStyle = "rgba(255,255,255,.5)"; rond(-.5, -18.9, .35);
  // les yeux malins, avec leur reflet ; les sourcils broussailleux qui bougent
  const cl = t % 170 < 4;
  for (const sg of [-1, 1]) {
    ctx.fillStyle = "#fff"; ovale(sg * 1.7, -20.1, .75, cl ? .1 : .6); if (!cl) { ctx.fillStyle = "#3a5a7a"; rond(sg * 1.7 + .1, -20.05, .42); ctx.fillStyle = "#0b0b0b"; rond(sg * 1.7 + .1, -20.05, .22); ctx.fillStyle = "rgba(255,255,255,.9)"; rond(sg * 1.7 - .05, -20.25, .12); }
    const so = parle ? Math.abs(Math.sin(t / 6)) * .35 : 0;
    f([[sg * .5, -21.1 - so], [sg * 1.6, -22.2 - so, sg * 3, -21.6 - so], [sg * 3.4, -21.2 - so], [sg * 2, -21.2 - so, sg * .5, -20.6 - so]], "#b8582a");
  }
  // le bonnet de feutre rouge, bordé de fourrure
  f([[-4.4, -22.2], [-4.2, -26, 0, -26.6], [3.2, -26.6, 4.4, -22.2]], lin(-27, -22, "#a83a2a", "#7a2418"));
  trait([[-1.6, -26.2], [-.6, -23.6]], "rgba(255,200,170,.25)", .4);
  f([[-5, -23.4], [0, -24, 5, -23.4], [5.2, -21.6], [0, -22.2, -5.2, -21.6]], lin(-24, -21.6, "#e2d2b0", "#b8a07a"));
  ctx.strokeStyle = "rgba(120,96,60,.6)"; ctx.lineWidth = .25; for (let k = -4.6; k < 5; k += .9) { ctx.beginPath(); ctx.moveTo(k, -23.5); ctx.lineTo(k + .3, -21.9); ctx.stroke(); }
  // le bras droit : la main se lève pour lisser la barbe quand il parle
  trait([[6, -12.8], [8.8, -9.2], [5.8, -14.2 + m]], "#5a3a22", 2.8); trait([[6.6, -12.6], [8.9, -9.4]], "rgba(255,220,180,.12)", .6);
  ctx.fillStyle = PEAU; rond(5.6, -14.5 + m, 1.3); ctx.fillStyle = PEAU2; for (let k = 0; k < 3; k++) rond(4.7, -15.2 + m + k * .6, .32);
  // la broche ronde qui agrafe la cape, sur l'épaule
  ctx.fillStyle = "#d8a84a"; rond(-5.4, -13, 1.1); ctx.fillStyle = "#8a5a1a"; rond(-5.4, -13, .5); ctx.fillStyle = "rgba(255,255,255,.6)"; rond(-5.7, -13.3, .25);
  ctx.restore();
}
// un dégradé de gauche à droite (le volume d'un objet rond, éclairé par la gauche)
function degradeH(x1, x2, ...c) { const g = ctx.createLinearGradient(x1, 0, x2, 0); c.forEach((k, n) => g.addColorStop(n / (c.length - 1), k)); return g; }
function articleEmb(id, x, base, s = 1) {        // les marchandises, posées sur le tapis ou sur le quai
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const contour = (w = .35, c = "rgba(30,16,6,.7)") => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
  if (id === "eau" || id === "biere") {      // un tonneau bombé : douelles, cercles de fer, couvercle
    const b = id === "eau" ? ["#c08a52", "#9a6a3a", "#5e3c1e"] : ["#9a5a30", "#74401e", "#40220e"];
    const forme = () => { ctx.beginPath(); ctx.moveTo(-3.4, 0); ctx.bezierCurveTo(-4.9, -3, -4.9, -6.4, -3.4, -9.4); ctx.lineTo(3.4, -9.4); ctx.bezierCurveTo(4.9, -6.4, 4.9, -3, 3.4, 0); ctx.closePath(); };
    forme(); ctx.fillStyle = degradeH(-4.6, 4.6, b[0], b[1], b[2]); ctx.fill();
    ctx.save(); forme(); ctx.clip();
    for (const dx of [-2.4, -.8, .8, 2.4]) trait([[dx * .9, 0], [dx * 1.15, -4.7], [dx * .9, -9.4]], "rgba(40,20,8,.45)", .25);      // les douelles
    for (const y of [-1.3, -8.1]) { ctx.fillStyle = "#4a4e52"; ctx.fillRect(-5, y - .55, 10, 1.1); ctx.fillStyle = "rgba(220,226,232,.55)"; ctx.fillRect(-5, y - .55, 10, .3); }
    for (const y of [-3.7, -5.7]) { ctx.fillStyle = "#3e4246"; ctx.fillRect(-5, y - .4, 10, .8); }
    ctx.fillStyle = "rgba(255,240,210,.22)"; ctx.fillRect(-2.9, -9.4, 1, 9.4);
    ctx.restore(); forme(); contour();
    ctx.fillStyle = id === "eau" ? "#b0824e" : "#8a5230"; ovale(0, -9.4, 3.4, .8); ctx.strokeStyle = "rgba(40,20,8,.6)"; ctx.lineWidth = .3; ctx.beginPath(); ctx.ellipse(0, -9.4, 3.4, .8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#3a2010"; rond(1, -9.4, .45);      // la bonde
    if (id === "eau") { ctx.fillStyle = "rgba(120,190,230,.9)"; ovale(-1, -9.5, 1.3, .35); }
    else { ctx.fillStyle = "#e8d8b0"; ovale(-1, -9.6, 1.4, .4); }      // un peu de mousse
  }
  if (id === "orge") {      // un sac de toile ventru, noué, des épis qui dépassent
    const forme = () => { ctx.beginPath(); ctx.moveTo(-4, 0); ctx.bezierCurveTo(-5.6, -2.5, -4.8, -6.6, -2, -7.6); ctx.lineTo(2, -7.6); ctx.bezierCurveTo(4.8, -6.6, 5.6, -2.5, 4, 0); ctx.closePath(); };
    forme(); ctx.fillStyle = degradeH(-5, 5, "#efe0b8", "#d2bc88", "#9a8456"); ctx.fill();
    ctx.save(); forme(); ctx.clip(); for (let y = -7; y < 0; y += 1.1) trait([[-5, y], [5, y + .3]], "rgba(120,96,56,.18)", .25); trait([[-.6, -7.4], [-1.2, -3], [-.4, 0]], "rgba(110,86,50,.4)", .3); ctx.restore();
    forme(); contour();
    for (const [a, c] of [[-.5, "#c8a040"], [.15, "#e0bc58"], [.7, "#b89030"]]) { const ex = Math.sin(a) * 3.4, ey = -7.6 - Math.cos(a) * 3.4; trait([[0, -7.6], [ex, ey]], "#a08040", .3); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, .55, 1.3, a, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#e8d8a8"; ovale(0, -7.7, 2.2, .7);
    trait([[-2.2, -7.2], [2.2, -7.2]], "#7a4a24", .7); ctx.fillStyle = "#7a4a24"; rond(1.8, -6.7, .45);      // la ficelle
  }
  if (id === "poisson") {      // trois poissons séchés, suspendus à un bâton fiché dans le tapis
    trait([[-5.4, 0], [-5.4, -9.4]], "#5a3a1a", .6); trait([[-5.4, -9], [5.4, -9]], "#6a4422", .6);
    for (let k = 0; k < 3; k++) {
      const px = -3 + k * 3; trait([[px, -9], [px, -7.8]], "#c8b48a", .25);
      ctx.save(); ctx.translate(px, -4.6); ctx.rotate(Math.PI / 2 + (k - 1) * .06);
      ctx.beginPath(); ctx.moveTo(-3.2, 0); ctx.quadraticCurveTo(0, -1.7, 2.4, -.3); ctx.lineTo(3.6, -1.2); ctx.lineTo(3.4, 0); ctx.lineTo(3.6, 1.2); ctx.lineTo(2.4, .3); ctx.quadraticCurveTo(0, 1.7, -3.2, 0); ctx.closePath();
      const g = ctx.createLinearGradient(0, -1.5, 0, 1.5); g.addColorStop(0, "#e2ceA0"); g.addColorStop(.5, "#c4a674"); g.addColorStop(1, "#8a7046"); ctx.fillStyle = g; ctx.fill(); contour(.25, "rgba(60,40,20,.7)");
      ctx.fillStyle = "#2a1a0c"; rond(-2.2, -.3, .3); trait([[-1.4, -.9], [-1.1, .9]], "rgba(80,56,30,.5)", .2);
      for (let r = -.4; r < 2; r += .7) trait([[r, -.7], [r + .3, .7]], "rgba(90,66,36,.25)", .15);
      ctx.restore();
    }
  }
  if (id === "miel") {      // un pot de grès vernissé, couvercle de tissu noué, une coulure de miel
    const forme = () => { ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.bezierCurveTo(-4.8, -1.6, -4.6, -5.2, -2.4, -6.4); ctx.lineTo(2.4, -6.4); ctx.bezierCurveTo(4.6, -5.2, 4.8, -1.6, 2.6, 0); ctx.closePath(); };
    forme(); ctx.fillStyle = degradeH(-4.5, 4.5, "#d8955a", "#b0622e", "#6e3816"); ctx.fill(); forme(); contour();
    ctx.fillStyle = "rgba(255,236,210,.35)"; ctx.beginPath(); ctx.ellipse(-2, -3.6, .6, 1.8, -.2, 0, Math.PI * 2); ctx.fill();
    trait([[-3.6, -2.4], [3.6, -2.4]], "rgba(60,26,8,.35)", .35);
    ctx.fillStyle = "#e8c45a"; ctx.beginPath(); ctx.moveTo(1.4, -6.4); ctx.quadraticCurveTo(1.8, -4.4, 1.5, -3.6); ctx.quadraticCurveTo(1.1, -4.4, 1, -6.4); ctx.fill(); rond(1.5, -3.6, .45);      // la coulure
    ctx.fillStyle = degradeH(-3, 3, "#f4ead2", "#d8c8a4"); ctx.beginPath(); ctx.moveTo(-3, -6.2); ctx.quadraticCurveTo(0, -9.2, 3, -6.2); ctx.lineTo(2.6, -5.6); ctx.lineTo(-2.6, -5.6); ctx.closePath(); ctx.fill(); contour(.25, "rgba(90,70,40,.7)");
    trait([[-2.8, -6.3], [2.8, -6.3]], "#8a2a22", .6); trait([[2.4, -6.3], [3.2, -5.2]], "#8a2a22", .35);
  }
  if (id === "corde") {      // une corde lovée : des spires torsadées, un bout qui pend
    for (let k = 0; k < 4; k++) {
      const y = -1.2 - k * 1.25, rx = 4.8 - k * .45;
      ctx.lineWidth = 1.3; ctx.strokeStyle = "#7a5a2e"; ctx.beginPath(); ctx.ellipse(0, y, rx, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = .9; ctx.strokeStyle = k % 2 ? "#c8a466" : "#d6b476"; ctx.beginPath(); ctx.ellipse(0, y, rx, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < Math.PI * 2; a += .5) { const px = Math.cos(a) * rx, py = y + Math.sin(a) * 1.6; trait([[px - .3, py - .4], [px + .3, py + .4]], "rgba(90,60,26,.55)", .18); }      // la torsade
    }
    ctx.lineWidth = .9; ctx.strokeStyle = "#c8a466"; ctx.beginPath(); ctx.moveTo(3.4, -5); ctx.quadraticCurveTo(6.2, -3, 5.6, 0); ctx.stroke();
    ctx.fillStyle = "#e0c890"; rond(5.6, 0, .5);
  }
  ctx.restore();
}
// le quai, vu en perspective : les planches s'enfoncent vers l'eau et leurs bords se rejoignent au point de fuite, sur l'horizon
const QUAI = { fx: 120, fy: 112, loin: 145, pres: 172 };       // le point de fuite ; le bord du côté de l'eau ; le bord de notre côté
function quaiPerspective(t) {
  const { fx, fy, loin, pres } = QUAI, X = (x, y) => fx + (x - fx) * (y - fy) / (pres - fy), l = 13;      // x : la position au bord proche
  for (let k = -9; k <= 26; k++) {
    const x = k * l, v = bruit(k + 40);
    ctx.fillStyle = degrade(loin, pres, melange("#a08560", "#7d6242", v), melange("#8a6a44", "#62462c", v));
    ctx.beginPath(); ctx.moveTo(X(x, loin), loin); ctx.lineTo(X(x + l, loin), loin); ctx.lineTo(x + l, pres); ctx.lineTo(x, pres); ctx.closePath(); ctx.fill();
    // les veines du bois et les fentes suivent la même fuite
    for (const [s, a, w] of [[.3 + v * .15, .14, .25], [.68 + v * .1, .1, .25], [0, .6, .55]]) trait([[X(x + s * l, loin), loin], [x + s * l, pres]], `rgba(40,24,12,${a})`, w);
    // les clous, sur les deux poutres du dessous
    ctx.fillStyle = "rgba(30,20,12,.55)"; for (const y of [149, 163]) for (const s of [.2, .8]) rond(X(x + s * l, y), y, .22 + (y - loin) * .012);
  }
  ctx.fillStyle = "rgba(255,240,210,.4)"; ctx.fillRect(0, loin, L, .5);
  // la tranche du quai, de notre côté : le bout des planches, la poutre et son ombre
  for (let k = 0; k * l < L; k++) { ctx.fillStyle = melange("#6a4c30", "#4a331f", bruit(k + 40)); ctx.fillRect(k * l, pres, l - .5, 3); }
  ctx.fillStyle = "rgba(255,236,200,.25)"; ctx.fillRect(0, pres, L, .4);
  ctx.fillStyle = degrade(175, 180, "#2c1d12", "#3e2a1a"); ctx.fillRect(0, 175, L, 5);
}
// le tapis de laine garance, posé sur le quai : ses côtés suivent la fuite des planches
function tapisMarchand(x0, x1, y0, y1) {
  const { fx, fy } = QUAI, X = (x, y) => fx + (x - fx) * (y - fy) / (y1 - fy);
  const bande = (a, b, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X(x0, a), a); ctx.lineTo(X(x1, a), a); ctx.lineTo(X(x1, b), b); ctx.lineTo(X(x0, b), b); ctx.closePath(); ctx.fill(); };
  bande(y0 + .5, y1 + .6, "rgba(20,12,6,.35)"); bande(y0, y1, "#8a2a22");
  bande(y0 + .7, y0 + 1.3, "#d8b25a"); bande(y1 - 1.7, y1 - .8, "#d8b25a"); bande(y1 - 2.6, y1 - 2.1, "#2f4a6a");
  for (let x = x0; x <= x1; x += 1.6) trait([[x, y1], [x + .2, y1 + 1.2]], "#e2d2b0", .35);      // les franges
}
// le coffre du marchand : planches, ferrures et serrure
function coffreMarchand(x, bas) {
  ctx.fillStyle = degrade(bas - 9, bas, "#7a5230", "#4a2e18"); ctx.fillRect(x - 16, bas - 7.5, 32, 7.5);
  ctx.fillStyle = "#8f6338"; ctx.beginPath(); ctx.moveTo(x - 16.6, bas - 7); ctx.lineTo(x - 15, bas - 9.6); ctx.lineTo(x + 15, bas - 9.6); ctx.lineTo(x + 16.6, bas - 7); ctx.closePath(); ctx.fill();
  trait([[x - 16, bas - 3.6], [x + 16, bas - 3.6]], "rgba(0,0,0,.3)", .35);
  for (const dx of [-12.5, 12.5]) { ctx.fillStyle = "#6a7278"; ctx.fillRect(x + dx - .9, bas - 9.4, 1.8, 9.4); ctx.fillStyle = "#c8ced4"; for (const y of [-8, -5, -1.6]) rond(x + dx, bas + y, .35); }
}
// une planchette gravée, dressée sur le tapis devant chaque marchandise
function planchettePrix(x, y, s) {
  ctx.font = "bold 4px Georgia, serif";
  const w = Math.max(8, ctx.measureText(s).width + 3), h = 5.4;
  ctx.fillStyle = "rgba(20,12,6,.35)"; ctx.fillRect(x - w / 2 + .6, y - h / 2 + .8, w, h);
  ctx.fillStyle = degrade(y - h / 2, y + h / 2, "#ecd2a0", "#cfa870"); ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = .4; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  texte(s, x, y + .2, { taille: 4, couleur: "#2a180c" });
}
function decorEmbarcadere(P, t) {
  fjord("embarcadere", { moment: "jour", horizon: 112, neige: .6, foret: true, cascades: [40], graine: 11 }, t);
  rayons(t, "jour", .04); eauVivante(112, 150, t, "jour"); goelands(t, 3, 30);
  // au loin, la ville de Birka et ses maisons longues
  for (const [x, w] of [[30, 22], [58, 16]]) maisonLongue(x, 116, w, 9, { t });
  // le drakkar amarré au bout du quai, et sa passerelle
  drakkar(214, 150, 1, t, { rames: 0, gonfle: 0, roulis: .01 });
  trait([[220, 138], [234, 150]], "#7a5030", 1.6);
  quaiPerspective(t);
  // le nain, assis sur son coffre à même le quai ; ses marchandises autour de lui, sur un tapis tissé, chacune avec sa planchette de prix
  tapisMarchand(50, 170, 146.4, 158);
  const NX = 110;
  ctx.fillStyle = "rgba(20,12,6,.35)"; ovale(NX, 149.4, 19, 1.8);
  coffreMarchand(NX, 149);
  nainMarchand(NX, 142.5, 1.25, t, !!question || !!suiteEnAttente || enAttente());
  for (const sg of [-1, 1]) { trait([[NX + sg * 4, 142], [NX + sg * 5, 146.6]], "#3e4a5a", 3.4); ctx.fillStyle = "#3a2616"; ovale(NX + sg * 5.8, 148, 3, 1.5); ctx.fillStyle = "#c8b090"; ctx.fillRect(NX + sg * 5 - 2, 145.4, 4, 1.1); }      // ses jambes et ses bottes fourrées
  const places = [["eau", 60], ["orge", 75], ["poisson", 90], ["miel", 131], ["corde", 146], ["biere", 161]];
  for (const [id, x] of places) {
    ctx.fillStyle = "rgba(20,12,6,.32)"; ovale(x + .8, 149.2, 6, 1.2);
    const vise = question && question.achat === id;      // l'article qu'on achète : une lueur dorée et une flèche qui le montre
    if (vise) { const g = ctx.createRadialGradient(x, 145, 1, x, 145, 11); g.addColorStop(0, "rgba(255,226,120,.55)"); g.addColorStop(1, "rgba(255,226,120,0)"); ctx.fillStyle = g; ctx.fillRect(x - 11, 134, 22, 22); }
    articleEmb(id, x, 149, 1.15);
    planchettePrix(x, 154.4, P.inconnu === id ? "?" : mixteTxt(P.prix[id]));
    if (vise) { const b = 133 + Math.sin(t * .12) * 1.5; poly([[x - 2.6, b - 3], [x + 2.6, b - 3], [x, b + 1]], "#ffd44a"); ctx.strokeStyle = "#7a4a10"; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(x - 2.6, b - 3); ctx.lineTo(x + 2.6, b - 3); ctx.lineTo(x, b + 1); ctx.closePath(); ctx.stroke(); }
  }
  // les pièces qu'on vient de donner, posées sur le tapis, aux pieds du nain
  if (P.paye) { P.paye.t++; const n = P.paye.pieces.length, e = Math.min(7, 26 / n); P.paye.pieces.forEach((v, k) => pieceArgent(NX + (k - (n - 1) / 2) * e, 153.6, v, t)); if (P.paye.t > 90) P.paye = null; }
  // les articles achetés s'envolent un par un du tapis jusque dans le drakkar, autant qu'on en a payé
  if (P.envois && P.envois.length) {
    for (const e of P.envois) {
      e.t++; if (e.t < 0) continue;
      const u = Math.min(1, e.t / 32), x = e.x0 + (e.x1 - e.x0) * u, y = 149 + (141 - 149) * u - Math.sin(Math.PI * u) * 26;
      ctx.save(); ctx.globalAlpha = u > .85 ? (1 - u) / .15 : 1; articleEmb(e.id, x, y, 1.15 - u * .35); ctx.restore();
      if (e.t === 32) son("bois");
    }
    P.envois = P.envois.filter(e => e.t < 32);
  }
  if (P.eclat > 0) eclats(212, 136, t, 10, 10);
  halo(110, 132, 20, t, enAttente());
}
