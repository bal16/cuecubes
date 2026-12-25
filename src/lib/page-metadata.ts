import { SITE_NAME, absoluteUrl } from "@/config/site";

export type PageMetaEntry =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
  | { charSet: string };

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Canonical path, e.g. "/algorithms/3x3x3-oll-27". */
  path: string;
  /** Keep the page out of the index while its content is thin; crawlers still follow links. */
  noindex?: boolean;
}

const OG_IMAGE_PATH = "/og-image.png";
const OG_IMAGE_ALT = "CueCubes logo with the tagline Learn Rubik's-cube algorithms in 3D";
export function buildPageMetadata({
  title,
  description,
  path,
  noindex = false,
}: PageMetadataInput): {
  meta: PageMetaEntry[];
  links: { rel: string; href: string }[];
} {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
  const url = absoluteUrl(path);
  const robots: PageMetaEntry[] = noindex ? [{ name: "robots", content: "noindex, follow" }] : [];
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      ...robots,
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_US" },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: absoluteUrl(OG_IMAGE_PATH) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: absoluteUrl(OG_IMAGE_PATH) },
      { name: "twitter:image:alt", content: OG_IMAGE_ALT },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
