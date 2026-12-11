import { createFileRoute, notFound } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationDetailScreen } from "@/features/notation/screens/NotationDetailScreen";
import { isContentPuzzleId, type ContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

function parsePuzzleId(value: unknown): ContentPuzzleId {
  return isContentPuzzleId(value) ? value : "3x3x3";
}

export const Route = createFileRoute("/_app/notation/$move")({
  validateSearch: (search: Record<string, unknown>): { puzzle?: PuzzleId } => ({
    puzzle: parsePuzzleId(search.puzzle),
  }),
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle }),
  loader: async ({ params, deps }) => {
    const move = await localNotationRepository.getByToken(params.move, deps.puzzle ?? "3x3x3");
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
