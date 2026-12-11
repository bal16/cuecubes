import { Suspense, lazy, useEffect, useState } from "react";

import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AlgorithmLocalNav } from "@/features/algorithm-catalog/components/AlgorithmLocalNav";
import { NotationLocalNav } from "@/features/notation/components/NotationLocalNav";

// Palette code (cmdk + search index wiring) loads only on first open, not on
// every page in the shell.
const CommandPalette = lazy(() =>
  import("@/features/algorithm-catalog/components/CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hasOpenedPalette, setHasOpenedPalette] = useState(false);

  function openPalette() {
    setHasOpenedPalette(true);
    setPaletteOpen(true);
  }
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setHasOpenedPalette(true);
        setPaletteOpen((previous) => !previous);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const inNotation = pathname.startsWith("/notation");
  const inAlgorithms = pathname.startsWith("/algorithms");
  const localNav = inNotation ? (
    <NotationLocalNav />
  ) : inAlgorithms ? (
    <AlgorithmLocalNav />
  ) : undefined;
  const localNavTitle = inNotation ? "Notation" : inAlgorithms ? "Algorithms" : undefined;

  return (
    <TooltipProvider>
      <AppShell localNav={localNav} localNavTitle={localNavTitle} onSearchClick={openPalette}>
        <Outlet />
      </AppShell>
      {hasOpenedPalette ? (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      ) : null}
    </TooltipProvider>
  );
}
