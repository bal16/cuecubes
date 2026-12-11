import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowClockwiseIcon, TrashIcon } from "@phosphor-icons/react";

import { CubeViewer, generateRandomScramble } from "@/components/cube/CubeViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMessage, t, type MessageKey } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import type { ContentPuzzleId } from "@/types/puzzle-id";
import { cn } from "cn";

import { useTimerStore } from "../stores/timer-store";
import { formatTime } from "../utils/format-time";
import { generateScramble } from "../utils/scramble";

type TimerPhase = "ready" | "arming" | "armed" | "running" | "result";

type ArmSource = "keyboard" | "pointer";

const ARM_THRESHOLD_MS = 300;

function bestTime(times: number[]): number | null {
  return times.length > 0 ? Math.min(...times) : null;
}

function averageOf(times: number[], count: number): number | null {
  if (times.length < count) {
    return null;
  }
  const slice = times.slice(0, count);
  const trimmed = [...slice].sort((a, b) => a - b).slice(1, -1);
  return trimmed.reduce((sum, time) => sum + time, 0) / trimmed.length;
}

const PHASE_HINT_KEYS: Record<Exclude<TimerPhase, "result">, MessageKey> = {
  ready: "timer.hintReady",
  arming: "timer.hintArming",
  armed: "timer.hintArmed",
  running: "timer.hintRunning",
};

export function TimerScreen() {
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const language = useSettingsStore((s) => s.language);
  const entries = useTimerStore((s) => s.entries);
  const addEntry = useTimerStore((s) => s.addEntry);
  const deleteEntry = useTimerStore((s) => s.deleteEntry);

  const [scramble, setScramble] = useState<string | null>(null);
  const [phase, setPhase] = useState<TimerPhase>("ready");
  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const armSourceRef = useRef<ArmSource | null>(null);
  const armFromRef = useRef<"ready" | "result">("ready");
  const armTimeoutRef = useRef<number | null>(null);
  const scrambleRequestRef = useRef(0);

  const loadScramble = useCallback(async (puzzleId: ContentPuzzleId) => {
    const requestId = ++scrambleRequestRef.current;
    setScramble(null);
    let nextScramble: string;
    try {
      nextScramble = await generateRandomScramble(puzzleId);
    } catch {
      nextScramble = generateScramble(puzzleId);
    }
    if (scrambleRequestRef.current === requestId) {
      setScramble(nextScramble);
    }
  }, []);

  const puzzleEntries = entries.filter((entry) => entry.puzzleId === activePuzzle);
  const newestFirst = [...puzzleEntries].reverse();
  const times = newestFirst.map((entry) => entry.timeMs);
  const stats = [
    { label: "Best", value: bestTime(times) },
    { label: "Ao5", value: averageOf(times, 5) },
    { label: "Ao12", value: averageOf(times, 12) },
    { label: "Solves", value: times.length },
  ] as const;

  useEffect(() => {
    void useTimerStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    if (armTimeoutRef.current !== null) {
      window.clearTimeout(armTimeoutRef.current);
      armTimeoutRef.current = null;
    }
    armSourceRef.current = null;
    setPhase("ready");
    setElapsedMs(0);
    void loadScramble(activePuzzle);
  }, [activePuzzle, loadScramble]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      if (armTimeoutRef.current !== null) {
        window.clearTimeout(armTimeoutRef.current);
      }
    };
  }, []);

  const stopTimer = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const finalMs = Math.round(performance.now() - startRef.current);
    setElapsedMs(finalMs);
    setPhase("result");
    if (scramble) {
      addEntry({ puzzleId: activePuzzle, scramble, timeMs: finalMs });
    }
    void loadScramble(activePuzzle);
  }, [activePuzzle, addEntry, loadScramble, scramble]);

  const startTimer = useCallback(() => {
    if (!scramble) {
      setScramble(generateScramble(activePuzzle));
    }
    startRef.current = performance.now();
    setPhase("running");
    setElapsedMs(0);
    const step = () => {
      setElapsedMs(performance.now() - startRef.current);
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [activePuzzle, scramble]);

  const cancelArming = useCallback(() => {
    if (armTimeoutRef.current !== null) {
      window.clearTimeout(armTimeoutRef.current);
      armTimeoutRef.current = null;
    }
    armSourceRef.current = null;
  }, []);

  const beginArm = useCallback(
    (source: ArmSource) => {
      if (armSourceRef.current !== null || !scramble || phase === "running") {
        return;
      }
      armSourceRef.current = source;
      armFromRef.current = phase === "result" ? "result" : "ready";
      setPhase("arming");
      armTimeoutRef.current = window.setTimeout(() => {
        setPhase("armed");
        armTimeoutRef.current = null;
      }, ARM_THRESHOLD_MS);
    },
    [phase, scramble],
  );

  const releaseArm = useCallback(
    (source: ArmSource) => {
      if (armSourceRef.current !== source) {
        return;
      }
      const wasArmed = phase === "armed";
      const from = armFromRef.current;
      cancelArming();
      if (wasArmed) {
        startTimer();
      } else {
        setPhase(from);
      }
    },
    [cancelArming, phase, startTimer],
  );

  useEffect(() => {
    function isTypingTarget(target: EventTarget | null): boolean {
      return (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      );
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || event.repeat || isTypingTarget(event.target)) {
        return;
      }
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      event.preventDefault();
      if (phase === "running") {
        stopTimer();
      } else {
        beginArm("keyboard");
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code !== "Space" || isTypingTarget(event.target)) {
        return;
      }
      if (armSourceRef.current === "keyboard") {
        event.preventDefault();
        releaseArm("keyboard");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [beginArm, phase, releaseArm, stopTimer]);

  function cancelPointerArm() {
    if (armSourceRef.current !== "pointer") {
      return;
    }
    cancelArming();
    if (phase === "arming" || phase === "armed") {
      setPhase(armFromRef.current);
    }
  }

  function handleNewScramble(event: React.MouseEvent<HTMLButtonElement>) {
    event.currentTarget.blur();
    cancelArming();
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setPhase("ready");
    setElapsedMs(0);
    void loadScramble(activePuzzle);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">Timer</h1>
        <span className="inline-flex items-center rounded-md border-2 border-foreground/60 px-2.5 py-0.5 text-xs font-medium tracking-wider uppercase">
          {activePuzzle}
        </span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <section className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardContent>
              <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Scramble
              </p>
              <p className="mt-2 font-mono text-lg leading-relaxed break-all">
                {scramble ?? t(language, "timer.generatingScramble")}
              </p>
            </CardContent>
          </Card>

          <button
            type="button"
            aria-label={
              phase === "running"
                ? t(language, "timer.ariaStop")
                : phase === "arming" || phase === "armed"
                  ? t(language, "timer.ariaReleaseToStart")
                  : t(language, "timer.ariaHoldToStart")
            }
            aria-pressed={phase === "running"}
            onPointerDown={(event) => {
              event.preventDefault();
              if (phase === "running") {
                stopTimer();
              } else {
                beginArm("pointer");
              }
            }}
            onPointerUp={() => releaseArm("pointer")}
            onPointerCancel={cancelPointerArm}
            onPointerLeave={cancelPointerArm}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.repeat) {
                event.preventDefault();
                armFromRef.current = phase === "result" ? "result" : "ready";
                if (phase === "running") {
                  stopTimer();
                } else {
                  startTimer();
                }
              } else if (event.code === "Space" && !event.repeat) {
                event.preventDefault();
                if (phase === "running") {
                  stopTimer();
                } else {
                  beginArm("keyboard");
                }
              }
            }}
            onKeyUp={(event) => {
              if (event.code === "Space") {
                event.preventDefault();
                releaseArm("keyboard");
              }
            }}
            className={cn(
              "hatch-behind w-full touch-none rounded-xl border-2 border-foreground/60 bg-card py-8 font-mono text-6xl font-bold tracking-tight text-foreground transition-colors outline-none select-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-7xl",
              phase === "arming" && "border-destructive text-destructive",
              phase === "armed" &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary",
            )}
          >
            {formatTime(elapsedMs)}
          </button>
          <p aria-live="polite" className="-mt-3 text-sm text-muted-foreground">
            {phase === "result"
              ? `${formatMessage(t(language, "timer.recordedTime"), { time: formatTime(elapsedMs) })} ${scramble ? t(language, "timer.hintHoldNext") : t(language, "timer.hintGeneratingNext")}`
              : !scramble
                ? t(language, "timer.generatingScramble")
                : t(language, PHASE_HINT_KEYS[phase])}
          </p>

          <div>
            <Button type="button" onClick={handleNewScramble}>
              <ArrowClockwiseIcon />
              New scramble
            </Button>
          </div>
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <div className="hatch-behind rounded-lg border-2 border-foreground/70 bg-background p-2">
            {scramble ? (
              <CubeViewer
                puzzle={activePuzzle}
                alg={scramble}
                setupAnchor="end"
                showControls={false}
                keyboardTogglePlay={false}
                speed={10}
                className="h-80 w-full"
              />
            ) : (
              <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
                {t(language, "timer.loadingCube")}
              </div>
            )}
          </div>
        </aside>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Card>
              <CardContent>
                <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-xl font-semibold">
                  {stat.value === null
                    ? "—"
                    : stat.label === "Solves"
                      ? stat.value
                      : formatTime(stat.value)}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <section aria-label="Solve history" className="mt-8 flex flex-col gap-3">
        <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          History
        </h2>
        {newestFirst.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {formatMessage(t(language, "timer.emptyHistory"), { puzzle: activePuzzle })}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {newestFirst.slice(0, 8).map((entry) => (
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={formatMessage(t(language, "timer.deleteSolveLabel"), {
                      time: formatTime(entry.timeMs),
                    })}
                    onClick={() => deleteEntry(entry.id)}
                  >
                    <TrashIcon />
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
