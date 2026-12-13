// NUSA — Lentera Danau · loop utama dan orkestrasi render
// Game mancing perahu lentera: lempar, baca gigitan, lawan ritme lari–istirahat.
"use strict";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
function update(dt) {
  if (G.frozen || G.mode === "paused" || G.mode === "shop") return;
  G.time += dt;
  G.hour = (G.hour + dt * 0.012) % 24; // hari berjalan pelan, spesies berganti
  if (G.messageT > 0) G.messageT -= dt;
  if (G.mode === "charging") {
    G.power += G.powerDir * dt * 0.85;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  } else if (G.mode === "casting") updateCasting(dt);
  else if (G.mode === "waiting") updateWaiting(dt);
  else if (G.mode === "bite") updateBite(dt);
  else if (G.mode === "fight") updateFight(dt);
  else if (G.mode === "caught") {
    G.catchCardT -= dt;
    if (G.catchCardT <= 0) { G.mode = "idle"; G.lastCatch = null; }
  }
  updateShadows(dt);
  updateFx(dt);
}
function lineTarget() {
  if (G.mode === "casting") return castArcPos();
  if ((G.mode === "waiting" || G.mode === "bite") && G.bobber)
    return { x: G.bobber.x, y: G.bobber.y - 18 + G.bobber.dip * 12 };
  if (G.mode === "fight" && G.fight && G.fight.mouth) return G.fight.mouth;
  if (G.mode === "caught") return { x: 452, y: 540 };
  return null;
}
function render() {
  const t = G.time;
  ctx.clearRect(0, 0, W, H);
  drawScenery(ctx);
  // Bayangan ikan di bawah permukaan (di atas air, di bawah perahu)
  for (const sh of G.shadows) drawFishShadow(ctx, sh, t);
  drawFx(ctx);
  const boatBob = drawBoat(ctx, t);
  drawAngler(ctx, t, boatBob);
  // Ikan pertarungan + senar tegang ke mulutnya
  let target = lineTarget();
  if (G.mode === "fight") {
    const mouth = drawFightFish(ctx, t);
    if (mouth) target = mouth;
  }
  drawRodAndLine(ctx, target, t);
  if (G.mode === "casting") {
    const p = castArcPos();
    ctx.fillStyle = "#d63a2c";
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 10, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = "#f4f1e8";
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 5, 7, 6, 0.4, 0, Math.PI); ctx.fill();
  }
  drawBobber(ctx, t);
  drawAimGuide(ctx, t);
  drawFx(ctx);
  // Antarmuka: HUD, buku hasil SELALU tampil, meter, kartu, toko
  drawHud(ctx);
  drawLedger(ctx);
  if (G.mode === "fight") drawFightMeters(ctx, t);
  if (G.mode === "caught" && G.lastCatch) drawCatchCard(ctx, t);
  if (G.mode !== "shop") drawHintBar(ctx);
  if (G.mode === "shop") {
    drawShop(ctx);
    if (G.shot === "catch" && G.lastCatch) drawCatchCard(ctx, t, 806, 356, 0.80);
    drawLedger(ctx); // buku tetap terbaca di samping toko
  }
  if (G.mode === "paused") drawPaused(ctx);
}
let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
function boot() {
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get("seed") || "1", 10);
  rng = makeRng(1000 + seed * 7919);
  const shot = params.get("shot");
  if (shot) {
    document.getElementById("cap").style.display = "none";
    canvas.style.position = "fixed"; canvas.style.inset = "0";
    canvas.style.width = "100vw"; canvas.style.height = "100vh";
    canvas.style.borderRadius = "0";
    setupShot(shot);
  } else {
    loadProgress();
    for (let i = 0; i < 4; i++) spawnShadow();
    say("Selamat datang di Dermaga Fajar — tahan klik untuk melempar!", 4.2);
  }
  bindInput(canvas);
  requestAnimationFrame(frame);
}
boot();
