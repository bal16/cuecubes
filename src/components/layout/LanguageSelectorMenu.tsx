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
import { SUPPORTED_LANGUAGES, t, type Language } from "@/i18n/messages";

export interface LanguageSelectorMenuProps {
  language: Language;
  onValueChange: (value: unknown) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  jv: "Basa Jawa",
};

export function LanguageSelectorMenu({
  language,
  onValueChange,
  open,
  onOpenChange,
}: LanguageSelectorMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
            aria-label={t(language, "shell.languageLabel")}
          />
        }
      >
        <GlobeIcon />
        <span className="group-data-[collapsible=icon]:hidden">{LANGUAGE_LABELS[language]}</span>
        <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t(language, "shell.languageLabel")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={language} onValueChange={onValueChange}>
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
