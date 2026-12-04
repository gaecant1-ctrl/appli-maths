/**
 * Deux types d'exercices sur les nombres décimaux, inspirés de la chasse de
 * Skadi (crapaudViking) : la droite se « zoome » et chaque intervalle se
 * partage en 10.
 *
 *   ExoViser    : placer un décimal en zoomant (unités → dixièmes → centièmes
 *                 → millièmes).
 *   ExoArrondir : un point est placé ENTRE deux graduations ; on donne
 *                 l'arrondi de son abscisse à l'unité, au dixième, au centième
 *                 ou au millième.
 *
 * Toutes les valeurs sont des entiers en millièmes (1375 = 1,375) : pas
 * d'erreur d'arrondi de flottants.
 *
 * Ces exercices dessinent eux-mêmes la droite (DroiteGraduee.draw leur passe
 * la main) et n'utilisent ni le niveau, ni le curseur, ni l'overlay.
 */

const zdFormat = (h) => String(Math.round(h) / 1000).replace(".", ",");
const zdLatex = (h) => String(Math.round(h) / 1000).replace(".", "{,}");
/** Unité de la dernière décimale de h (en millièmes) : 1000, 100, 10 ou 1. */
const zdUnite = (h) => h % 1000 === 0 ? 1000 : h % 100 === 0 ? 100 : h % 10 === 0 ? 10 : 1;
const ZD_NOMS = { 1000: "unités", 100: "dixièmes", 10: "centièmes", 1: "millièmes" };
const ZD_NOM = { 1000: "unité", 100: "dixième", 10: "centième", 1: "millième" };
const zdEntier = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const zdChoix = (t) => t[Math.floor(Math.random() * t.length)];
const zdLisse = (u) => u * u * (3 - 2 * u);
const ZD_BLEU = [0, 122, 204];
const ZD_ROUGE = [231, 76, 60];
const ZD_ENCRE = [23, 50, 74];

function zdCroix(p, x, y, r, couleur, epaisseur = 2.5) {
  p.stroke(...couleur);
  p.strokeWeight(epaisseur);
  p.line(x - r, y - r, x + r, y + r);
  p.line(x - r, y + r, x + r, y - r);
  p.strokeWeight(1);
}

function zdEtiquette(p, txt, x, y, taille, couleur, alpha = 255) {
  p.noStroke();
  p.textSize(taille);
  p.textAlign(p.CENTER, p.CENTER);
  const w = p.textWidth(txt) + 6;
  p.fill(255, alpha);
  p.rect(x - w / 2, y - taille * 0.65, w, taille * 1.3);
  p.fill(...couleur, alpha);
  p.text(txt, x, y);
}

/* ==========================================================================
   VISER : placer un nombre décimal en zoomant
   ========================================================================== */
class ExoViser {
  /** @param {number} chiffres 1 dixièmes, 2 centièmes, 3 millièmes, autre : au hasard */
  constructor(chiffres) {
    this.chiffres = chiffres >= 1 && chiffres <= 3 ? chiffres : zdEntier(1, 3);
    this.type = "viser";
    this.hauteur = 150;
    this.champReponse = false;
    this.fen = { a: 0, W: 3000 };  // fenêtre vue : de a à a + W (millièmes)
    this.ouvre = null;             // animation de zoom en cours : { de, t }
    this.vise = null;              // position du viseur (millièmes, pas forcément entier)
    this.fini = false;
    this._tirer();
  }

  /** Un décimal entre 0 et 3 avec exactement `chiffres` chiffres après la
   *  virgule (le dernier n'est jamais 0). Les chiffres intermédiaires peuvent
   *  valoir 0 (2,04 ; 1,305) : c'est voulu, c'est le piège classique.
   *  Parfois écrit comme une somme de fractions décimales : 1 + 3/10 + 7/100. */
  _tirer() {
    for (;;) {
      const e = zdEntier(0, 2), c = this.chiffres;
      const ch = [];
      for (let i = 0; i < c; i++) ch.push(i === c - 1 ? zdEntier(1, 9) : zdEntier(0, 9));
      if (c >= 2 && ch.every(x => x === ch[0])) continue;      // pas de 1,11 ou 2,555
      const r = e * 1000 + ch.reduce((acc, x, i) => acc + x * [100, 10, 1][i], 0);
      if (r <= 0 || r >= 3000) continue;
      let latex = zdLatex(r);
      if (c >= 2 && e > 0 && Math.random() < 0.2) {
        const termes = [String(e)];
        ch.forEach((x, i) => { if (x) termes.push(`\\dfrac{${x}}{${[10, 100, 1000][i]}}`); });
        latex = termes.join(" + ");
      }
      this.r = r;
      this.latex = latex;
      return;
    }
  }

  consigneHtml() {
    return `Viser le point d'abscisse \\(${this.latex}\\)`;
  }

  _pas(f = this.fen) { return f.W === 3000 ? 1000 : f.W / 10; }
  _niveau(f = this.fen) { return f.W === 3000 ? 0 : f.W === 1000 ? 1 : f.W === 100 ? 2 : 3; }
  /** Le viseur ne se colle aux graduations qu'à la précision du nombre visé. */
  _colle() { return this._pas() <= zdUnite(this.r); }
  _longueur(app) { return app.step * 10; }

  _vue() {
    if (!this.ouvre) return this.fen;
    const u = zdLisse(Math.max(0, Math.min(1, this.ouvre.t / 25))), de = this.ouvre.de, f = this.fen;
    const a = de.a + (f.a - de.a) * u, b = de.a + de.W + (f.a + f.W - de.a - de.W) * u;
    return { a, W: b - a };
  }

  _valeurSous(app, x) {
    const f = this.fen, s = this._pas();
    let v = f.a + (x - app.scaleStart) * f.W / this._longueur(app);
    v = Math.max(f.a, Math.min(f.a + f.W, v));
    return this._colle() ? Math.round(Math.round(v / s) * s) : v;
  }

  clic(app, x, y) {
    if (this.fini || this.ouvre) return;
    if (y < 0 || y > app.canvasHeight) return;
    this.vise = this._valeurSous(app, x);
  }

  peutZoomer() { return !this.fini && !this.ouvre && this.vise != null && this._pas() > 1; }
  peutDezoomer() { return !this.fini && !this.ouvre && this._niveau() > 0; }

  zoomer() {
    if (!this.peutZoomer()) return;
    const f = this.fen, s = this._pas();
    const g = Math.min(f.a + f.W - s, f.a + Math.floor((this.vise - f.a) / s + 1e-9) * s);
    this.ouvre = { de: { ...f }, t: 0 };
    this.fen = { a: g, W: s };
    this.vise = Math.max(g, Math.min(g + s, this.vise));
    if (this._colle()) this.vise = Math.round(this.vise);
  }

  dezoomer() {
    if (!this.peutDezoomer()) return;
    const f = this.fen;
    this.ouvre = { de: { ...f }, t: 0 };
    const W = f.W * 10;
    this.fen = W >= 3000 ? { a: 0, W: 3000 } : { a: Math.floor(f.a / W) * W, W };
  }

  /** @returns {{vide:boolean}|{correct:boolean, message:string}} */
  verifier() {
    if (this.vise == null) return { vide: true, message: "Clique d'abord sur la droite pour viser." };
    const r = this.r, correct = Math.abs(this.vise - r) < 1e-6;
    this.fini = true;
    this.ouvre = null;
    // la correction montre la fenêtre où le nombre se lit
    const un = zdUnite(r), Wc = un * 10;
    this.fen = { a: Math.floor(r / Wc) * Wc, W: Wc };
    const n = zdFormat(r), u = Math.floor(r / 1000);
    // les zooms successifs : unité → dixièmes → centièmes → millièmes
    const etapes = [];
    for (let W = 1000; W > un; W /= 10) {
      const a = Math.floor(r / W) * W;
      etapes.push(`entre ${zdFormat(a)} et ${zdFormat(a + W)} (les ${ZD_NOMS[W / 10]})`);
    }
    const debut = Math.floor(r / Wc) * Wc, k = (r - debut) / un;
    let expl = `${n} : on zoome ${etapes.join(", puis ")} ; on compte ${k} ${ZD_NOM[un]}${k > 1 ? "s" : ""} après ${zdFormat(debut)}.`;
    const zeros = [100, 10].filter(W => W > un && Math.floor(r / W) % 10 === 0).map(W => ZD_NOM[W]);
    if (zeros.length) expl += ` Attention : il y a 0 ${zeros.join(" et 0 ")} dans ${n} !`;
    return { correct, message: correct ? `✅ Touché ! ${expl}` : `❌ Raté. ${expl}` };
  }

  draw(app) {
    const p = app.p, y = app.canvasHeight / 2, L = this._longueur(app), x0 = app.scaleStart;
    if (this.ouvre && ++this.ouvre.t >= 25) this.ouvre = null;
    const V = this._vue(), f = this.fen, s = this._pas(), niv = this._niveau();
    const X = (v) => x0 + (v - V.a) * L / V.W;
    const u = this.ouvre ? zdLisse(Math.max(0, Math.min(1, this.ouvre.t / 25))) : 1;
    const taille = Math.max(14, app.textTaille * 1.15);

    p.stroke(0); p.strokeWeight(1);
    p.line(x0 / 2, y, x0 + L + 25, y);

    const graduer = (pas, a, b, alpha, h) => {
      p.stroke(0, alpha * 255);
      for (let v = a; v <= b + 1e-6; v += pas) {
        const x = X(v);
        if (x < x0 - 1 || x > x0 + L + 1) continue;
        p.line(x, y - h, x, y + h);
      }
    };
    const etiq = (v, alpha) => {
      const x = X(v);
      if (x < x0 - 30 || x > x0 + L + 30) return;
      zdEtiquette(p, zdFormat(v), x, y + 32, taille, ZD_ENCRE, alpha * 255);
    };
    const etiquettes = (g, alpha) => {
      if (g.W === 3000) for (let v = 0; v <= 3000; v += 1000) etiq(v, alpha);
      else { etiq(g.a, alpha); etiq(g.a + g.W, alpha); }
    };

    if (this.ouvre) {
      const d = this.ouvre.de;
      graduer(this._pas(d), d.a, d.a + d.W, 1 - u, 7);
      etiquettes(d, 1 - u);
    }
    graduer(s, f.a, f.a + f.W, u, 7);
    if (niv > 0) graduer(s * 10, f.a, f.a + f.W, u, 12);   // les deux bouts, plus grands
    etiquettes(f, u);

    const mire = (v, couleur, alpha, r) => {
      const x = X(v);
      p.noFill(); p.stroke(...couleur, alpha); p.strokeWeight(2);
      p.ellipse(x, y, r * 2, r * 2);
      p.line(x - r - 5, y, x + r + 5, y);
      p.line(x, y - r - 5, x, y + r + 5);
      p.strokeWeight(1);
    };

    if (!this.fini) {
      // le viseur fantôme sous la souris, puis le viseur posé
      if (!this.ouvre && p.mouseX >= 0 && p.mouseX <= app.canvasWidth && p.mouseY >= 0 && p.mouseY <= app.canvasHeight) {
        const sv = this._valeurSous(app, p.mouseX);
        if (sv !== this.vise) mire(sv, ZD_BLEU, 90, 9);
      }
      if (this.vise != null && !this.ouvre) mire(this.vise, ZD_BLEU, 255, 11);
    } else {
      // correction : le bon point en rouge, le tir de l'élève en bleu s'il est ailleurs
      if (Math.abs(this.vise - this.r) > 1e-6 && this.vise >= f.a && this.vise <= f.a + f.W) mire(this.vise, ZD_BLEU, 160, 9);
      p.noStroke(); p.fill(...ZD_ROUGE);
      p.ellipse(X(this.r), y, app.dotSize * 0.7, app.dotSize * 0.7);
      zdEtiquette(p, zdFormat(this.r), X(this.r), y - 30, taille * 1.1, ZD_ROUGE);
    }
  }
}

/* ==========================================================================
   ARRONDIR : un point entre deux graduations, avec un zoom
   ========================================================================== */
class ExoArrondir {
  /** @param {string} precision "unite" | "dixieme" | "centieme" | "millieme" (autre : au hasard) */
  constructor(precision) {
    this.type = "arrondir";
    this.champReponse = true;
    this.fini = false;
    this.precision = ["unite", "dixieme", "centieme", "millieme"].includes(precision)
      ? precision : zdChoix(["unite", "dixieme", "centieme", "millieme"]);
    const mil = this.precision === "millieme";
    this.hauteur = mil ? 370 : 250;

    // Tout en millièmes. Jamais de chiffre 4 ou 5 juste après la précision
    // demandée, et jamais pile au milieu : pas d'ambiguïté sur l'arrondi.
    const sur = (t) => zdChoix(t);
    this.base = zdEntier(0, 8);                                   // première droite : de base à base + 2
    this.k = sur([0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19]);   // rang du dixième zoomé
    this.T = this.base * 1000 + this.k * 100;                     // début du dixième zoomé
    this.j = sur([0, 1, 2, 3, 6, 7, 8, 9]);                       // rang du centième dans ce dixième
    this.H = this.T + this.j * 10;                                // centième juste avant le point
    if (mil) {
      this.m = sur([0, 1, 2, 3, 6, 7, 8, 9]);                     // rang du millième dans ce centième
      this.M = this.H + this.m;                                   // millième juste avant le point
      this.a = this.M + zdChoix([0.25, 0.3, 0.7, 0.75]);
    } else {
      this.a = this.H + zdChoix([2.5, 3, 7, 7.5]);                // entre deux centièmes, jamais au milieu
    }

    const pas = { unite: 1000, dixieme: 100, centieme: 10, millieme: 1 }[this.precision];
    this.pas = pas;
    this.inf = Math.floor(this.a / pas) * pas;
    this.attendu = this.inf + ((this.a - this.inf) > pas / 2 ? pas : 0);
  }

  _libelle() { return { unite: "à l'unité", dixieme: "au dixième", centieme: "au centième", millieme: "au millième" }[this.precision]; }

  consigneHtml() {
    return `Donner l'arrondi <b>${this._libelle()}</b> de l'abscisse du point A`;
  }

  clic() {}
  peutZoomer() { return false; }
  peutDezoomer() { return false; }

  verifier(texte) {
    const inf = zdFormat(this.inf), sup = zdFormat(this.inf + this.pas), att = zdFormat(this.attendu);
    const expl = `${inf} < a < ${sup} et A est plus près de ${att} : l'arrondi ${this._libelle()} est ${att}.`;
    const brut = (texte || "").trim().replace(/\s/g, "").replace(",", ".");
    if (brut === "") { this.fini = true; return { correct: false, message: `❌ Aucune réponse donnée. ${expl}` }; }
    if (!/^\d+(\.\d+)?$/.test(brut)) return { vide: true, message: "⛔ Format invalide : écris un nombre décimal, par exemple 3,7." };
    const correct = Math.abs(parseFloat(brut) * 1000 - this.attendu) < 1e-6;
    this.fini = true;
    return { correct, message: correct ? `✅ Bravo ! ${expl}` : `❌ Non. ${expl}` };
  }

  /** Les droites dessinées, de haut en bas : chacune zoome sur un morceau de
   *  la précédente (pointillés). */
  _droites() {
    const d = [
      { debut: this.base * 1000, W: 2000, pas: 100, labels: [0, 1, 2].map(i => this.base * 1000 + i * 1000), zoom: [this.T, this.T + 100] },
      { debut: this.T, W: 100, pas: 10, labels: [], zoom: this.precision === "millieme" ? [this.H, this.H + 10] : null }
    ];
    if (this.precision === "millieme") d.push({ debut: this.H, W: 10, pas: 1, labels: [], zoom: null });
    return d;
  }

  draw(app) {
    const p = app.p, L = app.step * 10, x0 = app.scaleStart;
    const taille = Math.max(14, app.textTaille * 1.15);
    const droites = this._droites();
    const ys = droites.map((_, i) => 62 + i * 128);
    const X = (d, v) => x0 + (v - d.debut) * L / d.W;

    // ---- pointillés du zoom entre chaque droite et la suivante ----
    p.stroke(0, 110, 200, 150); p.strokeWeight(1);
    p.drawingContext.setLineDash([6, 5]);
    droites.forEach((d, i) => {
      if (!d.zoom) return;
      p.line(X(d, d.zoom[0]), ys[i] + 9, x0, ys[i + 1] - 24);
      p.line(X(d, d.zoom[1]), ys[i] + 9, x0 + L, ys[i + 1] - 24);
    });
    p.drawingContext.setLineDash([]);

    // ---- les droites, leurs graduations et le point A ----
    droites.forEach((d, i) => {
      const y = ys[i], n = Math.round(d.W / d.pas);
      p.stroke(0); p.strokeWeight(1);
      if (i === 0) p.line(x0 / 2, y, x0 + L + 25, y); else p.line(x0 - 12, y, x0 + L + 12, y);
      for (let g = 0; g <= n; g++) {
        const h = g % 10 === 0 ? 12 : g % 5 === 0 ? 8 : 5;
        p.line(X(d, d.debut + g * d.pas), y - h, X(d, d.debut + g * d.pas), y + h);
      }
      for (const v of d.labels) zdEtiquette(p, zdFormat(v), X(d, v), y + 28, taille, ZD_ENCRE);
      zdCroix(p, X(d, this.a), y, i === 0 ? 5 : 6, ZD_ROUGE);
      zdEtiquette(p, "A", X(d, this.a), y - 26, taille * 1.2, ZD_ROUGE);
    });

    // ---- correction : les bouts des zooms, l'encadrement utile, l'arrondi entouré ----
    if (this.fini) {
      droites.forEach((d, i) => {
        if (i === 0) return;
        zdEtiquette(p, zdFormat(d.debut), X(d, d.debut), ys[i] + 28, taille, ZD_ENCRE);
        zdEtiquette(p, zdFormat(d.debut + d.W), X(d, d.debut + d.W), ys[i] + 28, taille, ZD_ENCRE);
      });
      // la droite où l'on lit l'arrondi : celle dont les graduations ont le pas demandé
      let iLu = droites.findIndex(d => d.pas === this.pas);
      if (iLu < 0) iLu = 0;                                        // à l'unité : première droite
      const d = droites[iLu];
      if (iLu > 0) {
        zdEtiquette(p, zdFormat(this.inf), X(d, this.inf), ys[iLu] + 28, taille, ZD_BLEU);
        zdEtiquette(p, zdFormat(this.inf + this.pas), X(d, this.inf + this.pas), ys[iLu] + 28, taille, ZD_BLEU);
      }
      p.noFill(); p.stroke(...ZD_ROUGE); p.strokeWeight(2);
      p.ellipse(X(d, this.attendu), ys[iLu], 22, 22);
      p.strokeWeight(1);
    }
  }
}

/** Fabrique appelée par DroiteGraduee.initie(). */
/**
 * @param {string} type "viser" | "arrondir"
 * @param {number} chiffres niveau décimal : 1 dixièmes, 2 centièmes, 3 millièmes
 *   Viser : le nombre visé a ce nombre de chiffres après la virgule.
 *   Arrondir : dixièmes → à l'unité ou au dixième ; centièmes → au centième ;
 *   millièmes → au millième.
 */
function creerExoZoom(type, chiffres) {
  if (type === "viser") return new ExoViser(chiffres);
  if (type === "arrondir") {
    const precision = chiffres === 1 ? zdChoix(["unite", "dixieme"])
      : chiffres === 2 ? "centieme" : chiffres === 3 ? "millieme" : null;
    return new ExoArrondir(precision);
  }
  return null;
}
