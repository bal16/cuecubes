import { CheckIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useFavoritesStore } from "@/stores/favorites-store";

export function MasteredToggleButton({ slug }: { slug: string }) {
  const isMastered = useFavoritesStore((s) => s.masteredIds.includes(slug));
  const toggleMastered = useFavoritesStore((s) => s.toggleMastered);

  return (
    <Button
      type="button"
      variant={isMastered ? "default" : "outline"}
      aria-pressed={isMastered}
      onClick={() => toggleMastered(slug)}
    >
      <CheckIcon weight={isMastered ? "bold" : "regular"} />
      {isMastered ? "Mastered" : "Mark mastered"}
    </Button>
  );
}
