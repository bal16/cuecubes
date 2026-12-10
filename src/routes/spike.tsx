import { createFileRoute } from "@tanstack/react-router";

import { SpikeScreen } from "@/features/spike/screens/SpikeScreen";

export const Route = createFileRoute("/spike")({
  ssr: false,
  component: SpikeScreen,
});
