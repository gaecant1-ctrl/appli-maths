// ============================================================
//  ESCALE — L'EMBARCADÈRE DE BIRKA (les fractions comme nombres : l'argent partagé)
//  Avant le départ, on achète les provisions chez un nain marchand. Les Vikings pesaient l'argent et partageaient
//  les pièces : une pièce se partage en 2 ou en 3 (1 = 2/2 = 3/3), et une part se partage encore (la moitié d'une moitié,
//  c'est un quart ; la moitié d'un tiers, c'est un sixième). Les prix s'écrivent en nombres mixtes (2 pièces + 1/3 pièce).
//  Toutes les sommes sont comptées en 36e de pièce (UE = 36), pour que demis, tiers, quarts, sixièmes… tombent juste.
//  1) payer un prix avec une moitié ; 2) avec des tiers ; 3) le prix de plusieurs articles ; 4) partager un prix.
// ============================================================
const UE = 36;                 // l'unité de compte : le 36e de pièce
const ARTICLES_EMB = [
  { id: "eau", nom: "un tonneau d'eau douce", court: "Eau" }, { id: "orge", nom: "un sac d'orge", court: "Orge" },
  { id: "poisson", nom: "un ballot de poisson séché", court: "Poisson" }, { id: "miel", nom: "un pot de miel", court: "Miel" },
  { id: "corde", nom: "une corde", court: "Corde" }, { id: "biere", nom: "un tonneau de bière", court: "Bière" }
];
const pgcdE = (a, b) => b ? pgcdE(b, a % b) : a;
const fr36 = r => { const g = pgcdE(r, UE); return [r / g, UE / g]; };                     // r/36 en fraction simplifiée [a, b]
const fracR = r => { const [a, b] = fr36(r); return frac(a, b); };
const fracRT = r => { const [a, b] = fr36(r); return `${a}/${b}`; };
const GLYPHES = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/6": "⅙", "5/6": "⅚" };
// v (en 36e) en nombre mixte : « 2 pièces + 1/3 pièce » (HTML, texte simple, ou étiquette « 2 + ⅓ »)
// une expression ne se coupe jamais en fin de ligne : espaces insécables à l'intérieur ; dans une suite d'égalités,
// on ne peut passer à la ligne qu'avant un « = »
const insec = t => String(t).replace(/ /g, "\u00a0");
const etapes = (...e) => e.map(insec).join(" =\u00a0");          // la coupure tombe AVANT le « = », jamais après
function mixte(v) { const w = Math.floor(v / UE), r = v % UE, p = []; if (w || !r) p.push(`${w} pièce${w > 1 ? "s" : ""}`); if (r) p.push(`${fracR(r)} pièce`); return `<span class="nowrap">${p.join(" + ")}</span>`; }
function mixteT(v) { const w = Math.floor(v / UE), r = v % UE, p = []; if (w || !r) p.push(`${w} pièce${w > 1 ? "s" : ""}`); if (r) p.push(`${fracRT(r)} pièce`); return insec(p.join(" + ")); }
const mixteTxt = v => { const w = Math.floor(v / UE), r = v % UE, f = r ? GLYPHES[fracRT(r)] || fracRT(r) : ""; return (w || !r ? String(w) : "") + (w && r ? " + " : "") + f; };
// la réponse tapée : 7/3, 2+1/3, 2 1/3… tout ce qui est égal
function lireFracE(t, q) {
  const s = t.replace(/pi[eè]ces?/g, "").replace(/,/g, ".").trim();
  let v = null, m;
  if ((m = s.match(/^(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)$/)) || (m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) v = +m[1] + m[2] / m[3];
  else if ((m = s.match(/^(\d+)\s*\/\s*(\d+)$/))) v = m[1] / m[2];
  else if (/^\d+(\.\d+)?$/.test(s)) v = parseFloat(s);
  if (v === null || !isFinite(v)) return { aide: "Écris un nombre de pièces : par exemple 7/3, ou 2 + 1/3." };
  return { ok: Math.abs(v * UE - q.r) < 1e-6 };
}
// comment obtenir une part r (en 36e) en partageant une pièce, pour la correction
const COMMENT = { 18: "une moitié : on partage une pièce en 2 (1\u00a0=\u00a02/2)", 12: "un tiers : on partage une pièce en 3 (1\u00a0=\u00a03/3)", 24: "deux tiers : on partage une pièce en 3 (1\u00a0=\u00a03/3) et on en donne 2 parts",
  9: "un quart : on partage une pièce en 2, puis une moitié en 2 (la moitié d'une moitié)", 27: "trois quarts : une moitié, et un quart (la moitié d'une moitié)",
  6: "un sixième : on partage une pièce en 3, puis un tiers en 2 (la moitié d'un tiers)", 30: "cinq sixièmes : une moitié et un tiers (1/2\u00a0+\u00a01/3 = 3/6\u00a0+\u00a02/6)" };
function initEmbarcadere() {
  const prix = {}, pris = new Set(), R = [18, 12, 24, 9, 27, 6, 30];
  for (const a of ARTICLES_EMB) { let p; do p = entier(0, 2) * UE + choisir(R); while (pris.has(p)); pris.add(p); prix[a.id] = p; }
  return { prix, bourse: [], charges: [], eclat: 0, paye: null, porte: 0 };
}
// --- les quatre sortes de questions
function questionEmb(k, P) {
  if (k === 0 || k === 1) {
    // payer exactement un article : une moitié (k = 0), puis des tiers (k = 1)
    const voulu = k === 0 ? [18] : [12, 24];
    let a = choisir(ARTICLES_EMB.filter(x => voulu.includes(P.prix[x.id] % UE)));
    if (!a) { a = choisir(ARTICLES_EMB); P.prix[a.id] = entier(1, 2) * UE + choisir(voulu); }
    const p = P.prix[a.id], w = Math.floor(p / UE), r = p % UE;
    P.sac = w + 2; P.morceaux = []; P.bourse = []; P.derniere = null; P.achat = a.id;
    return { matiere: "maths", placer: true, payer: true, r: p, achat: a.id, rappel: `${a.nom.charAt(0).toUpperCase() + a.nom.slice(1)} : <b>${mixte(p)}</b>`,
      html: `Le nain vend <b>${a.nom}</b> : <b>${mixte(p)}</b>.<div class="gros">Paie exactement ce prix.</div><div class="petit">Tu peux couper une pièce ou un morceau, au burin, en 2 ou en 3.</div>${BOUTON_BOURSE}`,
      correction: `Le prix, c'est ${mixteT(p)} : ${w ? `${w} pièce${w > 1 ? "s" : ""} entière${w > 1 ? "s" : ""}, et ` : ""}${COMMENT[r]}.` };
  }
  if (k === 2) {
    // le prix de plusieurs articles : n × 2/3 = 6/3… on évite les totaux entiers
    const nomPl = { eau: "tonneaux d'eau", orge: "sacs d'orge", poisson: "ballots de poisson séché", miel: "pots de miel", corde: "cordes", biere: "tonneaux de bière" };
    const a = choisir(ARTICLES_EMB.filter(x => x.id !== "biere")), u = choisir([18, 12, 24, 9, 27]); P.prix[a.id] = u;
    let n; do n = entier(2, 5); while ((n * u) % UE === 0);
    const T = n * u, [ua, ub] = fr36(u), w = Math.floor(T / UE), r = T % UE, [ra, rb] = fr36(r);
    P.achat = a.id;
    return qMaths(`Leif a besoin de <b>${n} ${nomPl[a.id]}</b>. ${a.nom.charAt(0).toUpperCase() + a.nom.slice(1)} coûte <b class="nowrap">${fracR(u)} pièce</b>.<div class="gros">Combien de pièces en tout ?</div><div class="petit">Écris une fraction (7/3) ou un nombre mixte <span class="nowrap">(2 + 1/3)</span>.</div>`,
      T, `${w ? etapes(`P`, `${n} × ${ua}/${ub}`, `${n * ua}/${ub}`, `(${w} × ${ub}/${ub}) + ${ra}/${rb}`, `${w} + ${ra}/${rb} pièce${T >= 2 * UE ? "s" : ""}`) : etapes(`P`, `${n} × ${ua}/${ub}`, `${n * ua}/${ub} pièce`)}. Rappel : ${insec(`${ub} parts de 1/${ub}`)} font 1 pièce.`,
      { lire: lireFracE, placeholder: "en pièces", achat: a.id });
  }
  // partager un prix : 2 pièces : 3 rameurs = 2/3 de pièce
  const [T, n] = choisir([[1, 2], [3, 2], [1, 3], [2, 3], [4, 3], [5, 3], [1, 4], [3, 4], [1, 6], [5, 6]]), part = T * UE / n, [pa, pb] = fr36(part % UE || UE);
  P.sac = Math.max(2, Math.ceil(part / UE) + 1); P.morceaux = []; P.bourse = []; P.derniere = null; P.achat = "biere";
  return { matiere: "maths", placer: true, payer: true, r: part, achat: "biere", rappel: `Bière : <b>${T} pièce${T > 1 ? "s" : ""}</b> pour <b>${n} rameurs</b> : la part d'un rameur`,
    html: `${n} rameurs achètent ensemble <b>un tonneau de bière à ${T} pièce${T > 1 ? "s" : ""}</b>.<div class="gros">Paie la part d'un rameur.</div><div class="petit">Tu peux couper une pièce ou un morceau, au burin, en 2 ou en 3.</div>${BOUTON_BOURSE}`,
    correction: `Une part, c'est ${part > UE ? etapes(`${T} : ${n}`, `${T}/${n} de pièce`) + " =\u00a0" + mixteT(part) : etapes(`${T} : ${n}`, `${T}/${n} de pièce`)}.${n === 4 ? " Pour partager en 4 : en 2, puis encore en 2." : n === 6 ? " Pour partager en 6 : en 3, puis chaque tiers en 2." : ""}` };
}
// --- le module de la bourse, dans le panneau. Une pièce partagée reste UNE pièce, découpée en parts ; chaque part se
// choisit séparément. Le partage (en 2 ou en 3) s'applique à la dernière part choisie.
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
    d += `<text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-size="${nom.length > 1 ? 6 : p.v < 12 ? 8.5 : 11}" font-weight="800" fill="#3a3e46" pointer-events="none">${nom}</text>`;
    a = a1;
  });
  return `<svg viewBox="-2 -2 44 44" aria-hidden="true"><defs><radialGradient id="gaA" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d4d8de"/><stop offset="1" stop-color="#8a9098"/></radialGradient>
    <radialGradient id="gaC" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff8dc"/><stop offset=".55" stop-color="#ecd690"/><stop offset="1" stop-color="#b89440"/></radialGradient></defs>${d}</svg>`;
}
const partDerniere = () => P.derniere && P.bourse[P.derniere[0]] && P.bourse[P.derniere[0]].parts[P.derniere[1]];
const peutPartager = (p, n) => !!p && p.choisie && p.v % n === 0 && p.v / n >= 3;      // pas plus petit qu'un douzième
function moduleEmb(P) {
  const une = partDerniere();
  return `<div class="emb-module" id="embModule">
    ${question && question.rappel ? `<div class="emb-rappel">${fr(sansCoupureHTML(question.rappel))}</div>` : ""}
    <div class="emb-sac"><span class="emb-titre">👛 ${P.sac} pièce${P.sac > 1 ? "s" : ""}</span>
      <span class="emb-boutons"><button type="button" data-emb-sortir${P.sac ? "" : " disabled"}>Sortir une pièce</button><button type="button" data-emb-ranger${P.bourse.some(pc => pc.parts.some(p => !p.choisie)) ? "" : " disabled"}>Ranger le reste</button></span>
      ${P.morceaux.length ? `<div class="emb-morceaux">${P.morceaux.map((v, i) => `<button type="button" class="emb-morceau" data-emb-morceau="${i}" title="ressortir ce morceau">${svgPiece({ parts: [{ v, choisie: false }] }, -1)}</button>`).join("")}</div>` : ""}</div>
    <div class="emb-bourse">${P.bourse.length ? P.bourse.map((piece, c) => `<div class="emb-piece">${svgPiece(piece, c)}</div>`).join("") : `<span class="emb-vide">la table est vide</span>`}</div>
    <div class="emb-actions"><span>Couper au burin :</span>
      <button type="button" data-emb-partage="2"${peutPartager(une, 2) ? "" : " disabled"}>en 2</button>
      <button type="button" data-emb-partage="3"${peutPartager(une, 3) ? "" : " disabled"}>en 3</button></div>
    <div class="emb-payer"><button type="button" data-emb-payer${P.bourse.some(pc => pc.parts.some(p => p.choisie)) ? "" : " disabled"}>🪙 Payer</button></div>
  </div>`;
}
// le module s'ouvre dans la fenêtre flottante (déplaçable par sa barre de titre, redimensionnable par son coin) ;
// le panneau garde l'énoncé et un bouton pour la rouvrir
const BOUTON_BOURSE = `<div class="programme"><div class="prog-actions"><button type="button" data-fl="ouvrir">▣ Ouvrir ta bourse</button></div></div>`;
const moduleEmbVoulu = () => niv && niv.sorte === "embarcadere" && question && question.payer && !suiteEnAttente && !partie.fin;
function majModuleEmb() { if (moduleEmbVoulu()) majFlottant(moduleEmb(P), "Ta bourse"); }
const partsChoisies = () => P.bourse.flatMap(pc => pc.parts.filter(p => p.choisie));
document.addEventListener("click", e => {
  if (!niv || niv.sorte !== "embarcadere" || !question || !question.payer || suiteEnAttente) return;
  const b = e.target.closest("[data-emb-part]"), d = e.target.closest("[data-emb-partage]"), so = e.target.closest("[data-emb-sortir]");
  if (so && !so.disabled && P.sac > 0) { P.sac--; P.bourse.push(nouvellePiece()); son("argent"); majModuleEmb(); return; }
  // ranger le reste : tout ce qui n'est pas choisi retourne dans la bourse (une pièce entière avec les pièces, sinon en morceaux)
  const ra = e.target.closest("[data-emb-ranger]");
  if (ra && !ra.disabled) {
    for (const pc of P.bourse) { const reste = pc.parts.filter(p => !p.choisie); if (!reste.length) continue;
      if (reste.reduce((a, p) => a + p.v, 0) === UE) P.sac++; else reste.forEach(p => P.morceaux.push(p.v));
      pc.parts = pc.parts.filter(p => p.choisie); }
    P.bourse = P.bourse.filter(pc => pc.parts.length); P.derniere = null; son("pion"); majModuleEmb(); return;
  }
  const pa = e.target.closest("[data-emb-payer]");
  if (pa && !pa.disabled) { const bt = niv.bouton && niv.bouton(P); if (bt) bt.fn(); return; }
  const mo = e.target.closest("[data-emb-morceau]");
  if (mo) { const v = P.morceaux.splice(+mo.dataset.embMorceau, 1)[0]; P.bourse.push({ parts: [{ v, choisie: false }] }); son("argent"); majModuleEmb(); return; }
  if (b) { const [c, k] = b.dataset.embPart.split(":").map(Number), p = P.bourse[c].parts[k]; p.choisie = !p.choisie; P.derniere = p.choisie ? [c, k] : null; son("pion"); majModuleEmb(); return; }
  if (d && !d.disabled) {
    const p = partDerniere(), n = +d.dataset.embPartage;
    if (!peutPartager(p, n)) return;
    const [c, k] = P.derniere;
    P.bourse[c].parts.splice(k, 1, ...Array(n).fill(0).map(() => ({ v: p.v / n, choisie: false }))); P.derniere = null; son("argent"); majModuleEmb();
  }
});
// --- le dessin
function pieceArgent(x, y, v, t) {      // v : 4 une pièce entière, 2 une moitié, 1 un quart (posés à plat, vus de face)
  const r = 3.6;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-1, -1.2, .3, 0, 0, r); g.addColorStop(0, "#ffffff"); g.addColorStop(.5, "#d4d8de"); g.addColorStop(1, "#8a9098");
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.moveTo(.6, .6); if (v === 4) ctx.arc(.6, .6, r, 0, Math.PI * 2); else if (v === 2) ctx.arc(.6, 1.8, r, Math.PI, 0); else ctx.arc(-1.2, 2.4, r, -Math.PI / 2, 0); ctx.fill();
  ctx.fillStyle = g; ctx.beginPath();
  if (v === 4) ctx.arc(0, 0, r, 0, Math.PI * 2);
  else if (v === 2) { ctx.moveTo(-r, 1.2); ctx.arc(0, 1.2, r, Math.PI, 0); ctx.closePath(); }
  else { ctx.moveTo(-1.8, 1.8); ctx.arc(-1.8, 1.8, r, -Math.PI / 2, 0); ctx.closePath(); }
  ctx.fill(); ctx.strokeStyle = "#6a7078"; ctx.lineWidth = .3; ctx.stroke();
  // les petits traits gravés (une inscription, sur les pièces venues d'Orient)
  ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(90,96,104,.6)"; ctx.lineWidth = .25;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-2.2, k * 1.1); ctx.quadraticCurveTo(-.6, k * 1.1 - .7, .6, k * 1.1); ctx.quadraticCurveTo(1.4, k * 1.1 + .5, 2.2, k * 1.1); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r - .7, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  ctx.restore();
}
function nainMarchand(x, bas, s, t, parle) {
  ctx.save(); ctx.translate(x, bas); ctx.scale(s, s);
  ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(-7.5, 0); ctx.lineTo(-6.5, -13); ctx.lineTo(6.5, -13); ctx.lineTo(7.5, 0); ctx.closePath(); ctx.fill();          // la tunique
  ctx.fillStyle = "#7a5030"; ctx.fillRect(-7, -9.6, 14, 1.4); ctx.fillStyle = OR; ctx.fillRect(-1.2, -10.2, 2.4, 2.4);                                                   // la ceinture, sa boucle
  ctx.fillStyle = "#2f5d86"; ctx.beginPath(); ctx.moveTo(-6.4, -13); ctx.quadraticCurveTo(0, -11, 6.4, -13); ctx.lineTo(5.6, -15.4); ctx.quadraticCurveTo(0, -13.6, -5.6, -15.4); ctx.closePath(); ctx.fill(); // le col de la cape
  // les bras ; une main tient une pièce, l'autre se frotte le menton quand il parle
  trait([[-6, -13], [-8.4, -8], [-6.8, -5]], "#5a3a22", 2.4); ctx.fillStyle = "#e0a88a"; rond(-6.8, -5, 1.2);
  const m = parle ? Math.sin(t / 5) * .6 : 0;
  trait([[6, -13], [8.6, -9], [5.4, -15.4 + m]], "#5a3a22", 2.4); ctx.fillStyle = "#e0a88a"; rond(5.4, -15.6 + m, 1.2);
  // la tête : le gros nez, les sourcils broussailleux, la barbe en deux tresses, le bonnet de fourrure
  ctx.fillStyle = "#e0a88a"; ovale(0, -19, 4, 3.8);
  ctx.fillStyle = "#c98a6a"; ovale(0, -18.4, 1.3, 1.6);
  ctx.fillStyle = NOIR; rond(-1.6, -20, .5); rond(1.6, -20, .5); ctx.fillStyle = "rgba(255,255,255,.8)"; rond(-1.4, -20.2, .18); rond(1.8, -20.2, .18);
  trait([[-2.8, -21.4], [-.6, -21]], "#a86a3a", .9); trait([[.6, -21], [2.8, -21.4]], "#a86a3a", .9);
  ctx.fillStyle = "#b8682e"; ctx.beginPath(); ctx.moveTo(-4, -19); ctx.quadraticCurveTo(-4.8, -13, -2.2, -9); ctx.lineTo(0, -11); ctx.lineTo(2.2, -9); ctx.quadraticCurveTo(4.8, -13, 4, -19); ctx.quadraticCurveTo(2, -16.4, 0, -17); ctx.quadraticCurveTo(-2, -16.4, -4, -19); ctx.fill();
  for (const sg of [-1, 1]) { for (let k = 0; k < 4; k++) trait([[sg * (1.2 + k * .25), -15 + k * 1.6], [sg * (1.9 + k * .2), -14 + k * 1.6]], "rgba(90,40,10,.5)", .35); ctx.fillStyle = OR; rond(sg * 2.1, -9.6, .55); }
  if (parle) { ctx.fillStyle = "#6a2a1a"; ovale(0, -16.2, .9, .4 + Math.abs(Math.sin(t / 4)) * .5); }
  ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.ellipse(0, -22.2, 4.6, 2, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#c8b090"; ctx.fillRect(-4.8, -22.6, 9.6, 1.6);
  ctx.restore();
}
function articleEmb(id, x, base, s = 1) {        // les marchandises, posées sur l'étal ou sur le quai
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  if (id === "eau" || id === "biere") { ctx.fillStyle = id === "eau" ? "#8a5a30" : "#6a3a1a"; ctx.beginPath(); ctx.moveTo(-3.6, 0); ctx.quadraticCurveTo(-4.6, -4.5, -3.6, -9); ctx.lineTo(3.6, -9); ctx.quadraticCurveTo(4.6, -4.5, 3.6, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3a2616"; ctx.fillRect(-4.2, -2.2, 8.4, .9); ctx.fillRect(-4.2, -7.6, 8.4, .9); ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(-2.4, -8.6, 1.2, 8); }
  if (id === "orge") { ctx.fillStyle = "#c8b080"; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-5, -6, -2, -8); ctx.lineTo(2, -8); ctx.quadraticCurveTo(5, -6, 4, 0); ctx.closePath(); ctx.fill(); trait([[-2, -8], [0, -9.6], [2, -8]], "#8a6a3a", .7); ctx.fillStyle = "#e0c870"; for (let k = 0; k < 3; k++) rond(-1 + k, -9.4, .5); }
  if (id === "poisson") { for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? "#c8b08a" : "#b09870"; ctx.beginPath(); ctx.ellipse(0, -1.6 - k * 2, 5, 1.2, 0, 0, Math.PI * 2); ctx.fill(); poly([[5, -1.6 - k * 2], [7, -2.8 - k * 2], [7, -.4 - k * 2]], "#a08860"); } trait([[-1, 0], [-1, -7.4]], "#5a3a1a", .5); }
  if (id === "miel") { ctx.fillStyle = "#b86a3a"; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-4.4, -4, -2.4, -6.6); ctx.lineTo(2.4, -6.6); ctx.quadraticCurveTo(4.4, -4, 3, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#e8c45a"; ovale(0, -6.8, 2.6, .9); ctx.fillStyle = CREME; ctx.fillRect(-2.6, -8.2, 5.2, 1.4); }
  if (id === "corde") { ctx.strokeStyle = "#b8945a"; ctx.lineWidth = 1.1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, -2.4 - k * .8, 4.6 - k * .6, 1.8, 0, 0, Math.PI * 2); ctx.stroke(); } }
  ctx.restore();
}
function decorEmbarcadere(P, t) {
  fjord("embarcadere", { moment: "jour", horizon: 112, neige: .6, foret: true, cascades: [40], graine: 11 }, t);
  rayons(t, "jour", .04); eauVivante(112, 150, t, "jour"); goelands(t, 3, 30);
  // au loin, la ville de Birka et ses maisons longues
  for (const [x, w] of [[30, 22], [58, 16]]) maisonLongue(x, 116, w, 9, { t });
  // le drakkar amarré au bout du quai, et sa passerelle
  drakkar(214, 150, 1, t, { rames: 0, gonfle: 0, roulis: .01 });
  trait([[220, 138], [234, 150]], "#7a5030", 1.6);
  // le quai de planches, sur ses pieux
  ctx.fillStyle = degrade(150, 180, "#8a6a44", "#5a4028"); ctx.fillRect(0, 150, L, 30);
  ctx.strokeStyle = "rgba(40,26,14,.45)"; ctx.lineWidth = .5; for (let y = 156; y < 180; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L, y); ctx.stroke(); }
  for (let x = 4; x < L; x += 24) { ctx.fillStyle = "rgba(40,26,14,.35)"; ctx.fillRect(x + (x % 48 ? 0 : 12), 150, .6, 30); }
  ctx.fillStyle = "rgba(255,240,210,.25)"; ctx.fillRect(0, 150, L, .8);
  // les provisions achetées, empilées au pied de la passerelle
  P.charges.forEach((id, k) => articleEmb(id, 186 + (k % 3) * 9, 150 - Math.floor(k / 3) * 9, 1));
  // l'étal du nain : poteaux, auvent rayé, comptoir et marchandises, chacune avec son prix
  const E0 = 70;                                   // le bord gauche de l'étal
  ctx.fillStyle = BOIS_F; ctx.fillRect(E0 + 2, 100, 1.8, 50); ctx.fillRect(E0 + 60, 100, 1.8, 50);
  for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? CREME : BLEU; ctx.fillRect(E0 + k * 6.4, 96, 6.4, 7); }
  for (let k = 0; k < 10; k++) poly([[E0 + k * 6.4, 103], [E0 + 6.4 + k * 6.4, 103], [E0 + 3.2 + k * 6.4, 106]], k % 2 ? CREME : BLEU);
  nainMarchand(E0 + 31, 134, 1.25, t, !!question || !!suiteEnAttente || enAttente());
  ctx.fillStyle = BOIS; ctx.fillRect(E0 + 1, 132, 62, 4); ctx.fillStyle = BOIS_F; ctx.fillRect(E0 + 3, 136, 58, 14);
  ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = .4; for (let x = E0 + 8; x < E0 + 60; x += 7) { ctx.beginPath(); ctx.moveTo(x, 136); ctx.lineTo(x, 150); ctx.stroke(); }
  // les marchandises sur le comptoir, leur prix en pièces d'argent dessous (sur deux rangées, pour qu'on les lise bien)
  const etal = ["eau", "orge", "poisson", "miel", "corde", "biere"];
  etal.forEach((id, k) => { const x = E0 + 7 + k * 10, y = 140 + (k % 2) * 6; articleEmb(id, x, 132, .8); trait([[x, 134], [x, y - 2.6]], "rgba(255,240,210,.35)", .3); etiquette(x, y, mixteTxt(P.prix[id]), { taille: 3.8 }); });
  // les pièces qu'on vient de donner, posées sur le comptoir devant le nain
  if (P.paye) { P.paye.t++; let x = 84; for (const v of P.paye.pieces) { pieceArgent(x, 129.5, v >= UE ? 4 : v >= UE / 2 ? 2 : 1, t); x += v >= UE / 2 ? 8 : 5.5; } if (P.paye.t > 90) P.paye = null; }
  if (P.eclat > 0) eclats(192, 140, t, 10, 10);
  halo(101, 120, 18, t, enAttente());
}
