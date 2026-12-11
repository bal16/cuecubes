import { createFileRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION } from "@/config/site";
import { AboutScreen } from "@/features/about/screens/AboutScreen";
import { buildPageMetadata } from "@/lib/page-metadata";

export const Route = createFileRoute("/_app/about")({
  head: () =>
    buildPageMetadata({
      title: "About",
      description: SITE_DESCRIPTION,
      path: "/about",
    }),
  component: AboutScreen,
});
