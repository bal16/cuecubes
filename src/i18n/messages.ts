export const SUPPORTED_LANGUAGES = ["en", "id"] as const;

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
  "home.twoByTwoDescription":
    "Ortega method: 7 OLL and 8 PBL algorithms built from the 3x3 cases you know.",
  "home.pyraminxDescription":
    "Solve the base layer by layer, then finish the last layer with five algorithms.",
  "home.megaminxDescription":
    "Staged last-face method: 32 algorithms for edges, corners, and permutation.",
  "home.fourByFourDescription":
    "Reduction method: centers and paired edges shrink it to a 3x3 — plus parity.",
  "home.favoritesEmpty": "Star algorithms to pin them here",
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
} as const;

export type MessageKey = keyof typeof en;

const id: Record<MessageKey, string> = {
  "home.heroDescription":
    "Tonton setiap gerakan dari berbagai sudut, pelajari notasi satu per satu, dan latih kasus-kasusnya sampai melekat.",
  "home.notationDescription":
    "Setiap simbol putaran untuk puzzle aktifmu, dari gerakan wajah sampai rotasi.",
  "home.pllDescription": "Permutasi lapisan terakhir. Mulai dari kasus yang paling umum.",
  "home.ollDescription":
    "Orientasi lapisan terakhir. Lima puluh tujuh kasus, satu pola pada satu waktu.",
  "home.twoByTwoDescription":
    "Metode Ortega: 7 OLL dan 8 PBL dibangun dari kasus 3x3 yang sudah kamu tahu.",
  "home.pyraminxDescription":
    "Selesaikan lapisan dasar lapis demi lapis, lalu selesaikan lapisan terakhir dengan lima algoritma.",
  "home.megaminxDescription":
    "Metode last-face bertahap: 32 algoritma untuk edge, corner, dan permutasi.",
  "home.fourByFourDescription":
    "Metode reduksi: center dan edge berpasangan diperkecil menjadi 3x3 — plus parity.",
  "home.favoritesEmpty": "Bintangi algoritma untuk menyematkannya di sini",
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
};

export const messages: Record<Language, Record<MessageKey, string>> = { en, id };

export function t(language: Language, key: MessageKey): string {
  return messages[language][key];
}

export function formatMessage(template: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    template,
  );
}
