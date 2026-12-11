import { useState } from "react";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { CubeViewer } from "@/components/cube/CubeViewer";
import { Button } from "@/components/ui/button";
import { resolveLocalizedText, t, type MessageKey } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

import type { NotationMove } from "../types/notation-move";

export interface NotationDetailScreenProps {
  move: NotationMove;
}

const VARIANTS = ["", "'", "2"] as const;
type VariantSuffix = (typeof VARIANTS)[number];

const VARIANT_DESCRIPTION_KEYS: Record<VariantSuffix, MessageKey> = {
  "": "notation.modifierQuarter",
  "'": "notation.modifierPrime",
  "2": "notation.modifierDouble",
};

const SPEEDS = [0.5, 1, 2] as const;

export function NotationDetailScreen({ move }: NotationDetailScreenProps) {
  const language = useSettingsStore((s) => s.language);
  const [variant, setVariant] = useState<VariantSuffix>("");
  const [speed, setSpeed] = useState<number>(1);

  const selectedAlg = `${move.token}${variant}`;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <Link
        to="/notation"
        search={{ puzzle: move.puzzleId }}
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeftIcon />
        Notation
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <section className="flex flex-col items-start gap-3">
          <p className="font-mono text-6xl">{move.token}</p>
          <h1 className="text-3xl font-semibold">{move.name}</h1>
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {move.puzzleId}
          </p>
          <p className="text-muted-foreground">
            {resolveLocalizedText(language, move.description)}
          </p>
          <p className="font-mono text-lg">{selectedAlg}</p>
          <p className="text-muted-foreground">{t(language, VARIANT_DESCRIPTION_KEYS[variant])}</p>
        </section>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <CubeViewer
            puzzle={move.puzzleId}
            alg={selectedAlg}
            speed={speed}
            className="h-80 w-full"
          />
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Move variant">
            {VARIANTS.map((suffix) => (
              <Button
                key={suffix || "plain"}
                type="button"
                variant={variant === suffix ? "default" : "outline"}
                size="sm"
                className="min-h-11 font-mono"
                aria-pressed={variant === suffix}
                onClick={() => setVariant(suffix)}
              >
                {`${move.token}${suffix}`}
              </Button>
            ))}
          </div>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Playback speed"
          >
            {SPEEDS.map((option) => (
              <Button
                key={option}
                type="button"
                variant={speed === option ? "default" : "outline"}
                size="sm"
                className="min-h-11"
                aria-pressed={speed === option}
                onClick={() => setSpeed(option)}
              >
                {`${option}x`}
              </Button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
