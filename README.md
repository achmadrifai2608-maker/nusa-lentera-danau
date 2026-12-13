# 🏮 NUSA — Lentera Danau

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/achmadrifai2608-maker/nusa-lentera-danau/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/achmadrifai2608-maker/nusa-lentera-danau/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Game mancing perahu lentera di danau Nusantara — dari fajar di dermaga,
senja di akar bakau, sampai malam berlentera di muara. Lempar joranmu,
baca riak pelampung, lalu lawan ikan dengan ritme **lari–istirahat**:
jangan pernah menggulung saat ikan berlari, atau senarmu putus.

![Cover — gurame emas melompat di ujung senar tegang](screenshots/1-cover.jpg)

## Cara main

| Aksi | Kontrol |
|---|---|
| Bidik lemparan | Gerakkan mouse ke arah air |
| Isi kekuatan & lempar | Tahan Klik / Space, lepas di zona emas |
| Menyentak kail | Klik / Space tepat saat pelampung tenggelam (colek kecil = jebakan!) |
| Menggulung | Tahan Klik / Space **hanya saat ikan beristirahat** |
| Mengarahkan joran | A / D melawan arah lari ikan |
| Ganti spot | 1 Dermaga Fajar · 2 Bakau Senja · 3 Muara Lentera Malam |
| Toko perlengkapan | B (klik tombol hijau / ↑↓ + Enter) |
| Jeda / hari baru | P / R |

## Isi danau

- **12 spesies** digambar satu-satu: gurame emas, lele kumis panjang, gabus
  loreng, mujair nila, patin perak, belida pisau, betok rawa, sepat mutiara,
  toman raksasa, arwana sisik emas, sidat lentera bercahaya, dan baung muara.
- **Buku Hasil selalu tampil**: jumlah tangkapan, total berat, nilai hari
  dalam koin, dan daftar tangkapan terakhir — tidak disembunyikan di menu.
- **3 spot, jam hari berjalan**: spesies aktif berubah menurut tempat dan
  waktu; arwana muncul saat fajar, sidat lentera hanya di malam muara.
- **Toko nyata**: joran memperjauh lemparan dan menahan larian, umpan/lure
  mempercepat gigitan dan memanggil yang langka, keranjang menaikkan nilai
  jual — semua dibeli dari koin hasil tangkapanmu.
- **Suara sintesis WebAudio**: desis lemparan, plop pelampung, sentakan,
  klik gulungan, percikan, koin, desis air, dan jangkrik malam. Tanpa berkas
  audio eksternal; game berjalan sepenuhnya offline.

## Menjalankan

Buka `game/index.html` di browser, atau sajikan folder `game/` secara statis:

```sh
node serve.ts        # http://127.0.0.1:8977
```

Screenshot deterministik: `?shot=cover|bite|catch|night&seed=1`
(lihat `shots.json`). Bangun keluaran lomba dengan `node main.ts`
(menyalin `game/` + `screenshots/` ke `MAKEFUN_OUTPUT_DIR` dan menulis
`dossier.json`).

## Struktur

```
game/index.html        halaman + kanvas 1280×720
game/src/config.js    spot, gear, keadaan global
game/src/species.js   12 spesies + undian tangkapan
game/src/scenery.js   langit, gunung berkabut, air berkilau
game/src/angler.js    perahu lentera, pemancing, joran melengkung
game/src/fishArt.js   melukis ikan per spesies
game/src/casting.js   lemparan, pelampung, gigitan
game/src/fight.js     pertarungan ritme lari–istirahat
game/src/ledger.js    Buku Hasil (ledger selalu tampil)
game/src/shop.js      toko perlengkapan
game/src/hud.js       HUD, meter tegangan/stamina, kartu spesies
game/src/audio.js     suara sintesis WebAudio
game/src/input.js     mouse + keyboard + sentuh
game/src/shots.js     adegan screenshot deterministik
game/src/main.js      loop utama
```

Lisensi MIT — lihat `LICENSE`.
