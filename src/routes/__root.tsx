import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";

import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/site";
import { NotFoundScreen } from "@/features/home/screens/NotFoundScreen";
import { buildPageMetadata } from "@/lib/page-metadata";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => {
    const page = buildPageMetadata({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      path: "/",
    });
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        ...page.meta,
      ],
      // Routes own their canonical link via buildPageMetadata; root meta is the fallback set.
      links: [{ rel: "stylesheet", href: appCss }],
    };
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFoundScreen,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}

        <Scripts />
      </body>
    </html>
  );
}
