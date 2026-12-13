// Mode screenshot deterministik: ?shot=cover|bite|catch|night&seed=1
// Setiap adegan memperlihatkan game sungguhan dalam keadaan kaya.
"use strict";
function seedLedger(entries) {
  G.catches = []; G.totalKg = 0; G.totalValue = 0; G.coins = 0;
  for (const [id, kg, cm, coins] of entries) {
    const c = { species: speciesById(id), kg, cm, coins, t: 0.6 };
    G.catches.push(c);
    G.totalKg = Math.round((G.totalKg + kg) * 100) / 100;
    G.totalValue += coins; G.coins += coins;
  }
}
function setupShot(name) {
  G.shot = name; G.frozen = true;
  rng = makeRng(987654);
  if (name === "cover") {
    // MID-FIGHT fajar: gurame emas besar melompat, senar tegang, buku penuh
    G.spot = 0; G.hour = 6.2; G.time = 12.4;
    G.gear = { rod: 1, lure: 1, basket: 1 };
    seedLedger([
      ["mujair", 0.62, 27, 34], ["sepat", 0.31, 16, 38], ["gurame", 1.84, 44, 118],
      ["patin", 3.26, 71, 164], ["mujair", 0.78, 30, 42], ["gurame", 2.41, 50, 156],
    ]);
    G.mode = "fight";
    const sp = speciesById("gurame");
    G.fight = {
      species: sp, preview: { species: sp, kg: 3.18, cm: 56, coins: 212, t: 0.92 },
      x: 728, y: 362, dist: 0.52, tension: 0.86, stamina: 0.44,
      phase: "leap", phaseT: 0.4, leapT: 0.42, dir: 1, splashT: 0,
      strength: 1.3, reelClickT: 0, mouth: { x: 790, y: 340 },
    };
    G.message = "Gurame emas melompat — jangan gulung saat ia lari!";
    G.messageT = 9;
    spawnSplash(728, 548, 30, 1.25); spawnRipple(728, 552, 108); spawnRipple(728, 552, 66);
    for (const p of G.particles) { p.y -= rand(0, 60); p.life = rand(0.3, 0.75); }
  } else if (name === "bite") {
    // Bakau senja: pelampung tenggelam, cincin riak, bayangan gabus mendekat
    G.spot = 1; G.hour = 17.6; G.time = 8.2;
    G.gear = { rod: 1, lure: 1, basket: 0 };
    seedLedger([["betok", 0.42, 20, 24], ["gabus", 1.96, 58, 112], ["lele", 2.34, 63, 98]]);
    G.mode = "bite"; G.biteWindow = 0.62;
    G.bobber = { x: 716, y: 532, dip: 1 };
    G.message = "DIGIGIT! Klik / Space SEKARANG untuk menyentak!";
    G.messageT = 9;
    G.shadows = [
      { species: speciesById("gabus"), x: 648, y: 566, dir: 1, speed: 0, len: 150, phase: 1.2, alpha: 0.66, curious: true },
      { species: speciesById("lele"), x: 880, y: 612, dir: -1, speed: 0, len: 128, phase: 3.4, alpha: 0.42, curious: false },
      { species: speciesById("betok"), x: 520, y: 600, dir: 1, speed: 0, len: 74, phase: 5.1, alpha: 0.4, curious: false },
    ];
    spawnRipple(716, 536, 88); spawnRipple(716, 536, 56); spawnRipple(716, 536, 30);
    for (const r of G.ripples) r.r = r.maxR * 0.55;
    spawnSplash(716, 532, 16, 0.85);
    for (const p of G.particles) { p.y -= rand(0, 34); p.life = rand(0.3, 0.7); }
  } else if (name === "catch") {
    // Kartu arwana emas + toko terbuka + buku hasil tetap tampil
    G.spot = 0; G.hour = 7.1; G.time = 6.6;
    G.gear = { rod: 1, lure: 2, basket: 1 };
    seedLedger([
      ["mujair", 0.58, 26, 32], ["gurame", 2.05, 47, 132], ["patin", 4.12, 80, 196],
      ["sepat", 0.38, 18, 44], ["arwana", 3.86, 74, 612],
    ]);
    G.coins = 1016;
    const sp = speciesById("arwana");
    G.lastCatch = { species: sp, kg: 3.86, cm: 74, coins: 612, t: 0.58 };
    G.catchCardT = 4.4; G.mode = "shop"; G.prevMode = "caught"; G.shopSel = 0;
    G.message = ""; G.messageT = 0;
  } else if (name === "night") {
    // Muara malam: sidat lentera bercahaya di senar, kunang-kunang, bulan
    G.spot = 2; G.hour = 21.4; G.time = 15.8;
    G.gear = { rod: 2, lure: 2, basket: 1 };
    seedLedger([
      ["lele", 2.87, 68, 118], ["baung", 3.44, 72, 152],
      ["belida", 1.62, 64, 168], ["patin", 5.21, 88, 238],
    ]);
    G.mode = "fight";
    const sp = speciesById("sidat");
    G.fight = {
      species: sp, preview: { species: sp, kg: 2.64, cm: 98, coins: 418, t: 0.76 },
      x: 700, y: 514, dist: 0.58, tension: 0.68, stamina: 0.57,
      phase: "run", phaseT: 1.2, leapT: 0, dir: 1, splashT: 0,
      strength: 1.6, reelClickT: 0, mouth: { x: 812, y: 462 },
    };
    G.message = "Sidat Lentera bercahaya di ujung senar!";
    G.messageT = 9;
    spawnSplash(700, 540, 24, 1); spawnRipple(700, 544, 96); spawnRipple(700, 544, 58);
    for (const p of G.particles) { p.y -= rand(0, 44); p.life = rand(0.3, 0.75); }
  }
}
