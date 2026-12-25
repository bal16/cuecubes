import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import { NotationDetailScreen } from "@/features/notation/screens/NotationDetailScreen";
import { isIndexedNotationPage } from "@/lib/indexing";
import { buildPageMetadata } from "@/lib/page-metadata";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

export const Route = createFileRoute("/_app/notation/$move")({
  validateSearch: (search: Record<string, unknown>): { puzzle?: PuzzleId } => ({
    puzzle: isContentPuzzleId(search.puzzle) ? search.puzzle : undefined,
  }),
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle }),
  loader: async ({ params, deps }) => {
    if (!deps.puzzle) {
      throw redirect({
        to: "/notation/$move",
        params,
        search: { puzzle: "3x3x3" },
      });
    }
    const move = await localNotationRepository.getByToken(params.move, deps.puzzle);
    if (!move) {
      throw notFound();
    }
    return move;
  },
  head: ({ loaderData }) => {
    const move = loaderData;
    if (!move) {
      return buildPageMetadata({
        title: "Notation",
        description: "Move tokens and what each one turns.",
        path: "/notation",
      });
    }
    return buildPageMetadata({
      title: `${move.token} notation (${move.puzzleId})`,
      description: move.description.en,
      path: `/notation/${move.token}?puzzle=${move.puzzleId}`,
      noindex: !isIndexedNotationPage(move.puzzleId),
    });
  },
  component: NotationDetailRoute,
});

function NotationDetailRoute() {
  const move = Route.useLoaderData();
  return <NotationDetailScreen move={move} />;
}
