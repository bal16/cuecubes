import { StarIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "cn";

export function FavoriteButton({ slug, className }: { slug: string; className?: string }) {
  const isFavorite = useFavoritesStore((s) => s.favoriteIds.includes(slug));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const language = useSettingsStore((s) => s.language);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isFavorite ? t(language, "favorites.remove") : t(language, "favorites.add")}
      aria-pressed={isFavorite}
      className={cn("min-h-11 min-w-11", className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(slug);
      }}
    >
      <StarIcon weight={isFavorite ? "fill" : "regular"} />
    </Button>
  );
}
