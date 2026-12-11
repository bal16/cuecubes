import { createFileRoute } from "@tanstack/react-router";

import { TimerScreen } from "@/features/timer/screens/TimerScreen";

export const Route = createFileRoute("/_app/timer")({
  component: TimerRoute,
});

function TimerRoute() {
  return <TimerScreen />;
}
