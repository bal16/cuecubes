export const SITE_NAME = "CueCubes";

export const SITE_TITLE = "CueCubes: Learn Rubik's-cube algorithms in 3D";

export const SITE_DESCRIPTION =
  "Learn Rubik's-cube algorithms with interactive 3D playback: F2L, OLL, PLL and patterns for 3x3x3, Ortega for 2x2x2, reduction and parity for 4x4x4, and last-layer sets for Pyraminx and Megaminx, plus notation and a scramble timer.";

const siteUrl = import.meta.env.VITE_SITE_URL as string | undefined;

/** Absolute site origin from VITE_SITE_URL; undefined until deployed with the env var set. */
export const SITE_URL = siteUrl?.replace(/\/$/, "") || undefined;

export function absoluteUrl(path: string): string {
  if (SITE_URL) {
    return `${SITE_URL}${path}`;
  }
  // Without the env var (local preview), fall back to the served origin so
  // canonical/og:url stay absolute; on the server there is no origin yet.
  return typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
}
