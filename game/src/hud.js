// HUD atas, meter tegangan & stamina, kartu spesies, petunjuk kontrol
"use strict";
function drawHud(ctx) {
  // Bilah atas kayu gelap tembus pandang
  const g = ctx.createLinearGradient(0, 0, 0, 62);
  g.addColorStop(0, "rgba(24,16,10,0.88)"); g.addColorStop(1, "rgba(24,16,10,0.66)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = "#d9a441"; ctx.fillRect(0, 60, W, 2.4);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe9b0"; ctx.font = "700 25px Georgia, serif";
  ctx.fillText("🏮 NUSA — Lentera Danau", 22, 31);
  const spot = spotNow();
  const items = [
    "🕐 " + hourLabel() + " · " + dayPhaseName(),
    "📍 " + spot.name + " (1/2/3)",
    "🐟 " + G.catches.length + " ekor",
    "🪙 " + G.coins + " koin",
  ];
  ctx.font = "700 18.5px Georgia, serif";
  let x = 402;
  for (const it of items) {
    const w = ctx.measureText(it).width + 30;
    ctx.fillStyle = "rgba(255,240,210,0.13)";
    roundRect(ctx, x, 12, w, 37, 18); ctx.fill();
    ctx.fillStyle = "#fdf3da";
    ctx.fillText(it, x + 15, 32);
    x += w + 12;
  }
  ctx.textBaseline = "alphabetic";
}
function drawHintBar(ctx) {
  const hints = {
    idle: "Tahan Klik / Space untuk mengisi kekuatan, lepas untuk melempar · arahkan mouse ke air",
    charging: "Lepas di zona putih untuk jarak emas!",
    casting: "Senar meluncur…",
    waiting: "Tunggu pelampung tenggelam sungguhan — colek kecil adalah jebakan!",
    bite: "SEKARANG! Klik / Space untuk menyentak!",
    fight: "LARI: lepas gulungan + A/D melawan arah · ISTIRAHAT: tahan Klik/Space untuk menggulung",
    caught: "Tangkapan tercatat di Buku Hasil · Klik / Space untuk lanjut",
    shop: "B / Esc kembali memancing",
    paused: "Jeda — tekan P untuk lanjut",
  };
  ctx.fillStyle = "rgba(10,22,38,0.72)";
  roundRect(ctx, 22, H - 48, 972, 36, 18); ctx.fill();
  ctx.fillStyle = "#fdf3da"; ctx.font = "600 16.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(hints[G.mode] || hints.idle, 508, H - 25);
  ctx.textAlign = "left";
  if (G.message && G.messageT > 0) {
    ctx.font = "800 21px Georgia, serif";
    const w = ctx.measureText(G.message).width + 44;
    ctx.fillStyle = "rgba(255,246,220,0.94)";
    roundRect(ctx, 508 - w / 2, 76, w, 42, 21); ctx.fill();
    ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 2;
    roundRect(ctx, 508 - w / 2, 76, w, 42, 21); ctx.stroke();
    ctx.fillStyle = "#5e3c14"; ctx.textAlign = "center";
    ctx.fillText(G.message, 508, 104);
    ctx.textAlign = "left";
  }
}
function meterBar(ctx, x, y, w, h, frac, colors, label, valueText) {
  ctx.fillStyle = "rgba(8,20,36,0.82)";
  roundRect(ctx, x - 10, y - 27, w + 20, h + 40, 12); ctx.fill();
  ctx.fillStyle = "#fdf3da"; ctx.font = "800 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText(label, x, y - 9);
  ctx.textAlign = "right"; ctx.fillText(valueText, x + w, y - 9); ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = grad;
  if (frac > 0.012) { roundRect(ctx, x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2); ctx.fill(); }
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, h / 2); ctx.stroke();
}
function drawFightMeters(ctx, t) {
  const f = G.fight; if (!f) return;
  const shake = f.tension > 0.78 ? Math.sin(t * 44) * 2.4 : 0;
  // Meter tegangan senar — besar, terbaca sekilas
  meterBar(ctx, 250 + shake, 156, 520, 24, f.tension,
    ["#57c96e", "#ffd23c", "#ff7a3c", "#ff2e2e"],
    f.tension > 0.82 ? "⚠️ TEGANGAN SENAR — HAMPIR PUTUS!" : "🎣 TEGANGAN SENAR",
    Math.round(f.tension * 100) + "%");
  // Zona bahaya berdenyut
  if (f.tension > 0.75) {
    ctx.fillStyle = "rgba(255,40,40," + (0.25 + 0.3 * Math.abs(Math.sin(t * 9))).toFixed(3) + ")";
    roundRect(ctx, 250 + shake + 520 * 0.82, 156, 520 * 0.18, 24, 12); ctx.fill();
  }
  meterBar(ctx, 250, 224, 520, 18, f.stamina,
    ["#3c8ac9", "#57c9c0", "#8ae08a"],
    "🐟 STAMINA " + f.species.name.toUpperCase(),
    Math.round(f.stamina * 100) + "%");
  // Lencana fase: LARI vs ISTIRAHAT
  const running = f.phase !== "rest";
  const label = f.phase === "leap" ? "🌊 IA MELOMPAT!" : running ? "💨 IA LARI — JANGAN GULUNG!" : "😮‍💨 IA ISTIRAHAT — GULUNG!";
  ctx.font = "900 21px Georgia, serif";
  const w = ctx.measureText(label).width + 42;
  ctx.fillStyle = running ? "rgba(176,42,30,0.92)" : "rgba(38,116,66,0.94)";
  roundRect(ctx, 510 - w / 2, 256, w, 40, 20); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2;
  roundRect(ctx, 510 - w / 2, 256, w, 40, 20); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.fillText(label, 510, 284); ctx.textAlign = "left";
  // Indikator jarak ke perahu
  ctx.fillStyle = "rgba(8,20,36,0.75)";
  roundRect(ctx, 250, 308, 520, 26, 13); ctx.fill();
  ctx.fillStyle = "#ffe9b0"; ctx.font = "700 14px Georgia, serif";
  ctx.fillText("🚤", 258, 327);
  ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(292, 319, 430, 4);
  const fx = 292 + f.dist * 430;
  drawFish(ctx, f.species, fx, 321, 40, 0, true, {});
  ctx.fillStyle = "#fdf3da"; ctx.textAlign = "right";
  ctx.fillText(Math.round(f.dist * 38) + " m", 762, 327); ctx.textAlign = "left";
}
function drawCatchCard(ctx, t, cx, cy, mul) {
  const c = G.lastCatch; if (!c) return;
  const appear = clamp(1 - Math.max(0, G.catchCardT - 4.7) / 0.5, 0, 1);
  const scale = (0.82 + appear * 0.18 + Math.sin(Math.min(1, appear) * Math.PI) * 0.04) * (mul || 1);
  cx = cx || 508; cy = cy || 330;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.globalAlpha = appear;
  // Sinar perayaan untuk ikan langka
  if (c.species.rarity >= 4) {
    ctx.save(); ctx.rotate(t * 0.25);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = "rgba(255,214,90,0.20)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, -26); ctx.lineTo(300, 26); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const w = 470, h = 318;
  ctx.fillStyle = "rgba(52,34,18,0.95)";
  roundRect(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 22); ctx.fill();
  const paper = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  paper.addColorStop(0, "#fffaf0"); paper.addColorStop(1, "#f4e2ba");
  ctx.fillStyle = paper; roundRect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fill();
  ctx.strokeStyle = c.species.rarity >= 4 ? "#d9a441" : "#c9a86a";
  ctx.lineWidth = c.species.rarity >= 4 ? 4 : 2;
  roundRect(ctx, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 14); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#a8741a"; ctx.font = "800 17px Georgia, serif";
  const stars = "★".repeat(c.species.rarity) + "☆".repeat(5 - c.species.rarity);
  ctx.fillText((c.species.rarity >= 4 ? "✨ TANGKAPAN LANGKA ✨  " : "🎉 TERTANGKAP!  ") + stars, 0, -h / 2 + 42);
  // Ikan besar di kartu, bergoyang bangga
  const wig = Math.sin(t * 6) * 0.7;
  drawFish(ctx, c.species, 0, -42, 300, Math.sin(t * 2) * 0.05, false, { wiggle: wig });
  ctx.fillStyle = "#3d2a14"; ctx.font = "800 33px Georgia, serif";
  ctx.fillText(c.species.name, 0, 52);
  ctx.fillStyle = "#7a5a34"; ctx.font = "italic 16px Georgia, serif";
  ctx.fillText("“" + c.species.note + "”", 0, 78);
  ctx.font = "800 21px Georgia, serif"; ctx.fillStyle = "#5e3c14";
  ctx.fillText("⚖️ " + c.kg.toFixed(2).replace(".", ",") + " kg   ·   📏 " + c.cm + " cm   ·   🪙 +" + c.coins + " koin", 0, 116);
  ctx.font = "600 14.5px Georgia, serif"; ctx.fillStyle = "#9a7d52";
  ctx.fillText("Tercatat di Buku Hasil — klik / Space untuk memancing lagi", 0, 142);
  ctx.restore(); ctx.textAlign = "left";
}
function drawPaused(ctx) {
  ctx.fillStyle = "rgba(6,16,30,0.55)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffe9b0";
  ctx.font = "800 52px Georgia, serif";
  ctx.fillText("⏸ Jeda di Atas Danau", 508, 330);
  ctx.font = "600 20px Georgia, serif"; ctx.fillStyle = "#fdf3da";
  ctx.fillText("Tekan P untuk melanjutkan · R memulai hari baru · B membuka toko", 508, 372);
  ctx.textAlign = "left";
}
