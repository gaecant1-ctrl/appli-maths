// =====================================================================
//  Bot « combler » : outil d'analyse, hors appli élève.
//  Il fabrique des grilles comme l'appli, mais en proposant aussi, à chaque trou,
//  des milliers de mots français candidats (tirés de Lexique, CC BY-SA 4.0, sans devinette).
//  Il compte les candidats qui se placent le plus souvent : ce sont les mots qui valent
//  la peine qu'on leur écrive une devinette.
//
//  Usage (dans la console de index.html, servie en local) :
//    await chargerBot();                       // charge outils/candidats-lexique.json
//    const r = botCombler({ grilles: 60 });    // à relancer plusieurs fois : les comptes s'additionnent
//    botClassement(150)                         // les 150 mots les plus utiles
// =====================================================================
window.BOT = window.BOT || { cand: [], comptes: {}, grilles: 0 };

window.chargerBot = async function () {
  const data = await fetch("outils/candidats-lexique.json").then(r => r.json());
  // [MOT sans accent, forme écrite, fréquence, catégories] ; on garde 2 à 6 lettres
  // sans les mots déjà dans l'appli (petits mots ou dictionnaire)
  const deja = new Set([...REMPLISSAGE.map(([m]) => enGrille(m)), ...toutes().map(e => enGrille(e.mot))]);
  BOT.cand = data.filter(d => d[0].length >= 2 && d[0].length <= 6 && !deja.has(d[0]));
  BOT.info = Object.fromEntries(data.map(d => [d[0], d]));
  return BOT.cand.length + " candidats";
};

// réglages de grille tirés au hasard parmi les choix qui ont assez de mots
function reglagesAuHasard() {
  const tout = toutes();
  const choix = [["", ""]];
  [...new Set(tout.map(e => e.matiere))].forEach(m => {
    choix.push([m, ""]);
    [...new Set(tout.filter(e => e.matiere === m).map(e => e.theme).filter(Boolean))]
      .forEach(t => { if (grouper(filtrer(tout, m, "", t, "")).length >= 3) choix.push([m, t]); });
  });
  const [matiere, theme] = choix[Math.floor(Math.random() * choix.length)];
  const taille = [6, 10, 15][Math.floor(Math.random() * 3)];
  return { matiere, theme, taille };
}

window.botCombler = function ({ grilles = 40, nbCand = 2500, nbPetits = 400 } = {}) {
  const melange = t => t.slice().sort(() => Math.random() - .5);
  const petits = [...new Set(REMPLISSAGE.map(([m]) => enGrille(m)))];
  const t0 = performance.now();
  for (let n = 0; n < grilles; n++) {
    const R = reglagesAuHasard();
    const groupes = melange(grouper(filtrer(toutes(), R.matiere, "", R.theme, "")));
    const mots = groupes.slice(0, R.taille).map(g => g.cle);
    const bonus = groupes.slice(R.taille).map(g => g.cle);
    // candidats : un échantillon de Lexique, mis en concurrence avec les petits mots actuels
    const cands = melange(BOT.cand).slice(0, nbCand).map(d => d[0]);
    const essais = melange([...melange(petits).slice(0, nbPetits), ...cands]);
    const dico = new Set([...petits, ...cands, ...bonus]);
    const { places } = disposer(mots, 150, bonus, essais, dico);
    const pris = new Set(places.map(p => p.mot));
    cands.forEach(c => { const k = BOT.comptes[c] || (BOT.comptes[c] = [0, 0]); k[1]++; if (pris.has(c)) k[0]++; });
    BOT.grilles++;
  }
  return `${grilles} grilles en ${Math.round((performance.now() - t0) / 1000)} s (total ${BOT.grilles})`;
};

// classement : taux de placement quand le mot est proposé (avec assez d'essais)
window.botClassement = function (n = 100, minEssais = 5) {
  return Object.entries(BOT.comptes)
    .filter(([, [p, e]]) => e >= minEssais && p > 0)
    .map(([m, [p, e]]) => [m, p / e, p, e])
    .sort((a, b) => b[1] - a[1] || b[2] - a[2])
    .slice(0, n)
    .map(([m, taux, p, e]) => `${BOT.info[m][1]} (${BOT.info[m][3]}) : placé ${p}/${e} (${Math.round(100 * taux)} %)`);
};
