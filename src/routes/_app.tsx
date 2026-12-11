import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { NotationLocalNav } from "@/features/notation/components/NotationLocalNav";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inNotation = pathname.startsWith("/notation");

  return (
    <AppShell
      localNav={inNotation ? <NotationLocalNav /> : undefined}
      localNavTitle={inNotation ? "Notation" : undefined}
    >
      <Outlet />
    </AppShell>
  );
}
