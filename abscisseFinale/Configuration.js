class Point {
  constructor(idx, val) {
    this.idx = idx;
    this.val = val;
    this.lettre = Point.lettres[idx];
  }
}

Point.lettres = "ABCDEFGHIJK".split("");

function choisirPoint(listePoints) {
  const index = Math.floor(Math.random() * listePoints.length);
  return listePoints[index];
}

function conserveAvecValEntier(listePoints) {
  return listePoints.filter(point => point.val.isEntier());
}

function conserveAvecValNonEntier(listePoints) {
  return listePoints.filter(point => !point.val.isEntier());
}

function creerListePoints(ref0, pas) {
  const liste = [];
  for (let i = 0; i <= 10; i++) {
    liste.push(new Point(i, ref0.add(Nombre.fromParts(i).mul(pas))));
  }
  return liste;
}

function choisirDeuxPoints(listePoints) {
  if (listePoints.length < 2) {
    throw new Error("Liste trop courte pour satisfaire l'écart minimal");
  }

  const i1 = Math.floor(Math.random() * (listePoints.length-1));
  const i2 = i1 + 1+ Math.floor(Math.random() * (listePoints.length - i1-1));
  const p1 = listePoints[i1];
  const p2 = listePoints[i2];
  return [p1, p2];
}

function choisirPointHors(liste, exclusion) {
  const filtrés = liste.filter(p => !exclusion.includes(p));
  return random(filtrés);
}

/**
 * Fraction rendue en SVG plutôt qu'en HTML/CSS (span + flex) : le centrage
 * flex de "+" sur la barre de fraction dépendait de la hauteur totale de la
 * boîte, pas de la position réelle de la barre à l'intérieur — imprécis de
 * quelques pixels. En SVG, chaque texte est ancré explicitement à une
 * coordonnée y avec dominant-baseline="central", qui centre le glyphe SUR
 * cette coordonnée peu importe sa police ; le "+", le numérateur/barre/
 * dénominateur et l'entier partagent ou dérivent tous de la même valeur de
 * référence (midY), donc l'alignement est garanti par construction, plus
 * question de tâtonner une marge en em. fill="currentColor" hérite la
 * couleur posée sur le <span> englobant (.point-value), une seule source
 * de vérité pour la couleur.
 */
function _svgFraction(n, d, largeurCar = 13) {
  const w = Math.max(String(n).length, String(d).length) * largeurCar + 10;
  const h = 46, midY = h / 2;
  return `<svg width="${(w / 20).toFixed(2)}em" height="${(h / 20).toFixed(2)}em" viewBox="0 0 ${w} ${h}" style="vertical-align:middle;">` +
    `<text x="${w / 2}" y="${h * 0.27}" text-anchor="middle" dominant-baseline="central" font-size="19" fill="currentColor">${n}</text>` +
    `<line x1="3" y1="${midY}" x2="${w - 3}" y2="${midY}" stroke="currentColor" stroke-width="1.6"/>` +
    `<text x="${w / 2}" y="${h * 0.73}" text-anchor="middle" dominant-baseline="central" font-size="19" fill="currentColor">${d}</text>` +
    `</svg>`;
}

function _svgMixte(ent, n, d) {
  const entW = String(ent).length * 15 + 6;
  const plusW = 16;
  const fracW = Math.max(String(n).length, String(d).length) * 13 + 10;
  const w = entW + plusW + fracW;
  const h = 46, midY = h / 2;
  const entX = entW / 2, plusX = entW + plusW / 2, fracX = entW + plusW + fracW / 2;
  return `<svg width="${(w / 20).toFixed(2)}em" height="${(h / 20).toFixed(2)}em" viewBox="0 0 ${w} ${h}" style="vertical-align:middle;">` +
    `<text x="${entX}" y="${midY-2}" text-anchor="middle" dominant-baseline="central" font-size="20" fill="currentColor">${ent}</text>` +
    `<text x="${plusX}" y="${midY-2}" text-anchor="middle" dominant-baseline="central" font-size="20" fill="currentColor">+</text>` +
    `<text x="${fracX}" y="${h * 0.27}" text-anchor="middle" dominant-baseline="central" font-size="20" fill="currentColor">${n}</text>` +
    `<line x1="${entW + plusW + 3}" y1="${midY}" x2="${w - 3}" y2="${midY}" stroke="currentColor" stroke-width="1.6"/>` +
    `<text x="${fracX}" y="${h * 0.73}" text-anchor="middle" dominant-baseline="central" font-size="19" fill="currentColor">${d}</text>` +
    `</svg>`;
}

/** Formatte une valeur (Nombre) pour l'overlay : texte brut pour un nombre
 *  simple, SVG pour une fraction ou un nombre mixte (voir _svgFraction/
 *  _svgMixte ci-dessus). */
function formaterValeurHtml(nombre, opts) {
  const r = nombre._getRendu(opts.nombreAff, opts.precision);
  const nettoyer = (v) => String(v).replace(/¤/g, '\u202f').replace('.', ',');   // espace fine des milliers : 3 400

  if (r.type === 'frac') {
    return _svgFraction(nettoyer(r.n), nettoyer(r.d));
  }
  if (r.type === 'mixte') {
    return _svgMixte(nettoyer(r.ent), nettoyer(r.n), nettoyer(r.d));
  }
  return nettoyer(r.v);
}

/**
 * Rend les étiquettes des points (lettre + valeur) dans l'overlay HTML
 * superposé au canvas (app.overlay) — le canvas p5.js ne sait dessiner que
 * des pixels, jamais du texte mis en forme. Ne touche au DOM que si le
 * contenu a réellement changé (évite un reflow à 60fps).
 */
function mettreAJourOverlayPoints(app, labelPoints, opts) {
  if (!app.overlay) return;

  let html = '';
  for (const { point, x, txtColor, showValue } of labelPoints) {
    const couleur = `rgb(${txtColor[0]},${txtColor[1]},${txtColor[2]})`;
    html += `<span class="point-letter" style="left:${x}px; top:${app.canvasHeight / 4}px; font-size:${app.dotSize * 0.8}px; color:${couleur};">${point.lettre}</span>`;
    if (showValue) {
      html += `<span class="point-value" style="left:${x}px; top:${app.canvasHeight * 0.78}px; font-size:${app.dotSize * 0.6}px; color:${couleur};">${formaterValeurHtml(point.val, opts)}</span>`;
    }
  }

  if (html === app._lastOverlayHtml) return;
  app._lastOverlayHtml = html;
  app.overlay.innerHTML = html;
}

class Configuration {
  constructor(ref0, pas) {
    this.ref0 = ref0;
    this.pas = pas;
    this.points = this.creerPoints();
  }

  creerPoints() {
    const liste = [];
    for (let i = 0; i <= 10; i++) {
      const val = this.ref0.add(Nombre.fromParts(i).mul(this.pas));
      liste.push(new Point(i, val));
    }
    return liste;
  }

drawPoints(app) {
  for (let r of this.points) {
    const x = app.scaleStart + r.idx * app.step;

    app.p.fill("black");
    app.p.ellipse(x, 100, 12, 12);
    app.p.noStroke();
    app.p.text(r.lettre, x, app.canvasHeight / 2 - 20);
    app.p.text(r.val.toString(), x, app.canvasHeight / 2 + 20);
  }
}

}

class ConfigurationExo extends Configuration {
  constructor(ref0, pas, pointsConnus = [], pointCible = null) {
    super(ref0, pas);
    this.pointsConnus = pointsConnus;
    this.pointCible = pointCible;
    console.log(this);
  }

drawPoints(app, {
  afficheCibleValeur = true,
  afficheCiblePoint = true,
  mode = "standard"
} = {}, opts = { nombreAff: "auto" }) {

  const labelPoints = [];

  for (let point of this.points) {
    const x = app.scaleStart + point.idx * app.step;
    const estCible = point === this.pointCible;
    const estConnu = this.pointsConnus.includes(point);

    let txtColor = [0, 0, 0];
    if (estCible && (mode === "correction" || afficheCiblePoint)) txtColor = [255, 0, 0];
    else if (estConnu) txtColor = [0, 0, 255];

    labelPoints.push({ point, x, txtColor, showValue: mode === "correction" || estConnu });

   if (estCible && (mode === "correction"||  afficheCiblePoint)){
    app.p.fill(txtColor);
    app.p.noStroke();
    app.p.ellipse(x,app.canvasHeight / 2,app.dotSize*0.7,app.dotSize*0.7);
    // Utiliser sin(frameCount) pour faire varier la taille ou la couleur
    if(app.p.frameCount<80){
    let puls = 10 + app.p.sin(app.p.frameCount * 0.3) * 10;
    app.p.ellipse(x, app.canvasHeight / 2, puls, puls);}

   }
  }

  // Les lettres/valeurs sont rendues en LaTeX dans l'overlay HTML (voir
  // mettreAJourOverlayPoints), pas sur le canvas : MathJax ne peut typeset
  // que du DOM, jamais des pixels.
  mettreAJourOverlayPoints(app, labelPoints, opts);
}

  enregistreReponse(idx) {

    if (idx >= 0 && idx <= 10) {
    this.reponseIdx = idx;
  }
  }
  
  getCible(){
    return this.pointCible;
  }
  getValeurCible() {
    return this.pointCible.val;
  }

  getLettreCible() {
    return this.pointCible.lettre;
  }
}

class ExoLireAbscisse {
  constructor(config, opts) {
    this.config = config;
  }

  draw(app,opts) {
    this.config.drawPoints(app,{ afficheCiblePoint: true, afficheCibleValeur: false }, opts);
  }

  verifier(nbr) {
    return nbr.equal(this.config.getValeurCible());
  }
  
    enregistreReponse(idx) {
return ;
  }
}

class ExoPlacerPoint {
  constructor(config, opts) {
    this.config = config;
    this.reponseIdx = null;
    this.locked = false;
  }

  draw(app,opts) {
    this.config.drawPoints(app,{ afficheCibleValeur: false, afficheCiblePoint: false }, opts);
  }

  enregistreReponse(idx) {
    console.log("idx",idx)
    if (idx >= 0 && idx <= 10) {
    this.reponseIdx = idx;
  }
}


  verifier() {
    if (this.reponseIdx === null) return false;
    console.log("Idx", this.reponseIdx);
    const cible = this.config.getLettreCible();
    return Point.lettres[this.reponseIdx] === cible;
  }

  getReponseLettre() {
    return this.reponseIdx !== null ? Point.lettres[this.reponseIdx] : "?";
  }

  reset() {
    this.reponseIdx = null;
    this.locked = false;
  }
}

const pasEntiersNiveau1 = [1, 2, 3, 4, 5, 7, 8, 9, 10];
const pasEntiersNiveau2 = [10, 15, 20, 25, 30, 35];
const pasFractions = [
  [1, 2], [1, 3], [2, 3], [1, 4], [3, 4],
  [1, 5], [2, 5], [3, 5], [1, 10], [3, 10]
];

function creerConfigurationExoNiveau(niveau) {
  if (niveau === 7) {
    niveau = random([1, 2, 3, 4, 5]);
  }

  let pas, ref0, config, entiers, nonEntiers, pointsConnus = [], pointCible;

  if (niveau === 1) {
    pas = Nombre.fromParts(random(pasEntiersNiveau1), 1);
    ref0 = Nombre.fromParts(random([0, 1, 2, 3, 4, 5, 6, 7, 8]), 1);
    config = new ConfigurationExo(ref0, pas);
    entiers = conserveAvecValEntier(config.points);
    pointsConnus = choisirDeuxPoints(entiers);
    pointCible = choisirPointHors(config.points, pointsConnus);
  }

  else if (niveau === 2) {
    pas = Nombre.fromParts(random(pasEntiersNiveau2), 1);
    ref0 = Nombre.fromParts(random([0, 1, 2, 3, 4, 5, 6, 7, 8]), 1);
    config = new ConfigurationExo(ref0, pas);
    entiers = conserveAvecValEntier(config.points);
    pointsConnus = choisirDeuxPoints(entiers);
    pointCible = choisirPointHors(config.points, pointsConnus);
  }

  else if (niveau === 3) {
    const u = Math.floor(Math.random() * 8);
    const v = u + 1 + Math.floor(Math.random() * (10 - u));
    pas = Nombre.fromParts(1, v - u);
    const entier = u+Math.floor(Math.random() * 10);
    ref0 = Nombre.fromParts(entier, 1).sub(pas.mul(Nombre.fromParts(u),1));
    config = new ConfigurationExo(ref0, pas);

    entiers = conserveAvecValEntier(config.points);
    nonEntiers = conserveAvecValNonEntier(config.points);

    const candidats = [];
    for (let i = 0; i < entiers.length - 1; i++) {
      const v1 = entiers[i].val;
      const v2 = entiers[i + 1].val;
      if (v2.sub(v1).equal(Nombre.fromParts(1, 1))) {
        candidats.push([entiers[i], entiers[i + 1]]);
      }
    }

    pointsConnus = candidats.length > 0
      ? random(candidats)
      : choisirDeuxPoints(entiers);

    pointCible = nonEntiers.length > 0
      ? choisirPointHors(nonEntiers, pointsConnus)
      : choisirPointHors(config.points, pointsConnus);
  }

  else if (niveau === 4) {
    const u = Math.floor(Math.random() * 8);
    const v = u + 1 + Math.floor(Math.random() * (10 - u));
    const w=1+Math.floor(Math.random()*(v-u));
    pas = Nombre.fromParts(w, v - u);
    const entier = u*w+Math.floor(Math.random() * 10);
    ref0 = Nombre.fromParts(entier, 1).sub(pas.mul(Nombre.fromParts(u),1));
    config = new ConfigurationExo(ref0, pas);

    entiers = conserveAvecValEntier(config.points);
    nonEntiers = conserveAvecValNonEntier(config.points);

    const candidats = [];
    for (let i = 0; i < entiers.length - 1; i++) {
      const v1 = entiers[i].val;
      const v2 = entiers[i + 1].val;
      if (v2.sub(v1).equal(Nombre.fromParts(1, 1))) {
        candidats.push([entiers[i], entiers[i + 1]]);
      }
    }

    pointsConnus = candidats.length > 0
      ? random(candidats)
      : choisirDeuxPoints(entiers);

    pointCible = nonEntiers.length > 0
      ? choisirPointHors(nonEntiers, pointsConnus)
      : choisirPointHors(config.points, pointsConnus);
 
  }

  else if (niveau === 5) {
    const [num, den] = random(pasFractions);
    pas = Nombre.fromParts(num, den);
    const entier = random([1, 2, 3, 4, 5]);
    ref0 = Nombre.fromParts(entier, 1).sub(pas);
    config = new ConfigurationExo(ref0, pas);

    const tous = config.points;
    pointsConnus = choisirDeuxPoints(tous);
    pointCible = choisirPointHors(tous, pointsConnus);
  }

  config.pointsConnus = pointsConnus;
  config.pointCible = pointCible;
  return config;
}

/* ================================================================
   Décimaux : droites graduées en dixièmes, centièmes ou millièmes
   ================================================================ */

/** Vrai si la valeur du point est un multiple de `unite` (Nombre). */
function _estMultipleDe(point, unite) {
  return point.val.div(unite).isEntier();
}

/** 10^e sous forme de Nombre exact (e peut être négatif), multiplié par k. */
function _puissanceDix(e, k = 1) {
  return e >= 0 ? Nombre.fromParts(k * Math.pow(10, e), 1) : Nombre.fromParts(k, Math.pow(10, -e));
}

/**
 * @param {number} niveau 1 unité partagée, 2 pas multiple, 3 repères quelconques
 * L'échelle est tirée au hasard : graduations en centaines, dizaines, unités,
 * dixièmes, centièmes ou millièmes (10^e, e de 2 à -3). Pour e ≥ 0 les
 * abscisses sont des entiers (un entier est un décimal) : jamais de virgule
 * avec un pas de 1, 10 ou 100.
 *  1 · Unité partagée : les deux repères sont les bouts A et K, deux nombres
 *      consécutifs à l'échelle au-dessus (3 et 4 ; 2,4 et 2,5 ; 300 et 400) ;
 *      le pas vaut une unité de l'échelle (0,1 ; 0,01 ; 10…).
 *  2 · Pas multiple : le pas vaut 2, 5 ou 25 unités de l'échelle (0,2 ;
 *      0,05 ; 20 ; 500…) ; les repères sont deux nombres « ronds » (multiples
 *      de l'unité au-dessus).
 *  3 · Repères quelconques : pas unité ou multiple, et deux points connus
 *      n'importe où, à la précision de l'échelle (2,47 et 2,53 ; 340 et 370…).
 */
function creerConfigurationDecimale(niveau) {
  const e = randomInt(-3, 2);                        // exposant de l'échelle
  const unite = _puissanceDix(e);                    // 0,001 … 100
  const rond = _puissanceDix(e + 1);                 // l'échelle au-dessus
  // Origine : un multiple de `u`, d'un ordre de grandeur raisonnable.
  //  u ≥ 1 : k × u avec k de 0 à 9 (au plus 9 000 pour u = 1 000)
  //  u < 1 : une partie entière de 0 à 15, plus un multiple de u inférieur à 1
  const multipleDe = (u, kMin = 0) => {
    const nbParUnite = u.valeurNum.b / u.valeurNum.a;           // u = 1/nbParUnite si u < 1
    if (nbParUnite <= 1) return u.mul(Nombre.fromParts(randomInt(kMin, 9), 1));
    return Nombre.fromParts(randomInt(0, 15), 1).add(u.mul(Nombre.fromParts(randomInt(kMin, nbParUnite - 1), 1)));
  };

  let pas, ref0, config, pointsConnus;
  if (niveau === 1) {
    pas = unite;
    ref0 = multipleDe(rond);
    config = new ConfigurationExo(ref0, pas);
    pointsConnus = [config.points[0], config.points[10]];
  } else if (niveau === 2) {
    // 25 seulement pour des pas de 25 ; 2,5 ; 0,25 ; 0,025 (pas de 250 ni 2 500,
    // ni 0,0025 qui aurait quatre chiffres après la virgule)
    const m = random(e <= 0 && e > -3 ? [2, 5, 25] : [2, 5]);
    pas = _puissanceDix(e, m);
    // pas de 25 : on part d'un nombre encore plus rond (2 ; 2,3 ; 200…)
    // pour retrouver les quarts habituels (2 ; 2,25 ; 2,5 ; 2,75…)
    ref0 = multipleDe(m === 25 ? _puissanceDix(e + 2) : rond);
    config = new ConfigurationExo(ref0, pas);
    pointsConnus = choisirDeuxPoints(config.points.filter(p => _estMultipleDe(p, rond)));
  } else {
    pas = _puissanceDix(e, random([1, 2, 5]));
    ref0 = multipleDe(unite, 1);
    config = new ConfigurationExo(ref0, pas);
    // deux repères qui ne sont pas aux bouts, et pas trop proches
    for (;;) {
      pointsConnus = choisirDeuxPoints(config.points.slice(1, 10));
      if (pointsConnus[1].idx - pointsConnus[0].idx >= 2) break;
    }
  }

  config.pointsConnus = pointsConnus;
  // cible : de préférence un point qui n'est pas « rond » (on veut lire toute la précision)
  const restants = config.points.filter(p => !pointsConnus.includes(p));
  const fins = restants.filter(p => !_estMultipleDe(p, rond));
  config.pointCible = random(fins.length ? fins : restants);
  return config;
}

/* ================================================================
   CATALOGUE : Type (famille de nombres) → Niveaux, et Modes
   ----------------------------------------------------------------
   Seule source de vérité pour les menus (index.html), le tirage des
   questions (DroiteGraduee.js) et la fiche (FicheAbscisse.js).
   ================================================================ */
const CATALOGUE = {
  modes: [
    { v: "placer",   label: "Placer" },
    { v: "lire",     label: "Lire" },
    { v: "viser",    label: "Viser (zoom)",    decimalSeulement: true },
    { v: "arrondir", label: "Arrondir (zoom)", decimalSeulement: true },
    { v: "mixte",    label: "Mixte" }
  ],
  types: {
    entier: {
      label: "Entiers",
      niveaux: [
        { v: "1", label: "Petits pas", titre: "Entiers : petits pas",
          graduation: "Une graduation vaut 1, 2, 3… jusqu'à 10.",
          reperes: "Deux abscisses entières sont données.",
          reponse: "Un nombre entier." },
        { v: "2", label: "Grands pas", titre: "Entiers : grands pas",
          graduation: "Une graduation vaut 10, 15, 20… jusqu'à 35.",
          reperes: "Deux abscisses entières sont données.",
          reponse: "Un nombre entier." }
      ]
    },
    fraction: {
      label: "Fractions",
      niveaux: [
        { v: "1", label: "Unité partagée", titre: "Fractions : unité partagée",
          graduation: "L'unité est partagée en parts égales : une graduation vaut 1/2, 1/3, 1/4…",
          reperes: "Deux entiers qui se suivent sont donnés.",
          reponse: "Une fraction ou un entier + une fraction." },
        { v: "2", label: "Pas fractionnaire", titre: "Fractions : pas fractionnaire",
          graduation: "Une graduation vaut plusieurs parts : 2/3, 3/4, 3/5…",
          reperes: "Deux entiers sont donnés.",
          reponse: "Une fraction ou un entier + une fraction." },
        { v: "3", label: "Repères fractionnaires", titre: "Fractions : repères fractionnaires",
          graduation: "Une graduation vaut une fraction : demis, tiers, quarts, cinquièmes ou dixièmes.",
          reperes: "Deux abscisses sont données, souvent sous forme de fractions.",
          reponse: "Une fraction ou un entier + une fraction." }
      ]
    },
    decimal: {
      label: "Décimaux",
      // Placer / Lire : le niveau, c'est la disposition des repères et le pas.
      niveaux: [
        { v: "1", label: "Unité partagée", titre: "Décimaux : unité partagée",
          graduation: "Une graduation vaut 100, 10, 1, 0,1, 0,01 ou 0,001.",
          reperes: "Les deux bouts sont donnés : deux nombres qui se suivent (300 et 400 ; 3 et 4 ; 2,4 et 2,5…).",
          reponse: "Un nombre décimal (parfois entier)." },
        { v: "2", label: "Pas multiple", titre: "Décimaux : pas multiple",
          graduation: "Une graduation vaut plusieurs unités : 500 ; 20 ; 2 ; 0,5 ; 0,25 ; 0,05 ; 0,002…",
          reperes: "Deux nombres « ronds » sont donnés (300 et 400 ; 3 et 4 ; 2,5 et 2,6…).",
          reponse: "Un nombre décimal (parfois entier)." },
        { v: "3", label: "Repères quelconques", titre: "Décimaux : repères quelconques",
          graduation: "Une graduation vaut une unité ou plusieurs : 50 ; 2 ; 0,1 ; 0,02 ; 0,005…",
          reperes: "Deux points sont donnés n'importe où sur la droite (340 et 370 ; 2,47 et 2,53…).",
          reponse: "Un nombre décimal (parfois entier)." }
      ],
      // Viser / Arrondir : le niveau, c'est la précision.
      niveauxZoom: [
        { v: "p1", label: "Dixièmes", titre: "Décimaux : dixièmes",
          viser: "Un décimal à un chiffre après la virgule : un zoom (unités → dixièmes).",
          arrondir: "L'arrondi à l'unité ou au dixième." },
        { v: "p2", label: "Centièmes", titre: "Décimaux : centièmes",
          viser: "Un décimal à deux chiffres après la virgule : deux zooms (dixièmes, puis centièmes).",
          arrondir: "L'arrondi au centième (deux droites : dixièmes, puis centièmes)." },
        { v: "p3", label: "Millièmes", titre: "Décimaux : millièmes",
          viser: "Un décimal à trois chiffres après la virgule : trois zooms (dixièmes, centièmes, millièmes).",
          arrondir: "L'arrondi au millième (trois droites : dixièmes, centièmes, millièmes)." }
      ]
    }
  }
};

const estModeZoom = (mode) => mode === "viser" || mode === "arrondir";

/** Niveaux du menu pour un type et un mode : Viser / Arrondir ont leurs
 *  niveaux de précision, les autres modes (Mixte compris) ceux du type. */
function niveauxDuMenu(type, mode) {
  const t = CATALOGUE.types[type];
  return estModeZoom(mode) && t.niveauxZoom ? t.niveauxZoom : t.niveaux;
}

/** Modes proposés pour un type (Viser / Arrondir : décimaux seulement). */
function modesDuType(type) {
  return CATALOGUE.modes.filter(m => !m.decimalSeulement || type === "decimal");
}

/**
 * Tire la question concrète à partir des trois menus, en résolvant les
 * "Mixte" (mode et/ou niveau tirés au hasard).
 * @returns {{type:string, mode:string, niveau:number}}
 */
function resoudreChoix(type, mode, niveau) {
  const t = CATALOGUE.types[type] ? type : "entier";
  let m = mode;
  if (m === "mixte" || !modesDuType(t).some(x => x.v === m)) {
    m = random(modesDuType(t).filter(x => x.v !== "mixte").map(x => x.v));
  }
  if (estModeZoom(m)) {
    // précision : celle du menu si c'en est une ("p2"), sinon au hasard (0)
    return { type: t, mode: m, niveau: /^p\d$/.test(niveau) ? parseInt(niveau.slice(1), 10) : 0 };
  }
  const niveaux = CATALOGUE.types[t].niveaux.map(n => n.v);
  const n = niveaux.includes(niveau) ? niveau : random(niveaux);
  return { type: t, mode: m, niveau: parseInt(n, 10) };
}

/** Configuration (droite + points) pour Placer / Lire. */
function creerConfigurationExo(type, niveau) {
  if (type === "decimal") return creerConfigurationDecimale(niveau);
  if (type === "fraction") return creerConfigurationExoNiveau(niveau + 2);   // anciens niveaux 3, 4, 5
  return creerConfigurationExoNiveau(niveau);                                // anciens niveaux 1, 2
}

/** Écriture des abscisses : décimale pour les décimaux, fractions sinon
 *  (un entier reste toujours écrit comme un entier, voir Nombre._getRendu). */
function optsAffichage(type) {
  if (type === "decimal") return { nombreAff: "dec" };
  if (type === "fraction") return { nombreAff: random(["fractionSimple", "fractionMixte"]) };
  return { nombreAff: "auto" };
}
