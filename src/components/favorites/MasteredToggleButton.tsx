import { CheckIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/messages";
import { useFavoritesStore } from "@/stores/favorites-store";
import { useSettingsStore } from "@/stores/settings-store";

export function MasteredToggleButton({ slug }: { slug: string }) {
  const isMastered = useFavoritesStore((s) => s.masteredIds.includes(slug));
  const toggleMastered = useFavoritesStore((s) => s.toggleMastered);
  const language = useSettingsStore((s) => s.language);

  return (
    <Button
      type="button"
      variant={isMastered ? "default" : "outline"}
      aria-pressed={isMastered}
      onClick={() => toggleMastered(slug)}
    >
      <CheckIcon weight={isMastered ? "bold" : "regular"} />
      {isMastered ? t(language, "favorites.mastered") : t(language, "favorites.markMastered")}
    </Button>
  );
}
