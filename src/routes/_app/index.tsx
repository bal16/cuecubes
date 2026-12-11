import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { HomeScreen } from "@/features/home/screens/HomeScreen";
import { pickAlgorithmOfDay } from "@/features/home/utils/algorithm-of-the-day";

export const Route = createFileRoute("/_app/")({
  loader: async () => {
    const algorithms = await localAlgorithmRepository.list();
    return pickAlgorithmOfDay(algorithms, new Date());
  },
  component: HomeRoute,
});

function HomeRoute() {
  const algorithmOfDay = Route.useLoaderData();
  return <HomeScreen algorithmOfDay={algorithmOfDay} />;
}
