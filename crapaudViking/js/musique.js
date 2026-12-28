// ============================================================
//  Le crapaud et le corbeau d'Odin — LA MUSIQUE ET LES SONS DU NORD
//  Tout est synthétisé par le navigateur (Web Audio), sans fichier :
//  le cor de guerre (le Gjallarhorn), les tambours, la vielle à archet (la tagelharpa), le bourdon grave,
//  le chœur d'hommes et la lyre viking pincée. Gamme : ré dorien (ré mi fa sol la si do), plus sombre que la lyre grecque.
//  Le bouton son a deux positions : 🔊 les sons, 🔇 silence. Pas de musique d'ambiance en continu ; seule la musique de fin (l'hymne de Jól, ≈ 62 s, calée sur la scène) joue une fois.
// ============================================================
let modeSon = "sons";      // deux positions : 🔊 les sons, 🔇 silence (plus de musique d'ambiance en continu)
try { const m = localStorage.getItem("crapaudViking.son"); if (m === "rien") modeSon = "rien"; } catch (e) {}
let sonActif = modeSon !== "rien", audio = null, maitre = null, bruitBlanc = null;

function contexteAudio() {
  if (audio) return audio;
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  // une petite réverbération de grande salle, et un compresseur pour que rien ne sature
  const comp = audio.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
  const conv = audio.createConvolver(), n = Math.round(audio.sampleRate * 2.2), imp = audio.createBuffer(2, n, audio.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  conv.buffer = imp;
  maitre = audio.createGain(); maitre.gain.value = .9;
  const sec = audio.createGain(); sec.gain.value = .85; const mouille = audio.createGain(); mouille.gain.value = .3;
  maitre.connect(sec); maitre.connect(conv); conv.connect(mouille); sec.connect(comp); mouille.connect(comp); comp.connect(audio.destination);
  bruitBlanc = audio.createBuffer(1, audio.sampleRate, audio.sampleRate); const b = bruitBlanc.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  return audio;
}
const pret = () => sonActif && contexteAudio() && audio.state === "running";
function enveloppe(g, t0, att, tenue, rel, v) {
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + att);
  g.gain.setValueAtTime(v, t0 + att + tenue); g.gain.exponentialRampToValueAtTime(.0001, t0 + att + tenue + rel);
  return t0 + att + tenue + rel;
}
function oscillateur(type, f, t0, fin) { const o = audio.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.start(t0); o.stop(fin + .05); return o; }

// ---------- Les instruments ----------
function bip(freq, duree, type = "square", fin = freq, volume = .06, retard = 0) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, o = oscillateur(type, freq, t0, t0 + duree), g = audio.createGain();
    o.frequency.exponentialRampToValueAtTime(fin, t0 + duree);
    g.gain.setValueAtTime(volume, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + duree);
    o.connect(g); g.connect(maitre);
  } catch (e) {}
}
// la lyre viking : une corde pincée, sombre
function lyre(f, retard = 0, v = .07, d = .9, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), lp = audio.createBiquadFilter(), fin = enveloppe(g, t0, .004, 0, d, v);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(3000, t0); lp.frequency.exponentialRampToValueAtTime(600, t0 + d);
    for (const [m, a, type] of [[1, 1, "triangle"], [2, .35, "sine"], [3, .15, "sine"]]) { const o = oscillateur(type, f * m, t0, fin), ga = audio.createGain(); ga.gain.value = a; o.connect(ga); ga.connect(lp); }
    lp.connect(g); g.connect(dest || maitre);
  } catch (e) {}
}
// le tambour : une peau grave qui chute, et un claquement
function tambour(retard = 0, v = .4, hauteur = 1, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), fin = enveloppe(g, t0, .004, 0, .5, v);
    const o = oscillateur("sine", 115 * hauteur, t0, fin); o.frequency.exponentialRampToValueAtTime(42 * hauteur, t0 + .3); o.connect(g); g.connect(dest || maitre);
    const s = audio.createBufferSource(), bp = audio.createBiquadFilter(), gb = audio.createGain(); s.buffer = bruitBlanc; bp.type = "bandpass"; bp.frequency.value = 220 * hauteur; bp.Q.value = .8;
    enveloppe(gb, t0, .002, 0, .14, v * .5); s.connect(bp); bp.connect(gb); gb.connect(dest || maitre); s.start(t0); s.stop(t0 + .2);
  } catch (e) {}
}
// le cor de guerre : deux scies désaccordées, un filtre qui s'ouvre (le souffle cuivré), un léger vibrato
function cor(f, d, retard = 0, v = .06, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), lp = audio.createBiquadFilter(), fin = enveloppe(g, t0, .16, Math.max(.05, d - .16), .4, v);
    lp.type = "lowpass"; lp.Q.value = 2; lp.frequency.setValueAtTime(220, t0); lp.frequency.exponentialRampToValueAtTime(1300, t0 + .25); lp.frequency.exponentialRampToValueAtTime(650, t0 + d + .3);
    const vib = oscillateur("sine", 4.6, t0, fin), vg = audio.createGain(); vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(f * .008, t0 + .5);
    for (const m of [1, 1.006, .5]) { const o = oscillateur("sawtooth", f * m, t0, fin); vib.connect(vg); vg.connect(o.frequency); const ga = audio.createGain(); ga.gain.value = m === .5 ? .5 : 1; o.connect(ga); ga.connect(lp); }
    lp.connect(g); g.connect(dest || maitre);
  } catch (e) {}
}
// la vielle à archet (tagelharpa) : une corde frottée, nasillarde, avec vibrato
function vielle(f, d, retard = 0, v = .045, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), bp = audio.createBiquadFilter(), lp = audio.createBiquadFilter(), fin = enveloppe(g, t0, .08, Math.max(.05, d - .08), .25, v);
    bp.type = "bandpass"; bp.frequency.value = 950; bp.Q.value = .8; lp.type = "lowpass"; lp.frequency.value = 2600;
    const o = oscillateur("sawtooth", f, t0, fin), vib = oscillateur("sine", 5.6, t0, fin), vg = audio.createGain(); vg.gain.value = f * .011; vib.connect(vg); vg.connect(o.frequency);
    const o2 = oscillateur("sawtooth", f * 1.5, t0, fin), g2 = audio.createGain(); g2.gain.value = .25; o2.connect(g2); g2.connect(bp);
    o.connect(bp); bp.connect(lp); lp.connect(g); g.connect(dest || maitre);
  } catch (e) {}
}
// le bourdon : une note grave tenue, avec sa quinte
function bourdon(f, d, retard = 0, v = .035, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), lp = audio.createBiquadFilter(), fin = enveloppe(g, t0, .7, d, .9, v);
    lp.type = "lowpass"; lp.frequency.value = 360;
    for (const [m, a] of [[1, 1], [1.5, .55], [2, .3]]) { const o = oscillateur("sawtooth", f * m, t0, fin), ga = audio.createGain(); ga.gain.value = a; o.connect(ga); ga.connect(lp); }
    lp.connect(g); g.connect(dest || maitre);
  } catch (e) {}
}
// le chœur d'hommes : des voix légèrement désaccordées, filtrées sur les formants d'un « ô »
function choeur(f, d, retard = 0, v = .035, dest) {
  if (!pret()) return;
  try {
    const t0 = audio.currentTime + retard, g = audio.createGain(), fin = enveloppe(g, t0, .35, d, .7, v);
    const formants = [[450, 6, 1], [800, 7, .6], [2600, 8, .15]].map(([fr, q, a]) => { const b = audio.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = fr; b.Q.value = q; const ga = audio.createGain(); ga.gain.value = a * 3; b.connect(ga); ga.connect(g); return b; });
    for (const m of [1, 1.005, .995, .5]) { const o = oscillateur("sawtooth", f * m, t0, fin); formants.forEach(b => o.connect(b)); }
    g.connect(dest || maitre);
  } catch (e) {}
}

// ---------- La gamme : ré dorien ----------
const N = { D2: 73.42, A2: 110, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, C5: 523.25, D5: 587.33 };
const GAMME = [N.D3, N.E3, N.F3, N.G3, N.A3, N.B3, N.C4, N.D4, N.E4, N.F4, N.G4, N.A4, N.C5, N.D5];

// ---------- La musique d'ambiance des escales : tambour lent, bourdon, phrases de vielle, appels de cor ----------
const MOTIFS = [[4, 3, 2, 0], [0, 2, 3, 4, 3], [7, 4, 6, 3], [2, 3, 4, 7, 4], [4, 7, 8, 7, 4], [3, 2, 0, 1, 0], [7, 6, 4, 3, 4]];
let ambiance = null;
function lancerAmbiance() {
  return;      // pas de musique en continu pendant les escales (seulement les sons, et l'air de la fête à Jól)
  if (ambiance || musiqueFinale || modeSon !== "tout" || !contexteAudio()) return;
  const g = audio.createGain(); g.gain.value = .6; g.connect(maitre);
  const temps = .85, M = 4 * temps; let mesure = 0;
  const jouer = () => {
    if (audio.state !== "running" || document.hidden) return;
    const r = .05;
    tambour(r, .3, 1, g); tambour(r + 2 * temps, .2, 1, g);
    if (mesure % 4 === 3) { tambour(r + 3 * temps, .14, 1.35, g); tambour(r + 3.5 * temps, .14, 1.35, g); }
    if (mesure % 2 === 0) bourdon(N.D2, 2 * M - 1, r, .03, g);
    if (mesure % 4 === 1) choisir(MOTIFS).forEach((n, k) => vielle(GAMME[n], temps * .85, r + k * temps * .7, .026, g));
    if (mesure % 8 === 4) choeur(N.D3, M * 1.4, r, .02, g);
    if (mesure % 8 === 6) { cor(N.D3, 1.5, r, .026, g); cor(N.A3, 1.2, r + 1.5, .022, g); }
    mesure++;
  };
  jouer(); ambiance = { id: setInterval(jouer, M * 1000), g };
}
function arreterAmbiance() {
  if (!ambiance) return; clearInterval(ambiance.id);
  const g = ambiance.g; ambiance = null;
  try { g.gain.setTargetAtTime(.0001, audio.currentTime, .4); setTimeout(() => g.disconnect(), 2500); } catch (e) {}
}

// ---------- La fête de Jól : tambours qui battent la mesure, chœur, vielle qui danse ----------
// ---------- La musique de fin : une partition de Jól, calée sur la fin du Bifröst ----------
// Elle commence quand on recule le long de l'arc-en-ciel : l'hymne de Jól (vielle, lyre, chœur, 28,8 s), puis le dernier accord et le fondu (≈ 38 s).
// Tant qu'elle joue, aucun autre son ne vient par-dessus. Elle tourne en boucle jusqu'à ce qu'on quitte la fin (Rejouer, une autre escale).
let musiqueFinale = null;
const DUREE_MUSIQUE_FINALE = 38.4;
function arreterMusique() {
  if (!musiqueFinale) return;
  const { g, id } = musiqueFinale; musiqueFinale = null; clearInterval(id);
  try { g.gain.cancelScheduledValues(audio.currentTime); g.gain.setTargetAtTime(.0001, audio.currentTime, .3); setTimeout(() => g.disconnect(), 2500); } catch (e) {}
}
function lancerMusiqueFinale() {
  arreterMusique(); arreterAmbiance();
  if (!sonActif || !contexteAudio()) return;
  try { if (audio.state !== "running") audio.resume(); } catch (e) {}
  // la partition est écrite d'avance, mais chaque note n'est créée qu'une seconde avant d'être jouée :
  // peu de sons vivent à la fois, le navigateur ne décroche pas (plus de parasites)
  const g = audio.createGain(), T0 = audio.currentTime + .1, ev = [], at = (x, f) => ev.push([x, f]), G = k => GAMME[k];
  g.gain.value = .6; g.connect(maitre);
  // 0 s, dès qu'on recule : l'hymne de Jól, 16 mesures (vielle, puis lyre et chœur qui s'ajoutent)
  const t = .3, M = 6 * t, AIR = [[7, 9, 11, 11, 10, 9], [10, 11, 13, 11, 10, 9], [7, 9, 11, 13, 12, 11], [11, 10, 9, 8, 7, 7]], H0 = 0;
  for (let me = 0; me < 16; me++) {
    const x = H0 + me * M, air = AIR[me % 4];
    at(x, d => tambour(d, .35, 1, g)); at(x + 3 * t, d => tambour(d, .26, 1, g)); at(x + 5 * t, d => tambour(d, .14, 1.4, g));
    if (me % 2 === 0) at(x, d => bourdon(N.D2, 2 * M - 1, d, .03, g));
    air.forEach((n, k) => at(x + k * t, d => vielle(G(n), t * .9, d, .035, g)));
    if (me >= 4) air.forEach((n, k) => k % 2 || at(x + k * t, d => lyre(G(n - 7) * 2, d, .035, .5, g)));
    if (me >= 8 && me % 4 === 0) at(x, d => { choeur(N.D3, M * 1.6, d, .025, g); choeur(N.A3, M * 1.6, d, .018, g); });
    if (me === 8) { at(x, d => cor(N.D3, .5, d, .045, g)); at(x + .5, d => cor(N.A3, .5, d, .045, g)); at(x + 1, d => cor(N.D4, 1.2, d, .05, g)); }
  }
  // 28,8 s : le dernier accord — cor, chœur, lyre, tambour ; puis le fondu
  at(28.8, d => { cor(N.D3, 4, d, .05, g); choeur(N.D3, 6, d, .035, g); choeur(N.A3, 6, d, .025, g); tambour(d, .5, .8, g); });
  at(28.9, d => cor(N.A3, 4, d, .035, g)); at(29.4, d => tambour(d, .3, .8, g));
  [0, 4, 7, 9, 11, 13].forEach((n, k) => at(29 + k * .12, d => lyre(G(n), d, .04, 2.2, g)));
  g.gain.setValueAtTime(.6, T0 + 34.4); g.gain.linearRampToValueAtTime(.0001, T0 + DUREE_MUSIQUE_FINALE);
  ev.sort((a, b) => a[0] - b[0]);
  let i = 0;
  const avancer = () => {
    const ici = audio.currentTime - T0;
    while (i < ev.length && ev[i][0] < ici + 1.5) { const [x, f] = ev[i++]; f(Math.max(0, T0 + x - audio.currentTime)); }
    if (i >= ev.length && ici > DUREE_MUSIQUE_FINALE) { clearInterval(id); if (musiqueFinale && musiqueFinale.g === g) { musiqueFinale = null; try { g.disconnect(); } catch (e) {} lancerMusiqueFinale(); } }      /* puis elle recommence, en boucle */
  };
  const id = setInterval(avancer, 200);
  musiqueFinale = { g, id, finT: performance.now() + DUREE_MUSIQUE_FINALE * 1000 };
  avancer();
}

// ---------- Les bruitages ----------
function son(s) {
  if (musiqueFinale) return;      // la musique de fin joue seule
  if (s === "saut") bip(300, .12, "triangle", 620, .09);
  if (s === "bon") { lyre(GAMME[7], 0, .07, .6); lyre(GAMME[11], .1, .07, .9); tambour(0, .12, 1.6); }
  if (s === "faux") { cor(138.6, .35, 0, .05); cor(146.8, .35, .02, .04); tambour(0, .25, .8); }
  if (s === "plouf") { bip(420, .18, "sine", 90, .07); bip(250, .25, "triangle", 60, .04, .05); }
  if (s === "bois") { bip(180, .08, "square", 120, .05); bip(140, .1, "triangle", 90, .05, .07); }
  if (s === "rocher") { bip(70, .6, "sawtooth", 40, .05); bip(55, .7, "triangle", 35, .06, .05); tambour(0, .3, .6); }
  if (s === "grogne") { bip(65, .9, "sawtooth", 48, .07); bip(98, .7, "sawtooth", 70, .04, .08); bip(52, 1.1, "square", 40, .03, .15); }
  if (s === "vent") bip(500, .8, "sine", 200, .02);
  if (s === "magie") [7, 9, 10, 11, 13].forEach((n, k) => lyre(GAMME[n], k * .07, .04, .8));
  if (s === "rune") { [0, 4, 7].forEach((n, k) => lyre(GAMME[n], k * .09, .05, 1)); choeur(N.D3, .5, .1, .025); }
  if (s === "chouette") { bip(520, .14, "sawtooth", 380, .05); bip(480, .2, "sawtooth", 340, .05, .22); }
  if (s === "cor") { cor(N.D3, 1.5, 0, .07); cor(N.A3, 1.1, .35, .05); tambour(0, .3, .8); }
  if (s === "glace") { bip(1800, .08, "square", 900, .03); bip(1200, .15, "sawtooth", 300, .03, .05); bip(600, .3, "triangle", 120, .04, .1); }
  if (s === "argent") { bip(2400, .12, "sine", 2300, .04); bip(3100, .18, "sine", 3000, .03, .06); }
  if (s === "pion") bip(260, .06, "triangle", 200, .05);
  if (s === "creuse") { bip(90 + Math.random() * 40, .08, "sawtooth", 60, .02); }
  if (s === "sabot") { bip(180, .05, "triangle", 120, .05); bip(240, .04, "square", 160, .015, .06); }
  if (s === "limace") bip(700 + Math.random() * 200, .12, "sine", 1100, .012);
  if (s === "vague") bip(300, .6, "sine", 120, .03);
  if (s === "neige") { bip(900, .12, "sine", 300, .035); bip(500, .2, "triangle", 150, .03, .04); }
  if (s === "glisse") bip(400, .5, "sine", 900, .025);
  if (s === "allume") lyre(GAMME[11], 0, .12, .9);
  if (s === "bravo") { choeur(N.D3, .8, 0, .05); choeur(N.A3, .8, 0, .04); cor(N.D4, .8, .15, .04); tambour(0, .35); tambour(.3, .25); }
  if (s === "perdu") { cor(N.A3, .6, 0, .05); cor(N.F3, .6, .55, .05); cor(N.D3, 1.4, 1.1, .06); tambour(1.1, .4, .8); }
  if (s === "victoire") { cor(N.D3, .45, 0, .06); cor(N.A3, .45, .45, .06); cor(N.D4, 1.1, .9, .07); tambour(0, .4); tambour(.45, .3); tambour(.9, .5); }
}

// ---------- Le bouton : 🔊 musique et sons → 🔉 sons seulement → 🔇 silence ----------
function majBoutonSon() {
  const b = $("btnSon"); if (!b) return;
  b.textContent = modeSon === "rien" ? "🔇" : "🔊";
  b.title = modeSon === "rien" ? "Silence (cliquer : remettre les sons)" : "Sons (cliquer : silence)";
}
$("btnSon").onclick = () => {
  modeSon = modeSon === "rien" ? "sons" : "rien";
  sonActif = modeSon !== "rien";
  try { localStorage.setItem("crapaudViking.son", modeSon); } catch (e) {}
  if (modeSon !== "tout") arreterAmbiance(); else if (!document.body.classList.contains("sans-nom")) lancerAmbiance();
  if (!sonActif) arreterMusique();
  majBoutonSon();
};
majBoutonSon();
addEventListener("pointerdown", () => { if (contexteAudio() && audio.state === "suspended") audio.resume(); });
addEventListener("keydown", () => { if (contexteAudio() && audio.state === "suspended") audio.resume(); }, { once: true });
