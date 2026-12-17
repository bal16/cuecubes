import { Suspense, lazy, useEffect, useState } from "react";

import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import { TooltipProvider } from "@/components/ui/tooltip";
const AlgorithmLocalNav = lazy(() =>
  import("@/features/algorithm-catalog/components/AlgorithmLocalNav").then((module) => ({
    default: module.AlgorithmLocalNav,
  })),
);
const NotationLocalNav = lazy(() =>
  import("@/features/notation/components/NotationLocalNav").then((module) => ({
    default: module.NotationLocalNav,
  })),
);

// Palette code (cmdk + search index wiring) loads only on first open, not on
// every page in the shell; hovering/focusing the search trigger preloads it
// so the first click opens instantly instead of waiting on the chunk fetch.
const CommandPalette = lazy(() =>
  import("@/features/algorithm-catalog/components/CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);

function preloadCommandPalette() {
  void import("@/features/algorithm-catalog/components/CommandPalette");
}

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
  const language = useSettingsStore((s) => s.language);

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
    <Suspense fallback={null}>
      <NotationLocalNav />
    </Suspense>
  ) : inAlgorithms ? (
    <Suspense fallback={null}>
      <AlgorithmLocalNav />
    </Suspense>
  ) : undefined;
  const localNavTitle = inNotation
    ? t(language, "notation.title")
    : inAlgorithms
      ? t(language, "catalog.title")
      : undefined;

  return (
    <TooltipProvider>
      <AppShell
        localNav={localNav}
        localNavTitle={localNavTitle}
        onSearchClick={openPalette}
        onSearchIntent={preloadCommandPalette}
      >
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
