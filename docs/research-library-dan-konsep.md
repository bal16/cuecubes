# CueCubes — Research Library & Konsep Webapp

Tanggal: 2026-12-11 · Status: riset awal, repo masih kosong · Belum ada kode produk

## 1. Ringkasan keputusan

**Rekomendasi: MVP pakai `cubing` (cubing.js) + `<twisty-player>`, dibungkus komponen tipis framework pilihan.**
Jangan bangun renderer 3D Rubik dari nol dulu. Three.js custom hanya sebagai jalur
lanjutan bila butuh branding/interaksi yang tidak disediakan cubing.js
(panah 3D kustom, skema warna bebas, highlight layer tertentu).

Alasan: cubing.js sudah menyelesaikan bagian tersulit — parser notasi WCA/SiGN,
model puzzle (kpuzzle), rotasi layer/wide/slice/whole-cube, playback, scramble,
dan rendering 3D — dan dipakai situs resmi komunitas (Twizzle, penerus alg.cubing.net).

## 2. Fakta terverifikasi library utama: cubing.js

Sumber: docs resmi <https://js.cubing.net/cubing/> , <https://js.cubing.net/cubing/twisty/> ,
GitHub `cubing/cubing.js`, `npm view cubing` (cek 2026-12-11).

| Aspek | Fakta |
| --- | --- |
| Paket npm | `cubing`, versi `0.66.1` (pre-1.0) — **PIN versi**, ekspektasi breaking change pada API `experimental*` |
| Lisensi | `MPL-2.0 OR GPL-3.0-or-later` → pilih MPL-2.0 agar aman untuk produk tertutup/komersial; jangan campur kode GPL |
| Ukuran | unpacked ≈ 2,1 MB termasuk Three.js `^0.170.0` sbg dependency — wajib lazy-load per halaman detail, bukan di list |
| Bentuk API | Web Component `<twisty-player>` (vanilla-friendly) + modul `cubing/alg`, `cubing/scramble`, `cubing/twisty`, `cubing/bluetooth` |
| v0 CDN | `https://cdn.cubing.net/v0/js/cubing/twisty` untuk prototyping; produksi sebaiknya npm + bundler |

### Fitur relevan (sudah ada, tidak perlu dibuat)

- **Playback**: play/pause/step bawaan control-panel; kecepatan dapat diatur.
- **Notasi lengkap**: `R U L D F B r l u d f b M S E x y z`, primed `R'`, double `R2`,
  wide, slice, rotasi — via class `Alg` (SiGN/WCA), termasuk `invert()`, `expand()`,
  commutator/conjugate `[R, [U': L']]`.
- **Setup alg untuk kasus nyata** (kunci untuk OLL/PLL/CFOP):
  `experimental-setup-alg="..."` — kubus dimulai dari pola kasus, lalu alg dijalankan.
- **`experimental-setup-anchor="end"`**: alg diakhiri pada keadaan solved (atau pola setup) —
  pola persis yang dibutuhkan halaman detail algoritma.
- **`experimental-stickering="OLL"`** (dan `Cross`): hanya stiker relevan yang ditampilkan
  untuk menunjukkan kasus tahap tertentu (mis. last layer OLL tanpa mengotori layer lain).
- **Visualisasi 2D / `experimental-2D-LL`**: tampilan last-layer 2D — kandidat thumbnail
  daftar OLL/PLL yang jauh lebih ringan daripada puluhan WebGL.
- **Back view**: `back-view="side-by-side" | "top-right" | ...` — lihat sisi belakang tanpa orbit manual.
- **Scramble resmi**: `randomScrambleForEvent("333")` dari `cubing/scramble`
  (catatan: butuh origin server/localhost, tidak jalan di `file://`).
- **Highlight move aktif (JS API experimental)**: `experimentalModel.currentMoveInfo`
  memberi move yang sedang berjalan → bisa menyorot token notasi yang sedang dieksekusi;
  `experimentalModel.timestampRequest` + indexer untuk seek/step per-move.
  API ini ditandai may change sebelum 1.0 — isolasi di satu wrapper.
- **Bluetooth smart cube**: `connectSmartPuzzle()` — fitur fase lanjut, bukan MVP.

Contoh minimal (dari docs resmi):

```html
<script type="module" src="https://cdn.cubing.net/v0/js/cubing/twisty"></script>
<twisty-player
  alg="R U R' U R U2' R'"
  experimental-setup-anchor="end"
  experimental-stickering="OLL"
  back-view="side-by-side"
  hint-facelets="none"
  background="none"
></twisty-player>
```

### Catatan risiko cubing.js

1. Pre-1.0: semua yang berawalan `experimental` bisa berubah/hilang — bungkus di satu komponen
   `CubeViewer` dan tulis tes visual/manual checklist per upgrade versi.
2. Kustomisasi warna stiker/skema warna bebas & panah 3D kustom **belum terbukti mudah**
   dari docs — masuk daftar verifikasi spike (Fase 0), bukan janji MVP.
3. `visualization="2D"` baru didukung beberapa puzzle; `experimental-2D-LL` target 3x3 LL —
   verifikasi performa & tampilan di daftar sebelum dijadikan thumbnail default.

## 3. Alternatif yang dibandingkan

| Opsi | Kelebihan | Kekurangan | Verdict |
| --- | --- | --- | --- |
| **A. cubing.js TwistyPlayer** | Semua di atas; standar komunitas; 2D+3D; scramble & bluetooth gratis | Pre-1.0, API experimental | **Pilih untuk MVP** |
| B. Three.js dari nol | Kontrol penuh: lighting, panah, warna, tema | Harus buat parser notasi, kpuzzle, mapping facelet, animasi layer/slice/wide/rotasi — berminggu-minggu & rawan bug notasi | Fase lanjut bila A mentok |
| C. Three.js + model `cubing/kpuzzle` | Renderer kustom, logika puzzle tetap dari cubing.js | Tetap investasi renderer; colok ke state cubing.js yang experimental | Opsi tengah bila branding butuh |
| D. SVG 2D saja | Ringan, bagus untuk list 57 OLL | Tidak bisa orbit/lihat back/bottom | Pakai **sebagai thumbnail list**, bukan pengganti viewer |
| E. `cubejs` (Kociemba solver) | Solver 3x3 cepat | Bukan visualisasi; hanya berguna fitur "solve my scramble" | Fitur opsional fase akhir |
| F. Embed Twizzle/alg.cubing.net | Nol kerja | Tidak bisa branding/data sendiri, UX patah | Hanya referensi/pembanding |

Pesaing/referensi yang perlu dipelajari polanya (bukan ditiru mentah):
Twizzle (penerus alg.cubing.net, dibangun di atas cubing.js), AlgDB (kini halaman
konstruksi yang mengarahkan ke CubingGG — menunjukkan pasar algoritma harus
dirawat aktif), wiki Speedsolving (dataset 57 OLL / 21 PLL).

## 4. Konsep produk

### Target pengguna (hipotesis — perlu dikonfirmasi)

1. Pemula yang baru belajar notasi (R, Rw, M, x/y/z) — butuh peragaan 1 gerakan looping.
2. Menengah CFOP/Roux yang menghafal OLL/PLL — butuh pengenalan kasus (recognition) + latihan.
3. Siapa pun dengan alg teks — butuh playground: tempel notasi → lihat 3D seketika.

### Informasi & halaman

```
Beranda ── jalur belajar (Notasi → CFOP/Roux → OLL/PLL) + latihan hari ini
Notasi (/notasi) ── kartu per gerakan: mini-viewer 3D looping + panah/highlight layer
Metode (/metode/cfop | /metode/roux) ── tahapan, alg-alg kunci per tahap
Katalog Algoritma (/algoritma?kategori=OLL|PLL|COLL|...)
  └─ list: thumbnail 2D-LL statis ──klik──► Detail
Detail (/algoritma/[id]) ── 1 viewer 3D besar:
  play/pause/step, slider kecepatan, sorotan token aktif, tombol AUF/mirror,
  sudut kamera preset (depan/atas/kanan), back-view side-by-side,
  setup-alg otomatis (kasus ditampilkan, alg menyelesaikan), fingertricks, prasyarat
Playground (/playground) ── input notasi kustom (validasi via Alg parser),
  tombol scramble 333, invert/expand, salin tautan alg (?alg=...)
Trainer (/latihan) ── kuis pengenalan: tampilkan kasus (setup+stickering),
  jawab nama alg / pilih dari opsi, timer, streak, riwayat lokal
Favorit & Koleksi ── localStorage dulu (favorite, mastered, catatan pribadi),
  export/import JSON; akun/cloud hanya bila ada kebutuhan nyata
```

### Model data algoritma (satu JSON/TS per set, kurasi manual)

```ts
interface Algorithm {
  id: string            // "oll-21", "pll-aa"
  name: string          // "OLL 21", "Aa Permutation"
  category: "OLL"|"PLL"|"COLL"|"ZBLL"|"F2L"|"ROUX"|...
  alg: string           // notasi WCA
  setupAlg?: string     // membangkitkan kasus dari solved (utk trainer & stickering)
  recognition: string   // petunjuk mengenali kasus ("kepala ikan" dst.)
  fingertricks?: string
  mirror?: string       // id algoritma cermin, bila ada
  prerequisites?: string[]
  order: number         // urutan belajar yang disarankan
}
```

Dataset awal yang terstandar: 57 OLL + 21 PLL CFOP. Perluas bertahap (COLL, ZBLL,
ROUX LSE/SE, F2L) — jangan keruk situs lain mentah-mentah; notasi adalah fakta,
tetapi teks penjelasan/fingertricks tulis sendiri.

### Prinsip performa (penting)

- List katalog: **nol** WebGL — thumbnail SVG/canvas 2D-LL, dirender saat build
  atau on-demand statis.
- Halaman detail: **satu** TwistyPlayer, module `cubing/twisty` di-lazy-import
  (dynamic import saat halaman dibuka / viewer terdeteksi terlihat).
- Pause/cancel animasi saat tab tidak terlihat; hormati `prefers-reduced-motion`
  (mode step-by-step tanpa animasi otomatis).
- Mobile-first: kontrol playback besar untuk disentuh, kamera bisa di-orbit dengan jari.

## 5. Rencana bertahap

- **Fase 0 — Spike verifikasi (throwaway, ±1 hari):** satu halaman berisi
  1 TwistyPlayer OLL (setup-anchor + stickering), thumbnail 2D-LL di list 10 item,
  highlight token aktif via `currentMoveInfo`, cek wrapper di framework terpilih.
  Output: keputusan lanjut/ganti jalur B/C.
- **Fase 1 — MVP:** Notasi (12+ gerakan looping), Katalog+Detail OLL/PLL,
  Playground, favorit localStorage.
- **Fase 2 — Trainer:** kuis recognition dengan setup-alg acak, skor lokal,
  jadwal pengulangan sederhana (alg yang salah muncul lebih sering).
- **Fase 3 — Pendalaman:** metode CFOP/Roux lengkap, skema warna kustom (bila spike
  membuktikan memungkinkan), smart cube bluetooth, akun sinkron.

## 6. Keputusan (terkonfirmasi user, 2026-12-11)

1. **Fokus MVP**: katalog OLL/PLL **dan** belajar notasi dasar (opsi 1 + 4).
2. **Framework**: **TanStack Start** (`@tanstack/react-start`, file-based TanStack Router;
   route WebGL memakai `ssr: false` / `ssr: 'data-only'` sesuai docs resmi selective SSR).
3. **Bahasa & konvensi**: semua Inggris, i18n-ready (source locale `en`); tooling Bun +
   Tailwind/shadcn + Vitest/oxlint/oxfmt/`bun check` — diatur di `AGENTS.md`.
4. **Dataset**: standar Speedsolving wiki (57 OLL + 21 PLL), teks penjelasan ditulis sendiri.

Detail disepakati di `docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md`.

## 7. Sumber

- <https://js.cubing.net/cubing/> — modul alg/twisty/scramble/bluetooth
- <https://js.cubing.net/cubing/twisty/> — parameter, stickering, 2D-LL, setup alg
- <https://github.com/cubing/cubing.js> — Twizzle sbg penerus alg.cubing.net
- `npm view cubing` 0.66.1 — lisensi MPL-2.0 OR GPL-3.0-or-later, three ^0.170.0
- ctx7 `/cubing/cubing.js` — dokumentasi TwistyPlayer & currentMoveInfo
