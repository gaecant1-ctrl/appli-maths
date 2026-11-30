// ============================================================
//  LES CHEMINS — de petites déambulations entre deux escales. Trois bornes de pierre portent la tête de Mímir, le gardien
//  du puits de la sagesse : à l'approche, ses yeux s'allument ; il barre la route et fait réciter le cours
//  le long du chemin ; il barre la route et fait réciter le cours (QCM rapides) qui prépare l'escale suivante.
//  Juste : il s'envole jusqu'au poteau suivant. Faux : la phrase de cours juste s'affiche, puis une autre question.
// ============================================================
const POTEAUX = [72, 132, 192];
const qc = (html, juste, faux, cours) => () => qChoix("maths", html, [juste, ...faux], cours);
const COURS = {
  angles: [
    qc("Un tour complet mesure…", "360°", ["180°", "100°", "90°"], "Un tour complet mesure 360°."),
    qc("Un angle droit mesure…", "90°", ["100°", "45°", "180°"], "Un angle droit mesure 90° : c'est un quart de tour."),
    qc("Un demi-tour mesure…", "180°", ["90°", "360°", "100°"], "Un demi-tour mesure 180° : la moitié de 360°."),
    qc("Le rayon d'un cercle, c'est…", "un segment qui joint le centre à un point du cercle", ["un segment qui joint deux points du cercle en passant par le centre", "la longueur du tour du cercle", "une droite qui touche le cercle en un seul point"], "Un rayon joint le centre à un point du cercle. Celui qui traverse le cercle en passant par le centre, c'est le diamètre."),
    qc("Un cercle a un rayon de 5 cm. Son diamètre mesure…", "10 cm", ["2,5 cm", "5 cm", "15 cm"], "Le diamètre mesure le double du rayon : 2 × 5 cm = 10 cm."),
    qc("Tous les points d'un cercle sont…", "à la même distance du centre", ["alignés", "à la même distance les uns des autres", "sur un même diamètre"], "Un cercle, c'est l'ensemble des points situés à la même distance du centre : cette distance, c'est le rayon."),
    qc("Un angle aigu mesure…", "moins de 90°", ["plus de 90°", "exactement 90°", "exactement 180°"], "Un angle aigu est plus petit qu'un angle droit : il mesure moins de 90°."),
    qc("Un angle obtus mesure…", "entre 90° et 180°", ["moins de 90°", "exactement 90°", "plus de 180°"], "Un angle obtus est plus grand qu'un angle droit et plus petit qu'un angle plat : entre 90° et 180°."),
    qc("On partage un tour complet en 6 angles égaux. Chacun mesure…", "60°", ["6°", "36°", "30°"], "360° : 6 = 60°."),
    qc("On partage un tour complet en 10 angles égaux. Chacun mesure…", "36°", ["10°", "60°", "3,6°"], "360° : 10 = 36°."),
    qc("Un polygone régulier, c'est un polygone…", "dont tous les côtés ont la même longueur et tous les angles la même mesure", ["qui a 4 côtés", "dont tous les angles sont droits", "qui a des côtés parallèles"], "Un polygone régulier a tous ses côtés de même longueur et tous ses angles de même mesure (le triangle équilatéral, le carré…)."),
    qc("Pour mesurer un angle, on utilise…", "un rapporteur", ["une règle graduée", "un compas", "une équerre"], "On mesure un angle avec un rapporteur ; l'équerre sert seulement à vérifier ou tracer un angle droit.")
  ],
  decimaux: [
    qc("Dans 3,47, le chiffre des dixièmes est…", "4", ["7", "3", "47"], "Le premier chiffre après la virgule est celui des dixièmes : dans 3,47, c'est 4 (et 7 est le chiffre des centièmes)."),
    qc("Un centième, c'est…", "1/100", ["1/10", "100", "0,1"], "Un centième, c'est 1/100 = 0,01 : l'unité partagée en 100."),
    qc("0,5 est égal à…", "5/10", ["5/100", "1/5", "0,05"], "0,5, c'est 5 dixièmes : 5/10 (la moitié de 1)."),
    qc("Quel est le plus grand nombre ?", "2,7", ["2,65", "2,07", "ils sont égaux"], "On compare chiffre par chiffre : même unité 2, puis les dixièmes : 7 > 6 > 0. Donc 2,7 est le plus grand (2,7 = 2,70)."),
    qc("Que peut-on dire de 3,40 et 3,4 ?", "ils sont égaux", ["3,40 est plus grand", "3,4 est plus grand", "on ne peut pas savoir"], "Un zéro à la fin de la partie décimale ne change rien : 3,40 = 3,4 (4 dixièmes = 40 centièmes)."),
    qc("Une unité, c'est…", "10 dixièmes", ["100 dixièmes", "10 centièmes", "1 000 centièmes"], "1 = 10 dixièmes = 100 centièmes = 1 000 millièmes."),
    qc("0,07 se lit…", "sept centièmes", ["sept dixièmes", "sept millièmes", "soixante-dix"], "0,07 : le 7 est au rang des centièmes, on lit « sept centièmes »."),
    qc("Pour comparer 5,38 et 5,4, on regarde d'abord…", "les dixièmes, car les parties entières sont égales", ["le nombre de chiffres après la virgule", "le dernier chiffre", "le chiffre des centièmes"], "Même partie entière : on compare les dixièmes. 3 < 4, donc 5,38 < 5,4 (même si 38 > 4)."),
    qc("Quel nombre est compris entre 1,2 et 1,3 ?", "1,25", ["1,4", "1,03", "12,5"], "1,2 = 1,20 et 1,3 = 1,30 : 1,25 est entre les deux."),
    qc("12 dixièmes, c'est…", "1,2", ["0,12", "12", "120"], "10 dixièmes font 1 unité : 12 dixièmes = 1 unité et 2 dixièmes = 1,2.")
  ],
  diviseurs: [
    qc("Un nombre est divisible par 2 quand…", "son chiffre des unités est 0, 2, 4, 6 ou 8", ["la somme de ses chiffres est paire", "il se termine par 5", "il a deux chiffres"], "Un nombre est divisible par 2 (pair) si son chiffre des unités est 0, 2, 4, 6 ou 8."),
    qc("Un nombre est divisible par 5 quand…", "son chiffre des unités est 0 ou 5", ["la somme de ses chiffres vaut 5", "il est impair", "son chiffre des dizaines est 5"], "Divisible par 5 : le chiffre des unités est 0 ou 5."),
    qc("Un nombre est divisible par 3 quand…", "la somme de ses chiffres est divisible par 3", ["il se termine par 3", "il est impair", "il a trois chiffres"], "Divisible par 3 : la somme de ses chiffres est divisible par 3 (pour 141 : 1 + 4 + 1 = 6)."),
    qc("Un nombre est divisible par 9 quand…", "la somme de ses chiffres est divisible par 9", ["il se termine par 9", "il est divisible par 3", "il est plus grand que 9"], "Divisible par 9 : la somme de ses chiffres est divisible par 9 (pour 315 : 3 + 1 + 5 = 9)."),
    qc("Un nombre est divisible par 10 quand…", "son chiffre des unités est 0", ["il a deux chiffres", "il est pair", "la somme de ses chiffres vaut 10"], "Divisible par 10 : le chiffre des unités est 0."),
    qc("24 est un multiple de…", "6", ["5", "9", "7"], "24 = 6 × 4 : 24 est un multiple de 6, et 6 est un diviseur de 24."),
    qc("7 est un diviseur de…", "35", ["27", "17", "47"], "35 = 7 × 5 : 7 divise 35."),
    qc("Dans la division de 17 par 5 : 17 = 5 × 3 + 2. Le reste est…", "2", ["3", "5", "17"], "17 = 5 × 3 + 2 : le quotient est 3 et le reste est 2 (le reste est toujours plus petit que le diviseur)."),
    qc("« a est un multiple de b » veut dire…", "a est dans la table de b", ["b est dans la table de a", "a est plus petit que b", "a + b est pair"], "a est un multiple de b quand a = b × (un nombre entier) : par exemple 12 = 3 × 4, donc 12 est un multiple de 3."),
    qc("Lequel de ces nombres est divisible par 3 ?", "111", ["101", "25", "13"], "1 + 1 + 1 = 3, divisible par 3 : 111 = 3 × 37.")
  ],
  priorites: [
    qc("Dans un calcul sans parenthèses, on effectue d'abord…", "les multiplications et les divisions", ["les additions et les soustractions", "tout de gauche à droite, dans l'ordre", "le plus grand nombre"], "Sans parenthèses, la multiplication et la division passent avant l'addition et la soustraction."),
    qc("Dans un calcul avec des parenthèses, on commence par…", "ce qui est entre parenthèses", ["les multiplications", "la fin du calcul", "les additions"], "On calcule d'abord ce qui est entre parenthèses."),
    qc("2 + 3 × 4 = …", "14", ["20", "9", "24"], "La multiplication d'abord : 3 × 4 = 12, puis 2 + 12 = 14."),
    qc("(2 + 3) × 4 = …", "20", ["14", "9", "24"], "Les parenthèses d'abord : 2 + 3 = 5, puis 5 × 4 = 20."),
    qc("10 − 4 + 2 = …", "8", ["4", "12", "6"], "Que des additions et soustractions : on calcule de gauche à droite. 10 − 4 = 6, puis 6 + 2 = 8."),
    qc("20 : 4 × 5 = …", "25", ["1", "100", "9"], "Que des multiplications et divisions : de gauche à droite. 20 : 4 = 5, puis 5 × 5 = 25."),
    qc("Le carré de 7, c'est…", "49", ["14", "77", "7"], "Le carré de 7, c'est 7 × 7 = 49 (et non 7 × 2)."),
    qc("12 − 2 × 5 = …", "2", ["50", "10", "0"], "La multiplication d'abord : 2 × 5 = 10, puis 12 − 10 = 2."),
    qc("Pour calculer 25 × 7 × 4 astucieusement, on calcule d'abord…", "25 × 4 = 100", ["25 × 7", "7 × 4 = 28", "25 + 4"], "Dans un produit, on peut changer l'ordre : 25 × 4 = 100, puis 100 × 7 = 700."),
    qc("3 + 6 : 3 = …", "5", ["3", "9", "1"], "La division d'abord : 6 : 3 = 2, puis 3 + 2 = 5.")
  ]
};
// un chemin : son décor, son thème de cours, ce qu'on lit en arrivant
function chemin({ nom, theme, cle, moment, neige = .6, graine = 1, aurore: av = false, arrivee }) {
  return {
    titre: "Sur le chemin", nom, court: "Chemin", sorte: "chemin", chemin: true, decor: { cle, moment, neige, graine, aurore: av },
    depart: [4, 140], blocs: [[0, 150, 240, 30]], sortie: { cx: 232, sol: 150, r: 7 },
    bonnes: 3, compteur: "Leçons récitées :", muninn: null, sansEnchainer: true, delai: 0, arrivee,
    qui: () => "Mímir, le gardien du savoir",
    init: () => ({ file: melanger([...COURS[theme].keys()]), n: 0, vol: null, poteauAff: 0, eclat: 0, parti: 0 }),
    question: (k, P) => COURS[theme][P.file[P.n++ % P.file.length]](),
    obstacles: (P, o) => { if (gardien.justes < 3) o.push({ x: POTEAUX[gardien.justes] - 3, y: 0, w: 6, h: 150 }); },
    apresMouvement: P => {
      const j = gardien.justes;
      if (j < 3 && !question && !suiteEnAttente && !P.vol && heros.auSol && heros.x + HW >= POTEAUX[j] - 6) poserQuestion();
    },
    maj: P => {
      if (P.eclat > 0) P.eclat--;
      if (P.vol && ++P.vol.t >= 34) { P.vol = null; afficherQuestion(); }
      if (gardien.etat === "fini") P.parti++;
    },
    effetBon: (P, k) => { P.eclat = 24; son("rune"); P.vol = { de: k - 1, t: 0 }; },
    attente: P => gardien.etat === "fini" ? "Les têtes de Mímir referment les yeux : « Tu n'as rien oublié. » Le chemin est libre : continue vers la lumière, à droite."
      : gardien.justes === 0 && !P.vol ? "Au bord du chemin, trois bornes de pierre portent la tête de Mímir, le gardien du puits de la sagesse. Il ne laisse passer que ceux qui savent leur leçon : approche de la première."
      : "Plus loin, une autre tête de Mímir ouvre les yeux : avance jusqu'à elle.",
    aide: "← → pour marcher. Trois bornes de pierre portent la tête de Mímir, le gardien du puits de la sagesse : quand tu arrives près de celle dont les yeux brillent, elle te pose une question de cours. Choisis la bonne réponse (clic ou touches 1 à 4). Si tu te trompes, lis bien la phrase de cours : Mímir pose une autre question."
  };
}
// les chemins, et l'escale devant laquelle chacun se place
const CHEMINS = [
  { avant: "gravure", c: chemin({ nom: "La lande aux poteaux", theme: "angles", cle: "chemin-lande", moment: "nuit", neige: .5, graine: 21, aurore: true,
    arrivee: "La caverne traverse la montagne et débouche sur une lande, sous les aurores. Au bord du chemin, des têtes de pierre ouvrent les yeux…" }),
    suite: "Au bout de la lande, une grande pierre à images se dresse : ses gravures sont presque effacées… mais une petite limace lumineuse rampe déjà sur la pierre." },
  { avant: "grotte", c: chemin({ nom: "Le sentier du torrent", theme: "decimaux", cle: "chemin-torrent", moment: "hiver", neige: .9, graine: 22,
    arrivee: "Huginn te dépose au pied de la montagne. Un sentier monte le long du torrent gelé, bordé de bornes sculptées : les têtes de Mímir. Plus tu montes, plus il fait froid…" }),
    suite: "En haut du torrent, le soir tombe. Une cascade gelée cache l'entrée d'une grotte de glace : ses stalactites portent d'étranges nombres gravés…" },
  { avant: "raid", c: chemin({ nom: "La piste des traîneaux", theme: "diviseurs", cle: "chemin-piste", moment: "jour", neige: .9, graine: 23,
    arrivee: "À l'aube, la tempête est passée. Tu redescends de la montagne par une piste de traîneaux qui serpente jusqu'au fjord ; les têtes de Mímir guettent au bord du chemin." }),
    suite: "La nuit tombe vite, en hiver. Au bout de la piste, on arrive au bord du fjord : on y prépare un voyage. Sur la grève, sur sa grande dalle de pierre, Tyr cherche un chef de raid pour mener son drakkar…" },
  { avant: "bifrost", c: chemin({ nom: "Le chemin des étoiles", theme: "priorites", cle: "chemin-etoiles", moment: "nuit", neige: .7, graine: 24, aurore: true,
    arrivee: "Partie gagnée ! Tyr te salue de sa main gauche : « Tu es digne d'Asgard, petit crapaud. » Tu quittes la grève, dans la nuit : sur le chemin, les têtes de Mímir t'attendent une dernière fois." }),
    suite: "Au bout du chemin, sous les aurores, un pont de lumière monte vers le ciel : le Bifröst, la route d'Asgard…" }
];
// le décor : le fjord, un chemin de neige, trois bornes de pierre à tête de Mímir ; celle où l'on va a les yeux allumés
function poteau(x, base, t, k, etat) {        // etat : 0 endormie, 1 éveillée (yeux qui brillent), 2 leçon récitée
  ctx.save(); ctx.translate(x, base); ctx.scale(1.45, 1.45); ctx.translate(-x, -base);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(x + 2, base + .5, 6, 1.3);
  // la borne de pierre, gravée d'une rune qui s'allume quand la leçon est récitée
  const gb = ctx.createLinearGradient(x - 4, 0, x + 4, 0); gb.addColorStop(0, "#5a5e66"); gb.addColorStop(.5, "#8a8e94"); gb.addColorStop(1, "#4a4e56");
  ctx.fillStyle = gb; ctx.beginPath(); ctx.moveTo(x - 4.4, base); ctx.lineTo(x - 3.6, base - 15); ctx.lineTo(x + 3.6, base - 15); ctx.lineTo(x + 4.4, base); ctx.closePath(); ctx.fill();
  const i = [3, 7, 12][k];
  if (etat === 2) { ctx.save(); ctx.shadowColor = "rgba(255,215,120,.95)"; ctx.shadowBlur = 4 * echelle; rune(i, x - 1.5, base - 12, 6, `rgba(255,215,120,${.8 + .2 * Math.sin(t / 8 + k)})`, .7); ctx.restore(); }
  else rune(i, x - 1.5, base - 12, 6, "rgba(30,30,36,.7)", .7);
  // la tête de Mímir : une tête de pierre barbue, posée sur la borne
  const hy = base - 22, ga = ctx.createRadialGradient(x - 1.5, hy - 2, .5, x, hy, 8); ga.addColorStop(0, "#a4a8ac"); ga.addColorStop(1, "#5e6268");
  ctx.fillStyle = ga; ovale(x, hy, 5.2, 6.4);
  ctx.fillStyle = "#6e7278"; ctx.beginPath(); ctx.moveTo(x - 4.6, hy + 1); ctx.quadraticCurveTo(x - 3.6, hy + 9, x, hy + 10); ctx.quadraticCurveTo(x + 3.6, hy + 9, x + 4.6, hy + 1); ctx.closePath(); ctx.fill();
  for (let j = -2; j <= 2; j++) trait([[x + j * 1.3, hy + 3], [x + j * 1.5, hy + 8.4 - Math.abs(j) * .6]], "rgba(40,42,48,.5)", .35);
  trait([[x - 3.4, hy - 2.6], [x - .8, hy - 2]], "rgba(40,42,48,.7)", .6); trait([[x + .8, hy - 2], [x + 3.4, hy - 2.6]], "rgba(40,42,48,.7)", .6);
  ctx.fillStyle = "rgba(40,42,48,.5)"; ovale(x, hy + .4, .8, 1.6);
  // les yeux : fermés, allumés (bleu-vert, la sagesse du puits), ou dorés une fois la leçon récitée
  if (etat === 0) { trait([[x - 2.8, hy - 1], [x - 1, hy - 1]], "#2a2c32", .5); trait([[x + 1, hy - 1], [x + 2.8, hy - 1]], "#2a2c32", .5); }
  else { const c = etat === 1 ? "140,255,215" : "255,215,120", p = etat === 1 ? .75 + .25 * Math.sin(t / 5) : .7;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(x, hy - 1, 1, x, hy - 1, 14); gl.addColorStop(0, `rgba(${c},${.3 * p})`); gl.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gl; rond(x, hy - 1, 14); ctx.restore();
    ctx.save(); ctx.shadowColor = `rgba(${c},1)`; ctx.shadowBlur = 4 * echelle; ctx.fillStyle = `rgba(${c},${p})`; ovale(x - 1.9, hy - 1, 1, .7); ovale(x + 1.9, hy - 1, 1, .7); ctx.restore();
    if (etat === 1) { ctx.fillStyle = `rgba(${c},${.4 * p})`; ovale(x, hy + 4.2, 1.6, .6); } }
  ctx.restore();
}
function decorChemin(P, t) {
  const D = niv.decor, nuit = D.moment === "nuit";
  fjord(D.cle, { moment: D.moment, horizon: 120, neige: D.neige, foret: true, graine: D.graine }, t, D.aurore ? () => aurore(t, 4, 50, 1.2) : null);
  eauVivante(120, 134, t, nuit ? "nuit" : "jour"); brumeVivante(120, t, nuit ? "nuit" : "jour", .2);
  // le chemin de neige, avec ses traces
  ctx.fillStyle = nuit ? degrade(132, 180, "#3a4a62", "#1a2234") : degrade(132, 180, "#f2f6fa", "#b8cadc"); ctx.beginPath(); ctx.moveTo(0, 136);
  for (let x = 0; x <= L; x += 10) ctx.lineTo(x, 134 + Math.sin(x * .04 + D.graine) * 2 + bruit(x + D.graine) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = nuit ? "rgba(10,16,30,.35)" : "rgba(120,140,170,.3)"; for (let x = 6; x < L; x += 9) ovale(x + bruit(x) * 3, 156 + bruit(x + 3) * 3, 1.6, .7);
  sapin(14, 140, 26, nuit ? "#0e1a16" : "#1f3a2c", nuit ? .3 : .8); sapin(214, 142, 22, nuit ? "#0e1a16" : "#1f3a2c", nuit ? .3 : .8);
  POTEAUX.forEach((x, k) => poteau(x, 150, t, k, k < gardien.justes ? 2 : k === gardien.justes && !P.vol ? 1 : 0));
  if (P.eclat > 0) eclats(POTEAUX[gardien.justes - 1], 128, t, 10, 8);
}
