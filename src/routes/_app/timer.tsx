import { createFileRoute } from "@tanstack/react-router";

import { TimerScreen } from "@/features/timer/screens/TimerScreen";
import { buildPageMetadata } from "@/lib/page-metadata";

export const Route = createFileRoute("/_app/timer")({
  head: () =>
    buildPageMetadata({
      title: "Rubik's Cube Scramble Timer",
      description:
        "Speedcubing timer with official scrambles and statistics for the selected puzzle.",
      path: "/timer",
    }),
  validateSearch: (search: Record<string, unknown>): { result?: string } => ({
    result: typeof search.result === "string" ? search.result : undefined,
  }),
  component: TimerRoute,
});

function TimerRoute() {
  const { result } = Route.useSearch();
  return <TimerScreen sharedResultParam={result} />;
}
