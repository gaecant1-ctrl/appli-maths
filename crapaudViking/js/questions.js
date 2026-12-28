// ============================================================
//  Le crapaud et le corbeau d'Odin : la saga du Nord — LES QUESTIONS
//  Maths de 6e-5e (quelques touches de 4e) : fractions, angles et caps, équations, décimaux,
//  proportionnalité, division et durées, repérage dans le plan, priorités et calcul astucieux.
// ============================================================
const $ = id => document.getElementById(id);
const fr = s => String(s).replace(/ ([?!:;»])/g, " $1").replace(/« /g, "« ");
const lignes = s => s.replace(/ — /g, "\n").replace(/ ; /g, " ;\n").replace(/([.…)]) (?=[A-ZÀ-ÖØ-Ý(«])/g, "$1\n");
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const hasard = n => Math.floor(Math.random() * n);
const entier = (a, b) => a + hasard(b - a + 1);
const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
const melanger = t => { t = [...t]; for (let k = t.length - 1; k > 0; k--) { const j = hasard(k + 1); [t[k], t[j]] = [t[j], t[k]]; } return t; };
const choisir = t => t[hasard(t.length)];
const nb = x => String(Math.round(x * 1000) / 1000).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// ---------- Lire les réponses écrites ----------
function lireNombre(t, q) {
  const s = t.replace(/\s/g, "").replace(/−/g, "-").replace(/(lieues?|°C|°|degrés?|dm³|dm3|m³|m3|cm³|cm3|m|cm|km|kg|g|l|litres?|jours?|deniers?|pièces?|rameurs?|boucliers?|lingots?|peaux|tonneaux|h|min|€|euros?|%)$/i, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { aide: "Écris un nombre, par exemple 48 ou 7,5." };
  return { ok: Math.abs(parseFloat(s) - q.r) < 1e-9 };
}
// une fraction a/b ; une fraction égale est acceptée, sauf si on demande la forme irréductible
function lireFraction(t, q) {
  const s = t.replace(/\s/g, "");
  let m = s.match(/^(\d+)\/(\d+)$/);
  if (!m) { if (/^\d+$/.test(s)) m = [0, s, "1"]; else return { aide: "Écris une fraction avec une barre, par exemple 3/4." }; }
  const a = +m[1], b = +m[2];
  if (!b) return { aide: "Le dénominateur ne peut pas être 0." };
  const egal = a * q.b === b * q.a;
  // juste mais pas simplifiée : ce n'est pas une erreur, on demande de simplifier (la question reste posée)
  if (egal && q.irreductible && pgcd(a, b) !== 1) return { penalite: 1, aide: `${a}/${b} est égale à la bonne réponse… mais elle n'est pas simplifiée : −1 point ! Simplifie-la : divise le numérateur et le dénominateur par un même nombre (par ${[2, 3, 5, 7, 11, 13].find(p => a % p === 0 && b % p === 0) || pgcd(a, b)}, par exemple).` };
  return { ok: egal, valeur: a / b };
}
// une durée : « 2 h 15 min », « 2h15 », « 135 min »
function lireDuree(t, q) {
  const s = t.toLowerCase().replace(/\s/g, "");
  let m = s.match(/^(\d+)h(\d+)?(min)?$/), min;
  if (m) min = 60 * +m[1] + +(m[2] || 0);
  else if ((m = s.match(/^(\d+)(min)$/))) min = +m[1];
  else return { aide: "Écris une durée avec h et min, par exemple 5 h 20 min." };
  return { ok: min === q.r };
}
const duree = m => `${Math.floor(m / 60)} h${m % 60 ? " " + String(m % 60).padStart(2, "0") + " min" : ""}`;

// une mesure AVEC son unité : « 24 dm^3 », « 24 dm³ », « 12 L », « 12 litres », « 3 dm »
// q.unite : "dm3", "L" ou "dm". Sans unité : on la demande, sans pénalité ; mauvaise unité : faux, avec explication.
const UNITES = { dm3: "dm³", L: "L", dm: "dm" };
function lireMesure(t, q) {
  const s = t.replace(/\s/g, "").replace(",", ".").toLowerCase();
  const m = s.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const ex = { dm3: "24 dm^3", L: "12 L", dm: "3 dm" }[q.unite];
  if (!m) return { aide: `Écris le nombre, puis l'unité, par exemple ${ex}.` };
  const n = parseFloat(m[1]), u = m[2].replace(/³/g, "3").replace(/\^/g, "");
  const lue = /^dm3$/.test(u) ? "dm3" : /^(l|litres?)$/.test(u) ? "L" : /^dm$/.test(u) ? "dm" : u === "" ? "" : "?";
  if (lue === "") return { aide: `N'oublie pas l'unité ! Écris par exemple ${ex}.` };
  if (lue === q.unite || (q.aussiL && lue === "L")) return { ok: Math.abs(n - q.r) < 1e-9 };
  if (q.unite === "L" && lue === "dm3" && Math.abs(n - q.r) < 1e-9) return { aide: `C'est bien ${n} dm³… mais on te demande des litres : écris ${n} L.` };
  if (Math.abs(n - q.r) < 1e-9) return { ok: false, presque: `Le nombre est bon, mais pas l'unité : il fallait ${n} ${UNITES[q.unite]}.` };
  return { ok: false };
}

// ---------- Fabriquer une question ----------
function qMaths(html, r, correction, { lire = lireNombre, placeholder, ...autres } = {}) {
  return { matiere: "maths", html, r, correction, lire, placeholder, ...autres };
}
// un choix parmi plusieurs : le premier de la liste est le bon, on mélange
function qChoix(matiere, html, choix, correction, extra = {}) {
  const ordre = melanger(choix.map((c, k) => k));
  return { matiere, html, choix: ordre.map(k => choix[k]), bonne: ordre.indexOf(0), correction, ...extra };
}
const dejaPosees = new Set();
// pas de question mixte (maths + français) dans ce jeu
function qMixte() { return mPriorites(); }

function mFractionEgale() {
  const b = choisir([3, 4, 5, 6, 8]), a = entier(1, b - 1), k = entier(2, 6);
  if (pgcd(a, b) !== 1) return mFractionEgale();
  return qMaths(`Chaque rangée de planches est partagée pareil. Complète :<div class="gros">${frac(a, b)} = ${frac("?", b * k)}</div>`, a * k,
    `On passe de ${b} à ${b * k} en multipliant par ${k} : on multiplie aussi le numérateur, ${a} × ${k} = ${a * k}.`, { placeholder: "le numérateur" });
}


// ============================================================
//  ESCALE 3 — LA PIERRE RUNIQUE : les équations
// ============================================================
// une question de la pierre runique : ce qu'on sait (gravé sur la stèle de gauche), ce qu'on cherche (sur celle de droite)
const htmlRunes = s => esc(s).replace(new RegExp(`[${RUNES}]`, "g"), c => `<span class="rune">${c}</span>`);
function qRunes(sait, cherche, r, correction, { note } = {}) {
  const ph = /^(.) = \?$/.test(cherche) ? cherche : "un nombre";
  return qMaths(`<div class="etiq">On sait</div>${sait.map(l => `<div class="gros">${htmlRunes(l)}</div>`).join("")}<div class="etiq">On cherche</div><div class="gros cherche">${htmlRunes(cherche)}</div>${note ? `<div class="petit">${note}</div>` : ""}`,
    r, correction, { placeholder: ph, sait, cherche });
}
const RUNE_COMME_UN = 8;      // ᛁ, un simple trait : on le lirait « 1 » dans une équation
const runeInconnue = () => { const k = hasard(15); return k >= RUNE_COMME_UN ? k + 1 : k; };
// la rune cherchée devient « cible » (échangée avec elle si cible est déjà une autre rune de l'énoncé)
function versRunePorte(q, cible) {
  const a = q.cherche[0]; if (a === cible) return q;
  const ech = s => typeof s === "string" ? [...s].map(c => c === a ? cible : c === cible ? a : c).join("") : s;
  for (const cle of ["html", "correction", "cherche", "placeholder"]) q[cle] = ech(q[cle]);
  q.sait = q.sait.map(ech); return q;
}

// les 5 lignes de la porte (choix du prof) : seulement des additions et des soustractions, sans priorités opératoires
// 1) ᚬ + 8 = 20 ; 2) ᚬ − 7 = 4 ; 3) ᚬ + ᚬ + ᚬ = 18 ; 4) ᚬ + ᛒ + ᛒ = 40 et ᛒ = 3 ; 5) ᚬ + ᚬ + ᚬ + ᛒ = 16 et ᛒ = 4
const autreRune = r => { let b; do b = RUNES[runeInconnue()]; while (b === r); return b; };
const SANS_CORRECTION_RUNES = "Urd secoue la tête : ce n'est pas le bon nombre.";      /* pas de correction avec le calcul (choix du prof) */
function mPorteAddition() {
  const x = entier(4, 30), a = entier(3, 15), r = RUNES[runeInconnue()];
  return qRunes([`${r} + ${a} = ${x + a}`], `${r} = ?`, x, SANS_CORRECTION_RUNES);
}
function mPorteSoustraction() {
  const x = entier(8, 30), a = entier(2, x - 2), r = RUNES[runeInconnue()];
  return qRunes([`${r} − ${a} = ${x - a}`], `${r} = ?`, x, SANS_CORRECTION_RUNES);
}
function mPorteTrois() {
  const x = entier(2, 12), r = RUNES[runeInconnue()];
  return qRunes([`${r} + ${r} + ${r} = ${3 * x}`], `${r} = ?`, x, SANS_CORRECTION_RUNES);
}
function mPorteDeuxRunes() {
  const x = entier(5, 30), b = entier(2, 9), r = RUNES[runeInconnue()], o = autreRune(r);
  return qRunes([`${r} + ${o} + ${o} = ${x + 2 * b}`, `${o} = ${b}`], `${r} = ?`, x, SANS_CORRECTION_RUNES);
}
function mPorteTroisPlusUne() {
  const x = entier(2, 9), b = entier(2, 9), r = RUNES[runeInconnue()], o = autreRune(r);
  return qRunes([`${r} + ${r} + ${r} + ${o} = ${3 * x + b}`, `${o} = ${b}`], `${r} = ?`, x, SANS_CORRECTION_RUNES);
}

// ============================================================
//  ESCALE 4 — LE LAC GELÉ : les nombres décimaux (on saute sur le bloc de glace de la bonne réponse)
// ============================================================
function qcmGlace(html, bonne, f1, f2, correction) { return qChoix("maths", html, [bonne, f1, f2], correction, { court: true }); }
function mPlusPetit() {
  const u = entier(2, 9), d = entier(2, 8), c = entier(1, 9);
  const vrai = `${u},0${c}`, p1 = `${u},${d}`, p2 = `${u},${c}`;
  if (c === d) return mPlusPetit();
  return qcmGlace(`Le bloc le plus léger porte le plus petit nombre.<div class="gros">Lequel est le plus petit ?</div>`, vrai, p1, p2,
    `${vrai} a 0 dixième : c'est le plus petit. (${u},${d} et ${u},${c} ont ${d} et ${c} dixièmes.)`);
}



// ============================================================
//  ESCALE 8 — LE BIFRÖST : priorités, calcul astucieux, carrés
// ============================================================
function mPriorites() {
  const a = entier(2, 20), b = entier(2, 9), c = entier(2, 9), sorte = hasard(3);
  if (sorte === 0) return qMaths(`Heimdall grave sur la marche de l'arc-en-ciel :<div class="gros">${a} + ${b} × ${c}</div>`, a + b * c, `La multiplication d'abord : ${b} × ${c} = ${b * c}, puis ${a} + ${b * c} = ${a + b * c}.`);
  if (sorte === 1) return qMaths(`Heimdall grave sur la marche de l'arc-en-ciel :<div class="gros">(${a} + ${b}) × ${c}</div>`, (a + b) * c, `Les parenthèses d'abord : ${a} + ${b} = ${a + b}, puis ${a + b} × ${c} = ${(a + b) * c}.`);
  const p = b * c + entier(1, 20);
  return qMaths(`Heimdall grave sur la marche de l'arc-en-ciel :<div class="gros">${p} − ${b} × ${c}</div>`, p - b * c, `La multiplication d'abord : ${b} × ${c} = ${b * c}, puis ${p} − ${b * c} = ${p - b * c}.`);
}

// ============================================================
//  LES ÉNIGMES DE HUGINN, LE CORBEAU D'ODIN (en cas de danger)
// ============================================================
// des énigmes à retournement (niveau 6e) : tirées comme un paquet de cartes (voir nouvelleEnigme)
const ENIGMES_HUGINN = [
  // le reste en pourcentage : « 75 % de mes plumes sont d'argent, les 75 autres sont d'or »
  () => { const p = choisir([25, 50, 75, 80, 90, 60, 40]), r = 100 - p, u = entier(2, 9), N = r / 5 * u, total = 20 * u;
    return { texte: `${p} % de mes plumes sont d'argent, les ${N} autres sont d'or. Combien ai-je de plumes ?`, r: total,
      correction: `Les plumes d'or sont les ${r} % qui restent : ${r} % du total font ${N} plumes. ${r} %, c'est ${r / 5} fois 5 % : 5 % font ${N} : ${r / 5} = ${u} plumes, et 100 % font 20 × ${u} = ${total} plumes. (Vérification : ${total} − ${N} = ${total - N} plumes d'argent, c'est bien ${p} % de ${total}.)` }; },
  // le reste en fractions
  () => { const [[a, b], [c, d]] = choisir([[[1, 4], [1, 3]], [[1, 2], [1, 3]], [[1, 2], [1, 4]], [[1, 3], [1, 6]], [[1, 2], [1, 5]], [[1, 3], [1, 4]]]);
    const D = b * d / (b % d === 0 ? d : d % b === 0 ? b : 1), pa = a * D / b, pc = c * D / d, rl = D - pa - pc, u = entier(2, 6), total = D * u, reste = rl * u;
    const g = (a, b) => a === 1 && b === 2 ? "la moitié" : `le ${["", "", "", "tiers", "quart", "cinquième", "sixième"][b]}`;
    return { texte: `Sur les branches d'Yggdrasil, ${g(a, b)} des oiseaux sont des aigles, ${g(c, d)} sont des faucons, et les ${reste} autres sont des corbeaux. Combien y a-t-il d'oiseaux ?`, r: total,
      correction: `En ${({ 4: "quarts", 6: "sixièmes", 10: "dixièmes", 12: "douzièmes" })[D]} : ${a}/${b} = ${pa}/${D} et ${c}/${d} = ${pc}/${D}, ensemble ${pa + pc}/${D}. Les corbeaux sont les ${rl}/${D} qui restent : ${rl} part${rl > 1 ? "s" : ""} ${rl > 1 ? "font" : "fait"} ${reste}, donc une part fait ${u}, et les ${D} parts font ${total} oiseaux.` }; },
  // somme et rapport
  () => { const x = entier(4, 15), k = entier(2, 5), S = x + k * x;
    return { texte: `Loki a ${k} fois autant de graines que moi. À nous deux, nous en avons ${S}. Combien en ai-je ?`, r: x,
      correction: `Si j'ai 1 part, Loki en a ${k} : en tout ${k + 1} parts = ${S}. Une part : ${S} : ${k + 1} = ${x} graines.` }; },
  // somme et différence
  () => { const x = entier(8, 30), dlt = entier(3, 15), S = 2 * x + dlt;
    return { texte: `Loki et moi avons ${S} baies en tout. Il en a ${dlt} de plus que moi. Combien en ai-je ?`, r: x,
      correction: `Si on retire les ${dlt} baies en trop de Loki, il reste ${S - dlt} baies, partagées en deux parts égales : ${S - dlt} : 2 = ${x}.` }; },
  // l'escargot de l'Yggdrasil
  () => { const h = entier(3, 6), d = entier(1, h - 1), n = entier(4, 8), H = (n - 1) * (h - d) + h;
    return { texte: `Je grimpe dans le frêne Yggdrasil : chaque jour je monte de ${h} branches, chaque nuit je redescends de ${d} en dormant. Le sommet est à ${H} branches. Le combientième jour suis-je au sommet ?`, r: n,
      correction: `Chaque jour complet (jour + nuit) je gagne ${h - d} branches. Après ${n - 1} jours et nuits, je suis à ${(n - 1) * (h - d)} branches ; le jour ${n}, je monte de ${h} et j'arrive à ${H} : au sommet, sans redescendre !` }; },
  // les poteaux de la palissade
  () => { const e = choisir([2, 3, 4, 5]), n = entier(6, 14), L = e * n;
    return { texte: `La palissade du village mesure ${L} m. On plante un poteau tous les ${e} m, et un à chaque bout. Combien de poteaux ?`, r: n + 1,
      correction: `${L} : ${e} = ${n} intervalles. Mais il y a un poteau de plus que d'intervalles : ${n} + 1 = ${n + 1} poteaux.` }; },
  // la moitié en plus
  () => { const x = 2 * entier(6, 25);
    return { texte: `Si j'avais la moitié de mes pièces en plus, j'en aurais ${x * 3 / 2}. Combien ai-je de pièces ?`, r: x,
      correction: `Mes pièces plus leur moitié, c'est 3 moitiés = ${x * 3 / 2}. Une moitié : ${x * 3 / 2} : 3 = ${x / 2} ; donc j'ai ${x} pièces.` }; },
  // à rebours : la moitié, puis encore…
  () => { const f = entier(2, 9), e = entier(1, 5), x = 2 * (f + e);
    return { texte: `J'ai donné la moitié de mes pommes d'or à Idunn, puis encore ${e} à Freyja. Il m'en reste ${f}. Combien en avais-je ?`, r: x,
      correction: `On remonte : avant de donner ${e} pommes, j'en avais ${f} + ${e} = ${f + e}. C'était la moitié : j'en avais ${f + e} × 2 = ${x}.` }; },
  // je pense à un nombre
  () => { const x = entier(3, 15), a = entier(3, 6), b = entier(2, 12), y = a * x + b;
    return { texte: `Je pense à un nombre. Je le multiplie par ${a}, puis j'ajoute ${b} : j'obtiens ${y}. Quel est mon nombre ?`, r: x,
      correction: `On remonte le calcul : ${y} − ${b} = ${y - b}, puis ${y - b} : ${a} = ${x}. (Vérification : ${a} × ${x} + ${b} = ${y}.)` }; },
  // le nombre mystère à deux chiffres
  () => { const u = entier(1, 6), k = entier(1, 9 - u), dz = u + k;
    return { texte: `Je suis un nombre à deux chiffres. La somme de mes chiffres est ${dz + u}, et mon chiffre des dizaines dépasse de ${k} celui des unités. Qui suis-je ?`, r: 10 * dz + u,
      correction: `Dizaines + unités = ${dz + u}, et dizaines − unités = ${k}. Donc 2 × unités = ${dz + u - k} : unités = ${u}, dizaines = ${dz}. C'est ${10 * dz + u}.` }; },
  // la réduction
  () => { const p = choisir([10, 20, 25, 50]), prix = choisir([20, 40, 60, 80, 120]);
    return { texte: `Un marchand de Hedeby vend un bouclier ${prix} pièces, mais il me fait ${p} % de réduction. Combien vais-je payer ?`, r: prix * (100 - p) / 100,
      correction: `${p} % de ${prix}, c'est ${prix} × ${p} : 100 = ${prix * p / 100} pièces de réduction. Je paie ${prix} − ${prix * p / 100} = ${prix * (100 - p) / 100} pièces.` }; },
];

// ============================================================
//  LES ÉNIGMES DE HEIMDALL, au pied d'Asgard (la dernière escale) : des problèmes à raisonner, comme ceux de Huginn,
//  de plus en plus difficiles ; jamais deux fois la même sorte dans une partie
// ============================================================
const r3h = v => Math.round(v * 1000) / 1000;
const ENIGMES_HEIMDALL = {
  // un pourcentage de réduction simple : 10 % (diviser par 10), 20 % (diviser par 5), 25 % (diviser par 4)
  remise: () => { const p = choisir([10, 20, 25]), prix = choisir({ 10: [30, 50, 70, 80, 120, 150], 20: [20, 40, 50, 60, 80, 100], 25: [20, 40, 60, 80, 100, 120] }[p]), [div, mot] = { 10: [10, "1/10, donc on divise par 10"], 20: [5, "1/5, donc on divise par 5"], 25: [4, "1/4, donc on divise par 4 (la moitié de la moitié)"] }[p], red = prix / div;
    return qMaths(`« Au pied du pont, le marchand d'Asgard vend une corne à boire <b>${prix} deniers</b>. Pour Jól, il fait une réduction de <b>${p} %</b>. Combien la paieras-tu ? »`, prix - red,
      `${p} % = ${p}/100 = ${mot} : ${prix} : ${div} = ${red} deniers de réduction. On paie ${prix} − ${red} = ${prix - red} deniers.`, { placeholder: "le prix en deniers" }); },
  // les décimaux : des heures décimales en heures et minutes
  dureeDec: () => { const h = choisir([1.2, 1.4, 1.6, 1.8, 2.3, 2.4, 2.7, 3.1, 0.9, 1.25, 2.75, 0.45]), m = Math.round(h * 60), e = Math.floor(h), dm = Math.round((h - e) * 60);
    return qMaths(`« Je monte la garde au bout du pont pendant <b>${nb(h)} h</b> sans cligner des yeux. Combien de temps est-ce, en heures et minutes ? »`, m,
      `Attention : une heure fait 60 minutes, pas 100 ! ` + (e ? `${nb(h)} h = ${e} h + ${nb(r3h(h - e))} h, et ${nb(r3h(h - e))} h = ${nb(r3h(h - e))} × 60 min = ${dm} min. Donc ${nb(h)} h = ${duree(m)} (et non ${e} h ${String(nb(h)).split(",")[1]} min !).` : `${nb(h)} h = ${nb(h)} × 60 min = ${dm} min.`), { lire: lireDuree, placeholder: "… h … min" }); },
  // et l'inverse : des heures et minutes en heures décimales
  dureeHeures: () => { const [e, mi] = choisir([[2, 15], [1, 30], [3, 45], [1, 6], [2, 12], [1, 24], [4, 30], [2, 48], [1, 36]]), r = r3h(e + mi / 60);
    return qMaths(`« J'ai dormi <b>${e} h ${mi} min</b> en tout cette année. Écris cette durée en heures, avec une virgule. »`, r,
      `${mi} min, c'est ${mi}/60 d'heure : ${mi} : 60 = ${nb(r3h(mi / 60))}. Donc ${e} h ${mi} min = ${nb(r)} h (et non ${e},${mi} h !).`, { placeholder: "en heures" }); },
  // les marches du pont
  marches: () => { const hm = choisir([0.15, 0.25, 0.35, 0.45, 0.4, 0.6, 0.75]), n = choisir([10, 20, 30, 12, 8]), r = r3h(hm * n);
    return qMaths(`« Chaque marche de l'arc-en-ciel mesure <b>${nb(hm)} m</b> de haut. De combien de mètres monte-t-on en gravissant ${n} marches ? »`, r,
      `${n} × ${nb(hm)} = ${nb(r)} : on monte de ${nb(r)} m.`, { placeholder: "en mètres" }); },
  // l'hydromel des dieux
  hydromel: () => { const [c, n] = choisir([[0.25, 18], [0.25, 14], [0.5, 9], [0.2, 15], [0.75, 8], [0.4, 12], [0.3, 10]]), V = r3h(c * n);
    return qMaths(`« Dans mon tonneau, il reste <b>${nb(V)} L</b> d'hydromel. Combien de cornes de <b>${nb(c)} L</b> puis-je remplir ? »`, n,
      `On cherche combien de fois ${nb(c)} L dans ${nb(V)} L : ${nb(V)} : ${nb(c)} = ${n}. Vérification : ${n} × ${nb(c)} = ${nb(V)}.`, { placeholder: "nombre de cornes" }); },
  // mon armure
  armure: () => { const a = r3h(entier(105, 395) / 100), d = r3h(entier(5, 25) / 10), e = r3h(a + d), t = r3h(a + e);
    return qMaths(`« Mon cor Gjallarhorn pèse <b>${nb(a)} kg</b>. Mon épée pèse <b>${nb(d)} kg</b> de plus que lui. Combien pèsent mon cor et mon épée ensemble ? »`, t,
      `L'épée pèse ${nb(a)} + ${nb(d)} = ${nb(e)} kg. Ensemble : ${nb(a)} + ${nb(e)} = ${nb(t)} kg. (On aligne bien les virgules !)`, { placeholder: "en kg" }); },
  // les intervalles : couper une poutre
  hache: () => { const e = choisir([2, 3, 4, 5]), n = entier(5, 12), L = e * n;
    return qMaths(`« Pour réparer ma tour, je coupe une poutre de ${L} m en morceaux de ${e} m. Combien de coups de hache dois-je donner ? »`, n - 1,
      `${L} : ${e} = ${n} morceaux. Mais le dernier morceau ne se coupe pas : il faut un coup de moins que de morceaux, ${n} − 1 = ${n - 1} coups.`); },
  // le sommeil de Heimdall
  sommeil: () => { const h = choisir([2, 3, 4, 6]), m = entier(3, 9);
    return qMaths(`« Je dors moins qu'un oiseau : ${m} minutes toutes les ${h} heures, pas plus. Combien de minutes est-ce que je dors en un jour entier ? »`, 24 / h * m,
      `Un jour, c'est 24 heures : 24 : ${h} = ${24 / h} sommes de ${m} minutes, soit ${24 / h} × ${m} = ${24 / h * m} minutes.`); },
  // à rebours
  rebours: () => { const x = entier(6, 25), a = choisir([2, 3, 4]), b = entier(3, 15), y = a * x - b;
    return qMaths(`« J'ai compté les marches de l'arc-en-ciel. J'ai multiplié leur nombre par ${a}, puis j'ai enlevé ${b} : j'ai trouvé ${y}. Combien y a-t-il de marches ? »`, x,
      `On remonte le calcul à l'envers : ${y} + ${b} = ${y + b}, puis ${y + b} : ${a} = ${x}. (Vérification : ${a} × ${x} − ${b} = ${y}.)`); },
  // les parenthèses qui rapportent le plus
  parentheses: () => { const a = entier(3, 9), b = entier(3, 9), c = entier(4, 12);
    return qMaths(`« Sur ma porte sont gravés deux calculs : <b>(${a} × ${b}) + ${c}</b> et <b>${a} × (${b} + ${c})</b>. Lequel donne le plus grand résultat ? Donne ce résultat. »`, a * (b + c),
      `On calcule d'abord ce qui est entre parenthèses. (${a} × ${b}) + ${c} = ${a * b} + ${c} = ${a * b + c}. ${a} × (${b} + ${c}) = ${a} × ${b + c} = ${a * (b + c)}. Le plus grand, c'est ${a * (b + c)}.`); },
  // les marches d'étoiles : 1, 3, 5, 7…
  impairs: () => { const n = entier(5, 12);
    return qMaths(`« Sur la 1re marche de l'arc-en-ciel brille 1 étoile, sur la 2e 3 étoiles, sur la 3e 5 étoiles, et ainsi de suite (2 de plus à chaque marche). Combien d'étoiles en tout sur les ${n} premières marches ? »`, n * n,
      `On additionne 1 + 3 + 5 + … jusqu'à la ${n}e marche (qui porte ${2 * n - 1} étoiles). Astuce : 1 = 1², 1 + 3 = 4 = 2², 1 + 3 + 5 = 9 = 3²… La somme des ${n} premiers nombres impairs, c'est ${n}² = ${n} × ${n} = ${n * n}.`); },
  // la balance : boucliers et casques
  balance: () => { const bo = entier(4, 9), ca = entier(2, 6), X = 3 * bo + 2 * ca, Y = bo + 2 * ca;
    return qMaths(`« Dans ma réserve, 3 boucliers et 2 casques pèsent ${X} kg. 1 bouclier et 2 casques pèsent ${Y} kg. Combien pèse un bouclier ? »`, bo,
      `On compare les deux pesées : la première a 2 boucliers de plus que la seconde, et ${X} − ${Y} = ${X - Y} kg de plus. Donc 2 boucliers pèsent ${X - Y} kg, et un bouclier ${X - Y} : 2 = ${bo} kg.`); },
  // le partage à trois
  partage: () => { const x = entier(5, 20), d = entier(2, 8), S = 3 * x + 3 * d;
    return qMaths(`« Thor, Freyja et moi nous partageons ${S} pommes d'or. Thor en a ${d} de plus que moi, et Freyja ${d} de plus que Thor. Combien en ai-je ? »`, x,
      `Thor a ${d} de plus que moi, Freyja ${2 * d} de plus que moi : en tout ${d} + ${2 * d} = ${3 * d} pommes « en trop ». Il reste ${S} − ${3 * d} = ${S - 3 * d}, à partager en 3 parts égales : ${S - 3 * d} : 3 = ${x}.`); },
  // la longueur du pont
  pont: () => { const [f1, f2, reste, nom] = choisir([[3, 2, 1 / 3, "le tiers"], [4, 3, 1 / 2, "le quart"], [2, 2, 1 / 4, "la moitié"]]), R = entier(4, 15), L = R / reste;
    const ab = { 2: "la moitié", 3: "le tiers" }[f2];
    return qMaths(`« Un voyageur a parcouru ${nom} de mon pont, puis ${ab} de ce qui lui restait. Il lui reste encore ${R} lieues. Combien de lieues mesure le Bifröst ? »`, L,
      `Après ${nom}, il reste ${f1 - 1}/${f1} du pont. Il en parcourt ${ab} : il reste ${f2 - 1}/${f2} de ${f1 - 1}/${f1}, soit ${reste === 1 / 2 ? "1/2" : reste === 1 / 3 ? "1/3" : "1/4"} du pont. Cette part fait ${R} lieues, donc le pont en fait ${R} × ${1 / reste} = ${L}.`); }
};
// la k-ième énigme (k = nombre de bonnes réponses déjà données) : on monte en difficulté, sans redite
const ORDRE_HEIMDALL = [["marches", "hache", "sommeil"], ["dureeDec", "hydromel", "rebours"], ["armure", "dureeHeures", "parentheses"], ["dureeDec", "hydromel", "balance"], ["remise"], ["armure", "partage", "impairs"], ["dureeHeures", "pont", "dureeDec"]];
let heimdallVues = [];
function enigmeHeimdall(k) {
  if (k === 0) heimdallVues = [];
  const libres = ORDRE_HEIMDALL[Math.min(k, ORDRE_HEIMDALL.length - 1)].filter(n => !heimdallVues.includes(n)), pool = libres.length ? libres : Object.keys(ENIGMES_HEIMDALL).filter(n => !heimdallVues.includes(n));
  const nom = choisir(pool.length ? pool : Object.keys(ENIGMES_HEIMDALL)); heimdallVues.push(nom);
  const q = ENIGMES_HEIMDALL[nom]();
  q.html = `<div class="muninn-dit">Heimdall, le gardien du pont, pose son énigme :</div>${q.html}`;
  return q;
}
// un paquet de cartes : les sortes d'énigmes, mélangées ; aucune ne revient avant que toutes soient passées.
// Le paquet est rangé dans la fiche de l'élève (enregistrée), il survit donc au rechargement de la page.
function nouvelleEnigme() {
  const E = typeof eleve === "object" && eleve ? eleve : {}, n = ENIGMES_HUGINN.length;
  let pile = (E.pileHuginn || []).filter(k => Number.isInteger(k) && k < n);
  if (!pile.length) { pile = melanger([...Array(n).keys()]); if (n > 1 && pile[0] === E.derniereHuginn) pile.push(pile.shift()); }      /* pas deux fois la même à la jonction de deux paquets */
  const k = pile.shift();
  E.pileHuginn = pile; E.derniereHuginn = k; if (typeof sauverEleve === "function") sauverEleve();
  return ENIGMES_HUGINN[k]();
}

// ============================================================
//  MUNINN, LA MÉMOIRE D'ODIN… QUI OUBLIE TOUT : il affirme un résultat faux, l'élève le corrige
//  (une question par escale ; choix = true : trois réponses à choisir, pour le lac gelé)
// ============================================================
let muninnVu = false, dernierMuninn = -1;
// Loki, le dieu menteur, affirme une règle ou un résultat : tantôt vrai, tantôt une erreur courante. À l'élève de dire « Vrai » ou « Faux ».
// (les noms internes qMuninn / q.muninn sont gardés : c'est le même rendez-vous, une fois par escale)
let dernierVraiLoki = [];
// Loki affirme une règle ou un résultat : tantôt c'est vrai, tantôt c'est une ERREUR COURANTE (celle que font souvent les élèves).
// Chaque ruse : [la version vraie, l'erreur courante, l'explication]
const RUSES_LOKI = [
  () => { const e = entier(2, 8), a = entier(1, 8), b = (() => { let v; do v = entier(11, a > 1 ? a * 10 - 1 : 19); while (v % 10 === 0); return v; })(); const x = `${e},${a}`, y = `${e},${b}`, xg = a * 10 > b;
    return xg ? [`${x} est plus grand que ${y}`, `${y} est plus grand que ${x}, car ${b} est plus grand que ${a}`, `On compare chiffre par chiffre : ${x} = ${e},${a}0 ; aux dixièmes, ${a} > ${Math.floor(b / 10)}, donc ${x} > ${y}. La longueur du nombre ne compte pas !`]
      : [`${y} est plus grand que ${x}`, `${x} est plus grand que ${y}`, `${x} = ${e},${a}0 : on compare ${a}0 centièmes et ${b} centièmes.`]; },
  () => ["Multiplier un nombre par 0,5, c'est en prendre la moitié", "Quand on multiplie un nombre, le résultat est toujours plus grand", "Multiplier par un nombre plus petit que 1 rend plus petit : 8 × 0,5 = 4."],
  () => { const a = entier(2, 9), b = entier(1, 9); return [`${a},${b} × 10 = ${a}${b}`, `${a},${b} × 10 = ${a},${b}0 : on ajoute un zéro`, `Multiplier par 10, c'est décaler les chiffres d'un rang (la virgule « avance ») : ${a},${b} × 10 = ${a}${b}. Et ${a},${b}0 = ${a},${b}, ça ne change rien !`]; },
  () => ["1/3 + 1/3 = 2/3", "1/3 + 1/4 = 2/7", "On n'ajoute pas les dénominateurs ! 1/3 + 1/3 = 2/3 (deux tiers). Pour 1/3 + 1/4, il faut d'abord le même dénominateur : 4/12 + 3/12 = 7/12."],
  () => ["1/4 est plus grand que 1/5", "1/5 est plus grand que 1/4, car 5 est plus grand que 4", "Partager en 5, ça fait des parts plus petites que partager en 4 : 1/4 > 1/5."],
  () => { const a = entier(2, 9), b = entier(2, 6), c = entier(2, 6); return [`(${a} + ${b}) × ${c} = ${(a + b) * c}`, `(${a} + ${b}) × ${c} = ${a + b * c}`, `On calcule d'abord ce qui est entre parenthèses : ${a} + ${b} = ${a + b}, puis ${a + b} × ${c} = ${(a + b) * c}. (${a + b * c}, c'est ${a} + (${b} × ${c}) : un autre calcul !)`]; },
  () => { const a = entier(3, 9); return [`Le carré de ${a}, c'est ${a * a}`, `Le carré de ${a}, c'est ${2 * a}`, `Le carré de ${a}, c'est ${a} × ${a} = ${a * a}, pas ${a} × 2.`]; },
  () => ["Diviser par 0,5, c'est multiplier par 2", "Une division donne toujours un résultat plus petit", "Dans 6, combien de fois 0,5 ? 12 fois : 6 : 0,5 = 12. Diviser par un nombre plus petit que 1 rend plus grand."],
  () => { const e = entier(1, 9), d = entier(1, 9); return [`${e},${d} et ${e},${d}0 sont égaux`, `${e},${d}0 est plus grand que ${e},${d}`, `${d} dixièmes = ${d}0 centièmes : ${e},${d} = ${e},${d}0. Un zéro à la fin de la partie décimale ne change rien.`]; },
  () => { const n = choisir([40, 60, 80, 120, 150]); return [`10 % de ${n}, c'est ${n / 10}`, `10 % de ${n}, c'est ${n - 10}`, `10 %, c'est 10 sur 100, donc un dixième : ${n} : 10 = ${n / 10}. Ce n'est pas « enlever 10 ».`]; },
  () => { const n = choisir([13, 23, 43, 53, 73, 83]); return [`Un nombre est divisible par 3 quand la somme de ses chiffres est divisible par 3`, `${n} est divisible par 3, puisqu'il se termine par 3`, `Ce n'est pas le dernier chiffre qui compte : on additionne les chiffres. ${String(n)[0]} + 3 = ${+String(n)[0] + 3}, pas divisible par 3, donc ${n} non plus.`]; },
  () => { const n = choisir([20, 40, 80, 100]); return [`Les 3/4 de ${n}, c'est ${n / 4 * 3}`, `Les 3/4 de ${n}, c'est ${n / 4}`, `On partage ${n} en 4 : ${n / 4} ; puis on prend 3 parts : 3 × ${n / 4} = ${n / 4 * 3}.`]; },
  () => ["1,5 h, c'est 1 h 30 min", "1,5 h, c'est 1 h 50 min", "Une heure a 60 minutes, pas 100 : 0,5 h, c'est la moitié d'une heure, 30 min."],
  () => ["2/5 = 4/10", "2/5 = 3/6, car on a ajouté 1 en haut et 1 en bas", "Pour une fraction égale, on multiplie (ou divise) le haut et le bas par le même nombre : 2/5 = 4/10 car 2 × 2 = 4 et 5 × 2 = 10. Ajouter ne marche pas : 2/5 = 0,4 mais 3/6 = 0,5."],
  () => { const b = entier(3, 9), d = (() => { let v; do v = entier(3, 9); while (v === b); return v; })(), a = entier(1, b - 1), c = entier(1, d - 1);
    return [`${a}/${b} + ${c}/${b} = ${a + c}/${b}`, `${a}/${b} + ${c}/${d} = ${a + c}/${b + d}`, `On n'ajoute jamais les dénominateurs ! Avec le même dénominateur, on ajoute les numérateurs : ${a}/${b} + ${c}/${b} = ${a + c}/${b}. Sinon, il faut d'abord écrire les deux fractions avec le même dénominateur : ${a}/${b} + ${c}/${d} = ${a * d}/${b * d} + ${c * b}/${b * d} = ${a * d + c * b}/${b * d}.`]; },
  () => { const b = entier(3, 9), a = entier(1, b - 1), n = entier(2, 5);
    return [`${a}/${b} × ${n} = ${a * n}/${b}`, `${a}/${b} × ${n} = ${a * n}/${b * n}`, `Multiplier une fraction par ${n}, c'est prendre ${n} fois ${a}/${b} : on multiplie le numérateur seulement, ${a * n}/${b}. Et ${a * n}/${b * n} = ${a}/${b} : ça ne change rien !`]; },
  () => { const b = entier(3, 9), a = entier(1, b - 1), c = entier(1, b - 1);
    return [`${a}/${b} + ${c}/${b} = ${a + c}/${b}`, `${a}/${b} + ${c}/${b} = ${a + c}/${2 * b}`, `Des parts de ${b} plus des parts de ${b}, ça reste des parts de ${b} : on ajoute les numérateurs et on garde le dénominateur, ${a + c}/${b}.`]; },
  () => ["1/4 = 0,25", "1/4 = 0,4", "1/4, c'est 1 partagé en 4 : 1 : 4 = 0,25. Ce n'est pas « 0 virgule 4 » !"],
  () => ["0,5 = 1/2", "0,5 = 1/5", "0,5, c'est 5 dixièmes : 5/10 = 1/2. Et 1/5 = 0,2."],
  () => ["3/4 = 0,75", "3/4 = 4/3", "3/4 : 3 parts sur 4, c'est moins que 1 (0,75). 4/3, c'est plus que 1 : ce n'est pas la même fraction !"],
  () => { const a = entier(2, 9), b = entier(2, 9); return [`0,${a} × 0,${b} = ${nb(a * b / 100)}`, `0,${a} × 0,${b} = ${nb(a * b / 10)}`, `${a} × ${b} = ${a * b}, puis la virgule : 1 chiffre après la virgule dans chaque nombre, donc 2 dans le résultat : ${nb(a * b / 100)}.`]; },
  () => { const e = entier(2, 9), d = entier(1, 9), n = e + entier(1, 5); return [`${n} − ${e},${d} = ${nb(n - e - d / 10)}`, `${n} − ${e},${d} = ${n - e},${d}`, `${n} = ${n},0 : on aligne les virgules, ${n},0 − ${e},${d} = ${nb(n - e - d / 10)}. Vérification : ${nb(n - e - d / 10)} + ${e},${d} = ${n}.`]; },
  () => { const [a, b] = choisir([[3, 5], [1, 4], [3, 4], [2, 5], [4, 5], [7, 10], [3, 10], [9, 20], [7, 20], [11, 25], [1, 5], [3, 20]]), p = a * 100 / b;
    return [choisir([`${a}/${b} × 100 = ${p}`, `${a}/${b} × 100 % = ${p} %`]), `${a}/${b} × 100 = ${p} %`, `Attention à l'écriture : ${a}/${b} × 100 = ${p} (un nombre), et ${a}/${b} × 100 % = ${p} %. Mais « ${a}/${b} × 100 = ${p} % » est faux : ${p} % vaut ${p}/100 = ${nb(p / 100)}, pas ${p} ! On peut écrire ${a}/${b} = ${p} %.`]; },
  // pourcentage ↔ fraction : un pourcentage, c'est une fraction sur 100
  () => { const [p, a, b, faux, pourquoi] = choisir([
      [25, 1, 4, "3/10", "3/10 = 30/100 = 30 %, pas 25 %"], [25, 1, 4, "2/5", "on ne coupe pas 25 en « 2 » et « 5 » : 2/5 = 40/100 = 40 %"], [25, 1, 4, "1/25", "1/25 = 4/100 = 4 %"],
      [75, 3, 4, "7/5", "7/5 = 140/100 = 140 %, c'est plus que le tout"], [75, 3, 4, "7/10", "7/10 = 70/100 = 70 %"],
      [50, 1, 2, "1/5", "1/5 = 20/100 = 20 %"], [20, 1, 5, "1/20", "1/20 = 5/100 = 5 %"], [20, 1, 5, "1/4", "1/4 = 25/100 = 25 %"],
      [10, 1, 10, "1/100", "1/100 = 1 %"], [30, 3, 10, "1/3", "1/3, c'est environ 33 % (3 × 33 = 99), pas 30 %"], [40, 2, 5, "1/4", "1/4 = 25/100 = 25 %"]]);
    return [`${p} % = ${a}/${b}`, `${p} % = ${faux}`, `${p} %, c'est ${p}/100 = ${a}/${b} (on divise en haut et en bas par ${100 / b}). Et ${pourquoi}.`]; },
  () => { const p = choisir([25, 50, 75, 20, 40, 5]); return [`${p} % = ${nb(p / 100)}`, `${p} % = ${nb(p / 10)}`, `${p} % = ${p}/100 = ${nb(p / 100)} (${p} centièmes). ${nb(p / 10)}, ce serait ${p * 10} % !`]; },
  () => ["0,1 + 0,2 = 0,3", "0,7 + 0,5 = 0,12", "7 dixièmes + 5 dixièmes = 12 dixièmes = 1,2 (et non 0,12)."]
];
let lokiFile = [];
function qMuninn() {
  if (!lokiFile.length) { lokiFile = melanger([...RUSES_LOKI.keys()]); if (lokiFile[0] === dernierMuninn) lokiFile.push(lokiFile.shift()); }
  const k = lokiFile.shift(); dernierMuninn = k;
  let vrai = Math.random() < .5; if (dernierVraiLoki.length >= 2 && dernierVraiLoki.slice(-2).every(v => v === vrai)) vrai = !vrai; dernierVraiLoki.push(vrai);
  const [juste, faux, expl] = RUSES_LOKI[k]();
  const dit = `${vrai ? juste : faux}. ${choisir(["Fais-moi confiance !", "Croix de bois, croix de fer !", "Je ne mens jamais !", "Tout le monde le sait !", "Parole de dieu !"])}`;
  const intro = muninnVu ? "" : "Je suis Loki… et moi, je ne mens jamais, bien sûr. ";
  muninnVu = true;
  const correction = vrai ? `Pour une fois, Loki a dit la vérité ! ${expl}` : `Loki a menti : c'est une erreur courante ! ${expl}`;
  return { matiere: "maths", html: `<div class="muninn-dit">Loki affirme : « ${dit} »</div>Vrai ou faux ?`, choix: ["Vrai", "Faux"], bonne: vrai ? 0 : 1, correction, court: true, muninn: true, bulle: `${intro}Hé hé… ${dit}` };
}


// ============================================================
//  LA BATAILLE DE BOULES DE NEIGE : les nombres relatifs
// ============================================================
const rel = n => n < 0 ? `(−${-n})` : `(+${n})`;

// ============================================================
//  L'IGLOO : les volumes
// ============================================================
function mVolumeBloc() {
  const a = entier(2, 6), b = entier(2, 5), c = entier(2, 4);
  return qMaths(`Skadi taille un bloc de neige en forme de pavé : <b>${a} dm × ${b} dm × ${c} dm</b>.<div class="gros">Quel est son volume ?</div><div class="petit">Donne le volume avec son unité, par exemple 24 dm^3.</div>`, a * b * c,
    `Volume d'un pavé = longueur × largeur × hauteur : ${a} × ${b} × ${c} = ${a * b * c} dm³. On écrit ${a * b * c} dm^3.`, { lire: lireMesure, unite: "dm3", placeholder: "le volume, ex. 24 dm^3" });
}
function mCubes() {
  const a = entier(2, 5);
  return qMaths(`Le bloc de glace de l'entrée est un <b>cube</b> de ${a} dm de côté.<div class="gros">Quel est son volume ?</div><div class="petit">Pense aux petits cubes de 1 dm³ qu'il faut pour le remplir. Donne le volume avec son unité, par exemple 24 dm^3.</div>`, a * a * a,
    `${a} × ${a} × ${a} = ${a * a * a} : il faut ${a * a * a} petits cubes de 1 dm³, le volume est ${a * a * a} dm³. On écrit ${a * a * a} dm^3.`, { lire: lireMesure, unite: "dm3", placeholder: "le volume, ex. 24 dm^3" });
}
// la glace qui fond : l'eau obtenue occupe environ 10 % de volume en moins (en réalité un peu plus de 8 %)
function mFonte() {
  const v = entier(1, 3), perte = v / 10, r = Math.round((v - perte) * 10) / 10;
  return qMaths(`Skadi fait fondre <b>${v} dm³</b> de glace dans sa marmite pour avoir de l'eau. En fondant, la glace perd environ <b>10 %</b> de son volume.<div class="gros">Quel volume d'eau obtient-elle ?</div><div class="petit">Donne le volume avec son unité, par exemple 0,5 dm^3.</div>`, r,
    `10 % de ${v} dm³ = ${v} × 10 : 100 = ${nb(perte)} dm³. L'eau occupe ${v} − ${nb(perte)} = ${nb(r)} dm³ (soit ${nb(r)} L). On écrit ${nb(r)} dm^3.`, { lire: lireMesure, unite: "dm3", aussiL: true, placeholder: "le volume, ex. 0,5 dm^3" });
}
function mNombreBlocs() {
  const v = choisir([6, 8, 12]), n = 10 * entier(4, 9);      // un vrai mur : 40 à 90 blocs
  return qMaths(`Chaque bloc de neige a un volume de <b>${v} dm³</b>. Le mur de l'igloo a un volume de <b>${v * n} dm³</b>.<div class="gros">Combien de blocs a-t-il fallu ?</div><div class="petit">Ici, on compte des blocs : écris seulement le nombre de blocs, par exemple 7.</div>`, n,
    `${v * n} dm³ : ${v} dm³ = ${n} : il a fallu ${n} blocs.`, { placeholder: "le nombre de blocs" });
}
function mHauteurPave() {
  const a = entier(2, 6), b = entier(2, 5), c = entier(2, 6);
  return qMaths(`Un bloc de neige mesure <b>${a} dm</b> de long et <b>${b} dm</b> de large. Son volume est <b>${a * b * c} dm³</b>.<div class="gros">Quelle est sa hauteur ?</div><div class="petit">C'est une longueur : donne-la avec son unité, par exemple 3 dm.</div>`, c,
    `L'aire de la base : ${a} × ${b} = ${a * b} dm². Hauteur = ${a * b * c} : ${a * b} = ${c} dm. On écrit ${c} dm.`, { lire: lireMesure, unite: "dm", placeholder: "la hauteur, ex. 3 dm" });
}



// ============================================================
//  JÓL, LA FÊTE DU MILIEU DE L'HIVER : les durées
// ============================================================
const hm = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;


// ============================================================
//  LE CHANTIER DE BIRKA : les fractions qu'on VOIT, sur les boucliers du râtelier
//  peindre : on clique les boucliers à peindre ; lire : une partie est peinte, on donne la fraction
// ============================================================
// la disposition : des rangées de b boucliers quand c'est possible (une colonne = 1/b)
function rangement(n, b) {
  if (b >= 3 && b <= 10 && n / b <= 5) return { cols: b, rows: n / b };
  for (const c of [10, 9, 8, 7, 6, 5, 4]) if (n % c === 0 && n / c <= 5) return { cols: c, rows: n / c };
  return { cols: 10, rows: Math.ceil(n / 10) };
}
function tirerFractionBoucliers(aide) {
  for (;;) {
    const n = choisir([12, 16, 18, 20, 24, 30, 32, 36, 40]), b = choisir([2, 3, 4, 5, 6, 8, 10].filter(d => n % d === 0 && (!aide || (d >= 3 && n / d <= 5)))), a = entier(1, b - 1);
    if (b && pgcd(a, b) === 1 && n * a / b <= 20) return { n, a, b };
  }
}
function qBoucliersPeindre(P, aide) {
  const { n, a, b } = tirerFractionBoucliers(aide), { cols } = aide ? rangement(n, b) : rangement(n, 0), cible = n * a / b;
  P.rack = { n, cols, couleurs: Array(n).fill(null), peindre: true };
  return { matiere: "maths", peindre: true, placer: true, cible,
    html: `Le drakkar portera <b>${n} boucliers</b>.<div class="gros">Peins en rouge ${frac(a, b)} des boucliers.</div>`,
    correction: `${a}/${b} de ${n} : ${n} : ${b} = ${n / b}, puis ${n / b} × ${a} = ${cible} boucliers rouges.${aide && cols === b ? ` Sur le râtelier, chaque rangée a ${b} boucliers : il fallait en peindre ${a} par rangée.` : ""}` };
}
function qBoucliersLire(P) {
  const [a, b] = choisir([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8]]);
  const n = choisir([12, 16, 18, 20, 24, 30, 32, 36, 40].filter(m => m % b === 0 && m / b >= 2)), p = n * a / b;
  const couleurs = Array(n).fill(null); melanger([...Array(n).keys()]).slice(0, p).forEach(i => couleurs[i] = "rouge");
  P.rack = { n, cols: rangement(n, 0).cols, couleurs, peindre: false };
  return qMaths(`Njörd a déjà peint des boucliers en rouge.<div class="gros">Quelle fraction des boucliers est rouge ?</div><div class="petit">Compte-les sur le râtelier. Écris la fraction sous forme irréductible.</div>`, 0,
    `${p} boucliers rouges sur ${n} : ${p}/${n}. On divise par ${n / b} : ${p}/${n} = ${a}/${b}.`, { lire: lireFraction, a, b, irreductible: true, placeholder: "une fraction" });
}
function qBoucliersSomme(P) {
  const [a, b, c, d] = choisir([[1, 4, 1, 8], [1, 3, 1, 6], [1, 2, 1, 4], [1, 6, 1, 3], [1, 4, 3, 8], [2, 5, 1, 10], [1, 8, 1, 2]]);
  const n = choisir([24, 40, 16, 32, 36, 30, 12, 20].filter(m => m % b === 0 && m % d === 0)), r = n * a / b, bl = n * c / d;
  const couleurs = Array(n).fill(null); const ordre = melanger([...Array(n).keys()]); ordre.slice(0, r).forEach(i => couleurs[i] = "rouge"); ordre.slice(r, r + bl).forEach(i => couleurs[i] = "bleu");
  P.rack = { n, cols: rangement(n, 0).cols, couleurs, peindre: false };
  const N = r + bl, g = pgcd(N, n);
  return qMaths(`${frac(a, b)} des boucliers sont rouges, ${frac(c, d)} sont bleus.<div class="gros">Quelle fraction des boucliers est peinte ?</div><div class="petit">Tu peux compter sur le râtelier, ou calculer ${frac(a, b)} + ${frac(c, d)}. Écris-la sous forme irréductible.</div>`, 0,
    `${r} rouges + ${bl} bleus = ${N} boucliers peints sur ${n} : ${N}/${n}${g > 1 ? ` = ${N / g}/${n / g}` : ""}. Par le calcul : ${a}/${b} + ${c}/${d} = ${N / g}/${n / g}.`, { lire: lireFraction, a: N / g, b: n / g, irreductible: true, placeholder: "une fraction" });
}

// les pourcentages sur le râtelier : un pourcentage, c'est une fraction sur 100
const PCT_FRACTION = { 10: [1, 10], 20: [1, 5], 25: [1, 4], 30: [3, 10], 40: [2, 5], 50: [1, 2], 60: [3, 5], 70: [7, 10], 75: [3, 4], 80: [4, 5], 90: [9, 10] };
function tirerPourcentBoucliers() {
  for (;;) {
    const n = choisir([10, 20, 40, 50]), pct = +choisir(Object.keys(PCT_FRACTION)), c = n * pct / 100;
    if (Number.isInteger(c) && c >= 2 && c <= 30) return { n, pct, c, a: PCT_FRACTION[pct][0], b: PCT_FRACTION[pct][1] };
  }
}
function qBoucliersPeindrePct(P) {
  const { n, pct, c, a, b } = tirerPourcentBoucliers(), { cols } = rangement(n, b);
  P.rack = { n, cols, couleurs: Array(n).fill(null), peindre: true };
  return { matiere: "maths", peindre: true, placer: true, cible: c,
    html: `Le drakkar portera <b>${n} boucliers</b>.<div class="gros">Peins en rouge ${pct} % des boucliers.</div><div class="petit">${pct} %, c'est ${pct} sur 100 : ${frac(pct, 100)}.</div>`,
    correction: `${pct} % = ${pct}/100 = ${a}/${b}. Et ${a}/${b} de ${n} : ${n} : ${b} = ${n / b}, puis ${n / b} × ${a} = ${c} boucliers rouges.${100 % n === 0 ? ` (Autre chemin : ${n} boucliers, c'est 100 : ${100 / n} ; ${pct} : ${100 / n} = ${c}.)` : ""}` };
}
function qBoucliersLirePct(P) {
  const { n, pct, c, a, b } = tirerPourcentBoucliers();
  const couleurs = Array(n).fill(null); melanger([...Array(n).keys()]).slice(0, c).forEach(i => couleurs[i] = "rouge");
  P.rack = { n, cols: rangement(n, 0).cols, couleurs, peindre: false };
  const k = 100 / n;
  return qMaths(`Njörd a déjà peint des boucliers en rouge.<div class="gros">Quel pourcentage des boucliers est rouge ?</div><div class="petit">Compte-les sur le râtelier. Un pourcentage, c'est une fraction sur 100 : écris le nombre de boucliers rouges sur 100.</div>`, pct,
    `${c} boucliers rouges sur ${n} : ${c}/${n}${Number.isInteger(k) ? ` = ${c * k}/100 (on multiplie en haut et en bas par ${k})` : ` = ${a}/${b} = ${pct}/100`}, donc ${pct} %.`, { placeholder: "un pourcentage (%)" });
}

// ============================================================
//  LA MER DU NORD : des fractions de tour. On fait tourner le drakkar de a/b de tour, vers la droite ou vers la gauche,
//  par pas de 15° ; la rose n'est PAS partagée en parts (sinon on compte les parts au lieu de calculer l'angle).
// ============================================================
function qFractionTour(k) {
  const tirages = [
    [[1, 2], [1, 4], [3, 4]],
    [[1, 3], [2, 3], [3, 8], [5, 8], [1, 8]],
    [[1, 6], [5, 6], [5, 12], [7, 12], [1, 12]],
    [[2, 3], [3, 4], [5, 6], [3, 8], [5, 8], [5, 12], [7, 12]]
  ][Math.min(k, 3)];
  const [a, b] = choisir(tirages), droite = Math.random() < .5, un = 360 / b, angle = un * a;
  return { matiere: "maths", placer: true, tour: true, a, b, sens: droite ? 1 : -1, angle,
    html: `Tourne le drakkar de<div class="gros">${frac(a, b)} de tour</div><div class="gros">vers la ${droite ? "droite ↻" : "gauche ↺"}</div>`,
    correction: `Un tour fait 360°. 1/${b} de tour = 360° : ${b} = ${un}°.${a > 1 ? ` Donc ${a}/${b} de tour = ${a} × ${un}° = ${angle}°.` : ""} Il fallait tourner vers la ${droite ? "droite" : "gauche"}.` };
}


// ============================================================
//  LA BATAILLE DE BOULES DE NEIGE (6e) : les décimaux sur une demi-droite graduée qu'on « ouvre » à la longue-vue.
//  Les valeurs sont en centièmes (137 = 1,37). Les pièges : chiffres échangés, zéro oublié, dixième voisin.
// ============================================================
function tirageBoules(k) {
  for (;;) {
    const e = entier(0, 2); let r, ecrit, pieges;
    if (k === 0) { const d = entier(1, 9); r = e * 100 + d * 10; ecrit = nb(r / 100); pieges = [e * 100 + d, r + 10, r - 10, d * 100 + e * 10]; }
    else if (k === 1) { const d = entier(1, 9), c = entier(1, 9); if (d === c) continue; r = e * 100 + d * 10 + c; ecrit = nb(r / 100); pieges = [e * 100 + c * 10 + d, e * 100 + d * 10, r + 10, r - 1, r + 1]; }
    else if (k === 2) { const c = entier(1, 9); r = e * 100 + c; ecrit = nb(r / 100); pieges = [e * 100 + c * 10, r + 10, e * 100 + 10 + c]; }
    else { const d = entier(1, 9), c = entier(1, 9); if (d === c || e === 0) continue; r = e * 100 + d * 10 + c; ecrit = `${e} + ${frac(d, 10)} + ${frac(c, 100)}`; pieges = [e * 100 + c * 10 + d, e * 100 + d * 10, r + 10]; }
    if (r <= 0 || r >= 300) continue;
    const cibles = [r]; for (const v of melanger(pieges)) if (v > 0 && v < 300 && cibles.length < 4 && !cibles.includes(v)) cibles.push(v);
    const u = Math.floor(r / 100), di = Math.floor(r / 10) % 10, ce = r % 10, n = nb(r / 100);
    const expl = ce === 0
      ? `${n} : entre ${u} et ${u + 1}, l'unité s'ouvre en 10 dixièmes ; on compte ${di} dixième${di > 1 ? "s" : ""} après ${u}.`
      : `${n} : on ouvre d'abord entre ${u} et ${u + 1} (les dixièmes), puis entre ${nb(u + di / 10)} et ${nb(u + (di + 1) / 10)} (les centièmes) ; on compte ${ce} centième${ce > 1 ? "s" : ""} après ${nb(u + di / 10)}.${di === 0 ? ` Attention : ${n} n'est pas ${nb(u + ce / 10)}, il y a 0 dixième !` : ""}`;
    return { r, ecrit, expl, cibles };
  }
}
