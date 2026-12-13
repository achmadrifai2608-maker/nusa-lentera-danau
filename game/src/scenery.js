// Pemandangan painterly: langit berlapis, gunung berkabut, air berkilau
"use strict";
function ridgePath(ctx, baseY, amp, seed, jag) {
  const r = makeRng(seed);
  ctx.beginPath(); ctx.moveTo(-20, H);
  let x = -20, y = baseY;
  ctx.lineTo(x, y);
  while (x < W + 40) {
    const step = 60 + r() * 130;
    const ny = baseY - r() * amp + (r() - 0.5) * (jag || 18);
    ctx.quadraticCurveTo(x + step / 2, Math.min(y, ny) - r() * amp * 0.35, x + step, ny);
    x += step; y = ny;
  }
  ctx.lineTo(W + 20, H); ctx.closePath();
}
function drawSky(ctx, spot, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y + 30);
  g.addColorStop(0, spot.sky[0]); g.addColorStop(0.45, spot.sky[1]);
  g.addColorStop(0.78, spot.sky[2]); g.addColorStop(1, spot.sky[3]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y + 2);
  // Bintang malam
  if (spot.night > 0.3) {
    const r = makeRng(4242);
    for (let i = 0; i < 130; i++) {
      const sx = r() * W, sy = r() * 300, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.fillStyle = "rgba(255,255,255," + (0.75 * spot.night * tw).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(sx, sy, r() * 1.5 + 0.4, 0, 7); ctx.fill();
    }
  }
  // Halo matahari / bulan
  const halo = ctx.createRadialGradient(spot.sunX, spot.sunY, 8, spot.sunX, spot.sunY, 340);
  halo.addColorStop(0, spot.glow + "0.85)"); halo.addColorStop(0.25, spot.glow + "0.38)");
  halo.addColorStop(1, spot.glow + "0)");
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, WATER_Y + 2);
  // Cakram matahari/bulan + kawah bulan
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(spot.sunX, spot.sunY, spot.night > 0.5 ? 34 : 44, 0, 7); ctx.fill();
  if (spot.night > 0.5) {
    ctx.fillStyle = "rgba(180,185,170,0.55)";
    for (const [cx, cy, cr] of [[-10, -6, 7], [12, 8, 5], [4, -14, 4], [-16, 12, 4]]) {
      ctx.beginPath(); ctx.arc(spot.sunX + cx, spot.sunY + cy, cr, 0, 7); ctx.fill();
    }
  }
  // Awan berlapis lembut
  const r = makeRng(777 + G.spot * 31);
  for (let i = 0; i < 9; i++) {
    const cx = ((r() * 1400 + t * (4 + i)) % 1450) - 90;
    const cy = 46 + r() * 190, cw = 120 + r() * 230;
    const warm = spot.night > 0.5 ? "rgba(70,90,140," : (G.spot === 1 ? "rgba(255,170,140," : "rgba(255,240,220,");
    for (let p = 0; p < 5; p++) {
      const px = cx + (p - 2) * cw * 0.24, py = cy + Math.sin(p * 2.1 + i) * 7;
      const pr = cw * (0.20 - Math.abs(p - 2) * 0.028);
      const cg = ctx.createRadialGradient(px, py, 2, px, py, pr);
      cg.addColorStop(0, warm + "0.5)"); cg.addColorStop(1, warm + "0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
    }
  }
  // Burung jauh
  if (spot.night < 0.6) {
    ctx.strokeStyle = "rgba(30,45,70,0.75)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 263 + t * 22) % 1350) - 40, by = 92 + i * 26 + Math.sin(t * 2 + i * 2) * 5;
      const flap = Math.sin(t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap); ctx.stroke();
    }
  }
}
function drawMountains(ctx, spot, t) {
  // Gunung berapi besar di kiri-tengah
  const vx = 430, vy = WATER_Y + 4, peakY = 128;
  const vg = ctx.createLinearGradient(0, peakY, 0, vy);
  vg.addColorStop(0, spot.far); vg.addColorStop(1, spot.mid);
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.moveTo(vx - 360, vy);
  ctx.quadraticCurveTo(vx - 170, peakY + 90, vx - 38, peakY + 8);
  ctx.quadraticCurveTo(vx, peakY - 14, vx + 40, peakY + 10);
  ctx.quadraticCurveTo(vx + 190, peakY + 110, vx + 380, vy);
  ctx.closePath(); ctx.fill();
  // Sisi terang menghadap matahari
  ctx.fillStyle = spot.glow + "0.20)";
  ctx.beginPath();
  ctx.moveTo(vx, peakY - 12);
  ctx.quadraticCurveTo(vx + 190, peakY + 110, vx + 380, vy);
  ctx.lineTo(vx + 90, vy);
  ctx.quadraticCurveTo(vx + 60, peakY + 120, vx, peakY - 12);
  ctx.fill();
  // Alur-alur lereng gunung (tekstur painterly)
  ctx.strokeStyle = "rgba(12,26,44,0.15)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  const gr2 = makeRng(2468);
  for (let i = 0; i < 16; i++) {
    const gx = vx - 300 + gr2() * 600;
    const topY = peakY + 30 + Math.abs(gx - vx) * 0.52;
    ctx.beginPath(); ctx.moveTo(gx, topY);
    ctx.quadraticCurveTo(gx + (gr2() - 0.5) * 44, (topY + vy) / 2, gx + (gr2() - 0.5) * 70, vy - 6);
    ctx.stroke();
  }
  ctx.strokeStyle = spot.glow + "0.16)"; ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const gx = vx + 30 + gr2() * 280;
    const topY = peakY + 40 + Math.abs(gx - vx) * 0.5;
    ctx.beginPath(); ctx.moveTo(gx, topY);
    ctx.quadraticCurveTo(gx + 16, (topY + vy) / 2, gx + 30, vy - 8);
    ctx.stroke();
  }
  // Kepulan asap kawah
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.05 + i / 6) % 1;
    const sx = vx + ph * 90 + Math.sin(ph * 9 + i) * 8, sy = peakY - 18 - ph * 74;
    const sr = 10 + ph * 30;
    const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    sg.addColorStop(0, "rgba(240,240,245," + (0.34 * (1 - ph)).toFixed(3) + ")");
    sg.addColorStop(1, "rgba(240,240,245,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
  }
  // Punggungan berlapis + kabut di antaranya
  const layers = [
    { y: 356, amp: 74, col: spot.far, seed: 101, mist: 0.30 },
    { y: 388, amp: 58, col: spot.mid, seed: 202, mist: 0.22 },
    { y: 412, amp: 40, col: spot.near, seed: 303, mist: 0.13 },
  ];
  for (const L of layers) {
    ctx.fillStyle = L.col; ridgePath(ctx, L.y, L.amp, L.seed + G.spot * 7, 22); ctx.fill();
    // Bintik hutan di lereng
    const tr = makeRng(L.seed * 3 + 5);
    ctx.fillStyle = "rgba(8,22,18,0.30)";
    for (let i = 0; i < 150; i++) {
      const tx = tr() * W, ty = L.y - tr() * L.amp * 0.55 + tr() * 16;
      ctx.beginPath(); ctx.arc(tx, ty, 1.6 + tr() * 3.2, 0, 7); ctx.fill();
    }
    ctx.fillStyle = spot.glow + "0.10)";
    for (let i = 0; i < 60; i++) {
      const tx = tr() * W, ty = L.y - tr() * L.amp * 0.5;
      ctx.beginPath(); ctx.arc(tx, ty, 1.2 + tr() * 2.4, 0, 7); ctx.fill();
    }
    const mg = ctx.createLinearGradient(0, L.y - 26, 0, L.y + 30);
    mg.addColorStop(0, spot.mist + "0)"); mg.addColorStop(0.55, spot.mist + L.mist + ")");
    mg.addColorStop(1, spot.mist + "0)");
    ctx.fillStyle = mg; ctx.fillRect(0, L.y - 26, W, 58);
  }
  // Garis pohon gelap di tepi air
  ctx.fillStyle = spot.near;
  const r = makeRng(909 + G.spot * 13);
  for (let x = -10; x < W; x += 14) {
    const th = 12 + r() * 26, tw2 = 9 + r() * 12;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 6); ctx.lineTo(x + tw2 / 2, WATER_Y + 6 - th); ctx.lineTo(x + tw2, WATER_Y + 6);
    ctx.closePath(); ctx.fill();
  }
}
function drawWater(ctx, spot, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, spot.water[0]); g.addColorStop(0.35, spot.water[1]); g.addColorStop(1, spot.water[2]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Jalur pantulan matahari/bulan
  const r = makeRng(5150);
  for (let i = 0; i < 90; i++) {
    const yy = WATER_Y + 6 + Math.pow(r(), 1.5) * (H - WATER_Y - 16);
    const spread = 26 + (yy - WATER_Y) * 0.55;
    const xx = spot.sunX + (r() - 0.5) * 2 * spread + Math.sin(t * 2.2 + i * 1.7) * 7;
    const len = 14 + r() * 52 * (0.4 + (yy - WATER_Y) / (H - WATER_Y));
    const a = 0.10 + 0.5 * Math.abs(Math.sin(t * 2.6 + i * 2.3)) * (1 - (yy - WATER_Y) / (H - WATER_Y) * 0.6);
    ctx.fillStyle = spot.glow + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(xx, yy, len / 2, 1.6 + r() * 1.8, 0, 0, 7); ctx.fill();
  }
  // Kilau riak umum
  for (let i = 0; i < 130; i++) {
    const yy = WATER_Y + 8 + r() * (H - WATER_Y - 20);
    const xx = r() * W + Math.sin(t * 1.6 + i) * 5;
    const a = 0.05 + 0.16 * Math.abs(Math.sin(t * 1.9 + i * 3.1));
    ctx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.ellipse(xx, yy, 6 + r() * 26, 1.3, 0, 0, 7); ctx.fill();
  }
  // Gelombang lembut berlapis
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const yy = WATER_Y + 22 + row * 40;
    ctx.strokeStyle = "rgba(255,255,255," + (0.10 - row * 0.008).toFixed(3) + ")";
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const y2 = yy + Math.sin(x * 0.016 + t * 1.5 + row * 1.8) * 3.2;
      if (x === 0) ctx.moveTo(x, y2); else ctx.lineTo(x, y2);
    }
    ctx.stroke();
  }
  // Bayangan gunung di air
  ctx.fillStyle = "rgba(10,25,45,0.16)";
  ctx.beginPath();
  ctx.moveTo(120, WATER_Y); ctx.lineTo(430, WATER_Y + 150); ctx.lineTo(760, WATER_Y);
  ctx.closePath(); ctx.fill();
}
function drawShorePlants(ctx, spot, t) {
  // Ilalang & bakau di tepi kiri/kanan (tidak menutupi tengah air)
  const r = makeRng(606 + G.spot * 17);
  const reedCol = spot.night > 0.5 ? "#123524" : (G.spot === 1 ? "#3d4a2e" : "#2e5a3c");
  for (const side of [0, 1]) {
    for (let i = 0; i < 46; i++) {
      const bx = side === 0 ? r() * 120 - 14 : W - r() * 60 + 8;
      const bh = 70 + r() * 130, sway = Math.sin(t * 1.3 + i * 1.9 + side * 4) * 7;
      ctx.strokeStyle = reedCol; ctx.lineWidth = 2.4 + r() * 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bx, H - 6);
      ctx.quadraticCurveTo(bx + sway * 0.4, H - bh * 0.6, bx + sway, H - bh); ctx.stroke();
      if (r() > 0.62) { // bulir ilalang
        ctx.fillStyle = spot.night > 0.5 ? "#5a4a30" : "#c9a86a";
        ctx.beginPath(); ctx.ellipse(bx + sway, H - bh - 8, 3.4, 13, sway * 0.02, 0, 7); ctx.fill();
      }
    }
  }
  if (G.spot === 1) { // akar bakau melengkung di kanan
    ctx.strokeStyle = "#2c2118"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const ax = 1150 + i * 24;
      ctx.beginPath(); ctx.moveTo(ax, 470 + i * 6);
      ctx.quadraticCurveTo(ax - 46, 560, ax - 30, 660); ctx.stroke();
    }
    ctx.fillStyle = "#24382a";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(1180 + (i % 3) * 44, 400 + Math.floor(i / 3) * 44, 52, 0, 7); ctx.fill();
    }
  }
  // Teratai + bunga
  const pads = [[210, 640, 34], [300, 676, 26], [880, 668, 30], [960, 628, 22], [150, 596, 20], [760, 690, 24]];
  for (const [px, py, pr] of pads) {
    const bob = Math.sin(t * 1.6 + px) * 2;
    ctx.fillStyle = spot.night > 0.5 ? "#17402e" : "#2e7d4f";
    ctx.beginPath(); ctx.ellipse(px, py + bob, pr, pr * 0.34, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(px, py + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(px, py + bob, pr * 0.72, pr * 0.22, 0, 0.3, Math.PI * 1.4); ctx.stroke();
  }
  for (const [fx, fy] of [[300, 664], [880, 656]]) {
    const bob = Math.sin(t * 1.6 + fx) * 2;
    for (let p = -2; p <= 2; p++) {
      ctx.fillStyle = p === 0 ? "#ffd9ec" : "#f2a8cc";
      ctx.beginPath();
      ctx.ellipse(fx + p * 7, fy + bob - Math.abs(p) * -2 - 6, 6.5, 12 - Math.abs(p) * 2, p * 0.42, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(fx, fy + bob - 4, 4, 0, 7); ctx.fill();
  }
}
function drawFireflies(ctx, spot, t) {
  if (spot.night < 0.2) return;
  const r = makeRng(31337);
  for (let i = 0; i < 42; i++) {
    const fx = r() * W, fy = 380 + r() * 300;
    const x = fx + Math.sin(t * 0.7 + i * 2.4) * 26, y = fy + Math.cos(t * 0.9 + i * 1.7) * 16;
    const a = spot.night * Math.pow(Math.max(0, Math.sin(t * 2 + i * 2.9)), 2);
    if (a < 0.03) continue;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, 13);
    gr.addColorStop(0, "rgba(255,240,160," + (0.9 * a).toFixed(3) + ")");
    gr.addColorStop(1, "rgba(255,240,160,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,250,200," + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
  }
}
function drawScenery(ctx) {
  const spot = spotNow(), t = G.time;
  drawSky(ctx, spot, t);
  drawMountains(ctx, spot, t);
  drawWater(ctx, spot, t);
  drawShorePlants(ctx, spot, t);
  drawFireflies(ctx, spot, t);
}
