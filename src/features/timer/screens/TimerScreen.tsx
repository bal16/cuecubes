import { useCallback, useEffect, useMemo, type KeyboardEvent, type PointerEvent } from "react";

import {
  ArrowClockwiseIcon,
  CaretDownIcon,
  SquaresFourIcon,
  TextAaIcon,
} from "@phosphor-icons/react";
import { Link, useNavigate } from "@tanstack/react-router";

import { CubeViewer } from "@/components/cube/CubeViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Toaster } from "@/components/ui/toast";
import { formatMessage, t, type MessageKey } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

import { ShareButton } from "../components/ShareButton";
import { SharedResultBanner } from "../components/SharedResultBanner";
import { SolveHistoryList } from "../components/SolveHistoryList";
import { StatsRow } from "../components/StatsRow";
import { TimerPad } from "../components/TimerPad";
import { useScrambleLoader } from "../hooks/use-scramble-loader";
import { useTimerMachine, type TimerPhase } from "../hooks/use-timer-machine";
import { useTimerStore, type TimerEntry } from "../stores/timer-store";
import { formatTime } from "../utils/format-time";
import { generateScramble } from "../utils/scramble";
import { decodeSharePayload } from "../utils/share-payload";
import { averageOf, bestTime } from "../utils/stats";
import type { ShareCardStats } from "../utils/share-card";

const PHASE_HINT_KEYS: Record<Exclude<TimerPhase, "result">, MessageKey> = {
  ready: "timer.hintReady",
  arming: "timer.hintArming",
  armed: "timer.hintArmed",
  running: "timer.hintRunning",
};

const FAQ_ITEMS: { question: MessageKey; answer: MessageKey }[] = [
  { question: "timer.faqHistoryQuestion", answer: "timer.faqHistoryAnswer" },
  { question: "timer.faqAverageQuestion", answer: "timer.faqAverageAnswer" },
  { question: "timer.faqPuzzlesQuestion", answer: "timer.faqPuzzlesAnswer" },
  { question: "timer.faqScrambleQuestion", answer: "timer.faqScrambleAnswer" },
];

export function TimerScreen({ sharedResultParam }: { sharedResultParam?: string }) {
  const navigate = useNavigate();
  const activePuzzle = useSettingsStore((s) => s.activePuzzle);
  const language = useSettingsStore((s) => s.language);
  const entries = useTimerStore((s) => s.entries);
  const addEntry = useTimerStore((s) => s.addEntry);
  const deleteEntry = useTimerStore((s) => s.deleteEntry);

  const { scramble, loadScramble, setScramble } = useScrambleLoader();

  const handleSolveRecorded = useCallback(
    (recordedScramble: string, timeMs: number) => {
      addEntry({ puzzleId: activePuzzle, scramble: recordedScramble, timeMs });
      void loadScramble(activePuzzle);
    },
    [activePuzzle, addEntry, loadScramble],
  );

  const ensureScramble = useCallback(() => {
    setScramble(generateScramble(activePuzzle));
  }, [activePuzzle, setScramble]);

  const machine = useTimerMachine({
    scramble,
    onSolveRecorded: handleSolveRecorded,
    ensureScramble,
  });
  const { phase, elapsedMs, reset } = machine;

  useEffect(function rehydrateTimerStore() {
    void useTimerStore.persist.rehydrate();
  }, []);

  useEffect(
    function loadScrambleForActivePuzzle() {
      reset();
      void loadScramble(activePuzzle);
    },
    [activePuzzle, loadScramble, reset],
  );

  const puzzleEntries = entries.filter((entry) => entry.puzzleId === activePuzzle);
  const newestFirst = [...puzzleEntries].reverse();
  const times = newestFirst.map((entry) => entry.timeMs);
  const latestEntry = puzzleEntries[puzzleEntries.length - 1];

  const statsForEntry = (entry: TimerEntry): ShareCardStats => {
    const bestMs = bestTime(times);
    return {
      bestMs,
      ao5Ms: averageOf(times, 5),
      isBest: bestMs !== null && entry.timeMs === bestMs,
    };
  };

  const bestMs = bestTime(times);
  const ao5Ms = averageOf(times, 5);
  const ao12Ms = averageOf(times, 12);
  const formatStat = (value: number | null) => (value === null ? "—" : formatTime(value));
  const stats = [
    { label: t(language, "timer.statBest"), display: formatStat(bestMs) },
    {
      label: t(language, "timer.statAo5"),
      display: formatStat(ao5Ms),
      tooltip: t(language, "timer.statAo5Tooltip"),
    },
    {
      label: t(language, "timer.statAo12"),
      display: formatStat(ao12Ms),
      tooltip: t(language, "timer.statAo12Tooltip"),
    },
    { label: t(language, "timer.statSolves"), display: String(times.length) },
  ];

  const sharedResult = useMemo(
    () => (sharedResultParam ? decodeSharePayload(sharedResultParam) : null),
    [sharedResultParam],
  );

  const handleDismissShared = () => {
    void navigate({ to: "/timer", search: { result: undefined }, replace: true });
  };

  const handleNewScramble = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.blur();
    reset();
    void loadScramble(activePuzzle);
  };

  const handlePadPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (phase === "running") {
      machine.stopTimer();
    } else {
      machine.beginArm("pointer");
    }
  };

  const handlePadKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" && !event.repeat) {
      event.preventDefault();
      machine.startFromEnter();
    } else if (event.code === "Space") {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      if (phase === "running") {
        machine.stopTimer();
      } else {
        machine.beginArm("keyboard");
      }
    }
  };

  const handlePadKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.code === "Space") {
      event.preventDefault();
      machine.releaseArm("keyboard");
    }
  };

  const padAriaLabel =
    phase === "running"
      ? t(language, "timer.ariaStop")
      : phase === "arming" || phase === "armed"
        ? t(language, "timer.ariaReleaseToStart")
        : t(language, "timer.ariaHoldToStart");

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <Toaster />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{t(language, "timer.title")}</h1>
        <span className="inline-flex items-center rounded-md border-2 border-foreground/60 px-2.5 py-0.5 text-xs font-medium tracking-wider uppercase">
          {activePuzzle}
        </span>
      </div>

      {sharedResult ? (
        <SharedResultBanner
          result={sharedResult}
          language={language}
          onDismiss={handleDismissShared}
        />
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <section className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardContent>
              <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {t(language, "timer.scrambleLabel")}
              </p>
              <p className="mt-2 font-mono text-lg leading-relaxed break-all">
                {scramble ?? t(language, "timer.generatingScramble")}
              </p>
            </CardContent>
          </Card>

          <TimerPad
            phase={phase}
            elapsedMs={elapsedMs}
            ariaLabel={padAriaLabel}
            onPointerDown={handlePadPointerDown}
            onPointerUp={() => machine.releaseArm("pointer")}
            onPointerCancel={machine.cancelPointerArm}
            onKeyDown={handlePadKeyDown}
            onKeyUp={handlePadKeyUp}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {phase === "result"
                ? `${formatMessage(t(language, "timer.recordedTime"), { time: formatTime(elapsedMs) })} ${scramble ? t(language, "timer.hintHoldNext") : t(language, "timer.hintGeneratingNext")}`
                : !scramble
                  ? t(language, "timer.generatingScramble")
                  : t(language, PHASE_HINT_KEYS[phase])}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" className="min-h-11" onClick={handleNewScramble}>
                <ArrowClockwiseIcon />
                {t(language, "timer.newScramble")}
              </Button>
              {phase === "result" && latestEntry ? (
                <ShareButton entry={latestEntry} stats={statsForEntry(latestEntry)} />
              ) : null}
            </div>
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
                className="h-72 w-full"
              />
            ) : (
              <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
                {t(language, "timer.loadingCube")}
              </div>
            )}
          </div>
        </aside>
      </div>

      <StatsRow stats={stats} />

      <SolveHistoryList
        entries={newestFirst}
        puzzleId={activePuzzle}
        language={language}
        statsForEntry={statsForEntry}
        onDelete={deleteEntry}
      />

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">{t(language, "timer.aboutHeading")}</h2>
        <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
          <p>{t(language, "timer.aboutHow")}</p>
          <p>{t(language, "timer.aboutScramble")}</p>
          <p>{t(language, "timer.aboutStats")}</p>
          <p>{t(language, "timer.aboutStorage")}</p>
          <p>{t(language, "timer.aboutLinksIntro")}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/notation" search={{ puzzle: activePuzzle }} />}
          >
            <TextAaIcon />
            {t(language, "timer.aboutNotationLink")}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/algorithms" search={{ puzzle: activePuzzle }} />}
          >
            <SquaresFourIcon />
            {t(language, "timer.aboutCatalogLink")}
          </Button>
        </div>
        <div className="mt-6 flex flex-col border-t border-border text-sm leading-relaxed">
          {FAQ_ITEMS.map((item) => (
            <Collapsible key={item.question} className="border-b border-border last:border-b-0">
              <CollapsibleTrigger className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm text-left font-medium text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                <span>{t(language, item.question)}</span>
                <CaretDownIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[panel-open]:rotate-180 motion-reduce:transition-none"
                />
              </CollapsibleTrigger>
              {/* keepMounted leaves answers in the SSR HTML while visually collapsed. */}
              <CollapsibleContent keepMounted>
                <p className="pb-3 text-muted-foreground">{t(language, item.answer)}</p>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </section>
    </main>
  );
}
