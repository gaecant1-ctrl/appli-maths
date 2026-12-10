// ============================================================
//  Téléportation — LES LIEUX (les plateaux, au clic)
//  DÉCORS PROVISOIRES : des silhouettes simples, pour tester la mécanique.
//  Un lieu : son pays, son monument (mode « monument »), un décor, des zones cliquables.
//  Une zone : { x, y, w, h, nom, sorte : info | maths | portail, texte, themes (maths) }
//  Vue de crapaud : on voit par ses yeux, le crapaud n'est pas à l'écran ; tout se joue au clic.
// ============================================================
const SOL = 160;          // la ligne du sol

// ---------- petits éléments communs ----------
function cielDegrade(haut, bas, yb = SOL) { ctx.fillStyle = degrade(0, yb, haut, bas); ctx.fillRect(0, 0, L, yb); }
function nuage(x, y, s, a = .8) { ctx.fillStyle = `rgba(255,255,255,${a})`; ovale(x, y, 12 * s, 4 * s); ovale(x - 7 * s, y + 1 * s, 7 * s, 3 * s); ovale(x + 8 * s, y + 1 * s, 8 * s, 3 * s); ovale(x + 2 * s, y - 2.5 * s, 7 * s, 4 * s); }
function soleil(x, y, r, coul) { lueurAdd(x, y, r * 4, coul, .35); ctx.fillStyle = `rgb(${coul})`; rond(x, y, r); }
function panneauBois(x, y) { trait([[x, y], [x, y + 18]], "#5a3b1e", 1.2); poly([[x - 9, y - 6], [x + 9, y - 6], [x + 9, y + 4], [x - 9, y + 4]], "#8a5a2e"); trait([[x - 7, y - 3], [x + 6, y - 3]], "#5a3b1e", .5); trait([[x - 7, y], [x + 4, y]], "#5a3b1e", .5); }
function solPlan(coul1, coul2) { ctx.fillStyle = degrade(SOL, H, coul1, coul2); ctx.fillRect(0, SOL, L, H - SOL); }

const LIEUX = {
  // ---------------- FRANCE ----------------
  tourEiffel: {
    pays: "france", nom: "La tour Eiffel", monument: "La tour Eiffel, au bord de la Seine",
    decor(t) { decorTourEiffel(t); },
    // LA LIGNE DIRECTRICE : les énigmes se révèlent une par une ; chacune résolue donne l'indice de la suivante
    depart: "Ça sent la crêpe ! La crêpière te fait signe depuis son <b>kiosque</b>.",
    chaine: ["kiosque", "morris", "tour", "bateau"],
    finChaine: "Le bateau klaxonne, les pigeons s'envolent… et au <b>pied de la tour</b>, une lueur turquoise apparaît.",          // le décor complet est dans decor-paris.js
    zones: [
      { id: "kiosque", x: 10, y: 118, w: 50, h: 56, nom: "Le kiosque à crêpes", sorte: "maths", themes: ["recetteFrance", "prixFrance", "densiteFrance", "foretFrance", "arrondiFrance"] },
      { id: "morris", x: 72, y: 115, w: 17, h: 56, nom: "La colonne Morris", sorte: "maths", themes: ["morrisAffiches"], revele: "La crêpière montre la <b>colonne Morris</b> : « On y colle de nouvelles affiches ce soir… »" },
      { id: "bouquiniste", x: 102, y: 137, w: 42, h: 19, nom: "La boîte du bouquiniste", sorte: "info", texte: "Les bouquinistes vendent de vieux livres dans des boîtes vertes posées sur le parapet des quais de la Seine." },
      { id: "bateau", x: 150, y: 138, w: 170, h: 17, nom: "Le bateau-mouche", sorte: "maths", themes: ["bateauVitesse"], revele: "Du haut des marches, tu aperçois un <b>bateau-mouche</b> qui descend la Seine…" },
      { id: "pigeons", x: 204, y: 166, w: 54, h: 14, nom: "Les pigeons", sorte: "info", texte: "Les pigeons picorent les miettes de crêpe tombées du kiosque. Ils n'ont pas l'air pressés de se téléporter." },
      { id: "drapeau", x: 289, y: 106, w: 20, h: 22, nom: "Le drapeau", sorte: "info", texte: () => PAYS.france.info },
      { id: "tour", x: 166, y: 12, w: 40, h: 86, nom: "La tour Eiffel", sorte: "maths", themes: ["tourMarches"], revele: "Une affiche annonce : « Grande montée des marches de la <b>tour Eiffel</b> ! »" },
      { id: "pied", x: 162, y: 100, w: 48, h: 28, nom: "Le pied de la tour", sorte: "portail", ferme: "Un gardien barre l'entrée." }
    ]
  },
  // ---------------- ÉGYPTE ----------------
  pyramides: {
    pays: "egypte", nom: "Les pyramides de Gizeh", monument: "Les pyramides de Gizeh et le Sphinx",
    depart: "Sous sa <b>tente</b>, un marchand t'appelle : « Approche, petit crapaud ! »",
    chaine: ["tente", "chameau", "sphinx", "pyramide"],
    finChaine: "Un grondement sourd : la dalle a glissé, <b>l'entrée de la pyramide</b> est ouverte !",
    decor(t) { decorPyramides(t); },          // le décor complet est dans decor-egypte.js
    zones: [
      { id: "tente", x: 224, y: 116, w: 92, h: 58, nom: "La tente du marchand", sorte: "maths", themes: ["prixEgypte", "recetteEgypte", "nilEgypte", "desertEgypte", "arrondiEgypte"] },
      { id: "chameau", x: 120, y: 118, w: 72, h: 54, nom: "Le chameau", sorte: "maths", themes: ["chameauCaravane"], revele: "Le marchand montre son <b>chameau</b> : « Il part demain avec la caravane… »" },
      { id: "caire", x: 0, y: 104, w: 56, h: 18, nom: "Le Caire, au loin", sorte: "info", texte: "Au loin, Le Caire, la capitale, avec sa citadelle et ses minarets. Avec ses environs, plus de 20 millions d'habitants : la plus grande ville d'Afrique." },
      { id: "sphinx", x: 18, y: 102, w: 110, h: 44, nom: "Le Sphinx", sorte: "maths", themes: ["sphinxMaquette"], revele: "Le chamelier montre le <b>Sphinx</b> : « Un musée veut en faire une maquette… »" },
      { id: "pyramide", x: 158, y: 34, w: 78, h: 64, nom: "La grande pyramide", sorte: "maths", themes: ["pyramideBlocs"], revele: "Le Sphinx regarde fixement la <b>grande pyramide</b>, juste derrière toi…" },
      { id: "palmier", x: 0, y: 0, w: 46, h: 58, nom: "Le palmier dattier", sorte: "info", texte: "Un palmier dattier. Les dattes poussent en grappes sous les palmes : on les mange fraîches ou séchées." },
      { id: "drapeau", x: 268, y: 96, w: 20, h: 18, nom: "Le drapeau", sorte: "info", texte: () => PAYS.egypte.info },
      { id: "entree", x: 168, y: 103, w: 22, h: 17, nom: "L'entrée de la pyramide", sorte: "portail", ferme: "Une lourde dalle ferme l'entrée." }
    ]
  },
  // ---------------- ROYAUME-UNI ----------------
  bigBen: {
    pays: "royaumeUni", nom: "Big Ben, à Londres", monument: "Big Ben, au bord de la Tamise", monumentNom: "Big Ben",
    depart: "Il bruine sur Londres. Sur le pont de Westminster, un <b>bus rouge à impériale</b> klaxonne…",
    chaine: ["bus", "taxi", "horloge", "roue"],
    finChaine: "La grande roue s'arrête, et une capsule pointe vers le <b>pied de Big Ben</b> : une lueur turquoise y apparaît !",
    decor(t) { decorBigBen(t); },             // le décor complet est dans decor-londres.js
    zones: [
      { id: "pied", x: 192, y: 98, w: 26, h: 30, nom: "Le pied de Big Ben", sorte: "portail", ferme: "Une lourde porte de chêne ferme la tour." },
      { id: "horloge", x: 190, y: 32, w: 30, h: 28, nom: "L'horloge de Big Ben", sorte: "maths", themes: ["bigBenAiguille"], revele: "Le taxi s'arrête au pied de la tour : <b>l'horloge de Big Ben</b> se met à sonner…" },
      { id: "bus", x: 218, y: 106, w: 102, h: 22, nom: "Le bus à impériale", sorte: "maths", themes: ["prixRoyaumeUni", "densiteRoyaumeUni", "arrondiRoyaumeUni", "recetteRoyaumeUni"] },
      { id: "roue", x: 238, y: 18, w: 82, h: 88, nom: "La grande roue", sorte: "maths", themes: ["roueLondres"], revele: "Au dernier coup de cloche, la <b>grande roue</b> s'illumine de l'autre côté de la Tamise…" },
      { id: "taxi", x: 62, y: 148, w: 62, h: 26, nom: "Le taxi noir", sorte: "maths", themes: ["taxiMiles"], revele: "Le chauffeur du bus montre un <b>taxi noir</b> garé le long du quai : « Lui, il compte en miles ! »" },
      { id: "cabine", x: 8, y: 124, w: 26, h: 52, nom: "La cabine téléphonique", sorte: "info", texte: "La célèbre cabine rouge, avec la couronne sur son toit. On n'y téléphone presque plus : certaines sont devenues de minuscules bibliothèques !" },
      { id: "drapeau", x: 44, y: 8, w: 18, h: 14, nom: "Le drapeau", sorte: "info", texte: () => PAYS.royaumeUni.info + " Son drapeau, l'Union Jack, mêle les croix de l'Angleterre, de l'Écosse et de l'Irlande." },
      { id: "palais", x: 30, y: 24, w: 160, h: 104, nom: "Le palais de Westminster", sorte: "info", texte: "Le palais de Westminster, où siège le Parlement britannique. La lanterne au sommet de Big Ben s'allume quand les députés siègent la nuit." },
      { id: "tamise", x: 36, y: 128, w: 178, h: 20, nom: "La Tamise", sorte: "info", texte: "La Tamise traverse Londres. Sa marée monte et descend deux fois par jour, jusqu'au cœur de la ville !" }
    ]
  },
};
QUESTIONS.arrondiFrance = QUESTIONS.arrondiPopulation("france");
QUESTIONS.arrondiEgypte = QUESTIONS.arrondiPopulation("egypte");
QUESTIONS.arrondiRoyaumeUni = QUESTIONS.arrondiPopulation("royaumeUni");
