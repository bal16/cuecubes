import { createFileRoute, redirect } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationListScreen } from "@/features/notation/screens/NotationListScreen";
import { isIndexedPuzzleHub } from "@/lib/indexing";
import { buildPageMetadata } from "@/lib/page-metadata";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

export const Route = createFileRoute("/_app/notation/")({
  validateSearch: (search: Record<string, unknown>): { puzzle?: PuzzleId } => ({
    puzzle: isContentPuzzleId(search.puzzle) ? search.puzzle : undefined,
  }),
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle }),
  loader: async ({ deps }) => {
    if (!deps.puzzle) {
      throw redirect({ to: "/notation", search: { puzzle: "3x3x3" } });
    }
    return localNotationRepository.list(deps.puzzle);
  },
  head: ({ match }) => {
    const puzzle = match.search.puzzle ?? "3x3x3";
    return buildPageMetadata({
      title: `Notation (${puzzle})`,
      description: `Move tokens and what each one turns on the ${puzzle}.`,
      path: `/notation?puzzle=${puzzle}`,
      noindex: !isIndexedPuzzleHub(puzzle),
    });
  },
  component: NotationListRoute,
});

function NotationListRoute() {
  const moves = Route.useLoaderData();
  return <NotationListScreen moves={moves} />;
}
