// Dua belas spesies danau Nusantara — bentuk, pola, dan nilai masing-masing
"use strict";
// shape: deep (badan tinggi) | long (memanjang) | eel (sidat) | knife (belida)
// pattern: scales | stripes | spots | plain | glow
const SPECIES = [
  { id:"mujair", name:"Mujair Nila", shape:"deep", body:"#7d9b8a", belly:"#d8e4d2", fin:"#4d6e5e", accent:"#c96f4a",
    pattern:"stripes", kg:[0.25,0.9], cm:[18,32], coins:22, strength:0.55, spots:[0,1], hours:[5,18], rarity:1,
    note:"Penghuni dermaga yang ramah" },
  { id:"gurame", name:"Gurame Emas", shape:"deep", body:"#c9a24d", belly:"#f2dd9e", fin:"#8a6a2a", accent:"#fff0b8",
    pattern:"scales", kg:[0.8,3.4], cm:[30,58], coins:85, strength:0.95, spots:[0], hours:[5,11], rarity:2,
    note:"Sisik emas menyambut cahaya pertama" },
  { id:"lele", name:"Lele Kumis Panjang", shape:"long", body:"#4a4a58", belly:"#9a94a4", fin:"#2e2e3a", accent:"#d8d2e4",
    pattern:"plain", whiskers:true, kg:[0.5,4.2], cm:[35,78], coins:64, strength:1.1, spots:[1,2], hours:[16,24], rarity:2,
    note:"Kumisnya membaca gelap bakau" },
  { id:"gabus", name:"Gabus Loreng", shape:"long", body:"#5e6e42", belly:"#c9cfa4", fin:"#3c4a2a", accent:"#2a331e",
    pattern:"stripes", kg:[0.7,3.8], cm:[38,72], coins:78, strength:1.25, spots:[1], hours:[15,21], rarity:2,
    note:"Penyergap sabar di akar bakau" },
  { id:"patin", name:"Patin Perak", shape:"long", body:"#aebfc6", belly:"#eef4f6", fin:"#6e8894", accent:"#ffffff",
    pattern:"plain", whiskers:true, kg:[1.2,6.5], cm:[45,95], coins:110, strength:1.35, spots:[0,2], hours:[6,20], rarity:3,
    note:"Perut perak, larian pertama mengejutkan" },
  { id:"belida", name:"Belida Pisau", shape:"knife", body:"#8a7d9e", belly:"#ddd4ec", fin:"#5a4d72", accent:"#c4b2e0",
    pattern:"spots", kg:[0.6,2.6], cm:[40,80], coins:130, strength:1.2, spots:[2], hours:[18,24], rarity:3,
    note:"Badan setipis pisau, berenang mundur" },
  { id:"betok", name:"Betok Rawa", shape:"deep", body:"#6e7d4a", belly:"#d4dcae", fin:"#48542e", accent:"#a4b46e",
    pattern:"spots", kg:[0.15,0.6], cm:[12,24], coins:16, strength:0.45, spots:[1], hours:[6,19], rarity:1,
    note:"Kecil, galak, sisiknya berduri" },
  { id:"sepat", name:"Sepat Mutiara", shape:"deep", body:"#b48ab0", belly:"#f4e2f0", fin:"#7d5a7e", accent:"#ffd8f2",
    pattern:"scales", kg:[0.1,0.45], cm:[10,20], coins:28, strength:0.4, spots:[0,1], hours:[7,17], rarity:1,
    note:"Kilau mutiara di sela teratai" },
  { id:"toman", name:"Toman Raksasa", shape:"long", body:"#3e5a4c", belly:"#b8c8ae", fin:"#24382e", accent:"#e08a3c",
    pattern:"stripes", kg:[2.5,11], cm:[60,120], coins:260, strength:1.9, spots:[1,2], hours:[16,23], rarity:4,
    note:"Raja bakau — jangan gulung saat ia lari" },
  { id:"arwana", name:"Arwana Sisik Emas", shape:"long", body:"#d9a83c", belly:"#fcebb2", fin:"#a8781e", accent:"#fff6cc",
    pattern:"scales", whiskers:true, kg:[1.5,5.5], cm:[50,90], coins:480, strength:1.7, spots:[0,2], hours:[5,9], rarity:5,
    note:"Keberuntungan berenang dengan sisik emas" },
  { id:"sidat", name:"Sidat Lentera", shape:"eel", body:"#3d8296", belly:"#c2f2f8", fin:"#25606e", accent:"#8ff4ff",
    pattern:"glow", kg:[0.8,3.2], cm:[55,110], coins:340, strength:1.55, spots:[2], hours:[19,24], rarity:5,
    note:"Bercahaya seperti lentera tenggelam" },
  { id:"baung", name:"Baung Muara", shape:"long", body:"#7a6248", belly:"#dcc8a8", fin:"#54402c", accent:"#f0e0c0",
    pattern:"spots", whiskers:true, kg:[0.9,5.0], cm:[40,85], coins:95, strength:1.3, spots:[2,1], hours:[17,24], rarity:3,
    note:"Pemburu muara berkumis tebal" },
];
function speciesById(id) { return SPECIES.find(s => s.id === id); }
// Pilih spesies menurut spot + jam hari + keberuntungan umpan
function rollSpecies() {
  const h = G.hour % 24, rareBonus = gearNow("lure").rare;
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(G.spot)) continue;
    const inHours = h >= sp.hours[0] && h <= sp.hours[1];
    let w = Math.pow(0.42, sp.rarity - 1) * (inHours ? 1 : 0.18);
    if (sp.rarity >= 4) w *= 1 + rareBonus * 6;
    pool.push([sp, w]);
  }
  let total = pool.reduce((a, p) => a + p[1], 0), r = rng() * total;
  for (const [sp, w] of pool) { r -= w; if (r <= 0) return sp; }
  return pool[0][0];
}
function rollCatch(sp) {
  const t = Math.pow(rng(), 1.6); // kebanyakan sedang, sesekali monster
  const kg = lerp(sp.kg[0], sp.kg[1], t);
  const cm = Math.round(lerp(sp.cm[0], sp.cm[1], clamp(t + rand(-0.06, 0.06), 0, 1)));
  const coins = Math.round(sp.coins * (0.55 + t * 1.5) * gearNow("basket").bonus);
  return { species: sp, kg: Math.round(kg * 100) / 100, cm, coins, t };
}
