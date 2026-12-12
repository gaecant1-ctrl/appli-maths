// ============================================================
//  Téléportation — LES LIEUX (les plateaux, au clic)
//  DÉCORS PROVISOIRES : des silhouettes simples, pour tester la mécanique.
//  Un lieu : son pays, son monument (mode « monument »), un décor, des zones cliquables.
//  Une zone : { x, y, w, h, nom, sorte : info | maths  (pas de portail dans le décor : le disque apparaît au centre, par le bouton du panneau), texte, themes (maths) }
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
    finChaine: "Le bateau klaxonne, les pigeons s'envolent… et le disque du vortex se met à vibrer : il est chargé !",          // le décor complet est dans decor-paris.js
    zones: [
      { id: "kiosque", x: 10, y: 118, w: 50, h: 56, nom: "Le kiosque à crêpes", sorte: "maths", themes: ["recetteFrance", "prixFrance", "densiteFrance", "foretFrance", "arrondiFrance"] },
      { id: "morris", x: 72, y: 115, w: 17, h: 56, nom: "La colonne Morris", sorte: "maths", themes: ["morrisAffiches"], revele: "La crêpière montre la <b>colonne Morris</b> : « On y colle de nouvelles affiches ce soir… »" },
      { id: "bouquiniste", x: 102, y: 137, w: 42, h: 19, nom: "La boîte du bouquiniste", sorte: "info", texte: "Les bouquinistes vendent de vieux livres dans des boîtes vertes posées sur le parapet des quais de la Seine." },
      { id: "bateau", x: 150, y: 138, w: 170, h: 17, nom: "Le bateau-mouche", sorte: "maths", themes: ["bateauVitesse"], revele: "Du haut des marches, tu aperçois un <b>bateau-mouche</b> qui descend la Seine…" },
      { id: "pigeons", x: 204, y: 166, w: 54, h: 14, nom: "Les pigeons", sorte: "info", texte: "Les pigeons picorent les miettes de crêpe tombées du kiosque. Ils n'ont pas l'air pressés de se téléporter." },
      { id: "drapeau", x: 289, y: 106, w: 20, h: 22, nom: "Le drapeau", sorte: "info", texte: () => PAYS.france.info },
      { id: "tour", x: 166, y: 12, w: 40, h: 86, nom: "La tour Eiffel", sorte: "maths", themes: ["tourMarches"], revele: "Une affiche annonce : « Grande montée des marches de la <b>tour Eiffel</b> ! »" },
    ]
  },
  // ---------------- ÉGYPTE ----------------
  pyramides: {
    pays: "egypte", nom: "Les pyramides de Gizeh", monument: "Les pyramides de Gizeh et le Sphinx",
    depart: "Sous sa <b>tente</b>, un marchand t'appelle : « Approche, petit crapaud ! »",
    chaine: ["tente", "chameau", "sphinx", "pyramide"],
    finChaine: "Un grondement sourd monte de la pyramide… et le disque du vortex se met à vibrer : il est chargé !",
    decor(t) { decorPyramides(t); },          // le décor complet est dans decor-egypte.js
    zones: [
      { id: "tente", x: 224, y: 116, w: 92, h: 58, nom: "La tente du marchand", sorte: "maths", themes: ["prixEgypte", "recetteEgypte", "nilEgypte", "desertEgypte", "arrondiEgypte"] },
      { id: "chameau", x: 120, y: 118, w: 72, h: 54, nom: "Le chameau", sorte: "maths", themes: ["chameauCaravane"], revele: "Le marchand montre son <b>chameau</b> : « Il part demain avec la caravane… »" },
      { id: "caire", x: 0, y: 104, w: 56, h: 18, nom: "Le Caire, au loin", sorte: "info", texte: "Au loin, Le Caire, la capitale, avec sa citadelle et ses minarets. Avec ses environs, plus de 20 millions d'habitants : la plus grande ville d'Afrique." },
      { id: "sphinx", x: 18, y: 102, w: 110, h: 44, nom: "Le Sphinx", sorte: "maths", themes: ["sphinxMaquette"], revele: "Le chamelier montre le <b>Sphinx</b> : « Un musée veut en faire une maquette… »" },
      { id: "pyramide", x: 158, y: 34, w: 78, h: 64, nom: "La grande pyramide", sorte: "maths", themes: ["pyramideBlocs"], revele: "Le Sphinx regarde fixement la <b>grande pyramide</b>, juste derrière toi…" },
      { id: "palmier", x: 0, y: 0, w: 46, h: 58, nom: "Le palmier dattier", sorte: "info", texte: "Un palmier dattier. Les dattes poussent en grappes sous les palmes : on les mange fraîches ou séchées." },
      { id: "drapeau", x: 268, y: 96, w: 20, h: 18, nom: "Le drapeau", sorte: "info", texte: () => PAYS.egypte.info },
    ]
  },
  // ---------------- ROYAUME-UNI ----------------
  bigBen: {
    pays: "royaumeUni", nom: "Big Ben, à Londres", monument: "Big Ben, au bord de la Tamise", monumentNom: "Big Ben",
    depart: "Il bruine sur Londres. Sur le pont de Westminster, un <b>bus rouge à impériale</b> klaxonne…",
    chaine: ["bus", "taxi", "horloge", "roue"],
    finChaine: "Big Ben sonne, la grande roue s'arrête… et le disque du vortex se met à vibrer : il est chargé !",
    decor(t) { decorBigBen(t); },             // le décor complet est dans decor-londres.js
    zones: [
      { id: "horloge", x: 188, y: 6, w: 34, h: 122, nom: "Big Ben", sorte: "maths", themes: ["bigBenHeure"], revele: "Le taxi s'arrête au pied de la tour : <b>l'horloge de Big Ben</b> se met à sonner…" },
      { id: "bus", x: 218, y: 106, w: 102, h: 22, nom: "Le bus à impériale", sorte: "maths", themes: ["prixRoyaumeUni", "densiteRoyaumeUni", "arrondiRoyaumeUni", "recetteRoyaumeUni"] },
      { id: "roue", x: 238, y: 18, w: 82, h: 88, nom: "La grande roue", sorte: "maths", themes: ["roueLondres"], revele: "Au dernier coup de cloche, la <b>grande roue</b> s'illumine de l'autre côté de la Tamise…" },
      { id: "taxi", x: 62, y: 148, w: 62, h: 26, nom: "Le taxi noir", sorte: "maths", themes: ["taxiMiles"], revele: "Le chauffeur du bus montre un <b>taxi noir</b> garé le long du quai : « Lui, il compte en miles ! »" },
      { id: "cabine", x: 8, y: 124, w: 26, h: 52, nom: "La cabine téléphonique", sorte: "info", texte: "La célèbre cabine rouge, avec la couronne sur son toit. On n'y téléphone presque plus : certaines sont devenues de minuscules bibliothèques !" },
      { id: "drapeau", x: 44, y: 8, w: 18, h: 14, nom: "Le drapeau", sorte: "info", texte: () => PAYS.royaumeUni.info + " Son drapeau, l'Union Jack, mêle les croix de l'Angleterre, de l'Écosse et de l'Irlande." },
      { id: "palais", x: 30, y: 24, w: 160, h: 104, nom: "Le palais de Westminster", sorte: "info", texte: "Le palais de Westminster, où siège le Parlement britannique. La lanterne au sommet de Big Ben s'allume quand les députés siègent la nuit." },
      { id: "tamise", x: 36, y: 128, w: 178, h: 20, nom: "La Tamise", sorte: "info", texte: "La Tamise traverse Londres. Sa marée monte et descend deux fois par jour, jusqu'au cœur de la ville !" }
    ]
  },
  // ---------------- PÉROU ----------------
  machuPicchu: {
    pays: "perou", nom: "Le Machu Picchu", monument: "Le Machu Picchu",
    depart: "Te voilà dans les Andes, au-dessus des nuages. Te voilà dans une maison inca, devant une grande porte qui donne sur les Andes. Dans le mur, une <b>niche</b> garde quelque chose…",
    chaine: ["niche", "terrasses", "lamas", "pic"],
    finChaine: "Les nuages s'écartent d'un coup autour du pic… et le disque du vortex se met à vibrer : il est chargé !",
    decor(t) { decorMachuPicchu(t); },        // le décor complet est dans decor-perou.js
    zones: [
      { id: "niche", x: 14, y: 72, w: 36, h: 52, nom: "La niche du mur", sorte: "maths", themes: ["quipuPerou", "arrondiPerou"] },
      { id: "vase", x: 270, y: 72, w: 36, h: 52, nom: "Le vase", sorte: "info", texte: "Ce vase au long col, l'aryballe, servait aux Incas à transporter la chicha, une boisson de maïs." },
      { id: "drapeau", x: 90, y: 110, w: 22, h: 22, nom: "Le drapeau", sorte: "info", texte: () => PAYS.perou.info + " Son drapeau a trois bandes : rouge, blanc, rouge." },
      { id: "lamas", x: 184, y: 138, w: 40, h: 38, nom: "Le lama", sorte: "maths", themes: ["lamasCharge"], revele: "Devant la porte, le <b>lama</b> broute tranquillement. Ce sont les lamas qui portaient les récoltes…" },
      { id: "condor", x: 164, y: 42, w: 64, h: 24, nom: "Le condor", sorte: "info", texte: "Le condor des Andes est l'un des plus grands oiseaux volants : ses ailes ouvertes mesurent plus de 3 m." },
      { id: "terrasses", x: 62, y: 108, w: 58, h: 34, nom: "Les terrasses", sorte: "maths", themes: ["terrassesPerou"], revele: "Le gardien comptait aussi les récoltes des <b>terrasses</b>, là-bas, sur la pente à gauche…" },
      { id: "pic", x: 122, y: 34, w: 92, h: 72, nom: "Le Huayna Picchu", sorte: "maths", themes: ["montagnePerou"], revele: "Le lama lève la tête vers le grand <b>pic</b> qui domine la cité…" },
      { id: "cite", x: 120, y: 104, w: 112, h: 30, nom: "La cité", sorte: "info", texte: "Les Incas ont bâti cette cité il y a plus de 500 ans, à 2 430 m d'altitude, sur un col entre deux montagnes." },
      { id: "mur", x: 0, y: 0, w: 320, h: 180, nom: "Le mur inca", sorte: "info", texte: "Les Incas taillaient les pierres pour qu'elles s'emboîtent parfaitement, sans ciment. Les portes et les niches sont en trapèze : plus étroites en haut, elles résistent mieux aux tremblements de terre." }
    ]
  },
  // ---------------- INDE ----------------
  tajMahal: {
    pays: "inde", nom: "Le Taj Mahal", monument: "Le Taj Mahal",
    depart: "Te voilà sous l'arc de la grande porte. Devant toi s'étend un immense <b>jardin</b>, et au bout… le Taj Mahal.",
    chaine: ["jardin", "porte", "mausolee", "dome"],
    finChaine: "Le soleil touche la pointe du dôme, le marbre devient tout rose… et le disque du vortex se met à vibrer : il est chargé !",
    decor(t) { decorTajMahal(t); },          // le décor complet est dans decor-inde.js
    zones: [
      { id: "drapeau", x: 56, y: 88, w: 22, h: 30, nom: "Le drapeau", sorte: "info", texte: () => PAYS.inde.info + " Au centre du drapeau, une roue bleue à 24 rayons." },
      { id: "dome", x: 134, y: 4, w: 52, h: 60, nom: "Le grand dôme", sorte: "maths", themes: ["lumiereTaj"], revele: "Le chantier est fini… lève les yeux vers le <b>grand dôme</b> : le soleil commence à le colorer." },
      { id: "minarets", x: 74, y: 52, w: 14, h: 58, nom: "Un minaret", sorte: "info", texte: "Les quatre minarets penchent très légèrement vers l'extérieur : en cas de tremblement de terre, ils tomberaient loin du tombeau." },
      { id: "mausolee", x: 112, y: 62, w: 96, h: 52, nom: "Le mausolée", sorte: "maths", themes: ["chantierTaj"], revele: "Ces motifs viennent du <b>mausolée</b> lui-même : regarde comment il a été bâti…" },
      { id: "porte", x: 0, y: 8, w: 34, h: 172, nom: "Les motifs de la grande porte", sorte: "maths", themes: ["symetrieTaj"], revele: "Le jardin est symétrique… comme les <b>motifs de marbre</b> incrustés dans la grande porte, juste à côté de toi." },
      { id: "bassin", x: 136, y: 116, w: 48, h: 64, nom: "Le bassin", sorte: "info", texte: "Le long bassin fait miroir : quand l'eau est calme, on y voit le Taj Mahal à l'envers. Le monument et son reflet sont symétriques." },
      { id: "jardin", x: 34, y: 120, w: 252, h: 60, nom: "Le jardin", sorte: "maths", themes: ["jardinTaj", "arrondiInde"] },
      { id: "cypres", x: 230, y: 110, w: 56, h: 30, nom: "Les cyprès", sorte: "info", texte: "Les cyprès sont plantés en rangées parfaitement régulières, de chaque côté du bassin." }
    ]
  },
  // ---------------- CHINE ----------------
  muraille: {
    pays: "chine", nom: "La Grande Muraille", monument: "La Grande Muraille, sur les montagnes",
    depart: "Ça sent les raviolis à la vapeur ! La marchande t'appelle depuis son <b>étal</b>.",
    chaine: ["etal", "lanternes", "tour", "muraille"],
    finChaine: "Le vent se lève sur les montagnes, le cerf-volant s'envole… et le disque du vortex se met à vibrer : il est chargé !",
    decor(t) { decorMuraille(t); },           // le décor complet est dans decor-chine.js
    zones: [
      { id: "etal", x: 226, y: 100, w: 94, h: 76, nom: "L'étal de raviolis", sorte: "maths", themes: ["recetteChine", "densiteChine", "arrondiChine"] },
      { id: "lanternes", x: 12, y: 30, w: 62, h: 40, nom: "Les lanternes rouges", sorte: "maths", themes: ["prixChine"], revele: "La marchande montre les <b>lanternes rouges</b> accrochées au vieux pin : « Elles portent bonheur ! »" },
      { id: "drapeau", x: 250, y: 20, w: 18, h: 14, nom: "Le drapeau", sorte: "info", texte: () => PAYS.chine.info + " Son drapeau est rouge, avec cinq étoiles jaunes." },
      { id: "tour", x: 236, y: 34, w: 34, h: 42, nom: "La tour de guet", sorte: "maths", themes: ["tourSignaux"], revele: "Une lanterne s'agite… Là-haut, sur la <b>tour de guet</b>, un garde te fait signe." },
      { id: "muraille", x: 0, y: 72, w: 234, h: 44, nom: "La Grande Muraille", sorte: "maths", themes: ["murailleRandonnee"], revele: "Le garde montre la <b>Grande Muraille</b>, qui serpente à perte de vue sur les montagnes…" },
      { id: "cerfVolant", x: 136, y: 10, w: 66, h: 30, nom: "Le cerf-volant", sorte: "info", texte: "Un cerf-volant en forme de dragon. Les cerfs-volants ont été inventés en Chine, il y a plus de 2 000 ans." },
      { id: "pin", x: 0, y: 0, w: 92, h: 30, nom: "Le vieux pin", sorte: "info", texte: "Un vieux pin tordu par le vent. En Chine, le pin est le symbole d'une longue vie." },
      { id: "chemin", x: 70, y: 150, w: 150, h: 30, nom: "Le chemin de ronde", sorte: "info", texte: "Tu marches sur le chemin de ronde, en haut de la muraille. Les créneaux protégeaient les soldats ; par endroits, le chemin est si raide qu'il devient un escalier !" }
    ]
  },
};
QUESTIONS.arrondiFrance = QUESTIONS.arrondiPopulation("france");
QUESTIONS.arrondiEgypte = QUESTIONS.arrondiPopulation("egypte");
QUESTIONS.arrondiRoyaumeUni = QUESTIONS.arrondiPopulation("royaumeUni");
QUESTIONS.arrondiChine = QUESTIONS.arrondiPopulation("chine");
QUESTIONS.arrondiInde = QUESTIONS.arrondiPopulation("inde");
QUESTIONS.arrondiPerou = QUESTIONS.arrondiPopulation("perou");
