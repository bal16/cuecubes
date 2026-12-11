import { createFileRoute } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationListScreen } from "@/features/notation/screens/NotationListScreen";
import { isContentPuzzleId, type ContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

function parsePuzzleId(value: unknown): ContentPuzzleId {
  return isContentPuzzleId(value) ? value : "3x3x3";
}

export const Route = createFileRoute("/_app/notation/")({
  validateSearch: (search: Record<string, unknown>): { puzzle?: PuzzleId } => ({
    puzzle: parsePuzzleId(search.puzzle),
  }),
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle }),
  loader: async ({ deps }) => localNotationRepository.list(deps.puzzle ?? "3x3x3"),
  component: NotationListRoute,
});

function NotationListRoute() {
  const moves = Route.useLoaderData();
  return <NotationListScreen moves={moves} />;
}
