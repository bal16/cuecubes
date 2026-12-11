import { Suspense, lazy, useState } from "react";

import { CaretDownIcon, GlobeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { isLanguage, t, type Language } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

// The dropdown menu chunk loads on first intent (hover/focus/press) instead
// of on every page load; the trigger below is visually identical meanwhile.
const LanguageSelectorMenu = lazy(() =>
  import("./LanguageSelectorMenu").then((module) => ({ default: module.LanguageSelectorMenu })),
);

const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  jv: "Basa Jawa",
};

export function LanguageSelector() {
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const [hasRequestedMenu, setHasRequestedMenu] = useState(false);

  function handleValueChange(value: unknown) {
    if (isLanguage(value)) {
      setLanguage(value);
    }
  }

  const triggerButton = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
      aria-label={t(language, "shell.languageLabel")}
      onPointerEnter={() => setHasRequestedMenu(true)}
      onPointerDown={() => setHasRequestedMenu(true)}
      onFocus={() => setHasRequestedMenu(true)}
    >
      <GlobeIcon />
      <span className="group-data-[collapsible=icon]:hidden">{LANGUAGE_LABELS[language]}</span>
      <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
    </Button>
  );

  if (!hasRequestedMenu) {
    return triggerButton;
  }

  return (
    <Suspense fallback={triggerButton}>
      <LanguageSelectorMenu language={language} onValueChange={handleValueChange} />
    </Suspense>
  );
}
