import { useEffect, useState } from "react";

import { Link } from "@tanstack/react-router";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { MasteredToggleButton } from "@/components/favorites/MasteredToggleButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMessage, t } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";

import type { Algorithm } from "@/features/algorithm-catalog/types/algorithm";

export interface FavoritesScreenProps {
  algorithms: Algorithm[];
}

export function FavoritesScreen({ algorithms }: FavoritesScreenProps) {
  const favoriteIds = useFavoritesStore((s) => s.favoriteIds);
  const language = useSettingsStore((s) => s.language);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void useFavoritesStore.persist.rehydrate().then(() => setHydrated(true));
  }, []);

  const favorites = algorithms.filter((a) => favoriteIds.includes(a.slug));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold">{t(language, "favorites.title")}</h1>
        <p className="text-muted-foreground">
          {hydrated
            ? formatMessage(
                t(language, favorites.length === 1 ? "favorites.countOne" : "favorites.countMany"),
                { count: favorites.length },
              )
            : t(language, "favorites.loading")}
        </p>
      </div>

      {!hydrated ? null : favorites.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground">{t(language, "favorites.empty")}</p>
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link to="/algorithms" search={{ puzzle: "3x3x3", category: undefined }} />}
          >
            {t(language, "favorites.browse")}
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {favorites.map((algorithm) => (
            <li key={algorithm.id}>
              <Card className="flex flex-row flex-wrap items-center gap-3 px-4">
                <div className="min-w-0 flex-1">
                  <Link
                    to="/algorithms/$id"
                    params={{ id: algorithm.slug }}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {algorithm.name}
                  </Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {algorithm.puzzleId} · {algorithm.category}
                    {algorithm.aliases?.length ? ` · ${algorithm.aliases.join(" · ")}` : ""}
                  </p>
                </div>
                <MasteredToggleButton slug={algorithm.slug} />
                <FavoriteButton slug={algorithm.slug} />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
