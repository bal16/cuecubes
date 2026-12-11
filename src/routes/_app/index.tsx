import { createFileRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/site";
import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { HomeScreen } from "@/features/home/screens/HomeScreen";
import { buildPageMetadata } from "@/lib/page-metadata";
import {
  isAlgorithmOfDayEligible,
  pickAlgorithmOfDay,
} from "@/features/home/utils/algorithm-of-the-day";

export const Route = createFileRoute("/_app/")({
  loader: async () => {
    const algorithms = await localAlgorithmRepository.list();
    const pool = algorithms.filter(isAlgorithmOfDayEligible);
    return pickAlgorithmOfDay(pool.length > 0 ? pool : algorithms, new Date());
  },
  head: () =>
    buildPageMetadata({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      path: "/",
    }),
  component: HomeRoute,
});

function HomeRoute() {
  const algorithmOfDay = Route.useLoaderData();
  return <HomeScreen algorithmOfDay={algorithmOfDay} />;
}
