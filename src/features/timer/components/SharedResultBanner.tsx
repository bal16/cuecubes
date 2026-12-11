import { XIcon } from "@phosphor-icons/react";

import { CubeViewer } from "@/components/cube/CubeViewer";
import { Button } from "@/components/ui/button";
import { t, type Language } from "@/i18n/messages";

import { formatTime } from "../utils/format-time";
import type { SharePayload } from "../utils/share-payload";

export interface SharedResultBannerProps {
  result: SharePayload;
  language: Language;
  onDismiss: () => void;
}

export function SharedResultBanner({ result, language, onDismiss }: SharedResultBannerProps) {
  return (
    <section
      aria-label={t(language, "timer.sharedResultTitle")}
      className="hatch-behind mt-6 rounded-lg border-2 border-foreground/70 bg-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          {t(language, "timer.sharedResultTitle")}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="min-h-11 min-w-11"
          aria-label={t(language, "timer.sharedDismiss")}
          onClick={onDismiss}
        >
          <XIcon />
        </Button>
      </div>
      <div className="mt-2 grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <div>
          <p className="font-mono text-5xl font-bold">{formatTime(result.timeMs)}</p>
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            {result.puzzleId.toUpperCase()} ·{" "}
            {new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(
              new Date(result.createdAt),
            )}
          </p>
          <p className="mt-3 font-mono text-sm leading-relaxed break-all">{result.scramble}</p>
        </div>
        <div className="rounded-lg border-2 border-foreground/70 bg-background p-2">
          <CubeViewer
            puzzle={result.puzzleId}
            alg={result.scramble}
            setupAnchor="end"
            showControls={false}
            keyboardTogglePlay={false}
            speed={10}
            className="h-64 w-full"
          />
        </div>
      </div>
    </section>
  );
}
