export const SUPPORTED_LANGUAGES = ["en", "id", "jv"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

const en = {
  "home.heroDescription":
    "Watch every move from any angle, step through notation one turn at a time, and drill the cases until they stick.",
  "home.notationDescription":
    "Every turn symbol for your current puzzle, from face moves to rotations.",
  "home.pllDescription": "Permute the last layer. Start with the most common cases.",
  "home.ollDescription": "Orient the last layer. Fifty-seven cases, one pattern at a time.",
  "home.f2lDescription":
    "Pair a corner with its edge and insert both at once — the first two layers in one move.",
  "home.twoByTwoDescription":
    "Ortega method: 7 OLL and 8 PBL algorithms built from the 3x3 cases you know.",
  "home.pyraminxDescription":
    "Solve the base layer by layer, then finish the last layer with five algorithms.",
  "home.megaminxDescription":
    "Staged last-face method: 32 algorithms for edges, corners, and permutation.",
  "home.fourByFourDescription":
    "Reduction method: centers and paired edges shrink it to a 3x3 — plus parity.",
  "home.favoritesEmpty": "Star algorithms to pin them here",
  "home.notFoundTitle": "Page not found",
  "home.notFoundDescription": "The page you are looking for does not exist or was moved.",
  "home.notFoundHome": "Back to home",
  "home.notFoundTimer": "Open the timer",
  "home.favoritesCountOne": "{count} favorited algorithm",
  "home.favoritesCountMany": "{count} favorited algorithms",
  "catalog.subtitle": "{count} algorithms for {puzzle}.",
  "catalog.searchPlaceholder": "Search name or alias",
  "catalog.searchLabel": "Search algorithms",
  "catalog.empty": "No algorithms match your search.",
  "favorites.countOne": "{count} favorite",
  "favorites.countMany": "{count} favorites",
  "favorites.loading": "Loading favorites…",
  "favorites.empty": "No favorites yet. Star an algorithm in the catalog to pin it here.",
  "notation.subtitle": "Move tokens and what each one turns on the {puzzle}.",
  "notation.modifierQuarter": "One quarter turn in the direction the move is read.",
  "notation.modifierPrime": "One quarter turn in the opposite, counter-clockwise direction.",
  "notation.modifierDouble": "Two quarter turns, a half turn of the layer.",
  "detail.clickTokenHint": "Click a token to jump to that move.",
  "detail.customAlgHint": "Custom algorithm from the playground below.",
  "detail.playgroundDescription": "Try any notation; it replaces the algorithm in the viewer.",
  "timer.hintReady": "Hold space or press and hold the timer, then release to start.",
  "timer.hintArming": "Keep holding…",
  "timer.hintArmed": "Ready — release to start!",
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
  "home.heroDescription":
    "Tonton setiap gerakan dari berbagai sudut, pelajari notasi satu per satu, dan latih kasus-kasusnya sampai melekat.",
  "home.notationDescription":
    "Setiap simbol putaran untuk puzzle aktifmu, dari gerakan wajah sampai rotasi.",
  "home.pllDescription": "Permutasi lapisan terakhir. Mulai dari kasus yang paling umum.",
  "home.ollDescription":
    "Orientasi lapisan terakhir. Lima puluh tujuh kasus, satu pola pada satu waktu.",
  "home.f2lDescription":
    "Pasangkan corner dengan edge-nya lalu masukkan keduanya sekaligus — dua layer pertama dalam satu gerakan.",
  "home.twoByTwoDescription":
    "Metode Ortega: 7 OLL dan 8 PBL dibangun dari kasus 3x3 yang sudah kamu tahu.",
  "home.pyraminxDescription":
    "Selesaikan lapisan dasar lapis demi lapis, lalu selesaikan lapisan terakhir dengan lima algoritma.",
  "home.megaminxDescription":
    "Metode last-face bertahap: 32 algoritma untuk edge, corner, dan permutasi.",
  "home.fourByFourDescription":
    "Metode reduksi: center dan edge berpasangan diperkecil menjadi 3x3 — plus parity.",
  "home.favoritesEmpty": "Bintangi algoritma untuk menyematkannya di sini",
  "home.notFoundTitle": "Halaman tidak ditemukan",
  "home.notFoundDescription": "Halaman yang kamu cari tidak ada atau sudah dipindahkan.",
  "home.notFoundHome": "Kembali ke beranda",
  "home.notFoundTimer": "Buka timer",
  "home.favoritesCountOne": "{count} algoritma favorit",
  "home.favoritesCountMany": "{count} algoritma favorit",
  "catalog.subtitle": "{count} algoritma untuk {puzzle}.",
  "catalog.searchPlaceholder": "Cari nama atau alias",
  "catalog.searchLabel": "Cari algoritma",
  "catalog.empty": "Tidak ada algoritma yang cocok dengan pencarianmu.",
  "favorites.countOne": "{count} favorit",
  "favorites.countMany": "{count} favorit",
  "favorites.loading": "Memuat favorit…",
  "favorites.empty":
    "Belum ada favorit. Bintangi algoritma di katalog untuk menyematkannya di sini.",
  "notation.subtitle": "Token gerakan dan apa yang diputar pada {puzzle}.",
  "notation.modifierQuarter": "Satu perempat putaran searah cara gerakan dibaca.",
  "notation.modifierPrime": "Satu perempat putaran ke arah sebaliknya, berlawanan arah jarum jam.",
  "notation.modifierDouble": "Dua perempat putaran, setengah putaran pada lapisan.",
  "detail.clickTokenHint": "Klik token untuk melompat ke gerakan itu.",
  "detail.customAlgHint": "Algoritma khusus dari playground di bawah.",
  "detail.playgroundDescription": "Coba notasi apa pun; itu akan menggantikan algoritma di viewer.",
  "timer.hintReady": "Tahan space atau tekan dan tahan timer, lalu lepas untuk mulai.",
  "timer.hintArming": "Tetap tahan…",
  "timer.hintArmed": "Siap — lepas untuk mulai!",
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
  "home.heroDescription":
    "Delengen saben gerakan saka endi wae, sinau notasi siji-siji, lan latihanen kasus-kasuse nganti apal.",
  "home.notationDescription":
    "Saben lambang puteran kanggo puzzle-mu saiki, saka gerakan wajah nganti rotasi.",
  "home.pllDescription": "Ngatur ulang lapisan terakhir. Awalana saka kasus sing paling umum.",
  "home.ollDescription":
    "Ngatur orientasi lapisan terakhir. Limang puluh pitu kasus, siji pola saben wektu.",
  "home.f2lDescription":
    "Pasangna corner karo edge-ne banjur lebokna loro-lorone bebarengan — rong lapisan pisanan sajrone siji gerakan.",
  "home.twoByTwoDescription":
    "Metode Ortega: 7 OLL lan 8 PBL dibangun saka kasus 3x3 sing wis kokkenal.",
  "home.pyraminxDescription":
    "Rampungna lapisan dasar siji-siji, banjur rampungna lapisan terakhir nganggo lima algoritma.",
  "home.megaminxDescription":
    "Metode last-face bertahap: 32 algoritma kanggo edge, corner, lan permutasi.",
  "home.fourByFourDescription":
    "Metode reduksi: center lan edge pasangan dikecilake dadi 3x3 — plus parity.",
  "home.favoritesEmpty": "Bintangna algoritma supaya kesemat ing kene",
  "home.notFoundTitle": "Kaca ora ditemokna",
  "home.notFoundDescription": "Kaca sing kokgoleki ora ana utawa wis dipindah.",
  "home.notFoundHome": "Bali menyang beranda",
  "home.notFoundTimer": "Bukak timer",
  "home.favoritesCountOne": "{count} algoritma favorit",
  "home.favoritesCountMany": "{count} algoritma favorit",
  "catalog.subtitle": "{count} algoritma kanggo {puzzle}.",
  "catalog.searchPlaceholder": "Goleki jeneng utawa alias",
  "catalog.searchLabel": "Goleki algoritma",
  "catalog.empty": "Ora ana algoritma sing cocog karo panelusuranmu.",
  "favorites.countOne": "{count} favorit",
  "favorites.countMany": "{count} favorit",
  "favorites.loading": "Lagi mbukak favorit…",
  "favorites.empty": "Durung ana favorit. Bintangna algoritma ing katalog supaya kesemat ing kene.",
  "notation.subtitle": "Token gerakan lan apa sing diputer ing {puzzle}.",
  "notation.modifierQuarter": "Seprapat puteran searah karo arah maca gerakan.",
  "notation.modifierPrime": "Seprapat puteran arah kosok baline, nglawan arah puteran jam.",
  "notation.modifierDouble": "Rong seprapat puteran, separo puteran lapisane.",
  "detail.clickTokenHint": "Klik tokene kanggo mlumpat menyang gerakan iku.",
  "detail.customAlgHint": "Algoritma khusus saka playground ing ngisor.",
  "detail.playgroundDescription": "Coba notasi apa wae; iku bakal ngganti algoritma ing viewer.",
  "timer.hintReady": "Tahana space utawa penceten lan tahana timere, banjur culna kanggo miwiti.",
  "timer.hintArming": "Tetepa ditahan…",
  "timer.hintArmed": "Wis siap — uculna kanggo miwiti!",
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
