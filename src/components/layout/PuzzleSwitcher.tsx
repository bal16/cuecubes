import { CaretDownIcon, CubeIcon } from "@phosphor-icons/react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSettingsStore } from "@/stores/settings-store";
import { CONTENT_PUZZLE_IDS, isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

function slugPuzzleId(pathname: string): string | undefined {
  if (!pathname.startsWith("/algorithms/")) {
    return undefined;
  }
  return pathname.split("/")[2]?.split("-")[0];
}

export function PuzzleSwitcher() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search });
  const navigate = useNavigate();
  const storedPuzzle = useSettingsStore((s) => s.activePuzzle);
  const setActivePuzzle = useSettingsStore((s) => s.setActivePuzzle);

  const puzzleParam = new URLSearchParams(search).get("puzzle");
  const slugPuzzle = slugPuzzleId(pathname);
  const displayedPuzzle: ContentPuzzleId = isContentPuzzleId(puzzleParam)
    ? puzzleParam
    : isContentPuzzleId(slugPuzzle)
      ? slugPuzzle
      : storedPuzzle;

  const handleValueChange = (value: unknown) => {
    if (!isContentPuzzleId(value)) {
      return;
    }
    setActivePuzzle(value);
    if (pathname.startsWith("/algorithms")) {
      void navigate({
        to: "/algorithms",
        search: { puzzle: value, category: undefined },
      });
    } else if (pathname.startsWith("/notation")) {
      void navigate({ to: "/notation", search: { puzzle: value } });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
            aria-label={`Puzzle: ${displayedPuzzle}. Switch puzzle`}
          />
        }
      >
        <CubeIcon />
        <span className="group-data-[collapsible=icon]:hidden">{displayedPuzzle}</span>
        <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Puzzle</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={displayedPuzzle} onValueChange={handleValueChange}>
            {CONTENT_PUZZLE_IDS.map((puzzleId) => (
              <DropdownMenuRadioItem key={puzzleId} value={puzzleId} closeOnClick>
                {puzzleId}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
