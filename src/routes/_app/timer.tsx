import { createFileRoute } from "@tanstack/react-router";

import { TimerScreen } from "@/features/timer/screens/TimerScreen";

export const Route = createFileRoute("/_app/timer")({
  validateSearch: (search: Record<string, unknown>): { result?: string } => ({
    result: typeof search.result === "string" ? search.result : undefined,
  }),
  component: TimerRoute,
});

function TimerRoute() {
  const { result } = Route.useSearch();
  return <TimerScreen sharedResultParam={result} />;
}
