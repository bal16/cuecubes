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
import { formatMessage, t } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";
import { CONTENT_PUZZLE_IDS, type ContentPuzzleId } from "@/types/puzzle-id";

import { localNotationRepository } from "@/features/notation/api/notation-repository";
import type { NotationMove } from "@/features/notation/types/notation-move";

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
  const [notationIndex, setNotationIndex] = useState<NotationMove[] | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!open || loadedRef.current) {
      return;
    }
    let cancelled = false;
    void Promise.all([
      Promise.all(
        CONTENT_PUZZLE_IDS.map((puzzleId) => localAlgorithmRepository.list({ puzzleId })),
      ),
      localNotationRepository.list(),
    ]).then(([lists, notations]) => {
      if (!cancelled) {
        loadedRef.current = true;
        setIndex(lists.flat());
        setNotationIndex(notations);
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

  // Prefix shortcuts: ">" site settings, "#" pages, "@" algorithms, "/" notation only.
  type PaletteMode = "all" | "algorithms" | "pages" | "settings" | "notation";
  const PREFIX_MODES: Record<string, PaletteMode> = {
    ">": "settings",
    "#": "pages",
    "@": "algorithms",
    "/": "notation",
  };
  const mode: PaletteMode = PREFIX_MODES[trimmedQuery[0] ?? ""] ?? "all";
  const effectiveQuery = mode === "all" ? trimmedQuery : trimmedQuery.slice(1).trim();

  const algorithmResults = useMemo(() => {
    if (!index || (mode !== "all" && mode !== "algorithms")) {
      return [];
    }
    if (!effectiveQuery) {
      return mode === "algorithms" ? index : [];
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
      title: t(language, "shell.home"),
      icon: HouseIcon,
      keywords: "home",
      run: () => void navigate({ to: "/" }),
    },
    {
      id: "algorithms",
      title: t(language, "catalog.title"),
      icon: SquaresFourIcon,
      keywords: "algorithms catalog oll pll",
      run: () =>
        void navigate({ to: "/algorithms", search: { puzzle: activePuzzle, category: undefined } }),
    },
    {
      id: "notation",
      title: t(language, "notation.title"),
      icon: TextAaIcon,
      keywords: "notation reference moves",
      run: () => void navigate({ to: "/notation", search: { puzzle: activePuzzle } }),
    },
    {
      id: "timer",
      title: t(language, "timer.title"),
      icon: TimerIcon,
      keywords: "timer scramble practice",
      run: () => void navigate({ to: "/timer" }),
    },
    {
      id: "favorites",
      title: t(language, "favorites.title"),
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

  const notationResults = useMemo(() => {
    if (mode !== "notation" || !notationIndex) {
      return [];
    }
    const needle = effectiveQuery.toLowerCase();
    return notationIndex
      .filter(
        (move) =>
          !needle ||
          move.token.toLowerCase().includes(needle) ||
          move.name.toLowerCase().includes(needle) ||
          move.puzzleId.includes(needle),
      )
      .sort((a, b) => {
        const rank = (move: NotationMove) => {
          const token = move.token.toLowerCase();
          if (token === needle) return 0;
          if (needle && token.startsWith(needle)) return 1;
          return 2;
        };
        return rank(a) - rank(b) || a.order - b.order;
      });
  }, [mode, notationIndex, effectiveQuery]);

  const notationGroups = useMemo(
    () =>
      CONTENT_PUZZLE_IDS.map((puzzleId) => ({
        puzzleId,
        items: notationResults.filter((move) => move.puzzleId === puzzleId),
      })).filter((group) => group.items.length > 0),
    [notationResults],
  );

  const visiblePages =
    mode === "settings" || mode === "algorithms" || mode === "notation"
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
      title: formatMessage(t(language, "shell.puzzleLabel"), { puzzle: puzzleId }),
      icon: CubeIcon,
      keywords: `puzzle switch switcher ${puzzleId}`,
      checked: puzzleId === activePuzzle,
      keepOpen: false,
      run: () => selectPuzzle(puzzleId),
    })),
    {
      id: "theme-dark",
      title: t(language, "shell.darkMode"),
      icon: MoonIcon,
      keywords: "theme dark mode gelap",
      checked: theme === "dark",
      keepOpen: true,
      run: () => setTheme("dark"),
    },
    {
      id: "theme-light",
      title: t(language, "shell.lightMode"),
      icon: SunIcon,
      keywords: "theme light mode terang",
      checked: theme === "light",
      keepOpen: true,
      run: () => setTheme("light"),
    },
    {
      id: "autoplay",
      title: t(language, "shell.autoplay"),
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
    mode === "pages" || mode === "algorithms" || mode === "notation"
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

  function renderNotationItem(move: NotationMove) {
    return (
      <CommandItem
        key={`${move.puzzleId}-${move.token}`}
        value={`notation-${move.puzzleId}-${move.token}`}
        onSelect={() =>
          closeAndNavigate(
            () =>
              void navigate({
                to: "/notation/$move",
                params: { move: move.token },
                search: { puzzle: move.puzzleId },
              }),
          )
        }
      >
        <span className="shrink-0 font-mono font-medium">{move.token}</span>
        <span className="truncate text-xs text-muted-foreground">{move.name}</span>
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
      title={t(language, "search.paletteTitle")}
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
          <span>
            <span className="font-mono font-medium text-foreground">/</span> notation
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
              {notationGroups.map((group) => (
                <CommandGroup key={group.puzzleId} heading={group.puzzleId}>
                  {group.items.map(renderNotationItem)}
                </CommandGroup>
              ))}
              {algorithmGroups.map((group) => (
                <CommandGroup key={group.puzzleId} heading={group.puzzleId}>
                  {group.items.map(renderAlgorithmItem)}
                </CommandGroup>
              ))}
              {visiblePages.length > 0 ? (
                <CommandGroup heading={t(language, "search.groupPages")}>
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
                <CommandGroup heading={t(language, "search.groupSettings")}>
                  {visibleSettings.map(renderSettingsItem)}
                </CommandGroup>
              ) : null}
            </>
          ) : (
            <>
              {favoriteItems.length > 0 ? (
                <CommandGroup heading={t(language, "favorites.title")}>
                  {favoriteItems.map(renderAlgorithmItem)}
                </CommandGroup>
              ) : null}
              <CommandGroup heading={t(language, "search.groupPages")}>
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
              <CommandGroup heading={t(language, "search.groupSettings")}>
                {visibleSettings.map(renderSettingsItem)}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
