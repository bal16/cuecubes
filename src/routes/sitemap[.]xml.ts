import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { buildSitemapPaths, renderSitemapXml } from "@/lib/sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const [algorithms, notations] = await Promise.all([
          localAlgorithmRepository.list(),
          localNotationRepository.list(),
        ]);

        return new Response(renderSitemapXml(origin, buildSitemapPaths(algorithms, notations)), {
          headers: {
            "Content-Type": "text/xml; charset=UTF-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
