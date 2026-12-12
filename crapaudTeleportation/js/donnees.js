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
  },
  perou: {
    nom: "le Pérou", court: "Pérou", id: "604",
    lat: -10, lon: -76,
    modes: ["nom", "drapeau", "coordonnees", "monument"],
    monnaie: { nom: "sol", pluriel: "soles", symbole: "soles", parEuro: 4 },
    superficie: { precise: 1285216, ronde: 1300000 },
    population: { precise: 34350000, ronde: 34000000 },
    lieux: ["machuPicchu"],
    info: "Le Pérou : capitale Lima. On y parle espagnol et quechua, la langue des Incas."
  },
  inde: {
    nom: "l'Inde", court: "Inde", id: "356",
    lat: 22, lon: 79,
    modes: ["nom", "drapeau", "coordonnees", "monument"],
    monnaie: { nom: "roupie", pluriel: "roupies", symbole: "roupies", parEuro: 90 },
    superficie: { precise: 3287263, ronde: 3300000 },
    population: { precise: 1450940000, ronde: 1450000000 },
    lieux: ["tajMahal"],
    info: "L'Inde : capitale New Delhi. On y parle hindi, anglais et bien d'autres langues ; on y paie en roupies."
  },
  chine: {
    nom: "la Chine", court: "Chine", id: "156",
    lat: 35, lon: 103,
    modes: ["nom", "drapeau", "coordonnees", "monument"],
    monnaie: { nom: "yuan", pluriel: "yuans", symbole: "yuans", parEuro: 7.8 },
    superficie: { precise: 9596961, ronde: 9600000 },
    population: { precise: 1408280000, ronde: 1400000000 },
    lieux: ["muraille"],
    info: "La Chine : capitale Pékin. On y parle mandarin, on y paie en yuans. C'est l'un des pays les plus peuplés du monde."
  }
};
// le voyage : on part de France et on y revient ; entre les deux, les ÉTAPES SONT MÉLANGÉES à chaque partie
const ETAPES = ["egypte", "inde", "chine", "perou", "royaumeUni"];
let VOYAGE = ["france", ...ETAPES, "france"];
function melangerVoyage() {
  const e = ETAPES.slice();
  for (let i = e.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [e[i], e[j]] = [e[j], e[i]]; }
  VOYAGE = ["france", ...e, "france"];
}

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
  },
  perou(c, w, h) {
    // rouge, blanc, rouge, en bandes verticales
    c.fillStyle = "#d91023"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffffff"; c.fillRect(w / 3, 0, w / 3, h);
  },
  inde(c, w, h) {
    // safran, blanc, vert, et la roue bleue à 24 rayons (l'Ashoka Chakra)
    c.fillStyle = "#ff9933"; c.fillRect(0, 0, w, h / 3 + .3);
    c.fillStyle = "#ffffff"; c.fillRect(0, h / 3, w, h / 3 + .3);
    c.fillStyle = "#138808"; c.fillRect(0, 2 * h / 3, w, h / 3);
    const x = w / 2, y = h / 2, r = h / 3 * .42;
    c.strokeStyle = "#000080"; c.lineWidth = Math.max(1, r * .12);
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    c.lineWidth = Math.max(.5, r * .05);
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
    c.fillStyle = "#000080"; c.beginPath(); c.arc(x, y, r * .18, 0, Math.PI * 2); c.fill();
  },
  chine(c, w, h) {
    // fond rouge, une grande étoile jaune et quatre petites en arc, chacune pointée vers la grande (grille 30 × 20)
    c.fillStyle = "#de2910"; c.fillRect(0, 0, w, h);
    const u = w / 30, etoile = (x, y, r, a) => {
      c.beginPath();
      for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .382 : r, b = a + k * Math.PI / 5; c.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); }
      c.closePath(); c.fill();
    };
    c.fillStyle = "#ffde00";
    etoile(5 * u, 5 * u, 3 * u, -Math.PI / 2);
    for (const [x, y] of [[10, 2], [12, 4], [12, 7], [10, 9]]) etoile(x * u, y * u, u, Math.atan2(5 - y, 5 - x));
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
// RÈGLE : pour une GRANDEUR (masse, longueur, prix, durée, aire…), l'élève tape le nombre ET son unité ; pour un simple NOMBRE (habitants, habitants par km², œufs, blocs, affiches, un rapport, un pourcentage), pas d'unité. Rappel (« 375 g », « 4,94 € »).
// RÈGLE : le taux de change (1 € = …) n'est donné QUE dans l'étape qui demande la conversion.
// RÈGLE 6e : PAS d'UNITÉ COMPOSÉE (ni km/h, ni hab/km², ni m/min) : une vitesse devient « combien de km en une heure ? », une densité « combien d'habitants par km² ? » (un nombre). L'unité n'est pas affichée à côté de la case.
// On accepte les façons courantes de l'écrire (g, gramme, grammes ; € ou euros…).
const UNITES = {
  "g": /^(g|grammes?)$/, "cl": /^(cl|centilitres?)$/, "cm": /^(cm|centimetres?)$/, "m": /^(m|metres?)$/, "km": /^(km|kilometres?)$/,
  "km²": /^(km2|kilometres?carres?)$/, "km/h": /^(km\/h|kmh|km\/heure|kilometres?\/heure|kilometres?\/h)$/,
  "h": /^(h|heures?)$/, "s": /^(s|sec|secondes?)$/, "jours": /^(j|jours?|journees?)?$/,
  "€": /^(€|eur|euros?)$/, "livres": /^(livres?|livres?egyptiennes?|le|egp)?$/, "£": /^(£|livres?(sterling)?|gbp|pounds?)$/,
  "ml": /^(ml|millilitres?)$/, "m/min": /^(m\/min|m\/minute|metres?\/minute|metres?\/min)$/, "%": /^(%|pourcents?|pourcent)?$/,
  "hab/km²": /^((hab|habitants?)(\/km2)?)?$/,      // un NOMBRE d'habitants par km² : pas d'unité (le mot est toléré)
  // un NOMBRE (on compte des habitants, des œufs, des affiches…) n'a pas d'unité : rien à taper, mais le mot est toléré
  "habitants": /^(hab|habitants?)?$/, "œufs": /^(oeufs?)?$/, "affiches": /^(affiches?)?$/, "blocs": /^(blocs?)?$/, "personnes": /^(personnes?)?$/,
  "fois": /^(fois)?$/, "yuans": /^(yuans?|¥|cny|rmb|renminbi)?$/, "mois": /^(mois)?$/,
  "parterres": /^(parterres?)?$/, "terrasses": /^(terrasses?)?$/, "lamas": /^(lamas?)?$/, "etages": /^(etages?)?$/, "nombre": /^$/, "axes": /^(axes?(desymetrie)?)?$/, "voyages": /^(voyages?)?$/, "ans": /^(ans?|annees?)?$/,                      // un rapport, sans unité
  "°": /^(°|degres?)$/                      // un angle
};
function normaliser(t) {
  return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/²/g, "2").replace(/³/g, "3").replace(/\^\s*([23])/g, "$1").replace(/\*\*\s*([23])/g, "$1")
    .replace(/[\s  ]/g, "").replace(/par/g, "/").replace(/[.]$/, "");
}
// renvoie { v (le nombre), unite (le texte de l'unité, normalisé) }, ou null si ça ne commence pas par un nombre
function lireReponse(texte) {
  const s = normaliser(texte).replace(",", ".");
  const m = s.match(/^-?\d+(\.\d+)?/); if (!m) return null;
  let v = parseFloat(m[0]), reste = s.slice(m[0].length);
  if (/^milliards?/.test(reste)) { v *= 1e9; reste = reste.replace(/^milliards?/, ""); }
  else if (/^millions?/.test(reste)) { v *= 1e6; reste = reste.replace(/^millions?/, ""); }
  if (!/^(degre|deci)/.test(reste)) reste = reste.replace(/^(d'|d’|de)/, "");      // « 68 millions d'habitants », mais pas « degré », « décimètre »
  return { v, unite: reste };
}
// RÈGLE « combien de… » : « Combien de mois ? », « Combien de livres paies-tu ? » demandent un NOMBRE : pas d'unité à taper
// (le mot est toléré). On ne demande une unité que pour une GRANDEUR, avec une unité classique et une notation précise
// (g, kg, t, ml, cl, L, mm, cm, m, km, m², km², ha, s, min, h, °, €, £). Pas de mois, jours, ans, yuans… comme unités exigées.
// ---------- les unités équivalentes : l'élève choisit son unité ----------
// RÈGLE : pour une grandeur, la question ne dit pas l'unité (« Quelle distance ? », « Quelle masse ? ») ;
// on accepte toute unité de la même famille, convertie dans l'unité attendue (0,375 kg = 375 g).
const CONVERSIONS = [
  { sym: "mg", fam: "masse", f: .001, re: /^(mg|milligrammes?)$/ }, { sym: "g", fam: "masse", f: 1, re: /^(g|grammes?)$/ },
  { sym: "kg", fam: "masse", f: 1000, re: /^(kg|kilogrammes?|kilos?)$/ }, { sym: "t", fam: "masse", f: 1e6, re: /^(t|tonnes?)$/ },
  { sym: "ml", fam: "volume", f: 1, re: /^(ml|millilitres?)$/ }, { sym: "cl", fam: "volume", f: 10, re: /^(cl|centilitres?)$/ },
  { sym: "dl", fam: "volume", f: 100, re: /^(dl|decilitres?)$/ }, { sym: "L", fam: "volume", f: 1000, re: /^(l|litres?)$/ },
  { sym: "mm", fam: "longueur", f: .001, re: /^(mm|millimetres?)$/ }, { sym: "cm", fam: "longueur", f: .01, re: /^(cm|centimetres?)$/ },
  { sym: "dm", fam: "longueur", f: .1, re: /^(dm|decimetres?)$/ }, { sym: "m", fam: "longueur", f: 1, re: /^(m|metres?)$/ },
  { sym: "km", fam: "longueur", f: 1000, re: /^(km|kilometres?)$/ },
  { sym: "m²", fam: "aire", f: 1, re: /^(m2|mcarres?|metres?carres?)$/ }, { sym: "ha", fam: "aire", f: 1e4, re: /^(ha|hectares?)$/ },
  { sym: "km²", fam: "aire", f: 1e6, re: /^(km2|kmcarres?|kilometres?carres?)$/ },
  { sym: "s", fam: "duree", f: 1, re: /^(s|sec|secondes?)$/ }, { sym: "min", fam: "duree", f: 60, re: /^(min|mn|minutes?)$/ },
  { sym: "h", fam: "duree", f: 3600, re: /^(h|heures?)$/ }
];
const uniteConnue = u => CONVERSIONS.find(c => c.re.test(u));
// la valeur tapée, convertie dans l'unité attendue ; null si l'unité ne convient pas
// imposee : la question EST une conversion (« combien de centimètres font 115 m ? ») : seule l'unité demandée convient
function convertir(v, u, e) {
  if (uniteJuste(u, e)) return v;
  if (e.imposee) return null;
  const tapee = uniteConnue(u), attendue = CONVERSIONS.find(c => c.sym === e.unite);
  return tapee && attendue && tapee.fam === attendue.fam ? v * tapee.f / attendue.f : null;
}
// une unité que le jeu ne connaît pas du tout (une faute de frappe ?)
const uniteInconnue = u => u !== "" && !uniteConnue(u) && !Object.values(UNITES).some(re => re.test(u));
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
        { html: `Elle veut en faire pour <b>${n}</b> personnes. Quelle masse de farine lui faut-il ? (arrondis au gramme)`, r: f, tol: .5, unite: "g", correction: `250 g pour 6 personnes : 250 ÷ 6 ≈ ${nb(250 / 6)} g par personne. Pour ${n} personnes : 250 ÷ 6 × ${n} ≈ ${nb(arrondi(f, 1))} g.` },
        { html: `Et quelle quantité de lait ? (arrondis au centilitre)`, r: l, tol: .5, unite: "cl", correction: `50 ÷ 6 × ${n} ≈ ${nb(arrondi(l, 1))} cl.` },
        { html: `Et combien d'œufs ?`, r: n / 2, tol: .5, unite: "œufs", correction: `3 œufs pour 6 personnes : un demi-œuf par personne. Pour ${n} personnes : ${nb(n / 2)} œufs${n % 2 ? ` (on en met ${Math.ceil(n / 2)}, ou ${Math.floor(n / 2)})` : ""}.` }
      ] };
  },
  recetteEgypte: () => {
    const n = choisir([3, 7, 10, 15]);
    return { titre: "Le koshari", intro: "Le plat national de l'Égypte : du riz, des lentilles, des pâtes, une sauce tomate et des oignons frits. Le cuisinier te montre sa recette :<div class='recette'>Pour <b>4</b> personnes : <b>250 g</b> de riz et <b>180 g</b> de lentilles.</div>",
      etapes: [
        { html: `Il en prépare pour <b>${n}</b> personnes. Quelle masse de riz lui faut-il ? (arrondis au gramme)`, r: 62.5 * n, tol: .5, unite: "g", correction: `250 ÷ 4 = 62,5 g par personne. Pour ${n} personnes : 62,5 × ${n} = ${nb(62.5 * n)} g.` },
        { html: `Et quelle masse de lentilles ?`, r: 45 * n, tol: .5, unite: "g", correction: `180 ÷ 4 = 45 g par personne. Pour ${n} personnes : 45 × ${n} = ${nb(45 * n)} g.` }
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
    return { titre: "Chez le marchand", intro: "En Égypte, on paie en <b>livres égyptiennes</b>. Un koshari coûte <b>65 livres</b>.",
      etapes: [
        { html: `Tu achètes <b>${k}</b> koshari. Combien de livres paies-tu ?`, r: livres, unite: "livres", correction: `${k} × 65 = ${livres} livres.` },
        { html: `Au bureau de change, pour <b>1 €</b>, on reçoit <b>52,6 livres</b>. <b>Convertis ${livres} livres en euros.</b> (arrondis au centime)`, r: livres / taux, imposee: true, tol: .005, unite: "€", correction: `1 € pour 52,6 livres : on divise. ${livres} ÷ 52,6 ≈ ${eur(livres / taux)} €.` }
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
  // combien d'habitants par km² : on compare la France et Paris (un nombre, pas d'unité composée)
  densiteFrance: () => {
    const dF = 68373000 / 551695, dP = 2102650 / 105.4;
    return { titre: "Serrés ou pas ?", intro: "La France compte <b>68 373 000</b> habitants sur <b>551 695 km²</b>. Paris compte <b>2 102 650</b> habitants sur <b>105,4 km²</b>.",
      etapes: [
        { html: "Combien d'habitants y a-t-il <b>par km²</b> en France ? (arrondis à l'unité)", r: dF, tol: .5, unite: "hab/km²", correction: `68 373 000 ÷ 551 695 ≈ ${nb(arrondi(dF, 1))} habitants par km².` },
        { html: "Et à Paris ? (arrondis à l'unité)", r: dP, tol: .5, unite: "hab/km²", correction: `2 102 650 ÷ 105,4 ≈ ${nb(arrondi(dP, 1))} habitants par km².` },
        { html: "À Paris, il y a combien de fois plus d'habitants par km² qu'en France ? (arrondis à l'unité)", r: dP / dF, tol: 1, unite: "fois", correction: `${nb(arrondi(dP, 1))} ÷ ${nb(arrondi(dF, 1))} ≈ ${nb(arrondi(dP / dF, 1))} : à Paris, on est environ ${nb(arrondi(dP / dF, 1))} fois plus serrés !` }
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
      { html: "La vallée et le delta du Nil couvrent seulement <b>5 %</b> du pays. Quelle surface est-ce ? (arrondis au km²)", r: 1001450 * .05, tol: .5, unite: "km²", correction: `5 % de 1 001 450 = ${nb(1001450 * .05)} km², environ ${nb(arrondi(1001450 * .05, 1))}.` },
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
      { html: "<b>Convertis 115 m en centimètres.</b>", r: 11500, unite: "cm", imposee: true, correction: "1 m = 100 cm, donc 115 m = 115 × 100 = 11 500 cm." },
      { html: "De quelle hauteur monte-t-on à chaque marche ? (arrondis au millimètre)", r: 11500 / 674, tol: .05, unite: "cm", correction: `11 500 ÷ 674 ≈ ${nb(arrondi(11500 / 674, .1))} cm : une marche d'escalier ordinaire.` },
      { html: "Un champion monte <b>1,5 marche par seconde</b>. Combien de temps lui faut-il pour les 674 marches ? (arrondis à la seconde)", r: 674 / 1.5, tol: .5, unite: "s", correction: `674 ÷ 1,5 ≈ ${nb(arrondi(674 / 1.5, 1))} s, soit environ 7 min 30 s.` }
    ] }),
  bateauVitesse: () => {
    const d = choisir([13.5, 14.2, 16.8]), h = 70 / 60;
    return { titre: "Le bateau-mouche", intro: `Le bateau-mouche fait une promenade de <b>${nb(d)} km</b> sur la Seine. Elle dure <b>1 h + 10 min</b>.`,
      etapes: [
        { html: "<b>Convertis 1 h + 10 min en heures.</b> (arrondis au centième)", r: h, tol: .005, unite: "h", imposee: true, correction: "10 min, c'est 10 ÷ 60 ≈ 0,17 h : 1 h + 10 min ≈ 1,17 h." },
        { html: "En moyenne, quelle distance parcourt-il en <b>une heure</b> ? (arrondis à la centaine de mètres)", r: d / h, tol: .06, unite: "km", correction: `${nb(d)} ÷ 1,17 ≈ ${nb(arrondi(d / h, .1))} km en une heure. (Plus précis : ${nb(d)} km en 70 min, c'est ${nb(d)} ÷ 70 × 60 ≈ ${nb(arrondi(d / h, .1))} km en 60 min.)` }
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
      { html: "Quel est le <b>tour</b> de la colonne (son périmètre) ? (arrondis au centimètre)", r: 3.77, tol: .01, unite: "m", correction: "Périmètre d'un cercle = π × diamètre : π × 1,2 ≈ 3,77 m (avec la touche π de la calculatrice)." },
      { html: "Une affiche fait <b>48 cm</b> de large. Combien d'affiches <b>entières</b> peut-on coller côte à côte tout autour ?", r: 7, unite: "affiches", correction: "3,77 m = 377 cm, et 377 ÷ 48 ≈ 7,85 : on peut coller 7 affiches entières (la 8e ne tiendrait pas)." },
      { html: "Imprimer une affiche coûte <b>2,35 €</b>. Combien coûtent les affiches pour faire le tour de la colonne ?", r: 16.45, tol: .001, unite: "€", correction: "7 × 2,35 = 16,45 €." }
    ] }),
  pyramideBlocs: () => ({ titre: "La grande pyramide", intro: "La grande pyramide de Khéops a une base <b>carrée</b> de <b>230,3 m</b> de côté. Elle compte environ <b>2 300 000 blocs</b> de pierre, posés en <b>20 ans</b>.",
    etapes: [
      { html: "Quel est le <b>périmètre</b> de sa base ?", r: 921.2, tol: .001, unite: "m", correction: "Un carré a 4 côtés égaux : 4 × 230,3 = 921,2 m." },
      { html: "Combien de blocs a-t-on posés, en moyenne, <b>chaque jour</b> ? (une année = 365 jours ; arrondis à l'unité)", r: 2300000 / (20 * 365), tol: .5, unite: "blocs", correction: `20 ans = 20 × 365 = 7 300 jours. 2 300 000 ÷ 7 300 ≈ ${nb(arrondi(2300000 / 7300, 1))} blocs par jour !` }
    ] }),
  sphinxMaquette: () => ({ titre: "La maquette du Sphinx", intro: "Le Sphinx mesure <b>73,5 m</b> de long et <b>20,2 m</b> de haut. Un musée veut en faire une maquette <b>150 fois plus petite</b>.",
    etapes: [
      { html: "Quelle sera la <b>longueur</b> de la maquette ?", r: 49, tol: .001, unite: "cm", correction: "73,5 m = 7 350 cm, et 7 350 ÷ 150 = 49 cm." },
      { html: "Et sa <b>hauteur</b> ? (arrondis au millimètre)", r: 2020 / 150, tol: .05, unite: "cm", correction: `20,2 m = 2 020 cm, et 2 020 ÷ 150 ≈ ${nb(arrondi(2020 / 150, .1))} cm.` }
    ] }),
  chameauCaravane: () => {
    const h = choisir([6.5, 7, 8.5]), D = choisir([235, 310, 410]), parJour = 4.8 * h, jours = Math.ceil(D / parJour - 1e-9);
    return { titre: "La caravane", intro: `Une caravane de chameaux parcourt <b>4,8 km</b> en une heure. Elle marche <b>${nb(h)} heures</b> par jour.`,
      etapes: [
        { html: "Quelle distance parcourt-elle <b>en un jour</b> ?", r: parJour, tol: .001, unite: "km", correction: `4,8 × ${nb(h)} = ${nb(parJour)} km.` },
        { html: `Le Caire est à <b>${D} km</b>. Combien de jours de marche faut-il pour y arriver ? (un jour commencé compte comme un jour)`, r: jours, unite: "jours", correction: `${D} ÷ ${nb(parJour)} ≈ ${nb(arrondi(D / parJour, .01))} : il faut ${jours} jours (le dernier jour, on n'avance qu'une partie de l'étape).` }
      ] };
  }
});

// ---------- LE ROYAUME-UNI : la livre sterling, les miles, l'horloge, la grande roue ----------
Object.assign(QUESTIONS, {
  prixRoyaumeUni: () => {
    const n = choisir([4, 6, 9]), prix = 1.75 * n;
    return { titre: "Le ticket de bus", intro: "À Londres, on paie en <b>livres sterling</b> (£). Un trajet en bus coûte <b>1,75 £</b>.",
      etapes: [
        { html: `Tu prends le bus <b>${n} fois</b>. Combien dépenses-tu ?`, r: prix, tol: .001, unite: "£", correction: `${n} × 1,75 = ${eur(prix)} £.` },
        { html: `Au bureau de change, pour <b>1 €</b>, on reçoit <b>0,85 £</b>. <b>Convertis ${eur(prix)} £ en euros.</b> (arrondis au centime)`, r: prix / .85, imposee: true, tol: .005, unite: "€", correction: `1 € pour 0,85 £ : on divise. ${eur(prix)} ÷ 0,85 ≈ ${eur(prix / .85)} €.` }
      ] };
  },
  densiteRoyaumeUni: () => {
    const dR = 68265000 / 243610, dF = 68373000 / 551695;
    return { titre: "Serrés ou pas ?", intro: "Le Royaume-Uni compte <b>68 265 000</b> habitants sur <b>243 610 km²</b>. La France en compte à peu près autant, sur <b>551 695 km²</b>.",
      etapes: [
        { html: "Combien d'habitants y a-t-il <b>par km²</b> au Royaume-Uni ? (arrondis à l'unité)", r: dR, tol: .5, unite: "hab/km²", correction: `68 265 000 ÷ 243 610 ≈ ${nb(arrondi(dR, 1))} habitants par km².` },
        { html: "En France, il y en a environ 124 par km². Au Royaume-Uni, il y a combien de fois plus d'habitants par km² ? (arrondis au dixième)", r: dR / dF, tol: .05, unite: "fois", correction: `${nb(arrondi(dR, 1))} ÷ 124 ≈ ${nb(arrondi(dR / dF, .1))} : plus de deux fois plus d'habitants par km² qu'en France !` }
      ] };
  },
  recetteRoyaumeUni: () => {
    const n = choisir([6, 12, 20]);
    return { titre: "Les scones", intro: "Pour l'heure du thé, les Anglais mangent des <b>scones</b>. La recette :<div class='recette'>Pour <b>8</b> scones : <b>350 g</b> de farine, <b>85 g</b> de beurre et <b>175 ml</b> de lait.</div>",
      etapes: [
        { html: `On veut en faire <b>${n}</b>. Quelle masse de farine faut-il ? (arrondis au gramme)`, r: 350 / 8 * n, tol: .5, unite: "g", correction: `350 ÷ 8 = 43,75 g par scone. Pour ${n} scones : 43,75 × ${n} = ${nb(350 / 8 * n)} g.` },
        { html: "Et quelle masse de beurre ? (arrondis au gramme)", r: 85 / 8 * n, tol: .5, unite: "g", correction: `85 ÷ 8 × ${n} ≈ ${nb(arrondi(85 / 8 * n, 1))} g.` },
        { html: "Et quelle quantité de lait ? (arrondis au millilitre)", r: 175 / 8 * n, tol: .5, unite: "ml", correction: `175 ÷ 8 × ${n} ≈ ${nb(arrondi(175 / 8 * n, 1))} ml.` }
      ] };
  },
  taxiMiles: () => {
    const d = choisir([3.5, 4.2, 5.8]), prix = 3.8 + 2.4 * d;
    return { titre: "Le taxi noir", intro: "Au Royaume-Uni, les distances se comptent en <b>miles</b>. <b>1 mile ≈ 1,609 km</b>. En ville, le taxi parcourt <b>20 miles</b> en une heure.",
      etapes: [
        { html: "<b>Convertis 20 miles en kilomètres.</b> C'est la distance qu'il parcourt en une heure. (arrondis au dixième)", r: 20 * 1.609, tol: .05, unite: "km", imposee: true, correction: "20 × 1,609 = 32,18 km, environ 32,2 km en une heure." },
        { html: `La course fait ${nb(d)} miles. <b>Convertis ${nb(d)} miles en kilomètres.</b> (arrondis au dixième)`, r: d * 1.609, tol: .05, unite: "km", imposee: true, correction: `${nb(d)} × 1,609 ≈ ${nb(arrondi(d * 1.609, .1))} km.` },
        { html: `Le compteur affiche <b>3,80 £</b> au départ, puis <b>2,40 £</b> par mile. Combien coûte la course de ${nb(d)} miles ?`, r: prix, tol: .001, unite: "£", correction: `3,80 + 2,40 × ${nb(d)} = 3,80 + ${eur(2.4 * d)} = ${eur(prix)} £.` }
      ] };
  },
  // RÈGLE : à Big Ben, on demande simplement l'heure ; le cadran du décor et celui du panneau montrent la même heure
  bigBenHeure: () => {
    const [h, m] = heureBigBen();
    const petite = m ? `entre le ${h === 12 ? "XII" : ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][h]} et le ${["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][h % 12 + 1]}` : `sur le ${["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][h % 12]}`;
    return { titre: "L'horloge de Big Ben", intro: "Big Ben a sonné. Regarde bien son cadran : la loupe te le montre de près.",
      zoom: { titre: "Le cadran de Big Ben", image: cadranBigBen([h, m]) },
      etapes: [
        { html: "Quelle heure indique Big Ben ?", heure: [h, m],
          correction: `La petite aiguille (les heures) est ${petite} ; la grande aiguille (les minutes) montre ${m} minutes. Big Ben indique ${h} h ${String(m).padStart(2, "0")}.` }
      ] };
  },
  roueLondres: () => { const d = choisir([18, 20, 30, 36, 40]); return { titre: "La grande roue", intro: `La grande roue de Londres domine la Tamise. Ses capsules emportent les voyageurs au-dessus des toits de Londres.`,
    etapes: [
      { html: `La roue tourne toujours à la même vitesse : elle fait un tour complet, soit <b>360°</b>, en <b>${d} minutes</b>. De quel angle tourne-t-elle en <b>une minute</b> ?`, r: 360 / d, tol: .001, unite: "°",
        correction: `Un tour complet, c'est 360°, en ${d} minutes : 360 ÷ ${d} = ${nb(360 / d)}° en une minute.` }
    ] }; }
});

// ---------- LA CHINE : les raviolis, les lanternes en yuans, les signaux de la tour de guet, la Grande Muraille ----------
Object.assign(QUESTIONS, {
  recetteChine: () => {
    const n = choisir([10, 36, 50]);
    return { titre: "Les raviolis à la vapeur", intro: "La marchande prépare des <b>jiaozi</b>, des raviolis cuits à la vapeur. La recette :<div class='recette'>Pour <b>24</b> raviolis : <b>300 g</b> de farine, <b>140 ml</b> d'eau et <b>200 g</b> de viande.</div>",
      etapes: [
        { html: `On veut en faire <b>${n}</b>. Quelle masse de farine faut-il ?`, r: 300 / 24 * n, tol: .5, unite: "g", correction: `300 ÷ 24 = 12,5 g par ravioli. Pour ${n} raviolis : 12,5 × ${n} = ${nb(12.5 * n)} g.` },
        { html: "Et quelle masse de viande ? (arrondis au gramme)", r: 200 / 24 * n, tol: .5, unite: "g", correction: `200 ÷ 24 × ${n} ≈ ${nb(arrondi(200 / 24 * n, 1))} g.` },
        { html: "Et quelle quantité d'eau ? (arrondis au millilitre)", r: 140 / 24 * n, tol: .5, unite: "ml", correction: `140 ÷ 24 × ${n} ≈ ${nb(arrondi(140 / 24 * n, 1))} ml.` }
      ] };
  },
  prixChine: () => {
    const n = choisir([3, 5, 8]), prix = 28 * n;
    return { titre: "Les lanternes rouges", intro: "En Chine, on paie en <b>yuans</b>. Une lanterne rouge coûte <b>28 yuans</b>.",
      etapes: [
        { html: `Tu achètes <b>${n} lanternes</b>. Combien de yuans paies-tu ?`, r: prix, tol: .001, unite: "yuans", correction: `${n} × 28 = ${prix} yuans.` },
        { html: `Au bureau de change, pour <b>1 €</b>, on reçoit <b>7,8 yuans</b>. <b>Convertis ${prix} yuans en euros.</b> (arrondis au centime)`, r: prix / 7.8, imposee: true, tol: .005, unite: "€", correction: `1 € pour 7,8 yuans : on divise. ${prix} ÷ 7,8 ≈ ${eur(prix / 7.8)} €.` }
      ] };
  },
  densiteChine: () => {
    const dC = 1408280000 / 9596961, dF = 68373000 / 551695;
    return { titre: "Serrés ou pas ?", intro: "La Chine compte <b>1 408 280 000</b> habitants sur <b>9 596 961 km²</b>.",
      etapes: [
        { html: "Combien d'habitants y a-t-il <b>par km²</b> en Chine ? (arrondis à l'unité)", r: dC, tol: .5, unite: "hab/km²", correction: `1 408 280 000 ÷ 9 596 961 ≈ ${nb(arrondi(dC, 1))} habitants par km².` },
        { html: "En France, il y en a environ <b>124</b> par km². En Chine, il y a combien de fois plus d'habitants par km² ? (arrondis au dixième)", r: dC / 124, tol: .05, unite: "fois", correction: `${nb(arrondi(dC, 1))} ÷ 124 ≈ ${nb(arrondi(dC / 124, .1))}.` }
      ] };
  },
  // autrefois, on allumait des feux sur les tours de guet pour donner l'alerte, de tour en tour
  tourSignaux: () => {
    const e = choisir([2.5, 4, 5]), n = 600 / e, min = n * 3;
    return { titre: "Les signaux de feu", intro: `Autrefois, pour donner l'alerte, les gardes allumaient un feu sur leur tour de guet. La tour suivante le voyait, et allumait le sien… Les tours sont espacées de <b>${nb(e)} km</b>, et le signal passe d'une tour à la suivante en <b>3 minutes</b>.`,
      etapes: [
        { html: "Combien de fois le signal doit-il passer d'une tour à la suivante pour parcourir <b>600 km</b> ?", r: n, unite: "fois", correction: `600 ÷ ${nb(e)} = ${n} fois.` },
        { html: "Combien de temps met l'alerte pour parcourir ces 600 km ?", r: min, tol: .001, unite: "min", correction: `${n} × 3 = ${min} minutes.` },
        { html: `<b>Convertis ${min} minutes en heures.</b>`, r: min / 60, tol: .001, unite: "h", imposee: true, correction: `1 h = 60 min : ${min} ÷ 60 = ${nb(min / 60)} h.` }
      ] };
  },
  murailleRandonnee: () => {
    const k = choisir([20, 24, 30]), j = Math.ceil(21196 / k - 1e-9);
    return { titre: "Toute la muraille à pied", intro: `Avec toutes ses branches, la Grande Muraille mesure environ <b>21 196 km</b>. Une randonneuse parcourt <b>${k} km</b> en une journée.`,
      etapes: [
        { html: "Combien de journées de marche lui faut-il pour la parcourir en entier ? (une journée commencée compte)", r: j, unite: "jours", correction: `21 196 ÷ ${k} ≈ ${nb(arrondi(21196 / k, .01))} : il faut ${j} journées.` },
        { html: "Cela fait combien d'années ? (une année compte <b>365 jours</b> ; arrondis au dixième)", r: j / 365, tol: .05, unite: "ans", correction: `${j} ÷ 365 ≈ ${nb(arrondi(j / 365, .1))} ans.` }
      ] };
  }
});

// ---------- L'INDE : le jardin (aires), les motifs de marbre (symétrie), le chantier (tonnes), la lumière (durées) ----------
Object.assign(QUESTIONS, {
  jardinTaj: () => {
    const c = choisir([280, 300, 320]), A = c * c, a = A / 16;
    return { titre: "Le jardin des quatre carrés", intro: `Devant le Taj Mahal, le jardin est un grand carré d'environ <b>${c} m</b> de côté. Des allées le partagent en <b>4</b> carrés égaux, et chacun d'eux est encore partagé en <b>4</b> parterres égaux.`,
      etapes: [
        { html: "Combien y a-t-il de parterres en tout ?", r: 16, unite: "parterres", correction: "4 carrés de 4 parterres : 4 × 4 = 16 parterres." },
        { html: "Quelle est l'aire du jardin ?", r: A, tol: .001, unite: "m²", correction: `Aire d'un carré = côté × côté : ${c} × ${c} = ${nb(A)} m².` },
        { html: "Sans compter les allées, quelle est l'aire d'un parterre ?", r: a, tol: .001, unite: "m²", correction: `Le jardin est partagé en 16 parterres égaux : ${nb(A)} ÷ 16 = ${nb(a)} m².` }
      ] };
  },
  // les motifs incrustés dans le marbre : on compte leurs axes de symétrie (la loupe les montre de près)
  symetrieTaj: () => ({ titre: "Les motifs de marbre", intro: "Le Taj Mahal est symétrique, et ses murs sont décorés de motifs incrustés dans le marbre. La loupe t'en montre trois : <b>A</b>, <b>B</b> et <b>C</b>.",
    zoom: { titre: "Les motifs de marbre", image: motifsTaj() },
    etapes: [
      { html: "Combien le motif <b>A</b> (l'arc) a-t-il d'axes de symétrie ?", r: 1, unite: "axes", correction: "L'arc n'a qu'un seul axe de symétrie : la ligne verticale qui passe par sa pointe." },
      { html: "Et le motif <b>B</b> (la fleur) ?", r: 6, unite: "axes", correction: "La fleur a 6 pétales identiques : elle a 6 axes de symétrie." },
      { html: "Et le motif <b>C</b> (l'étoile) ?", r: 8, unite: "axes", correction: "L'étoile a 8 branches identiques : 4 axes passent par deux pointes opposées, 4 autres passent entre deux pointes. En tout : 8 axes de symétrie." }
    ] }),
  chantierTaj: () => {
    const p = choisir([400, 500, 600]), T = 60, v = Math.ceil(T * 1000 / p - 1e-9);
    return { titre: "Le chantier", intro: `Pour bâtir le Taj Mahal, des éléphants apportaient le marbre blanc. Un éléphant portait environ <b>${p} kg</b> de marbre à chaque voyage. Le chantier a duré <b>22 ans</b>.`,
      etapes: [
        { html: "<b>Convertis 60 t en kilogrammes.</b>", r: T * 1000, tol: .001, unite: "kg", imposee: true, correction: "1 t = 1 000 kg : 60 × 1 000 = 60 000 kg." },
        { html: "Combien de voyages faut-il à un éléphant pour apporter ces 60 t de marbre ?", r: v, unite: "voyages", correction: `60 000 ÷ ${p} = ${nb(T * 1000 / p)} voyages.` },
        { html: "Le chantier a duré 22 ans. Cela fait combien de mois ?", r: 264, unite: "mois", correction: "Une année compte 12 mois : 22 × 12 = 264 mois." }
      ] };
  },
  // le marbre change de couleur avec la lumière : rose à l'aube, blanc à midi, doré le soir
  lumiereTaj: () => {
    const [h1, m1, h2, m2] = choisir([[6, 12, 18, 47], [5, 48, 19, 5], [6, 35, 17, 58]]);
    const tot = (h2 * 60 + m2) - (h1 * 60 + m1), D = [Math.floor(tot / 60), tot % 60];
    const a = 60 - m1, b = h2 - h1 - 1;
    return { titre: "La lumière sur le marbre", intro: `Le marbre du Taj Mahal change de couleur : rose à l'aube, blanc à midi, doré le soir. Aujourd'hui, le soleil se lève à <b>${h1} h ${String(m1).padStart(2, "0")}</b> et se couche à <b>${h2} h ${String(m2).padStart(2, "0")}</b>.`,
      etapes: [
        { html: "Combien de temps le Taj Mahal est-il éclairé par le soleil ? (écris ta réponse sous la forme … h + … min)", duree: D,
          correction: `De ${h1} h ${String(m1).padStart(2, "0")} à ${h1 + 1} h : ${a} min ; de ${h1 + 1} h à ${h2} h : ${b} h ; de ${h2} h à ${h2} h ${String(m2).padStart(2, "0")} : ${m2} min. En tout : ${b} h + ${a + m2} min = ${D[0]} h + ${D[1]} min.` },
        { html: `<b>Convertis ${D[0]} h + ${D[1]} min en minutes.</b>`, r: tot, tol: .001, unite: "min", imposee: true, correction: `${D[0]} × 60 + ${D[1]} = ${tot} min.` }
      ] };
  }
});

// ---------- LE PÉROU : le quipu (numération), les terrasses (fractions), la charge des lamas, les altitudes ----------
Object.assign(QUESTIONS, {
  // le quipu : les Incas écrivaient les nombres avec des nœuds sur des cordes (la loupe le montre)
  quipuPerou: () => {
    const chiffres = () => [1 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 5)];
    const ca = chiffres(), cb = chiffres(), a = ca[0] * 100 + ca[1] * 10 + ca[2], b = cb[0] * 100 + cb[1] * 10 + cb[2];
    const lire = c => `${c[0]} nœud${c[0] > 1 ? "s" : ""} en haut (${c[0]} centaine${c[0] > 1 ? "s" : ""}), ${c[1]} au milieu (${c[1]} dizaine${c[1] > 1 ? "s" : ""}), ${c[2]} en bas (${c[2]} unité${c[2] > 1 ? "s" : ""}) : ${c[0] * 100 + c[1] * 10 + c[2]}.`;
    return { titre: "Le quipu de la niche", intro: "Les Incas n'écrivaient pas : ils comptaient avec des nœuds sur des cordes, le <b>quipu</b>. Sur une corde, les nœuds <b>du haut</b> sont les centaines, ceux <b>du milieu</b> les dizaines, ceux <b>du bas</b> les unités. Pas de nœud : le chiffre 0. Le gardien a noté ses lamas : la corde <b>A</b> pour les lamas blancs, la corde <b>B</b> pour les lamas bruns.",
      zoom: { titre: "Le quipu de la niche", image: quipuImage(ca, cb) },
      etapes: [
        { html: "Combien de lamas blancs la corde <b>A</b> compte-t-elle ?", r: a, unite: "lamas", correction: lire(ca) },
        { html: "Et combien de lamas bruns la corde <b>B</b> compte-t-elle ?", r: b, unite: "lamas", correction: lire(cb) },
        { html: "Combien de lamas le gardien a-t-il en tout ?", r: a + b, unite: "lamas", correction: `${a} + ${b} = ${a + b} lamas.` }
      ] };
  },
  terrassesPerou: () => {
    const n = choisir([24, 40, 48, 56]), mais = n * 3 / 8, pdt = n / 4, quinoa = n - mais - pdt;
    return { titre: "Les terrasses", intro: `Sur la pente, les Incas ont bâti <b>${n} terrasses</b> pour cultiver. Les <b>3/8</b> des terrasses sont plantées de maïs, <b>1/4</b> de pommes de terre, et les autres de quinoa.`,
      etapes: [
        { html: "Combien de terrasses sont plantées de maïs ?", r: mais, unite: "terrasses", correction: `Le huitième de ${n}, c'est ${n} ÷ 8 = ${n / 8}. Les 3/8, c'est 3 × ${n / 8} = ${mais} terrasses.` },
        { html: "Combien de terrasses sont plantées de pommes de terre ?", r: pdt, unite: "terrasses", correction: `Le quart de ${n}, c'est ${n} ÷ 4 = ${pdt} terrasses.` },
        { html: "Combien de terrasses sont plantées de quinoa ?", r: quinoa, unite: "terrasses", correction: `${n} − ${mais} − ${pdt} = ${quinoa} terrasses.` }
      ] };
  },
  lamasCharge: () => {
    const m = choisir([120, 140, 160]), c = m / 4, k = choisir([9, 12, 15]), R = c * k;
    return { titre: "La charge des lamas", intro: `Un lama peut porter environ <b>le quart</b> de sa propre masse. Ce lama pèse <b>${m} kg</b>.`,
      etapes: [
        { html: "Quelle masse peut-il porter ?", r: c, tol: .001, unite: "kg", correction: `Le quart de ${m}, c'est ${m} ÷ 4 = ${c} kg.` },
        { html: `La récolte de maïs pèse <b>${R} kg</b>. Tous les lamas portent autant que lui. Combien de lamas faut-il pour la porter ?`, r: k, unite: "lamas", correction: `${R} ÷ ${c} = ${k} lamas.` }
      ] };
  },
  montagnePerou: () => ({ titre: "La montagne", intro: "Le site du Machu Picchu est à <b>2 430 m</b> d'altitude. Juste derrière se dresse le <b>Huayna Picchu</b>, dont le sommet est à <b>2 720 m</b>.",
    etapes: [
      { html: "De quelle hauteur faut-il monter pour aller du site jusqu'au sommet du Huayna Picchu ?", r: 290, tol: .001, unite: "m", correction: "2 720 − 2 430 = 290 m." },
      { html: "Un étage d'immeuble mesure environ <b>3 m</b>. Cela fait combien d'étages ? (arrondis à l'unité)", r: 290 / 3, tol: .5, unite: "etages", correction: `290 ÷ 3 ≈ ${nb(arrondi(290 / 3, .1))} : environ 97 étages !` },
      { html: "Cuzco, l'ancienne capitale des Incas, est à <b>3 400 m</b> d'altitude. De combien de mètres est-elle plus haute que le site du Machu Picchu ?", r: 970, tol: .001, unite: "m", correction: "3 400 − 2 430 = 970 m." }
    ] })
});
