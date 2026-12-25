import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { FavoritesScreen } from "@/features/favorites/screens/FavoritesScreen";
import { buildPageMetadata } from "@/lib/page-metadata";

export const Route = createFileRoute("/_app/favorites")({
  ssr: false,
  loader: async () => localAlgorithmRepository.list(),
  head: () =>
    buildPageMetadata({
      title: "Favorites",
      description: "Your starred and mastered algorithms, saved in your browser.",
      path: "/favorites",
      noindex: true,
    }),
  component: FavoritesRoute,
});

function FavoritesRoute() {
  const algorithms = Route.useLoaderData();
  return <FavoritesScreen algorithms={algorithms} />;
}
