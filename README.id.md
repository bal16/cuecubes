# CueCubes

[English](README.md) | **Bahasa Indonesia**

**Pelajari algoritma kubus Rubik dengan playback 3D interaktif.**

[![Lisensi: Nonkomersial](https://img.shields.io/badge/License-Noncommercial-blueviolet?style=flat-square)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square)](#)
[![Didukung cubing.js](https://img.shields.io/badge/Powered%20by-cubing.js%200.66.1-orange?style=flat-square)](#technology-stack)

CueCubes adalah web app untuk mempelajari algoritma speedcubing di berbagai
puzzle. Jelajahi katalog algoritma dengan pola yang mudah dikenali, pelajari
setiap kasus di kubus 3D interaktif, kuasai notasinya, dan berlatih dengan
timer bawaan serta scramble dari pembuatan acak yang wajar.

## Sorotan

- **Katalog algoritma** untuk 3x3x3 (F2L, OLL, PLL, Patterns), 2x2x2
  (Ortega/PBL), Pyraminx dan Megaminx (set last-layer), dan 4x4x4 (Edges,
  Parity, OLL, PLL), masing-masing dengan thumbnail pola hasil generate,
  pencarian, dan filter kategori.
- **Halaman detail 3D interaktif** (didukung cubing.js): telusuri algoritma
  gerakan per gerakan, klik token mana pun untuk melompat ke gerakan itu,
  sesuaikan kecepatan playback, dan coba algoritma khusus di playground.
- **Referensi notasi** dalam notasi WCA/SiGN: setiap simbol putaran, slice,
  dan rotasi dijelaskan dengan demo 3D berulang.
- **Timer dengan scramble yang benar**: mulai tahan-untuk-arm (keyboard
  atau sentuh), scramble random-state bila didukung, statistik best / Ao5 /
  Ao12 per puzzle, dan riwayat solve yang persisten. Scramble selalu
  mengikuti puzzle yang sedang dipilih.
- **Pelacakan favorit dan mastered** yang tersimpan secara lokal.
- **Antarmuka yang terasa seperti aplikasi native**: layout dokumentasi
  terinspirasi Scalar (sidebar dua lapis, rel penampil sticky), desain
  dark-first dengan mode terang pastel krem, deskripsi dan petunjuk dalam
  bahasa Inggris, Indonesia, dan Jawa, serta aksesibilitas keyboard dan
  sentuh penuh.
- **Jalur belajar di home** dari notasi melalui F2L, OLL, sampai PLL, plus
  algoritma hari ini.

## Teknologi yang dipakai

| Aspek                     | Pilihan                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime & pengelola paket | [Bun](https://bun.sh)                                                                                                                                                                   |
| Framework                 | [TanStack Start](https://tanstack.com/start) + TanStack Router (route berbasis file, SSR untuk halaman katalog/teks, 3D khusus client)                                                  |
| UI                        | React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui di atas primitif Base UI, ikon Phosphor                                                                                       |
| **Mesin 3D kubus**        | **[cubing.js](https://github.com/cubing/cubing.js) 0.66.1**: visualisasi TwistyPlayer, parsing/validasi `cubing/alg`, dan scramble random-state berbasis worker lewat `cubing/scramble` |
| State client              | Zustand (preferensi, favorit, riwayat timer)                                                                                                                                            |
| Tooling                   | Vite, Vitest, oxlint, oxfmt, typechecking native Bun                                                                                                                                    |

Halaman katalog, notasi, dan detail memasang paling banyak satu penampil
kubus yang dimuat secara lazy. Halaman daftar menggambar thumbnail SVG
ringan hasil generate, sehingga penjelajahan tetap cepat dan bebas WebGL.

## Memulai

Prasyarat: [Bun](https://bun.sh) (satu-satunya pengelola paket proyek ini).

```sh
bun install     # instal dependensi
bun run dev     # jalankan dev server di http://localhost:3000
bun run build   # build produksi
bun run preview # pratinjau build produksi
```

### Quality gate

```sh
bunx oxlint .          # lint
bunx oxfmt --check .   # cek format
bun run typecheck      # typecheck (native Bun)
bunx vitest run        # test, termasuk validasi dataset
```

Setiap string algoritma dan scramble di dataset diparsing dengan
`cubing/alg` di test, sehingga entri notasi yang tidak valid membuat build
gagal.

## Struktur proyek

```
src/
  routes/        File rute TanStack yang tipis (merender layar fitur)
  features/      Modul fitur (catalog, notation, timer, home, favorites)
  components/    UI bersama: cube/ (CubeViewer), ui/ (shadcn), layout/, thumbnail
  stores/        State client persisten untuk seluruh aplikasi
  i18n/          Katalog pesan (en sumber, terjemahan id dan jv)
  types/         Tipe domain yang dipakai bersama
docs/            Catatan riset dan spesifikasi desain yang disetujui
```

Data domain disimpan sebagai record polos yang siap CMS (id UUIDv7, slug
stabil, urutan eksplisit) di balik antarmuka repository, sehingga dataset
lokal nantinya bisa diganti CMS atau database tanpa menyentuh komponen.

## Dukungan browser

Dikembangkan dan diverifikasi di Chrome/Chromium dan Firefox terkini.
Penampil 3D dirender lewat cubing.js. Perhatikan bahwa Firefox memerlukan
perhatian khusus pada gaya display `<twisty-player>`, yang ditangani oleh
wrapper penampil.

## Lisensi

Dirilis di bawah [PolyForm Noncommercial License 1.0.0](LICENSE):
penggunaan pribadi, riset, edukasi, dan penggunaan nonkomersial lain
diizinkan, sedangkan penggunaan komersial tidak diizinkan tanpa izin
tertulis sebelumnya dari pemegang hak cipta.

Proyek ini didukung oleh [cubing.js](https://github.com/cubing/cubing.js),
yang berlisensi ganda MPL-2.0 atau GPL-3.0-or-later. CueCubes memakai
ketentuan MPL-2.0 untuk penggunaan cubing.js. Layout terinspirasi dari
desain referensi API Scalar. CueCubes tidak berafiliasi dengan Scalar atau
WCA.
