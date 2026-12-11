import { createFileRoute } from "@tanstack/react-router";

import { AboutScreen } from "@/features/about/screens/AboutScreen";

export const Route = createFileRoute("/_app/about")({
  component: AboutScreen,
});
