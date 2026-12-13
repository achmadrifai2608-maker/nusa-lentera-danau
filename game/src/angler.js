// Perahu lentera, pemancing bercaping, dan joran yang melengkung oleh beban
"use strict";
const ANGLER = { x: 296, y: 512 };           // titik duduk pemancing
const HAND = { x: 348, y: 468 };             // genggaman joran
function rodBendAmount() {
  if (G.mode === "fight" && G.fight) return 0.25 + G.fight.tension * 0.95;
  if (G.mode === "charging") return 0.15 + G.power * 0.55;
  if (G.mode === "casting") return 0.5 * (1 - G.castT);
  if (G.mode === "bite") return 0.45;
  return 0.12 + Math.sin(G.time * 1.4) * 0.02;
}
// Ujung joran: joran mengarah ke kanan-atas, melengkung ke arah beban
function rodTipPos() {
  const bend = rodBendAmount();
  const len = 262;
  const ang = -0.62 + bend * 0.42;
  return { x: HAND.x + Math.cos(ang) * len, y: HAND.y + Math.sin(ang) * len, bend, ang, len };
}
function drawBoat(ctx, t) {
  const bob = Math.sin(t * 1.25) * 3.2, tilt = Math.sin(t * 0.9) * 0.008;
  ctx.save(); ctx.translate(300, 588 + bob); ctx.rotate(tilt);
  // Bayangan & riak lambung
  ctx.fillStyle = "rgba(6,20,36,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 46, 215, 17, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 42 + i * 9, 200 + i * 26 + Math.sin(t * 2 + i) * 5, 9 + i * 4, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // Lambung kayu melengkung
  const hull = ctx.createLinearGradient(0, -26, 0, 48);
  hull.addColorStop(0, "#8a5a34"); hull.addColorStop(0.5, "#6b4226"); hull.addColorStop(1, "#452a18");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-212, -30);
  ctx.quadraticCurveTo(-196, 26, -110, 42);
  ctx.quadraticCurveTo(0, 56, 120, 40);
  ctx.quadraticCurveTo(198, 24, 216, -38);
  ctx.quadraticCurveTo(120, -14, 0, -12);
  ctx.quadraticCurveTo(-120, -14, -212, -30);
  ctx.closePath(); ctx.fill();
  // Papan lambung + garis cat
  ctx.strokeStyle = "rgba(40,22,10,0.55)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-198 + i * 8, -12 + i * 15);
    ctx.quadraticCurveTo(0, 8 + i * 15, 202 - i * 8, -16 + i * 15);
    ctx.stroke();
  }
  ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-212, -30);
  ctx.quadraticCurveTo(0, -8, 216, -38); ctx.stroke();
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-206, -20);
  ctx.quadraticCurveTo(0, 2, 208, -27); ctx.stroke();
  // Haluan menjulang berukir
  ctx.fillStyle = "#7a4c2a";
  ctx.beginPath();
  ctx.moveTo(196, -34); ctx.quadraticCurveTo(232, -78, 224, -104);
  ctx.quadraticCurveTo(208, -76, 186, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.arc(222, -100, 6, 0, 7); ctx.fill();
  // Dek + bangku + keranjang ikan
  ctx.fillStyle = "#a9763f"; ctx.fillRect(-150, -22, 300, 9);
  ctx.strokeStyle = "rgba(60,36,16,0.6)"; ctx.lineWidth = 1.4;
  for (let x = -140; x < 150; x += 36) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.lineTo(x, -13); ctx.stroke(); }
  ctx.fillStyle = "#5e3c20"; ctx.fillRect(-64, -40, 92, 18);
  // Keranjang anyaman berisi ikan (bertambah seiring tangkapan)
  ctx.save(); ctx.translate(-138, -24);
  const bg = ctx.createLinearGradient(0, -30, 0, 8);
  bg.addColorStop(0, "#c49a58"); bg.addColorStop(1, "#8a652f");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(-34, -26); ctx.lineTo(34, -26); ctx.lineTo(26, 8); ctx.lineTo(-26, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(80,54,20,0.65)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-33 + i * 2, -18 + i * 8); ctx.lineTo(33 - i * 2, -18 + i * 8); ctx.stroke(); }
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 13, -26); ctx.lineTo(i * 10, 8); ctx.stroke(); }
  const shown = Math.min(3, G.catches.length);
  for (let i = 0; i < shown; i++) {
    const c = G.catches[G.catches.length - 1 - i];
    drawFish(ctx, c.species, -12 + i * 13, -30 - (i % 2) * 5, 52, -0.5 + i * 0.34, i === 1, {});
  }
  ctx.restore();
  // Tiang lentera di buritan
  ctx.strokeStyle = "#4c3018"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-188, -26); ctx.quadraticCurveTo(-196, -110, -172, -148); ctx.stroke();
  drawLantern(ctx, -168, -138, t);
  ctx.restore();
  return bob;
}
function drawLantern(ctx, x, y, t) {
  const night = spotNow().night;
  const flick = 0.85 + Math.sin(t * 11) * 0.07 + Math.sin(t * 23.7) * 0.05;
  const glowR = (86 + night * 130) * flick;
  const gr = ctx.createRadialGradient(x, y, 2, x, y, glowR);
  gr.addColorStop(0, "rgba(255,196,92," + (0.55 + night * 0.35).toFixed(3) + ")");
  gr.addColorStop(0.4, "rgba(255,160,60," + (0.20 + night * 0.18).toFixed(3) + ")");
  gr.addColorStop(1, "rgba(255,140,40,0)");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, glowR, 0, 7); ctx.fill();
  // Badan lentera kertas
  ctx.fillStyle = "#ffdf9e";
  ctx.beginPath(); ctx.ellipse(x, y, 17, 21, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(190,110,40,0.8)"; ctx.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(i) * 6 + 3, 21, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = "#8a4a1e";
  ctx.fillRect(x - 9, y - 26, 18, 6); ctx.fillRect(x - 9, y + 20, 18, 6);
  ctx.fillStyle = "#fff6d8";
  ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 10 * flick, 0, 0, 7); ctx.fill();
  // Pantulan lentera di air
  ctx.fillStyle = "rgba(255,180,80," + (0.16 + night * 0.3).toFixed(3) + ")";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(t * 3 + i * 2) * 6, 668 + i * 8, 22 - i * 2, 2, 0, 0, 7);
    ctx.fill();
  }
}
function drawAngler(ctx, t, boatBob) {
  const bob = boatBob || 0;
  const lean = G.mode === "fight" && G.fight ? -G.fight.tension * 9
    : G.mode === "charging" ? -G.power * 7 : Math.sin(t * 1.25) * 1.6;
  ctx.save(); ctx.translate(ANGLER.x + lean, ANGLER.y + bob * 0.8);
  // Kaki bersila di bangku
  ctx.fillStyle = "#33506b";
  ctx.beginPath(); ctx.ellipse(-6, 38, 46, 15, -0.08, 0, 7); ctx.fill();
  ctx.fillStyle = "#28425a";
  ctx.beginPath(); ctx.ellipse(16, 44, 38, 12, 0.12, 0, 7); ctx.fill();
  ctx.fillStyle = "#c98a5e"; // kaki telanjang
  ctx.beginPath(); ctx.ellipse(48, 46, 11, 6, 0.3, 0, 7); ctx.fill();
  // Badan: rompi hijau di atas kaos krem
  const torso = ctx.createLinearGradient(-20, -52, 26, 40);
  torso.addColorStop(0, "#e8dcc0"); torso.addColorStop(1, "#c9b48c");
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-24, 40); ctx.quadraticCurveTo(-30, -18, -12, -46);
  ctx.quadraticCurveTo(8, -58, 24, -44);
  ctx.quadraticCurveTo(34, -6, 26, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3e6e4e"; // rompi
  ctx.beginPath();
  ctx.moveTo(-24, 40); ctx.quadraticCurveTo(-30, -18, -12, -46);
  ctx.quadraticCurveTo(-2, -52, 2, -40); ctx.quadraticCurveTo(-4, 6, -2, 40);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, 40); ctx.quadraticCurveTo(34, -6, 24, -44);
  ctx.quadraticCurveTo(16, -50, 12, -38); ctx.quadraticCurveTo(16, 4, 14, 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d9a441"; // kancing & saku rompi
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(6, -24 + i * 20, 2.6, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(20,40,26,0.7)"; ctx.lineWidth = 1.6;
  ctx.strokeRect(-20, 12, 15, 13); ctx.strokeRect(15, 12, 13, 13);
  // Syal merah
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath(); ctx.ellipse(4, -46, 17, 7, 0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, -42); ctx.quadraticCurveTo(-20, -18, -13, 2);
  ctx.lineTo(-2, -2); ctx.quadraticCurveTo(-6, -22, 2, -40); ctx.closePath(); ctx.fill();
  // Lengan menuju genggaman joran (dua tangan)
  const hx = HAND.x - ANGLER.x - lean, hy = HAND.y - ANGLER.y - bob * 0.8;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e0d0ac"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(18, -36); ctx.quadraticCurveTo(38, -22, hx - 14, hy + 8); ctx.stroke();
  ctx.strokeStyle = "#d4c096"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(10, -30); ctx.quadraticCurveTo(30, -8, hx - 30, hy + 22); ctx.stroke();
  ctx.fillStyle = "#c98a5e";
  ctx.beginPath(); ctx.arc(hx - 12, hy + 7, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(hx - 29, hy + 21, 7.4, 0, 7); ctx.fill();
  // Kepala + wajah
  ctx.fillStyle = "#d69a68";
  ctx.beginPath(); ctx.arc(4, -66, 19, 0, 7); ctx.fill();
  ctx.fillStyle = "#c98a5e";
  ctx.beginPath(); ctx.arc(-13, -64, 5.4, 0, 7); ctx.fill(); // telinga
  ctx.fillStyle = "#241a12"; // mata fokus ke air
  ctx.beginPath(); ctx.arc(14, -68, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(9, -75); ctx.quadraticCurveTo(15, -77, 19, -74); ctx.stroke(); // alis
  ctx.strokeStyle = "#9a6238"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(20, -62); ctx.quadraticCurveTo(23, -58, 19, -56); ctx.stroke(); // hidung
  const mouthOpen = G.mode === "fight" && G.fight && G.fight.tension > 0.72;
  ctx.strokeStyle = "#7a3c2a"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (mouthOpen) ctx.arc(15, -50, 4, 0, 7);
  else { ctx.moveTo(10, -50); ctx.quadraticCurveTo(16, -47, 21, -50); }
  ctx.stroke();
  // Caping anyaman lebar
  const cap = ctx.createLinearGradient(-44, -92, 52, -78);
  cap.addColorStop(0, "#d9b878"); cap.addColorStop(0.55, "#c49a58"); cap.addColorStop(1, "#9a743c");
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.moveTo(-50, -76); ctx.quadraticCurveTo(2, -112, 56, -72);
  ctx.quadraticCurveTo(4, -62, -50, -76); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(110,78,34,0.75)"; ctx.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(3, -98);
    ctx.quadraticCurveTo(3 + i * 9, -84, 3 + i * 15, -71); ctx.stroke();
  }
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-46, -75); ctx.quadraticCurveTo(4, -64, 52, -71); ctx.stroke();
  ctx.restore();
}
function drawRodAndLine(ctx, target, t) {
  const tip = rodTipPos(), bend = tip.bend;
  // Joran: kurva kuadratik dari genggaman, kontrol menyimpang oleh beban
  const baseAng = -0.62, len = tip.len;
  const ctrl = {
    x: HAND.x + Math.cos(baseAng + bend * 0.10) * len * 0.55,
    y: HAND.y + Math.sin(baseAng + bend * 0.10) * len * 0.55,
  };
  const rodCols = ["#b98d4f", "#a9763f", "#4c3a28", "#d9a441"];
  ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) {
    const t0 = s / 3, t1 = (s + 1) / 3;
    const pt = tt => ({
      x: (1 - tt) * (1 - tt) * (HAND.x - 26) + 2 * (1 - tt) * tt * ctrl.x + tt * tt * tip.x,
      y: (1 - tt) * (1 - tt) * (HAND.y + 16) + 2 * (1 - tt) * tt * ctrl.y + tt * tt * tip.y,
    });
    const a = pt(t0), b = pt(t1);
    ctx.strokeStyle = rodCols[G.gear.rod]; ctx.lineWidth = 6.5 - s * 1.9;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    const m = pt((t0 + t1) / 2); ctx.quadraticCurveTo(m.x, m.y, b.x, b.y); ctx.stroke();
    // Cincin pemandu senar
    ctx.strokeStyle = "#e8e2d2"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, b.y + 4, 3.4 - s * 0.5, 0, 7); ctx.stroke();
  }
  // Gulungan (reel) berputar saat menggulung
  ctx.save(); ctx.translate(HAND.x - 6, HAND.y + 20);
  ctx.fillStyle = "#37424e"; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#d9a441"; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, 7); ctx.fill();
  const spin = G.reelHeld ? t * 22 : t * 1.2;
  ctx.strokeStyle = "#26303a"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(spin) * 16, Math.sin(spin) * 16); ctx.stroke();
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath(); ctx.arc(Math.cos(spin) * 17, Math.sin(spin) * 17, 4, 0, 7); ctx.fill();
  ctx.restore();
  // Senar ke target: kendur melengkung, tegang lurus & memerah
  if (!target) return;
  const tension = G.mode === "fight" && G.fight ? G.fight.tension : 0.15;
  const sag = (1 - tension) * 46;
  const vib = tension > 0.55 ? Math.sin(t * 46) * (tension - 0.5) * 5 : 0;
  const midX = (tip.x + target.x) / 2 + vib, midY = (tip.y + target.y) / 2 + sag;
  const danger = clamp((tension - 0.62) / 0.38, 0, 1);
  ctx.strokeStyle = danger > 0
    ? "rgba(" + Math.round(lerp(240, 255, danger)) + "," + Math.round(lerp(244, 70, danger)) + ",80,0.95)"
    : "rgba(245,248,250,0.88)";
  ctx.lineWidth = 1.4 + tension * 1.3;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y); ctx.stroke();
  if (tension > 0.6) { // kilau getaran senar tegang
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY - 3, target.x, target.y); ctx.stroke();
  }
}
