// ============================================================
//  LE PROLOGUE : Huginn, le corbeau d'Odin
//  Avant Birka, au bord du fjord, à l'aube. Le crapaud d'or n'a pas encore de casque.
//  Huginn arrive et se pose sur un rocher ; il se présente : quand le crapaud sera en danger, il viendra le sauver
//  avec une énigme. Il en pose une première : la récompense, c'est le casque, cadeau d'Odin, qu'il lui dépose sur la tête.
//  Le plateau compte comme une escale (la première).
// ============================================================
const IMG_HUGINN_POSE = new Image(); IMG_HUGINN_POSE.src = "img/huginn-pose.png?v=6";
const TAILLE_HUGINN = 52;      // son envergure en vol (la même que quand il emporte le crapaud) ; posé, il est à la même échelle
const PROLOGUE = { rocher: [168, 150], perche: [168, 126], vol: 90, don: { monte: 40, chute: 62, fin: 110 } };

// le rocher où Huginn se pose
function rocherHuginn(t) {
  const [x, b] = PROLOGUE.rocher;
  poly([[x - 17, b], [x - 15, b - 14], [x - 9, b - 24], [x - 1, b - 28], [x + 8, b - 25], [x + 14, b - 16], [x + 18, b]], "#4a4f5a");
  poly([[x - 9, b - 24], [x - 1, b - 28], [x + 8, b - 25], [x + 3, b - 22], [x - 4, b - 23]], "#5d6a4a");      /* un peu de mousse au sommet */
  poly([[x + 8, b - 25], [x + 14, b - 16], [x + 18, b], [x + 9, b], [x + 7, b - 14]], "rgba(0,0,0,.22)");
  ctx.fillStyle = "rgba(255,255,255,.08)"; ovale(x - 8, b - 14, 4, 6, .3);
}
// Huginn : il arrive en volant, se pose, puis vole jusqu'au crapaud pour lui donner le casque, et revient
function huginnPrologue(P, t) {
  const [px, py] = PROLOGUE.perche, D = PROLOGUE.don;
  const tete = () => [heros.x + HW / 2 + 1.2 * heros.dir, heros.y + HH - 7.9];      // le haut de la tête du crapaud
  if (P.vol < PROLOGUE.vol) {      /* l'arrivée, depuis le haut à droite */
    const u = lisse(P.vol / PROLOGUE.vol), x = 262 + (px - 262) * u, y = 10 + (py - 10) * u - Math.sin(u * Math.PI) * 12;
    huginnEnVol(x, y, TAILLE_HUGINN, t, -1); return;
  }
  if (P.don > 0 && P.don < D.fin) {
    const [hx, hy] = tete(), aller = Math.min(1, P.don / D.monte), retour = Math.max(0, (P.don - D.chute) / (D.fin - D.chute));
    const cx = hx + 2, cy = hy - 26;
    /* il lâche le casque, puis descend saisir le crapaud dans ses serres, pour l'emporter vers Birka (sans repartir) */
    const prise = [heros.x + HW / 2, heros.y - 1];
    const x = retour ? cx + (prise[0] - cx) * lisse(retour) : px + (cx - px) * lisse(aller), y = retour ? cy + (prise[1] - cy) * lisse(retour) : py + (cy - py) * lisse(aller) - Math.sin(aller * Math.PI) * 14;
    huginnEnVol(x, y, TAILLE_HUGINN, t, -1);
    if (P.don < D.monte) casqueViking(x, y + 2, 3);      /* il tient le casque dans ses serres */
    return;
  }
  if (P.don >= D.fin) { if (!partie.transport) huginnEnVol(heros.x + HW / 2, heros.y - 1, TAILLE_HUGINN, t, -1); return; }      /* il tient le crapaud : le transport (moteur) prend le relais */
  // posé : l'image de Huginn posé (img/huginn-pose.png, détourée de la planche « Huginn, le corbeau d'Odin », pose 1 de profil) ;
  // tant qu'elle manque, il reste en vol sur place au-dessus du rocher, avec la belle image en vol (pas le corbeau dessiné)
  const I = IMG_HUGINN_POSE;
  if (I.complete && I.naturalWidth) { const h = hauteurHuginnPose(), w = h * I.naturalWidth / I.naturalHeight; ctx.drawImage(I, px - w * .36, py - h * .83, w, h); return; }      /* tourné vers la gauche, vers le crapaud ; pattes en (0,36 ; 0,83) de l'image (la queue descend plus bas) */
  huginnEnVol(px + Math.sin(t / 40) * 3, py - 6 + Math.sin(t / 13) * 2, TAILLE_HUGINN, t, -1);
}
// le casque : il tombe des serres de Huginn sur la tête du crapaud, puis brille un instant
function casquePrologue(P, t) {
  const D = PROLOGUE.don; if (!(P.don >= D.monte && P.don < D.chute)) return;
  const hx = heros.x + HW / 2 + 1.2 * heros.dir, hy = heros.y + HH - 7.9, u = (P.don - D.monte) / (D.chute - D.monte);
  casqueViking(hx + 2 * (1 - u), hy - 24 * (1 - u * u), 3);
}
function eclatCasque(P, t) {
  const D = PROLOGUE.don, k = P.don - D.chute; if (!(P.don && k >= 0 && k < 45)) return;
  const hx = heros.x + HW / 2 + 1.2 * heros.dir, hy = heros.y + HH - 9, a = 1 - k / 45;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14); g.addColorStop(0, `rgba(255,226,140,${.6 * a})`); g.addColorStop(1, "rgba(255,200,90,0)"); ctx.fillStyle = g; rond(hx, hy, 14);
  for (let j = 0; j < 10; j++) { const an = j / 10 * Math.PI * 2 + t / 20, r = 4 + k * .35; ctx.fillStyle = `rgba(255,240,190,${a})`; rond(hx + Math.cos(an) * r, hy + Math.sin(an) * r * .7, .5); }
  ctx.restore();
}

function decorPrologue(P, t) {
  fjord("prologue-birka", { moment: "aube", horizon: 122, neige: .7, foret: true, graine: 3 }, t);      /* le même fjord que Birka, avant l'hiver, à l'aube */
  rayons(t, "aube", .05); eauVivante(122, 150, t, "aube"); brumeVivante(122, t, "aube", .2);
  ctx.fillStyle = degrade(150, 180, "#5e6e3a", "#3a3020"); ctx.fillRect(0, 150, 240, 30);      /* la rive herbeuse, comme à Birka : pas encore de neige */
  ctx.fillStyle = "#6f8244"; ctx.fillRect(0, 150, 240, 2);
  for (let k = 0; k < 40; k++) { const x = bruit(k + 40) * 240, y = 151 + bruit(k + 44) * 3; trait([[x, y + 2], [x + (bruit(k + 47) - .5) * 2, y - 1.5]], "#7f9450", .6); }
  for (let k = 0; k < 24; k++) { ctx.fillStyle = "rgba(230,200,140,.35)"; ctx.fillRect(bruit(k + 60) * 240, 156 + bruit(k + 64) * 22, 2, .6); }
  rocherHuginn(t);
  huginnPrologue(P, t);
}
function devantPrologue(P, t) { casquePrologue(P, t); eclatCasque(P, t); }

function qPrologue(P) {
  const e = nouvelleEnigme();
  return qMaths(`<div>« Croâ ! Je suis Huginn, la Pensée d'Odin. Quand tu seras en danger, appelle-moi : je viendrai te sauver avec une énigme. Voici la première. Réussis-la, et tu auras un cadeau d'Odin. »</div><div class="gros">${e.texte}</div>`,
    e.r, "Ce n'est pas ça. Huginn t'en pose une autre.", { lire: lireNombre });
}

const NIVEAU_PROLOGUE = {
  titre: "Escale 1", nom: "Le corbeau d'Odin", court: "Huginn", sorte: "prologue", priseSurPlace: true,      /* à la fin, Huginn emporte le crapaud jusqu'à Birka */
  touches: "← → : marcher. Espace ou ↑ : sauter. Écris le nombre, puis Entrée.",
  depart: [10, 140], blocs: [[0, 150, 240, 30]],
  zone: { x: 138, y: 134, w: 12, h: 16 }, zonePrete: P => P.vol >= PROLOGUE.vol, qui: () => "Huginn",
  bonnes: 1, muninn: null,
  init: () => { heros.casque = false; return { vol: 0, don: 0 }; },      /* pas encore de casque */
  maj: P => {
    if (P.vol < PROLOGUE.vol && ++P.vol === PROLOGUE.vol) son("chouette");
    if (P.don > 0 && P.don < PROLOGUE.don.fin) { P.don++; if (P.don === PROLOGUE.don.chute) { heros.casque = true; son("rune"); afficherQuestion(); } if (P.don === PROLOGUE.don.fin) plateauFranchi(); }
  },
  question: (k, P) => qPrologue(P),
  effetBon: P => { P.don = 1; son("chouette"); },
  passer: P => { P.vol = PROLOGUE.vol; P.don = PROLOGUE.don.fin - 1; heros.casque = true; },      /* mode test : à la prochaine image, Huginn s'envole avec le crapaud */
  dessinerDevant: devantPrologue,
  aide: "Va voir le corbeau, sur le rocher.",
  attente: P => gardien.etat === "fini" ? (P.don < PROLOGUE.don.chute ? "Huginn t'apporte le cadeau d'Odin…" : "Le casque d'Odin ! Te voilà un vrai crapaud viking. Huginn t'emporte jusqu'à Birka.")
    : P.vol < PROLOGUE.vol ? "Un battement d'ailes noires…" : "Un grand corbeau s'est posé sur le rocher. Va le voir !",
  transition: "Huginn t'emporte dans les airs et te dépose à Birka, sur le chantier du Grand Serpent."
};
