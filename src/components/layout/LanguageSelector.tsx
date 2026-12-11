import { CaretDownIcon, GlobeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isLanguage, SUPPORTED_LANGUAGES, type Language } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  jv: "Basa Jawa",
};

export function LanguageSelector() {
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  function handleValueChange(value: unknown) {
    if (isLanguage(value)) {
      setLanguage(value);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
            aria-label="Language"
          />
        }
      >
        <GlobeIcon />
        <span className="group-data-[collapsible=icon]:hidden">{LANGUAGE_LABELS[language]}</span>
        <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Language</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={language} onValueChange={handleValueChange}>
            {SUPPORTED_LANGUAGES.map((code) => (
              <DropdownMenuRadioItem key={code} value={code} closeOnClick>
                {LANGUAGE_LABELS[code]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
