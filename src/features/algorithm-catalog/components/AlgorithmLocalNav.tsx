import { useEffect, useMemo, useState } from "react";

import { CaretRight, SquaresFour } from "@phosphor-icons/react";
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
import { localAlgorithmRepository } from "../api/algorithm-repository";
import type { Algorithm, AlgorithmCategory } from "../types/algorithm";
import type { PuzzleId } from "@/types/puzzle-id";

const NAV_CATEGORIES: AlgorithmCategory[] = ["OLL", "PLL"];

export function AlgorithmLocalNav() {
  const search = useRouterState({ select: (s) => s.location.search });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const params = new URLSearchParams(search);
  const puzzle = (params.get("puzzle") ?? "3x3x3") as PuzzleId;
  const activeCategory = params.get("category") as AlgorithmCategory | null;
  const currentSlug = pathname.startsWith("/algorithms/") ? pathname.split("/")[2] : undefined;

  const [algorithms, setAlgorithms] = useState<Algorithm[]>([]);
  const [openOverrides, setOpenOverrides] = useState<Partial<Record<AlgorithmCategory, boolean>>>(
    {},
  );

  useEffect(() => {
    let cancelled = false;
    void localAlgorithmRepository.list({ puzzleId: puzzle }).then((list) => {
      if (!cancelled) {
        setAlgorithms(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [puzzle]);

  const grouped = useMemo(() => {
    const groups = new Map<AlgorithmCategory, Algorithm[]>(
      NAV_CATEGORIES.map((category) => [category, []]),
    );
    for (const algorithm of algorithms) {
      groups.get(algorithm.category)?.push(algorithm);
    }
    return NAV_CATEGORIES.map((category) => ({
      category,
      algorithms: groups.get(category) ?? [],
    }));
  }, [algorithms]);

  const autoOpenCategory =
    activeCategory && NAV_CATEGORIES.includes(activeCategory)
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
          tooltip="All algorithms"
          render={<Link to="/algorithms" search={{ puzzle, category: undefined }} />}
          isActive={pathname === "/algorithms" && !activeCategory}
        >
          <SquaresFour />
          <span>All algorithms</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
      {grouped.map(({ category, algorithms: categoryAlgorithms }) => (
        <SidebarMenuItem key={category}>
          <Collapsible
            open={isOpen(category)}
            onOpenChange={(open) => handleOpenChange(category, open)}
          >
            <CollapsibleTrigger render={<SidebarMenuButton tooltip={category} />}>
              <CaretRight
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
