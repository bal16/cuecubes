import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ALGORITHMS } from "@/features/algorithm-catalog/data/algorithms";
import { NOTATION_MOVES } from "@/features/notation/data/notation";
import { buildSitemapPaths, renderSitemapXml } from "@/lib/sitemap";

// Production origin when VITE_SITE_URL is absent at build time; mirrors cloudflare.config.ts domains.
const FALLBACK_ORIGIN = "https://cube.blly.my.id";

// sitemap-2.xml is byte-identical to sitemap.xml and exists as a mirror path for Search Console
// entries whose fetch stays stuck on /sitemap.xml; drop it once that entry is healthy.
const SITEMAP_FILES = ["sitemap.xml", "sitemap-2.xml"] as const;

const origin = (process.env.VITE_SITE_URL || FALLBACK_ORIGIN).replace(/\/$/, "");
const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const xml = renderSitemapXml(origin, buildSitemapPaths(ALGORITHMS, NOTATION_MOVES));

for (const file of SITEMAP_FILES) {
  await writeFile(join(publicDir, file), xml, "utf8");
}

console.log(
  `sitemap: ${ALGORITHMS.length} algorithms, ${NOTATION_MOVES.length} moves -> ${SITEMAP_FILES.join(", ")}`,
);
