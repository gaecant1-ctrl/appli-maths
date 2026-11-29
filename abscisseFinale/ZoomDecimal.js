/**
 * Deux types d'exercices sur les nombres décimaux, inspirés de la chasse de
 * Skadi (crapaudViking) : la droite se « zoome » et chaque intervalle se
 * partage en 10.
 *
 *   ExoViser    : placer un décimal en zoomant (unités → dixièmes → centièmes).
 *   ExoArrondir : un point est placé ENTRE deux graduations ; on donne
 *                 l'arrondi de son abscisse à l'unité, au dixième ou au centième.
 *
 * Toutes les valeurs sont des entiers en centièmes (137 = 1,37) : pas
 * d'erreur d'arrondi de flottants.
 *
 * Ces exercices dessinent eux-mêmes la droite (DroiteGraduee.draw leur passe
 * la main) et n'utilisent ni le niveau, ni le curseur, ni l'overlay.
 */

const zdFormat = (h) => String(Math.round(h) / 100).replace(".", ",");
const zdLatex = (h) => String(Math.round(h) / 100).replace(".", "{,}");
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
  /** @param {number} niveau 1 dixièmes, 2 centièmes, 3 zéro au dixième, 4 somme de fractions, autre : au hasard */
  constructor(niveau) {
    this.niveau = niveau;
    this.type = "viser";
    this.hauteur = 150;
    this.champReponse = false;
    this.fen = { a: 0, W: 300 };   // fenêtre vue : de a à a + W (centièmes)
    this.ouvre = null;             // animation de zoom en cours : { de, t }
    this.vise = null;              // position du viseur (centièmes, pas forcément entier)
    this.fini = false;
    this._tirer();
  }

  _tirer() {
    for (;;) {
      const e = zdEntier(0, 2), k = this.niveau >= 1 && this.niveau <= 4 ? this.niveau - 1 : zdEntier(0, 3);
      let r, latex;
      if (k === 0) { const d = zdEntier(1, 9); r = e * 100 + d * 10; latex = zdLatex(r); }
      else if (k === 1) { const d = zdEntier(1, 9), c = zdEntier(1, 9); if (d === c) continue; r = e * 100 + d * 10 + c; latex = zdLatex(r); }
      else if (k === 2) { const c = zdEntier(1, 9); r = e * 100 + c; latex = zdLatex(r); }
      else { const d = zdEntier(1, 9), c = zdEntier(1, 9); if (d === c || e === 0) continue; r = e * 100 + d * 10 + c; latex = `${e} + \\dfrac{${d}}{10} + \\dfrac{${c}}{100}`; }
      if (r <= 0 || r >= 300) continue;
      this.r = r;
      this.latex = latex;
      return;
    }
  }

  consigneHtml() {
    return `Viser le point d'abscisse \\(${this.latex}\\)`;
  }

  _pas(f = this.fen) { return f.W === 300 ? 100 : f.W / 10; }
  _niveau(f = this.fen) { return f.W === 300 ? 0 : f.W === 100 ? 1 : 2; }
  /** Le viseur ne se colle aux graduations qu'à la précision du nombre visé. */
  _colle() { return this._pas() <= (this.r % 10 === 0 ? 10 : 1); }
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
    this.fen = this._niveau() === 1 ? { a: 0, W: 300 } : { a: Math.min(200, Math.floor(f.a / 100) * 100), W: 100 };
  }

  /** @returns {{vide:boolean}|{correct:boolean, message:string}} */
  verifier() {
    if (this.vise == null) return { vide: true, message: "Clique d'abord sur la droite pour viser." };
    const r = this.r, correct = Math.abs(this.vise - r) < 1e-6;
    this.fini = true;
    this.ouvre = null;
    // la correction montre la fenêtre où le nombre se lit
    this.fen = r % 10 === 0 ? { a: Math.min(200, Math.floor(r / 100) * 100), W: 100 } : { a: Math.floor(r / 10) * 10, W: 10 };
    const u = Math.floor(r / 100), di = Math.floor(r / 10) % 10, ce = r % 10, n = zdFormat(r);
    const expl = ce === 0
      ? `${n} : entre ${u} et ${u + 1}, l'unité se partage en 10 dixièmes ; on compte ${di} dixième${di > 1 ? "s" : ""} après ${u}.`
      : `${n} : on zoome d'abord entre ${u} et ${u + 1} (les dixièmes), puis entre ${zdFormat(u * 100 + di * 10)} et ${zdFormat(u * 100 + di * 10 + 10)} (les centièmes) ; on compte ${ce} centième${ce > 1 ? "s" : ""} après ${zdFormat(u * 100 + di * 10)}.${di === 0 ? ` Attention : ${n} n'est pas ${zdFormat(u * 100 + ce * 10)}, il y a 0 dixième !` : ""}`;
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
      if (g.W === 300) for (let v = 0; v <= 300; v += 100) etiq(v, alpha);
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
  /** @param {number} niveau 1 à l'unité, 2 au dixième, 3 au centième, autre : au hasard */
  constructor(niveau) {
    this.type = "arrondir";
    this.hauteur = 250;
    this.champReponse = true;
    this.fini = false;

    this.base = zdEntier(0, 8);                         // la droite va de base à base + 2
    this.k = zdChoix([0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19]);   // rang du dixième zoomé (jamais 4 ou 5 : pas d'ambiguïté à l'unité)
    this.j = zdChoix([0, 1, 2, 3, 6, 7, 8, 9]);         // rang du centième dans ce dixième (jamais 4 ou 5)
    this.f = zdChoix([0.25, 0.3, 0.7, 0.75]);           // position entre deux centièmes (jamais au milieu)
    this.precision = ["unite", "dixieme", "centieme"][niveau - 1] || zdChoix(["unite", "dixieme", "centieme"]);

    const T = this.base * 100 + this.k * 10;            // début du dixième zoomé
    const H = T + this.j;                               // centième juste avant le point
    this.T = T;
    this.H = H;
    if (this.precision === "unite") {
      this.inf = Math.floor(H / 100) * 100; this.pas = 100;
      this.attendu = this.inf + (this.k % 10 >= 5 ? 100 : 0);
    } else if (this.precision === "dixieme") {
      this.inf = T; this.pas = 10;
      this.attendu = T + (this.j >= 5 ? 10 : 0);
    } else {
      this.inf = H; this.pas = 1;
      this.attendu = H + (this.f > 0.5 ? 1 : 0);
    }
  }

  _libelle() { return { unite: "à l'unité", dixieme: "au dixième", centieme: "au centième" }[this.precision]; }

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
    const correct = Math.abs(parseFloat(brut) * 100 - this.attendu) < 1e-6;
    this.fini = true;
    return { correct, message: correct ? `✅ Bravo ! ${expl}` : `❌ Non. ${expl}` };
  }

  draw(app) {
    const p = app.p, L = app.step * 10, x0 = app.scaleStart;
    const y1 = 62, y2 = 190;
    const taille = Math.max(14, app.textTaille * 1.15);
    const debut = this.base * 100;
    const X1 = (v) => x0 + (v - debut) * L / 200;
    const X2 = (v) => x0 + (v - this.T) * L / 10;
    const a = this.H + this.f;

    // ---- les deux traits pointillés du zoom ----
    p.stroke(0, 110, 200, 150); p.strokeWeight(1);
    p.drawingContext.setLineDash([6, 5]);
    p.line(X1(this.T), y1 + 9, x0, y2 - 24);
    p.line(X1(this.T + 10), y1 + 9, x0 + L, y2 - 24);
    p.drawingContext.setLineDash([]);

    // ---- première droite : deux unités, graduées en dixièmes ----
    p.stroke(0); p.strokeWeight(1);
    p.line(x0 / 2, y1, x0 + L + 25, y1);
    for (let i = 0; i <= 20; i++) {
      const h = i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 5;
      p.line(X1(debut + i * 10), y1 - h, X1(debut + i * 10), y1 + h);
    }
    for (let i = 0; i <= 2; i++) zdEtiquette(p, String(this.base + i), X1(debut + i * 100), y1 + 28, taille, ZD_ENCRE);
    zdCroix(p, X1(a), y1, 5, ZD_ROUGE);
    zdEtiquette(p, "A", X1(a), y1 - 26, taille * 1.2, ZD_ROUGE);

    // ---- seconde droite : le dixième zoomé, partagé en centièmes ----
    p.stroke(0); p.strokeWeight(1);
    p.line(x0 - 12, y2, x0 + L + 12, y2);
    for (let i = 0; i <= 10; i++) {
      const h = i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 5;
      p.line(X2(this.T + i), y2 - h, X2(this.T + i), y2 + h);
    }
    zdCroix(p, X2(a), y2, 6, ZD_ROUGE);
    zdEtiquette(p, "A", X2(a), y2 - 26, taille * 1.2, ZD_ROUGE);

    // ---- correction : on écrit les deux bouts du zoom et l'encadrement utile ----
    if (this.fini) {
      zdEtiquette(p, zdFormat(this.T), X2(this.T), y2 + 28, taille, ZD_ENCRE);
      zdEtiquette(p, zdFormat(this.T + 10), X2(this.T + 10), y2 + 28, taille, ZD_ENCRE);
      if (this.precision === "centieme") {
        zdEtiquette(p, zdFormat(this.H), X2(this.H), y2 + 28, taille, ZD_BLEU);
        zdEtiquette(p, zdFormat(this.H + 1), X2(this.H + 1), y2 + 28, taille, ZD_BLEU);
      }
      const xa = this.precision === "unite" ? X1(this.attendu) : X2(this.attendu);
      const ya = this.precision === "unite" ? y1 : y2;
      p.noFill(); p.stroke(...ZD_ROUGE); p.strokeWeight(2);
      p.ellipse(xa, ya, 22, 22);
      p.strokeWeight(1);
    }
  }
}

/** Fabrique appelée par DroiteGraduee.initie(). */
function creerExoZoom(type, niveau) {
  if (type === "viser") return new ExoViser(niveau);
  if (type === "arrondir") return new ExoArrondir(niveau);
  return null;
}
