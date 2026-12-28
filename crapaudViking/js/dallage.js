// ============================================================
//  Le crapaud et le corbeau d'Odin — LE DALLAGE DU RÊVE (après les lueurs, avant le Bifröst)
//  Toujours dans le rêve, sous les aurores : un grand dallage apparaît au sol devant le crapaud, bordé de
//  dalles rouges. Combien de dalles rouges dans la bordure ? (n × m dalles : 2 × (n + m) − 4). Trois dallages.
//  Le crapaud se déplace comme dans tout le rêve (↑ avancer, ↓ reculer, ← → tourner) pour mieux compter.
//  Une erreur : on recommence le même dallage. À la fin, la porte de Heimdall surgit (comme à la fin des lueurs, avant).
// ============================================================
const DALLAGE_REVE = { T: .5, devant: .8, duree: 90 };      /* duree : en images (30 par seconde) pour allumer tout le dallage : 3 s, quel que soit le nombre de dalles */      // la taille d'une dalle (un peu plus qu'un bond) ; le dallage commence un peu devant le crapaud

// cinq étapes, sur le même carré pour les cinq, de côté 9, 11 ou 13 (le crapaud sur la dalle du centre) ;
// après une erreur, le dallage suivant prend un autre côté (sinon ce serait le même dallage) :
// 1) une croix simple (la rangée et la colonne du milieu) ; 2) la croix et les deux diagonales ;
// 3) une bordure de 2 ou 3 rangées ; 4) les dalles sous la diagonale (la diagonale est dorée) ; 5) la diagonale et le dessous
const MOTIFS_DAL = ["croix", "etoile", "bord", "diag", "diag2"];
const COTES_DAL = [9, 11, 13];
function nouveauDallageReve(k, P) {
  const motif = MOTIFS_DAL[k];
  if (!P.cote) P.cote = choisir(COTES_DAL);
  const n = P.cote, e = motif === "bord" ? choisir([2, 3]) : 0;
  return { n, m: n, e, motif, ox: P.px, oz: P.pz, cap: P.capC };      // centré sur le crapaud, aligné sur son orientation
}
// la couleur d'une dalle : "rouge" (à compter), "or" (la diagonale) ou "" (gris)
function couleurDalle(D, i, j) {
  const h = (D.n - 1) / 2;
  if (D.motif === "croix") return i === h || j === h ? "rouge" : "";
  if (D.motif === "etoile") return i === h || j === h || i === j || i + j === D.n - 1 ? "rouge" : "";      /* la croix et les deux diagonales */
  if (D.motif === "diag2") return j <= i ? "rouge" : "";      /* la diagonale et le dessous, tout en rouge */
  if (D.motif === "diag") return i === j ? "or" : j < i ? "rouge" : "";      /* sous la diagonale : du côté le plus proche de la caméra */
  return i < D.e || j < D.e || i >= D.n - D.e || j >= D.m - D.e ? "rouge" : "";
}
const rougesDallage = D => { let n = 0; for (let i = 0; i < D.n; i++) for (let j = 0; j < D.m; j++) if (couleurDalle(D, i, j) === "rouge") n++; return n; };
const QUESTION_DAL = { croix: "Combien y a-t-il de dalles rouges dans la croix ?", etoile: "Combien y a-t-il de dalles rouges dans la croix et les diagonales ?", diag: "Combien y a-t-il de dalles rouges sous la diagonale dorée ?", bord: "Combien y a-t-il de dalles rouges dans la bordure ?", diag2: "Combien y a-t-il de dalles rouges sur la diagonale et en dessous ?" };
// le dallage est préparé d'abord ; l'énigme n'apparaît qu'une fois toutes ses dalles allumées (voir majDallage)
function preparerDallage(P) { P.qPrete = qDallage(gardien.justes, P); P.attendQ = true; P.sn = null; P.morsure = 0; }      /* le serpent repart d'un coin */
function qDallage(k, P) {
  const D = nouveauDallageReve(k % 5, P); P.dallage = D; P.app = 1; P.allume = 0;
  D.rang = []; melanger([...Array(D.n * D.m).keys()]).forEach((c, r) => D.rang[c] = r);      /* les dalles s'allument une à une, au hasard, en 3 s en tout */
  return qMaths(`<div class="gros">${QUESTION_DAL[D.motif]}</div>`, rougesDallage(D), "Ce n'est pas le bon nombre de dalles rouges.", { lire: lireNombre });
}

// à l'horizon, tout autour : des portes de Heimdall côte à côte, à l'infini ; elles ont chacune leur direction fixe,
// et défilent quand le crapaud tourne (comme les aurores)
const PORTES_HORIZON = { n: 112, s: .2 };
function portesHorizon(P, t) {
  const FOC = 200, hz = NIVEAU_DALLAGE.yReve - FOC * HAUTEUR_CAM_REVE / 7.5, k = PORTES_HORIZON.s / PORTE_REVE.S;
  const e = gardien.etat; gardien.etat = "attend"; const P2 = { arcAff: 0, or: true };
  // à la fin, le crapaud marche droit devant : les autres portes s'effacent, celle de devant s'approche
  const fin = P.marche || P.fin || 0, effa = P.fin ? 1 : Math.min(1, fin / 40), gm = marcheFinale(P);
  let devant = -1, dMin = 9;
  for (let i = 0; i < PORTES_HORIZON.n; i++) {
    const az = i / PORTES_HORIZON.n * 2 * Math.PI, d = Math.atan2(Math.sin(az - P.cap), Math.cos(az - P.cap));
    if (Math.abs(d) < dMin) { dMin = Math.abs(d); devant = i; }
    if (Math.abs(d) > .7) continue;
    const x = 120 + FOC * Math.tan(d); if (x < -12 || x > L + 12) continue;
    if (fin && (effa >= 1 || Math.abs(d) < .01)) continue;      /* celle de devant est dessinée à part */
    ctx.save(); ctx.globalAlpha = 1 - effa; ctx.translate(x, hz + 1.5); ctx.scale(k, k); ctx.translate(-PORTE_REVE.x, -PORTE_REVE.base);
    porteReve(P2, t, false); porteReve(P2, t, true); ctx.restore();
  }
  if (P.marche && !P.fin) {      /* elle grandit comme un objet qui s'approche (taille ∝ 1 / distance), jusqu'à sa place devant le crapaud */
    const sF = 1 / ((1 / k) * (1 - gm) + gm), u = (sF - k) / (1 - k), yb = hz + 1.5 + (PORTE_REVE.base - 9 - hz - 1.5) * u;
    ctx.save(); ctx.translate(120, yb); ctx.scale(sF, sF); ctx.translate(-PORTE_REVE.x, -PORTE_REVE.base);
    porteReve(P2, t, false); porteReve(P2, t, true); ctx.restore();
  }
  gardien.etat = e;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(0, hz - 16, 0, hz + 4);      // une brume d'aurore qui les fond dans le lointain
  g.addColorStop(0, "rgba(110,190,255,0)"); g.addColorStop(1, "rgba(110,190,255,.12)"); ctx.fillStyle = g; ctx.fillRect(0, hz - 16, L, 20); ctx.restore();
}
// la marche finale : de 0 (début) à 1 (la porte est arrivée devant le crapaud), sur FIN_VALLEE.porte[0] images
const MARCHE_FIN = 120;      // la marche finale dure 4 s (120 images), puis la vallée prend le relais
const marcheFinale = P => { if (P.fin) return 1; const f = Math.min(1, (P.marche || 0) / MARCHE_FIN); return f * f * (3 - 2 * f); };
// le dallage, posé sur le sol du rêve (appelé par lacReve, sous le crapaud)
function solDallage(P, proj, t) {
  portesHorizon(P, t);
  const D = P.dallage; if (!D) return;
  const a = P.app * (P.marche || P.fin ? Math.max(0, 1 - ((P.marche || MARCHE_FIN) - 30) / 50) : 1); if (a <= 0) return;
  const T = DALLAGE_REVE.T, co = Math.cos(D.cap), si = Math.sin(D.cap), tour = 1;
  const W = (u, w) => proj(D.ox + u * co + w * si, D.oz - u * si + w * co);
  const rang = (i, j) => ((Math.atan2(j - (D.m - 1) / 2, i - (D.n - 1) / 2) / (2 * Math.PI) + 1.25) % 1) * tour;      // le tour de la bordure, pour la vague d'or
  ctx.save(); ctx.globalAlpha = a;
  for (let j = D.m - 1; j >= 0; j--) for (let i = 0; i < D.n; i++) {
    const u0 = (i - D.n / 2) * T, w0 = (j - D.m / 2) * T, c4 = [W(u0, w0), W(u0 + T, w0), W(u0 + T, w0 + T), W(u0, w0 + T)];
    if (c4.some(p => !p)) continue;
    const on = Math.min(1, (P.allume - D.rang[j * D.n + i] * (DALLAGE_REVE.duree / (P.dallage.n * P.dallage.m))) / 2); if (on <= 0) continue;      /* 3 s ÷ le nombre de dalles, entre deux dalles */
    const pts = c4.map(p => [p[0], p[1]]), v = bruit(i * 31 + j * 7 + D.n * 3);
    let c;
    const k = couleurDalle(D, i, j);
    if (k === "or") c = melange("#e8b83a", "#c9962a", v);
    else if (k === "rouge") { c = melange("#c03a30", "#8e2822", v); if (P.eclat > 0) { const u = Math.max(0, Math.min(1, (60 - P.eclat - rang(i, j) / tour * 30) / 8)); if (u > 0) c = melange(v < .5 ? "#c03a30" : "#8e2822", "#ffd860", u); } }
    else c = melange("#5a6680", "#424c64", v);
    ctx.save(); ctx.globalAlpha *= on; poly(pts, c);
    ctx.strokeStyle = "rgba(10,8,20,.75)"; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.stroke(); ctx.restore();
  }
  // un liseré de lumière du rêve autour du dallage
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(150,230,255,${.35 + .15 * Math.sin(t / 20)})`; ctx.lineWidth = .8; ctx.beginPath();
  const w1 = D.m * T / 2, u1 = D.n * T / 2, cs = [[-u1, -w1], [u1, -w1], [u1, w1], [-u1, w1]].map(([u, w]) => W(u, w));
  if (cs.every(Boolean)) { ctx.moveTo(cs[0][0], cs[0][1]); for (const p of cs.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  dessinerSerpent(P, proj, t);
}

// le serpent du rêve : il se promène lentement sur tout le dallage, de dalle en dalle, au hasard, sans jamais revenir en arrière (tout droit à 70 %) ;
// s'il atteint le crapaud, −1 point (puis il passe son chemin un moment)
const SERPENT_DAL = { garde: .7, vit: .014, long: 1.5, touche: .3, repit: 60 };
function caseMonde(D, i, j) {      // le centre de la dalle (i, j) → [x, z] dans le monde
  const T = DALLAGE_REVE.T, u = (i - (D.n - 1) / 2) * T, w = (j - (D.m - 1) / 2) * T, co = Math.cos(D.cap), si = Math.sin(D.cap);
  return [D.ox + u * co + w * si, D.oz - u * si + w * co];
}
function nouveauSerpent(D) {      // il part d'un coin, au hasard
  const i = choisir([0, D.n - 1]), j = choisir([0, D.m - 1]); return { i, j, ti: i, tj: j, f: 1, trace: [caseMonde(D, i, j)] };
}
const dallageAllume = P => P.dallage && P.allume >= DALLAGE_REVE.duree + 4;      // toutes les dalles sont là
function majSerpent(P) {
  const D = P.dallage; if (!D || P.marche || P.fin || !dallageAllume(P)) return;      /* le serpent n'arrive qu'une fois le dallage entier */
  const S = P.sn || (P.sn = nouveauSerpent(D));
  S.f += SERPENT_DAL.vit / DALLAGE_REVE.T;
  if (S.f >= 1) {      // arrivé sur une dalle : jamais de demi-tour ; tout droit à 70 %, sinon une des autres directions possibles
    S.i = S.ti; S.j = S.tj; S.f -= 1;
    const ok = ([a, b]) => S.i + a >= 0 && S.i + a < D.n && S.j + b >= 0 && S.j + b < D.m;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => ok(d) && !(S.di !== undefined && d[0] === -S.di && d[1] === -S.dj));
    const droit = S.di !== undefined && ok([S.di, S.dj]), autres = dirs.filter(([a, b]) => a !== S.di || b !== S.dj);
    /* en plein dallage : tout droit 70 %, chacune des deux autres 15 % ; le long d'un bord : 70 % / 30 % ; dans un coin : il tourne ;
       puis chaque direction qui le rapproche du crapaud pèse 3, les autres 2 (ratio 3:2), et on retire au sort */
    const base = d => !droit ? 1 : (d[0] === S.di && d[1] === S.dj ? SERPENT_DAL.garde : (1 - SERPENT_DAL.garde) / Math.max(1, autres.length));
    const ici = caseMonde(D, S.i, S.j), dist = ([x, z]) => Math.hypot(x - P.px, z - P.pz);
    const poids = dirs.map(d => base(d) * (dist(caseMonde(D, S.i + d[0], S.j + d[1])) < dist(ici) ? 3 : 2));
    // le crapaud est sur une dalle voisine (et pas derrière lui) : il y va 9 fois sur 10
    const proie = dirs.findIndex(d => dist(caseMonde(D, S.i + d[0], S.j + d[1])) < DALLAGE_REVE.T * .6);
    if (proie >= 0) { const p9 = poids.reduce((u, v, k) => u + (k === proie ? 0 : v), 0); poids.forEach((v, k) => poids[k] = k === proie ? (p9 ? 9 * p9 : 1) : v); }      /* 90 % / 10 % */
    let r = Math.random() * poids.reduce((u, v) => u + v, 0), c = 0; while (c < dirs.length - 1 && (r -= poids[c]) > 0) c++;
    const [a, b] = dirs[c];
    S.di = a; S.dj = b; S.ti = S.i + a; S.tj = S.j + b;
  }
  const A = caseMonde(D, S.i, S.j), B = caseMonde(D, S.ti, S.tj);
  const pos = [A[0] + (B[0] - A[0]) * S.f, A[1] + (B[1] - A[1]) * S.f];
  S.trace.unshift(pos); const nb = Math.round(SERPENT_DAL.long / SERPENT_DAL.vit); if (S.trace.length > nb) S.trace.length = nb;
  if (P.morsure > 0) P.morsure--;
  if (P.morsure > 0 || gardien.etat !== "questions") return;
  {      /* seule la tête compte : le corps ne mord pas */
    const [x, z] = S.trace[0];
    if (Math.hypot(x - P.px, z - P.pz) < SERPENT_DAL.touche) {
      P.morsure = SERPENT_DAL.repit; son("faux");
      parcours.points = Math.max(0, parcours.points - 1); eleve.points = parcours.points; sauverEleve(); majPoints(-1);
      const r = $("retour"); if (r && !suiteEnAttente) { r.className = "ko"; r.textContent = "🐍 Le serpent t'a rattrapé : −1 point !"; }
      if (parcours.points <= 0) apres(30, finDePartie);
      return;
    }
  }
}
function dessinerSerpent(P, proj, t) {
  const D = P.dallage; if (!D || P.marche || P.fin || !dallageAllume(P)) return; const al = Math.min(1, (P.allume - DALLAGE_REVE.duree - 4) / 15); if (al <= 0) return;
  const pts = [];
  if (!P.sn) return; for (let k = 0; k < P.sn.trace.length; k += 3) { const [x, z] = P.sn.trace[k]; pts.push(proj(x, z)); }
  ctx.save(); ctx.globalAlpha = al * (P.morsure > 0 && P.morsure % 8 < 4 ? .5 : 1);
  for (let k = pts.length - 1; k >= 0; k--) {      // de la queue à la tête
    const p = pts[k]; if (!p) continue; const f = 1 - k / pts.length, r = (2.2 + 3.6 * Math.min(1, f * 3)) * p[2], o = Math.sin(t / 5 - k * .9) * 2.6 * p[2];
    ctx.fillStyle = "rgba(0,0,0,.35)"; ovale(p[0] + o, p[1] + .6 * p[2], r * 1.1, r * .45);
    ctx.fillStyle = k % 3 === 0 ? "#e8b83a" : "#15121a"; ovale(p[0] + o, p[1] - r * .6, r, r * .8);      /* noir, avec des anneaux d'or */
    ctx.fillStyle = k % 3 === 0 ? "rgba(255,245,200,.55)" : "rgba(255,215,120,.22)"; ovale(p[0] + o - r * .25, p[1] - r * .9, r * .4, r * .25);
  }
  // la tête, tournée dans le sens où il glisse (vers l'avant de son corps, à l'écran)
  const h = pts[0], q = pts[Math.min(2, pts.length - 1)];
  if (h && q) { const r = 6.2 * h[2], o = Math.sin(t / 5) * 2.6 * h[2], dx = h[0] - q[0], dy = h[1] - q[1], ang = Math.hypot(dx, dy) > .05 ? Math.atan2(dy, dx) : 0;
    ctx.save(); ctx.translate(h[0] + o, h[1] - r * .7); ctx.rotate(ang);
    if (Math.sin(t / 4) > 0) { ctx.strokeStyle = "#e0303a"; ctx.lineWidth = .35 * h[2] + .2; ctx.beginPath(); ctx.moveTo(r * 1.1, 0); ctx.lineTo(r * 1.9, 0); ctx.lineTo(r * 2.2, -r * .25); ctx.moveTo(r * 1.9, 0); ctx.lineTo(r * 2.2, r * .25); ctx.stroke(); }      /* la langue fourchue, devant */
    ctx.fillStyle = "#15121a"; ovale(0, 0, r * 1.3, r * .85);
    ctx.fillStyle = "#e8b83a"; ovale(r * .2, 0, r * .9, r * .22);      /* une raie d'or sur la tête */
    ctx.fillStyle = "#ffd23a"; rond(r * .55, -r * .45, r * .25); rond(r * .55, r * .45, r * .25);      /* les yeux, vers l'avant */
    ctx.fillStyle = "#111"; rond(r * .62, -r * .45, r * .1); rond(r * .62, r * .45, r * .1);
    ctx.restore(); }
  ctx.restore();
}

function decorDallage(P, t) {
  ctx.fillStyle = "#0c0a16"; ctx.fillRect(0, 0, L, H);
  lacReve(P, t); voileReve(t);
  P_FIN = () => P.fin || 0;
  if (P.fin >= FIN_VALLEE.porte[0]) valleeQuiApparait(P, t);      // la porte de Heimdall, Yggdrasil, Asgard, puis l'arc-en-ciel
}

function majDallage(P) {
  P.t++; P.allume = (P.allume || 0) + 1; majSerpent(P);
  if (P.attendQ && dallageAllume(P)) { P.attendQ = false; if (!question && !suiteEnAttente && gardien.etat === "questions" && !partie.fin) poserQuestion(); }
  if (P.prochain > 0 && --P.prochain === 0 && gardien.etat === "questions") preparerDallage(P);      /* après la vague d'or, le dallage suivant */ if (P.eclat > 0) P.eclat--;
  // le crapaud se promène sur le dallage : un bond = une dalle (↑ en avant, ↓ en arrière), ← → un quart de tour
  P.cap += (P.capC - P.cap) * .2;
  if (P.pas) {
    const S = P.pas, B = 14; S.t++; const f = S.t / B, e = f * f * (3 - 2 * f);
    P.px = S.de[0] + (S.vers[0] - S.de[0]) * e; P.pz = S.de[1] + (S.vers[1] - S.de[1]) * e;
    P.vit = 1; P.av = S.av0 + f / 3;      /* le dessin du crapaud : un bond complet */
    if (S.t >= B) { P.pas = null; P.vit = 0; P.px = S.vers[0]; P.pz = S.vers[1]; }
  } else if (!P.marche && !P.fin && (touches.saut || touches.bas)) {
    const d = (touches.saut ? 1 : -1) * DALLAGE_REVE.T;
    P.pas = { t: 0, de: [P.px, P.pz], vers: [P.px + Math.sin(P.capC) * d, P.pz + Math.cos(P.capC) * d], av0: Math.ceil(P.av * 3) / 3 }; son("saut");
  }
  // la fin : la porte de Heimdall surgit devant le crapaud ; un bouton pour la franchir
  if (P.marche && !P.fin) {      /* le crapaud avance droit devant, bond après bond, vers la porte qui s'approche */
    P.marche++; P.pas = null; const av = P.av; P.vit = 1; P.av += 1 / 42; P.px += Math.sin(P.capC) * DALLAGE_REVE.T / 14; P.pz += Math.cos(P.capC) * DALLAGE_REVE.T / 14;
    if (Math.floor(P.av * 3) !== Math.floor(av * 3)) son("saut");
    if (P.marche >= MARCHE_FIN) { P.vit = 0; P.fin = FIN_VALLEE.porte[0]; }
  }
  if (P.fin) { if (P.fin < FIN_VALLEE.arc[1] || P.franchit) P.fin++; if (P.fin === FIN_VALLEE.arc[1] && !P.boutonMontre) { P.boutonMontre = true; afficherQuestion(); }
    P.sansCrapaud = P.fin >= FIN_VALLEE.porte[0];
    for (const [k, nom] of [[60, "magie"], [130, "rune"]]) if (P.fin === k) son(nom);
    if (P.fin === FIN_VALLEE.fin) plateauFranchi(); }
}
// les flèches font bouger le crapaud même quand la case de réponse est active (on peut se déplacer, puis écrire)
// ← → : un quart de tour (90°) à chaque appui ; ↑ ↓ : avancer, reculer tant qu'on appuie
document.addEventListener("keydown", e => {
  if (!niv || niv.sorte !== "dallage" || partie.fin || !e.key.startsWith("Arrow") || P.marche || P.fin) return;
  if ($("ecranJeu").classList.contains("visible")) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if (!e.repeat) { P.capC += (e.key === "ArrowRight" ? 1 : -1) * Math.PI / 2; son("pion"); } }
  else touches[CLAVIER[e.key]] = true;      /* tenu appuyé : un bond après l'autre */
  e.preventDefault(); e.stopPropagation();
}, true);

const NIVEAU_DALLAGE = {
  titre: "Un rêve", nom: "Le dallage du rêve", court: "Dallage", sorte: "dallage", get yReve() { return 100 + 34 * (niv && niv.sorte === "dallage" ? marcheFinale(P) : 0); }, chemin: true, sansVol: true,
  fixe: true, bonnes: 5, compteur: "Dallages :", muninn: null, delai: 60,
  touches: "↑ ↓ : un bond en avant, en arrière. ← → : un quart de tour. Écris le nombre, puis Entrée.",
  init: () => { HAUTEUR_CAM_REVE = 2.8; return ({ t: 0, plonge: true, erre: true, px: 0, pz: 0, cap: 0, capC: 0, vit: 0, av: 0, R: [], Rold: [], cibles: [], outils: {}, dallage: null, app: 1, eclat: 0, fin: 0, porteDeja: true, get arbreHorizon() { return { y: 134 - 200 * HAUTEUR_CAM_REVE / 7.5 + 1, f: .5 }; } }); },      /* la caméra part plutôt haute (2,8 sur une échelle de 1 à 4) : on voit mieux le dallage */
  demarrer: P => apres(40, () => preparerDallage(P)), sansEnchainer: true,
  /* une erreur : −3 points, et on passe tout de suite à un autre dallage, sans « Continuer » */
  question: (k, P) => P.qPrete, sansBlocage: true, pointFaux: 3,
  apresFaux: P => { P.cote = choisir(COTES_DAL.filter(c => c !== P.cote)); preparerDallage(P); },
  solReve: solDallage,
  reglages: P => P.marche || P.fin ? "" : `<div class="boite-reglages">${cameraReve()}</div>`,      /* la hauteur de la caméra, comme avec Loki */
  maj: majDallage,
  effetBon: P => { P.eclat = 60; son("rune"); P.prochain = 60; },
  finir: P => { P.marche = 1; },
  passer: P => { P.marche = 1; },
  bouton: P => P.fin >= FIN_VALLEE.arc[1] && !P.franchit ? { texte: "🌈 Franchir la porte de Heimdall (Entrée)", fn: () => { P.franchit = true; P.fin = FIN_VALLEE.franchir[0]; } } : null,
  attente: P => P.marche || P.fin ? "Voici Heimdall, le gardien du Bifröst, le pont arc-en-ciel qui mène chez les dieux. Il t'ouvre sa porte." : "Un dallage apparaît, gare au serpent !",
  aide: "Compte les dalles rouges. Tu peux te déplacer pour mieux voir, mais gare au serpent !",
  arrivee: "Les lueurs s'éteignent… Un dallage apparaît, gare au serpent !",
  transition: "Tu passes sous l'arche de Himinbjörg… et l'arc-en-ciel est là, sous tes pattes : le Bifröst, le pont des dieux ! Il monte vers le grand frêne Yggdrasil et, tout là-haut, au-dessus des nuages, brille une halle d'or : Asgard…"
};
