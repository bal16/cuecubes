import { Suspense, lazy, useState } from "react";

import { CaretDownIcon, CubeIcon } from "@phosphor-icons/react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { formatMessage, t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import { isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

// The dropdown menu chunk loads on first intent instead of on every page
// load; the placeholder trigger stays mounted until press so no click is
// lost to the swap, and the press intent opens the menu once it mounts.
const PuzzleSwitcherMenu = lazy(() =>
  import("./PuzzleSwitcherMenu").then((module) => ({ default: module.PuzzleSwitcherMenu })),
);

function preloadMenu() {
  void import("./PuzzleSwitcherMenu");
}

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
  const language = useSettingsStore((s) => s.language);
  const setActivePuzzle = useSettingsStore((s) => s.setActivePuzzle);
  const [hasRequestedMenu, setHasRequestedMenu] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const triggerButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
      aria-label={formatMessage(t(language, "shell.puzzleLabel"), { puzzle: displayedPuzzle })}
      onPointerEnter={preloadMenu}
      onFocus={preloadMenu}
      onClick={() => {
        setHasRequestedMenu(true);
        setIsMenuOpen(true);
      }}
    >
      <CubeIcon />
      <span className="group-data-[collapsible=icon]:hidden">{displayedPuzzle}</span>
      <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
    </Button>
  );

  if (!hasRequestedMenu) {
    return triggerButton;
  }

  return (
    <Suspense fallback={triggerButton}>
      <PuzzleSwitcherMenu
        displayedPuzzle={displayedPuzzle}
        onValueChange={handleValueChange}
        open={isMenuOpen}
        onOpenChange={setIsMenuOpen}
      />
    </Suspense>
  );
}
