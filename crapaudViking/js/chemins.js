// ============================================================
//  LES CHEMINS — trois escales de déambulation (comptées comme les autres escales). Trois bornes de pierre portent la tête de Mímir, le gardien
//  du puits de la sagesse : à l'approche, ses yeux s'allument ; il barre la route et fait réciter le cours
//  le long du chemin ; il barre la route et fait réciter le cours (QCM rapides) qui prépare l'escale suivante.
//  Juste : il s'envole jusqu'au poteau suivant. Faux : la phrase de cours juste s'affiche, puis une autre question.
// ============================================================
const POTEAUX = [72, 132, 192];
const postes = () => (niv && niv.postes) || POTEAUX;   // la vallée a ses propres emplacements (la porte est au milieu)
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
  // des calculs sur les nombres décimaux, tirés au hasard ; les mauvaises réponses sont les erreurs classiques
  calculsDecimaux: (() => {
    const r3 = v => Math.round(v * 1000) / 1000, pasRond = (a, b, m) => { let v; do v = entier(a, b); while (v % m === 0); return v; };
    const qd = (html, juste, faux, cours) => qMaths(html, juste, cours, { placeholder: "ton résultat" });      // on tape le résultat (les erreurs classiques restent notées pour mémoire)
    const d1 = (m, M) => r3(pasRond(m, M, 10) / 10);              // un décimal à un chiffre après la virgule (pas un entier)
    const q = (expr, j, etapes) => qd(`${expr} = …`, j, [], `On calcule d'abord ce qui est entre parenthèses. ${etapes}`);      // calculs entièrement parenthésés : pas besoin des règles de priorité
    return [
      () => { const a = d1(11, 59), b = d1(11, 39), c = entier(2, 5), s1 = r3(a + b), j = r3(s1 * c);
        return q(`(${nb(a)} + ${nb(b)}) × ${c}`, j, `${nb(a)} + ${nb(b)} = ${nb(s1)}, puis ${nb(s1)} × ${c} = ${nb(j)}.`); },
      () => { const c = d1(11, 29), b = r3(c + d1(11, 49)), a = entier(2, 6), s1 = r3(b - c), j = r3(a * s1);
        return q(`${a} × (${nb(b)} − ${nb(c)})`, j, `${nb(b)} − ${nb(c)} = ${nb(s1)}, puis ${a} × ${nb(s1)} = ${nb(j)}.`); },
      () => { const c = entier(2, 5), s1 = r3(c * d1(11, 39)), b = d1(11, 29), a = r3(s1 + b), j = r3(s1 / c);
        return q(`(${nb(a)} − ${nb(b)}) : ${c}`, j, `${nb(a)} − ${nb(b)} = ${nb(s1)}, puis ${nb(s1)} : ${c} = ${nb(j)}.`); },
      () => { const a = d1(11, 49), b = d1(31, 79), c = d1(11, 29), d = entier(2, 4), s1 = r3(b - c), s2 = r3(s1 * d), j = r3(a + s2);
        return q(`${nb(a)} + ((${nb(b)} − ${nb(c)}) × ${d})`, j, `On part des parenthèses les plus à l'intérieur : ${nb(b)} − ${nb(c)} = ${nb(s1)} ; puis ${nb(s1)} × ${d} = ${nb(s2)} ; enfin ${nb(a)} + ${nb(s2)} = ${nb(j)}.`); },
      () => { const b = d1(11, 39), c = d1(11, 39), s1 = r3(b + c), a = r3(s1 + d1(11, 59)), j = r3(a - s1);
        return q(`${nb(a)} − (${nb(b)} + ${nb(c)})`, j, `${nb(b)} + ${nb(c)} = ${nb(s1)}, puis ${nb(a)} − ${nb(s1)} = ${nb(j)}.`); },
      () => { const a = d1(11, 39), b = d1(11, 39), s1 = r3(a + b), m = choisir([10, 100]), j = r3(s1 * m);
        return q(`(${nb(a)} + ${nb(b)}) × ${m}`, j, `${nb(a)} + ${nb(b)} = ${nb(s1)}, puis ${nb(s1)} × ${m} = ${nb(j)} (la virgule se décale de ${m === 10 ? "1 rang" : "2 rangs"} vers la droite).`); },
      () => { const b = d1(11, 89), a = entier(2, 9), cc = r3(10 - b), tot = 10, j = a * tot;
        return q(`${a} × (${nb(b)} + ${nb(cc)})`, j, `${nb(b)} + ${nb(cc)} = ${nb(tot)}, puis ${a} × ${nb(tot)} = ${nb(j)}.`); },
      () => { const a = d1(11, 49), b = d1(11, 29), s1 = r3(a + b), c = d1(11, 29), d = d1(1, 9), s2 = r3(c - d), j = r3(s1 + s2 * 2);
        return q(`(${nb(a)} + ${nb(b)}) + ((${nb(c)} − ${nb(d)}) × 2)`, j, `${nb(a)} + ${nb(b)} = ${nb(s1)} et ${nb(c)} − ${nb(d)} = ${nb(s2)} ; puis ${nb(s2)} × 2 = ${nb(r3(s2 * 2))} ; enfin ${nb(s1)} + ${nb(r3(s2 * 2))} = ${nb(j)}.`); },
      () => { const a = d1(21, 69), b = d1(11, 19), s1 = r3(a - b), c = entier(2, 4), s2 = r3(s1 * c), d = d1(1, 9), j = r3(s2 + d);
        return q(`((${nb(a)} − ${nb(b)}) × ${c}) + ${nb(d)}`, j, `On part des parenthèses les plus à l'intérieur : ${nb(a)} − ${nb(b)} = ${nb(s1)} ; puis ${nb(s1)} × ${c} = ${nb(s2)} ; enfin ${nb(s2)} + ${nb(d)} = ${nb(j)}.`); },
      () => { const a = d1(11, 39), b = d1(11, 39), s1 = r3(a + b), c = d1(11, 29), d = d1(1, 9), s2 = r3(c - d), j = r3(s1 - s2 > 0 ? s1 - s2 : s2 - s1);
        return s1 > s2 ? q(`(${nb(a)} + ${nb(b)}) − (${nb(c)} − ${nb(d)})`, j, `${nb(a)} + ${nb(b)} = ${nb(s1)} et ${nb(c)} − ${nb(d)} = ${nb(s2)}, puis ${nb(s1)} − ${nb(s2)} = ${nb(j)}.`)
          : q(`(${nb(c)} − ${nb(d)}) − (${nb(a)} + ${nb(b)})`, j, `${nb(c)} − ${nb(d)} = ${nb(s2)} et ${nb(a)} + ${nb(b)} = ${nb(s1)}, puis ${nb(s2)} − ${nb(s1)} = ${nb(j)}.`); }
    ];
  })(),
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
function chemin({ nom, court, theme, cle, moment, neige = .6, graine = 1, aurore: av = false, tourbillon = false, serpent = false, vallee = false, foret = false, arrivee }) {
  const N = {
    titre: "Escale", nom, court, sorte: "chemin", chemin: true, decor: { cle, moment, neige, graine, aurore: av, tourbillon, serpent, vallee, foret },
    depart: [4, 140], blocs: [[0, 150, 240, 30]], sortie: { cx: 232, sol: 150, r: 7 },
    bonnes: 3, pointFaux: 3, compteur: "Leçons récitées :", muninn: null, sansEnchainer: true,      /* pas de question reposée : une erreur coûte 3 points */ delai: 0, arrivee,
    qui: () => "Mímir, le gardien du savoir",
    init: () => ({ file: melanger([...COURS[theme].keys()]), n: 0, vol: null, arcAff: 0, poteauAff: 0, eclat: 0, parti: 0, t: 0, pose: !tourbillon && !serpent, trou: tourbillon ? 1 : 0, serp: serpent ? 0 : -1, poussiere: 0, xPose: 0 }),
    // l'arrivée par le tourbillon (après la salle du serpent) : le crapaud sort du centre du disque, dans le ciel, et descend doucement
    demarrer: P => {
      if (tourbillon) Object.assign(heros, { x: 30 - HW / 2, y: 14 - HH / 2, vx: .5, vy: -1.2, auSol: false });
      if (serpent) { const [tx, ty] = teteSerpentLande(0); Object.assign(heros, { x: tx - HW / 2 + 1, y: ty - HH - 4, vx: 0, vy: 0, auSol: false, dir: -1, invisible: true }); }      /* dès le départ, sur la tête du serpent, encore sous l'eau */
    },
    // l'arrivée par le serpent du lac (après les profondeurs) : il sort du fjord, le crapaud sur la tête, le dépose sur la rive, puis replonge
    question: (k, P) => COURS[theme][P.file[P.n++ % P.file.length]](),
    obstacles: (P, o) => { if (gardien.justes < niv.bonnes) o.push({ x: postes()[gardien.justes] - 3, y: 0, w: 6, h: 150 }); },
    apresMouvement: P => {
      const j = gardien.justes;
      if (j < niv.bonnes && !question && !suiteEnAttente && !P.vol && heros.auSol && heros.x + HW >= postes()[j] - 6) poserQuestion();
    },
    maj: P => {
      P.t++;
      if (P.serp >= 0) {
        P.serp++;
        const [tx, ty] = teteSerpentLande(P.serp);
        if (P.serp < SERP_LANDE.saut) Object.assign(heros, { x: tx - HW / 2 + 1, y: ty - HH - 4, vx: 0, vy: 0, auSol: false, dir: -1, invisible: P.serp < SERP_LANDE.sort });      /* tenu sur la tête du serpent */
        if (P.serp === SERP_LANDE.saut) { Object.assign(heros, { vx: .35, vy: -2.4, dir: 1 }); son("saut"); }      /* il saute sur la rive */
        if (P.serp === SERP_LANDE.saut + 30) son("vague");
        if (P.serp > SERP_LANDE.fin && !niv.decor.foret) P.serp = -1;      /* en forêt, le lindorm reste dans son lac */
      }
      if (!P.pose) { if (heros.vy > 2.2) heros.vy = 2.2; if (heros.auSol) { P.pose = true; P.poussiere = 36; P.xPose = heros.x + HW / 2; son("rocher"); } }
      if (P.poussiere > 0) P.poussiere--;
      P.trou = anime(P.trou, P.pose ? 0 : 1, .012);
      if (P.eclat > 0) P.eclat--;
      P.arcAff = anime(P.arcAff, P.vol ? gardien.justes - 1 + Math.min(1, P.vol.t / 34) : gardien.justes, .02);
      if (P.vol && ++P.vol.t >= 34) { P.vol = null; afficherQuestion(); }
      if (gardien.etat === "fini") P.parti++;
    },
    effetBon: (P, k) => { P.eclat = 24; son("rune"); P.vol = { de: k - 1, t: 0 }; },
    // une erreur : on a perdu des points, mais on passe quand même à la borne suivante (choix du prof)
    apresFaux: P => { etapePerdue(); afficherQuestion(); },
    attente: P => gardien.etat === "fini" ? "Les têtes de Mímir referment les yeux : « Tu n'as rien oublié. » Le chemin est libre : continue vers la lumière, à droite."
      : gardien.justes === 0 && !P.vol ? "Au bord du chemin, trois bornes de pierre portent la tête de Mímir, le gardien du puits de la sagesse. Il ne laisse passer que ceux qui savent leur leçon : approche de la première."
      : "Plus loin, une autre tête de Mímir ouvre les yeux : avance jusqu'à elle.",
    ...(vallee ? {
      sortie: { cx: 104, sol: 150, r: 7 }, sortieDiscrete: true, bonnes: 5, postes: [14, 28, 42, 56, 70],
      qui: () => "Une voix venue du rêve",
      compteur: "Lueurs du rêve :",
      attente: P => gardien.etat === "fini" ? "Les cinq runes de la voûte brillent, le cor de Heimdall s'illumine : l'arc-en-ciel est solide, il monte jusqu'au grand frêne. Passe la porte de Himinbjörg !"
        : gardien.justes === 0 && !P.vol ? "Tu rêves toujours. Cinq lueurs flottent au-dessus du chemin, chacune garde un calcul avec des parenthèses : approche de la première. Au bout, la porte de Heimdall, Himinbjörg, attend."
        : P.vol ? "La lueur file vers la porte de pierre : une rune de la voûte s'allume, l'arc-en-ciel devient plus vif…" : "Plus loin, une autre lueur s'allume et t'appelle : avance jusqu'à elle.",
    } : {}),
    aide: vallee ? "Va près de la lueur qui brille." : "Va près de la borne dont les yeux brillent.",
  };
  if (foret) foretEscale(N);
  return N;
}
// ---------- LA FORÊT DU LINDORM : c'est le lindorm qui pose les questions ----------
// Le crapaud longe le lac ; à chaque pierre plate de la rive, le lindorm sort de l'eau et l'on passe EN VUE DE FACE :
// le lindorm, dressé hors du lac, nous fixe ; sur la rive, une dalle par réponse, gravée d'une rune. On clique la dalle.
// Dans le panneau, chaque réponse est précédée de la rune de sa dalle (rien n'est écrit sur la scène).
const RUNES_DALLES = ["ᚠ", "ᚢ", "ᚦ", "ᛉ"];      /* retirées au hasard à chaque question, parmi les runes du futhark */
// la vue de face : ton image du lindorm dans le sous-bois, avec ses quatre pierres runiques (positions dans la scène de 240 × 180)
const PIERRES_SCENE = [{ r: "ᚦ", x: 38, y: 108, gx: 38, gy: 106 }, { r: "ᛉ", x: 208, y: 106, gx: 208, gy: 104 }, { r: "ᚢ", x: 53, y: 148, gx: 53, gy: 147 }, { r: "ᛒ", x: 186, y: 142, gx: 186, gy: 137 }];
const IMG_LINDORM_FORET = new Image(); IMG_LINDORM_FORET.src = "img/lindorm-foret.jpg?v=1";
const IMG_FORET_FOND = new Image(); IMG_FORET_FOND.src = "img/lindorm-foret-fond.jpg?v=1";      /* la scène, le lindorm effacé */
const IMG_LINDORM_SEUL = new Image(); IMG_LINDORM_SEUL.src = "img/lindorm-seul.png?v=1";      /* le lindorm seul, qui bouge */
const IMG_LINDORM_DEVANT = new Image(); IMG_LINDORM_DEVANT.src = "img/lindorm-devant.png?v=1";      /* ce qui passe devant lui (mousse, cailloux), fixe */      /* ta scène : le lindorm sur le sentier, ses rochers, ses quatre pierres */
const pierreDe = i => PIERRES_SCENE.find(p => p.r === RUNES_DALLES[i]);
function dalleSous(x, y) {
  if (x == null || !question || !question.choix) return -1;
  for (let i = 0; i < question.choix.length; i++) { const p = pierreDe(i); if (p && Math.abs(x - p.x) <= 12 && Math.abs(y - p.y) <= 17) return i; }
  return -1;
}
// la vue de face : [opacité, hauteur du lindorm hors de l'eau (0 → 1)]
function faceForet(P) {
  const F = P.face; if (!F) return [0, 0];
  if (F.etat === "sort") return [1, 1];      /* on change de plateau d'un coup, sans fondu */
  if (F.etat === "plonge") return [1 - Math.max(0, Math.min(1, (F.t - 30) / 14)), 1 - lisse(Math.min(1, F.t / 30))];
  return [1, 1];
}
function foretEscale(N) {
  const base = { maj: N.maj, effetBon: N.effetBon, apresFaux: N.apresFaux };
  Object.assign(N, {
    runesChoix: true,
    obstacles: (P, o) => { if (gardien.justes < N.bonnes) o.push({ x: L - 10, y: 0, w: 10, h: 150 }); },      /* au bord droit : on y change de vue */
    touches: "← → : marcher. Espace ou ↑ : sauter. Quand le lindorm se dresse : clic sur une pierre (ou 1, 2, 3, 4).",
    qui: () => "Le lindorm, le gardien de la forêt",
    aide: "Suis le lindorm vers la droite. Puis clique la pierre qui porte la rune de ta réponse.",
    attente: P => gardien.etat === "fini" && !P.face ? "Le lindorm s'enfonce dans la forêt : « Tu sais ta leçon. » Le chemin est libre : entre dans la lumière, à droite."
      : P.face ? "Le lindorm se dresse et te fixe de ses yeux d'or. Autour de lui, quatre pierres runiques : clique celle qui porte la rune de ta réponse."
      : "Le lindorm se glisse hors de l'eau et file en ondulant vers la droite, dans sa forêt : suis-le ! Il ne laisse passer que ceux qui savent leur leçon.",
    apresMouvement: P => {
      const j = gardien.justes;
      if (j < N.bonnes && !P.face && P.lg && !question && !suiteEnAttente && heros.auSol && heros.x + HW >= L - 12) { P.face = { t: 0, etat: "sort", rep: -1, bonne: -1, attente: 0 }; son("vague"); majPanneau(); }
    },
    maj: P => {
      base.maj(P);
      if (!P.lg && P.serp > SERP_LANDE.saut + 20) P.lg = { d: 0, cible: dLindorm(L + 140), arrive: false };      /* il file tout de suite vers la droite */      /* le crapaud est déposé : le lindorm sort de l'eau */
      if (P.lg) { const g = P.lg, e = g.cible - g.d; g.d += Math.sign(e) * Math.min(Math.abs(e), 2.6); g.arrive = Math.abs(g.cible - g.d) < .5; g.marche = !g.arrive; }
      const F = P.face; if (!F) return;
      F.t++; heros.vx = 0; for (const k in touches) touches[k] = false;      /* pendant la vue de face, le crapaud ne bouge pas */
      if (F.etat === "sort" && F.t === 44) { F.etat = "question"; F.t = 0; RUNES_DALLES.splice(0, RUNES_DALLES.length, ...melanger(PIERRES_SCENE.map(p => p.r)));      /* quelle rune va avec quelle réponse : au hasard */ poserQuestion(); F.bonne = question && question.choix ? question.bonne : -1; F.n = question && question.choix ? question.choix.length : 0; }
      if (F.attente > 0 && --F.attente === 0) suiteFace(P);
      if (F.etat === "plonge" && F.t >= 44) {      /* les trois énigmes sont passées : retour à la vue de côté, le crapaud devant la lumière */
        P.face = null; cv.style.cursor = ""; Object.assign(heros, { x: niv.sortie.cx - HW / 2 - 14, y: niv.sortie.sol - HH, vx: 0, vy: 0, auSol: true, dir: 1 }); majPanneau();
      }
    },
    effetBon: (P, k) => { base.effetBon(P, k); if (P.face) Object.assign(P.face, { rep: choixFait, attente: 40 }); },
    effetFaux: P => { if (P.face) Object.assign(P.face, { rep: choixFait, tf: P.face.t }); },      /* il reste là, le temps de lire la correction */
    apresFaux: P => { base.apresFaux(P); suiteFace(P); },      /* « Continuer » : l'énigme suivante */
    clic: (x, y, P, glisse) => {
      const F = P.face; if (glisse || !F || F.etat !== "question" || F.rep >= 0 || !question || suiteEnAttente) return;
      const i = dalleSous(x, y); if (i >= 0) choisirReponse(i);
    },
    survol: (x, y, P) => { const F = P.face; P.survolDalle = F && F.etat === "question" && F.rep < 0 ? dalleSous(x, y) : -1; cv.style.cursor = P.survolDalle >= 0 ? "pointer" : ""; },
    dessinerDevant: (P, t) => { const [a, r] = faceForet(P); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; vueFaceLindorm(P, t, r); ctx.restore(); }
  });
}
// on reste dans la vue de face pour les trois énigmes : après une réponse, une courte pause (runes éteintes), puis la suivante
function suiteFace(P) {
  const F = P.face; if (!F) return;
  if (gardien.justes < niv.bonnes) Object.assign(F, { etat: "sort", t: 14, rep: -1, bonne: -1, tf: null });
  else { Object.assign(F, { etat: "plonge", t: 0 }); son("vague"); }
}
function vueFaceLindorm(P, t, r) {
  const F = P.face, ok = im => im.complete && im.naturalWidth;
  ctx.fillStyle = "#0a1210"; ctx.fillRect(0, 0, L, H);
  // ta scène, avec un souffle de caméra très lent ; à une mauvaise réponse, on se rapproche de lui, d'un coup
  const faux = F && F.tf != null ? Math.max(0, Math.sin(Math.min(1, (F.t - F.tf) / 40) * Math.PI)) : 0;
  const z = 1 + .008 * Math.sin(t / 70) + .03 * faux, [ex, ey] = [124, 56];
  ctx.save(); ctx.translate(ex, ey); ctx.scale(z, z); ctx.translate(-ex, -ey + 4 * (1 - r));
  const calques = ok(IMG_FORET_FOND) && ok(IMG_LINDORM_SEUL) && ok(IMG_LINDORM_DEVANT);
  ctx.drawImage(calques ? IMG_FORET_FOND : IMG_LINDORM_FORET, 0, 0, L, H);
  // le lindorm seul : il respire, se balance un peu ; à une mauvaise réponse, il se dresse vers toi
  const re = Math.sin(t / 26), sw = Math.sin(t / 47);
  ctx.save(); ctx.translate(124, 166); ctx.rotate(.012 * sw); ctx.scale(1 - .004 * re + .02 * faux, 1 + .013 * re + .04 * faux); ctx.translate(-124, -166);
  if (calques) ctx.drawImage(IMG_LINDORM_SEUL, 0, 0, L, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";      /* les yeux d'or qui luisent (plus fort quand il menace) */
  for (const [x, y] of [[117.5, 53.5], [130, 53.5]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, 5); g.addColorStop(0, `rgba(255,190,40,${.35 + .25 * Math.sin(t / 11) + .5 * faux})`); g.addColorStop(1, "rgba(255,190,40,0)"); ctx.fillStyle = g; rond(x, y, 5); }
  ctx.restore();
  for (let k = 0; k < 4; k++) { const u = (t / 70 + k / 4) % 1, x = 124 + Math.sin(u * 5 + k) * 3, y = 72 - u * 16; ctx.fillStyle = `rgba(220,230,235,${.16 * Math.sin(u * Math.PI)})`; ovale(x, y, 2.5 + u * 5, 1.6 + u * 2.4); }      /* son souffle */
  ctx.restore();
  if (calques) ctx.drawImage(IMG_LINDORM_DEVANT, 0, 0, L, H);      /* la mousse et les cailloux devant lui ne bougent pas */
  // la scène assombrie : un voile froid, plus noir sur les bords (le lindorm reste dans la lumière)
  ctx.fillStyle = "rgba(6,14,24,.38)"; ctx.fillRect(-10, -10, L + 20, H + 20);
  { const g = ctx.createRadialGradient(124, 80, 30, 124, 80, 170); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,4,8,.6)"); ctx.fillStyle = g; ctx.fillRect(-10, -10, L + 20, H + 20); }
  ctx.save(); ctx.globalCompositeOperation = "lighter";      /* ses yeux percent l'ombre */
  for (const [x, y] of [[117.5, 53.5], [130, 53.5]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, 3.5); g.addColorStop(0, `rgba(255,200,60,${.3 + .2 * Math.sin(t / 11) + .4 * faux})`); g.addColorStop(1, "rgba(255,200,60,0)"); ctx.fillStyle = g; rond(x, y, 3.5); }
  ctx.restore();
  // des bestioles qui volent : des papillons de nuit qui zigzaguent en battant des ailes, et un nuage de moucherons
  for (let k = 0; k < 7; k++) {
    const sp = .004 + bruit(k + 60) * .004, ph = bruit(k + 61) * 7, u = t * sp + ph;
    const x = 20 + bruit(k + 62) * 200 + Math.sin(u * 2.3) * 34 + Math.sin(u * 5.1) * 8, y = 25 + bruit(k + 63) * 100 + Math.sin(u * 1.7 + 1) * 22 + Math.sin(u * 6.3) * 5;
    const bat = Math.abs(Math.sin(t * .55 + k * 1.9)), e = 2.2 + bruit(k + 64) * 1.2, dir = Math.cos(u * 2.3) >= 0 ? 1 : -1;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = `rgba(${150 + k * 6},${135 + k * 4},110,.75)`;
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-.4, sg * e * .5 * (.25 + bat * .75), e * .7, e * .45 * (.25 + bat * .75), sg * .5, 0, Math.PI * 2); ctx.fill(); }      /* les ailes */
    ctx.fillStyle = "rgba(40,32,24,.9)"; ovale(0, 0, 1.1, .45);      /* le corps */
    ctx.restore();
  }
  ctx.fillStyle = "rgba(20,20,16,.7)";
  for (let k = 0; k < 18; k++) { const a = t * (.05 + bruit(k + 80) * .05) + k, r = 3 + bruit(k + 81) * 7; ctx.fillRect(176 + Math.cos(a) * r + Math.sin(a * 2.7) * 2, 66 + Math.sin(a * 1.3) * r * .6, .7, .7); }      /* les moucherons, sous les branches à droite */
  // des lucioles qui dérivent entre les troncs
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 12; k++) { const x = (bruit(k + 40) * L + t * (.08 + bruit(k + 41) * .1)) % L, y = 30 + bruit(k + 42) * 120 + 6 * Math.sin(t / 40 + k), a = .45 + .35 * Math.sin(t / 12 + k * 1.7); if (a <= 0) continue; const g = ctx.createRadialGradient(x, y, 0, x, y, 2.4); g.addColorStop(0, `rgba(210,255,170,${a})`); g.addColorStop(1, "rgba(210,255,170,0)"); ctx.fillStyle = g; rond(x, y, 2.4); }
  ctx.restore();
  // la brume qui dérive au ras du sol et derrière lui
  for (let k = 0; k < 8; k++) {
    const y = k < 3 ? 52 + k * 5 : 120 + (k - 3) * 11, rx = 34 + (k % 3) * 10, ry = 5 + (k % 2) * 3, x = ((k * 61 + t * (.1 + (k % 3) * .05)) % (L + 2 * rx)) - rx;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(200,215,225,${.13 + .05 * Math.sin(t / 33 + k)})`); g.addColorStop(1, "rgba(200,215,225,0)");
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; rond(x, y, rx); ctx.restore();
  }
  // les runes des pierres : elles ne s'allument qu'avec la question ; la survolée brille plus ; après la réponse, la bonne en vert, la mauvaise en rouge
  const vr = !F || F.etat === "sort" ? 0 : F.etat === "question" && F.rep < 0 ? Math.min(1, F.t / 24) : 1;
  if (vr > 0 && F && F.n) {      /* (après une erreur, la question est déjà rangée : on garde le nombre de réponses dans F) */
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < F.n; i++) {
      const p = pierreDe(i); if (!p) continue;
      const etat = !F || F.rep < 0 ? (P.survolDalle === i ? 1 : 0) : i === F.bonne ? 2 : i === F.rep ? 3 : 4; if (etat === 4) continue;
      const c = etat === 2 ? "120,255,140" : etat === 3 ? "255,90,70" : "255,200,90", a = vr * (etat === 0 ? .45 + .15 * Math.sin(t / 10 + i) : .95), R = etat === 1 ? 9 : 7.5;
      const g = ctx.createRadialGradient(p.gx, p.gy, 0, p.gx, p.gy, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.45, `rgba(${c},${a * .45})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.gx, p.gy, R * .75, R, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();      /* (fin du souffle de caméra : les lueurs des runes suivent les pierres) */
}
// la clairière du lindorm, de face (peinte une fois), en perspective : le point de fuite est sa tête (FUITE).
// L'horizon passe à sa hauteur ; les troncs s'alignent sur deux allées de chaque côté qui filent vers lui :
// plus un tronc est proche, plus son pied est bas, plus il est gros et écarté du centre
const FUITE = [120, 43];
// le sol : un fond plat (le sentier, |x − 120| < BORD·d) bordé de deux talus qui montent vers les côtés (PENTE)
const BORD = .42, PENTE = .6;
// le chemin du lindorm, en vue de côté : de l'eau (là où il a déposé le crapaud) jusqu'à la rive, puis sur la terre ferme vers la droite
function cheminLindorm() {
  const [ax, ay] = teteSerpentLande(SERP_LANDE.saut + 20, true);
  const e = SERP_LANDE.eau, pts = [[ax - 70, e + 4], [ax - 10, e - 1], [ax + 14, 136], [ax + 30, 146], [L + 400, 146]], cum = [0];      /* le corps reste à fleur d'eau derrière lui, puis grimpe la rive */
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, cum, d0: cum[1] + 6 };      /* d0 : la tête, au départ (au bord de l'eau) */
}
function pointLindorm(C, d) {
  d += C.d0; let k = 1; while (k < C.pts.length - 1 && C.cum[k] < d) k++;
  const [x0, y0] = C.pts[k - 1], [x1, y1] = C.pts[k], u = (d - C.cum[k - 1]) / (C.cum[k] - C.cum[k - 1]);
  return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
}
const dLindorm = x => { const C = cheminLindorm(); return C.cum[3] - C.d0 + (x - C.pts[3][0]); };      /* la distance à parcourir pour que sa tête soit en x, sur la terre ferme */
// le lindorm sur la terre ferme : il ondule en avançant, la tête un peu dressée ; à l'arrêt, il se balance doucement
function lindormTerre(P, t) {
  const g = P.lg, C = cheminLindorm(), pts = [], ph = t / (g.marche ? 5 : 14);
  for (let i = 0; i < SERPENT_N; i++) {
    let [x, y] = pointLindorm(C, g.d - (i < 3 ? i * 2.6 : 5.2 + (i - 2) * 4.3));      /* un long corps (≈ 100 px) */
    if (i < 3) y -= 7 - i * 1.4;      /* la tête, dressée */
    else if (i < 7) y -= (7 - i) * 1.7;      /* l'avant du corps, porté par les pattes */
    else y -= (g.marche ? 3 : 1.2) * Math.abs(Math.sin(i * .42 - ph));      /* les ondulations du corps sur le sol */
    pts.push([x, y]);
  }
  ctx.fillStyle = "rgba(0,0,0,.3)"; for (let i = 3; i < SERPENT_N; i += 2) ovale(pts[i][0], 147.5, 3, .9);
  // ses deux pattes avant griffues, sous l'épaule : elles marchent en alternance quand il avance
  const [sx, sy] = pts[5], dirx = Math.sign(pts[3][0] - pts[7][0]) || 1, pas = g.marche ? t / 4 : 0;
  const patte = (dec, c1, c2) => {
    const sw = g.marche ? Math.sin(pas + dec) * 2.4 : 0, lv = g.marche ? Math.max(0, Math.cos(pas + dec)) * 1.4 : 0;
    const ex = sx - dirx * (1 - sw * .3), ey = sy + (147 - sy) * .55, fx = sx + dirx * (1.8 + sw), fy = 147 - lv;      /* le coude en arrière, comme un lézard */
    trait([[sx, sy - 1], [ex, ey]], c1, 3); trait([[ex, ey], [fx, fy]], c1, 2); trait([[ex - dirx * .3, ey], [fx, fy - .4]], c2, .7);
    for (const k of [-1, 0, 1]) trait([[fx, fy], [fx + dirx * (2.2 + k * .3), fy + .2 + k * .6]], "#e8dfc0", .5);      /* les griffes */
  };
  patte(Math.PI, "#123029", "#1d4a40");      /* la patte de derrière, dans l'ombre */
  serpentLac(pts, t, 999, false, false);
  patte(0, "#1d4a40", "#3a8670");      /* la patte de devant */
}
// les chemins, et l'escale devant laquelle chacun se place
const CHEMINS = [
  { avant: "gravure", c: chemin({ nom: "La forêt du lindorm", court: "Forêt", theme: "angles", cle: "chemin-foret", moment: "nuit", neige: .5, graine: 21, aurore: true, serpent: true, foret: true,
    arrivee: "Le lindorm t'emporte sur sa tête, au fond de l'eau, par un passage noyé sous la montagne… puis il remonte à la surface d'un lac, au cœur de sa forêt de sapins, sous les aurores. Il te dépose sur la rive, puis se glisse entre les sapins…" }),
    suite: "Au bout de la forêt, une grande pierre à images se dresse : ses gravures sont presque effacées… mais une petite limace lumineuse rampe déjà sur la pierre." },
  { avant: "passerelle", c: chemin({ nom: "Le sentier du torrent", court: "Torrent", theme: "decimaux", cle: "chemin-torrent", moment: "hiver", neige: .9, graine: 22,
    arrivee: "Au matin, Huginn, le corbeau d'Odin, t'emporte dans les airs et te dépose au pied de la montagne. Un sentier monte le long du torrent gelé, bordé de bornes sculptées : les têtes de Mímir. Plus tu montes, plus il fait froid…" }),
    suite: "En haut du torrent, le soir tombe. Une cascade gelée barre la montagne, et un gouffre t'en sépare : pour la rejoindre, une seule passerelle de glace…" },
  { avant: "bifrost", c: chemin({ nom: "La vallée sombre", court: "Vallée", theme: "calculsDecimaux", cle: "chemin-vallee", moment: "nuit", neige: .7, graine: 24, vallee: true,
    arrivee: "Les lueurs s'éteignent… et tu glisses plus loin dans le rêve… Au fond d'une vallée, sur un lac sombre, un arbre immense luit de couleurs étranges, et des lueurs flottent encore au-dessus du chemin. Le rêve continue…" }),
    suite: "Tu passes sous l'arche de Himinbjörg… et l'arc-en-ciel est là, sous tes pattes : le Bifröst, le pont des dieux ! Il monte vers le grand frêne Yggdrasil et, tout là-haut, au-dessus des nuages, brille une halle d'or : Asgard…" }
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
// ---------- la vallée entre rêve et réalité ----------
const COULEURS_LUEURS = [[90, 230, 255], [240, 130, 255], [130, 255, 200], [255, 210, 120], [255, 140, 180]];
// une lueur du rêve : un globe de lumière qui flotte, avec sa traîne d'étincelles ; endormie (pâle) ou éveillée (vive, qui pulse)
function lueurReve(x, y, t, k, eveil, a = 1) {
  const c = COULEURS_LUEURS[k % 5], p = eveil ? .85 + .15 * Math.sin(t / 6 + k) : .45, r = eveil ? 4.6 : 3;
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, `rgba(${c},${.55 * p})`); g.addColorStop(.35, `rgba(${c},${.2 * p})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; rond(x, y, r * 5);
  ctx.fillStyle = `rgba(255,255,255,${.9 * p})`; rond(x, y, r * .55);
  for (let i = 0; i < 6; i++) { const u = ((t / 50 + i / 6 + k * .3) % 1); ctx.fillStyle = `rgba(${c},${.6 * (1 - u) * p})`; rond(x + Math.sin(t / 15 + i * 2) * 3 * u, y + u * 9, .5); }
  ctx.restore();
}
// la porte de pierre, au bout du chemin ;
// l'arc-en-ciel part de la porte et monte, en s'éloignant, vers la couronne du grand frêne
const PORTE_REVE = { x: 104, base: 136, S: .6 };                  // Heimdall, la porte : centre, sol
const RUNES_PORTE = [195, 230, 270, 310, 345].map(a => [Math.cos(a * Math.PI / 180) * 12.3, -42 + Math.sin(a * Math.PI / 180) * 12.3 - 1.8]).map(([dx, dy]) => [104 + dx, 136 + dy]);   // les cinq runes de la leçon, sur la voûte
const runeMonde = ([rx, ry]) => { const { x, base, S } = PORTE_REVE; return [x + (rx - x) * S, base + (ry + 2.5 - base) * S]; };
const YGG_VALLEE = { x: 146, sol: 120.5, s: .3 };                // le frêne dans le lac, à l'échelle s du plateau final
const ASGARD_VALLEE = [146, 120.5 - 170 * .3];                    // la halle d'or, logée devant le tronc comme au Bifröst
const RUBAN = [[104, 136], [106, 50], [146, 68]];
function pointRuban(u) { const [[x0, y0], [x1, y1], [x2, y2]] = RUBAN, v = 1 - u; return [v * v * x0 + 2 * u * v * x1 + u * u * x2, v * v * y0 + 2 * u * v * y1 + u * u * y2]; }
function arcDuLac(P, t) {
  const n = Math.max(0, Math.min(niv.bonnes, P.arcAff)) * 3 / niv.bonnes, fini = gardien.etat === "fini", force = .55 + .45 * Math.min(1, n / 3);
  const couleurs = ["#e0443a", "#f08a2a", "#f2d040", "#5ab84a", "#3a8ad8", "#8a5ad8"], N = 40;
  const bord = (u, f) => { const [x, y] = pointRuban(u), [x2, y2] = pointRuban(Math.min(1, u + .01)), [x1, y1] = pointRuban(Math.max(0, u - .01)), a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, w = 11 * (1 - u) + 2 * u; return [x + Math.cos(a) * w * (f - .5), y + Math.sin(a) * w * (f - .5)]; };
  ctx.save();
  // la lueur autour
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < N; k++) { const u = k / N, [x, y] = pointRuban(u), r = 12 * (1 - u) + 3; ctx.fillStyle = `rgba(255,255,255,${.025 * force * (1 - u)})`; rond(x, y, r); }
  ctx.globalCompositeOperation = "source-over";
  // les six bandes : vives près de la porte, elles se fondent dans le lointain, derrière la couronne
  for (let i = 0; i < 6; i++) {
    const bandes = Math.min(1, Math.max(.6, n * 2 - i + .6));
    for (let k = 0; k < N; k++) {
      const u0 = k / N, u1 = (k + 1) / N, fond = u0 > .85 ? 1 - (u0 - .85) / .2 : 1;
      ctx.globalAlpha = force * bandes * fond * (.8 + .1 * Math.sin(t / 25 + i - u0 * 6));
      ctx.fillStyle = couleurs[i]; ctx.beginPath(); ctx.moveTo(...bord(u0, i / 6)); ctx.lineTo(...bord(u1, i / 6)); ctx.lineTo(...bord(u1, (i + 1) / 6)); ctx.lineTo(...bord(u0, (i + 1) / 6)); ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // des étincelles qui montent le long de l'arc (de plus en plus nombreuses)
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 6 + 6 * n; k++) { const u = (t / 300 + bruit(k + 90)) % 1, [x, y] = bord(u * .85, bruit(k + 91)); ctx.fillStyle = `rgba(255,255,250,${.7 * force * (1 - u)})`; rond(x, y, .6 * (1 - u) + .25); }
  ctx.restore();
}
// Himinbjörg : la porte, c'est Heimdall lui-même, taillé dans un grand bloc de pierre. Sa tête casquée, aux cornes immenses,
// forme la clé de voûte ; sur le pilier gauche, son bras tient le cor Gjallarhorn ; sur le pilier droit, sa main serre l'épée.
// Des entrelacs courent sur les bords. Trois runes de la voûte s'allument, une par leçon ; à la fin, ses yeux, le nœud d'Odin et le cor brillent.
const PASSAGE = c => { c.beginPath(); c.moveTo(-10, 0); c.lineTo(-10, -42); c.arc(0, -42, 10, Math.PI, 0); c.lineTo(10, 0); c.closePath(); };
function porteReve(P, t, avant) {
  const { x, base: B } = PORTE_REVE, n = Math.max(0, Math.min(niv.bonnes, P.arcAff)), fini = gardien.etat === "fini";
  ctx.save(); ctx.translate(x, B); ctx.scale(PORTE_REVE.S, PORTE_REVE.S);
  if (!avant) {
    // sous la voûte : le ciel des dieux, plein d'étoiles ; la lumière de l'arc-en-ciel y monte peu à peu
    ctx.save(); PASSAGE(ctx); ctx.clip();
    ctx.fillStyle = degrade(-52, 0, "#04061a", "#120a36", "#2a1450"); ctx.fillRect(-10, -52, 20, 52);
    for (let k = 0; k < 28; k++) { const p = .5 + .5 * Math.sin(t / 10 + k); ctx.fillStyle = `rgba(255,255,255,${.4 + .5 * p})`; rond(-10 + bruit(k + 300) * 20, -51 + bruit(k + 330) * 51, .25 + bruit(k + 360) * .35); }
    ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32); g.addColorStop(0, `rgba(255,240,220,${.2 + .25 * n / niv.bonnes})`); g.addColorStop(1, "rgba(160,120,255,0)"); ctx.fillStyle = g; ctx.fillRect(-10, -52, 20, 52);
    ctx.restore(); ctx.restore(); return;
  }
  const SOMBRE = "rgba(8,9,14,.75)", LUNE = "rgba(215,226,248,.6)", GRAVE = "rgba(8,9,14,.55)";
  let orH = false;      /* P.or : Heimdall lui-même (corps, bras, tête, casque, cor) est en or ; le bloc de la porte reste de pierre */
  const pierre = (x0, x1, f = 1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); if (orH && P.or) { g.addColorStop(0, f > 1 ? "#7a5410" : "#5c3e0c"); g.addColorStop(.5, f > 1 ? "#d9a830" : "#b48420"); g.addColorStop(1, f > 1 ? "#ffe28a" : "#e8bf55"); return g; } g.addColorStop(0, f > 1 ? "#3a3e48" : "#262931"); g.addColorStop(.5, f > 1 ? "#666c7a" : "#4c515d"); g.addColorStop(1, f > 1 ? "#a0a7b5" : "#7a8190"); return g; };
  const chemin = pts => { ctx.beginPath(); pts.forEach((p, k) => p.length === 4 ? ctx.quadraticCurveTo(...p) : k ? ctx.lineTo(...p) : ctx.moveTo(...p)); };
  const forme = (pts, x0, x1, f, arete) => { ctx.fillStyle = pierre(x0, x1, f); chemin(pts); ctx.closePath(); ctx.fill(); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .45; ctx.stroke(); if (arete) { chemin(arete); ctx.strokeStyle = LUNE; ctx.lineWidth = .5; ctx.stroke(); } };
  const halo = (hx, hy, r, a) => { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, r); g.addColorStop(0, `rgba(255,222,150,${a})`); g.addColorStop(1, "rgba(255,222,150,0)"); ctx.fillStyle = g; rond(hx, hy, r); ctx.restore(); };
  const entrelacs = (x0, y0, w, h, ph) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); for (const d of [0, Math.PI]) { const pts = []; for (let y = y0; y <= y0 + h; y += 1) pts.push([x0 + w / 2 + Math.sin((y - y0) / 3.2 + d + ph) * (w / 2 - .8), y]); trait(pts, GRAVE, .45); trait(pts.map(([a, b]) => [a + .45, b]), "rgba(200,212,235,.14)", .3); } ctx.restore(); ctx.strokeStyle = GRAVE; ctx.lineWidth = .35; ctx.strokeRect(x0, y0, w, h); };
  const tube = (f, n0, w0, w1, c0, c1) => { ctx.beginPath(); for (let k = 0; k <= n0; k++) { const [a, b, nx, ny] = f(k / n0), w = w0 + (w1 - w0) * (k / n0) ** 1.5; k ? ctx.lineTo(a + nx * w, b + ny * w) : ctx.moveTo(a + nx * w, b + ny * w); } for (let k = n0; k >= 0; k--) { const [a, b, nx, ny] = f(k / n0), w = w0 + (w1 - w0) * (k / n0) ** 1.5; ctx.lineTo(a - nx * w, b - ny * w); } ctx.closePath(); ctx.fillStyle = degrade(-100, -40, c0, c1); ctx.fill(); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .4; ctx.stroke(); };
  const bez = (p0, p1, p2) => u => { const v = 1 - u, a = v * v * p0[0] + 2 * u * v * p1[0] + u * u * p2[0], b = v * v * p0[1] + 2 * u * v * p1[1] + u * u * p2[1], dx = 2 * v * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]), dy = 2 * v * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]), l = Math.hypot(dx, dy) || 1; return [a, b, -dy / l, dx / l]; };
  // le grand bloc, percé de la voûte, évidé autour de la tête : seuls les deux piliers d'angle montent jusqu'en haut
  ctx.fillStyle = pierre(-36, 36); ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-36, -80); ctx.lineTo(-33, -88); ctx.lineTo(-29, -80); ctx.lineTo(-28.5, -64); ctx.quadraticCurveTo(-20, -67, -9, -61); ctx.lineTo(9, -61); ctx.quadraticCurveTo(20, -67, 28.5, -64); ctx.lineTo(29, -80); ctx.lineTo(33, -88); ctx.lineTo(36, -80); ctx.lineTo(36, 0); ctx.closePath();
  ctx.moveTo(10, 0); ctx.lineTo(10, -42); ctx.arc(0, -42, 10, 0, Math.PI, true); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill("evenodd"); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .5; ctx.stroke();
  trait([[33, -88], [36, -80], [36, 0]], LUNE, .55); trait([[29, -80], [28.5, -64]], "rgba(215,226,248,.35)", .4); trait([[-29, -80], [-28.5, -64]], SOMBRE, .45); trait([[-10, 0], [-10, -42]], "rgba(215,226,248,.35)", .45);
  ctx.fillStyle = "rgba(8,9,14,.35)"; ctx.fillRect(7.5, -42, 2.5, 42);                      // l'épaisseur de la voûte, dans l'ombre
  // les panneaux d'entrelacs, sur les bords
  entrelacs(-34.5, -76, 6, 62, 0); entrelacs(28.5, -76, 6, 62, 1.6);
  // la voûte : un bandeau de claveaux, et les cinq runes de la leçon
  ctx.strokeStyle = GRAVE; ctx.lineWidth = .4; ctx.beginPath(); ctx.arc(0, -42, 14.5, Math.PI, 0); ctx.stroke();
  for (let k = 1; k < 8; k++) { const a = Math.PI + k / 8 * Math.PI; trait([[Math.cos(a) * 10, -42 + Math.sin(a) * 10], [Math.cos(a) * 14.5, -42 + Math.sin(a) * 14.5]], GRAVE, .35); }
  trait([[-14.5, -42], [-14.5, -12]], GRAVE, .4); trait([[14.5, -42], [14.5, -12]], GRAVE, .4);
  RUNES_PORTE.forEach(([rx, ry], k) => {
    const lx = rx - x, ly = ry - B, on = n > k + .5, c = COULEURS_LUEURS[k];
    if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(lx, ly + 1.8, 0, lx, ly + 1.8, 5.5); g.addColorStop(0, `rgba(${c},.75)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; rond(lx, ly + 1.8, 5.5); ctx.restore(); }
    rune([4, 9, 14, 2, 11][k], lx - .6, ly, 3.6, on ? `rgb(${c})` : "rgba(8,9,14,.85)", .5);
  });
  // les socles, gravés
  [-1, 1].forEach(sg => { const x0 = sg < 0 ? -38 : 10; forme([[x0, 2], [x0, -12], [x0 + 28, -12], [x0 + 28, 2]], x0, x0 + 28, sg > 0 ? 2 : 1, sg > 0 ? [[x0, -12], [x0 + 28, -12], [x0 + 28, 2]] : [[x0, -12], [x0 + 28, -12]]);
    ctx.strokeStyle = GRAVE; ctx.lineWidth = .35; ctx.strokeRect(x0 + 2, -9.5, 24, 6); for (let k = 0; k < 6; k++) { const cx = x0 + 4 + k * 4; trait([[cx - 2, -9.5], [cx, -3.5], [cx + 2, -9.5]], GRAVE, .3); trait([[cx - 2, -3.5], [cx, -9.5], [cx + 2, -3.5]], "rgba(8,9,14,.3)", .3); } });
  orH = true;
  // le corps de Heimdall, sculpté sur les deux piliers : la tunique, ses plis
  [-1, 1].forEach(sg => { const a = sg * 15, b = sg * 28; forme([[a, -12], [a, -56], [b, -60], [b, -12]], Math.min(a, b), Math.max(a, b), sg > 0 ? 2 : 1); for (let k = 1; k < 4; k++) { const fx = a + (b - a) * k / 4; trait([[fx, -34], [fx + sg * .6, -24], [fx - sg * .3, -12.5]], GRAVE, .35); } trait([[a, -32], [b, -32]], GRAVE, .45); ctx.fillStyle = "rgba(8,9,14,.25)"; ctx.fillRect(Math.min(a, b), -33, 13, 2.2); });
  // les épaulières
  [-1, 1].forEach(sg => { forme([[sg * 8, -60], [sg * 14, -68, sg * 25, -63], [sg * 29, -57], [sg * 24, -54], [sg * 13, -55]], sg < 0 ? -29 : 8, sg < 0 ? -8 : 29, sg > 0 ? 2 : 1, sg > 0 ? [[25, -63], [29, -57]] : null); trait([[sg * 12, -61], [sg * 26, -59]], GRAVE, .35); trait([[sg * 13, -58], [sg * 26, -56.5]], GRAVE, .3); });
  // pilier gauche : le bras plié, l'avant-bras en travers, qui retient le cor
  forme([[-17, -56], [-27, -52], [-28, -42], [-24, -41], [-21, -50]], -28, -17, 1);
  forme([[-28, -43], [-14, -41], [-13.5, -36], [-28, -37.5]], -28, -13, 1, null); trait([[-26, -43], [-26, -37.5]], GRAVE, .4); trait([[-22, -42.5], [-22, -37]], GRAVE, .4);
  ctx.fillStyle = pierre(-16, -11, 2); ovale(-14, -38.8, 2.6, 2.4); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .35; ctx.beginPath(); ctx.ellipse(-14, -38.8, 2.6, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
  const corne = bez([-8, -58], [-30, -58], [-24, -80]);
  tube(corne, 22, .9, 3.2, P.or ? "#e8bf55" : "#8a91a0", P.or ? "#7a5410" : "#4a4f5b");
  for (let k = 1; k < 5; k++) { const [a, b, nx, ny] = corne(k / 5), w = .9 + 2.3 * (k / 5) ** 1.5; trait([[a + nx * w, b + ny * w], [a - nx * w, b - ny * w]], "rgba(8,9,14,.5)", .4); }
  { const [a, b] = corne(1); ctx.fillStyle = degrade(b - 2, b + 2, "#a8aebb", "#666c78"); ctx.beginPath(); ctx.ellipse(a, b, 3.6, 1.6, .25, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .4; ctx.stroke(); ctx.fillStyle = "#14161c"; ctx.beginPath(); ctx.ellipse(a, b, 2.3, .8, .25, 0, Math.PI * 2); ctx.fill(); if (fini) halo(a, b, 12, .55 + .15 * Math.sin(t / 7)); }
  // pilier droit : la main serre l'épée, pointe en bas
  forme([[17, -56], [27, -52], [28, -42], [24, -41], [21, -50]], 17, 28, 2, [[27, -52], [28, -42]]);
  forme([[18.6, -34], [21.4, -34], [21, -14], [20, -12.5], [19, -14]], 18.6, 21.4, 2, [[21.4, -34], [21, -14]]); trait([[20, -33], [20, -15]], GRAVE, .3);
  forme([[14.5, -35.5], [25.5, -35.5], [25, -33.6], [15, -33.6]], 14.5, 25.5, 2);
  forme([[19.2, -42], [20.8, -42], [20.8, -35.5], [19.2, -35.5]], 19, 21, 2); ctx.fillStyle = pierre(17, 23, 2); ovale(20, -43, 1.6, 1.3);
  forme([[16, -42.5], [24.5, -42.5], [25, -37.5], [16, -37.5]], 16, 25, 2, [[24.5, -42.5], [25, -37.5]]); for (let k = 1; k < 4; k++) trait([[16 + k * 2.2, -42.3], [16 + k * 2.2, -37.7]], GRAVE, .3);
  // la tête : la barbe tressée, le visage sévère, le casque et ses cornes immenses — la clé de voûte
  forme([[-6.5, -63], [6.5, -63], [5, -60], [1.5, -57.2], [-1.5, -57.2], [-5, -60]], -6.5, 6.5, 2, [[6.5, -63], [5, -60], [1.5, -57.2]]);
  for (let k = 0; k < 4; k++) trait([[-4 + k * 2.7, -62.5], [-1.7 + k * 1.1, -57.8]], "rgba(8,9,14,.45)", .3);
  ctx.fillStyle = pierre(-6, 6, 2); ctx.beginPath(); ctx.ellipse(0, -66.5, 5.8, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = SOMBRE; ctx.lineWidth = .45; ctx.stroke();
  trait([[-3.6, -67.8], [-1.1, -67.2]], "rgba(8,9,14,.85)", .55); trait([[1.1, -67.2], [3.6, -67.8]], "rgba(8,9,14,.85)", .55); trait([[-2.4, -63], [2.4, -63]], "rgba(8,9,14,.6)", .35);
  if (fini) [[-2.3, -67.5], [2.3, -67.5]].forEach(([ex, ey]) => halo(ex, ey, 3, .95));
  [-1, 1].forEach(sg => forme([[sg * 5.6, -70], [sg * 8, -66], [sg * 6.6, -59], [sg * 4.8, -61], [sg * 5.4, -66]], sg < 0 ? -8 : 4.8, sg < 0 ? -4.8 : 8, sg > 0 ? 2 : 1));      // les protège-joues
  forme([[-7.5, -69.5], [-7.5, -80, 0, -81], [7.5, -80, 7.5, -69.5]], -7.5, 7.5, 2, [[0, -81], [7.5, -80, 7.5, -69.5]]);
  forme([[-1, -71], [1, -71], [.7, -64.5], [-.7, -64.5]], -1, 1, 2);                                    // le nasal
  ctx.fillStyle = "rgba(8,9,14,.4)"; ctx.fillRect(-7.5, -71.2, 15, 1.2);
  for (let k = 0; k < 3; k++) { const ox = Math.cos(-Math.PI / 2 + k * 2.094) * .8, oy = -76 + Math.sin(-Math.PI / 2 + k * 2.094) * .8; trait([[ox, oy - 1.7], [ox + 1.5, oy + 1], [ox - 1.5, oy + 1], [ox, oy - 1.7]], fini ? "rgba(255,230,160,.95)" : "rgba(8,9,14,.75)", .35); }
  if (fini) halo(0, -76, 6, .5 + .15 * Math.sin(t / 8));
  [-1, 1].forEach(sg => tube(bez([sg * 6.5, -75], [sg * 22, -77], [sg * 15, -96]), 18, 2.6, .5, P.or ? (sg > 0 ? "#ffe28a" : "#d9a830") : (sg > 0 ? "#b0b6c2" : "#7a8190"), P.or ? (sg > 0 ? "#b48420" : "#7a5410") : (sg > 0 ? "#6a7080" : "#3c404a")));
  // le temps a marqué la pierre : du grain, des fissures, de la mousse
  for (let k = 0; k < 260; k++) { const gx = -36 + bruit(k + 500) * 72, gy = -88 + bruit(k + 550) * 88; if (Math.abs(gx) < 10 && gy > -42 - Math.sqrt(Math.max(0, 100 - gx * gx))) continue; if (Math.abs(gx) < 28.5 && gy < -66) continue; ctx.fillStyle = bruit(k + 599) < .5 ? "rgba(5,6,10,.3)" : "rgba(220,228,240,.1)"; rond(gx, gy, .25 + bruit(k + 507) * .3); }
  [[[-31, -70], [-30, -62], [-31.5, -55]], [[31, -30], [32, -22], [30.5, -17]], [[-19, -26], [-18, -20], [-19.5, -15]]].forEach(pts => { trait(pts, "rgba(5,6,10,.7)", .35); trait(pts.map(([a, b]) => [a + .4, b + .2]), "rgba(200,210,230,.18)", .25); });
  [[-26, -12.5, 4.5, 600], [27, -12.5, 4, 610], [-36, -30, 2.5, 620], [36, -46, 2.5, 630], [-14, -13, 3, 640], [14, -1, 3, 650]].forEach(([mx, my, r, g]) => { for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(${50 + bruit(k + g) * 30},${100 + bruit(k + g + 1) * 40},${80 + bruit(k + g + 2) * 30},.55)`; ovale(mx + (bruit(k + g + 3) - .5) * r * 2, my + (bruit(k + g + 4) - .5) * r * .6, r * .45, r * .22); } });
  ctx.fillStyle = "rgba(0,0,0,.3)"; ovale(0, 3, 40, 1.4);
  ctx.restore();
}
// le voile du rêve : des bords violets et roses qui ondulent, des poussières de lumière qui montent
function voileReve(t) {
  const v = ctx.createRadialGradient(L / 2, H / 2, 55, L / 2, H / 2, 150); v.addColorStop(0, "rgba(40,10,60,0)"); v.addColorStop(.7, `rgba(70,20,100,${.25 + .05 * Math.sin(t / 40)})`); v.addColorStop(1, "rgba(20,6,40,.7)"); ctx.fillStyle = v; ctx.fillRect(0, 0, L, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 26; k++) { const u = ((t / 400 + bruit(k + 70)) % 1), x = bruit(k + 71) * L + Math.sin(t / 40 + k) * 6, y = H - u * (H + 10), c = COULEURS_LUEURS[k % 3]; ctx.fillStyle = `rgba(${c},${.5 * Math.sin(u * Math.PI)})`; rond(x, y, .5 + bruit(k) * .5); }
  ctx.restore();
}
function decorChemin(P, t) {
  const D = niv.decor, nuit = D.moment === "nuit";
  if (D.foret) foretLindorm(D, t);      /* la forêt du lindorm : des sapins serrés autour d'un lac */
  else fjord(D.cle, { moment: D.moment, horizon: 120, neige: D.neige, foret: true, graine: D.graine }, t, D.aurore ? () => aurore(t, 4, 50, 1.2) : null);
  if (D.serpent && P.serp >= 0) serpentLande(P.serp, t);      /* le serpent nage dans le fjord : derrière les bornes du chemin */
  eauVivante(120, 134, t, nuit ? "nuit" : "jour"); brumeVivante(120, t, nuit ? "nuit" : "jour", .2);
  // la vallée sombre : au loin, à droite, le frêne Yggdrasil monte jusqu'au ciel ; un voile de nuit sur les bords
  if (D.vallee) {
    
    // Yggdrasil se dresse au milieu du lac : ses racines plongent dans l'eau, son reflet tremble à la surface
    const xa = YGG_VALLEE.x, sa = YGG_VALLEE.sol, ha = 380 * YGG_VALLEE.s;
    ctx.save(); ctx.beginPath(); ctx.rect(0, sa, L, 134 - sa); ctx.clip(); ctx.translate(0, 2 * sa + Math.sin(t / 25) * .4); ctx.scale(1, -1); yggdrasil(xa, sa, ha, t, { alpha: .25 }); ctx.restore();
    yggdrasil(xa, sa, ha, t, { alpha: .85 });
    { const gh = ctx.createRadialGradient(xa, sa - 50, 5, xa, sa - 50, 80); gh.addColorStop(0, "rgba(14,22,44,.3)"); gh.addColorStop(1, "rgba(14,22,44,0)"); ctx.fillStyle = gh; ctx.fillRect(xa - 80, sa - 130, 160, 130); }      // la brume du lointain
    ctx.fillStyle = "rgba(20,40,70,.5)"; ctx.fillRect(xa - 16, sa - .3, 32, 1.1);
    for (let k = 0; k < 3; k++) { const u = ((t / 90 + k / 3) % 1); ctx.strokeStyle = `rgba(150,200,255,${.28 * (1 - u)})`; ctx.lineWidth = .3; ctx.beginPath(); ctx.ellipse(xa, sa + .5, 6 + u * 11, .5 + u * .7, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "rgba(10,14,26,.28)"; ctx.fillRect(0, 0, L, 126);
    // Asgard, tout là-haut, au-dessus de la couronne du frêne : la halle d'or flotte sur un banc de nuages, au bout de l'arc-en-ciel
    { const [ax, ay] = ASGARD_VALLEE, s = YGG_VALLEE.s;
      for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(200,210,235,${.42 - k * .04})`; ovale(ax + (k - 3) * 9 * s * 1.4, ay + 3 * s + (k % 2) * 2 * s, 16 * s * 1.4, 4.5 * s * 1.4); }
      ctx.save(); ctx.translate(ax, ay); ctx.scale(s, s); ctx.translate(-120, -72); asgardDoree(120, 72, t, Math.min(1, P.arcAff / niv.bonnes) * .6); ctx.restore(); }
  }
  // le chemin de neige, avec ses traces (en forêt : un sol de mousse, de fougères et de grands troncs)
  if (D.foret) ctx.drawImage(fondPeint(D.cle + ":sol", () => peindreSolForet()), 0, 0, L, H);
  else { ctx.fillStyle = nuit ? degrade(132, 180, "#3a4a62", "#1a2234") : degrade(132, 180, "#f2f6fa", "#b8cadc"); ctx.beginPath(); ctx.moveTo(0, 136);
  for (let x = 0; x <= L; x += 10) ctx.lineTo(x, 134 + Math.sin(x * .04 + D.graine) * 2 + bruit(x + D.graine) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = nuit ? "rgba(10,16,30,.35)" : "rgba(120,140,170,.3)"; for (let x = 6; x < L; x += 9) ovale(x + bruit(x) * 3, 156 + bruit(x + 3) * 3, 1.6, .7);
  sapin(14, 140, 26, nuit ? "#0e1a16" : "#1f3a2c", nuit ? .3 : .8); if (!D.vallee) sapin(214, 142, 22, nuit ? "#0e1a16" : "#1f3a2c", nuit ? .3 : .8); }
  if (D.vallee) {
    voileReve(t); porteReve(P, t, false); arcDuLac(P, t); porteReve(P, t, true);
    postes().forEach((x, k) => { if (k < gardien.justes - (P.vol ? 1 : 0)) return; lueurReve(x, 124 + Math.sin(t / 20 + k * 2) * 2.5, t, k, k === gardien.justes && !P.vol ? 1 : 0); });
    if (P.vol) { const u = Math.min(1, P.vol.t / 34), x0 = postes()[P.vol.de], [x1, y1] = runeMonde(RUNES_PORTE[P.vol.de]), e = u * u * (3 - 2 * u); lueurReve(x0 + (x1 - x0) * e, 124 + (y1 - 124) * e - Math.sin(u * Math.PI) * 26, t, P.vol.de, 1, 1 - u * .6); }
  } else {
    if (D.foret) { if (P.lg) lindormTerre(P, t); }      /* la forêt : pas de bornes ni de pierres, le lindorm ondule sur la terre ferme */
    else POTEAUX.forEach((x, k) => poteau(x, 150, t, k, k < gardien.justes ? 2 : k === gardien.justes && !P.vol ? 1 : 0));
    if (P.eclat > 0) eclats(POTEAUX[gardien.justes - 1], 128, t, 10, 8);
  }
  // l'arrivée par le serpent du lac : il sort du fjord, le crapaud sur la tête, puis replonge
  if (D.serpent) {
    if (P.poussiere > 0) { const u = 1 - P.poussiere / 36; for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI; ctx.fillStyle = `rgba(235,242,250,${.8 * (1 - u)})`; rond(P.xPose + Math.cos(a) * 14 * u * (.6 + bruit(i) * .6), 150 + Math.sin(a) * 5 * u, 1.2 * (1 - u) + .4); } }
    if (!P.pose && P.serp > SERP_LANDE.saut) for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(190,235,245,.7)"; ovale(heros.x + HW / 2 + (bruit(i + 5) - .5) * 10, heros.y - 2 - bruit(i + 9) * 8 - (t % 6), .4, 1.1); }      /* l'eau qui ruisselle du crapaud */
  }
  // l'arrivée par le tourbillon : il se referme dans le ciel ; des gouttes tombent avec le crapaud ; un nuage de neige à l'atterrissage
  if (D.tourbillon) {
    if (P.trou > .01) mondeOuvert(30, 14, 18 * P.trou, t, P.trou);
    if (!P.pose) for (let i = 0; i < 8; i++) { ctx.fillStyle = "rgba(190,235,245,.7)"; ovale(heros.x + HW / 2 + (bruit(i + 5) - .5) * 14, heros.y - 4 - bruit(i + 9) * 14 - (t % 6), .4, 1.1); }
    if (P.poussiere > 0) { const u = 1 - P.poussiere / 36; for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI; ctx.fillStyle = `rgba(235,242,250,${.8 * (1 - u)})`; rond(P.xPose + Math.cos(a) * 14 * u * (.6 + bruit(i) * .6), 150 + Math.sin(a) * 6 * u - 1, .6 + 1.2 * u); } }
    if (P.t < 30) { ctx.fillStyle = `rgba(235,255,245,${1 - P.t / 30})`; ctx.fillRect(0, 0, L, H); }
  }
}

// ---------- le serpent du lac sur la lande : il arrive par la droite en ondulant dans le fjord, le crapaud sur la tête,
//            se dresse près de la rive, le crapaud saute sur le chemin, puis il replonge ----------
const SERP_LANDE = { x: 34, eau: 124, sort: 40, depart: 200, arrivee: 170, saut: 205, fin: 290 };
const douxLande = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// la tête : elle nage vers la gauche, un peu hors de l'eau ; près de la rive elle se dresse ; après le saut, elle plonge
function teteSerpentLande(s, reste) {
  const { x, eau, sort, depart, arrivee, saut } = SERP_LANDE;
  const hx = s < sort ? depart : s < arrivee ? depart - (depart - x) * douxLande((s - sort) / (arrivee - sort)) : x - Math.min(14, (s - saut) * .25) * (s > saut ? 1 : 0);
  let hy = eau - 8 + 1.5 * Math.sin(s / 9);
  if (s < sort) hy += 22 * (1 - douxLande(s / sort));      /* au tout départ : la tête sort de l'eau, le crapaud dessus */
  if (s > arrivee) hy -= 18 * douxLande((s - arrivee) / 25);
  if (s > saut + 8 && !reste) hy += (s - saut - 8) * 1.1;
  return [hx, hy];
}
function serpentLande(s, t) {
  const { eau, arrivee, saut, fin } = SERP_LANDE, reste = niv.decor && niv.decor.foret; if (s > fin && !reste) return;
  if (reste && s > SERP_LANDE.saut + 20) return;      /* en forêt, il est sorti de l'eau : c'est lindormTerre qui le dessine */
  let [hx, hy] = teteSerpentLande(s, reste); const pts = [];
  if (reste && s > saut + 20) {      /* en forêt, le lindorm reste dans son lac : il s'écarte un peu de la rive, la tête hors de l'eau, et se balance doucement */
    const r = s - saut - 20, [x0, y0] = teteSerpentLande(saut + 20, true), b = douxLande(r / 90);
    hx = x0 + 22 * douxLande(r / 140) + 3 * Math.sin(r / 70) * b; hy = y0 + (eau - 13 + 1.5 * Math.sin(t / 25) - y0) * b;
  }
  const plonge = s > saut + 8 && !reste ? (s - saut - 8) * .7 : 0, dresse = douxLande((s - arrivee) / 25);
  for (let i = 0; i < SERPENT_N; i++) {
    if (i < 3) { pts.push([hx + i * 3.2, hy + i * .6]); continue; }      /* la tête, tournée vers la rive (à gauche) */
    // le corps suit la tête, en retard : des anneaux qui crèvent la surface en ondulant
    const bx = hx + 6.4 + (i - 2) * 3.7, onde = eau + 1 - 6.5 * Math.sin(i * .62 - t / 8);
    // près de la tête, le cou remonte vers elle (plus haut quand il se dresse)
    const k = Math.max(0, 1 - (i - 3) / 5), cou = hy + 2 + (onde - hy - 2) * (1 - k);
    pts.push([bx, (i < 8 ? cou : onde) + plonge * (.4 + i / SERPENT_N)]);
  }
  serpentLac(pts, t, eau, true, false);
  remousSerpent(pts, t, eau);
  if (heros.invisible) {      /* pendant qu'ils sortent de l'eau, le crapaud est dessiné ici : seulement ce qui dépasse de la surface */
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, eau); ctx.clip(); dessinerCrapaud(heros, t); ctx.restore();
    for (let j = 0; j < 5; j++) { ctx.fillStyle = "rgba(200,235,250,.7)"; rond(hx - 4 + j * 2.5, eau - ((t * 1.3 + j * 7) % 14), .5); }      /* l'eau qui ruisselle */
  }
  // le sillage derrière lui, tant qu'il nage
  if (s < arrivee + 20) { ctx.strokeStyle = "rgba(210,240,250,.35)"; ctx.lineWidth = .5; for (let j = 0; j < 3; j++) { const x0 = hx + 8 + j * 14; ctx.beginPath(); ctx.moveTo(x0, eau + .5 + j); ctx.lineTo(x0 + 18 + j * 8, eau - 1 - j * 1.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0, eau + .5 + j); ctx.lineTo(x0 + 18 + j * 8, eau + 2.5 + j * 1.5); ctx.stroke(); } }
  // le remous où il replonge
  if (s > saut + 8 && !reste) { const u = (s - saut - 8) / (fin - saut - 8), r = 4 + 14 * u; ctx.strokeStyle = `rgba(210,240,250,${.6 * (1 - u)})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(hx, eau + 1, r, r * .22, 0, 0, Math.PI * 2); ctx.stroke(); }
}

// ---------- la forêt du lindorm : la nuit, sous les aurores, des rangées de sapins de plus en plus proches et sombres,
//            de la brume entre elles, un lac noir au milieu ; au premier plan, un sol de mousse, des fougères, de grands troncs ----------
function pinForet(x, base, h, couleur, g) {
  ctx.fillStyle = "#1a120c"; ctx.fillRect(x - h * .012 - .3, base - h * .2, h * .024 + .6, h * .2);
  const n = 7 + Math.floor(h / 18);
  for (let k = 0; k < n; k++) {
    const u = k / n, y = base - h * .1 - u * h * .86, w = h * .3 * (1 - u) + 1 + bruit(g + k) * 1.5, d = h * .045;
    poly([[x - w, y + d], [x - w * .45, y - d * .2], [x, y - h * .12], [x + w * .45, y - d * .2], [x + w, y + d * (.6 + bruit(g + k + 9) * .8)]], couleur);
  }
  poly([[x - .8, base - h * .94], [x, base - h * 1.02], [x + .8, base - h * .94]], couleur);
}
function foretLindorm(D, t) {
  ctx.drawImage(fondPeint(D.cle + ":ciel", () => peindreCiel({ moment: "nuit", horizon: 120, graine: D.graine })), 0, 0, L, H);
  if (D.aurore) aurore(t, 4, 50, 1.2);
  ctx.drawImage(fondPeint(D.cle + ":bois", () => peindreForet()), 0, 0, L, H);
}
function peindreForet(sansLac = false) {
  const rangs = [{ base: 112, h: [20, 34], pas: 5, c: "#16283a", g: 300 }, { base: 117, h: [32, 50], pas: 8, c: "#102030", g: 400 }, { base: 121, h: [64, 108], pas: 12, c: "#0a161c", g: 500 }];
  rangs.forEach((R, n) => {
    for (let x = -6, k = 0; x < L + 8; x += R.pas * (.7 + bruit(R.g + k) * .6), k++) pinForet(x, R.base + bruit(R.g + k + 50) * 3, R.h[0] + bruit(R.g + k + 90) * (R.h[1] - R.h[0]), R.c, R.g + k * 3);
    const g = ctx.createLinearGradient(0, R.base - 30, 0, R.base + 2); g.addColorStop(0, "rgba(110,150,200,0)"); g.addColorStop(1, `rgba(110,150,200,${.22 - n * .05})`); ctx.fillStyle = g; ctx.fillRect(0, R.base - 30, L, 32);      /* la brume entre les rangées */
  });
  if (sansLac) return;
  // le lac : une eau noire où se reflètent les sapins de la rive
  ctx.fillStyle = degrade(120, 137, "#16283c", "#0a1420"); ctx.fillRect(0, 120, L, 17);
  for (let x = -4, k = 0; x < L + 6; x += 13 * (.7 + bruit(500 + k) * .6), k++) { const h = (52 + bruit(500 + k + 90) * 34) * .2; poly([[x - h * .3, 120], [x, 120 + h], [x + h * .3, 120]], "rgba(4,10,14,.55)"); }
  ctx.fillStyle = "rgba(150,190,230,.25)"; ctx.fillRect(0, 120, L, .5);      /* le bord de l'eau, qui luit sous la lune */
}
function peindreSolForet(troncs = [[20, 8], [102, 7], [162, 9], [224, 7]]) {
  // le sol : de la mousse sombre, un sentier de terre battue
  ctx.fillStyle = degrade(132, 180, "#1d2c1c", "#0b120b"); ctx.beginPath(); ctx.moveTo(0, 136);
  for (let x = 0; x <= L; x += 10) ctx.lineTo(x, 134 + Math.sin(x * .04 + 21) * 2 + bruit(x + 21) * 2); ctx.lineTo(L, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(70,60,44,.45)"; ctx.beginPath(); ctx.moveTo(0, 146); for (let x = 0; x <= L; x += 12) ctx.lineTo(x, 145 + bruit(x + 7) * 2); for (let x = L; x >= 0; x -= 12) ctx.lineTo(x, 158 + bruit(x + 8) * 2); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(${60 + bruit(k) * 40},${100 + bruit(k + 1) * 50},60,.35)`; ovale(bruit(k + 600) * L, 137 + bruit(k + 601) * 40, 1 + bruit(k + 602) * 2, .5 + bruit(k + 603)); }      /* des touffes de mousse */
  for (let k = 0; k < 12; k++) { const x = bruit(k + 700) * L, y = 140 + bruit(k + 701) * 34; ctx.fillStyle = "#3a4048"; ovale(x, y, 2 + bruit(k + 702) * 2.5, 1.2 + bruit(k + 703)); ctx.fillStyle = "rgba(80,120,70,.6)"; ovale(x - .6, y - .8, 1.4, .6); }      /* des pierres moussues */
  // les grands troncs, entre les têtes de pierre : écorce sombre, mousse d'un côté, racines qui s'étalent
  for (const [x, w] of troncs) {
    ctx.fillStyle = degrade(0, 140, "#120c08", "#2a1e14"); ctx.fillRect(x - w / 2, 0, w, 140);
    ctx.fillStyle = "rgba(255,240,220,.06)"; ctx.fillRect(x + w * .1, 0, w * .25, 140);      /* la lune sur l'écorce */
    ctx.fillStyle = "rgba(60,100,50,.55)"; for (let y = 50; y < 138; y += 6) ovale(x - w / 2 + 1, y + bruit(x + y) * 4, 1.2, 2.5 + bruit(x + y + 1) * 2);      /* la mousse */
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .4; for (let y = 4; y < 136; y += 7) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 1 + bruit(x + y) * 2, y); ctx.lineTo(x - w / 2 + 1 + bruit(x + y) * 2, y + 4); ctx.stroke(); }      /* les fentes de l'écorce */
    poly([[x - w / 2 - 6, 141], [x - w / 2, 128], [x + w / 2, 128], [x + w / 2 + 7, 141]], "#1e150d");      /* les racines */
    trait([[x - w / 2, 134], [x - w / 2 - 9, 141]], "#1e150d", 1.4); trait([[x + w / 2, 133], [x + w / 2 + 10, 140]], "#1e150d", 1.2);
    // les branches du haut, qui retombent : on est sous les arbres
    for (let k = 0; k < 6; k++) { const y = -4 + k * 8, l = 14 + k * 3 + bruit(x + k) * 6;
      for (const sg of [-1, 1]) poly([[x, y - 2], [x + sg * l * .5, y + 1], [x + sg * l, y + 5 + bruit(x + k + sg) * 3], [x + sg * l * .45, y + 4], [x, y + 3]], k % 2 ? "#08110f" : "#0b1613"); }
  }
  // des fougères au bord du sentier
  for (let k = 0; k < 14; k++) {
    const x = bruit(k + 800) * L, y = bruit(k + 801) < .5 ? 142 : 166 + bruit(k + 802) * 10, h = 6 + bruit(k + 803) * 5;
    for (let f = 0; f < 5; f++) { const a = -Math.PI / 2 + (f - 2) * .45, ex = x + Math.cos(a) * h, ey = y + Math.sin(a) * h;
      ctx.strokeStyle = "#2c4626"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * h * .5, y + Math.sin(a) * h * .7 - 1, ex, ey); ctx.stroke();
      for (let j = 1; j < 6; j++) { const u = j / 6, px = x + (ex - x) * u, py = y + (ey - y) * u - Math.sin(u * Math.PI) * .8, l = 1.8 * (1 - u * .6); trait([[px, py], [px + Math.cos(a - 1.2) * l, py + Math.sin(a - 1.2) * l]], "#2c4626", .35); trait([[px, py], [px + Math.cos(a + 1.2) * l, py + Math.sin(a + 1.2) * l]], "#2c4626", .35); } }
  }
}
