import { createFileRoute, notFound } from "@tanstack/react-router";

import { CUBING_TWISTY_SCRIPT_URL } from "@/components/cube/CubeViewer";
import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { AlgorithmDetailScreen } from "@/features/algorithm-catalog/screens/AlgorithmDetailScreen";

export const Route = createFileRoute("/_app/algorithms/$id")({
  head: () => ({
    scripts: [{ src: CUBING_TWISTY_SCRIPT_URL, type: "module" }],
  }),
  loader: async ({ params }) => {
    const algorithm = await localAlgorithmRepository.getBySlug(params.id);
    if (!algorithm) {
      throw notFound();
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
  component: AlgorithmDetailRoute,
});

function AlgorithmDetailRoute() {
  const { algorithm, previous, next } = Route.useLoaderData();
  return <AlgorithmDetailScreen algorithm={algorithm} previous={previous} next={next} />;
}
