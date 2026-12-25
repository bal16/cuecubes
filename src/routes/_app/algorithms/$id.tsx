import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { AlgorithmDetailScreen } from "@/features/algorithm-catalog/screens/AlgorithmDetailScreen";
import { isIndexedAlgorithmPage } from "@/lib/indexing";
import { buildPageMetadata } from "@/lib/page-metadata";

export const Route = createFileRoute("/_app/algorithms/$id")({
  loader: async ({ params }) => {
    const canonicalId = params.id.toLowerCase();
    const algorithm = await localAlgorithmRepository.getBySlug(canonicalId);
    if (!algorithm) {
      throw notFound();
    }
    if (canonicalId !== params.id) {
      throw redirect({ to: "/algorithms/$id", params: { id: algorithm.slug } });
    }
    const siblings = await localAlgorithmRepository.list({
      puzzleId: algorithm.puzzleId,
      category: algorithm.category,
    });
    const index = siblings.findIndex((a) => a.slug === algorithm.slug);
    const toNeighbor = (a: (typeof siblings)[number] | undefined) =>
      a ? { slug: a.slug, name: a.name } : undefined;
    return {
      algorithm,
      previous: toNeighbor(siblings[index - 1]),
      next: toNeighbor(siblings[index + 1]),
    };
  },
  head: ({ loaderData }) => {
    const algorithm = loaderData?.algorithm;
    if (!algorithm) {
      return buildPageMetadata({
        title: "Algorithm",
        description: "Step through a Rubik's-cube algorithm in interactive 3D.",
        path: "/algorithms",
      });
    }
    return buildPageMetadata({
      title: `${algorithm.name} (${algorithm.puzzleId})`,
      description: `${algorithm.name} ${algorithm.category} algorithm for ${algorithm.puzzleId}: ${algorithm.alg} — step through it in interactive 3D.`,
      path: `/algorithms/${algorithm.slug}`,
      noindex: !isIndexedAlgorithmPage(algorithm),
    });
  },
  component: AlgorithmDetailRoute,
});

function AlgorithmDetailRoute() {
  const { algorithm, previous, next } = Route.useLoaderData();
  return <AlgorithmDetailScreen algorithm={algorithm} previous={previous} next={next} />;
}
