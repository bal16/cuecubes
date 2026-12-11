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
}

/**
 * Shared <head> meta for a page: title, description, OpenGraph, Twitter card, canonical.
 * og:image is intentionally omitted until the social card asset exists.
 */
export function buildPageMetadata({ title, description, path }: PageMetadataInput): {
  meta: PageMetaEntry[];
  links: { rel: string; href: string }[];
} {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
  const url = absoluteUrl(path);
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
