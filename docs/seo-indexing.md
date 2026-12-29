# Search indexing policy

Rules live in `src/lib/indexing.ts`; the sitemap and page metadata both read them,
so the sitemap can never advertise a page that ships `noindex`.

## Current stance

Only pages with enough unique content are offered to crawlers:

- Puzzle hubs and static pages: `/`, `/about`, `/timer`,
  `/algorithms?puzzle=3x3x3`, `/notation?puzzle=3x3x3`.
- Algorithm detail pages for 3x3x3 `OLL` and `PLL` (78 URLs),
  the cases with real search demand.

Everything else renders `<meta name="robots" content="noindex, follow">` and is
absent from `/sitemap.xml`: other puzzles, other 3x3x3 categories, category
facets (`&category=…`), all 70 notation detail pages (~35 words each), and
`/favorites` (client-only state, 23 words).

Measured before this policy: 440 sitemap URLs, detail pages 39–69 words in
`<main>` with 60–91% boilerplate, Google crawling only `/`, `/robots.txt`,
`/sitemap.xml` and `/timer` over 30 days.

## Releasing a section

1. Enrich the pages first (fingertricks, when-to-use, common mistakes,
   alternatives). Target 250–350 words of unique text.
2. Add the category or puzzle to the list in `src/lib/indexing.ts`.
3. Run `bun run sitemap` and commit the regenerated `public/sitemap.xml`.
4. After deploying, submit `/sitemap.xml` again in Search Console.

## Mirror sitemap path

`scripts/generate-sitemap.ts` writes the same XML to `/sitemap.xml` and
`/sitemap-2.xml`. The mirror only exists so a Search Console sitemap entry
whose fetch keeps failing on the original path can be replaced with a fresh
URL; remove it once that entry reports success.

## Reverting

Removing a puzzle from `INDEXED_PUZZLE_IDS` (or a category from
`INDEXED_ALGORITHM_CATEGORIES_BY_PUZZLE`) puts its pages back under `noindex`
and drops them from the sitemap in one commit; no other code depends on these
rules.
