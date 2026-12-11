import {
  ArrowLeftIcon,
  HeartIcon,
  HouseIcon,
  InfoIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  PlayIcon,
  SquaresFourIcon,
  TextAaIcon,
  TimerIcon,
} from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Switch } from "@/components/ui/switch";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { PuzzleSwitcher } from "@/components/layout/PuzzleSwitcher";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";
import { isContentPuzzleId } from "@/types/puzzle-id";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: HouseIcon },
  { label: "Notation", to: "/notation", icon: TextAaIcon },
  { label: "Algorithms", to: "/algorithms", icon: SquaresFourIcon },
  { label: "Timer", to: "/timer", icon: TimerIcon },
  { label: "Favorites", to: "/favorites", icon: HeartIcon },
  { label: "About", to: "/about", icon: InfoIcon },
] as const;

export function AppShell({
  children,
  localNav,
  localNavTitle,
  onSearchClick,
}: {
  children: ReactNode;
  localNav?: ReactNode;
  localNavTitle?: string;
  onSearchClick?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search });
  const [showGlobal, setShowGlobal] = useState(false);
  const autoplay = useSettingsStore((s) => s.autoplay);
  const setAutoplay = useSettingsStore((s) => s.setAutoplay);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const language = useSettingsStore((s) => s.language);
  const [contentFade, setContentFade] = useState<"none" | "top" | "bottom" | "both">("none");
  const [sidebarContentEl, setSidebarContentEl] = useState<HTMLDivElement | null>(null);
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const setActivePuzzle = useSettingsStore((s) => s.setActivePuzzle);

  useEffect(function rehydratePersistedStores() {
    void useSettingsStore.persist.rehydrate();
    void useFavoritesStore.persist.rehydrate();
  }, []);

  const hasAppliedThemeRef = useRef(false);
  const isThemeTransitioningRef = useRef(false);
  useEffect(
    function applyThemePreference() {
      const rootElement = document.documentElement;
      const applyTheme = () => rootElement.classList.toggle("dark", theme === "dark");
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (
        !hasAppliedThemeRef.current ||
        prefersReducedMotion ||
        !("startViewTransition" in document) ||
        isThemeTransitioningRef.current
      ) {
        hasAppliedThemeRef.current = true;
        applyTheme();
        return;
      }
      hasAppliedThemeRef.current = true;
      isThemeTransitioningRef.current = true;
      const directionClass = theme === "dark" ? "theme-to-dark" : "theme-to-light";
      rootElement.classList.add(directionClass);
      const transition = document.startViewTransition(applyTheme);
      void transition.finished
        .catch(() => undefined)
        .finally(() => {
          isThemeTransitioningRef.current = false;
          rootElement.classList.remove(directionClass);
        });
    },
    [theme],
  );

  useEffect(
    function syncDocumentLanguage() {
      document.documentElement.lang = language;
    },
    [language],
  );

  useEffect(
    function observeSidebarContentFade() {
      const element = sidebarContentEl;
      if (!element) {
        return;
      }
      function updateContentFade() {
        if (!element) {
          return;
        }
        const canScrollUp = element.scrollTop > 0;
        const canScrollDown = element.scrollTop < element.scrollHeight - element.clientHeight - 1;
        setContentFade(
          canScrollUp && canScrollDown
            ? "both"
            : canScrollUp
              ? "top"
              : canScrollDown
                ? "bottom"
                : "none",
        );
      }
      updateContentFade();
      element.addEventListener("scroll", updateContentFade, { passive: true });
      const resizeObserver = new ResizeObserver(updateContentFade);
      resizeObserver.observe(element);
      const mutationObserver = new MutationObserver(updateContentFade);
      mutationObserver.observe(element, { childList: true, subtree: true });
      window.addEventListener("resize", updateContentFade);
      return () => {
        element.removeEventListener("scroll", updateContentFade);
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        window.removeEventListener("resize", updateContentFade);
      };
    },
    [sidebarContentEl],
  );

  useEffect(
    function syncActivePuzzleFromUrl() {
      const puzzleParam = new URLSearchParams(search).get("puzzle");
      if (isContentPuzzleId(puzzleParam)) {
        setActivePuzzle(puzzleParam);
        return;
      }
      if (pathname.startsWith("/algorithms/")) {
        const slugPuzzle = pathname.split("/")[2]?.split("-")[0];
        if (isContentPuzzleId(slugPuzzle)) {
          setActivePuzzle(slugPuzzle);
        }
      }
    },
    [pathname, search, setActivePuzzle],
  );

  useEffect(
    function collapseLocalNavOnRouteChange() {
      setShowGlobal(false);
    },
    [pathname],
  );

  const showingLocal = Boolean(localNav) && !showGlobal;

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <span className="truncate px-2 py-1 font-brand text-base font-extrabold tracking-tight group-data-[collapsible=icon]:hidden">
            Cue<span className="text-brand-accent">Cubes</span>
          </span>
          {onSearchClick ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onSearchClick}
              aria-label="Search"
              className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
            >
              <MagnifyingGlassIcon />
              <span className="group-data-[collapsible=icon]:hidden">Search</span>
              <kbd className="ml-auto hidden font-mono text-[10px] tracking-widest text-muted-foreground group-data-[collapsible=icon]:hidden sm:inline">
                ⌘K
              </kbd>
            </Button>
          ) : null}
          <PuzzleSwitcher />
        </SidebarHeader>
        <SidebarContent ref={setSidebarContentEl} data-fade={contentFade}>
          {showingLocal ? (
            <SidebarGroup>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="All sections" onClick={() => setShowGlobal(true)}>
                    <ArrowLeftIcon />
                    <span>All sections</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              {localNavTitle ? <SidebarGroupLabel>{localNavTitle}</SidebarGroupLabel> : null}
              {localNav}
            </SidebarGroup>
          ) : (
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          tooltip={item.label}
                          render={
                            item.to === "/notation" ? (
                              <Link to="/notation" search={{ puzzle: activePuzzle }} />
                            ) : item.to === "/algorithms" ? (
                              <Link
                                to="/algorithms"
                                search={{ puzzle: activePuzzle, category: undefined }}
                              />
                            ) : (
                              <Link to={item.to} />
                            )
                          }
                          onClick={() => setShowGlobal(false)}
                        >
                          <Icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>
        <SidebarFooter>
          <div className="flex flex-col gap-1">
            <LanguageSelector />
            <div className="flex items-center justify-between gap-2 px-2 py-1">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <MoonIcon aria-hidden="true" />
                <span className="group-data-[collapsible=icon]:hidden">Dark mode</span>
              </span>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                aria-label="Dark mode"
              />
            </div>
            <div className="flex items-center justify-between gap-2 px-2 py-1">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <PlayIcon aria-hidden="true" />
                <span className="group-data-[collapsible=icon]:hidden">Autoplay</span>
              </span>
              <Switch
                checked={autoplay}
                onCheckedChange={setAutoplay}
                aria-label="Autoplay cube animations"
              />
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4 md:hidden">
          <SidebarTrigger />
          <span className="font-brand text-base font-extrabold tracking-tight">
            Cue<span className="text-brand-accent">Cubes</span>
          </span>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
