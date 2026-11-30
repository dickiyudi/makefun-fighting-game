# Ember Clash — Duel Dua Pemain

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-best--two--player--fighting--game-orange)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![make.fun entry](https://img.shields.io/badge/make.fun-entry-dickiyudi%2Fmakefun--fighting--game-blue)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![make.fun rank](https://img.shields.io/badge/make.fun-rank-2nd%20round%20of%204-blueviolet)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**ROKA** (api, oranye-merah) melawan **NIXA** (es, biru-putih) di dojo gunung
berapi saat senja. Game tarung 2 pemain lengkap di satu layar: health bar besar,
timer 60 detik, best-of-3, pukulan, tendangan, blok, lompat, hit-stop, screen
shake, partikel api & es, dan suara WebAudio — semuanya digambar dan dibuat
dengan kode, tanpa file eksternal dan tanpa network.

## Cara main

Buka `game/index.html` di desktop Chrome (atau `node serve.ts`, lalu
http://localhost:8080), tekan **Enter** / klik untuk mulai.

|  | P1 — ROKA | P2 — NIXA |
| --- | --- | --- |
| Gerak | A / D | ← / → |
| Lompat | W | ↑ |
| Blok | S | ↓ |
| Pukul (cepat, damage kecil) | F | K |
| Tendang (lambat, jauh, damage besar) | G | L |

Ronde berakhir saat satu petarung KO atau waktu habis (HP lebih banyak menang
ronde). Menang 2 ronde = juara. Di layar pemenang, tekan **R** untuk main lagi.

## Struktur

- `game/index.html` — halaman game (canvas 1280×720)
- `game/src/config.js` — semua angka tuning & data petarung
- `game/src/world.js` — aturan main: alur match, fisika, kombat, best-of-3
- `game/src/fighters.js` — tubuh, siluet & pose kedua petarung
- `game/src/arena.js` — dojo gunung berapi: langit senja, gunung, obor, lantai
- `game/src/particles.js` — bara, percikan api, serpihan es, confetti
- `game/src/render.js` — HUD, layar judul, pengumuman, layar pemenang
- `game/src/input.js` — keyboard dua pemain
- `game/src/audio.js` — semua suara via WebAudio (tanpa file audio)
- `game/src/shots.js` — adegan screenshot `?shot=title|fight|block|ko`
- `game/src/main.js` — loop utama & pengait test `window.__ember`
- `main.ts` — program hand-in: menyalin `game/` + `screenshots/` dan menulis
  `dossier.json` (jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts`)

## Screenshot

`?shot=title` layar judul, `?shot=fight` pukulan kena, `?shot=block` blok
dengan spark biru, `?shot=ko` layar pemenang. Screenshot ada di `screenshots/`.
