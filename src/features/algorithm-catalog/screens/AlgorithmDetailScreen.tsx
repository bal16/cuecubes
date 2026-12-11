import { useCallback, useState } from "react";

import { ArrowLeftIcon, ArrowRightIcon, CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { CubeViewer, type CubeStickering } from "@/components/cube/CubeViewer";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { MasteredToggleButton } from "@/components/favorites/MasteredToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolveLocalizedText, t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import { cn } from "cn";

import { validateAlg } from "../utils/validate-alg";
import type { Algorithm } from "../types/algorithm";

export interface AlgorithmNeighbor {
  slug: string;
  name: string;
}

export interface AlgorithmDetailScreenProps {
  algorithm: Algorithm;
  previous?: AlgorithmNeighbor;
  next?: AlgorithmNeighbor;
}

const SPEEDS = [0.5, 1, 2] as const;

const CHIP_CLASS_NAME =
  "inline-flex items-center rounded-md border-2 border-foreground/60 px-2.5 py-0.5 text-xs font-medium tracking-wider uppercase";

export function AlgorithmDetailScreen({ algorithm, previous, next }: AlgorithmDetailScreenProps) {
  const language = useSettingsStore((s) => s.language);
  const [activeMove, setActiveMove] = useState<string | null>(null);
  const [highlightIndex, setHighlightIndex] = useState<number | null>(null);
  const [seekRequest, setSeekRequest] = useState<{ index: number; nonce: number } | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [playgroundInput, setPlaygroundInput] = useState("");
  const [playgroundError, setPlaygroundError] = useState<string | null>(null);
  const [customAlg, setCustomAlg] = useState<string | null>(null);

  const displayedAlg = customAlg ?? algorithm.alg;
  const tokens = displayedAlg.split(" ").filter(Boolean);

  const handleCurrentMove = useCallback((move: string | null, index: number | null) => {
    setActiveMove(move);
    setHighlightIndex(move ? index : null);
  }, []);

  const applyPlayground = () => {
    const result = validateAlg(playgroundInput);
    if (!result.ok) {
      setPlaygroundError(result.error);
      return;
    }
    setPlaygroundError(null);
    setCustomAlg(result.alg);
    setHighlightIndex(null);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <Link
          to="/algorithms"
          search={{ puzzle: algorithm.puzzleId, category: undefined }}
          className="hover:text-foreground"
        >
          Algorithms
        </Link>
        <CaretRightIcon className="size-3.5" aria-hidden="true" />
        <Link
          to="/algorithms"
          search={{ puzzle: algorithm.puzzleId, category: algorithm.category }}
          className="hover:text-foreground"
        >
          {algorithm.category}
        </Link>
        <CaretRightIcon className="size-3.5" aria-hidden="true" />
        <span aria-current="page" className="text-foreground">
          {algorithm.name}
        </span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <section className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={CHIP_CLASS_NAME}>{algorithm.puzzleId}</span>
            <span className={CHIP_CLASS_NAME}>{algorithm.category}</span>
            <span className="ml-auto flex items-center gap-2">
              <MasteredToggleButton slug={algorithm.slug} />
              <FavoriteButton slug={algorithm.slug} />
            </span>
          </div>
          <h1 className="text-3xl font-semibold">{algorithm.name}</h1>
          {algorithm.aliases?.length ? (
            <p className="-mt-3 text-muted-foreground">{algorithm.aliases.join(" · ")}</p>
          ) : null}

          <div>
            <p
              className="font-mono text-xl leading-relaxed"
              aria-label={`Algorithm: ${displayedAlg}`}
            >
              {tokens.map((token, index) => (
                <button
                  key={`${token}-${index}`}
                  type="button"
                  onClick={() => setSeekRequest({ index, nonce: Date.now() })}
                  aria-pressed={highlightIndex === index}
                  className={cn(
                    "rounded px-1 transition-colors hover:bg-accent",
                    highlightIndex === index &&
                      "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {token}
                </button>
              ))}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {customAlg
                ? t(language, "detail.customAlgHint")
                : t(language, "detail.clickTokenHint")}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Recognition
            </h2>
            <p className="mt-2 leading-7">
              {resolveLocalizedText(language, algorithm.recognition)}
            </p>
          </div>

          {algorithm.fingertricks ? (
            <div>
              <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Fingertricks
              </h2>
              <p className="mt-2 leading-7">
                {resolveLocalizedText(language, algorithm.fingertricks)}
              </p>
            </div>
          ) : null}

          {algorithm.mirrorOf ? (
            <p className="text-sm text-muted-foreground">
              Mirror case:{" "}
              <Link
                to="/algorithms/$id"
                params={{ id: algorithm.mirrorOf }}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {algorithm.mirrorOf}
              </Link>
            </p>
          ) : null}

          <div>
            <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Playground
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(language, "detail.playgroundDescription")}
            </p>
            <div className="mt-3 flex max-w-md gap-2">
              <Input
                value={playgroundInput}
                onChange={(e) => setPlaygroundInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applyPlayground();
                }}
                placeholder="R U R' U R U2' R'"
                aria-label="Custom algorithm"
                className="font-mono"
              />
              <Button type="button" onClick={applyPlayground}>
                Apply
              </Button>
            </div>
            {playgroundError ? (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {playgroundError}
              </p>
            ) : null}
            {customAlg ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setCustomAlg(null);
                  setPlaygroundError(null);
                  setHighlightIndex(null);
                }}
              >
                Reset to {algorithm.name}
              </Button>
            ) : null}
          </div>

          <nav aria-label="Adjacent algorithms" className="mt-auto flex flex-wrap gap-3 pt-4">
            {previous ? (
              <Link
                to="/algorithms/$id"
                params={{ id: previous.slug }}
                className="hatch-behind-hover inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-foreground/60 px-3 text-sm font-medium transition-colors hover:bg-accent"
              >
                <ArrowLeftIcon />
                {previous.name}
              </Link>
            ) : null}
            {next ? (
              <Link
                to="/algorithms/$id"
                params={{ id: next.slug }}
                className="hatch-behind-hover inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-foreground/60 px-3 text-sm font-medium transition-colors hover:bg-accent"
              >
                {next.name}
                <ArrowRightIcon />
              </Link>
            ) : null}
          </nav>
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <div className="hatch-behind rounded-lg border-2 border-foreground/70 bg-background p-2">
            <CubeViewer
              puzzle={algorithm.puzzleId}
              alg={displayedAlg}
              setupAnchor="end"
              stickering={
                (customAlg ? undefined : algorithm.stickering) as CubeStickering | undefined
              }
              speed={speed}
              onCurrentMove={handleCurrentMove}
              seekRequest={seekRequest}
              className="h-80 w-full"
            />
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
          <p className="text-sm text-muted-foreground">Active move: {activeMove ?? "—"}</p>
        </aside>
      </div>
    </main>
  );
}
