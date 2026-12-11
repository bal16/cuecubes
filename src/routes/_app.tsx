import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AlgorithmLocalNav } from "@/features/algorithm-catalog/components/AlgorithmLocalNav";
import { NotationLocalNav } from "@/features/notation/components/NotationLocalNav";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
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
      <AppShell localNav={localNav} localNavTitle={localNavTitle}>
        <Outlet />
      </AppShell>
    </TooltipProvider>
  );
}
