// ============================================================
//  Téléportation — LES PAYS ET LEURS DONNÉES
//  Un pays porte la géographie (pour la téléportation) et les données (pour les maths).
//  L'époque n'est pas fixée : les données sont des ordres de grandeur plausibles.
//  La calculatrice est autorisée : les énigmes utilisent les nombres précis (« ronde » reste disponible).
// ============================================================
const PAYS = {
  france: {
    nom: "la France", court: "France", id: "250",
    lat: 47, lon: 2,                     // un point bien au centre du pays (mode coordonnées)
    modes: ["nom", "drapeau", "coordonnees", "monument"],   // on retire un mode pour un cas limite
    monnaie: { nom: "euro", pluriel: "euros", symbole: "€" },
    superficie: { precise: 551695, ronde: 550000 },
    population: { precise: 68373000, ronde: 70000000 },
    foret: { precise: 31, ronde: 30 },
    lieux: ["tourEiffel"],
    info: "La France : capitale Paris. On y parle français, on y paie en euros."
  },
  egypte: {
    nom: "l'Égypte", court: "Égypte", id: "818",
    lat: 27, lon: 30,
    modes: ["nom", "drapeau", "coordonnees", "monument"],
    monnaie: { nom: "livre égyptienne", pluriel: "livres égyptiennes", symbole: "livres", parEuro: 50 },
    superficie: { precise: 1001450, ronde: 1000000 },
    population: { precise: 106950000, ronde: 100000000 },
    nil: { population: 95, surface: 5 },          // en % : presque tout le monde vit le long du Nil
    desert: 95,
    lieux: ["pyramides"],
    info: "L'Égypte : capitale Le Caire. On y parle arabe, on y paie en livres égyptiennes."
  },
  royaumeUni: {
    nom: "le Royaume-Uni", court: "Royaume-Uni", id: "826",
    lat: 53, lon: -1.5,
    modes: ["nomMonument"],              // on y accède par le NOM du monument : « Big Ben »
    monnaie: { nom: "livre sterling", pluriel: "livres sterling", symbole: "£", parEuro: .85 },
    superficie: { precise: 243610, ronde: 240000 },
    population: { precise: 68265000, ronde: 70000000 },
    lieux: ["bigBen"],
    info: "Le Royaume-Uni : capitale Londres. On y parle anglais, on y paie en livres sterling (£). On y roule à gauche, et les distances sont en miles !"
  }
};
// le voyage : on part de France, on va en Égypte, puis au Royaume-Uni, puis on ramène le crapaud chez lui
const VOYAGE = ["france", "egypte", "royaumeUni", "france"];

// ---------- LES DRAPEAUX (dessinés en code) ----------
// dans un rectangle w × h, coin en haut à gauche (0, 0)
const DRAPEAUX = {
  france(c, w, h) {
    c.fillStyle = "#0055a4"; c.fillRect(0, 0, w / 3 + .3, h);
    c.fillStyle = "#ffffff"; c.fillRect(w / 3, 0, w / 3 + .3, h);
    c.fillStyle = "#ef4135"; c.fillRect(2 * w / 3, 0, w / 3, h);
  },
  egypte(c, w, h) {
    c.fillStyle = "#ce1126"; c.fillRect(0, 0, w, h / 3 + .3);
    c.fillStyle = "#ffffff"; c.fillRect(0, h / 3, w, h / 3 + .3);
    c.fillStyle = "#000000"; c.fillRect(0, 2 * h / 3, w, h / 3);
    // l'aigle de Saladin, simplifié : un corps doré, les ailes ouvertes, un écusson
    const x = w / 2, y = h / 2, s = h / 3 * .42;
    c.fillStyle = "#c09300";
    c.beginPath(); c.moveTo(x, y - s * .95); c.lineTo(x + s * .3, y - s * .5); c.lineTo(x + s * 1.05, y - s * .25); c.lineTo(x + s * .55, y + s * .3);
    c.lineTo(x + s * .35, y + s * .95); c.lineTo(x - s * .35, y + s * .95); c.lineTo(x - s * .55, y + s * .3); c.lineTo(x - s * 1.05, y - s * .25); c.lineTo(x - s * .3, y - s * .5); c.closePath(); c.fill();
    c.fillStyle = "#ffffff"; c.fillRect(x - s * .2, y - s * .15, s * .4, s * .55);
    c.fillStyle = "#ce1126"; c.fillRect(x - s * .2, y - s * .15, s * .4, s * .18);
  },
  royaumeUni(c, w, h) {
    // l'Union Jack : fond bleu, les sautoirs blanc et rouge (décalés), la croix blanche et la croix rouge
    c.fillStyle = "#012169"; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.lineCap = "butt";
    c.strokeStyle = "#ffffff"; c.lineWidth = h * .2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
    // le sautoir rouge, plus fin, décalé d'un côté de la diagonale dans chaque quart (comme sur le vrai drapeau)
    const k = h / w, e = h * .033;
    c.strokeStyle = "#c8102e"; c.lineWidth = h * .066;
    c.beginPath();
    c.moveTo(0, e); c.lineTo(w / 2, h / 2 + e);                   // en haut à gauche : sous la diagonale
    c.moveTo(w, h - e); c.lineTo(w / 2, h / 2 - e);               // en bas à droite : au-dessus
    c.moveTo(w, -e); c.lineTo(w / 2, h / 2 - e);                  // en haut à droite : au-dessus
    c.moveTo(0, h + e); c.lineTo(w / 2, h / 2 + e);               // en bas à gauche : en dessous
    c.stroke();
    c.restore();
    c.fillStyle = "#ffffff"; c.fillRect(w / 2 - h / 6, 0, h / 3, h); c.fillRect(0, h / 3, w, h / 3);
    c.fillStyle = "#c8102e"; c.fillRect(w / 2 - h / 10, 0, h / 5, h); c.fillRect(0, h / 2 - h / 10, w, h / 5);
  }
};
// un drapeau à plat, dans un petit canevas (pour le panneau de la téléportation)
function drapeauDans(canevas, code) {
  const c = canevas.getContext("2d"), w = canevas.width, h = canevas.height;
  c.clearRect(0, 0, w, h); DRAPEAUX[code](c, w, h);
  c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
}
// un drapeau qui flotte au bout d'un mât, dans le décor (x, y : le haut du mât ; on peint dans une image puis on la découpe en bandes)
const IMAGES_DRAPEAU = {};
function drapeauFlottant(code, x, y, w, h, t, mat = 26) {
  let img = IMAGES_DRAPEAU[code];
  if (!img) { img = document.createElement("canvas"); img.width = 120; img.height = 80; DRAPEAUX[code](img.getContext("2d"), 120, 80); IMAGES_DRAPEAU[code] = img; }
  trait([[x, y - 1], [x, y + mat]], "#5b5248", .9);
  ctx.fillStyle = OR; rond(x, y - 1.2, .8);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const u = i / n, dy = Math.sin(t / 6 - u * 5) * 1.4 * u, ombre = .12 * Math.cos(t / 6 - u * 5) * u;
    ctx.drawImage(img, i * 120 / n, 0, 120 / n + .5, 80, x + u * w, y + dy, w / n + .3, h);
    if (ombre > 0) { ctx.fillStyle = `rgba(0,0,0,${ombre})`; ctx.fillRect(x + u * w, y + dy, w / n + .3, h); }
  }
}

// ---------- LIRE UNE RÉPONSE ----------
// RÈGLE : pour une GRANDEUR (masse, longueur, prix, durée, densité…), l'élève tape le nombre ET son unité ; pour un simple NOMBRE (habitants, œufs, blocs, affiches, un rapport, un pourcentage), pas d'unité. Rappel (« 375 g », « 4,94 € », « 124 hab/km² »). L'unité n'est pas affichée à côté de la case.
// On accepte les façons courantes de l'écrire (g, gramme, grammes ; € ou euros ; hab/km², habitants par km²…).
const UNITES = {
  "g": /^(g|grammes?)$/, "cl": /^(cl|centilitres?)$/, "cm": /^(cm|centimetres?)$/, "m": /^(m|metres?)$/, "km": /^(km|kilometres?)$/,
  "km²": /^(km2|kilometres?carres?)$/, "km/h": /^(km\/h|kmh|km\/heure|kilometres?\/heure|kilometres?\/h)$/,
  "h": /^(h|heures?)$/, "s": /^(s|sec|secondes?)$/, "jours": /^(j|jours?)$/,
  "€": /^(€|eur|euros?)$/, "livres": /^(livres?|livres?egyptiennes?|le|egp)$/, "£": /^(£|livres?(sterling)?|gbp|pounds?)$/,
  "ml": /^(ml|millilitres?)$/, "m/min": /^(m\/min|m\/minute|metres?\/minute|metres?\/min)$/, "%": /^(%|pourcents?|pourcent)?$/,
  "hab/km²": /^(hab|habitants?)\/km2$/,
  // un NOMBRE (on compte des habitants, des œufs, des affiches…) n'a pas d'unité : rien à taper, mais le mot est toléré
  "habitants": /^(hab|habitants?)?$/, "œufs": /^(oeufs?)?$/, "affiches": /^(affiches?)?$/, "blocs": /^(blocs?)?$/, "personnes": /^(personnes?)?$/,
  "fois": /^(fois)?$/                       // un rapport, sans unité
};
function normaliser(t) {
  return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/²/g, "2")
    .replace(/[\s  ]/g, "").replace(/par/g, "/").replace(/[.]$/, "");
}
// renvoie { v (le nombre), unite (le texte de l'unité, normalisé) }, ou null si ça ne commence pas par un nombre
function lireReponse(texte) {
  const s = normaliser(texte).replace(",", ".");
  const m = s.match(/^-?\d+(\.\d+)?/); if (!m) return null;
  let v = parseFloat(m[0]), reste = s.slice(m[0].length);
  if (/^milliards?/.test(reste)) { v *= 1e9; reste = reste.replace(/^milliards?/, ""); }
  else if (/^millions?/.test(reste)) { v *= 1e6; reste = reste.replace(/^millions?/, ""); }
  reste = reste.replace(/^(d'|d’|de)/, "");
  return { v, unite: reste };
}
// la réponse a-t-elle la bonne unité ? (une étape sans unité n'en demande pas)
function uniteJuste(u, e) { return e.unite ? (UNITES[e.unite] || new RegExp("^" + normaliser(e.unite) + "$")).test(u) : u === ""; }
// pour les tests : le nombre seul
function lireNombre(texte) { const r = lireReponse(texte); return r ? r.v : null; }
const reponseJuste = (v, e) => v !== null && Math.abs(v - e.r) <= (e.tol || 0) + 1e-9;

// ---------- LES QUESTIONS DE MATHS ----------
// RÈGLE : ce sont de petits problèmes, et la calculatrice est autorisée. Les nombres sont donc réalistes, pas forcément ronds ;
// la difficulté est dans le raisonnement (quelle opération, dans quel ordre) et dans l'arrondi demandé.
// Une question = un titre, et une ou plusieurs étapes { html, r (la réponse exacte), tol (l'écart accepté), unite, correction }.
// Pour « arrondis à … », r est la valeur exacte et tol la moitié du pas : on accepte le bon arrondi (et la valeur exacte).
const eur = x => x.toFixed(2).replace(".", ",");
const arrondi = (x, pas) => Math.round(x / pas) * pas;
const QUESTIONS = {
  // la recette phare : de la proportionnalité, avec un passage par l'unité
  recetteFrance: () => {
    const n = choisir([4, 9, 10, 15]), f = 250 / 6 * n, l = 50 / 6 * n;
    return { titre: "La pâte à crêpes", intro: "La crêpière te montre sa recette, écrite à la craie sur une ardoise :<div class='recette'>Pour <b>6</b> personnes : <b>250 g</b> de farine, <b>50 cl</b> de lait et <b>3</b> œufs.</div>",
      etapes: [
        { html: `Elle veut en faire pour <b>${n}</b> personnes. Combien de grammes de farine ? (arrondis au gramme)`, r: f, tol: .5, unite: "g", correction: `250 g pour 6 personnes : 250 ÷ 6 ≈ ${nb(250 / 6)} g par personne. Pour ${n} personnes : 250 ÷ 6 × ${n} ≈ ${nb(arrondi(f, 1))} g.` },
        { html: `Et combien de centilitres de lait ? (arrondis au centilitre)`, r: l, tol: .5, unite: "cl", correction: `50 ÷ 6 × ${n} ≈ ${nb(arrondi(l, 1))} cl.` },
        { html: `Et combien d'œufs ?`, r: n / 2, tol: .5, unite: "œufs", correction: `3 œufs pour 6 personnes : un demi-œuf par personne. Pour ${n} personnes : ${nb(n / 2)} œufs${n % 2 ? ` (on en met ${Math.ceil(n / 2)}, ou ${Math.floor(n / 2)})` : ""}.` }
      ] };
  },
  recetteEgypte: () => {
    const n = choisir([3, 7, 10, 15]);
    return { titre: "Le koshari", intro: "Le plat national de l'Égypte : du riz, des lentilles, des pâtes, une sauce tomate et des oignons frits. Le cuisinier te montre sa recette :<div class='recette'>Pour <b>4</b> personnes : <b>250 g</b> de riz et <b>180 g</b> de lentilles.</div>",
      etapes: [
        { html: `Il en prépare pour <b>${n}</b> personnes. Combien de grammes de riz ? (arrondis au gramme)`, r: 62.5 * n, tol: .5, unite: "g", correction: `250 ÷ 4 = 62,5 g par personne. Pour ${n} personnes : 62,5 × ${n} = ${nb(62.5 * n)} g.` },
        { html: `Et combien de grammes de lentilles ?`, r: 45 * n, tol: .5, unite: "g", correction: `180 ÷ 4 = 45 g par personne. Pour ${n} personnes : 45 × ${n} = ${nb(45 * n)} g.` }
      ] };
  },
  // des prix dans la monnaie du pays
  prixFrance: () => {
    const a = entier(2, 4), b = entier(1, 3), total = a * 3.8 + b * 5.2, billet = total < 20 ? 20 : 50;
    return { titre: "Au kiosque", intro: "Sur l'ardoise du kiosque :<div class='recette'>Crêpe au sucre : <b>3,80 €</b><br>Crêpe au chocolat : <b>5,20 €</b></div>",
      etapes: [
        { html: `Tu achètes <b>${a}</b> crêpes au sucre et <b>${b}</b> crêpe${b > 1 ? "s" : ""} au chocolat. Combien paies-tu ?`, r: total, tol: .001, unite: "€", correction: `${a} × 3,80 + ${b} × 5,20 = ${eur(a * 3.8)} + ${eur(b * 5.2)} = ${eur(total)} €.` },
        { html: `Tu paies avec un billet de <b>${billet} €</b>. Combien la crêpière te rend-elle ?`, r: billet - total, tol: .001, unite: "€", correction: `${billet} − ${eur(total)} = ${eur(billet - total)} €.` }
      ] };
  },
  prixEgypte: () => {
    const k = entier(2, 6), taux = 52.6, livres = 65 * k;
    return { titre: "Chez le marchand", intro: "En Égypte, on paie en <b>livres égyptiennes</b>. Un koshari coûte <b>65 livres</b>. Pour <b>1 €</b>, on reçoit <b>52,6 livres</b>.",
      etapes: [
        { html: `Tu achètes <b>${k}</b> koshari. Combien de livres paies-tu ?`, r: livres, unite: "livres", correction: `${k} × 65 = ${livres} livres.` },
        { html: `Combien d'euros cela fait-il ? (arrondis au centime)`, r: livres / taux, tol: .005, unite: "€", correction: `1 € pour 52,6 livres : on divise. ${livres} ÷ 52,6 ≈ ${eur(livres / taux)} €.` }
      ] };
  },
  // des arrondis : le nombre précis
  arrondiPopulation: code => () => {
    const P = PAYS[code], p = P.population.precise, m = Math.round(p / 1e6) * 1e6, d = Math.round(p / 1e7) * 1e7;
    return { titre: "Combien d'habitants ?", intro: `${P.nom[0].toUpperCase() + P.nom.slice(1)} compte <b>${nb(p)}</b> habitants.`,
      etapes: [
        { html: `Arrondis ce nombre <b>au million</b> près.`, r: m, unite: "habitants", correction: `${nb(p)} est entre ${nb(Math.floor(p / 1e6) * 1e6)} et ${nb(Math.ceil(p / 1e6) * 1e6)} ; le plus proche est ${nb(m)}.` },
        { html: `Arrondis-le maintenant <b>à la dizaine de millions</b> près.`, r: d, unite: "habitants", correction: `${nb(p)} est entre ${nb(Math.floor(p / 1e7) * 1e7)} et ${nb(Math.ceil(p / 1e7) * 1e7)} ; le plus proche est ${nb(d)}.` }
      ] };
  },
  // la densité : on compare la France et Paris
  densiteFrance: () => {
    const dF = 68373000 / 551695, dP = 2102650 / 105.4;
    return { titre: "Serrés ou pas ?", intro: "La France compte <b>68 373 000</b> habitants sur <b>551 695 km²</b>. Paris compte <b>2 102 650</b> habitants sur <b>105,4 km²</b>.",
      etapes: [
        { html: "Combien d'habitants y a-t-il <b>par km²</b> en France ? (arrondis à l'unité)", r: dF, tol: .5, unite: "hab/km²", correction: `68 373 000 ÷ 551 695 ≈ ${nb(arrondi(dF, 1))} habitants par km².` },
        { html: "Et à Paris ? (arrondis à l'unité)", r: dP, tol: .5, unite: "hab/km²", correction: `2 102 650 ÷ 105,4 ≈ ${nb(arrondi(dP, 1))} habitants par km².` },
        { html: "Paris est environ combien de fois plus dense que la France ? (arrondis à l'unité)", r: dP / dF, tol: 1, unite: "fois", correction: `${nb(arrondi(dP, 1))} ÷ ${nb(arrondi(dF, 1))} ≈ ${nb(arrondi(dP / dF, 1))} : Paris est environ ${nb(arrondi(dP / dF, 1))} fois plus dense !` }
      ] };
  },
  foretFrance: () => ({ titre: "La forêt", intro: "La forêt couvre <b>31 %</b> de la France, qui fait <b>551 695 km²</b>.",
    etapes: [
      { html: "Quelle surface couvre la forêt ? (arrondis au km²)", r: 551695 * .31, tol: .5, unite: "km²", correction: `31 % de 551 695, c'est 551 695 × 31 ÷ 100 ≈ ${nb(arrondi(551695 * .31, 1))} km².` },
      { html: "Quelle surface <b>n'est pas</b> couverte de forêt ? (arrondis au km²)", r: 551695 * .69, tol: 1, unite: "km²", correction: `551 695 − ${nb(arrondi(551695 * .31, 1))} ≈ ${nb(arrondi(551695 * .69, 1))} km² (c'est aussi 69 % de la France).` }
    ] }),
  nilEgypte: () => ({ titre: "Le long du Nil", intro: "L'Égypte compte <b>106 950 000</b> habitants, sur <b>1 001 450 km²</b>. Mais presque tout est désert…",
    etapes: [
      { html: "<b>95 %</b> des habitants vivent le long du Nil. Combien d'habitants cela fait-il ?", r: 106950000 * .95, tol: .5, unite: "habitants", correction: `95 % de 106 950 000 : 106 950 000 × 95 ÷ 100 = ${nb(106950000 * .95)}.` },
      { html: "La vallée et le delta du Nil couvrent seulement <b>5 %</b> du pays. Combien de km² ? (arrondis au km²)", r: 1001450 * .05, tol: .5, unite: "km²", correction: `5 % de 1 001 450 = ${nb(1001450 * .05)} km², environ ${nb(arrondi(1001450 * .05, 1))}.` },
      { html: "Combien d'habitants par km² vivent le long du Nil ? (arrondis à l'unité)", r: 106950000 * .95 / (1001450 * .05), tol: 1, unite: "hab/km²", correction: `${nb(106950000 * .95)} ÷ ${nb(1001450 * .05)} ≈ ${nb(arrondi(106950000 * .95 / (1001450 * .05), 1))} habitants par km². Sur tout le pays, la moyenne n'est que de 107 par km² : presque tout le monde vit serré le long du fleuve !` }
    ] }),
  desertEgypte: () => ({ titre: "Le désert", intro: "Le désert couvre environ <b>95 %</b> de l'Égypte, qui fait <b>1 001 450 km²</b>.",
    etapes: [
      { html: "Quelle surface couvre le désert ? (arrondis au km²)", r: 1001450 * .95, tol: .5, unite: "km²", correction: `95 % de 1 001 450 = ${nb(1001450 * .95)} km², environ ${nb(arrondi(1001450 * .95, 1))}.` },
      { html: "La France fait 551 695 km². Le désert égyptien est combien de fois plus grand que la France ? (arrondis au dixième)", r: 1001450 * .95 / 551695, tol: .05, unite: "fois", correction: `${nb(arrondi(1001450 * .95, 1))} ÷ 551 695 ≈ ${nb(arrondi(1001450 * .95 / 551695, .1))} : le désert égyptien est presque deux fois plus grand que la France !` }
    ] })
};

// ---------- LES ÉNIGMES DU DÉCOR : une par élément (la tour, le bateau, les pigeons, la colonne ; la pyramide, le Sphinx, le chameau) ----------
Object.assign(QUESTIONS, {
  tourMarches: () => ({ titre: "Les marches de la tour", intro: "Pour monter à pied jusqu'au <b>2e étage</b> de la tour Eiffel, à <b>115 m</b> de haut, il faut gravir <b>674 marches</b>.",
    etapes: [
      { html: "Combien de <b>centimètres</b> font 115 m ?", r: 11500, unite: "cm", correction: "1 m = 100 cm, donc 115 m = 115 × 100 = 11 500 cm." },
      { html: "De combien de centimètres monte-t-on à chaque marche ? (arrondis au dixième)", r: 11500 / 674, tol: .05, unite: "cm", correction: `11 500 ÷ 674 ≈ ${nb(arrondi(11500 / 674, .1))} cm : une marche d'escalier ordinaire.` },
      { html: "Un champion monte <b>1,5 marche par seconde</b>. Combien de secondes lui faut-il pour les 674 marches ? (arrondis à la seconde)", r: 674 / 1.5, tol: .5, unite: "s", correction: `674 ÷ 1,5 ≈ ${nb(arrondi(674 / 1.5, 1))} s, soit environ 7 min 30 s.` }
    ] }),
  bateauVitesse: () => {
    const d = choisir([13.5, 14.2, 16.8]), h = 70 / 60;
    return { titre: "Le bateau-mouche", intro: `Le bateau-mouche fait une promenade de <b>${nb(d)} km</b> sur la Seine. Elle dure <b>1 h 10 min</b>.`,
      etapes: [
        { html: "1 h 10 min, c'est combien d'heures ? (arrondis au centième)", r: h, tol: .005, unite: "h", correction: "10 min, c'est 10 ÷ 60 ≈ 0,17 h : 1 h 10 min ≈ 1,17 h." },
        { html: "Quelle est sa vitesse moyenne, en km/h ? (arrondis au dixième)", r: d / h, tol: .06, unite: "km/h", correction: `${nb(d)} ÷ 1,17 ≈ ${nb(arrondi(d / h, .1))} km/h. (Plus précis : ${nb(d)} km en 70 min, c'est ${nb(d)} ÷ 70 × 60 ≈ ${nb(arrondi(d / h, .1))} km/h.)` }
      ] };
  },
  pigeonsPourcentage: () => {
    const n = choisir([23, 37, 48]), p = entier(5, n - 5);
    return { titre: "Les pigeons", intro: `Sur le quai, <b>${n} pigeons</b> picorent les miettes de crêpe. Le bateau-mouche klaxonne : <b>${p}</b> d'entre eux s'envolent.`,
      etapes: [
        { html: "Quel <b>pourcentage</b> des pigeons s'est envolé ? (arrondis au dixième)", r: p / n * 100, tol: .05, unite: "%", correction: `${p} ÷ ${n} × 100 ≈ ${nb(arrondi(p / n * 100, .1))} %.` }
      ] };
  },
  morrisAffiches: () => ({ titre: "La colonne Morris", intro: "La colonne Morris est un cylindre d'environ <b>1,2 m</b> de diamètre.",
    etapes: [
      { html: "Quel est le <b>tour</b> de la colonne (son périmètre), en mètres ? (arrondis au centième)", r: 3.77, tol: .01, unite: "m", correction: "Périmètre d'un cercle = π × diamètre : π × 1,2 ≈ 3,77 m (avec la touche π de la calculatrice)." },
      { html: "Une affiche fait <b>48 cm</b> de large. Combien d'affiches <b>entières</b> peut-on coller côte à côte tout autour ?", r: 7, unite: "affiches", correction: "3,77 m = 377 cm, et 377 ÷ 48 ≈ 7,85 : on peut coller 7 affiches entières (la 8e ne tiendrait pas)." },
      { html: "Imprimer une affiche coûte <b>2,35 €</b>. Combien coûtent les affiches pour faire le tour de la colonne ?", r: 16.45, tol: .001, unite: "€", correction: "7 × 2,35 = 16,45 €." }
    ] }),
  pyramideBlocs: () => ({ titre: "La grande pyramide", intro: "La grande pyramide de Khéops a une base <b>carrée</b> de <b>230,3 m</b> de côté. Elle compte environ <b>2 300 000 blocs</b> de pierre, posés en <b>20 ans</b>.",
    etapes: [
      { html: "Quel est le <b>périmètre</b> de sa base, en mètres ?", r: 921.2, tol: .001, unite: "m", correction: "Un carré a 4 côtés égaux : 4 × 230,3 = 921,2 m." },
      { html: "Combien de blocs a-t-on posés, en moyenne, <b>chaque jour</b> ? (une année = 365 jours ; arrondis à l'unité)", r: 2300000 / (20 * 365), tol: .5, unite: "blocs", correction: `20 ans = 20 × 365 = 7 300 jours. 2 300 000 ÷ 7 300 ≈ ${nb(arrondi(2300000 / 7300, 1))} blocs par jour !` }
    ] }),
  sphinxMaquette: () => ({ titre: "La maquette du Sphinx", intro: "Le Sphinx mesure <b>73,5 m</b> de long et <b>20,2 m</b> de haut. Un musée veut en faire une maquette <b>150 fois plus petite</b>.",
    etapes: [
      { html: "Quelle sera la <b>longueur</b> de la maquette, en centimètres ?", r: 49, tol: .001, unite: "cm", correction: "73,5 m = 7 350 cm, et 7 350 ÷ 150 = 49 cm." },
      { html: "Et sa <b>hauteur</b>, en centimètres ? (arrondis au dixième)", r: 2020 / 150, tol: .05, unite: "cm", correction: `20,2 m = 2 020 cm, et 2 020 ÷ 150 ≈ ${nb(arrondi(2020 / 150, .1))} cm.` }
    ] }),
  chameauCaravane: () => {
    const h = choisir([6.5, 7, 8.5]), D = choisir([235, 310, 410]), parJour = 4.8 * h, jours = Math.ceil(D / parJour - 1e-9);
    return { titre: "La caravane", intro: `Une caravane de chameaux avance à <b>4,8 km/h</b>, pendant <b>${nb(h)} heures</b> par jour.`,
      etapes: [
        { html: "Combien de kilomètres parcourt-elle <b>en un jour</b> ?", r: parJour, tol: .001, unite: "km", correction: `4,8 × ${nb(h)} = ${nb(parJour)} km.` },
        { html: `Le Caire est à <b>${D} km</b>. Combien de jours de marche faut-il pour y arriver ? (un jour commencé compte comme un jour)`, r: jours, unite: "jours", correction: `${D} ÷ ${nb(parJour)} ≈ ${nb(arrondi(D / parJour, .01))} : il faut ${jours} jours (le dernier jour, on n'avance qu'une partie de l'étape).` }
      ] };
  }
});

// ---------- LE ROYAUME-UNI : la livre sterling, les miles, l'horloge, la grande roue ----------
Object.assign(QUESTIONS, {
  prixRoyaumeUni: () => {
    const n = choisir([4, 6, 9]), prix = 1.75 * n;
    return { titre: "Le ticket de bus", intro: "À Londres, on paie en <b>livres sterling</b> (£). Un trajet en bus coûte <b>1,75 £</b>. Pour <b>1 €</b>, on reçoit <b>0,85 £</b>.",
      etapes: [
        { html: `Tu prends le bus <b>${n} fois</b>. Combien de livres sterling dépenses-tu ?`, r: prix, tol: .001, unite: "£", correction: `${n} × 1,75 = ${eur(prix)} £.` },
        { html: "Combien d'euros cela fait-il ? (arrondis au centime)", r: prix / .85, tol: .005, unite: "€", correction: `1 € pour 0,85 £ : on divise. ${eur(prix)} ÷ 0,85 ≈ ${eur(prix / .85)} €.` }
      ] };
  },
  densiteRoyaumeUni: () => {
    const dR = 68265000 / 243610, dF = 68373000 / 551695;
    return { titre: "Serrés ou pas ?", intro: "Le Royaume-Uni compte <b>68 265 000</b> habitants sur <b>243 610 km²</b>. La France en compte à peu près autant, sur <b>551 695 km²</b>.",
      etapes: [
        { html: "Combien d'habitants y a-t-il <b>par km²</b> au Royaume-Uni ? (arrondis à l'unité)", r: dR, tol: .5, unite: "hab/km²", correction: `68 265 000 ÷ 243 610 ≈ ${nb(arrondi(dR, 1))} habitants par km².` },
        { html: "En France, il y en a environ 124 par km². Le Royaume-Uni est combien de fois plus dense ? (arrondis au dixième)", r: dR / dF, tol: .05, unite: "fois", correction: `${nb(arrondi(dR, 1))} ÷ 124 ≈ ${nb(arrondi(dR / dF, .1))} : plus de deux fois plus dense que la France !` }
      ] };
  },
  recetteRoyaumeUni: () => {
    const n = choisir([6, 12, 20]);
    return { titre: "Les scones", intro: "Pour l'heure du thé, les Anglais mangent des <b>scones</b>. La recette :<div class='recette'>Pour <b>8</b> scones : <b>350 g</b> de farine, <b>85 g</b> de beurre et <b>175 ml</b> de lait.</div>",
      etapes: [
        { html: `On veut en faire <b>${n}</b>. Combien de grammes de farine ? (arrondis au gramme)`, r: 350 / 8 * n, tol: .5, unite: "g", correction: `350 ÷ 8 = 43,75 g par scone. Pour ${n} scones : 43,75 × ${n} = ${nb(350 / 8 * n)} g.` },
        { html: "Et combien de grammes de beurre ? (arrondis au gramme)", r: 85 / 8 * n, tol: .5, unite: "g", correction: `85 ÷ 8 × ${n} ≈ ${nb(arrondi(85 / 8 * n, 1))} g.` },
        { html: "Et combien de millilitres de lait ? (arrondis au millilitre)", r: 175 / 8 * n, tol: .5, unite: "ml", correction: `175 ÷ 8 × ${n} ≈ ${nb(arrondi(175 / 8 * n, 1))} ml.` }
      ] };
  },
  taxiMiles: () => {
    const d = choisir([3.5, 4.2, 5.8]), prix = 3.8 + 2.4 * d;
    return { titre: "Le taxi noir", intro: "Au Royaume-Uni, les distances se comptent en <b>miles</b>. <b>1 mile ≈ 1,609 km</b>. En ville, le taxi roule à <b>20 miles par heure</b>.",
      etapes: [
        { html: "Quelle est sa vitesse en <b>km/h</b> ? (arrondis au dixième)", r: 20 * 1.609, tol: .05, unite: "km/h", correction: "20 × 1,609 = 32,18 km/h, environ 32,2 km/h." },
        { html: `La course fait <b>${nb(d)} miles</b>. Combien de kilomètres ? (arrondis au dixième)`, r: d * 1.609, tol: .05, unite: "km", correction: `${nb(d)} × 1,609 ≈ ${nb(arrondi(d * 1.609, .1))} km.` },
        { html: `Le compteur affiche <b>3,80 £</b> au départ, puis <b>2,40 £</b> par mile. Combien coûte la course de ${nb(d)} miles ?`, r: prix, tol: .001, unite: "£", correction: `3,80 + 2,40 × ${nb(d)} = 3,80 + ${eur(2.4 * d)} = ${eur(prix)} £.` }
      ] };
  },
  bigBenAiguille: () => ({ titre: "L'horloge de Big Ben", intro: "L'aiguille des minutes de Big Ben mesure <b>4,2 m</b>. En une heure, sa pointe fait un tour complet du cadran.",
    etapes: [
      { html: "Quelle distance parcourt la pointe de l'aiguille en <b>une heure</b> ? (arrondis au centième)", r: 2 * Math.PI * 4.2, tol: .005, unite: "m", correction: `C'est le périmètre d'un cercle de rayon 4,2 m : 2 × π × 4,2 ≈ ${nb(arrondi(2 * Math.PI * 4.2, .01))} m (avec la touche π).` },
      { html: "Et en <b>une journée</b> ? (arrondis au mètre)", r: 48 * Math.PI * 4.2, tol: .6, unite: "m", correction: `24 × ${nb(arrondi(2 * Math.PI * 4.2, .01))} ≈ ${nb(arrondi(48 * Math.PI * 4.2, 1))} m : plus d'un demi-kilomètre par jour !` }
    ] }),
  roueLondres: () => ({ titre: "La grande roue", intro: "La grande roue de Londres a un diamètre de <b>120 m</b>. Elle fait un tour complet en <b>30 minutes</b>, et porte <b>32 capsules</b> de <b>25 personnes</b> au plus.",
    etapes: [
      { html: "Quelle distance parcourt une capsule en un tour ? (arrondis au mètre)", r: Math.PI * 120, tol: .5, unite: "m", correction: `Périmètre = π × diamètre : π × 120 ≈ ${nb(arrondi(Math.PI * 120, 1))} m.` },
      { html: "À quelle vitesse avance une capsule, en <b>mètres par minute</b> ? (arrondis au dixième)", r: Math.PI * 4, tol: .05, unite: "m/min", correction: `${nb(arrondi(Math.PI * 120, 1))} ÷ 30 ≈ ${nb(arrondi(Math.PI * 4, .1))} m par minute : moins vite qu'un piéton !` },
      { html: "Combien de personnes peut-elle emporter au plus en même temps ?", r: 800, unite: "personnes", correction: "32 × 25 = 800 personnes." }
    ] })
});
