import { useRouterState, Link } from "@tanstack/react-router";

import type { PuzzleId } from "@/types/puzzle-id";

const LINK_CLASS_NAME =
  "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground";

const CATEGORY_LINKS = [
  { label: "All algorithms", category: undefined },
  { label: "OLL", category: "OLL" },
  { label: "PLL", category: "PLL" },
] as const;

export function AlgorithmLocalNav() {
  const search = useRouterState({ select: (s) => s.location.search });
  const params = new URLSearchParams(search);
  const activeCategory = params.get("category") ?? undefined;
  const puzzle = (params.get("puzzle") ?? "3x3x3") as PuzzleId;

  return (
    <ul className="space-y-1 px-2">
      {CATEGORY_LINKS.map((item) => (
        <li key={item.label}>
          <Link
            to="/algorithms"
            search={{ puzzle, category: item.category }}
            aria-current={activeCategory === item.category ? "page" : undefined}
            className={`${LINK_CLASS_NAME} w-full`}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
