import { useCallback, useState } from "react";

import { ArrowLeftIcon, ArrowRightIcon, CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { CubeViewer, type CubeStickering } from "@/components/cube/CubeViewer";
import { SpeedSelector } from "@/components/cube/SpeedSelector";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { MasteredToggleButton } from "@/components/favorites/MasteredToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMessage, resolveLocalizedText, t, type MessageKey } from "@/i18n/messages";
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

const CHIP_CLASS_NAME =
  "inline-flex items-center rounded-md border-2 border-foreground/60 px-2.5 py-0.5 text-xs font-medium tracking-wider uppercase";

export function AlgorithmDetailScreen({ algorithm, previous, next }: AlgorithmDetailScreenProps) {
  const language = useSettingsStore((s) => s.language);
  const [activeMove, setActiveMove] = useState<string | null>(null);
  const [highlightIndex, setHighlightIndex] = useState<number | null>(null);
  const [seekRequest, setSeekRequest] = useState<{ index: number; nonce: number } | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [playgroundInput, setPlaygroundInput] = useState("");
  const [playgroundError, setPlaygroundError] = useState<MessageKey | null>(null);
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
        aria-label={t(language, "detail.breadcrumbLabel")}
        className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <Link
          to="/algorithms"
          search={{ puzzle: algorithm.puzzleId, category: undefined }}
          className="inline-flex min-h-11 items-center hover:text-foreground"
        >
          {t(language, "catalog.title")}
        </Link>
        <CaretRightIcon className="size-3.5" aria-hidden="true" />
        <Link
          to="/algorithms"
          search={{ puzzle: algorithm.puzzleId, category: algorithm.category }}
          className="inline-flex min-h-11 items-center hover:text-foreground"
        >
          {algorithm.category}
        </Link>
        <CaretRightIcon className="size-3.5" aria-hidden="true" />
        <span aria-current="page" className="text-foreground">
          {algorithm.name}
        </span>
      </nav>

      <div className="mt-4 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        {/* contents on mobile lets the viewer slot between header and body */}
        <section className="contents lg:col-start-1 lg:flex lg:min-w-0 lg:flex-col lg:gap-5">
          <div className="order-1 flex flex-col gap-5">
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
          </div>

          <div className="order-3 flex min-w-0 flex-col gap-5 lg:flex-1">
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
                      "min-h-11 rounded px-2 transition-colors hover:bg-accent",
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
                {t(language, "detail.recognitionHeading")}
              </h2>
              <p className="mt-2 leading-7">
                {resolveLocalizedText(language, algorithm.recognition)}
              </p>
            </div>

            {algorithm.fingertricks ? (
              <div>
                <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {t(language, "detail.fingertricksHeading")}
                </h2>
                <p className="mt-2 leading-7">
                  {resolveLocalizedText(language, algorithm.fingertricks)}
                </p>
              </div>
            ) : null}

            {algorithm.mirrorOf ? (
              <p className="text-sm text-muted-foreground">
                {t(language, "detail.mirrorCase")}{" "}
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
                {t(language, "detail.playgroundHeading")}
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
                  aria-label={t(language, "detail.customAlgLabel")}
                  className="font-mono"
                />
                <Button type="button" onClick={applyPlayground}>
                  {t(language, "detail.apply")}
                </Button>
              </div>
              {playgroundError ? (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  {t(language, playgroundError)}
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
                  {formatMessage(t(language, "detail.resetTo"), { name: algorithm.name })}
                </Button>
              ) : null}
            </div>

            <nav
              aria-label={t(language, "detail.adjacentLabel")}
              className="mt-auto flex flex-wrap gap-3 pt-4"
            >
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
          </div>
        </section>

        <aside className="order-2 flex flex-col gap-4 lg:col-start-2 lg:sticky lg:top-6 lg:self-start">
          <div className="hatch-behind rounded-lg border-2 border-foreground/70 bg-background p-2">
            <CubeViewer
              puzzle={algorithm.puzzleId}
              alg={displayedAlg}
              setupAnchor={algorithm.category === "PATTERNS" ? "start" : "end"}
              stickering={
                (customAlg ? undefined : algorithm.stickering) as CubeStickering | undefined
              }
              speed={speed}
              onCurrentMove={handleCurrentMove}
              seekRequest={seekRequest}
              className="h-80 w-full"
            />
          </div>
          <SpeedSelector speed={speed} onSpeedChange={setSpeed} />
          <p className="text-sm text-muted-foreground">
            {formatMessage(t(language, "detail.activeMove"), { move: activeMove ?? "—" })}
          </p>
        </aside>
      </div>
    </main>
  );
}
