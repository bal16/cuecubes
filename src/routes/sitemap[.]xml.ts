import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { CONTENT_PUZZLE_IDS } from "@/types/puzzle-id";

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const [algorithms, notations] = await Promise.all([
          localAlgorithmRepository.list(),
          localNotationRepository.list(),
        ]);

        const paths: string[] = ["/", "/about", "/timer", "/favorites"];
        for (const puzzleId of CONTENT_PUZZLE_IDS) {
          paths.push(`/algorithms?puzzle=${puzzleId}`);
          const categories = [
            ...new Set(algorithms.filter((a) => a.puzzleId === puzzleId).map((a) => a.category)),
          ];
          for (const category of categories) {
            paths.push(`/algorithms?puzzle=${puzzleId}&category=${category}`);
          }
          paths.push(`/notation?puzzle=${puzzleId}`);
        }
        for (const algorithm of algorithms) {
          paths.push(`/algorithms/${algorithm.slug}`);
        }
        for (const move of notations) {
          paths.push(`/notation/${move.token}?puzzle=${move.puzzleId}`);
        }

        const urlset = paths
          .map((path) => `  <url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`)
          .join("\n");
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlset}\n</urlset>\n`;

        return new Response(sitemap, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
