export const SUPPORTED_LANGUAGES = ["en", "id", "jv"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

const en = {
  "shell.home": "Home",
  "shell.about": "About",
  "shell.search": "Search",
  "shell.menu": "Menu",
  "shell.allSections": "All sections",
  "shell.darkMode": "Dark mode",
  "shell.lightMode": "Light mode",
  "shell.autoplay": "Autoplay",
  "shell.autoplayLabel": "Autoplay cube animations",
  "shell.languageLabel": "Language",
  "shell.puzzleLabel": "Puzzle: {puzzle}. Switch puzzle",
  "shell.puzzleMenuLabel": "Puzzle",
  "catalog.title": "Algorithms",
  "catalog.allAlgorithms": "All algorithms",
  "notation.title": "Notation",
  "timer.title": "Timer",
  "favorites.title": "Favorites",
  "home.heroDescription":
    "Watch every move from any angle, step through notation one turn at a time, and drill the cases until they stick.",
  "home.heroTitle": "Learn algorithms with 3D playback",
  "home.learningPathHeading": "Learning path",
  "home.morePuzzlesHeading": "More puzzles",
  "home.algorithmOfDayHeading": "Algorithm of the day",
  "home.timerHeading": "Timer",
  "home.favoritesHeading": "Your favorites",
  "home.notationDescription":
    "Every turn symbol for your current puzzle, from face moves to rotations.",
  "home.pllDescription": "Permute the last layer. Start with the most common cases.",
  "home.ollDescription": "Orient the last layer. Fifty-seven cases, one pattern at a time.",
  "home.f2lDescription":
    "Pair a corner with its edge and insert both at once, completing the first two layers in a single move.",
  "home.twoByTwoDescription":
    "Ortega method: 7 OLL and 8 PBL algorithms built from the 3x3 cases you know.",
  "home.pyraminxDescription":
    "Solve the base layer by layer, then finish the last layer with five algorithms.",
  "home.megaminxDescription":
    "Staged last-face method: 32 algorithms for edges, corners, and permutation.",
  "home.fourByFourDescription":
    "Reduction method: centers and paired edges shrink it to a 3x3, plus parity.",
  "home.favoritesEmpty": "Star algorithms to pin them here",
  "home.notFoundTitle": "Page not found",
  "home.notFoundDescription": "The page you are looking for does not exist or was moved.",
  "home.notFoundHome": "Back to home",
  "home.notFoundTimer": "Open the timer",
  "home.favoritesCountOne": "{count} favorited algorithm",
  "home.favoritesCountMany": "{count} favorited algorithms",
  "home.timerOpen": "Open the timer",
  "catalog.subtitle": "{count} algorithms for {puzzle}.",
  "catalog.categoryLabel": "Category",
  "catalog.tabAll": "All",
  "catalog.tabF2l": "F2L",
  "catalog.tabOll": "OLL",
  "catalog.tabPll": "PLL",
  "catalog.tabPatterns": "Patterns",
  "catalog.tabPbl": "PBL",
  "catalog.tabLl": "LL",
  "catalog.tabEdges": "Edges",
  "catalog.tabParity": "Parity",
  "catalog.searchPlaceholder": "Search name or alias",
  "catalog.searchLabel": "Search algorithms",
  "catalog.empty": "No algorithms match your search.",
  "about.title": "About CueCubes",
  "about.heroDescription":
    "CueCubes is a web app for learning Rubik's-cube algorithms with interactive 3D playback. Browse pattern catalogs, study every case on a 3D cube, master the notation, and time your solves across five puzzles, right in your browser.",
  "about.featuresHeading": "What you can do here",
  "about.featureCatalogs":
    "343 algorithms across five puzzles: 3x3x3 (F2L, OLL, PLL), 2x2x2 (Ortega), Pyraminx, Megaminx (staged last layer plus OLL/PLL), and 4x4x4 (reduction and parity). Each case has a generated pattern thumbnail.",
  "about.featureViewer":
    "Interactive 3D detail pages: step through an algorithm move by move, click any token to jump to that move, adjust playback speed, and try your own sequences in the playground.",
  "about.featureNotation":
    "Notation reference for every puzzle, from face turns and slices to wide and inner-slice moves, each explained with a 3D demo.",
  "about.featureTimer":
    "A built-in timer with WCA-format scrambles for the selected puzzle, hold-to-arm start, and best / Ao5 / Ao12 statistics with a persistent solve history.",
  "about.featureFavorites":
    "Favorites and mastered tracking, search from the command palette (Cmd/Ctrl+K), dark mode, and three interface languages. All preferences stay in your browser.",
  "about.learningHeading": "How to learn with CueCubes",
  "about.learningDescription":
    "On 3x3x3, follow CFOP in order: notation first, then F2L, OLL, and PLL. The other puzzles have their own paths. Ortega is the path for 2x2x2 and layer-by-layer is the path for Pyraminx. Megaminx uses a staged last layer, and 4x4x4 uses reduction plus parity. Start from the puzzle switcher in the sidebar.",
  "about.sourcesHeading": "Data sources and credits",
  "about.sourcesDescription":
    "We curate algorithms from the Speedsolving Wiki and SpeedCubeDB, taking the first-listed algorithm per case and verifying it against the cubing.js puzzle model. All recognition text is original writing. The 3D playback and scrambles use cubing.js under the MPL-2.0 license.",
  "about.licenseDescription":
    "CueCubes is released under the PolyForm Noncommercial License 1.0.0, free for personal and noncommercial use. Copyright © 2026 CueCubes contributors.",
  "about.contributeHeading": "Contribute",
  "about.contributeDescription":
    "CueCubes is an open community project. Report a bug, suggest an algorithm or a better recognition tip, or contribute code on GitHub.",
  "about.contributeRepo": "View the repository",
  "about.contributeIssues": "Report an issue",
  "about.privacyHeading": "Privacy",
  "about.privacyDescription":
    "No accounts, no tracking. Favorites, mastered flags, timer history, and settings are stored only in your browser's local storage and never leave your device.",
  "favorites.countOne": "{count} favorite",
  "favorites.countMany": "{count} favorites",
  "favorites.loading": "Loading favorites…",
  "favorites.empty": "No favorites yet. Star an algorithm in the catalog to pin it here.",
  "favorites.browse": "Browse algorithms",
  "notation.subtitle": "Move tokens and what each one turns on the {puzzle}.",
  "notation.variantLabel": "Move variant",
  "notation.modifierQuarter": "One quarter turn in the direction the move is read.",
  "notation.modifierPrime": "One quarter turn in the opposite, counter-clockwise direction.",
  "notation.modifierDouble": "Two quarter turns, a half turn of the layer.",
  "detail.clickTokenHint": "Click a token to jump to that move.",
  "detail.customAlgHint": "Custom algorithm from the playground below.",
  "detail.playgroundDescription": "Try any notation; it replaces the algorithm in the viewer.",
  "timer.hintReady": "Hold space or press and hold the timer, then release to start.",
  "timer.hintArming": "Keep holding…",
  "timer.hintArmed": "Ready. Release to start.",
  "timer.hintRunning": "Running. Press space or tap to stop.",
  "timer.recordedTime": "Recorded {time} seconds.",
  "timer.hintHoldNext": "Hold to start the next scramble.",
  "timer.hintGeneratingNext": "Generating next scramble…",
  "timer.generatingScramble": "Generating scramble…",
  "timer.loadingCube": "Loading cube…",
  "timer.emptyHistory": "No solves yet for {puzzle}. Press space to start the timer.",
  "timer.deleteSolveLabel": "Delete solve {time}",
  "timer.ariaHoldToStart": "Hold to start timer",
  "timer.ariaReleaseToStart": "Release to start timer",
  "timer.ariaStop": "Stop timer",
  "search.palettePlaceholder": "Search algorithms, notation, pages…",
  "search.paletteDescription": "Search algorithms, notation, and pages.",
  "search.empty": "No results found.",
  "search.loading": "Loading search index…",
  "timer.shareLabel": "Share",
  "timer.shareResult": "Share {time}",
  "timer.shareStory": "Story 9:16",
  "timer.shareSquare": "Square 1:1",
  "timer.shareLandscape": "Landscape 16:9",
  "timer.copyLink": "Copy link",
  "timer.copyText": "Copy text",
  "timer.linkCopied": "Link copied",
  "timer.textCopied": "Text copied",
  "timer.shareFailed": "Sharing failed",
  "timer.sharePreparing": "Preparing share…",
  "timer.shareSuccess": "Shared",
  "timer.shareDownloaded": "Image downloaded",
  "timer.shareVariantSolidHatch": "Solid + hatch",
  "timer.shareVariantTransparent": "Transparent",
  "timer.shareVariantTransparentHatch": "Transparent + hatch",
  "timer.sharedResultTitle": "Shared result",
  "timer.sharedDismiss": "Dismiss shared result",
} as const;

export type MessageKey = keyof typeof en;

/** Dataset copy in every language it has been translated into; `en` is the source text and always present. */
export type LocalizedText = Partial<Record<Language, string>> & { en: string };

export function resolveLocalizedText(language: Language, text: LocalizedText): string {
  return text[language] ?? text.en;
}

const id: Record<MessageKey, string> = {
  "shell.home": "Beranda",
  "shell.about": "Tentang",
  "shell.search": "Cari",
  "shell.menu": "Menu",
  "shell.allSections": "Semua bagian",
  "shell.darkMode": "Mode gelap",
  "shell.lightMode": "Mode terang",
  "shell.autoplay": "Autoplay",
  "shell.autoplayLabel": "Animasi kubus autoplay",
  "shell.languageLabel": "Bahasa",
  "shell.puzzleLabel": "Puzzle: {puzzle}. Ganti puzzle",
  "shell.puzzleMenuLabel": "Puzzle",
  "catalog.title": "Algoritma",
  "catalog.allAlgorithms": "Semua algoritma",
  "notation.title": "Notasi",
  "timer.title": "Timer",
  "favorites.title": "Favorit",
  "home.heroDescription":
    "Tonton setiap gerakan dari berbagai sudut, pelajari notasi satu per satu, dan latih kasus-kasusnya sampai melekat.",
  "home.heroTitle": "Pelajari algoritma dengan playback 3D",
  "home.learningPathHeading": "Jalur belajar",
  "home.morePuzzlesHeading": "Puzzle lain",
  "home.algorithmOfDayHeading": "Algoritma hari ini",
  "home.timerHeading": "Timer",
  "home.favoritesHeading": "Favoritmu",
  "home.notationDescription":
    "Setiap simbol putaran untuk puzzle aktifmu, dari gerakan wajah sampai rotasi.",
  "home.pllDescription": "Permutasi lapisan terakhir. Mulai dari kasus yang paling umum.",
  "home.ollDescription":
    "Orientasi lapisan terakhir. Lima puluh tujuh kasus, satu pola pada satu waktu.",
  "home.f2lDescription":
    "Pasangkan corner dengan edge-nya lalu masukkan keduanya sekaligus, menyelesaikan dua layer pertama dalam satu gerakan.",
  "home.twoByTwoDescription":
    "Metode Ortega: 7 OLL dan 8 PBL dibangun dari kasus 3x3 yang sudah kamu tahu.",
  "home.pyraminxDescription":
    "Selesaikan lapisan dasar lapis demi lapis, lalu selesaikan lapisan terakhir dengan lima algoritma.",
  "home.megaminxDescription":
    "Metode last-face bertahap: 32 algoritma untuk edge, corner, dan permutasi.",
  "home.fourByFourDescription":
    "Metode reduksi: center dan edge berpasangan diperkecil menjadi 3x3, plus parity.",
  "home.favoritesEmpty": "Bintangi algoritma untuk menyematkannya di sini",
  "home.notFoundTitle": "Halaman tidak ditemukan",
  "home.notFoundDescription": "Halaman yang kamu cari tidak ada atau sudah dipindahkan.",
  "home.notFoundHome": "Kembali ke beranda",
  "home.notFoundTimer": "Buka timer",
  "home.favoritesCountOne": "{count} algoritma favorit",
  "home.favoritesCountMany": "{count} algoritma favorit",
  "home.timerOpen": "Buka timer",
  "catalog.subtitle": "{count} algoritma untuk {puzzle}.",
  "catalog.categoryLabel": "Kategori",
  "catalog.tabAll": "Semua",
  "catalog.tabF2l": "F2L",
  "catalog.tabOll": "OLL",
  "catalog.tabPll": "PLL",
  "catalog.tabPatterns": "Pola",
  "catalog.tabPbl": "PBL",
  "catalog.tabLl": "LL",
  "catalog.tabEdges": "Edges",
  "catalog.tabParity": "Paritas",
  "catalog.searchPlaceholder": "Cari nama atau alias",
  "catalog.searchLabel": "Cari algoritma",
  "catalog.empty": "Tidak ada algoritma yang cocok dengan pencarianmu.",
  "about.title": "Tentang CueCubes",
  "about.heroDescription":
    "CueCubes adalah web app untuk belajar algoritma Rubik's-cube dengan playback 3D interaktif. Jelajahi katalog pola, pelajari setiap kasus di kubus 3D, kuasai notasinya, dan catat waktumu di lima puzzle, langsung dari browser.",
  "about.featuresHeading": "Yang bisa kamu lakukan di sini",
  "about.featureCatalogs":
    "343 algoritma di lima puzzle: 3x3x3 (F2L, OLL, PLL), 2x2x2 (Ortega), Pyraminx, Megaminx (last layer bertahap plus OLL/PLL), dan 4x4x4 (reduksi dan parity). Setiap kasus punya thumbnail pola hasil generate.",
  "about.featureViewer":
    "Halaman detail 3D interaktif: telusuri algoritma gerakan per gerakan, klik token apa pun untuk melompat ke gerakan itu, atur kecepatan playback, dan coba rangkaianmu sendiri di playground.",
  "about.featureNotation":
    "Referensi notasi untuk setiap puzzle, dari gerakan wajah dan slice sampai wide dan inner-slice, masing-masing dijelaskan dengan demo 3D.",
  "about.featureTimer":
    "Timer bawaan dengan scramble format WCA untuk puzzle terpilih, mulai dengan tahan-untuk-arm, dan statistik best / Ao5 / Ao12 dengan riwayat solve yang tersimpan.",
  "about.featureFavorites":
    "Pelacakan favorit dan mastered, pencarian lewat palet perintah (Cmd/Ctrl+K), mode gelap, dan tiga bahasa antarmuka. Semua preferensi tetap di browsermu.",
  "about.learningHeading": "Cara belajar dengan CueCubes",
  "about.learningDescription":
    "Di 3x3x3, ikuti CFOP secara berurutan: notasi dulu, lalu F2L, OLL, dan PLL. Puzzle lain punya jalurnya sendiri. Ortega untuk 2x2x2 dan layer-by-layer untuk Pyraminx. Megaminx memakai last layer bertahap, sedangkan 4x4x4 memakai reduksi plus parity. Mulai dari pengalih puzzle di sidebar.",
  "about.sourcesHeading": "Sumber data dan kredit",
  "about.sourcesDescription":
    "Kami mengkurasi algoritma dari Speedsolving Wiki dan SpeedCubeDB, memakai algoritma pertama per kasus yang terverifikasi melawan model puzzle cubing.js. Semua teks recognition adalah tulisan asli. Playback 3D dan scramble memakai cubing.js dengan lisensi MPL-2.0.",
  "about.licenseDescription":
    "CueCubes dirilis dengan PolyForm Noncommercial License 1.0.0, gratis untuk penggunaan pribadi dan nonkomersial. Copyright © 2026 kontributor CueCubes.",
  "about.contributeHeading": "Berkontribusi",
  "about.contributeDescription":
    "CueCubes adalah proyek komunitas terbuka. Laporkan bug, usulkan algoritma atau tips recognition yang lebih baik, atau berkontribusi kode di GitHub.",
  "about.contributeRepo": "Lihat repository",
  "about.contributeIssues": "Laporkan masalah",
  "about.privacyHeading": "Privasi",
  "about.privacyDescription":
    "Tanpa akun, tanpa pelacakan. Favorit, tanda mastered, riwayat timer, dan pengaturan hanya disimpan di local storage browsermu dan tidak pernah meninggalkan perangkatmu.",
  "favorites.countOne": "{count} favorit",
  "favorites.countMany": "{count} favorit",
  "favorites.loading": "Memuat favorit…",
  "favorites.empty":
    "Belum ada favorit. Bintangi algoritma di katalog untuk menyematkannya di sini.",
  "favorites.browse": "Jelajahi algoritma",
  "notation.subtitle": "Token gerakan dan apa yang diputar pada {puzzle}.",
  "notation.variantLabel": "Varian gerakan",
  "notation.modifierQuarter": "Satu perempat putaran searah cara gerakan dibaca.",
  "notation.modifierPrime": "Satu perempat putaran ke arah sebaliknya, berlawanan arah jarum jam.",
  "notation.modifierDouble": "Dua perempat putaran, setengah putaran pada lapisan.",
  "detail.clickTokenHint": "Klik token untuk melompat ke gerakan itu.",
  "detail.customAlgHint": "Algoritma khusus dari playground di bawah.",
  "detail.playgroundDescription": "Coba notasi apa pun; itu akan menggantikan algoritma di viewer.",
  "timer.hintReady": "Tahan space atau tekan dan tahan timer, lalu lepas untuk mulai.",
  "timer.hintArming": "Tetap tahan…",
  "timer.hintArmed": "Siap. Lepas untuk mulai.",
  "timer.hintRunning": "Berjalan. Tekan space atau ketuk untuk berhenti.",
  "timer.recordedTime": "Tercatat {time} detik.",
  "timer.hintHoldNext": "Tahan untuk memulai scramble berikutnya.",
  "timer.hintGeneratingNext": "Membuat scramble berikutnya…",
  "timer.generatingScramble": "Membuat scramble…",
  "timer.loadingCube": "Memuat kubus…",
  "timer.emptyHistory": "Belum ada solve untuk {puzzle}. Tekan space untuk memulai timer.",
  "timer.deleteSolveLabel": "Hapus solve {time}",
  "timer.ariaHoldToStart": "Tahan untuk memulai timer",
  "timer.ariaReleaseToStart": "Lepas untuk memulai timer",
  "timer.ariaStop": "Hentikan timer",
  "search.palettePlaceholder": "Cari algoritma, notasi, halaman…",
  "search.paletteDescription": "Cari algoritma, notasi, dan halaman.",
  "search.empty": "Tidak ada hasil yang ditemukan.",
  "search.loading": "Memuat indeks pencarian…",
  "timer.shareLabel": "Bagikan",
  "timer.shareResult": "Bagikan {time}",
  "timer.shareStory": "Story 9:16",
  "timer.shareSquare": "Kotak 1:1",
  "timer.shareLandscape": "Landscape 16:9",
  "timer.copyLink": "Salin tautan",
  "timer.copyText": "Salin teks",
  "timer.linkCopied": "Tautan disalin",
  "timer.textCopied": "Teks disalin",
  "timer.shareFailed": "Berbagi gagal",
  "timer.sharePreparing": "Menyiapkan…",
  "timer.shareSuccess": "Dibagikan",
  "timer.shareDownloaded": "Gambar terunduh",
  "timer.shareVariantSolidHatch": "Solid + arsiran",
  "timer.shareVariantTransparent": "Transparan",
  "timer.shareVariantTransparentHatch": "Transparan + arsiran",
  "timer.sharedResultTitle": "Hasil dibagikan",
  "timer.sharedDismiss": "Tutup hasil dibagikan",
};

const jv: Record<MessageKey, string> = {
  "shell.home": "Beranda",
  "shell.about": "Babagan",
  "shell.search": "Goleki",
  "shell.menu": "Menu",
  "shell.allSections": "Kabeh bagean",
  "shell.darkMode": "Mode peteng",
  "shell.lightMode": "Mode padhang",
  "shell.autoplay": "Autoplay",
  "shell.autoplayLabel": "Animasi kubus autoplay",
  "shell.languageLabel": "Basa",
  "shell.puzzleLabel": "Puzzle: {puzzle}. Ganti puzzle",
  "shell.puzzleMenuLabel": "Puzzle",
  "catalog.title": "Algoritma",
  "catalog.allAlgorithms": "Kabeh algoritma",
  "notation.title": "Notasi",
  "timer.title": "Timer",
  "favorites.title": "Favorit",
  "home.heroDescription":
    "Delengen saben gerakan saka endi wae, sinau notasi siji-siji, lan latihanen kasus-kasuse nganti apal.",
  "home.heroTitle": "Sinau algoritma nganggo playback 3D",
  "home.learningPathHeading": "Dalan sinau",
  "home.morePuzzlesHeading": "Puzzle liyane",
  "home.algorithmOfDayHeading": "Algoritma dina iki",
  "home.timerHeading": "Timer",
  "home.favoritesHeading": "Favoritmu",
  "home.notationDescription":
    "Saben lambang puteran kanggo puzzle-mu saiki, saka gerakan wajah nganti rotasi.",
  "home.pllDescription": "Ngatur ulang lapisan terakhir. Awalana saka kasus sing paling umum.",
  "home.ollDescription":
    "Ngatur orientasi lapisan terakhir. Limang puluh pitu kasus, siji pola saben wektu.",
  "home.f2lDescription":
    "Pasangna corner karo edge-ne banjur lebokna loro-lorone bebarengan, ngrampungi rong lapisan pisanan ing siji gerakan.",
  "home.twoByTwoDescription":
    "Metode Ortega: 7 OLL lan 8 PBL dibangun saka kasus 3x3 sing wis kokkenal.",
  "home.pyraminxDescription":
    "Rampungna lapisan dasar siji-siji, banjur rampungna lapisan terakhir nganggo lima algoritma.",
  "home.megaminxDescription":
    "Metode last-face bertahap: 32 algoritma kanggo edge, corner, lan permutasi.",
  "home.fourByFourDescription":
    "Metode reduksi: center lan edge pasangan dikecilake dadi 3x3, plus parity.",
  "home.favoritesEmpty": "Bintangna algoritma supaya kesemat ing kene",
  "home.notFoundTitle": "Kaca ora ditemokna",
  "home.notFoundDescription": "Kaca sing kokgoleki ora ana utawa wis dipindah.",
  "home.notFoundHome": "Bali menyang beranda",
  "home.notFoundTimer": "Bukak timer",
  "home.favoritesCountOne": "{count} algoritma favorit",
  "home.favoritesCountMany": "{count} algoritma favorit",
  "home.timerOpen": "Bukak timer",
  "catalog.subtitle": "{count} algoritma kanggo {puzzle}.",
  "catalog.categoryLabel": "Kategori",
  "catalog.tabAll": "Kabeh",
  "catalog.tabF2l": "F2L",
  "catalog.tabOll": "OLL",
  "catalog.tabPll": "PLL",
  "catalog.tabPatterns": "Pola",
  "catalog.tabPbl": "PBL",
  "catalog.tabLl": "LL",
  "catalog.tabEdges": "Edges",
  "catalog.tabParity": "Paritas",
  "catalog.searchPlaceholder": "Goleki jeneng utawa alias",
  "catalog.searchLabel": "Goleki algoritma",
  "catalog.empty": "Ora ana algoritma sing cocog karo panelusuranmu.",
  "about.title": "Babagan CueCubes",
  "about.heroDescription":
    "CueCubes iku web app kanggo sinau algoritma Rubik's-cube kanthi playback 3D interaktif. Jelajahna katalog pola, sinau saben kasus ing kubus 3D, kuosonana notasine, lan cathetna wektumu ing limang puzzle, langsung saka browser.",
  "about.featuresHeading": "Sing bisa koklakoni ing kene",
  "about.featureCatalogs":
    "343 algoritma ing limang puzzle: 3x3x3 (F2L, OLL, PLL), 2x2x2 (Ortega), Pyraminx, Megaminx (last layer bertahap plus OLL/PLL), lan 4x4x4 (reduksi lan parity). Saben kasus nganggo thumbnail pola asil generate.",
  "about.featureViewer":
    "Kaca detail 3D interaktif: telusurana algoritma gerakan siji-siji, klik token apa wae kanggo mlumpat menyang gerakan iku, aturana kacepetan playback, lan cobana rangkaiyanmu dhewe ing playground.",
  "about.featureNotation":
    "Referensi notasi kanggo saben puzzle, saka gerakan wajah lan slice nganti wide lan inner-slice, saben-saben dijlentrehake nganggo demo 3D.",
  "about.featureTimer":
    "Timer bawaan kanthi scramble format WCA kanggo puzzle sing dipilih, miwiti karo tahan-kanggo-arm, lan statistik best / Ao5 / Ao12 kanthi riwayat solve sing kesimpen.",
  "about.featureFavorites":
    "Pelacakan favorit lan mastered, panelusuran liwat palet prentah (Cmd/Ctrl+K), mode peteng, lan telung basa antarmuka. Kabeh pilihan tetep ing browsermu.",
  "about.learningHeading": "Carane sinau nganggo CueCubes",
  "about.learningDescription":
    "Ing 3x3x3, melu CFOP kanthi urutan: notasi dhisik, banjur F2L, OLL, lan PLL. Puzzle liyane nduweni dalane dhewe. Ortega kanggo 2x2x2 lan layer-by-layer kanggo Pyraminx. Megaminx nganggo last layer bertahap, dene 4x4x4 nganggo reduksi plus parity. Awitna saka pangalih puzzle ing sidebar.",
  "about.sourcesHeading": "Sumber data lan kredit",
  "about.sourcesDescription":
    "Kita ngkurasi algoritma saka Speedsolving Wiki lan SpeedCubeDB, nganggo algoritma pisanan saben kasus sing diverifikasi nglawan model puzzle cubing.js. Kabeh teks recognition iku tulisan asli. Playback 3D lan scramble nganggo cubing.js kanthi lisensi MPL-2.0.",
  "about.licenseDescription":
    "CueCubes dirilis nganggo PolyForm Noncommercial License 1.0.0, gratis kanggo panggunaan pribadi lan nonkomersial. Copyright © 2026 kontributor CueCubes.",
  "about.contributeHeading": "Nyumbang",
  "about.contributeDescription":
    "CueCubes iku proyek komunitas terbuka. Lapurana bug, usulna algoritma utawa tips recognition sing luwih apik, utawa nyumbanga kode ing GitHub.",
  "about.contributeRepo": "Delengen repository",
  "about.contributeIssues": "Lapurana masalah",
  "about.privacyHeading": "Privasi",
  "about.privacyDescription":
    "Tanpa akun, tanpa pelacakan. Favorit, tandha mastered, riwayat timer, lan setelan mung kesimpen ing local storage browsermu lan ora tau ninggalake pirantimu.",
  "favorites.countOne": "{count} favorit",
  "favorites.countMany": "{count} favorit",
  "favorites.loading": "Lagi mbukak favorit…",
  "favorites.empty": "Durung ana favorit. Bintangna algoritma ing katalog supaya kesemat ing kene.",
  "favorites.browse": "Jelajahna algoritma",
  "notation.subtitle": "Token gerakan lan apa sing diputer ing {puzzle}.",
  "notation.variantLabel": "Varian gerakan",
  "notation.modifierQuarter": "Seprapat puteran searah karo arah maca gerakan.",
  "notation.modifierPrime": "Seprapat puteran arah kosok baline, nglawan arah puteran jam.",
  "notation.modifierDouble": "Rong seprapat puteran, separo puteran lapisane.",
  "detail.clickTokenHint": "Klik tokene kanggo mlumpat menyang gerakan iku.",
  "detail.customAlgHint": "Algoritma khusus saka playground ing ngisor.",
  "detail.playgroundDescription": "Coba notasi apa wae; iku bakal ngganti algoritma ing viewer.",
  "timer.hintReady": "Tahana space utawa penceten lan tahana timere, banjur culna kanggo miwiti.",
  "timer.hintArming": "Tetepa ditahan…",
  "timer.hintArmed": "Wis siap. Uculna kanggo miwiti.",
  "timer.hintRunning": "Mlaku. Pencet space utawa ndemok kanggo mungkasi.",
  "timer.recordedTime": "Kacathet {time} detik.",
  "timer.hintHoldNext": "Tahana kanggo miwiti scramble sabanjure.",
  "timer.hintGeneratingNext": "Nggawe scramble sabanjure…",
  "timer.generatingScramble": "Nggawe scramble…",
  "timer.loadingCube": "Lagi mbukak kubus…",
  "timer.emptyHistory": "Durung ana solve kanggo {puzzle}. Pencet space kanggo miwiti timere.",
  "timer.deleteSolveLabel": "Busak solve {time}",
  "timer.ariaHoldToStart": "Tahana kanggo miwiti timer",
  "timer.ariaReleaseToStart": "Uculna kanggo miwiti timer",
  "timer.ariaStop": "Mungkasi timer",
  "search.palettePlaceholder": "Goleki algoritma, notasi, kaca…",
  "search.paletteDescription": "Goleki algoritma, notasi, lan kaca.",
  "search.empty": "Ora ana asil sing ditemokake.",
  "search.loading": "Lagi mbukak indeks panelusuran…",
  "timer.shareLabel": "Bagi",
  "timer.shareResult": "Bagi {time}",
  "timer.shareStory": "Story 9:16",
  "timer.shareSquare": "Kothak 1:1",
  "timer.shareLandscape": "Landscape 16:9",
  "timer.copyLink": "Taru pranala",
  "timer.copyText": "Taru teks",
  "timer.linkCopied": "Pranala wis ditiru",
  "timer.textCopied": "Teks wis ditiru",
  "timer.shareFailed": "Gagal mbagi",
  "timer.sharePreparing": "Nyawisna…",
  "timer.shareSuccess": "Wis dibagi",
  "timer.shareDownloaded": "Gambar wis diundhuh",
  "timer.shareVariantSolidHatch": "Solid + arsiran",
  "timer.shareVariantTransparent": "Transparan",
  "timer.shareVariantTransparentHatch": "Transparan + arsiran",
  "timer.sharedResultTitle": "Asil sing dibagi",
  "timer.sharedDismiss": "Tutup asil sing dibagi",
};

export const messages: Record<Language, Record<MessageKey, string>> = { en, id, jv };

export function t(language: Language, key: MessageKey): string {
  return messages[language][key];
}

export function formatMessage(template: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    template,
  );
}
