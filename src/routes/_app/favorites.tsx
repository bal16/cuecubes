import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { FavoritesScreen } from "@/features/favorites/screens/FavoritesScreen";

export const Route = createFileRoute("/_app/favorites")({
  ssr: false,
  loader: async () => localAlgorithmRepository.list(),
  component: FavoritesRoute,
});

function FavoritesRoute() {
  const algorithms = Route.useLoaderData();
  return <FavoritesScreen algorithms={algorithms} />;
}
