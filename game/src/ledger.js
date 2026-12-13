// Buku Hasil — ledger tangkapan yang SELALU tampil di panel kanan
"use strict";
function addCatch(c) {
  G.catches.push(c);
  G.totalKg = Math.round((G.totalKg + c.kg) * 100) / 100;
  G.totalValue += c.coins;
  G.coins += c.coins;
}
function ledgerPanelRect() { return { x: 1014, y: 72, w: 252, h: 548 }; }
function drawLedger(ctx) {
  const p = ledgerPanelRect();
  // Papan kayu + kertas buku
  ctx.fillStyle = "rgba(52,34,18,0.92)";
  roundRect(ctx, p.x - 7, p.y - 7, p.w + 14, p.h + 14, 16); ctx.fill();
  const paper = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  paper.addColorStop(0, "#fdf6e0"); paper.addColorStop(1, "#f0dfb8");
  ctx.fillStyle = paper;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(150,110,60,0.5)"; ctx.lineWidth = 1.4;
  roundRect(ctx, p.x + 7, p.y + 7, p.w - 14, p.h - 14, 9); ctx.stroke();
  // Judul buku
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b4226";
  ctx.font = "700 25px Georgia, 'Times New Roman', serif";
  ctx.fillText("📖 Buku Hasil", p.x + p.w / 2, p.y + 40);
  ctx.font = "italic 13.5px Georgia, serif"; ctx.fillStyle = "#8a6a42";
  ctx.fillText("Hasil mancing hari ini", p.x + p.w / 2, p.y + 62);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(p.x + 22, p.y + 74); ctx.lineTo(p.x + p.w - 22, p.y + 74); ctx.stroke();
  // Ringkasan besar: tangkapan, berat, nilai hari
  const stats = [
    ["🐟 Tangkapan", G.catches.length + " ekor"],
    ["⚖️ Total berat", G.totalKg.toFixed(2).replace(".", ",") + " kg"],
    ["🪙 Nilai hari ini", G.totalValue + " koin"],
    ["💰 Dompet", G.coins + " koin"],
  ];
  let y = p.y + 104;
  for (const [label, val] of stats) {
    ctx.textAlign = "left"; ctx.fillStyle = "#7a5a34";
    ctx.font = "600 15.5px Georgia, serif";
    ctx.fillText(label, p.x + 20, y);
    ctx.textAlign = "right"; ctx.fillStyle = "#3d2a14";
    ctx.font = "800 18px Georgia, serif";
    ctx.fillText(val, p.x + p.w - 20, y);
    y += 28;
  }
  ctx.strokeStyle = "#c9a86a";
  ctx.beginPath(); ctx.moveTo(p.x + 22, y - 12); ctx.lineTo(p.x + p.w - 22, y - 12); ctx.stroke();
  // Daftar tangkapan terakhir (terbaru di atas) dengan miniatur ikan
  ctx.textAlign = "left"; ctx.fillStyle = "#6b4226";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText("Tangkapan terakhir", p.x + 20, y + 10);
  y += 26;
  if (G.catches.length === 0) {
    ctx.fillStyle = "#9a7d52"; ctx.font = "italic 14.5px Georgia, serif";
    ctx.fillText("Belum ada ikan…", p.x + 20, y + 16);
    ctx.fillText("Lempar joran pertamamu!", p.x + 20, y + 38);
  }
  const recent = G.catches.slice(-5).reverse();
  for (const c of recent) {
    drawFish(ctx, c.species, p.x + 42, y + 17, 58, 0, false, {});
    ctx.fillStyle = "#3d2a14"; ctx.font = "700 14.5px Georgia, serif";
    ctx.fillText(c.species.name, p.x + 80, y + 13);
    ctx.fillStyle = "#7a5a34"; ctx.font = "13px Georgia, serif";
    ctx.fillText(c.kg.toFixed(2).replace(".", ",") + " kg · " + c.cm + " cm", p.x + 80, y + 31);
    ctx.textAlign = "right"; ctx.fillStyle = "#a8741a";
    ctx.font = "800 14.5px Georgia, serif";
    ctx.fillText("+" + c.coins + " 🪙", p.x + p.w - 16, y + 31);
    ctx.textAlign = "left";
    y += 42;
  }
  // Perlengkapan saat ini di kaki buku
  const fy = p.y + p.h - 58;
  ctx.strokeStyle = "#c9a86a";
  ctx.beginPath(); ctx.moveTo(p.x + 22, fy - 14); ctx.lineTo(p.x + p.w - 22, fy - 14); ctx.stroke();
  ctx.fillStyle = "#7a5a34"; ctx.font = "600 13px Georgia, serif";
  ctx.fillText("🎣 " + gearNow("rod").name, p.x + 20, fy + 6);
  ctx.fillText("🪱 " + gearNow("lure").name, p.x + 20, fy + 28);
  ctx.fillStyle = "#a8741a"; ctx.font = "700 13px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText("Toko: tekan B", p.x + p.w - 18, fy + 28);
  ctx.textAlign = "left";
}
function saveProgress() {
  try {
    localStorage.setItem("lentera-danau", JSON.stringify({
      coins: G.coins, gear: G.gear, totalValue: G.totalValue,
      catches: G.catches.map(c => ({ id: c.species.id, kg: c.kg, cm: c.cm, coins: c.coins })),
    }));
  } catch (e) { /* penyimpanan tidak wajib */ }
}
function loadProgress() {
  try {
    const raw = localStorage.getItem("lentera-danau");
    if (!raw) return;
    const d = JSON.parse(raw);
    G.coins = d.coins || 0; G.gear = d.gear || G.gear; G.totalValue = d.totalValue || 0;
    for (const c of d.catches || []) {
      const sp = speciesById(c.id); if (!sp) continue;
      G.catches.push({ species: sp, kg: c.kg, cm: c.cm, coins: c.coins, t: 0.5 });
      G.totalKg = Math.round((G.totalKg + c.kg) * 100) / 100;
    }
  } catch (e) { /* mulai hari baru */ }
}
