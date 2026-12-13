// Melukis ikan per spesies: siluet, sirip, pola sisik/loreng, kumis, cahaya
"use strict";
// Ikan digambar menghadap kanan, berpusat di (0,0), panjang = len piksel.
function fishBodyPath(ctx, sp, len) {
  const L = len / 2;
  let hgt;
  if (sp.shape === "deep") hgt = len * 0.30;
  else if (sp.shape === "knife") hgt = len * 0.17;
  else if (sp.shape === "eel") hgt = len * 0.135;
  else hgt = len * 0.20;
  ctx.beginPath();
  if (sp.shape === "eel") {
    ctx.moveTo(L, 0);
    ctx.bezierCurveTo(L * 0.5, -hgt * 1.15, -L * 0.2, -hgt * 0.7, -L, hgt * 0.25);
    ctx.bezierCurveTo(-L * 0.2, hgt * 0.95, L * 0.5, hgt * 1.05, L, 0);
  } else if (sp.shape === "knife") {
    ctx.moveTo(L, -hgt * 0.25);
    ctx.bezierCurveTo(L * 0.45, -hgt * 1.25, -L * 0.55, -hgt * 0.95, -L, hgt * 0.55);
    ctx.bezierCurveTo(-L * 0.3, hgt * 1.5, L * 0.55, hgt * 1.15, L, -hgt * 0.25);
  } else {
    ctx.moveTo(L, 0);
    ctx.bezierCurveTo(L * 0.55, -hgt * 1.18, -L * 0.25, -hgt * 1.05, -L * 0.86, -hgt * 0.18);
    ctx.bezierCurveTo(-L * 0.25, hgt * 1.02, L * 0.55, hgt * 1.08, L, 0);
  }
  ctx.closePath();
  return hgt;
}
function drawFish(ctx, sp, x, y, len, angle, flip, opts) {
  opts = opts || {};
  const wig = opts.wiggle || 0;         // -1..1 kibasan ekor
  const alpha = opts.alpha == null ? 1 : opts.alpha;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle || 0);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const L = len / 2;
  if (sp.pattern === "glow" || opts.glow) {
    const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    gr.addColorStop(0, "rgba(110,240,255,0.8)"); gr.addColorStop(0.55, "rgba(110,240,255,0.28)");
    gr.addColorStop(1, "rgba(110,240,255,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, len * 0.85, 0, 7); ctx.fill();
  }
  // Ekor berkibas
  const tailSwing = wig * len * 0.16;
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.shape === "eel") {
    ctx.moveTo(-L * 0.8, 0);
    ctx.quadraticCurveTo(-L * 1.12, tailSwing - len * 0.05, -L * 1.18, tailSwing);
    ctx.quadraticCurveTo(-L * 1.12, tailSwing + len * 0.05, -L * 0.8, len * 0.02);
  } else {
    const tw = sp.shape === "deep" ? 0.185 : 0.155;
    ctx.moveTo(-L * 0.80, 0);
    ctx.quadraticCurveTo(-L * 1.10, -len * tw + tailSwing, -L * 1.24, -len * (tw + 0.035) + tailSwing);
    ctx.quadraticCurveTo(-L * 1.02, tailSwing * 0.6, -L * 1.24, len * (tw + 0.035) + tailSwing);
    ctx.quadraticCurveTo(-L * 1.10, len * tw + tailSwing, -L * 0.80, 0);
  }
  ctx.closePath(); ctx.fill();
  // Sirip punggung
  const hgtGuess = sp.shape === "deep" ? len * 0.30 : len * 0.20;
  ctx.beginPath();
  ctx.moveTo(L * 0.28, -hgtGuess * 0.92);
  ctx.quadraticCurveTo(-L * 0.05, -hgtGuess * (sp.shape === "eel" ? 1.12 : 1.36), -L * 0.55, -hgtGuess * 0.78);
  ctx.quadraticCurveTo(-L * 0.1, -hgtGuess * 0.72, L * 0.28, -hgtGuess * 0.92);
  ctx.fillStyle = sp.fin; ctx.globalAlpha = alpha * 0.92; ctx.fill(); ctx.globalAlpha = alpha;
  // Badan bergradien punggung gelap -> perut terang
  const hgt = fishBodyPath(ctx, sp, len);
  const grad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad; ctx.fill();
  // Pola di dalam badan (terpotong siluet)
  ctx.save(); fishBodyPath(ctx, sp, len); ctx.clip();
  if (sp.pattern === "stripes") {
    ctx.fillStyle = sp.accent; ctx.globalAlpha = alpha * 0.5;
    for (let i = 0; i < 6; i++) {
      const bx = L * 0.55 - i * len * 0.17;
      ctx.beginPath();
      ctx.moveTo(bx, -hgt * 1.2);
      ctx.quadraticCurveTo(bx - len * 0.07, 0, bx, hgt * 1.2);
      ctx.lineTo(bx - len * 0.055, hgt * 1.2);
      ctx.quadraticCurveTo(bx - len * 0.12, 0, bx - len * 0.055, -hgt * 1.2);
      ctx.fill();
    }
  } else if (sp.pattern === "spots") {
    ctx.fillStyle = sp.accent; ctx.globalAlpha = alpha * 0.55;
    const r2 = makeRng(sp.id.length * 977 + 13);
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc((r2() - 0.5) * len * 0.92, (r2() - 0.5) * hgt * 1.5, len * (0.014 + r2() * 0.03), 0, 7);
      ctx.fill();
    }
  } else if (sp.pattern === "scales" || sp.pattern === "glow") {
    ctx.strokeStyle = sp.accent; ctx.lineWidth = Math.max(1, len * 0.008);
    ctx.globalAlpha = alpha * (sp.pattern === "glow" ? 0.5 : 0.6);
    const rows = sp.pattern === "glow" ? 3 : 5, cols = Math.max(6, Math.floor(len / 16));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const sx = L * 0.62 - c * (len * 0.78 / cols) + (r % 2) * len * 0.03;
      const sy = -hgt * 0.72 + r * (hgt * 1.44 / (rows - 1));
      ctx.beginPath(); ctx.arc(sx, sy, len * 0.052, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke();
    }
    if (sp.pattern === "glow") { // titik cahaya sepanjang sisi
      ctx.fillStyle = "#aef7ff";
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.arc(L * 0.6 - i * len * 0.14, Math.sin(i * 1.3) * hgt * 0.3, len * 0.02, 0, 7); ctx.fill();
      }
    }
  }
  // Kilau punggung
  const sheen = ctx.createLinearGradient(0, -hgt, 0, hgt * 0.2);
  sheen.addColorStop(0, "rgba(255,255,255,0.5)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.globalAlpha = alpha * 0.55;
  ctx.fillRect(-L, -hgt * 1.2, len, hgt * 1.4);
  ctx.restore();
  // Insang
  ctx.strokeStyle = "rgba(20,30,40,0.45)"; ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath(); ctx.arc(L * 0.52, 0, hgt * 0.78, -1.15, 1.15); ctx.stroke();
  // Sirip dada
  ctx.fillStyle = sp.fin; ctx.globalAlpha = alpha * 0.95;
  ctx.beginPath();
  ctx.moveTo(L * 0.42, hgt * 0.28);
  ctx.quadraticCurveTo(L * 0.1, hgt * 0.95 + wig * 6, -L * 0.05, hgt * 0.72);
  ctx.quadraticCurveTo(L * 0.18, hgt * 0.35, L * 0.42, hgt * 0.28);
  ctx.fill(); ctx.globalAlpha = alpha;
  // Kumis lele / arwana
  if (sp.whiskers) {
    ctx.strokeStyle = sp.accent; ctx.lineWidth = Math.max(1.2, len * 0.011); ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.94, hgt * 0.12 * s);
      ctx.quadraticCurveTo(L * 1.3, hgt * 0.55 * s, L * 1.05, hgt * 1.25 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L * 0.9, hgt * 0.3 * s);
      ctx.quadraticCurveTo(L * 1.18, hgt * 0.8 * s, L * 0.85, hgt * 1.5 * s); ctx.stroke();
    }
  }
  // Mulut + mata
  ctx.strokeStyle = "rgba(20,30,40,0.6)"; ctx.lineWidth = Math.max(1.2, len * 0.01);
  ctx.beginPath(); ctx.arc(L * 0.97, hgt * 0.08, len * 0.035, 0.4, 2.4); ctx.stroke();
  const eyeR = Math.max(1.8, len * 0.021);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(L * 0.72, -hgt * 0.34, eyeR * 1.25, 0, 7); ctx.fill();
  ctx.fillStyle = "#14202c"; ctx.beginPath(); ctx.arc(L * 0.74, -hgt * 0.34, eyeR * 0.72, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(L * 0.77, -hgt * 0.42, eyeR * 0.3, 0, 7); ctx.fill();
  ctx.restore();
}
// Bayangan ikan di bawah permukaan (siluet gelap bergoyang)
function drawFishShadow(ctx, sh, t) {
  const sp = sh.species;
  const wig = Math.sin(t * 6 + sh.phase) * 0.8;
  drawFish(ctx, sp, sh.x, sh.y, sh.len, sh.dir > 0 ? 0.04 : Math.PI - 0.04, false,
    { wiggle: wig, alpha: sh.alpha });
}
