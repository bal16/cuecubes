import { StarIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useFavoritesStore } from "@/stores/favorites-store";
import { cn } from "cn";

export function FavoriteButton({ slug, className }: { slug: string; className?: string }) {
  const isFavorite = useFavoritesStore((s) => s.favoriteIds.includes(slug));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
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
