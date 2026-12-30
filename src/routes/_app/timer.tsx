import { createFileRoute } from "@tanstack/react-router";

import { TimerScreen } from "@/features/timer/screens/TimerScreen";
import { buildPageMetadata } from "@/lib/page-metadata";

export const Route = createFileRoute("/_app/timer")({
  head: () =>
    buildPageMetadata({
      title: "Rubik's Cube Scramble Timer",
      description:
        "Speedcubing timer for five puzzles with hold-to-start timing, Best, Ao5 and Ao12 statistics, and solve history saved in your browser.",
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
