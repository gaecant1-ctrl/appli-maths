import { Ecriture } from "./Ecriture.js";
import { genererConsigne } from "./Consigne.js";
import { Tirage, genererOptions, shuffle, maxIntrus } from "./Generation.js";
import { ecrituresExactes, piegesNuage } from "./Pieges.js";

/* ==============================================
   FichePapier.js — overlay "Fiche papier" (HTML + impression + LaTeX)
   ----------------------------------------------
   Génère une fiche imprimable avec le même moteur que l'appli
   (Generation / Ecriture / Consigne), sans toucher à l'exercice
   en cours. Deux types de fiche, selon l'activité :

     - "flash"  : 10 questions (consigne + réponse à écrire)
     - "cartes" : 6 nombres ; pour chacun un petit tableau où une
                  écriture est donnée et les autres sont à compléter,
                  puis la nature du nombre à cocher
     - "nuage"  : 6 nuages ; un nombre encadré et une douzaine
                  d'écritures (bonnes et pièges) à entourer, puis la
                  nature du nombre à cocher

   API publique :
     const fiche = new FichePapier();
     fiche.installerBouton(conteneur);   // ajoute le bouton déclencheur
     fiche.setType("flash" | "cartes" | "nuage");  // suit l'activité
     fiche.ouvrir();                     // ouvre l'overlay
================================================== */

const TYPES = {
  flash: {
    nb: 10,
    titre: "Écritures d'un nombre",
    sousTitre: "Complète la colonne Réponse.",
    fichier: "fiche-flash.tex"
  },
  cartes: {
    nb: 6,
    titre: "Écritures d'un nombre",
    sousTitre: "Complète chaque tableau, puis coche la nature du nombre.",
    fichier: "fiche-cartes.tex"
  },
  nuage: {
    nb: 6,
    titre: "Écritures d'un nombre",
    sousTitre: "Entoure toutes les écritures égales au nombre encadré, puis coche la nature du nombre.",
    fichier: "fiche-nuage.tex"
  }
};

// nombre total d'écritures proposées autour du nombre encadré
const ECRITURES_PAR_NUAGE = 12;

export class FichePapier {

  constructor() {

    this.type = "flash";

    this.overlay = null;
    this.tableWrap = null;
    this._lastListe = null;
    this._typeListe = null;
    this._seedActuel = null;

    this._installerCSS();
    this._construireOverlay();

  }

  get config() {
    return TYPES[this.type];
  }

  /* ---------------- Bouton déclencheur ---------------- */

  installerBouton(conteneur) {

    if (!conteneur) return null;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btnFichePapier';
    btn.className = 'btn-header';
    btn.textContent = 'Fiche papier';
    btn.addEventListener('click', () => this.ouvrir());

    conteneur.appendChild(btn);

    return btn;

  }

  /* le type de fiche suit l'activité ("flash" ou "cartes") */

  setType(type) {
    if (!TYPES[type]) return;
    this.type = type;
  }

  /* ---------------- RNG seedé (déterministe) ---------------- */

  _rng(seed) {

    let h = 1779033703 ^ String(seed).length;

    for (let i = 0; i < String(seed).length; i++) {
      h = Math.imul(h ^ String(seed).charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }

    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };

  }

  _randSeeded(rand, a, b) {
    return Math.floor(rand() * (b - a + 1)) + a;
  }

  /* ---------------- Génération : fiche Flash ---------------- */

  _genererUnExerciceFlash(rand, tirage) {

    const nombre = tirage.suivant();
    const optionsExercice = genererOptions(rand);
    const ecritures = Ecriture.genererTout(nombre, optionsExercice);

    const donneeEcriture = ecritures.find(e => e.forme === "decimal" && e.statut === "exact")
      ?? ecritures.find(e => e.forme === "fractionSimp");

    if (!donneeEcriture) return null;

    const candidates = ecritures.filter(e => e !== donneeEcriture && e.string !== donneeEcriture.string);

    if (candidates.length === 0) return null;

    const ecritureDemandee = candidates[this._randSeeded(rand, 0, candidates.length - 1)];

    return {
      consigne: genererConsigne(ecritureDemandee, donneeEcriture.latex),
      reponseLatex: ecritureDemandee.latex
    };

  }

  /* ---------------- Génération : fiche Cartes ----------------
     Même règle que le mode Cartes : l'écriture donnée est tirée
     au hasard, sauf une valeur arrondie (on ne peut pas retrouver
     le nombre à partir d'un arrondi). */

  _genererUnExerciceCartes(rand, tirage) {

    const nombre = tirage.suivant();
    const optionsExercice = genererOptions(rand);
    const ecritures = Ecriture.genererTout(nombre, optionsExercice);

    if (ecritures.length < 3) return null;

    const exactes = ecritures.filter(e => e.statut === "exact");
    const donnee = exactes[this._randSeeded(rand, 0, exactes.length - 1)];

    // ordre d'affichage : fractions puis écritures décimales
    const lignes = [
      ...ecritures.filter(e => e.type === "rationnel"),
      ...ecritures.filter(e => e.type !== "rationnel")
    ].map(e => ({
      libelle: e.description,
      latex: e.latex,
      donnee: e === donnee
    }));

    return { lignes, decimal: nombre.isDecimal() };

  }

  /* ---------------- Génération : fiche Nuage ----------------
     Mêmes bonnes réponses et mêmes pièges que le mode Nuage
     (Pieges.js) ; une écriture est encadrée, les autres sont
     mélangées dans une grille, à entourer. */

  _genererUnExerciceNuage(rand, tirage) {

    const nombre = tirage.suivant();
    const bonnes = ecrituresExactes(nombre);

    if (bonnes.length < 3) return null;

    const donnee = bonnes[this._randSeeded(rand, 0, bonnes.length - 1)];
    const autresBonnes = bonnes.filter(e => e !== donnee);

    const deja = new Set(bonnes.map(e => e.string));
    const pieges = piegesNuage(nombre)
      .filter(e => !deja.has(e.string))
      .slice(0, Math.min(maxIntrus(), Math.max(4, ECRITURES_PAR_NUAGE - autresBonnes.length)));

    const ecritures = shuffle([
      ...autresBonnes.map(e => ({ latex: e.latex, correcte: true })),
      ...pieges.map(e => ({ latex: e.latex, correcte: false }))
    ], rand);

    return { donneeLatex: donnee.latex, ecritures, decimal: nombre.isDecimal() };

  }

  _genererSerie(seed) {

    const rand = this._rng(seed);
    const tirage = new Tirage(rand);
    const generateurs = {
      flash: () => this._genererUnExerciceFlash(rand, tirage),
      cartes: () => this._genererUnExerciceCartes(rand, tirage),
      nuage: () => this._genererUnExerciceNuage(rand, tirage)
    };
    const generer = generateurs[this.type];

    const nb = this.config.nb;
    const liste = [];
    let garde = 0; // sécurité anti-boucle infinie

    while (liste.length < nb && garde < nb * 20) {
      garde++;
      const ex = generer();
      if (ex) liste.push({ index: liste.length + 1, ...ex });
    }

    return liste;

  }

  /* ---------------- Construction de l'overlay (DOM) ---------------- */

  _construireOverlay() {

    const overlay = document.createElement('div');
    overlay.id = 'overlayFichePapier';

    const carte = document.createElement('div');
    carte.id = 'fichePapierCarte';

    const btnFermer = document.createElement('button');
    btnFermer.id = 'btnFermerFichePapier';
    btnFermer.type = 'button';
    btnFermer.setAttribute('aria-label', 'Fermer');
    btnFermer.textContent = '×';
    btnFermer.addEventListener('click', () => this.fermer());

    const actions = document.createElement('div');
    actions.className = 'fiche-actions';

    const btnImprimer = document.createElement('button');
    btnImprimer.type = 'button';
    btnImprimer.textContent = '🖨️ Imprimer / Enregistrer en PDF';
    btnImprimer.addEventListener('click', () => window.print());

    const btnTex = document.createElement('button');
    btnTex.type = 'button';
    btnTex.textContent = '⬇️ Télécharger le LaTeX';
    btnTex.addEventListener('click', () => this._telechargerLatex());

    const btnRegen = document.createElement('button');
    btnRegen.type = 'button';
    btnRegen.textContent = '🔀 Régénérer une nouvelle série';
    btnRegen.addEventListener('click', () => this._regenerer());

    actions.append(btnImprimer, btnTex, btnRegen);

    const note = document.createElement('p');
    note.className = 'note-impression';
    note.innerHTML = "Dans la fenêtre d'impression, pense à décocher <strong>« En-têtes et pieds de page »</strong> pour un rendu propre.";

    const identite = document.createElement('div');
    identite.className = 'ligne-identite';
    identite.innerHTML = `
      <span>Nom et prénom : <span class="trait"></span></span>
      <span>Note : <span class="trait court"></span> / 20</span>
    `;

    const h2 = document.createElement('h2');
    const sousTitre = document.createElement('p');
    sousTitre.className = 'sous-titre';

    const tableWrap = document.createElement('div');
    tableWrap.id = 'fichePapierTableWrap';

    carte.append(btnFermer, actions, note, identite, h2, sousTitre, tableWrap);

    overlay.appendChild(carte);
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.fermer();
    });

    this._onKeydown = (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('visible')) this.fermer();
    };
    document.addEventListener('keydown', this._onKeydown);

    this.overlay = overlay;
    this.tableWrap = tableWrap;
    this.h2 = h2;
    this.sousTitreEl = sousTitre;

  }

  /* ---------------- Rendu HTML ---------------- */

  _rendre(liste) {

    this.h2.textContent = this.config.titre;
    this.sousTitreEl.textContent = this.config.sousTitre;

    const rendus = {
      flash: () => this._htmlFlash(liste),
      cartes: () => this._htmlCartes(liste),
      nuage: () => this._htmlNuage(liste)
    };
    this.tableWrap.innerHTML = rendus[this.type]();

    try {
      if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([this.tableWrap]);
      else if (window.MathJax?.typeset) window.MathJax.typeset([this.tableWrap]);
    } catch (e) { /* silencieux */ }

  }

  _htmlFlash(liste) {

    const lignes = liste.map(item => `
      <tr>
        <td class="col-num">${item.index}</td>
        <td class="col-enonce">${item.consigne}</td>
        <td class="col-reponse"><span class="ligne-reponse"></span></td>
      </tr>`).join("");

    return `
      <table class="fiche-table">
        <thead><tr><th>N°</th><th>Consigne</th><th>Réponse</th></tr></thead>
        <tbody>${lignes}</tbody>
      </table>`;

  }

  _htmlCartes(liste) {

    const cellules = liste.map(item => {

      const lignes = item.lignes.map(l => `
        <tr>
          <th>${l.libelle}</th>
          <td class="${l.donnee ? "case-donnee" : ""}">${l.donnee ? `\\(${l.latex}\\)` : ""}</td>
        </tr>`).join("");

      return `
        <div class="fiche-cellule">
          <div class="fiche-num">${item.index}</div>
          <div class="fiche-bloc">
            <table class="fiche-carte-table">${lignes}</table>
            <p class="fiche-nature">Le nombre est : <span class="case-a-cocher"></span> décimal
              <span class="case-a-cocher"></span> non décimal</p>
          </div>
        </div>`;

    }).join("");

    return `<div class="fiche-grille">${cellules}</div>`;

  }

  _htmlNuage(liste) {

    const cellules = liste.map(item => {

      const ecritures = item.ecritures
        .map(e => `<span class="fiche-nuage-ecriture">\\(${e.latex}\\)</span>`)
        .join("");

      return `
        <div class="fiche-cellule">
          <div class="fiche-num">${item.index}</div>
          <div class="fiche-bloc fiche-nuage">
            <div class="fiche-nuage-donnee">\\(${item.donneeLatex}\\)</div>
            <div class="fiche-nuage-ecritures">${ecritures}</div>
            <p class="fiche-nature">Le nombre est : <span class="case-a-cocher"></span> décimal
              <span class="case-a-cocher"></span> non décimal</p>
          </div>
        </div>`;

    }).join("");

    return `<div class="fiche-grille">${cellules}</div>`;

  }

  /* ---------------- Actions publiques ---------------- */

  ouvrir() {

    // nouvelle série si on n'en a pas encore pour ce type de fiche
    if (!this._lastListe || this._typeListe !== this.type) this._regenerer();

    this.overlay.classList.add('visible');
    document.body.classList.add('fiche-ouverte');

  }

  fermer() {

    this.overlay.classList.remove('visible');
    document.body.classList.remove('fiche-ouverte');

  }

  _regenerer() {

    this._seedActuel = `fiche-${this.type}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    this._lastListe = this._genererSerie(this._seedActuel);
    this._typeListe = this.type;

    this._rendre(this._lastListe);

  }

  /* ---------------- Export LaTeX ---------------- */

  _texEscape(s) {
    return String(s || '').replace(/([%&#_{}])/g, '\\$1');
  }

  _texEscapeHtmlBits(html) {

    let s = String(html || '')
      .replace(/<br\s*\/?>/gi, ' \\newline ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\n/g, ' ')
      .replace(/<\/?strong>/gi, '')
      .replace(/<\/?em>/gi, '');

    const segments = s.split(/(\$[^$]*\$)/g);

    return segments
      .map((seg, i) => (i % 2 === 1 ? seg : this._texEscape(seg)))
      .join('');

  }

  _enteteLatex(corps) {

    return `\\documentclass[11pt]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[french]{babel}
\\usepackage[a4paper,top=1.5cm,bottom=1.5cm,left=1cm,right=1cm]{geometry}
\\usepackage{amsmath,amssymb}
\\usepackage{array}
\\usepackage{longtable}
\\usepackage{ragged2e}
\\renewcommand{\\arraystretch}{1.5}
\\pagestyle{empty}

\\begin{document}

\\noindent Nom et prénom : \\hrulefill \\hspace{1cm} Note : \\hrulefill\\,/\\,20

\\vspace{0.5cm}

\\begin{center}
{\\Large \\textbf{${this._texEscape(this.config.titre)}}}\\\\[0.3em]
{\\large ${this._texEscape(this.config.sousTitre)}}
\\end{center}

\\vspace{0.6cm}

${corps}

\\end{document}
`;

  }

  _latexFlash(liste) {

    const lignesTex = liste.map(item =>
      `${item.index} & ${this._texEscapeHtmlBits(item.consigne)} & \\rule{0pt}{1.6cm} \\\\ \\hline`
    ).join('\n');

    return `\\begin{longtable}{|>{\\centering\\arraybackslash}m{0.5cm}|>{\\RaggedRight\\arraybackslash}m{13.2cm}|>{\\centering\\arraybackslash}m{4cm}|}
\\hline
\\textbf{N°} & \\textbf{Consigne} & \\textbf{Réponse} \\\\ \\hline
\\endhead
${lignesTex}
\\end{longtable}`;

  }

  _latexCartes(liste) {

    const bloc = item => {

      // colonnes "m" + interligne large : intitulé et valeur centrés
      // verticalement ensemble, avec de la place pour écrire
      const lignes = item.lignes.map(l => {
        const libelle = this._texEscape(l.libelle.replace(" %", "~%"));
        const valeur = l.donnee ? `$\\displaystyle ${l.latex}$` : "";
        return `${libelle} & ${valeur} \\\\ \\hline`;
      }).join('\n');

      return `\\begin{minipage}[t]{0.48\\textwidth}
\\textbf{${item.index}.}\\par\\smallskip
{\\renewcommand{\\arraystretch}{2.3}\\small
\\begin{tabular}{|>{\\RaggedRight\\arraybackslash}m{5.3cm}|>{\\centering\\arraybackslash}m{2.7cm}|}
\\hline
${lignes}
\\end{tabular}}\\par\\smallskip
Le nombre est : $\\square$ décimal \\quad $\\square$ non décimal
\\end{minipage}`;

    };

    const paires = [];
    for (let i = 0; i < liste.length; i += 2) {
      const gauche = bloc(liste[i]);
      const droite = liste[i + 1] ? bloc(liste[i + 1]) : "";
      paires.push(`\\noindent ${gauche}\\hfill ${droite}\n\n\\vspace{0.8cm}`);
    }

    return paires.join('\n\n');

  }

  _latexNuage(liste) {

    const bloc = item => {

      // grille de 4 colonnes, sans bordure, avec de la place pour entourer
      const cases = item.ecritures.map(e => `$\\displaystyle ${e.latex}$`);
      const rangs = [];
      for (let i = 0; i < cases.length; i += 4) {
        const rang = cases.slice(i, i + 4);
        while (rang.length < 4) rang.push("");
        rangs.push(rang.join(" & ") + " \\\\[0.2cm]");
      }

      return `\\begin{minipage}[t]{0.48\\textwidth}
\\textbf{${item.index}.}\\par\\smallskip
\\begin{center}
\\fbox{\\Large $\\displaystyle ${item.donneeLatex}$}\\par\\medskip
{\\renewcommand{\\arraystretch}{1.9}
\\begin{tabular}{*{4}{>{\\centering\\arraybackslash}m{1.8cm}}}
${rangs.join("\n")}
\\end{tabular}}
\\end{center}
Le nombre est : $\\square$ décimal \\quad $\\square$ non décimal
\\end{minipage}`;

    };

    const paires = [];
    for (let i = 0; i < liste.length; i += 2) {
      const gauche = bloc(liste[i]);
      const droite = liste[i + 1] ? bloc(liste[i + 1]) : "";
      paires.push(`\\noindent ${gauche}\\hfill ${droite}\n\n\\vspace{0.4cm}`);
    }

    return paires.join('\n\n');

  }

  _genererLatex() {

    const liste = this._lastListe || [];
    const corpsParType = {
      flash: () => this._latexFlash(liste),
      cartes: () => this._latexCartes(liste),
      nuage: () => this._latexNuage(liste)
    };
    const corps = corpsParType[this.type]();

    return this._enteteLatex(corps);

  }

  _telechargerLatex() {

    if (!this._lastListe || this._typeListe !== this.type) this._regenerer();

    const tex = this._genererLatex();
    const blob = new Blob([tex], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = this.config.fichier;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  }

  /* ---------------- CSS (overlay + impression) ----------------
     Couleurs reprises de l'appli (variables de style.css) ;
     à l'impression, tout est en noir sur blanc. */

  _installerCSS() {

    if (document.getElementById('fiche-papier-css')) return;

    const style = document.createElement('style');
    style.id = 'fiche-papier-css';
    style.textContent = `
      #overlayFichePapier{
        display:none;
        position:fixed;
        inset:0;
        background:rgba(74, 45, 13, .45);
        z-index:1000000;
        align-items:center;
        justify-content:center;
        padding:24px;
        overflow-y:auto;
      }
      #overlayFichePapier.visible{ display:flex; }

      #fichePapierCarte{
        position:relative;
        background:var(--papier-encart, #fff);
        color:var(--encre, #4a2d0d);
        max-width:950px;
        width:100%;
        max-height:90vh;
        overflow-y:auto;
        border-radius:var(--rayon, 12px);
        border:1px solid var(--grille-forte, #7a4a15);
        padding:28px 32px;
      }

      #btnFermerFichePapier{
        position:absolute;
        top:10px; right:14px;
        background:none;
        border:none;
        font-size:26px;
        line-height:1;
        cursor:pointer;
        color:var(--encre-douce, #8a6a4a);
      }
      #btnFermerFichePapier:hover{ color:var(--erreur, #e74c3c); }

      #fichePapierCarte .fiche-actions{
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        justify-content:center;
        margin-top:6px;
      }
      #fichePapierCarte .fiche-actions button{
        padding:9px 16px;
        border:none;
        border-radius:var(--rayon-petit, 8px);
        background:var(--accent, #E67E22);
        color:#fff;
        font-family:inherit;
        font-size:13.5px;
        font-weight:600;
        cursor:pointer;
      }
      #fichePapierCarte .fiche-actions button:hover{ background:var(--accent-hover, #C8690F); }

      #fichePapierCarte .note-impression{
        text-align:center;
        font-size:12.5px;
        color:var(--encre-douce, #8a6a4a);
        margin:10px 0 0;
      }

      #fichePapierCarte .ligne-identite{
        display:flex;
        justify-content:space-between;
        flex-wrap:wrap;
        gap:16px;
        font-size:15px;
        margin-top:20px;
      }
      #fichePapierCarte .trait{
        display:inline-block;
        min-width:220px;
        border-bottom:1px solid var(--grille-forte, #7a4a15);
        margin-left:6px;
      }
      #fichePapierCarte .trait.court{ min-width:70px; }

      #fichePapierCarte h2{
        text-align:center;
        margin:32px 0 0;
        font-size:1.3em;
        color:var(--accent, #E67E22);
      }
      #fichePapierCarte .sous-titre{
        text-align:center;
        color:var(--encre-douce, #8a6a4a);
        margin:4px 0 20px;
        font-size:0.95em;
      }

      /* ----- fiche Flash ----- */
      .fiche-table{ width:100%; border-collapse:collapse; }
      .fiche-table th, .fiche-table td{
        border:1px solid #000;
        padding:10px;
        vertical-align:top;
        font-size:14px;
        color:#000;
      }
      .fiche-table thead th{ background:#f3f3f3; text-align:left; }
      .col-num{ width:24px; text-align:center; font-weight:700; }
      .col-enonce{ width:62%; line-height:1.5; }
      .col-reponse{ width:28%; }
      .ligne-reponse{ display:block; min-height:34px; }

      /* ----- fiche Cartes ----- */
      .fiche-grille{
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:26px 22px;
      }
      .fiche-cellule{ display:flex; gap:8px; align-items:flex-start; min-width:0; break-inside:avoid; }
      .fiche-num{ font-weight:700; color:var(--encre-douce, #8a6a4a); padding-top:8px; }
      .fiche-bloc{ flex:1; min-width:0; }
      .fiche-carte-table{ width:100%; border-collapse:collapse; table-layout:fixed; font-size:14px; }
      .fiche-carte-table th, .fiche-carte-table td{
        border:1px solid #000;
        padding:6px 8px;
        height:42px;
        color:#000;
      }
      .fiche-carte-table th{ width:55%; text-align:left; font-weight:600; font-size:12.5px; background:#f3f3f3; }
      .fiche-carte-table td{ text-align:center; }
      .fiche-carte-table td.case-donnee{ font-weight:700; }
      .fiche-nature{ margin:8px 0 0; font-size:13px; }

      /* ----- fiche Nuage ----- */
      .fiche-nuage{ color:#000; }
      .fiche-nuage-donnee{
        width:fit-content;
        margin:0 auto 10px;
        padding:6px 16px;
        border:2px solid #000;
        font-size:18px;
        font-weight:700;
      }
      .fiche-nuage-ecritures{
        display:grid;
        grid-template-columns:repeat(4, 1fr);
        gap:14px 8px;
        text-align:center;
        font-size:15px;
        padding:4px 0;
      }
      .fiche-nuage-ecriture{ padding:6px 2px; }
      .case-a-cocher{
        display:inline-block;
        width:12px; height:12px;
        border:1px solid #000;
        vertical-align:-1px;
        margin:0 4px 0 10px;
      }

      body.fiche-ouverte{ overflow:hidden; }

      @media print{
        @page{ margin: 0.8cm; size: A4; }
        body *{ visibility:hidden; }
        #overlayFichePapier, #overlayFichePapier *{ visibility:visible; }
        #overlayFichePapier{
          position:absolute;
          inset:0;
          background:#fff;
          padding:0;
          display:flex !important;
          align-items:flex-start;
          justify-content:flex-start;
        }
        #fichePapierCarte{
          max-height:none;
          max-width:none;
          width:100%;
          border:none;
          border-radius:0;
          padding:0.5cm;
          overflow:visible;
          color:#000;
        }
        #fichePapierCarte h2{ color:#000; }
        #btnFermerFichePapier, .fiche-actions, .note-impression{ display:none !important; }
        .fiche-grille{ gap:1cm 0.8cm; }
        .fiche-carte-table th, .fiche-carte-table td{ height:1.1cm; }
      }

      @media (max-width: 760px){
        .fiche-grille{ grid-template-columns:1fr; }
        #overlayFichePapier{ padding:0; }
        #fichePapierCarte{ padding:20px 14px; max-height:100vh; }
      }
    `;

    document.head.appendChild(style);

  }

}
