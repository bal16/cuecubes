import { Link, useRouterState } from "@tanstack/react-router";

import { useSettingsStore } from "@/stores/settings-store";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

import { NOTATION_MOVES } from "../data/notation";

const LINK_CLASS_NAME =
  "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground";

export function NotationLocalNav() {
  const search = useRouterState({ select: (s) => s.location.search });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const storedPuzzle = useSettingsStore((s) => s.activePuzzle);

  const puzzleParam = new URLSearchParams(search).get("puzzle");
  const currentToken = pathname.startsWith("/notation/") ? pathname.split("/")[2] : undefined;
  const tokenMoves = currentToken
    ? NOTATION_MOVES.filter((move) => move.token === currentToken)
    : [];
  const tokenPuzzle = tokenMoves[0]?.puzzleId;

  const puzzle: PuzzleId = isContentPuzzleId(puzzleParam)
    ? puzzleParam
    : tokenPuzzle && tokenMoves.every((move) => move.puzzleId === tokenPuzzle)
      ? tokenPuzzle
      : storedPuzzle;

  const moves = NOTATION_MOVES.filter((move) => move.puzzleId === puzzle).sort(
    (a, b) => a.order - b.order,
  );

  return (
    <ul className="space-y-1 px-2">
      {moves.map((move) => (
        <li key={move.id}>
          <Link
            to="/notation/$move"
            params={{ move: move.token }}
            search={{ puzzle: move.puzzleId }}
            className={`${LINK_CLASS_NAME} w-full`}
          >
            <span className="w-6 shrink-0 font-mono">{move.token}</span>
            <span className="truncate group-data-[collapsible=icon]:hidden">{move.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
