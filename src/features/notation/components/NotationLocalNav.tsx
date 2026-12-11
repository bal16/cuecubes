import { Link } from "@tanstack/react-router";

import { NOTATION_MOVES } from "../data/notation";

const LINK_CLASS_NAME =
  "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground";

export function NotationLocalNav() {
  const moves = [...NOTATION_MOVES].sort((a, b) => a.order - b.order);
  return (
    <ul className="space-y-1 px-2">
      {moves.map((move) => (
        <li key={move.id}>
          <Link
            to="/notation/$move"
            params={{ move: move.token }}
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
