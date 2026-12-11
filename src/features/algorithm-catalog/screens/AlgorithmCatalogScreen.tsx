import { useState } from "react";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatMessage, t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "cn";

import { AlgorithmThumbnail } from "@/components/algorithm-thumbnail/AlgorithmThumbnail";
import type { Algorithm, AlgorithmCategory } from "../types/algorithm";
import type { PuzzleId } from "@/types/puzzle-id";

export interface AlgorithmCatalogScreenProps {
  algorithms: Algorithm[];
  activeCategory?: AlgorithmCategory;
  puzzleId: PuzzleId;
}

const CATEGORY_TABS_BY_PUZZLE: Partial<
  Record<PuzzleId, { label: string; value?: AlgorithmCategory }[]>
> = {
  "3x3x3": [
    { label: "All" },
    { label: "F2L", value: "F2L" },
    { label: "OLL", value: "OLL" },
    { label: "PLL", value: "PLL" },
    { label: "Patterns", value: "PATTERNS" },
  ],
  "2x2x2": [{ label: "All" }, { label: "OLL", value: "OLL" }, { label: "PBL", value: "PBL" }],
  pyraminx: [{ label: "All" }, { label: "LL", value: "LL" }],
  megaminx: [
    { label: "All" },
    { label: "LL", value: "LL" },
    { label: "OLL", value: "OLL" },
    { label: "PLL", value: "PLL" },
  ],
  "4x4x4": [
    { label: "All" },
    { label: "Edges", value: "EDGES" },
    { label: "Parity", value: "PARITY" },
    { label: "OLL", value: "OLL" },
    { label: "PLL", value: "PLL" },
  ],
};

function catalogTabClassName(isActive: boolean): string {
  return cn(
    "inline-flex min-h-11 items-center rounded-md border-2 border-transparent px-3 text-sm font-medium transition-colors hover:border-foreground/40 hover:bg-muted hover:text-foreground",
    isActive ? "border-foreground/70 bg-muted text-foreground" : "text-muted-foreground",
  );
}

function matchesSearch(algorithm: Algorithm, search: string): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [algorithm.name, algorithm.slug, ...(algorithm.aliases ?? [])].some((text) =>
    text.toLowerCase().includes(needle),
  );
}

export function AlgorithmCatalogScreen({
  algorithms,
  activeCategory,
  puzzleId,
}: AlgorithmCatalogScreenProps) {
  const [search, setSearch] = useState("");
  const language = useSettingsStore((s) => s.language);
  const categoryTabs = CATEGORY_TABS_BY_PUZZLE[puzzleId] ?? CATEGORY_TABS_BY_PUZZLE["3x3x3"] ?? [];
  const visible = algorithms.filter((a) => matchesSearch(a, search));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold">Algorithms</h1>
        <p className="text-muted-foreground">
          {formatMessage(t(language, "catalog.subtitle"), {
            count: algorithms.length,
            puzzle: puzzleId,
          })}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1" role="group" aria-label="Category">
          {categoryTabs.map((tab) => (
            <Link
              key={tab.label}
              to="/algorithms"
              search={{ puzzle: puzzleId, category: tab.value }}
              className={catalogTabClassName(activeCategory === tab.value)}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(language, "catalog.searchPlaceholder")}
            aria-label={t(language, "catalog.searchLabel")}
            className="border-2 border-foreground/60 pl-8"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-muted-foreground">{t(language, "catalog.empty")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((algorithm) => (
            <li key={algorithm.id} className="hatch-behind-hover relative h-full">
              <FavoriteButton
                slug={algorithm.slug}
                className="absolute top-2 right-2 z-10 bg-background/60 backdrop-blur"
              />
              <Link
                to="/algorithms/$id"
                params={{ id: algorithm.slug }}
                className="flex h-full flex-col transition hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Card className="h-full gap-0 py-0 transition-colors hover:bg-accent">
                  <div className="aspect-[4/3] w-full bg-muted/40 p-3">
                    <AlgorithmThumbnail algorithm={algorithm} />
                  </div>
                  <CardContent className="flex flex-col gap-1 py-4">
                    <span className="font-medium">{algorithm.name}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {algorithm.aliases?.[0] ?? algorithm.category}
                    </span>
                    <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {algorithm.category}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
