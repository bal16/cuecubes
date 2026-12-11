import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowClockwiseIcon, TrashIcon } from "@phosphor-icons/react";

import { CubeViewer } from "@/components/cube/CubeViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSettingsStore } from "@/stores/settings-store";

import { useTimerStore } from "../stores/timer-store";
import { formatTime } from "../utils/format-time";
import { generateScramble } from "../utils/scramble";

type TimerPhase = "ready" | "running" | "result";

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

const PHASE_HINTS: Record<TimerPhase, string> = {
  ready: "Press space or tap the timer to start.",
  running: "Press space or tap the timer to stop.",
  result: "Solve recorded. Press space for the next scramble.",
};

export function TimerScreen() {
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const entries = useTimerStore((s) => s.entries);
  const addEntry = useTimerStore((s) => s.addEntry);
  const deleteEntry = useTimerStore((s) => s.deleteEntry);

  const [scramble, setScramble] = useState<string | null>(null);
  const [phase, setPhase] = useState<TimerPhase>("ready");
  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef(0);
  const frameRef = useRef<number | null>(null);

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
    setPhase("ready");
    setElapsedMs(0);
    setScramble(generateScramble(activePuzzle));
  }, [activePuzzle]);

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
  }, [activePuzzle, addEntry, scramble]);

  const startTimer = useCallback(() => {
    const nextScramble =
      phase === "result" || !scramble ? generateScramble(activePuzzle) : scramble;
    if (nextScramble !== scramble) {
      setScramble(nextScramble);
    }
    startRef.current = performance.now();
    setPhase("running");
    setElapsedMs(0);
    const step = () => {
      setElapsedMs(performance.now() - startRef.current);
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [activePuzzle, phase, scramble]);

  const toggleTimer = useCallback(() => {
    if (phase === "running") {
      stopTimer();
    } else {
      startTimer();
    }
  }, [phase, startTimer, stopTimer]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || event.repeat) {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLButtonElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      toggleTimer();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleTimer]);

  function handleNewScramble(event: React.MouseEvent<HTMLButtonElement>) {
    event.currentTarget.blur();
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setPhase("ready");
    setElapsedMs(0);
    setScramble(generateScramble(activePuzzle));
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
            <CardContent className="py-4">
              <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Scramble
              </p>
              <p className="mt-2 font-mono text-lg leading-relaxed break-all">
                {scramble ?? "Generating scramble…"}
              </p>
            </CardContent>
          </Card>

          <button
            type="button"
            onClick={toggleTimer}
            aria-label={phase === "running" ? "Stop timer" : "Start timer"}
            aria-pressed={phase === "running"}
            className="hatch-behind w-full rounded-xl border-2 border-foreground/60 bg-card py-8 font-mono text-6xl font-bold tracking-tight text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-7xl"
          >
            {formatTime(elapsedMs)}
          </button>
          <p aria-live="polite" className="-mt-3 text-sm text-muted-foreground">
            {PHASE_HINTS[phase]}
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
                speed={10}
                className="h-80 w-full"
              />
            ) : (
              <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
                Loading cube…
              </div>
            )}
          </div>
        </aside>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Card>
              <CardContent className="py-3">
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
            No solves yet for {activePuzzle}. Press space to start the timer.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {newestFirst.slice(0, 8).map((entry) => (
              <li key={entry.id}>
                <Card className="flex flex-row items-center gap-3 px-4 py-2">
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
                    aria-label={`Delete solve ${formatTime(entry.timeMs)}`}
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
