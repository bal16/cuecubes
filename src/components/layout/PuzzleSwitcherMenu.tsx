import { CaretDownIcon, CubeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { formatMessage, t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CONTENT_PUZZLE_IDS, type ContentPuzzleId } from "@/types/puzzle-id";

export interface PuzzleSwitcherMenuProps {
  displayedPuzzle: ContentPuzzleId;
  onValueChange: (value: unknown) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PuzzleSwitcherMenu({
  displayedPuzzle,
  onValueChange,
  open,
  onOpenChange,
}: PuzzleSwitcherMenuProps) {
  const language = useSettingsStore((s) => s.language);

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hatch-behind-hover w-full justify-start gap-2 border-2 border-foreground/60 px-2"
            aria-label={formatMessage(t(language, "shell.puzzleLabel"), {
              puzzle: displayedPuzzle,
            })}
          />
        }
      >
        <CubeIcon />
        <span className="group-data-[collapsible=icon]:hidden">{displayedPuzzle}</span>
        <CaretDownIcon className="ml-auto group-data-[collapsible=icon]:hidden" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t(language, "shell.puzzleMenuLabel")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={displayedPuzzle} onValueChange={onValueChange}>
            {CONTENT_PUZZLE_IDS.map((puzzleId) => (
              <DropdownMenuRadioItem key={puzzleId} value={puzzleId} closeOnClick>
                {puzzleId}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
