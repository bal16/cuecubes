import { createFileRoute } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationListScreen } from "@/features/notation/screens/NotationListScreen";

export const Route = createFileRoute("/_app/notation/")({
  loader: async () => localNotationRepository.list("3x3x3"),
  component: NotationListRoute,
});

function NotationListRoute() {
  const moves = Route.useLoaderData();
  return <NotationListScreen moves={moves} />;
}
