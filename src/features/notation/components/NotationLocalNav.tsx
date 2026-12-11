import { Link, useRouterState } from "@tanstack/react-router";

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { useSettingsStore } from "@/stores/settings-store";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

import { NOTATION_MOVES } from "../data/notation";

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
    <SidebarMenu className="px-2">
      {moves.map((move) => (
        <SidebarMenuItem key={move.id}>
          <SidebarMenuButton
            tooltip={move.name}
            render={
              <Link
                to="/notation/$move"
                params={{ move: move.token }}
                search={{ puzzle: move.puzzleId }}
              />
            }
            isActive={move.token === currentToken}
          >
            <span className="font-mono">{move.token}</span>
            <span>{move.name}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
