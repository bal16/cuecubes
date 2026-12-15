import { useEffect } from "react";

import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";

import interFontUrl from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import spaceGroteskFontUrl from "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url";

import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, absoluteUrl } from "@/config/site";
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
    // Production only: in dev the CSS arrives via JS after window load, so a
    // preload there is reported as unused (and local downloads are instant).
    const fontPreloadLinks = import.meta.env.DEV
      ? []
      : ([
          {
            rel: "preload",
            href: interFontUrl,
            as: "font",
            type: "font/woff2",
            crossOrigin: "anonymous",
          },
          {
            rel: "preload",
            href: spaceGroteskFontUrl,
            as: "font",
            type: "font/woff2",
            crossOrigin: "anonymous",
          },
        ] as const);
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#1C1710" },
        {
          name: "google-site-verification",
          content: "QOqJM6dqKvr9jamSkf7pioTV8x1XQwPt4f8krjqy_aQ",
        },
        ...page.meta,
      ],
      // Routes own their canonical link via buildPageMetadata; root meta is the fallback set.
      links: [
        { rel: "icon", href: "/favicon.ico", sizes: "any" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48.png" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        // Preload the two fonts used above the fold (LCP headline/body) so the
        // browser starts them alongside the stylesheet instead of after it.
        ...fontPreloadLinks,
        { rel: "stylesheet", href: appCss },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            description: SITE_DESCRIPTION,
            inLanguage: "en",
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              logo: { "@type": "ImageObject", url: absoluteUrl("/logo.svg") },
            },
          }),
        },
      ],
    };
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFoundScreen,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  // SSR emits a relative canonical when VITE_SITE_URL is unset (the server
  // has no origin); absolutize it once on mount, preserving the path.
  useEffect(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    const href = canonical?.getAttribute("href");
    if (canonical && href && !href.startsWith("http")) {
      canonical.setAttribute("href", new URL(href, window.location.origin).href);
    }
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const content = ogUrl?.getAttribute("content");
    if (ogUrl && content && !content.startsWith("http")) {
      ogUrl.setAttribute("content", new URL(content, window.location.origin).href);
    }
    document
      .querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')
      .forEach((meta) => {
        const imageContent = meta.getAttribute("content");
        if (imageContent && !imageContent.startsWith("http")) {
          meta.setAttribute("content", new URL(imageContent, window.location.origin).href);
        }
      });
  }, []);

  return (
    <html lang="en" className="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var language=JSON.parse(localStorage.getItem("cuecubes:settings:v1")||"null")?.state?.language;if(language==="en"||language==="id"||language==="jv"){document.documentElement.lang=language;}}catch{}})();',
          }}
        />
        <HeadContent />
      </head>
      <body>
        {children}

        <Scripts />
      </body>
    </html>
  );
}
