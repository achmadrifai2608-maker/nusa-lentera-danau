// Lemparan, pelampung, bayangan ikan, dan momen gigitan
"use strict";
function castRange() { return 640 * gearNow("rod").cast; }
function beginCharge() {
  if (G.mode !== "idle") return;
  G.mode = "charging"; G.power = 0; G.powerDir = 1;
  audioCtx(); startAmbience();
}
function releaseCast() {
  if (G.mode !== "charging") return;
  const reach = 0.30 + G.power * 0.70;
  const tx = clamp(HAND.x + 190 + reach * castRange() * 0.62, 470, 985);
  const ty = clamp(G.aimY, WATER_Y + 42, 648);
  const tip = rodTipPos();
  G.castFrom = { x: tip.x, y: tip.y };
  G.castTo = { x: tx, y: ty };
  G.castT = 0; G.mode = "casting"; G.stats.casts++;
  Snd.cast();
}
function updateCasting(dt) {
  G.castT += dt / 0.85;
  if (G.castT >= 1) {
    G.bobber = { x: G.castTo.x, y: G.castTo.y, dip: 0 };
    G.mode = "waiting";
    G.biteTimer = rand(2.2, 5.5) / gearNow("lure").bite;
    G.nibble = 0;
    spawnSplash(G.castTo.x, G.castTo.y, 14, 0.7);
    spawnRipple(G.castTo.x, G.castTo.y, 46);
    Snd.plop();
    say("Pelampung mendarat… baca riaknya, jangan buru-buru.", 2.6);
  }
}
function castArcPos() {
  const t = clamp(G.castT, 0, 1);
  const x = lerp(G.castFrom.x, G.castTo.x, t);
  const y = lerp(G.castFrom.y, G.castTo.y, t) - Math.sin(t * Math.PI) * 190;
  return { x, y };
}
// Bayangan ikan berenang: mendekati pelampung saat menunggu
function spawnShadow() {
  const sp = rollSpecies();
  const fromLeft = rng() > 0.5;
  G.shadows.push({
    species: sp, x: fromLeft ? rand(430, 560) : rand(860, 990),
    y: rand(WATER_Y + 70, 640), dir: fromLeft ? 1 : -1,
    speed: rand(16, 42), len: rand(52, 110), phase: rand(0, 9),
    alpha: 0.30, curious: rng() > 0.45,
  });
}
function updateShadows(dt) {
  if (G.shadows.length < 5 && rng() < dt * 0.55) spawnShadow();
  for (const sh of G.shadows) {
    let vx = sh.dir * sh.speed;
    if (G.bobber && sh.curious && (G.mode === "waiting" || G.mode === "bite")) {
      const dx = G.bobber.x - sh.x, dy = (G.bobber.y + 26) - sh.y;
      const d = Math.hypot(dx, dy) || 1;
      const urgency = G.mode === "bite" ? 90 : 34;
      vx = dx / d * urgency;
      sh.y += dy / d * urgency * 0.55 * dt;
      sh.dir = dx >= 0 ? 1 : -1;
      if (d < 60) sh.alpha = Math.min(0.62, sh.alpha + dt * 0.5);
    }
    sh.x += vx * dt;
    sh.y += Math.sin(G.time * 1.7 + sh.phase) * 4 * dt;
    sh.y = clamp(sh.y, WATER_Y + 46, 656);
    if (sh.x < 400) sh.dir = 1;
    if (sh.x > 1000) sh.dir = -1;
  }
  G.shadows = G.shadows.filter(sh => sh.x > 360 && sh.x < 1040);
}
function updateWaiting(dt) {
  if (!G.bobber) return;
  G.biteTimer -= dt;
  // Colekan kecil sebelum gigitan sungguhan — jebakan bagi yang panik
  if (G.biteTimer < 1.15 && G.biteTimer > 0.55 && G.nibble === 0) {
    G.nibble = 1; G.bobber.dip = 0.45; Snd.nibble();
    spawnRipple(G.bobber.x, G.bobber.y, 30);
  }
  if (G.biteTimer <= 0) {
    G.mode = "bite";
    G.biteWindow = 0.95 / spotNow().diff;
    G.bobber.dip = 1;
    spawnRipple(G.bobber.x, G.bobber.y, 74);
    spawnRipple(G.bobber.x, G.bobber.y, 48);
    spawnSplash(G.bobber.x, G.bobber.y, 12, 0.8);
    Snd.bite();
    say("DIGIGIT! Klik / Space SEKARANG untuk menyentak!", 1.6);
  }
  G.bobber.dip = Math.max(0, G.bobber.dip - dt * 1.6);
}
function updateBite(dt) {
  G.biteWindow -= dt;
  if (G.bobber) G.bobber.dip = 1;
  if (G.biteWindow <= 0) {
    G.stats.escaped++;
    say("Terlambat… ikan melepas umpan dan pergi.", 2.8);
    resetToIdle();
  }
}
function tryHook() {
  if (G.mode === "bite") { startFight(); return true; }
  if (G.mode === "waiting") {
    G.stats.escaped++;
    say("Terlalu cepat! Colekan bukan gigitan — ikan kabur.", 2.8);
    spawnSplash(G.bobber.x, G.bobber.y, 10, 0.6);
    resetToIdle();
    return true;
  }
  return false;
}
function resetToIdle() {
  G.mode = "idle"; G.bobber = null; G.fight = null; G.power = 0;
}
function drawBobber(ctx, t) {
  if (!G.bobber) return;
  const b = G.bobber;
  const bobY = b.y + Math.sin(t * 2.4) * 2.4 + b.dip * 13;
  // Riak berkala
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.55 + i * 0.5) % 1;
    ctx.globalAlpha = 0.45 * (1 - ph);
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 4, 12 + ph * 44, 4 + ph * 13, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Badan pelampung merah-putih
  ctx.save(); ctx.translate(b.x, bobY); ctx.rotate(Math.sin(t * 2.4) * 0.14 + b.dip * 0.5);
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath(); ctx.ellipse(0, 2, 9, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#d63a2c";
  ctx.beginPath(); ctx.ellipse(0, -4, 9, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-1.6, -22, 3.2, 12);
  ctx.fillStyle = "#ffd23c"; ctx.beginPath(); ctx.arc(0, -23, 4, 0, 7); ctx.fill();
  ctx.restore();
  if (G.mode === "bite") drawBiteMarker(ctx, b.x, bobY - 52, t);
}
function drawBiteMarker(ctx, x, y, t) {
  const pulse = 1 + Math.sin(t * 16) * 0.14;
  ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse);
  ctx.fillStyle = "#ffd23c";
  ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7a2a00";
  ctx.font = "900 30px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("!", 0, 2);
  ctx.restore();
  // Cincin waktu gigitan menyusut
  const frac = clamp(G.biteWindow / (0.95 / spotNow().diff), 0, 1);
  ctx.strokeStyle = "#ff5a3c"; ctx.lineWidth = 4.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y, 28, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
}
function drawAimGuide(ctx, t) {
  if (G.mode !== "idle" && G.mode !== "charging") return;
  const reach = G.mode === "charging" ? 0.30 + G.power * 0.70 : 0.62;
  const tx = clamp(HAND.x + 190 + reach * castRange() * 0.62, 470, 985);
  const ty = clamp(G.aimY, WATER_Y + 42, 648);
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
  ctx.setLineDash([7, 8]); ctx.lineDashOffset = -t * 30;
  ctx.beginPath(); ctx.ellipse(tx, ty, 34, 11, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,210,60,0.9)";
  ctx.beginPath(); ctx.arc(tx, ty, 3.4, 0, 7); ctx.fill();
  if (G.mode === "charging") drawPowerMeter(ctx, tx, ty - 44);
}
function drawPowerMeter(ctx, x, y) {
  const w = 190, h = 17;
  ctx.fillStyle = "rgba(10,24,40,0.78)";
  roundRect(ctx, x - w / 2 - 5, y - 24, w + 10, h + 30, 9); ctx.fill();
  ctx.fillStyle = "#ffe9b0"; ctx.font = "700 12px Georgia, serif";
  ctx.textAlign = "center"; ctx.fillText("KEKUATAN LEMPARAN", x, y - 9);
  const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  grad.addColorStop(0, "#57c96e"); grad.addColorStop(0.62, "#ffd23c"); grad.addColorStop(1, "#ff5a3c");
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  roundRect(ctx, x - w / 2, y, w, h, 7); ctx.fill();
  ctx.fillStyle = grad;
  roundRect(ctx, x - w / 2, y, Math.max(10, w * G.power), h, 7); ctx.fill();
  // Zona emas jarak terbaik
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2 + w * 0.68, y - 2, w * 0.2, h + 4);
}
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// Partikel percikan & riak bersama
function spawnSplash(x, y, n, power) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      x: x + rand(-30, 30), y: y + rand(-4, 4), vx: rand(-80, 80) * power, vy: rand(-200, -55) * power,
      life: rand(0.35, 0.8), max: 0.8, r: rand(1.6, 4.2),
    });
  }
}
function spawnRipple(x, y, maxR) {
  G.ripples.push({ x, y, r: 8, maxR, alpha: 0.65 });
}
function updateFx(dt) {
  for (const p of G.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 560 * dt;
  }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const r of G.ripples) { r.r += dt * 86; r.alpha = 0.65 * (1 - r.r / r.maxR); }
  G.ripples = G.ripples.filter(r => r.r < r.maxR);
}
function drawFx(ctx) {
  for (const r of G.ripples) {
    ctx.strokeStyle = "rgba(255,255,255," + Math.max(0, r.alpha).toFixed(3) + ")";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y + 3, r.r, r.r * 0.30, 0, 0, 7); ctx.stroke();
  }
  for (const p of G.particles) {
    ctx.fillStyle = "rgba(235,248,255," + (0.9 * p.life / p.max).toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
}
