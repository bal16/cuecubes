import { createFileRoute, notFound } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationDetailScreen } from "@/features/notation/screens/NotationDetailScreen";

export const Route = createFileRoute("/_app/notation/$move")({
  loader: async ({ params }) => {
    const move = await localNotationRepository.getByToken(params.move, "3x3x3");
    if (!move) {
      throw notFound();
    }
    return move;
  },
  component: NotationDetailRoute,
});

function NotationDetailRoute() {
  const move = Route.useLoaderData();
  return <NotationDetailScreen move={move} />;
}
