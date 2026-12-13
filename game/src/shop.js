// Toko perlengkapan dermaga — dibeli dengan koin hasil tangkapan
"use strict";
const SHOP_ROWS = [
  { kind: "rod", icon: "🎣", title: "Joran" },
  { kind: "lure", icon: "🪱", title: "Umpan & Lure" },
  { kind: "basket", icon: "🧺", title: "Keranjang" },
];
function shopRowRect(i) {
  if (G.shot === "catch") return { x: 64, y: 208 + i * 128, w: 492, h: 112 };
  return { x: 168, y: 208 + i * 128, w: 660, h: 112 };
}
function openShop() {
  if (G.mode === "shop") return;
  G.prevMode = G.mode === "paused" ? "idle" : G.mode;
  G.mode = "shop"; G.shopSel = 0;
}
function closeShop() { G.mode = G.prevMode === "shop" ? "idle" : G.prevMode; }
function buyNext(kind) {
  const next = G.gear[kind] + 1;
  if (next >= GEAR[kind].length) { say("Sudah tingkat tertinggi!", 2.2); Snd.deny(); return; }
  const item = GEAR[kind][next];
  if (G.coins < item.price) {
    say("Koin kurang " + (item.price - G.coins) + " untuk " + item.name + ".", 2.8);
    Snd.deny(); return;
  }
  G.coins -= item.price; G.gear[kind] = next;
  Snd.buy(); saveProgress();
  say("Terbeli: " + item.name + " — " + item.note, 3.4);
}
function drawShop(ctx) {
  ctx.fillStyle = "rgba(6,16,30,0.62)"; ctx.fillRect(0, 0, W, H);
  const compact = G.shot === "catch";
  const x = compact ? 36 : 128, y = 92, w = compact ? 548 : 740, h = 540;
  ctx.fillStyle = "rgba(52,34,18,0.96)";
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 20); ctx.fill();
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, "#fdf6e0"); paper.addColorStop(1, "#eed9ae");
  ctx.fillStyle = paper; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b4226"; ctx.font = "700 " + (compact ? 27 : 34) + "px Georgia, serif";
  ctx.fillText("🏮 Toko Perlengkapan Dermaga", x + w / 2, y + 52);
  ctx.font = "italic " + (compact ? 14 : 16) + "px Georgia, serif"; ctx.fillStyle = "#8a6a42";
  ctx.fillText(compact ? "Tukar koin tangkapan — gear lebih baik, ikan lebih besar"
    : "Tukar koin hasil tangkapanmu — gear lebih baik, ikan lebih besar", x + w / 2, y + 80);
  ctx.font = "800 20px Georgia, serif"; ctx.fillStyle = "#a8741a";
  ctx.fillText("💰 Dompet: " + G.coins + " koin", x + w / 2, y + 112);
  SHOP_ROWS.forEach((row, i) => {
    const r = shopRowRect(i), cur = GEAR[row.kind][G.gear[row.kind]];
    const next = GEAR[row.kind][G.gear[row.kind] + 1];
    const sel = G.shopSel === i;
    ctx.fillStyle = sel ? "rgba(255,214,120,0.55)" : "rgba(255,255,255,0.42)";
    roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = sel ? "#d9a441" : "rgba(150,110,60,0.55)";
    ctx.lineWidth = sel ? 3.4 : 1.6;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    ctx.textAlign = "left";
    ctx.font = "34px Georgia, serif";
    ctx.fillText(row.icon, r.x + 22, r.y + 52);
    ctx.fillStyle = "#6b4226"; ctx.font = "700 15px Georgia, serif";
    ctx.fillText(row.title.toUpperCase(), r.x + 76, r.y + 30);
    ctx.fillStyle = "#3d2a14"; ctx.font = "800 " + (compact ? 18 : 21) + "px Georgia, serif";
    ctx.fillText(cur.name, r.x + 76, r.y + 58);
    ctx.fillStyle = "#7a5a34"; ctx.font = "italic " + (compact ? 13 : 14.5) + "px Georgia, serif";
    ctx.fillText(cur.note, r.x + 76, r.y + 82);
    // Bintang tingkat
    ctx.font = "17px Georgia, serif"; ctx.fillStyle = "#d9a441";
    let stars = "";
    for (let s = 0; s < GEAR[row.kind].length; s++) stars += s <= G.gear[row.kind] ? "★" : "☆";
    ctx.fillText(stars, r.x + 76, r.y + 104);
    // Tombol beli tingkat berikut
    const bw = compact ? 178 : 208;
    const bx = r.x + r.w - bw - 16, by = r.y + 18, bh = 76;
    if (next) {
      const afford = G.coins >= next.price;
      ctx.fillStyle = afford ? "#2e7d4f" : "#9a8a72";
      roundRect(ctx, bx, by, bw, bh, 12); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 1.6;
      roundRect(ctx, bx, by, bw, bh, 12); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      ctx.font = "800 " + (compact ? 14.5 : 16.5) + "px Georgia, serif";
      ctx.fillText("⬆ " + next.name, bx + bw / 2, by + 28);
      ctx.font = "700 " + (compact ? 12.5 : 15) + "px Georgia, serif";
      ctx.fillText(next.note, bx + bw / 2, by + 49);
      ctx.font = "900 18px Georgia, serif"; ctx.fillStyle = afford ? "#ffe9a0" : "#e8ddc8";
      ctx.fillText("🪙 " + next.price + " koin", bx + bw / 2, by + 71);
    } else {
      ctx.textAlign = "center"; ctx.fillStyle = "#a8741a";
      ctx.font = "800 19px Georgia, serif";
      ctx.fillText("★ Tingkat Tertinggi ★", bx + bw / 2, by + 46);
    }
    ctx.textAlign = "left";
  });
  ctx.textAlign = "center"; ctx.fillStyle = "#7a5a34";
  ctx.font = "600 15.5px Georgia, serif";
  ctx.fillText(compact ? "Klik hijau untuk membeli · B/Esc kembali"
    : "Klik tombol hijau / ↑↓ + Enter untuk membeli · B atau Esc untuk kembali memancing", x + w / 2, y + h - 18);
  ctx.textAlign = "left";
}
function shopClick(mx, my) {
  SHOP_ROWS.forEach((row, i) => {
    const r = shopRowRect(i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
      G.shopSel = i;
      if (mx >= r.x + r.w - 240) buyNext(row.kind);
    }
  });
}
