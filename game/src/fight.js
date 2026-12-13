// Pertarungan ritme lari–istirahat: baca ikan, jangan asal gulung
"use strict";
function startFight() {
  const sp = rollSpecies();
  const caught = rollCatch(sp);
  const bx = G.bobber ? G.bobber.x : 720, by = G.bobber ? G.bobber.y : 540;
  G.fight = {
    species: sp, preview: caught,
    x: bx, y: by + 16, vx: 0, vy: 0,
    dist: clamp((bx - 430) / 520, 0.25, 1),   // 1 = jauh, 0 = di perahu
    tension: 0.42, stamina: 1,
    phase: "run", phaseT: rand(1.1, 1.9),       // run | rest | leap
    dir: rng() > 0.5 ? 1 : -1, leapT: 0, splashT: 0, reelClickT: 0,
    strength: sp.strength * spotNow().diff * (0.75 + caught.t * 0.7),
  };
  G.mode = "fight"; G.bobber = null; G.stats.hooked++;
  spawnSplash(bx, by, 26, 1.15); spawnRipple(bx, by, 92);
  Snd.hook(); Snd.splash(true);
  say("Terkait! " + sp.name + " — tahan gulung HANYA saat ia beristirahat.", 3.4);
}
function updateFight(dt) {
  const f = G.fight; if (!f) return;
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    if (f.phase === "run") {
      f.phase = "rest"; f.phaseT = rand(1.5, 2.6);
      say("Ia beristirahat — GULUNG sekarang! (tahan klik / Space)", 1.8);
    } else {
      f.phase = rng() > 0.72 && f.stamina > 0.35 ? "leap" : "run";
      f.phaseT = f.phase === "leap" ? 0.85 : rand(1.2, 2.3);
      f.dir = rng() > 0.42 ? 1 : -1;
      if (f.phase === "leap") { f.leapT = 0; Snd.splash(true); spawnSplash(f.x, WATER_Y + 120, 20, 1); }
      else say("Ia LARI! Lepaskan gulungan, arahkan A/D mengikuti!", 1.8);
    }
  }
  const rodPower = gearNow("rod").power;
  if (f.phase === "run" || f.phase === "leap") {
    // Ikan menarik menjauh; menggulung saat lari menaikkan tegangan berbahaya
    f.dist = clamp(f.dist + dt * 0.055 * f.strength, 0, 1.12);
    f.tension += dt * (0.30 * f.strength / rodPower) * (G.reelHeld ? 2.5 : 1);
    f.stamina -= dt * 0.055 * (1.6 - f.strength * 0.4);
    f.x += f.dir * dt * 130 * f.strength;
    if (G.reelHeld && rng() < dt * 6) Snd.strain();
  } else {
    // Istirahat: menggulung mendekatkan & menguras stamina; diam = ia pulih
    if (G.reelHeld) {
      f.dist = clamp(f.dist - dt * 0.16 * rodPower, 0, 1.12);
      f.tension += dt * 0.16;
      f.stamina -= dt * 0.14;
      f.x -= dt * 96;
      f.reelClickT -= dt;
      if (f.reelClickT <= 0) { Snd.reel(); f.reelClickT = 0.055; }
    } else {
      f.tension -= dt * 0.5;
      f.stamina = clamp(f.stamina + dt * 0.045, 0, 1);
    }
  }
  // Mengarahkan joran melawan arah lari meredakan tegangan
  if (G.steer !== 0 && f.phase !== "rest") {
    if (Math.sign(G.steer) !== Math.sign(f.dir)) f.tension -= dt * 0.22;
    f.x += G.steer * dt * 46;
  }
  f.tension = clamp(f.tension - dt * 0.10, 0.05, 1.15);
  f.stamina = clamp(f.stamina, 0, 1);
  // Posisi ikan: jarak menentukan kedekatan ke perahu; lompatan mengangkatnya
  const homeX = 470 + f.dist * 470;
  f.x = lerp(f.x, clamp(homeX, 455, 975), dt * 1.7);
  f.x = clamp(f.x, 448, 982);
  const baseY = 512 + f.dist * 78;
  if (f.phase === "leap") {
    f.leapT += dt / 0.85;
    const lt = clamp(f.leapT, 0, 1);
    f.y = baseY - Math.sin(lt * Math.PI) * 168;
    if (lt > 0.92 && f.splashT <= 0) {
      spawnSplash(f.x, baseY, 30, 1.25); spawnRipple(f.x, baseY, 104);
      Snd.splash(true); f.splashT = 1;
    }
  } else {
    f.splashT = 0;
    f.y = baseY + Math.sin(G.time * 5.2) * 7 - (f.phase === "run" ? 14 : 0);
    if (rng() < dt * (f.phase === "run" ? 9 : 2.5)) spawnSplash(f.x + rand(-26, 26), baseY - 6, 3, 0.55);
    if (rng() < dt * 1.6) spawnRipple(f.x, baseY, rand(44, 78));
  }
  // Senar putus / ikan lepas / mendarat
  if (f.tension >= 1.08) {
    G.stats.snapped++; Snd.snap(); Snd.splash(true);
    spawnSplash(f.x, f.y, 22, 1);
    say("SENAR PUTUS! Jangan gulung saat ikan berlari.", 3.6);
    G.fight = null; G.mode = "idle";
    return;
  }
  if (f.dist >= 1.1) {
    G.stats.escaped++;
    say("Ia berlari terlalu jauh dan lepas di kegelapan air…", 3.4);
    G.fight = null; G.mode = "idle";
    return;
  }
  if (f.dist <= 0.045 || (f.stamina <= 0.02 && f.dist < 0.34)) landFish();
}
function landFish() {
  const f = G.fight;
  const c = f.preview;
  addCatch(c);
  G.lastCatch = c; G.catchCardT = 5.2; G.mode = "caught"; G.fight = null;
  spawnSplash(452, 556, 34, 1.3); spawnRipple(452, 560, 110);
  Snd.splash(true); Snd.fanfare(c.species.rarity >= 4);
  setTimeout(() => Snd.coin(), 420);
  saveProgress();
}
function drawFightFish(ctx, t) {
  const f = G.fight; if (!f) return;
  const len = 108 + f.preview.t * 88 + f.species.rarity * 6;
  const leaping = f.phase === "leap";
  const angle = leaping
    ? lerp(-0.85, 0.75, clamp(f.leapT, 0, 1)) * (f.dir > 0 ? 1 : -1)
    : (f.phase === "run" ? -0.16 * f.dir : 0.10) + Math.sin(t * 7) * 0.07;
  // Bayangan di air saat melompat
  if (leaping) {
    ctx.fillStyle = "rgba(6,22,38,0.34)";
    ctx.beginPath(); ctx.ellipse(f.x, 512 + f.dist * 78 + 12, len * 0.42, 11, 0, 0, 7); ctx.fill();
  }
  const wig = Math.sin(t * (f.phase === "run" ? 17 : 9)) * (f.phase === "rest" ? 0.45 : 1);
  drawFish(ctx, f.species, f.x, f.y, len, f.dir > 0 ? angle : Math.PI - angle, false,
    { wiggle: wig, glow: f.species.pattern === "glow" });
  // Tetesan air dari badan yang melompat
  if (leaping && rng() < 0.75) {
    G.particles.push({ x: f.x + rand(-len / 3, len / 3), y: f.y + rand(6, 26),
      vx: rand(-24, 24), vy: rand(30, 90), life: rand(0.3, 0.6), max: 0.6, r: rand(1.6, 3.6) });
  }
  // Mulut terkait kail: titik senar tepat di kepala ikan
  const headAng = f.dir > 0 ? angle : Math.PI - angle;
  f.mouth = { x: f.x + Math.cos(headAng) * len * 0.48, y: f.y + Math.sin(headAng) * len * 0.48 };
  return f.mouth;
}
