// NUSA — Lentera Danau · konfigurasi dunia, spot, dan perlengkapan
"use strict";
const W = 1280, H = 720, WATER_Y = 408;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
// RNG deterministik (mulberry32) agar mode screenshot selalu identik
function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = makeRng(20261214);
const rand = (a, b) => a + rng() * (b - a);
const pick = arr => arr[Math.floor(rng() * arr.length)];

// Tiga spot: palet langit/air, jam khas, dan karakter kesulitan berbeda
const SPOTS = [
  { id: "fajar", name: "Dermaga Fajar", key: "1", hour: 6.2, diff: 1.0,
    sky: ["#2b4a7a", "#7fb2d9", "#ffd9a0", "#ffb37a"], sun: "#fff3c4", sunX: 880, sunY: 300,
    far: "#5d7fa8", mid: "#3e6285", near: "#274a63", water: ["#7fb8c9", "#3d7d96", "#1d4d66"],
    glow: "rgba(255,196,110,", mist: "rgba(255,230,200,", night: 0, desc: "Air tenang, gurame & nila menyambut fajar" },
  { id: "bakau", name: "Bakau Senja", key: "2", hour: 17.6, diff: 1.25,
    sky: ["#3a2d63", "#a34a6e", "#ff8a5c", "#ffc46b"], sun: "#ffe9b0", sunX: 760, sunY: 352,
    far: "#6e4a72", mid: "#4c3560", near: "#2e2447", water: ["#c97e6d", "#6e4a6b", "#2c2a52"],
    glow: "rgba(255,150,90,", mist: "rgba(255,190,150,", night: 0.25, desc: "Akar bakau, gabus & lele mulai berburu" },
  { id: "muara", name: "Muara Lentera Malam", key: "3", hour: 21.4, diff: 1.5,
    sky: ["#060d2b", "#12275c", "#1d3a6e", "#2c4a7a"], sun: "#f4f0d8", sunX: 860, sunY: 118,
    far: "#1b2c55", mid: "#142243", near: "#0b1730", water: ["#2c4a7a", "#16305c", "#081a38"],
    glow: "rgba(190,215,255,", mist: "rgba(160,190,240,", night: 1, desc: "Lentera menyala, sidat bercahaya naik ke permukaan" },
];

// Perlengkapan toko: efek nyata pada jarak lempar, gigitan, dan kekuatan
const GEAR = {
  rod: [
    { name: "Joran Bambu Kuning", price: 0, cast: 1.0, power: 1.0, note: "Setia sejak dermaga pertama" },
    { name: "Joran Rotan Lentur", price: 180, cast: 1.18, power: 1.25, note: "+18% jarak, senar kuat" },
    { name: "Joran Ulin Hitam", price: 520, cast: 1.38, power: 1.6, note: "+38% jarak, tahan larian" },
    { name: "Joran Lentera Emas", price: 1400, cast: 1.6, power: 2.1, note: "Legenda muara" },
  ],
  lure: [
    { name: "Cacing Tanah", price: 0, bite: 1.0, rare: 0, note: "Umpan jujur segala ikan" },
    { name: "Udang Rawa Segar", price: 140, bite: 1.45, rare: 0.06, note: "Gigitan 45% lebih cepat" },
    { name: "Lure Lentera Kecil", price: 460, bite: 1.8, rare: 0.16, note: "Cahaya pemanggil langka" },
    { name: "Lure Arwana Emas", price: 1200, bite: 2.3, rare: 0.3, note: "Sisik emas di gelap" },
  ],
  basket: [
    { name: "Keranjang Anyaman", price: 0, bonus: 1.0, note: "Hasil segar, harga standar" },
    { name: "Keranjang Bambu Lapis", price: 220, bonus: 1.2, note: "+20% nilai jual" },
    { name: "Peti Es Lentera", price: 700, bonus: 1.45, note: "+45% nilai jual" },
  ],
};

// Keadaan permainan global
const G = {
  mode: "idle",            // idle | charging | casting | waiting | bite | fight | caught | shop | paused
  prevMode: "idle",
  spot: 0, hour: 6.2, time: 0, frozen: false,
  coins: 0, catches: [], totalKg: 0, totalValue: 0,
  gear: { rod: 0, lure: 0, basket: 0 },
  aimX: 700, aimY: 470, power: 0, powerDir: 1,
  castT: 0, castFrom: null, castTo: null,
  bobber: null, biteTimer: 0, biteWindow: 0, nibble: 0,
  shadows: [], fight: null, lastCatch: null, catchCardT: 0,
  message: "", messageT: 0, splash: [], ripples: [], particles: [],
  reelHeld: false, steer: 0, shopSel: 0, shot: null,
  stats: { casts: 0, hooked: 0, escaped: 0, snapped: 0 },
};
function spotNow() { return SPOTS[G.spot]; }
function gearNow(kind) { return GEAR[kind][G.gear[kind]]; }
function say(text, secs) { G.message = text; G.messageT = secs || 3.2; }
function hourLabel() {
  const h = Math.floor(G.hour) % 24, m = Math.floor((G.hour % 1) * 60);
  return String(h).padStart(2, "0") + "." + String(m).padStart(2, "0");
}
function dayPhaseName() {
  const h = G.hour % 24;
  if (h < 5) return "Tengah Malam"; if (h < 8) return "Fajar";
  if (h < 11) return "Pagi"; if (h < 15) return "Siang Terik";
  if (h < 18.5) return "Senja"; if (h < 21) return "Magrib Berlentera";
  return "Malam Lentera";
}
