import { TrashIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMessage, t, type Language } from "@/i18n/messages";
import type { ContentPuzzleId } from "@/types/puzzle-id";

import { ShareButton } from "./ShareButton";
import type { TimerEntry } from "../stores/timer-store";
import { formatTime } from "../utils/format-time";
import type { ShareCardStats } from "../utils/share-card";

export interface SolveHistoryListProps {
  entries: readonly TimerEntry[];
  puzzleId: ContentPuzzleId;
  language: Language;
  statsForEntry: (entry: TimerEntry) => ShareCardStats;
  onDelete: (id: string) => void;
}

export function SolveHistoryList({
  entries,
  puzzleId,
  language,
  statsForEntry,
  onDelete,
}: SolveHistoryListProps) {
  return (
    <section
      aria-label={t(language, "timer.solveHistoryLabel")}
      className="mt-8 flex flex-col gap-3"
    >
      <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {t(language, "timer.historyHeading")}
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {formatMessage(t(language, "timer.emptyHistory"), { puzzle: puzzleId })}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.slice(0, 8).map((entry) => (
            <li key={entry.id}>
              <Card className="flex flex-row items-center gap-3 px-4">
                <span className="w-24 shrink-0 font-mono font-semibold">
                  {formatTime(entry.timeMs)}
                </span>
                <span
                  className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground"
                  title={entry.scramble}
                >
                  {entry.scramble}
                </span>
                <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                  {entry.createdAt.slice(0, 10)}
                </span>
                <ShareButton variant="icon" entry={entry} stats={statsForEntry(entry)} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="min-h-11 min-w-11"
                  aria-label={formatMessage(t(language, "timer.deleteSolveLabel"), {
                    time: formatTime(entry.timeMs),
                  })}
                  onClick={() => onDelete(entry.id)}
                >
                  <TrashIcon />
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
