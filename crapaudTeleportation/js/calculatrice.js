// ============================================================
//  Téléportation — LA CALCULATRICE
//  RÈGLE : les énigmes sont de petits problèmes, avec des nombres réalistes ;
//  et la calculatrice est autorisée. Elle s'ouvre dans une fenêtre qu'on déplace par son titre.
//  On tape une expression entière (priorités, parenthèses, π, Ans), puis « = ».
//  Le clavier marche aussi quand la calculatrice a le focus. Un bouton recopie le résultat dans la réponse.
//  Elle garde en mémoire les données de l'énigme (les nombres en gras de l'énoncé, et les réponses des étapes déjà trouvées).
// ============================================================
const calc = { expr: "", ans: 0, res: null, fini: false };
const CALC_TOUCHES = [
  ["C", "⌫", "(", ")"],
  ["7", "8", "9", "÷"],
  ["4", "5", "6", "×"],
  ["1", "2", "3", "−"],
  ["0", ",", "π", "+"],
  ["Ans", "="]
];
const OPERATEURS = ["+", "−", "×", "÷"];

// ---------- le calcul : on découpe l'expression, puis on la lit en respectant les priorités ----------
function decouperCalcul(s) {
  const jetons = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " ") { i++; continue; }
    if (/[0-9,.]/.test(c)) { let j = i; while (j < s.length && /[0-9,.]/.test(s[j])) j++; const n = Number(s.slice(i, j).replace(",", ".")); if (isNaN(n) || (s.slice(i, j).match(/[,.]/g) || []).length > 1) throw 0; jetons.push(n); i = j; continue; }
    if (s.startsWith("Ans", i)) { jetons.push(calc.ans); i += 3; continue; }
    if (c === "π") { jetons.push(Math.PI); i++; continue; }
    const op = { "+": "+", "−": "−", "-": "−", "×": "×", "*": "×", "÷": "÷", "/": "÷", "(": "(", ")": ")" }[c];
    if (!op) throw 0;
    jetons.push(op); i++;
  }
  return jetons;
}
function calculer(s) {
  const j = decouperCalcul(s); let k = 0;
  const voir = () => j[k], prendre = () => j[k++];
  const debutFacteur = x => typeof x === "number" || x === "(";
  function somme() { let v = produit(); while (voir() === "+" || voir() === "−") v = prendre() === "+" ? v + produit() : v - produit(); return v; }
  function produit() {
    let v = facteur();
    for (;;) {
      if (voir() === "×") { prendre(); v *= facteur(); }
      else if (voir() === "÷") { prendre(); const d = facteur(); if (d === 0) throw 0; v /= d; }
      else if (debutFacteur(voir())) v *= facteur();          // 2π, 3(4 + 1) : le × est sous-entendu
      else return v;
    }
  }
  function facteur() {
    const x = prendre();
    if (x === "−") return -facteur();
    if (x === "+") return facteur();
    if (typeof x === "number") return x;
    if (x === "(") { const v = somme(); if (voir() === ")") prendre(); return v; }      // une parenthèse oubliée à la fin est fermée
    throw 0;
  }
  const v = somme();
  if (k < j.length || !isFinite(v)) throw 0;
  return Number(v.toPrecision(12));
}
// l'affichage à la française : virgule, espaces entre les milliers
const ecrireNombre = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 10 }).replace(/ /g, " ");

// ---------- les touches ----------
function toucheCalc(t) {
  if (t === "C") { Object.assign(calc, { expr: "", res: null, fini: false }); return afficherCalc(); }
  if (t === "⌫") {
    if (calc.fini) { calc.fini = false; calc.res = null; }
    calc.expr = calc.expr.endsWith("Ans") ? calc.expr.slice(0, -3) : calc.expr.slice(0, -1);
    return afficherCalc();
  }
  if (t === "=") {
    if (!calc.expr) return;
    try { calc.res = calculer(calc.expr); calc.ans = calc.res; } catch { calc.res = "Erreur"; }
    calc.fini = true; return afficherCalc();
  }
  if (calc.fini) {
    // après « = » : un opérateur continue le calcul à partir du résultat ; le reste en commence un nouveau
    calc.expr = OPERATEURS.includes(t) && calc.res !== "Erreur" ? "Ans" : "";
    calc.fini = false; calc.res = null;
  }
  if (calc.expr.length < 60) calc.expr += t;
  afficherCalc();
}
// ---------- les données de l'énigme, en mémoire ----------
// La calculatrice garde sous la main les nombres de l'énoncé (ceux écrits en gras) et les réponses déjà trouvées
// aux étapes précédentes : un clic sur une donnée l'insère dans le calcul, sans la recopier.
const NOMBRE_ENONCE = /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
function donneesEnigme() {
  if ($("zoneQuestion").hidden || typeof enigmeEnCours !== "function" || !enigmeEnCours()) return [];
  const vues = new Set(), liste = [];
  const ajouter = (v, etiquette, source) => { const k = v + "|" + source; if (vues.has(k)) return; vues.add(k); liste.push({ v, etiquette, source }); };
  for (const b of [...$("textePanneau").querySelectorAll("b, strong"), ...$("enonce").querySelectorAll("b, strong")]) {
    const t = b.textContent;
    for (const m of t.matchAll(NOMBRE_ENONCE)) {
      const v = Number(m[0].replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
      const apres = t.slice(m.index + m[0].length).trim().split(/[\s≈=]+/)[0] || "";
      ajouter(v, apres.length <= 12 ? apres : "", "énoncé");
    }
  }
  const en = enigmeEnCours(), q = en.question;
  (en.reponses || []).forEach((v, i) => { if (v !== undefined && v !== null && i < en.etapeQ) ajouter(v, q.etapes[i].unite || "", `étape ${i + 1}`); });
  return liste;
}
let signatureDonnees = "";
function afficherDonnees() {
  const liste = donneesEnigme(), sig = JSON.stringify(liste);
  if (sig === signatureDonnees) return;
  signatureDonnees = sig;
  const z = $("calcDonnees"), boite = $("calcPuces");
  z.hidden = !liste.length; boite.innerHTML = "";
  for (const d of liste) {
    const b = document.createElement("button"); b.type = "button"; b.className = d.source === "énoncé" ? "puce" : "puce reponse";
    b.title = d.source === "énoncé" ? "Donnée de l'énoncé : cliquer pour l'insérer dans le calcul" : `Ta réponse à l'${d.source} : cliquer pour l'insérer`;
    b.innerHTML = `${ecrireNombre(d.v)}${d.source !== "énoncé" ? ` <i>${d.source}</i>` : ""}`;      // RÈGLE : pas d'unité dans la calculatrice
    b.onclick = () => { insererNombre(d.v); $("calc").focus(); };
    boite.append(b);
  }
}
// on insère le nombre tel quel (virgule, sans espaces) ; s'il suit déjà un nombre, on met un « × » entre les deux
function insererNombre(v) {
  if (calc.fini) { Object.assign(calc, { expr: "", res: null, fini: false }); }
  const s = String(v).replace(".", ",");
  if (/[0-9,)π]$|Ans$/.test(calc.expr)) calc.expr += "×";
  if (calc.expr.length + s.length <= 60) calc.expr += s;
  afficherCalc();
}
function afficherCalc() {
  afficherDonnees();
  $("calcExpr").textContent = calc.expr + (calc.fini ? " =" : "") || " ";
  $("calcRes").textContent = calc.res === null ? (calc.expr ? "" : "0") : calc.res === "Erreur" ? "Erreur" : ecrireNombre(calc.res);
  $("calcRes").classList.toggle("erreur", calc.res === "Erreur");
  // on ne propose de recopier le résultat que si une réponse est attendue
  $("calcVersReponse").disabled = !(typeof calc.res === "number" && !$("zoneQuestion").hidden && !$("saisie").hidden);
}

// ---------- la fenêtre ----------
function ouvrirCalc() {
  const f = $("calc"); f.hidden = false;
  if (!f.dataset.placee) { const r = $("cadreJeu").getBoundingClientRect(); f.style.left = Math.round(r.right - f.offsetWidth - 12) + "px"; f.style.top = Math.round(r.top + 12) + "px"; f.dataset.placee = 1; }
  afficherCalc(); f.focus();
}
function fermerCalc() { $("calc").hidden = true; }

(() => {
  const grille = $("calcTouches");
  for (const rang of CALC_TOUCHES) for (const t of rang) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.className = t === "=" ? "egal" : OPERATEURS.includes(t) ? "op" : t === "C" || t === "⌫" ? "efface" : /[0-9,]/.test(t) ? "chiffre" : "";
    b.onclick = () => { toucheCalc(t); $("calc").focus(); };
    grille.append(b);
  }
  $("btnCalc").onclick = () => $("calc").hidden ? ouvrirCalc() : fermerCalc();
  $("btnCalcQ").onclick = ouvrirCalc;
  $("calcFermer").onclick = fermerCalc;
  $("calcVersReponse").onclick = () => {
    if (typeof calc.res !== "number") return;
    $("reponse").value = String(calc.res).replace(".", ","); $("reponse").focus();
  };
  // le clavier, quand la calculatrice a le focus
  $("calc").addEventListener("keydown", e => {
    const k = e.key, t = /^[0-9]$/.test(k) ? k : { ",": ",", ".": ",", "+": "+", "-": "−", "*": "×", "x": "×", "/": "÷", ":": "÷", "(": "(", ")": ")", "p": "π", "Enter": "=", "=": "=", "Backspace": "⌫", "Delete": "C", "Escape": "Échap" }[k];
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    t === "Échap" ? fermerCalc() : toucheCalc(t);
  });
  // la fenêtre se déplace en la tenant par son titre
  const f = $("calc"), barre = $("calcBarre"); let prise = null;
  barre.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; prise = { x: e.clientX - f.offsetLeft, y: e.clientY - f.offsetTop }; try { barre.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  barre.addEventListener("pointermove", e => {
    if (!prise) return;
    f.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - prise.x)) + "px";
    f.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - prise.y)) + "px";
  });
  barre.addEventListener("pointerup", () => { prise = null; });
})();
