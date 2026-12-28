// ============================================================
//  ESCALE 4 — LA PIERRE DES AURORES (programmer, à la manière de Scratch : angles, cercle, répéter)
//  Dehors, la nuit : une grande pierre à images, usée par les siècles ; ses gravures ne sont plus que des traces.
//  Une limace lumineuse rampe sur la pierre et laisse derrière elle une trace fluorescente : elle doit REPASSER sur les gravures ; elle suit le programme
//  (« avancer de … pas », « tourner ↻ de … degrés », « laisser une trace / ne plus laisser de trace », « répéter »).
//  Trois gravures : la roue du soleil (n rayons d'un cercle), un bouclier (polygone régulier), le soleil au disque
//  (des rayons qui partent du bord d'un disque : la limace doit traverser le disque sans laisser de trace).
// ============================================================
const SC = [134, 82], U = 11;                 // le centre de la pierre, et la longueur d'un pas sur la pierre
const TOL_GR = .3;                            // l'écart permis entre la trace de la limace et la gravure (en pas)
const versEcran = ([x, y]) => [SC[0] + x * U, SC[1] + y * U];
const cap = h => [Math.sin(h * Math.PI / 180), -Math.cos(h * Math.PI / 180)];   // 0° : vers le haut ; 90° : vers la droite
function distSeg([px, py], [[ax, ay], [bx, by]]) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, u = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - ax - u * dx, py - ay - u * dy);
}
const procheDe = (p, segs) => segs.some(s => distSeg(p, s) <= TOL_GR);

// --- les trois gravures
function graverRoue(sauf) {
  const n = choisir([8, 9, 10, 12].filter(v => v !== sauf)), R = 5;
  const segs = Array.from({ length: n }, (_, k) => { const [dx, dy] = cap(k * 360 / n); return [[0, 0], [dx * R, dy * R]]; });
  return { sorte: "roue", n, R, segs, depart: [0, 0], max: 5, nom: "la roue du soleil",
    enonce: `La roue du soleil : <b>${n} rayons</b> de <b>${R} pas</b>, partagés régulièrement autour du centre.`,
    rappel: `La limace part du centre, tournée vers le haut. Programme d'au plus 5 blocs.` };
}
function graverBouclier() {
  const [n, c] = choisir([[5, 5], [6, 4], [6, 5], [8, 3], [9, 3]]);
  let p = [0, 0], h = 0; const pts = [p];
  for (let k = 0; k < n; k++) { const [dx, dy] = cap(h); p = [p[0] + dx * c, p[1] + dy * c]; pts.push(p); h += 360 / n; }
  const gx = pts.slice(0, n).reduce((s, q) => s + q[0], 0) / n, gy = pts.slice(0, n).reduce((s, q) => s + q[1], 0) / n;
  const P2 = pts.map(([x, y]) => [x - gx, y - gy]);
  return { sorte: "bouclier", n, c, segs: P2.slice(0, n).map((q, k) => [q, P2[k + 1]]), depart: P2[0], max: 4, nom: "le bouclier",
    enonce: `Le bord d'un bouclier : un polygone régulier à <b>${n} côtés</b> de <b>${c} pas</b>.`,
    rappel: `La limace part du coin où elle est posée, tournée vers le haut. Programme d'au plus 4 blocs.` };
}
function graverSoleil(sauf) {
  const n = choisir([6, 8, 10, 12].filter(v => v !== sauf)), r = 2, R = 5;
  const segs = Array.from({ length: n }, (_, k) => { const [dx, dy] = cap(k * 360 / n); return [[dx * r, dy * r], [dx * R, dy * R]]; });
  return { sorte: "soleil", n, r, R, segs, depart: [0, 0], max: 8, nom: "le soleil au disque",
    enonce: `Le soleil : un disque de <b>${r} pas</b> de rayon, déjà gravé, et <b>${n} rayons</b> qui vont de son bord jusqu'à <b>${R} pas</b> du centre.`,
    rappel: `La limace part du centre, tournée vers le haut, et elle laisse sa trace. Il ne faut pas barbouiller le disque ! Programme d'au plus 8 blocs.` };
}
// d'une pierre à l'autre : une gravure réussie, l'élève mène le crapaud vers la droite ; au bord, la nuit se referme
// (voile), une autre pierre, et le crapaud arrive par la gauche
const VOILE_GR = { noir: 16, fin: 34 }, SOL_GR = 166;      // SOL_GR : la lande où marche le crapaud, devant la pierre
// chaque pierre a son paysage et sa roche
const LIEUX_GR = [
  { graine: 6, cascades: [180], roche: ["#5a6478", "#3c4456", "#22283a"], sapins: [[6, 176, 74], [26, 172, 52], [232, 176, 70], [212, 170, 44]] },
  { graine: 14, cascades: [52], roche: ["#74605c", "#4c3c3e", "#2a2026"], sapins: [[14, 176, 68], [228, 176, 78], [208, 171, 48]] },
  { graine: 23, cascades: [100, 200], roche: ["#5a6e66", "#3c4c48", "#1e2a28"], sapins: [[4, 176, 64], [22, 171, 46], [236, 176, 72], [218, 172, 56]] }
];
const peutPartirGr = P => P.faites.includes(P.pierre) && P.pierre < 2 && gardien.etat !== "fini";
// le crapaud, mené par l'élève (← → marcher, ↑ sauter), comme ailleurs dans le jeu
function bougerCrapaudGr(P) {
  if (P.voile) {
    if (++P.voile === VOILE_GR.noir) { P.pierre++; Object.assign(P, { prog: [], exec: null, rate: null, cx: -14, vx: 0 }); flottantFerme = true; cacherFlottant(); afficherQuestion(); }
    if (P.voile >= VOILE_GR.fin) P.voile = 0;
    if (P.voile && P.voile < VOILE_GR.noir) return;
  }
  const auSol = P.h <= 0;
  const d = (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
  if (d) { P.vx = d * (auSol ? 2.6 : 1.9); P.dir = d; } else P.vx *= auSol ? .55 : .8;
  if (touches.saut && auSol) { P.vy = 6; son("saut"); }
  P.vy = Math.max(P.vy - .5, -7); P.h = Math.max(0, P.h + P.vy); if (P.h === 0 && P.vy < 0) P.vy = 0; P.cx += P.vx;
  const part = peutPartirGr(P);
  P.cx = Math.max(P.voile ? -14 : 2, Math.min(part ? L + 30 : L - 26, P.cx));
  if (part && !P.voile && P.cx > L + 4) P.voile = 1;
}
function initGravure() {
  /* la fenêtre du programme ne s'ouvre pas d'elle-même au départ : seulement par le bouton « Afficher la fenêtre du programme » */
  flottantSorte = "programme"; flottantPos = lirePlaceFlottant("programme"); flottantFerme = true; cacherFlottant();
  const roue = graverRoue(), soleil = graverSoleil(roue.n);
  return { pierres: [roue, graverBouclier(), soleil], pierre: 0, prog: [], exec: null, faites: [], eclat: 0, attente: 0, sortie: 0, fondu: 0, rate: null,
    pal: { av: 5, re: 5, d: 90, g: 90, rep: 4 }, cx: 30, h: 0, vx: 0, vy: 0, dir: 1, voile: 0 };
}

// --- le panneau : ce qu'il faut graver ; le programme s'écrit dans la fenêtre flottante
const frT = s => fr(s);
function panneauGravure(P) {
  if (gardien.etat === "fini") return frT("Les trois gravures luisent dans la nuit : la pierre s'illumine, et les aurores dansent au-dessus du fjord !");
  if (peutPartirGr(P) || P.voile) return frT("La gravure luit ! Une autre pierre t'attend plus loin, sur la lande : va vers la droite.");
  const G = P.pierres[P.pierre], enCours = !!P.exec;
  majFlottant(frT(`<div class="programme bloc-editeur${enCours ? " en-cours" : ""}">
    <div class="be-consigne">✦ Fais <b>repasser la limace exactement sur les traits gravés</b> de la pierre : sa trace lumineuse doit recouvrir toute la gravure (les pointillés qui luisent), sans en sortir.</div>
    <div class="prog-intro">${G.enonce}</div>
    ${P.exec ? `<div class="be-compte">Traits repassés : ${couvertes(G, P.exec.grav)} sur ${G.segs.length}</div>` : ""}
    ${P.msg ? `<div class="be-msg ${P.msg.ok ? "ok" : "ko"}">${P.msg.ok ? "✔" : "✘"} ${P.msg.s}</div>` : ""}
    <div class="be-zones">
      <div class="be-palette">
        <div class="be-titre">Blocs</div>
        ${blocGr({ t: "av", n: P.pal.av }, "pal-av")}${blocGr({ t: "re", n: P.pal.re }, "pal-re")}${blocGr({ t: "d", a: P.pal.d }, "pal-d")}${blocGr({ t: "g", a: P.pal.g }, "pal-g")}
        ${blocGr({ t: "lev" }, "pal-lev")}${blocGr({ t: "pos" }, "pal-pos")}
        ${blocRepeter({ t: "rep", n: P.pal.rep, corps: [] }, "palrep", blocGr)}
        <div class="be-poubelle" data-be="poubelle">🗑 glisse ici pour supprimer</div>
      </div>
      <div class="be-programme" data-be="prog" data-chemin="">
        <div class="be-chapeau">quand la limace se pose sur la pierre</div>
        ${blocsHTML(P.prog, "", blocGr, enCours ? cheminActifGr(P) : null)}
        ${P.prog.length ? "" : `<div class="be-vide">glisse les blocs ici</div>`}
      </div>
    </div>
    <div class="be-compte${compterBlocs(P.prog) >= G.max ? " plein" : ""}">${compterBlocs(P.prog)} bloc${compterBlocs(P.prog) > 1 ? "s" : ""} sur ${G.max} au plus${compterBlocs(P.prog) >= G.max && !P.prog.some(estRep) ? " : utilise « répéter »" : ""}</div>
    <div class="prog-actions"><button type="button" data-gr="effacer"${enCours ? " disabled" : ""}>Tout effacer</button><button type="button" data-gr="lancer"${enCours || !P.prog.length ? " disabled" : ""}>▶ Donner le programme à la limace</button></div>
  </div>`), "Programme de la limace");
  return frT(`<div class="programme"><div class="prog-intro"><b>Gravure ${P.pierre + 1} sur 3 : ${G.nom}.</b></div><div class="be-consigne">✦ Fais <b>repasser la limace exactement sur les traits gravés</b> de la pierre : sa trace lumineuse doit recouvrir toute la gravure (les pointillés qui luisent), sans en sortir.</div><div class="prog-intro">${G.enonce}</div>
    <div class="prog-actions"><button type="button" data-fl="ouvrir">▣ Afficher la fenêtre du programme</button></div></div>`);
}
const saisieGr = (ch, champ, v) => `<input class="be-saisie" type="number" inputmode="numeric" data-be-n="${ch}" data-champ="${champ}" value="${v}">`;
function blocGr(I, k, actif) {
  const texte = I.t === "av" ? `avancer de ${saisieGr(k, "n", I.n)} pas` : I.t === "re" ? `reculer de ${saisieGr(k, "n", I.n)} pas`
    : I.t === "d" ? `tourner ↻ de ${saisieGr(k, "a", I.a)} degrés` : I.t === "g" ? `tourner ↺ de ${saisieGr(k, "a", I.a)} degrés`
    : I.t === "lev" ? "ne plus laisser de trace" : "laisser une trace";
  return `<div class="be-bloc be-${I.t}${actif ? " actif" : ""}" data-be-bloc="${k}" data-t="${I.t}">${texte}</div>`;
}
const cheminActifGr = P => P.exec && P.exec.plat[P.exec.i - 1] ? P.exec.plat[P.exec.i - 1].chemin : null;
const editeurActif = () => editeurGravure();
function editeurGravure() {
  if (!niv || niv.sorte !== "gravure" || !P || !P.pierres || gardien.etat === "fini" || partie.fin || peutPartirGr(P) || P.voile) return null;
  const borne = (v, a, b, def) => { const x = Math.round(parseFloat(String(v).replace(",", "."))); return isNaN(x) ? def : Math.max(a, Math.min(b, x)); };
  return {
    prog: P.prog, verrou: !!P.exec || !!P.voile, max: P.pierres[P.pierre].max,
    nouveau: t => t === "rep" ? { t: "rep", n: P.pal.rep, corps: [] } : t === "av" || t === "re" ? { t, n: P.pal[t] } : t === "d" || t === "g" ? { t, a: P.pal[t] } : { t },
    regler: (k, champ, v) => {
      if (k === "palrep") { P.pal.rep = borne(v, 2, 24, P.pal.rep); return; }
      if (k.startsWith("pal-")) { const t = k.slice(4); P.pal[t] = champ === "a" ? borne(v, 1, 360, P.pal[t]) : borne(v, 1, 12, P.pal[t]); return; }
      const I = blocDe(P.prog, k); if (!I) return;
      if (I.t === "rep") I.n = borne(v, 2, 24, I.n); else if (champ === "a") I.a = borne(v, 1, 360, I.a); else I.n = borne(v, 1, 12, I.n);
    }
  };
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-gr]");
  if (!b || b.disabled || !editeurGravure() || P.exec) return;
  if (b.dataset.gr === "effacer") P.prog = [];
  if (b.dataset.gr === "lancer") {
    const G = P.pierres[P.pierre];
    P.exec = { plat: aplatir(P.prog), i: 0, phase: "pause", t: 0, pos: [...G.depart], h: 0, hDe: 0, hA: 0, stylo: true, grav: [] };
    P.rate = null; P.msg = null; $("retour").className = "vide"; son("allume");
  }
  afficherQuestion();
});
document.addEventListener("change", e => {
  const inp = e.target.closest("input[data-be-n], select[data-be-n]"), Ed = editeurActif();
  if (!inp || !Ed || Ed.verrou) return;
  Ed.regler(inp.dataset.beN, inp.dataset.champ, inp.value); afficherQuestion();
});

// --- les programmes peuvent contenir des « répéter … fois » : un bloc est repéré par son chemin (« 3 », « 3/1 »…)
const estRep = I => I && I.t === "rep";
function trouverListe(prog, chemin) {
  const parts = String(chemin).split("/").map(Number); let liste = prog;
  for (let k = 0; k < parts.length - 1; k++) liste = liste[parts[k]].corps;
  return { liste, rang: parts[parts.length - 1] };
}
const blocDe = (prog, chemin) => { const { liste, rang } = trouverListe(prog, chemin); return liste[rang]; };
const listeDeZone = (prog, chemin) => chemin === "" ? prog : blocDe(prog, chemin).corps;
const compterBlocs = L => L.reduce((n, I) => n + 1 + (estRep(I) ? compterBlocs(I.corps) : 0), 0);
function aplatir(L, prefixe = "") {
  const r = [];
  L.forEach((I, i) => { const ch = prefixe === "" ? String(i) : prefixe + "/" + i; if (estRep(I)) { for (let n = 0; n < I.n; n++) r.push(...aplatir(I.corps, ch)); } else r.push({ I, chemin: ch }); });
  return r;
}
function blocsHTML(L, prefixe, rendre, actif) {
  return L.map((I, i) => { const ch = prefixe === "" ? String(i) : prefixe + "/" + i; return estRep(I) ? blocRepeter(I, ch, rendre, actif) : rendre(I, ch, actif === ch); }).join("");
}
// le bloc « répéter », en forme de C : on glisse d'autres blocs à l'intérieur
function blocRepeter(I, ch, rendre, actif) {
  const pal = ch === "palrep", dedans = actif && String(actif).startsWith(ch + "/");
  return `<div class="be-bloc be-rep${dedans ? " actif-rep" : ""}" data-be-bloc="${ch}" data-t="rep"><div class="be-rep-tete">répéter ${saisieGr(ch, "n", I.n)} fois</div>
    <div class="be-corps${pal ? " be-corps-pal" : ""}"${pal ? "" : ` data-be="corps" data-chemin="${ch}"`}>${pal ? "" : blocsHTML(I.corps, ch, rendre, actif) + (I.corps.length ? "" : `<div class="be-vide">glisse des blocs ici</div>`)}</div><div class="be-rep-pied"></div></div>`;
}

// --- la fenêtre flottante : posée sur le jeu, déplaçable par sa barre de titre, repliable ; elle garde sa place
// (une place pour la fenêtre du programme, une autre pour la bourse du marchand)
const CLES_FLOTTANT = { programme: "crapaudViking.flottant", bourse: "crapaudViking.bourse" };
const lirePlaceFlottant = sorte => { try { return JSON.parse(localStorage.getItem(CLES_FLOTTANT[sorte]) || "null"); } catch (e) { return null; } };
let flottantFerme = false;      // fermée par l'élève (✕) : elle ne revient que par le bouton « Ouvrir »
let flottantSorte = "programme", flottantPos = lirePlaceFlottant(flottantSorte);
// au départ : le programme en haut à droite ; la bourse sur le ciel du jeu, pour laisser voir l'énoncé
function placeDepartFlottant() {
  if (flottantSorte !== "bourse") return { w: 400, x: null, y: 70 };
  const R = document.getElementById("cadreJeu").getBoundingClientRect(), w = Math.min(370, R.width - 16);
  return { w, x: R.right - w - 8, y: R.top + 8 };
}
function fenetreFlottante() {
  let f = document.getElementById("flottant");
  if (f) return f;
  f = document.createElement("div"); f.id = "flottant"; f.className = "flottant"; f.hidden = true;
  f.innerHTML = `<div class="fl-barre" data-fl="barre"><span class="fl-poignee">⠿</span><span class="fl-titre">Programme</span><button type="button" data-fl="replier" title="Replier">–</button><button type="button" data-fl="fermer" title="Fermer (le bouton sous l'énoncé la rouvre)" aria-label="Fermer la fenêtre">✕</button></div><div class="fl-corps"></div><div class="fl-taille" data-fl="taille" title="Agrandir ou réduire"></div>`;
  document.body.appendChild(f);
  placerFlottant(f);
  return f;
}
function placerFlottant(f) {
  const D = placeDepartFlottant();
  const w = Math.max(260, Math.min(flottantPos && flottantPos.w || D.w, innerWidth - 8)), x = flottantPos && flottantPos.x != null ? flottantPos.x : D.x != null ? D.x : innerWidth - w - 12, y = flottantPos && flottantPos.y != null ? flottantPos.y : D.y;
  if (flottantPos && flottantPos.h) f.style.height = Math.max(120, Math.min(flottantPos.h, innerHeight - 8)) + "px"; else f.style.height = "";
  const h = f.hidden ? 0 : f.offsetHeight;
  f.style.width = w + "px"; f.style.left = Math.max(4, Math.min(innerWidth - w - 4, x)) + "px"; f.style.top = Math.max(4, Math.min(innerHeight - Math.max(40, h) - 4, y)) + "px";
}
function majFlottant(html, titre, sorte = "programme") {
  if (sorte !== flottantSorte) { flottantSorte = sorte; flottantFerme = false; flottantPos = lirePlaceFlottant(sorte); const v = document.getElementById("flottant"); if (v) v.hidden = true; }
  const f = fenetreFlottante(), corps = f.querySelector(".fl-corps"), defile = corps.scrollTop;
  f.querySelector(".fl-titre").textContent = titre; corps.innerHTML = html; corps.scrollTop = defile;
  if (f.hidden && !flottantFerme) { f.hidden = false; placerFlottant(f); }
}
function cacherFlottant() { const f = document.getElementById("flottant"); if (f) f.hidden = true; }
setInterval(() => { if (!(editeurActif() || (typeof moduleEmbVoulu === "function" && moduleEmbVoulu())) || document.body.classList.contains("sans-nom") || guideOuvert()) cacherFlottant(); }, 300);
let flTenu = null;
document.addEventListener("pointerdown", e => {
  const f = document.getElementById("flottant"); if (!f || f.hidden) return;
  const R = f.getBoundingClientRect();
  if (e.target.closest('[data-fl="taille"]')) { flTenu = { taille: true, w0: R.width, h0: R.height, x0: e.clientX, y0: e.clientY }; e.preventDefault(); return; }
  const barre = e.target.closest('[data-fl="barre"]'); if (!barre || e.target.closest("button")) return;
  flTenu = { dx: e.clientX - R.left, dy: e.clientY - R.top }; e.preventDefault();
});
document.addEventListener("pointermove", e => {
  if (!flTenu) return; const f = document.getElementById("flottant"), R = f.getBoundingClientRect();
  if (flTenu.taille) flottantPos = { x: R.left, y: R.top, w: Math.max(260, flTenu.w0 + e.clientX - flTenu.x0), h: Math.max(120, flTenu.h0 + e.clientY - flTenu.y0) };
  else flottantPos = { ...(flottantPos || {}), x: e.clientX - flTenu.dx, y: e.clientY - flTenu.dy };
  placerFlottant(f);
});
document.addEventListener("pointerup", () => { if (flTenu) { flTenu = null; try { localStorage.setItem(CLES_FLOTTANT[flottantSorte], JSON.stringify(flottantPos)); } catch (e) { } } });
addEventListener("resize", () => { const f = document.getElementById("flottant"); if (f && !f.hidden) placerFlottant(f); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-fl]"); if (!b) return;
  const f = fenetreFlottante();
  if (b.dataset.fl === "replier") { f.classList.toggle("replie"); b.textContent = f.classList.contains("replie") ? "▢" : "–"; }
  else if (b.dataset.fl === "fermer") { flottantFerme = true; f.hidden = true; }
  else if (b.dataset.fl === "ouvrir") { const fermee = flottantFerme; flottantFerme = false; f.hidden = false; f.classList.remove("replie"); f.querySelector('[data-fl="replier"]').textContent = "–"; if (!fermee) flottantPos = null; placerFlottant(f); }      // fermée puis rouverte : à la même place ; déjà ouverte : ramenée à sa place de départ
});

// --- l'éditeur à blocs : glisser depuis la palette pour accrocher, glisser dans le programme pour déplacer,
// glisser hors du programme (ou sur la poubelle) pour décrocher ; un simple clic sur un bloc de la palette l'ajoute à la fin
let glisse = null;
function programmeVise(x, y) {
  const zones = [...document.querySelectorAll('[data-be="prog"], [data-be="corps"]')].filter(z => !(glisse && glisse.el.contains(z)) && z.offsetParent);
  let zone = null;
  for (const z of zones) { const R = z.getBoundingClientRect(), haut = z.dataset.be === "prog"; if (x >= R.left - (haut ? 10 : 0) && x <= R.right + (haut ? 10 : 0) && y >= R.top - (haut ? 10 : 2) && y <= R.bottom + (haut ? 30 : 2) && (!zone || zone.contains(z))) zone = z; }
  if (!zone) return null;
  const blocs = [...zone.children].filter(el => el.matches("[data-be-bloc]") && el !== (glisse && glisse.el));
  let rang = blocs.length; for (let k = 0; k < blocs.length; k++) { const r = blocs[k].getBoundingClientRect(); if (y < r.top + Math.min(r.height / 2, 12)) { rang = k; break; } }
  return { zone, chemin: zone.dataset.chemin || "", blocs, rang };
}
function marquerInsertion(V) {
  document.querySelectorAll(".be-insert").forEach(el => el.remove());
  if (!V) return;
  const barre = document.createElement("div"); barre.className = "be-insert";
  if (V.rang < V.blocs.length) V.blocs[V.rang].before(barre);
  else if (V.blocs.length) V.blocs[V.blocs.length - 1].after(barre);
  else { const ch = V.zone.querySelector(":scope > .be-chapeau"); if (ch) ch.after(barre); else V.zone.prepend(barre); }
}
document.addEventListener("pointerdown", e => {
  const el = e.target.closest("[data-be-bloc]"), Ed = editeurActif();
  if (!el || e.target.closest("button, input, select") || !Ed || Ed.verrou) return;
  e.preventDefault();
  if (document.activeElement && document.activeElement.matches("input.be-saisie")) document.activeElement.blur();
  const R = el.getBoundingClientRect();
  glisse = { el, source: el.dataset.beBloc, t: el.dataset.t, x0: e.clientX, y0: e.clientY, dx: e.clientX - R.left, dy: e.clientY - R.top, bouge: false, fantome: null };
});
document.addEventListener("pointermove", e => {
  if (!glisse) return;
  if (!glisse.bouge && Math.hypot(e.clientX - glisse.x0, e.clientY - glisse.y0) < 5) return;
  if (!glisse.bouge) {
    glisse.bouge = true;
    const f = glisse.el.cloneNode(true); f.classList.add("be-fantome"); f.style.width = glisse.el.getBoundingClientRect().width + "px"; document.body.appendChild(f); glisse.fantome = f;
    if (!glisse.source.startsWith("pal")) glisse.el.classList.add("be-parti");
  }
  glisse.fantome.style.left = (e.clientX - glisse.dx) + "px"; glisse.fantome.style.top = (e.clientY - glisse.dy) + "px";
  const V = programmeVise(e.clientX, e.clientY), poub = document.querySelector('[data-be="poubelle"]'), Rp = poub && poub.getBoundingClientRect();
  const surPoubelle = Rp && e.clientX >= Rp.left && e.clientX <= Rp.right && e.clientY >= Rp.top && e.clientY <= Rp.bottom;
  const dePalette = glisse.source.startsWith("pal");
  glisse.fantome.classList.toggle("be-supprime", !dePalette && (!V || surPoubelle));
  if (poub) poub.classList.toggle("vise", !!surPoubelle && !dePalette);
  marquerInsertion(surPoubelle ? null : V); glisse.cible = surPoubelle ? null : V;
});
document.addEventListener("pointerup", () => {
  if (!glisse) return;
  const G = glisse; glisse = null;
  if (G.fantome) G.fantome.remove(); marquerInsertion(null);
  const Ed = editeurActif(); if (!Ed) return;
  const dePalette = G.source.startsWith("pal");
  if (!G.bouge) { if (dePalette && compterBlocs(Ed.prog) < Ed.max) { Ed.prog.push(Ed.nouveau(G.t)); son("bois"); afficherQuestion(); } else if (dePalette) son("pion"); return; }
  const V = G.cible, cible = V ? listeDeZone(Ed.prog, V.chemin) : null;        // la liste visée, repérée avant de décrocher le bloc
  if (dePalette) { if (cible && compterBlocs(Ed.prog) < Ed.max) { cible.splice(V.rang, 0, Ed.nouveau(G.t)); son("bois"); } else if (cible) son("pion"); }
  else { const { liste, rang } = trouverListe(Ed.prog, G.source), [I] = liste.splice(rang, 1); if (cible) cible.splice(V.rang, 0, I); else son("pion"); }
  afficherQuestion();
});

// --- l'exécution : la limace suit le programme ; sa trace ne doit jamais quitter la gravure
function messageGr(s, ok) { const r = $("retour"); r.className = ok ? "aide" : "ko"; r.textContent = fr(s); P.msg = { s, ok }; }
function segCouvert([a, b], grav) { for (let k = 0; k <= 12; k++) { const p = [a[0] + (b[0] - a[0]) * k / 12, a[1] + (b[1] - a[1]) * k / 12]; if (!grav.some(s => distSeg(p, s) <= TOL_GR)) return false; } return true; }
const couvertes = (G, grav) => G.segs.filter(sg => segCouvert(sg, grav)).length;
function rateGr(P, msg) {
  const E = P.exec; E.phase = "rate"; E.t = 0; P.rate = { pos: [...E.pos], t: 0 };
  compterReponse(false); son("faux"); messageGr(msg, false); afficherQuestion();
}
function majGravure(P) {
  if (P.eclat > 0) P.eclat--;
  if (P.rate) P.rate.t++;
  if (P.sortie) { P.sortie++; if (P.sortie === 20) son("magie"); if (P.sortie === 90) plateauFranchi(); return; }
  bougerCrapaudGr(P);
  P.fondu = Math.max(0, P.fondu - .05);
  const E = P.exec; if (!E) return;
  const G = P.pierres[P.pierre];
  if (E.phase === "pause") {
    if (++E.t < 5) return; E.t = 0;
    if (E.i >= E.plat.length) {
      const c = couvertes(G, E.grav);
      if (c === G.segs.length) {
        E.phase = "fin"; E.t = 0; compterReponse(true); gardien.justes++; majCompteur(); P.faites.push(P.pierre); P.eclat = 40; son("rune");
        messageGr(`Bravo : ${G.nom} brille à nouveau ! ${G.sorte === "bouclier" ? `Pour faire le tour, la limace a tourné ${G.n} fois de ${nb(360 / G.n)}° : ${G.n} × ${nb(360 / G.n)}° = 360°, un tour complet.` : `Les ${G.n} rayons partagent le tour : 360° : ${G.n} = ${nb(360 / G.n)}°.`}`, true);
      } else {
        E.phase = "rate"; E.t = 0; compterReponse(false); son("faux");
        messageGr(G.sorte === "bouclier" ? `Le programme est fini, mais le bouclier n'est pas fermé : ${c} côté${c > 1 ? "s" : ""} gravé${c > 1 ? "s" : ""} sur ${G.n}.` : `Le programme est fini, mais il manque des rayons : ${c} gravé${c > 1 ? "s" : ""} sur ${G.n}.`, false);
      }
      afficherQuestion(); return;
    }
    const I = E.plat[E.i++].I; afficherQuestion();
    if (I.t === "av" || I.t === "re") { E.phase = "marche"; E.reste = I.n; E.sens = I.t === "av" ? 1 : -1; }
    else if (I.t === "d" || I.t === "g") { E.phase = "tourne"; E.t = 0; E.hDe = E.h; E.hA = E.h + (I.t === "d" ? I.a : -I.a); }
    else { E.phase = "stylo"; E.t = 0; E.stylo = I.t === "pos"; son(I.t === "pos" ? "pion" : "bois"); }
    return;
  }
  if (E.phase === "tourne") { E.t++; const u = Math.min(1, E.t / 7); E.h = E.hDe + (E.hA - E.hDe) * lisse(u); if (u >= 1) { E.h = E.hA; E.phase = "pause"; E.t = 0; } return; }
  if (E.phase === "stylo") { if (++E.t >= 6) { E.phase = "pause"; E.t = 0; } return; }
  if (E.phase === "marche") {
    const d = Math.min(.5, E.reste), [dx, dy] = cap(E.h), avant = E.pos;
    const apres = [avant[0] + dx * d * E.sens, avant[1] + dy * d * E.sens];
    E.pos = apres; E.reste -= d;
    if (E.stylo) {
      if (partie.image % 3 === 0) son("limace");
      const milieu = [(avant[0] + apres[0]) / 2, (avant[1] + apres[1]) / 2];
      if (!procheDe(apres, G.segs) || !procheDe(milieu, G.segs)) {
        const dansDisque = G.sorte === "soleil" && Math.hypot(...apres) < G.r - TOL_GR;
        rateGr(P, dansDisque ? "Oh non ! La limace barbouille le disque du soleil. Elle doit traverser le disque sans laisser de trace, puis laisser sa trace à partir du bord."
          : Math.hypot(...apres) > 6.2 ? "La limace est sortie de la gravure, jusqu'au bord de la pierre : le trait est trop long."
          : "La limace s'est égarée hors de la gravure : regarde où elle s'en écarte. La longueur ou l'angle n'est pas le bon.");
        E.grav.push([avant, apres]); return;
      }
      E.grav.push([avant, apres]);
    }
    if (E.reste <= 1e-9) { E.phase = "pause"; E.t = 0; }
    return;
  }
  if (E.phase === "fin") { if (++E.t >= 60) { P.exec.phase = "garde"; if (gardien.justes >= 3) { gardien.etat = "fini"; P.sortie = 1; } afficherQuestion(); } return; }
  if (E.phase === "rate") { if (++E.t >= 70) { P.exec = null; P.rate = null; if (parcours.points <= 0) finDePartie(); else afficherQuestion(); } }
}

// ============================================================
//  le décor : dehors, la nuit, sous les aurores ; la grande pierre à images ; la limace lumineuse et le crapaud
// ============================================================
// la limace, vue de dos sur la pierre : un corps luisant, deux cornes en avant ; elle laisse une trace fluorescente
function limace(x, y, h, t, luit, rampe) {
  const ond = rampe ? Math.sin(t / 3) * .25 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(h * Math.PI / 180); ctx.scale(1.4, 1.4);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(0, 0, .5, 0, 0, 9); g.addColorStop(0, `rgba(140,255,215,${luit ? .45 : .15})`); g.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g; rond(0, 0, 9);
  ctx.restore();
  // le corps : il s'allonge et se contracte en rampant
  const gc = ctx.createLinearGradient(0, -2, 0, 11); gc.addColorStop(0, luit ? "#b8ffe4" : "#6ac8aa"); gc.addColorStop(.35, luit ? "#5ad8b0" : "#3a9078"); gc.addColorStop(1, "rgba(20,70,58,.55)");          // la tête claire, la queue qui s'efface
  ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(3, -1.8, 3, 2, 2, 4.5); ctx.quadraticCurveTo(1.2, 8 + ond * 4, 0, 11 + ond * 6); ctx.quadraticCurveTo(-1.2, 8 + ond * 4, -2, 4.5); ctx.bezierCurveTo(-3, 2, -3, -1.8, 0, -2); ctx.fill();
  ctx.fillStyle = luit ? "rgba(200,255,235,.55)" : "rgba(200,255,235,.25)"; ovale(-.5, 1.6, .7, 2.2);           // le manteau qui luit
  for (let k = 0; k < 3; k++) trait([[-1.4, 3 + k * 1.4], [1.4, 3.3 + k * 1.4]], "rgba(10,40,30,.35)", .25);
  // les deux grandes cornes, avec leurs yeux au bout ; les deux petites, devant
  for (const sg of [-1, 1]) { const b = Math.sin(t / 9 + sg) * .4, ex = sg * (2 + b * .3); trait([[sg * .7, -1.6], [ex, -6]], luit ? "#7af0c8" : "#4aa88c", .6); ctx.fillStyle = "#f4fffa"; rond(ex, -6.1, .7); ctx.fillStyle = NOIR; rond(ex, -6.3, .32); trait([[sg * .6, -1.8], [sg * 1.1, -3]], "#4aa88c", .4); }
  ctx.restore();
}
function contourPierre() {          // une pierre à images, comme celles de Gotland : une grande tête ronde sur un pied
  ctx.beginPath(); ctx.moveTo(SC[0] - 54, 156); ctx.lineTo(SC[0] - 50, 128);
  ctx.arc(SC[0], SC[1], 72, Math.PI * .72, Math.PI * .28); ctx.lineTo(SC[0] + 54, 156); ctx.closePath();
}
function rainure(pts, a = 1) {      // une gravure usée : un creux sombre, un fil de lune sur le bord
  trait(pts.map(versEcran).map(([x, y]) => [x + .5, y + .6]), `rgba(190,215,255,${.16 * a})`, 1.6);
  trait(pts.map(versEcran), `rgba(8,10,20,${.5 * a})`, 1.8);
}
function fluo(segs, p, fort) {      // la trace de la limace : un vert d'aurore fluorescent
  ctx.save(); ctx.shadowColor = `rgba(140,255,215,${.95 * p})`; ctx.shadowBlur = (fort ? 7 : 4) * echelle;
  for (const sg of segs) trait(sg.map(versEcran), `rgba(140,255,215,${p})`, 1.7);
  ctx.restore();
  for (const sg of segs) trait(sg.map(versEcran), `rgba(225,255,245,${.6 * p})`, .5);
}
function decorGravure(P, t) {
  const fin = P.sortie ? Math.min(1, P.sortie / 60) : 0;
  const lieu = LIEUX_GR[Math.min(P.pierre, 2)];
  fjord("gravure-nuit-" + Math.min(P.pierre, 2), { moment: "nuit", horizon: 124, neige: .6, foret: true, graine: lieu.graine, cascades: lieu.cascades }, t, () => aurore(t, 4, 56, 1.2 + 1.6 * fin + .6 * P.eclat / 40));
  eauVivante(124, 140, t, "nuit"); brumeVivante(124, t, "nuit", .2);
  // la lande où se dresse la pierre
  ctx.fillStyle = degrade(138, 180, "#262a24", "#0e100d"); ctx.beginPath(); ctx.moveTo(0, 142); for (let x = 0; x <= L; x += 10) ctx.lineTo(x, 139 + Math.sin(x * .05) * 2 + bruit(x) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 50; k++) { ctx.fillStyle = bruit(k) < .5 ? "rgba(120,80,130,.45)" : "rgba(70,90,60,.5)"; rond(bruit(k + 2) * L, 146 + bruit(k + 6) * 30, .7); }
  // la pierre
  ctx.fillStyle = "rgba(0,0,0,.4)"; ovale(SC[0] + 6, 156, 64, 4);
  ctx.save(); contourPierre();
  const gp = ctx.createLinearGradient(SC[0] - 70, 10, SC[0] + 70, 156); gp.addColorStop(0, lieu.roche[0]); gp.addColorStop(.5, lieu.roche[1]); gp.addColorStop(1, lieu.roche[2]); ctx.fillStyle = gp; ctx.fill(); ctx.clip();
  for (let k = 0; k < 220; k++) { ctx.fillStyle = k % 3 ? "rgba(10,12,20,.2)" : "rgba(200,215,240,.1)"; rond(SC[0] - 72 + bruit(k + 7) * 144, 10 + bruit(k * 3 + 1) * 146, .3 + bruit(k) * .5); }
  for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? "rgba(120,140,110,.18)" : "rgba(80,110,90,.16)"; ovale(SC[0] - 60 + bruit(k * 5 + 2) * 120, 20 + bruit(k * 7 + 3) * 130, 3 + bruit(k) * 6, 1.4 + bruit(k + 1) * 2); }
  const lum = ctx.createLinearGradient(SC[0] - 72, 0, SC[0] + 72, 0); lum.addColorStop(0, "rgba(0,0,0,.2)"); lum.addColorStop(1, "rgba(160,200,255,.14)"); ctx.fillStyle = lum; ctx.fillRect(0, 0, L, H);
  // la bordure : un serpent d'entrelacs usé ; en bas, un drakkar presque effacé
  ctx.strokeStyle = "rgba(8,10,20,.45)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(SC[0], SC[1], 66, Math.PI * .74, Math.PI * .26); ctx.stroke();
  ctx.strokeStyle = "rgba(190,215,255,.12)"; ctx.lineWidth = .5; ctx.setLineDash([2, 2.4]); ctx.stroke(); ctx.setLineDash([]);
  trait([[SC[0] - 26, 140], [SC[0] - 20, 146], [SC[0] + 20, 146], [SC[0] + 26, 139]], "rgba(8,10,20,.4)", 1.2); trait([[SC[0], 146], [SC[0], 126]], "rgba(8,10,20,.35)", .9);
  poly([[SC[0] - 12, 128], [SC[0] + 12, 128], [SC[0] + 11, 142], [SC[0] - 11, 142]], "rgba(8,10,20,.15)");
  // la gravure à repasser
  const G = P.pierres[Math.min(P.pierre, 2)], fini = P.faites.includes(Math.min(P.pierre, 2)) || gardien.etat === "fini", E = P.exec;
  if (G.sorte === "soleil") { const [cx, cy] = versEcran([0, 0]); ctx.fillStyle = "rgba(8,10,20,.45)"; rond(cx, cy, G.r * U + 1); ctx.fillStyle = "#6a3040"; rond(cx, cy, G.r * U - .6); ctx.fillStyle = "rgba(255,170,200,.18)"; rond(cx - 3, cy - 3, G.r * U * .55); ctx.strokeStyle = "rgba(255,190,220,.25)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.arc(cx, cy, G.r * U - 2.4, 0, Math.PI * 2); ctx.stroke(); }
  for (const sg of G.segs) rainure(sg, fini ? .5 : 1);
  // les traits encore à repasser : des pointillés qui luisent et défilent, pour qu'on voie bien où la limace doit passer
  if (!fini) {
    const gr = E ? E.grav : [], p = .6 + .2 * Math.sin(t / 7);
    ctx.save(); ctx.setLineDash([1.6, 2.6]); ctx.lineDashOffset = -t * .25; ctx.shadowColor = "rgba(140,255,215,.8)"; ctx.shadowBlur = 2 * echelle;
    for (const sg of G.segs) if (!(E && segCouvert(sg, gr))) trait(sg.map(versEcran), `rgba(160,255,225,${p})`, .9);
    ctx.restore(); ctx.setLineDash([]);
  }
  // la trace de la limace (toute la gravure luit quand elle est finie)
  const grav = E ? E.grav : [];
  if (fini) fluo(G.segs, .85 + .15 * Math.sin(t / 8), true); else if (grav.length) fluo(P.rate ? grav.slice(0, -1) : grav, 1, false);
  if (P.rate && grav.length) { const sg = grav[grav.length - 1]; ctx.save(); ctx.shadowColor = "rgba(255,90,120,.9)"; ctx.shadowBlur = 4 * echelle; trait(sg.map(versEcran), "rgba(255,110,140,.95)", 1.7); ctx.restore(); }
  ctx.restore();
  // la limace : à son point de départ, ou qui suit le programme
  if (!fini && P.fondu < .5) {
    const pos = E ? E.pos : G.depart, h = E ? E.h : 0, [x, y] = versEcran(pos), [dx, dy] = cap(h), luit = E ? E.stylo : true;
    limace(x, y, h, t, luit, E && E.phase === "marche");
    // la flèche de direction, comme le lutin de Scratch
    const fl = (a, b) => [x + dx * a - dy * b, y + dy * a + dx * b], pulse = .85 + .15 * Math.sin(t / 6);
    trait([fl(11, 0), fl(19, 0)], "rgba(20,14,6,.75)", 2.4); poly([fl(24, 0), fl(17.5, -3.6), fl(17.5, 3.6)], "rgba(20,14,6,.75)");
    trait([fl(11, 0), fl(19, 0)], `rgba(255,215,110,${pulse})`, 1.3); poly([fl(23, 0), fl(18.2, -2.7), fl(18.2, 2.7)], `rgba(255,215,110,${pulse})`);
    if (P.rate) { const u = Math.min(1, P.rate.t / 10); ctx.fillStyle = `rgba(255,110,140,${.8 * (1 - u)})`; rond(x, y, 4 + 6 * u); }
  }
  if (P.eclat > 0) eclats(SC[0], SC[1], t, 16, 40);
  if (fin) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(SC[0], SC[1], 4, SC[0], SC[1], 90); g.addColorStop(0, `rgba(140,255,215,${.35 * fin})`); g.addColorStop(1, "rgba(140,255,215,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); ctx.restore(); }
  // le crapaud marche sur la lande, devant la pierre (pas sur son pied) ; son ombre au sol
  ctx.fillStyle = `rgba(0,0,0,${.45 - Math.min(.3, P.h / 80)})`; ovale(P.cx + HW / 2, SOL_GR + .6, 6.5 - Math.min(3, P.h / 10), 1.3);
  dessinerCrapaud({ x: P.cx, y: SOL_GR - HH - P.h, dir: P.dir, auSol: P.h <= 0, vx: P.vx, vy: P.vy, etat: "libre" }, t);
  // la nuit qui se referme entre deux pierres
  if (P.voile) { const V = VOILE_GR, a = P.voile < V.noir ? P.voile / V.noir : 1 - (P.voile - V.noir) / (V.fin - V.noir);
    ctx.fillStyle = `rgba(4,6,12,${Math.max(0, a)})`; ctx.fillRect(0, 0, L, H); }
}
