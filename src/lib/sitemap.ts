import { INDEXED_PUZZLE_IDS, isIndexedAlgorithmPage, isIndexedNotationPage } from "@/lib/indexing";

export interface SitemapAlgorithm {
  slug: string;
  puzzleId: string;
  category: string;
}

export interface SitemapNotationMove {
  token: string;
  puzzleId: string;
}

const STATIC_PATHS = ["/", "/about", "/timer"] as const;

/** Ordered sitemap paths shared by the runtime route and the build-time generator. */
export function buildSitemapPaths(
  algorithms: readonly SitemapAlgorithm[],
  notations: readonly SitemapNotationMove[],
): string[] {
  const paths: string[] = [...STATIC_PATHS];

  for (const puzzleId of INDEXED_PUZZLE_IDS) {
    paths.push(`/algorithms?puzzle=${puzzleId}`);
    paths.push(`/notation?puzzle=${puzzleId}`);
  }

  for (const algorithm of algorithms) {
    if (isIndexedAlgorithmPage(algorithm)) {
      paths.push(`/algorithms/${algorithm.slug}`);
    }
  }
  for (const move of notations) {
    if (isIndexedNotationPage(move.puzzleId)) {
      paths.push(`/notation/${move.token}?puzzle=${move.puzzleId}`);
    }
  }

  return paths;
}

export function renderSitemapXml(origin: string, paths: readonly string[]): string {
  const urls = paths
    .map((path) => `  <url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
