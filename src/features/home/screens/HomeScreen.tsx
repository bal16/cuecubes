import {
  CubeIcon,
  GridFourIcon,
  HeartIcon,
  PentagonIcon,
  SquaresFourIcon,
  StackIcon,
  TextAaIcon,
  TimerIcon,
  TriangleIcon,
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { AlgorithmThumbnail } from "@/components/algorithm-thumbnail/AlgorithmThumbnail";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMessage, t, type MessageKey } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";
import type { PuzzleId } from "@/types/puzzle-id";

import type { Algorithm, AlgorithmCategory } from "@/features/algorithm-catalog/types/algorithm";

export interface HomeScreenProps {
  algorithmOfDay: Algorithm;
}

type PathLink =
  | {
      kind: "notation";
      title: string;
      descriptionKey: MessageKey;
      icon: typeof TextAaIcon;
      step?: number;
    }
  | {
      kind: "algorithms";
      title: string;
      descriptionKey: MessageKey;
      icon: typeof SquaresFourIcon;
      puzzle: PuzzleId;
      category?: AlgorithmCategory;
      step?: number;
    };

const LEARNING_PATH_LINKS: PathLink[] = [
  {
    kind: "notation",
    title: "Notation",
    descriptionKey: "home.notationDescription",
    icon: TextAaIcon,
    step: 1,
  },
  {
    kind: "algorithms",
    title: "F2L",
    descriptionKey: "home.f2lDescription",
    icon: StackIcon,
    puzzle: "3x3x3",
    category: "F2L",
    step: 2,
  },
  {
    kind: "algorithms",
    title: "OLL",
    descriptionKey: "home.ollDescription",
    icon: SquaresFourIcon,
    puzzle: "3x3x3",
    category: "OLL",
    step: 3,
  },
  {
    kind: "algorithms",
    title: "PLL",
    descriptionKey: "home.pllDescription",
    icon: SquaresFourIcon,
    puzzle: "3x3x3",
    category: "PLL",
    step: 4,
  },
];

const PUZZLE_LINKS: PathLink[] = [
  {
    kind: "algorithms",
    title: "2x2x2",
    descriptionKey: "home.twoByTwoDescription",
    icon: CubeIcon,
    puzzle: "2x2x2",
  },
  {
    kind: "algorithms",
    title: "Pyraminx",
    descriptionKey: "home.pyraminxDescription",
    icon: TriangleIcon,
    puzzle: "pyraminx",
  },
  {
    kind: "algorithms",
    title: "Megaminx",
    descriptionKey: "home.megaminxDescription",
    icon: PentagonIcon,
    puzzle: "megaminx",
  },
  {
    kind: "algorithms",
    title: "4x4x4",
    descriptionKey: "home.fourByFourDescription",
    icon: GridFourIcon,
    puzzle: "4x4x4",
  },
];

const SECTION_HEADING_CLASS_NAME =
  "text-xs font-medium tracking-wider text-muted-foreground uppercase";

export function HomeScreen({ algorithmOfDay }: HomeScreenProps) {
  const favoriteCount = useFavoritesStore((s) => s.favoriteIds.length);
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const language = useSettingsStore((s) => s.language);

  const renderCards = (links: PathLink[], gridClassName = "grid gap-4 sm:grid-cols-3") => (
    <ul className={gridClassName}>
      {links.map((item) => {
        const Icon = item.icon;
        const card = (
          <Card className="h-full w-full transition-colors hover:bg-accent">
            <CardContent className="flex h-full flex-col gap-3">
              <Icon className="size-6" />
              {item.step ? (
                <span className="font-mono text-xs text-muted-foreground">
                  {String(item.step).padStart(2, "0")}
                </span>
              ) : null}
              <span className="text-lg font-medium">{item.title}</span>
              <span className="text-sm text-muted-foreground">
                {t(language, item.descriptionKey)}
              </span>
            </CardContent>
          </Card>
        );
        const linkClassName =
          "flex h-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

        return (
          <li key={item.title} className="hatch-behind-hover relative h-full">
            {item.kind === "notation" ? (
              <Link to="/notation" search={{ puzzle: activePuzzle }} className={linkClassName}>
                {card}
              </Link>
            ) : (
              <Link
                to="/algorithms"
                search={{ puzzle: item.puzzle, category: item.category }}
                className={linkClassName}
              >
                {card}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t(language, "home.heroTitle")}</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {t(language, "home.heroDescription")}
        </p>
      </div>

      <section
        aria-label={t(language, "home.audienceHeading")}
        className="flex max-w-3xl flex-col gap-3"
      >
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.audienceHeading")}</h2>
        <p className="leading-relaxed text-muted-foreground">{t(language, "home.audienceText")}</p>
        <div>
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/about" />}
          >
            {t(language, "home.aboutLink")}
          </Button>
        </div>
      </section>

      <section
        aria-label={t(language, "home.howToStartHeading")}
        className="flex max-w-3xl flex-col gap-3"
      >
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.howToStartHeading")}</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5 leading-relaxed text-muted-foreground">
          <li>{t(language, "home.stepNotation")}</li>
          <li>{t(language, "home.stepPath")}</li>
          <li>{t(language, "home.stepMastered")}</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/notation" search={{ puzzle: activePuzzle }} />}
          >
            {t(language, "home.notationLink")}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/algorithms" search={{ puzzle: "3x3x3" }} />}
          >
            {t(language, "home.catalogLink")}
          </Button>
        </div>
        <p className="leading-relaxed text-muted-foreground">
          {t(language, "home.differenceText")}
        </p>
      </section>

      <section aria-label={t(language, "home.learningPathHeading")} className="flex flex-col gap-3">
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.learningPathHeading")}</h2>
        {renderCards(LEARNING_PATH_LINKS, "grid gap-4 sm:grid-cols-2 lg:grid-cols-4")}
      </section>

      <section aria-label={t(language, "home.morePuzzlesHeading")} className="flex flex-col gap-3">
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.morePuzzlesHeading")}</h2>
        {renderCards(PUZZLE_LINKS, "grid gap-4 sm:grid-cols-2 lg:grid-cols-4")}
      </section>

      <section
        aria-label={t(language, "home.algorithmOfDayHeading")}
        className="flex flex-col gap-3"
      >
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.algorithmOfDayHeading")}</h2>
        <Card className="px-4 sm:flex-row sm:items-center">
          <div className="aspect-[4/3] w-full shrink-0 rounded-lg bg-muted/40 p-3 sm:w-52">
            <AlgorithmThumbnail algorithm={algorithmOfDay} />
          </div>
          <div className="flex min-w-0 flex-col items-start gap-2">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {algorithmOfDay.puzzleId}
            </p>
            <p className="text-xl font-semibold">{algorithmOfDay.name}</p>
            {algorithmOfDay.aliases?.length ? (
              <p className="text-sm text-muted-foreground">{algorithmOfDay.aliases.join(" · ")}</p>
            ) : null}
            <p className="font-mono text-sm">{algorithmOfDay.alg}</p>
            <Button
              nativeButton={false}
              className="mt-2"
              render={<Link to="/algorithms/$id" params={{ id: algorithmOfDay.slug }} />}
            >
              Open algorithm
            </Button>
          </div>
        </Card>
      </section>

      <section aria-label={t(language, "home.timerHeading")} className="flex flex-col gap-3">
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.timerHeading")}</h2>
        <Link
          to="/timer"
          className="hatch-behind-hover relative block focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Card className="flex min-h-11 flex-row items-center gap-3 px-4 transition-colors hover:bg-accent">
            <TimerIcon />
            <span className="font-medium">{t(language, "home.timerOpen")}</span>
          </Card>
        </Link>
      </section>

      <section aria-label={t(language, "home.favoritesHeading")} className="flex flex-col gap-3">
        <h2 className={SECTION_HEADING_CLASS_NAME}>{t(language, "home.favoritesHeading")}</h2>
        <Link
          to="/favorites"
          className="hatch-behind-hover relative block focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Card className="flex min-h-11 flex-row items-center gap-3 px-4 transition-colors hover:bg-accent">
            <HeartIcon />
            <span className="font-medium">
              {favoriteCount === 0
                ? t(language, "home.favoritesEmpty")
                : formatMessage(
                    t(
                      language,
                      favoriteCount === 1 ? "home.favoritesCountOne" : "home.favoritesCountMany",
                    ),
                    { count: favoriteCount },
                  )}
            </span>
          </Card>
        </Link>
      </section>
    </main>
  );
}
