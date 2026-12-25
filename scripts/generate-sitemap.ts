import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ALGORITHMS } from "@/features/algorithm-catalog/data/algorithms";
import { NOTATION_MOVES } from "@/features/notation/data/notation";
import { buildSitemapPaths, renderSitemapXml } from "@/lib/sitemap";

// Production origin when VITE_SITE_URL is absent at build time; mirrors cloudflare.config.ts domains.
const FALLBACK_ORIGIN = "https://cube.blly.my.id";

const origin = (process.env.VITE_SITE_URL || FALLBACK_ORIGIN).replace(/\/$/, "");
const outfile = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sitemap.xml");

await writeFile(
  outfile,
  renderSitemapXml(origin, buildSitemapPaths(ALGORITHMS, NOTATION_MOVES)),
  "utf8",
);

console.log(
  `sitemap: ${ALGORITHMS.length} algorithms, ${NOTATION_MOVES.length} moves -> ${outfile}`,
);
