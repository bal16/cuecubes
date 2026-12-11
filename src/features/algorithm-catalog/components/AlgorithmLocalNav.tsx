import { useEffect, useMemo, useState } from "react";

import { CaretRightIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "cn";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

import { localAlgorithmRepository } from "../api/algorithm-repository";
import type { Algorithm, AlgorithmCategory } from "../types/algorithm";

const NAV_CATEGORIES_BY_PUZZLE: Partial<Record<PuzzleId, AlgorithmCategory[]>> = {
  "3x3x3": ["F2L", "OLL", "PLL", "PATTERNS"],
  "2x2x2": ["OLL", "PBL"],
  pyraminx: ["LL"],
  megaminx: ["LL", "OLL", "PLL"],
  "4x4x4": ["EDGES", "PARITY", "OLL", "PLL"],
};

export function AlgorithmLocalNav() {
  const search = useRouterState({ select: (s) => s.location.search });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const storedPuzzle = useSettingsStore((s) => s.activePuzzle);
  const language = useSettingsStore((s) => s.language);
  const params = new URLSearchParams(search);
  const puzzleParam = params.get("puzzle");
  const puzzle: PuzzleId = isContentPuzzleId(puzzleParam) ? puzzleParam : storedPuzzle;
  const activeCategory = params.get("category") as AlgorithmCategory | null;
  const currentSlug = pathname.startsWith("/algorithms/") ? pathname.split("/")[2] : undefined;

  const [algorithms, setAlgorithms] = useState<Algorithm[]>([]);
  const [openOverrides, setOpenOverrides] = useState<Partial<Record<AlgorithmCategory, boolean>>>(
    {},
  );

  useEffect(() => {
    let cancelled = false;
    void localAlgorithmRepository.list().then((list) => {
      if (!cancelled) {
        setAlgorithms(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentAlgorithm = algorithms.find((algorithm) => algorithm.slug === currentSlug);
  const activePuzzle = currentAlgorithm?.puzzleId ?? puzzle;

  const navCategories = useMemo<AlgorithmCategory[]>(() => {
    const known = NAV_CATEGORIES_BY_PUZZLE[activePuzzle];
    if (known) {
      return known;
    }
    return [
      ...new Set(
        algorithms
          .filter((algorithm) => algorithm.puzzleId === activePuzzle)
          .map((algorithm) => algorithm.category),
      ),
    ];
  }, [activePuzzle, algorithms]);

  const grouped = useMemo(() => {
    const groups = new Map<AlgorithmCategory, Algorithm[]>(
      navCategories.map((category) => [category, []]),
    );
    for (const algorithm of algorithms) {
      if (algorithm.puzzleId !== activePuzzle) {
        continue;
      }
      groups.get(algorithm.category)?.push(algorithm);
    }
    return navCategories.map((category) => ({
      category,
      algorithms: groups.get(category) ?? [],
    }));
  }, [algorithms, navCategories, activePuzzle]);

  const autoOpenCategory =
    activeCategory && navCategories.includes(activeCategory)
      ? activeCategory
      : algorithms.find((algorithm) => algorithm.slug === currentSlug)?.category;

  function isOpen(category: AlgorithmCategory): boolean {
    return openOverrides[category] ?? autoOpenCategory === category;
  }

  function handleOpenChange(category: AlgorithmCategory, open: boolean) {
    setOpenOverrides((previous) => ({ ...previous, [category]: open }));
  }

  return (
    <SidebarMenu className="px-2">
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip={t(language, "catalog.allAlgorithms")}
          render={<Link to="/algorithms" search={{ puzzle: activePuzzle, category: undefined }} />}
          isActive={pathname === "/algorithms" && !activeCategory}
        >
          <SquaresFourIcon />
          <span>{t(language, "catalog.allAlgorithms")}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      {grouped.map(({ category, algorithms: categoryAlgorithms }) => (
        <SidebarMenuItem key={category}>
          <Collapsible
            open={isOpen(category)}
            onOpenChange={(open) => handleOpenChange(category, open)}
          >
            <CollapsibleTrigger render={<SidebarMenuButton tooltip={category} />}>
              <CaretRightIcon
                className={cn(
                  "transition-transform motion-reduce:transition-none",
                  isOpen(category) && "rotate-90",
                )}
              />
              <span>{category}</span>
              {categoryAlgorithms.length > 0 ? (
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {categoryAlgorithms.length}
                </span>
              ) : null}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {categoryAlgorithms.map((algorithm) => (
                  <SidebarMenuSubItem key={algorithm.id}>
                    <SidebarMenuSubButton
                      render={<Link to="/algorithms/$id" params={{ id: algorithm.slug }} />}
                      isActive={algorithm.slug === currentSlug}
                    >
                      <span>{algorithm.name}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
