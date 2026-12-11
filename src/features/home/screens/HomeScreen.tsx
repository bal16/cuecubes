import { ArrowRight, Heart, SquaresFour, TextAa } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { AlgorithmThumbnail } from "@/components/algorithm-thumbnail/AlgorithmThumbnail";
import { Button } from "@/components/ui/button";
import { useFavoritesStore } from "@/stores/favorites-store";

import type { Algorithm } from "@/features/algorithm-catalog/types/algorithm";

export interface HomeScreenProps {
  algorithmOfDay: Algorithm;
}

const PATH_LINKS = [
  {
    title: "Notation",
    description: "Learn every turn symbol, from face moves to slices and rotations.",
    icon: TextAa,
    to: "/notation" as const,
    search: undefined,
  },
  {
    title: "PLL",
    description: "Permute the last layer. Start with the most common cases.",
    icon: SquaresFour,
    to: "/algorithms" as const,
    search: { puzzle: "3x3x3" as const, category: "PLL" as const },
  },
  {
    title: "OLL",
    description: "Orient the last layer. Fifty-seven cases, one pattern at a time.",
    icon: SquaresFour,
    to: "/algorithms" as const,
    search: { puzzle: "3x3x3" as const, category: "OLL" as const },
  },
] as const;

export function HomeScreen({ algorithmOfDay }: HomeScreenProps) {
  const favoriteCount = useFavoritesStore((s) => s.favoriteIds.length);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Learn algorithms with 3D playback</h1>
        <p className="max-w-2xl text-muted-foreground">
          Watch every move from any angle, step through notation one turn at a time, and drill the
          cases until they stick.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-3">
        {PATH_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title} className="h-full">
              <Link
                to={item.to}
                search={item.search}
                className="flex h-full flex-col gap-3 rounded-xl border p-5 transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Icon className="size-6" />
                <span className="text-lg font-medium">{item.title}</span>
                <span className="text-sm text-muted-foreground">{item.description}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium">
                  Start <ArrowRight />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section aria-label="Algorithm of the day" className="flex flex-col gap-3">
        <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Algorithm of the day
        </h2>
        <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
          <div className="aspect-[4/3] w-full shrink-0 rounded-lg bg-muted/40 p-3 sm:w-52">
            <AlgorithmThumbnail algorithm={algorithmOfDay} />
          </div>
          <div className="flex min-w-0 flex-col items-start gap-2">
            <p className="text-xl font-semibold">{algorithmOfDay.name}</p>
            {algorithmOfDay.aliases?.length ? (
              <p className="text-sm text-muted-foreground">{algorithmOfDay.aliases.join(" · ")}</p>
            ) : null}
            <p className="font-mono text-sm">{algorithmOfDay.alg}</p>
            <Button
              className="mt-2"
              render={<Link to="/algorithms/$id" params={{ id: algorithmOfDay.slug }} />}
            >
              Open algorithm
            </Button>
          </div>
        </div>
      </section>

      <section aria-label="Your favorites" className="flex flex-col gap-3">
        <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Your favorites
        </h2>
        <Link
          to="/favorites"
          className="flex min-h-11 items-center gap-3 rounded-xl border px-4 py-3 transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Heart />
          <span className="font-medium">
            {favoriteCount === 0
              ? "Star algorithms to pin them here"
              : `${favoriteCount} favorited algorithm${favoriteCount === 1 ? "" : "s"}`}
          </span>
          <ArrowRight className="ml-auto" />
        </Link>
      </section>
    </main>
  );
}
