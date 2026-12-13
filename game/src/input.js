// Masukan mouse + keyboard: bidik, tahan-lepas, gulung, arah, spot, toko
"use strict";
function pressAction() {
  audioCtx(); startAmbience();
  if (G.mode === "idle") beginCharge();
  else if (G.mode === "waiting" || G.mode === "bite") tryHook();
  else if (G.mode === "fight") G.reelHeld = true;
  else if (G.mode === "caught") { G.mode = "idle"; G.lastCatch = null; }
}
function releaseAction() {
  if (G.mode === "charging") releaseCast();
  G.reelHeld = false;
}
function switchSpot(i) {
  if (i === G.spot || G.mode === "fight") return;
  G.spot = i; G.hour = SPOTS[i].hour;
  G.shadows = []; resetToIdle();
  say("Berpindah ke " + SPOTS[i].name + " — " + SPOTS[i].desc, 3.6);
  Snd.plop();
}
function restartDay() {
  G.catches = []; G.totalKg = 0; G.totalValue = 0;
  G.hour = spotNow().hour; resetToIdle(); G.lastCatch = null;
  say("Hari baru di " + spotNow().name + ". Buku Hasil dikosongkan.", 3.2);
  saveProgress();
}
function bindInput(canvas) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  canvas.addEventListener("mousemove", e => {
    const p = toGame(e); G.aimX = p.x; G.aimY = p.y;
  });
  canvas.addEventListener("mousedown", e => {
    const p = toGame(e); G.aimX = p.x; G.aimY = p.y;
    if (G.mode === "shop") { shopClick(p.x, p.y); return; }
    if (p.x > 1000) return; // panel Buku Hasil bukan area lempar
    pressAction();
  });
  window.addEventListener("mouseup", releaseAction);
  canvas.addEventListener("touchstart", e => {
    e.preventDefault();
    const t = e.touches[0], p = toGame(t); G.aimX = p.x; G.aimY = p.y;
    if (G.mode === "shop") { shopClick(p.x, p.y); return; }
    pressAction();
  }, { passive: false });
  canvas.addEventListener("touchend", e => { e.preventDefault(); releaseAction(); }, { passive: false });
  const keys = {};
  window.addEventListener("keydown", e => {
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === "Space") { e.preventDefault(); pressAction(); }
    else if (e.code === "Digit1") switchSpot(0);
    else if (e.code === "Digit2") switchSpot(1);
    else if (e.code === "Digit3") switchSpot(2);
    else if (e.code === "KeyB") { G.mode === "shop" ? closeShop() : openShop(); }
    else if (e.code === "Escape") { if (G.mode === "shop") closeShop(); }
    else if (e.code === "KeyP") {
      if (G.mode === "paused") G.mode = G.prevMode;
      else if (G.mode !== "shop") { G.prevMode = G.mode; G.mode = "paused"; }
    }
    else if (e.code === "KeyR") restartDay();
    else if (G.mode === "shop" && e.code === "ArrowDown") G.shopSel = (G.shopSel + 1) % 3;
    else if (G.mode === "shop" && e.code === "ArrowUp") G.shopSel = (G.shopSel + 2) % 3;
    else if (G.mode === "shop" && e.code === "Enter") buyNext(SHOP_ROWS[G.shopSel].kind);
    G.steer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  });
  window.addEventListener("keyup", e => {
    keys[e.code] = false;
    if (e.code === "Space") releaseAction();
    G.steer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  });
}
