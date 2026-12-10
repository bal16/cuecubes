# CueCubes MVP — Design Doc

Tanggal: 2026-12-11 · Status: menunggu approval user sebelum implementasi

## Intent & why

Webapp belajar algoritma Rubik 3x3 dengan visualisasi 3D interaktif, karena
panah 2D tunggal membingungkan untuk gerakan layer/slice/wide dan tidak bisa
menunjukkan sisi belakang/bawah. Pengguna memilih dua fokus MVP sekaligus:
**(1) katalog OLL/PLL** dan **(4) belajar notasi dasar** — notasi sebagai pintu
masuk pemula, katalog sebagai isi utama.

## Goals / Non-goals / Anti-goals

Goals MVP:

- Katalog 57 OLL + 21 PLL: list ringan (thumbnail 2D-LL), detail dengan **satu**
  viewer 3D, setup-alg kasus, stickering OLL, playback + step + kecepatan,
  sorotan token notasi yang sedang berjalan.
- Halaman Notasi: kartu per gerakan (`R R' R2 Rw M S E x y z` dst.) dengan
  mini-viewer looping pelan dan penjelasan bahasa Indonesia.
- Favorit lokal (localStorage), UI i18n-ready dengan source locale Inggris (`en`);
  locale lain (termasuk `id`) cukup menambah katalog pesan — lihat `AGENTS.md`.

Non-goals MVP: trainer/kuis recognition, akun/cloud sync, smart-cube bluetooth,
metode Roux/CFOP lengkap, skema warna bebas, solver Kociemba, PWA offline penuh.

Anti-goal (dianggap gagal bila terjadi):

- List katalog menjalankan puluhan instance WebGL sekaligus.
- Kode produk bergantung langsung pada API `experimental*` cubing.js di banyak tempat.
- Dataset OLL/PLL hasil scrape mentah tanpa kurasi/validasi parser.

## Constraints (terverifikasi)

- `cubing` npm `0.66.1`, lisensi `MPL-2.0 OR GPL-3.0-or-later` → pin versi, pilih MPL-2.0.
- cubing.js pre-1.0; atribut `experimental-*` dan `experimentalModel` dapat berubah.
- Bundle cubing ≈2,1 MB (termasuk three) → lazy-load hanya di halaman yang butuh 3D.
- Scramble `cubing/scramble` butuh origin http(s)/localhost, tidak jalan di `file://`.

## Approaches considered

1. **cubing.js TwistyPlayer langsung (DIPILIH)** — parser WCA/SiGN, kpuzzle,
   animasi layer/slice/wide/rotasi, setup-alg, stickering, 2D-LL, scramble sudah ada.
   Tradeoff: kustomisasi visual terbatas API experimental; dimitigasi wrapper tunggal.
2. Three.js + `cubing/kpuzzle` — renderer kustom, logika puzzle tetap dari cubing.js.
   Ditunda: investasi renderer belum terbukti perlu untuk MVP.
3. Three.js dari nol — kontrol penuh, tapi parser+model+animasi dari nol; dibuang
   untuk MVP karena biaya/risiko notasi tinggi tanpa manfaat pengguna awal.
4. SVG 2D saja — hanya dipakai sebagai thumbnail list, bukan viewer utama.

Keputusan user: framework **TanStack Start**, fokus MVP **katalog OLL/PLL + notasi**.
Konvensi pengembangan **Bun + Tailwind/shadcn + Vitest/oxlint/oxfmt/`bun check`**,
semua dalam Bahasa Inggris i18n-ready, diatur di `AGENTS.md` (repo root).

## Bagian “how” yang diputuskan

### Stack

- TanStack Start (`@tanstack/react-start` 1.170.1 saat riset) + TanStack Router
  file-based routes, TypeScript.
- `cubing` dipin (mis. `0.66.1`) dan hanya diimpor di client:
  - Route katalog & notasi: SSR untuk SEO/konten teks; viewer dimuat client-only.
  - Route detail alg/notasi yang butuh WebGL: `ssr: false` pada route,
    atau komponen `CubeViewer` dengan `ssr: 'data-only'` + dynamic import —
    dipilih di spike Fase 0 berdasarkan perilaku hydration aktual.
- Wrapper tunggal `CubeViewer` (React): membuat/memasang `<twisty-player>`
  via ref/effect, mengekspos props terbatas (`alg`, `setupAlg`, `stickering`,
  `visualization`, `backView`, `speed`, `onCurrentMove`) dan membungkus semua
  akses `experimental*` dalam satu file. TSX memakai intrinsic element kustom
  hanya di dalam wrapper ini.

### Halaman & rute (MVP)

- `/` — beranda jalur belajar: mulai dari Notasi → PLL → OLL; kartu
  “alg hari ini”; akses favorit.
- `/notasi` dan `/notasi/$move` — daftar gerakan + detail looping
  (`control-panel` minimal, hint-facelets none), penjelasan ID, tombol
  “lihat dalam alg” yang menaut ke playground mini di detail.
- `/algoritma` — katalog; query `?kategori=OLL|PLL`; list memakai thumbnail
  2D-LL statis/on-demand, **tanpa** WebGL; filter teks & status favorit/mastered.
- `/algoritma/$id` — detail: satu CubeViewer besar (`setup-anchor=end`,
  stickering sesuai kategori bila didukung), kontrol play/pause/step,
  slider kecepatan, token notasi tersorot sinkron (`currentMoveInfo`),
  tombol AUF/putar kamera preset, back-view side-by-side,
  recognition tips + fingertricks (teks kurasi sendiri), algoritma cermin bila ada,
  input alg kustom (playground mini: validasi via `Alg`, tampilkan error posisi).
- `/favorit` — daftar dari localStorage; tandai mastered; export JSON.

(Stream trainer `/latihan` sengaja fase 2 dengan data yang sama: shuffle
`setupAlg` + stickering sebagai soal.)

### Data

- `src/data/algorithms.ts` (atau JSON per kategori): 57 OLL + 21 PLL dengan
  fields `id,name,category,alg,setupAlg?,recognition,fingertricks?,mirrorOf?,order`.
  `setupAlg` opsional; bila kosong detail memakai `setup-anchor=end` saja.
- `src/data/notation.ts`: gerakan dasar + wide/slice/rotasi: nama ID, arti,
  alg satu gerakan, contoh gabungan.
- Semua `alg` divalidasi saat build/test dengan parser `cubing/alg` (`new Alg(...)`)
  — dataset tidak valid = build test gagal.
- Sumber notasi: standar Speedsolving wiki (fakta notasi); teks penjelasan ditulis sendiri.

### Performa & aksesibilitas

- Dynamic import `cubing/twisty` hanya saat viewer pertama kali terlihat/mount.
- Viewer di-pause/dispose saat unmount; halaman list tidak me-mount WebGL sama sekali.
- Kontrol playback ≥44px untuk sentuh; orbit dengan pointer/touch bawaan player.
- Hormati `prefers-reduced-motion`: autoplay mati, step mode.
- Warna stiker/status bukan satu-satunya penanda (label teks pada kasus).

### State lokal

- `localStorage` keys berversi (`cuecubes:favorites:v1`, `cuecubes:mastered:v1`)
  dibaca hanya di client (route terkait `ssr:false` atau effect).

## Spike Fase 0 (sebelum MVP penuh, throwaway)

Satu halaman membuktikan: (a) CubeViewer di TanStack Start tanpa hydration error,
(b) `experimental-stickering="OLL"` + `setup-anchor=end` untuk 1 OLL & 1 PLL,
(c) thumbnail 2D-LL untuk 10 item list & biayanya, (d) highlight token via
`currentMoveInfo`, (e) kecepatan playback. Kegagalan (b)/(c) → fallback:
detail tanpa stickering (setup-anchor saja) dan thumbnail SVG 2D generatif sendiri.

## Yang tersisa untuk builder

- Cara generatif thumbnail 2D (reuse visualisasi player vs render SVG), diputus dari spike,
- Strategi hosting (statis penuh vs server Start) sesuai deploy target.
- Setup tooling mengikuti `AGENTS.md` persis (Bun, oxlint/oxfmt, `bun check --no-script`,
  Vitest, Tailwind + shadcn/ui); verifikasi API library via Context7 saat setup.
