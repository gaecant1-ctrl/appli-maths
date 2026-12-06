// ============================================================
//  VITRINE : trois dieux d'après un visuel (Loki, Urd la Norne, Skadi et son loup blanc), dans le style du jeu
//  (monde de 240 × 180, dessiné au canevas, animé). Une page d'essai, hors du jeu.
// ============================================================
echelle = cv.width / L;
// ---------- le fond : nuit d'aurores, montagnes, sapins enneigés, et le grand frêne au centre ----------
function fond(t) {
  ctx.fillStyle = degrade(0, 120, "#070b1e", "#15193e", "#3a2c5e"); ctx.fillRect(0, 0, L, H);
  for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(230,235,255,${.4 + .5 * bruit(k + 3) * (.6 + .4 * Math.sin(t / 30 + k))})`; rond(bruit(k) * L, bruit(k + 1) * 70, .3 + bruit(k + 2) * .4); }
  aurore(t, 4, 56, 1.6);
  for (const [x, h, c] of [[20, 70, "#3c3f63"], [64, 54, "#34375a"], [170, 64, "#3c3f63"], [222, 76, "#34375a"]]) montagne(x, 118, 70, h, c, true);
  ctx.fillStyle = degrade(108, 180, "#2a3152", "#c9d3e2"); ctx.fillRect(0, 112, L, 68);
  for (let k = 0; k < 14; k++) sapin(4 + k * 18 + bruit(k) * 8, 118 + bruit(k + 1) * 4, 10 + bruit(k + 2) * 8, "#1a2b36", .7);
  // le grand frêne, Yggdrasil : un tronc noueux, des racines, de la mousse
  ctx.fillStyle = degrade(0, 150, "#2a2420", "#3a3028", "#241e1a");
  forme([[96, 150], [100, 110], [98, 70], [92, 30], [84, 0], [156, 0], [148, 30], [142, 70], [140, 110], [146, 150]], "#2f2822");
  for (const [x0, x1, y0] of [[96, 70, 140], [144, 176, 142], [100, 84, 150], [140, 158, 150]]) courbe([[x0, y0], [(x0 + x1) / 2, y0 + 4], [x1, y0 + 12]], "#2a231e", 5);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = .8; for (let k = 0; k < 9; k++) { const x = 102 + k * 4.4; courbe([[x, 0], [x + Math.sin(k) * 4, 50], [x - Math.sin(k + 1) * 3, 100], [x + 2, 145]], "rgba(0,0,0,.3)", .8); }
  ctx.fillStyle = "rgba(90,130,70,.45)"; for (let k = 0; k < 18; k++) ovale(100 + bruit(k + 50) * 42, 20 + bruit(k + 51) * 120, 2 + bruit(k) * 3, 1);
}
let t = 0;
// un clic sur l'image : bascule entre la scène et les gros plans des trois visages
let grosPlan = location.search.includes("visages");
cv.addEventListener("click", () => { grosPlan = !grosPlan; });
function scene() { fond(t); figUrd(t); figLoki(t); figSkadi(t); flocons(t, 30, .2); }
function image() {
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  if (!grosPlan) scene();
  else {
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, L, H);
    for (const [k, [cx, cy]] of [[46, 50], [120, 69], [190, 50]].entries()) {
      const x0 = 4 + k * 78, w = 76, z = 3.6;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 30, w, 120); ctx.clip();
      ctx.translate(x0 + w / 2, 90); ctx.scale(z, z); ctx.translate(-cx, -cy); scene(); ctx.restore();
      ctx.strokeStyle = "rgba(200,190,160,.5)"; ctx.lineWidth = .6; ctx.strokeRect(x0, 30, w, 120);
      texte(["Loki", "Urd", "Skadi"][k], x0 + w / 2, 160, { taille: 6, couleur: "#e8dcc0" });
    }
  }
  t++; requestAnimationFrame(image);
}
image();
