import { useEffect, useMemo, useRef, useState } from "react";

import {
  CheckIcon,
  CubeIcon,
  HeartIcon,
  HouseIcon,
  MoonIcon,
  PlayIcon,
  SquaresFourIcon,
  SunIcon,
  TextAaIcon,
  TimerIcon,
  TranslateIcon,
} from "@phosphor-icons/react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { t } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";
import { CONTENT_PUZZLE_IDS, type ContentPuzzleId } from "@/types/puzzle-id";

import { localAlgorithmRepository } from "../api/algorithm-repository";
import type { Algorithm } from "../types/algorithm";
import { searchAlgorithms } from "../utils/search-algorithms";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SettingsItem {
  id: string;
  title: string;
  icon: typeof CubeIcon;
  keywords: string;
  checked: boolean;
  keepOpen: boolean;
  run: () => void;
}

const LANGUAGE_ITEMS: { code: "en" | "id" | "jv"; label: string }[] = [
  { code: "en", label: "English" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "jv", label: "Basa Jawa" },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const setActivePuzzle = useSettingsStore((s) => s.setActivePuzzle);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const autoplay = useSettingsStore((s) => s.autoplay);
  const setAutoplay = useSettingsStore((s) => s.setAutoplay);
  const favoriteIds = useFavoritesStore((s) => s.favoriteIds);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<Algorithm[] | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!open || loadedRef.current) {
      return;
    }
    let cancelled = false;
    void Promise.all(
      CONTENT_PUZZLE_IDS.map((puzzleId) => localAlgorithmRepository.list({ puzzleId })),
    ).then((lists) => {
      if (!cancelled) {
        loadedRef.current = true;
        setIndex(lists.flat());
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setQuery("");
    }
    onOpenChange(nextOpen);
  }

  function closeAndNavigate(run: () => void) {
    handleOpenChange(false);
    run();
  }

  const trimmedQuery = query.trim();

  // Prefix shortcuts: ">" site settings, "#" pages, "@" algorithms only.
  type PaletteMode = "all" | "algorithms" | "pages" | "settings";
  const PREFIX_MODES: Record<string, PaletteMode> = {
    ">": "settings",
    "#": "pages",
    "@": "algorithms",
  };
  const mode: PaletteMode = PREFIX_MODES[trimmedQuery[0] ?? ""] ?? "all";
  const effectiveQuery = mode === "all" ? trimmedQuery : trimmedQuery.slice(1).trim();

  const algorithmResults = useMemo(() => {
    if (!effectiveQuery || !index || (mode !== "all" && mode !== "algorithms")) {
      return [];
    }
    return searchAlgorithms(index, effectiveQuery, activePuzzle);
  }, [index, effectiveQuery, activePuzzle, mode]);

  const algorithmGroups = useMemo(
    () =>
      CONTENT_PUZZLE_IDS.map((puzzleId) => ({
        puzzleId,
        items: algorithmResults.filter((algorithm) => algorithm.puzzleId === puzzleId),
      })).filter((group) => group.items.length > 0),
    [algorithmResults],
  );

  const favoriteItems = useMemo(() => {
    if (!index || mode !== "all" || effectiveQuery) {
      return [];
    }
    return index.filter((algorithm) => favoriteIds.includes(algorithm.slug)).slice(0, 8);
  }, [favoriteIds, index, effectiveQuery, mode]);

  const pages = [
    {
      id: "home",
      title: "Home",
      icon: HouseIcon,
      keywords: "home",
      run: () => void navigate({ to: "/" }),
    },
    {
      id: "algorithms",
      title: "Algorithms",
      icon: SquaresFourIcon,
      keywords: "algorithms catalog oll pll",
      run: () =>
        void navigate({ to: "/algorithms", search: { puzzle: activePuzzle, category: undefined } }),
    },
    {
      id: "notation",
      title: "Notation",
      icon: TextAaIcon,
      keywords: "notation reference moves",
      run: () => void navigate({ to: "/notation", search: { puzzle: activePuzzle } }),
    },
    {
      id: "timer",
      title: "Timer",
      icon: TimerIcon,
      keywords: "timer scramble practice",
      run: () => void navigate({ to: "/timer" }),
    },
    {
      id: "favorites",
      title: "Favorites",
      icon: HeartIcon,
      keywords: "favorites starred mastered",
      run: () => void navigate({ to: "/favorites" }),
    },
  ] as const;

  const matchesFirstToken = (text: string) =>
    text
      .toLowerCase()
      .split(" ")
      .some((token) => token.includes(effectiveQuery.toLowerCase().split(" ")[0] as string));

  const visiblePages =
    mode === "settings" || mode === "algorithms"
      ? []
      : effectiveQuery
        ? pages.filter((page) => matchesFirstToken(`${page.title} ${page.keywords}`))
        : pages;

  function selectPuzzle(puzzleId: ContentPuzzleId) {
    setActivePuzzle(puzzleId);
    if (pathname.startsWith("/algorithms")) {
      void navigate({
        to: "/algorithms",
        search: { puzzle: puzzleId, category: undefined },
      });
    } else if (pathname.startsWith("/notation")) {
      void navigate({ to: "/notation", search: { puzzle: puzzleId } });
    }
  }

  const settingsItems: SettingsItem[] = [
    ...CONTENT_PUZZLE_IDS.map((puzzleId) => ({
      id: `puzzle-${puzzleId}`,
      title: `Puzzle: ${puzzleId}`,
      icon: CubeIcon,
      keywords: `puzzle switch switcher ${puzzleId}`,
      checked: puzzleId === activePuzzle,
      keepOpen: false,
      run: () => selectPuzzle(puzzleId),
    })),
    {
      id: "theme-dark",
      title: "Dark mode",
      icon: MoonIcon,
      keywords: "theme dark mode gelap",
      checked: theme === "dark",
      keepOpen: true,
      run: () => setTheme("dark"),
    },
    {
      id: "theme-light",
      title: "Light mode",
      icon: SunIcon,
      keywords: "theme light mode terang",
      checked: theme === "light",
      keepOpen: true,
      run: () => setTheme("light"),
    },
    {
      id: "autoplay",
      title: "Autoplay",
      icon: PlayIcon,
      keywords: "autoplay animation playback",
      checked: autoplay,
      keepOpen: true,
      run: () => setAutoplay(!autoplay),
    },
    ...LANGUAGE_ITEMS.map((item) => ({
      id: `language-${item.code}`,
      title: item.label,
      icon: TranslateIcon,
      keywords: `language ${item.label}`,
      checked: language === item.code,
      keepOpen: true,
      run: () => setLanguage(item.code),
    })),
  ];

  const visibleSettings =
    mode === "pages" || mode === "algorithms"
      ? []
      : effectiveQuery
        ? settingsItems.filter((item) => matchesFirstToken(`${item.title} ${item.keywords}`))
        : settingsItems;

  function renderSettingsItem(item: SettingsItem) {
    const Icon = item.icon;
    return (
      <CommandItem
        key={item.id}
        value={`setting-${item.id}`}
        keywords={[item.keywords]}
        onSelect={() => (item.keepOpen ? item.run() : closeAndNavigate(item.run))}
      >
        <Icon className="shrink-0" />
        <span>{item.title}</span>
        {item.checked ? <CheckIcon className="ml-auto shrink-0" /> : null}
      </CommandItem>
    );
  }

  function renderAlgorithmItem(algorithm: Algorithm) {
    return (
      <CommandItem
        key={algorithm.id}
        value={algorithm.slug}
        onSelect={() =>
          closeAndNavigate(
            () => void navigate({ to: "/algorithms/$id", params: { id: algorithm.slug } }),
          )
        }
      >
        <span className="shrink-0 font-medium">{algorithm.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {algorithm.aliases?.[0] ?? algorithm.category}
        </span>
        <span className="ml-auto shrink-0 text-xs tracking-wider text-muted-foreground uppercase">
          {algorithm.category}
        </span>
      </CommandItem>
    );
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Command Palette"
      description={t(language, "search.paletteDescription")}
      className="hatch-behind sm:max-w-xl"
      showCloseButton={false}
    >
      <Command
        filter={() => 1}
        label={t(language, "search.paletteDescription")}
        className="bg-transparent"
      >
        <CommandInput
          placeholder={t(language, "search.palettePlaceholder")}
          value={query}
          onValueChange={setQuery}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 pt-2 text-xs text-muted-foreground">
          <span>
            <span className="font-mono font-medium text-foreground">&gt;</span> settings
          </span>
          <span>
            <span className="font-mono font-medium text-foreground">@</span> algorithms
          </span>
          <span>
            <span className="font-mono font-medium text-foreground">#</span> pages
          </span>
        </div>
        <CommandList className="max-h-80">
          <CommandEmpty>{t(language, "search.empty")}</CommandEmpty>
          {index === null ? (
            <CommandGroup>
              <CommandItem disabled value="__loading">
                {t(language, "search.loading")}
              </CommandItem>
            </CommandGroup>
          ) : trimmedQuery ? (
            <>
              {algorithmGroups.map((group) => (
                <CommandGroup key={group.puzzleId} heading={group.puzzleId}>
                  {group.items.map(renderAlgorithmItem)}
                </CommandGroup>
              ))}
              {visiblePages.length > 0 ? (
                <CommandGroup heading="Pages">
                  {visiblePages.map((page) => {
                    const Icon = page.icon;
                    return (
                      <CommandItem
                        key={page.id}
                        value={`page-${page.id}`}
                        onSelect={() => closeAndNavigate(page.run)}
                      >
                        <Icon className="shrink-0" />
                        <span>{page.title}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ) : null}
              {visibleSettings.length > 0 ? (
                <CommandGroup heading="Site settings">
                  {visibleSettings.map(renderSettingsItem)}
                </CommandGroup>
              ) : null}
            </>
          ) : (
            <>
              {favoriteItems.length > 0 ? (
                <CommandGroup heading="Favorites">
                  {favoriteItems.map(renderAlgorithmItem)}
                </CommandGroup>
              ) : null}
              <CommandGroup heading="Pages">
                {pages.map((page) => {
                  const Icon = page.icon;
                  return (
                    <CommandItem
                      key={page.id}
                      value={`page-${page.id}`}
                      onSelect={() => closeAndNavigate(page.run)}
                    >
                      <Icon className="shrink-0" />
                      <span>{page.title}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              <CommandGroup heading="Site settings">
                {visibleSettings.map(renderSettingsItem)}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
