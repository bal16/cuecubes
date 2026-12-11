import { useEffect, useRef, useState } from "react";

import {
  ArrowCounterClockwiseIcon,
  CornersOutIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";
import type {
  ExperimentalLeafIndex,
  ExperimentalMillisecondTimestamp,
  ExperimentalStickering,
  PuzzleID,
  TwistyPlayer,
  TwistyPlayerConfig,
  VisualizationFormat,
} from "cubing/twisty";

const SCRAMBLE_EVENT_BY_PUZZLE: Record<string, string> = {
  "3x3x3": "333",
  "2x2x2": "222",
  "4x4x4": "444",
  pyraminx: "pyram",
  megaminx: "minx",
};

export async function generateRandomScramble(puzzleId: string): Promise<string> {
  const eventId = SCRAMBLE_EVENT_BY_PUZZLE[puzzleId] ?? "333";
  const { randomScrambleForEvent } = await import("cubing/scramble");
  const alg = await randomScrambleForEvent(eventId);
  return alg.toString();
}

export type CubeStickering = ExperimentalStickering;
export type CubeVisualization = VisualizationFormat | "auto";
export type CubeBackView = "none" | "side-by-side" | "top-right" | "auto";

interface PlayerListenerHandlers {
  onCurrentMove: (move: string | null, index: number | null) => void;
  onPlayingChange: (playing: boolean) => void;
  onTimeline: (timestampMs: number, durationMs: number) => void;
  onTotalMoves: (totalMoves: number) => void;
}

function attachPlayerListeners(player: TwistyPlayer, handlers: PlayerListenerHandlers): () => void {
  const indexerPromise = player.experimentalModel.indexer.get();
  let lastMoveKey: string | null = null;

  const listener: Parameters<
    TwistyPlayer["experimentalModel"]["currentMoveInfo"]["addFreshListener"]
  >[0] = (info) => {
    const current = info.currentMoves[0] ?? info.movesStarting[0] ?? info.movesFinishing[0];
    const moveText = current ? current.move.toString() : null;
    // Midpoint lookup: exact start timestamps resolve to previous move.
    void indexerPromise.then((indexer) => {
      const moveIndex = current
        ? Number(
            indexer.timestampToIndex(
              ((current.startTimestamp + current.endTimestamp) /
                2) as typeof current.startTimestamp,
            ),
          )
        : null;
      const key = `${moveIndex}:${moveText}`;
      if (key !== lastMoveKey) {
        lastMoveKey = key;
        handlers.onCurrentMove(moveText, moveIndex);
      }
    });
  };
  player.experimentalModel.currentMoveInfo.addFreshListener(listener);

  const playingListener: Parameters<
    TwistyPlayer["experimentalModel"]["playingInfo"]["addFreshListener"]
  >[0] = (info) => handlers.onPlayingChange(info.playing);
  player.experimentalModel.playingInfo.addFreshListener(playingListener);

  const timelineListener: Parameters<
    TwistyPlayer["experimentalModel"]["detailedTimelineInfo"]["addFreshListener"]
  >[0] = (info) => {
    handlers.onTimeline(Number(info.timestamp), Number(info.timeRange.end));
  };
  player.experimentalModel.detailedTimelineInfo.addFreshListener(timelineListener);

  void indexerPromise.then((indexer) => handlers.onTotalMoves(Number(indexer.numAnimatedLeaves())));

  return () => {
    player.experimentalModel.currentMoveInfo.removeFreshListener(listener);
    player.experimentalModel.playingInfo.removeFreshListener(playingListener);
    player.experimentalModel.detailedTimelineInfo.removeFreshListener(timelineListener);
  };
}

export interface CubeViewerProps {
  puzzle?: PuzzleID;
  alg: string;
  setupAlg?: string;
  setupAnchor?: "start" | "end";
  stickering?: CubeStickering;
  visualization?: CubeVisualization;
  backView?: CubeBackView;
  /** Speed multiplier; 1 = normal speed. */
  speed?: number;
  showControls?: boolean;
  /** Space toggles play/pause page-wide; disable where Space means something else (timer). */
  keyboardTogglePlay?: boolean;
  onCurrentMove?: (move: string | null, index: number | null) => void;
  /** New object identity per request; playback resumes from the move. */
  seekRequest?: { index: number; nonce: number } | null;
  className?: string;
}

// Sole cubing/twisty importer; lazy client-only import keeps SSR/list pages 3D-free.
// Never set display:block on twisty-player: it blanks Firefox rendering.
export function CubeViewer({
  puzzle = "3x3x3",
  alg,
  setupAlg,
  setupAnchor,
  stickering,
  visualization,
  backView,
  speed,
  showControls = true,
  keyboardTogglePlay = true,
  onCurrentMove,
  seekRequest,
  className,
}: CubeViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timestampMs, setTimestampMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [totalMoves, setTotalMoves] = useState(0);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [internalSeek, setInternalSeek] = useState(seekRequest ?? null);

  useEffect(
    function syncSeekRequest() {
      if (seekRequest) {
        setInternalSeek(seekRequest);
      }
    },
    [seekRequest],
  );

  const seekTo = (index: number) => {
    setInternalSeek({ index, nonce: Date.now() });
  };
  const playerRef = useRef<TwistyPlayer | null>(null);
  const onCurrentMoveRef = useRef(onCurrentMove);

  useEffect(
    function updateCurrentMoveHandler() {
      onCurrentMoveRef.current = onCurrentMove;
    },
    [onCurrentMove],
  );

  const autoplay = useSettingsStore((s) => s.autoplay);
  const language = useSettingsStore((s) => s.language);
  useEffect(
    function applyAutoplaySetting() {
      const player = playerRef.current;
      if (player) {
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const effectiveAutoplay = autoplay && !prefersReducedMotion;
        player.experimentalModel.playingInfo.set({
          direction: 1,
          playing: effectiveAutoplay,
          loop: effectiveAutoplay,
        });
      }
    },
    [autoplay],
  );

  useEffect(function initializePlayer() {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    let cancelled = false;
    let player: TwistyPlayer | undefined;
    let detachPlayerListeners: (() => void) | undefined;

    if (
      visualization !== "2D" &&
      visualization !== "experimental-2D-LL" &&
      visualization !== "experimental-2D-LL-face" &&
      !document.createElement("canvas").getContext("webgl2")
    ) {
      console.error("[CubeViewer] WebGL2 unavailable in this browser");
      setLoadError(t(language, "viewer.webglUnavailable"));
      return;
    }

    void import("cubing/twisty")
      .then(({ TwistyPlayer: TwistyPlayerCtor }) => {
        if (cancelled) {
          return;
        }
        const config: TwistyPlayerConfig = {
          puzzle,
          alg,
          controlPanel: "none",
          background: "none",
          // Ghost facelets clutter the view; use backView for the back face.
          hintFacelets: "none",
        };
        if (setupAlg !== undefined) config.experimentalSetupAlg = setupAlg;
        if (setupAnchor !== undefined) {
          config.experimentalSetupAnchor = setupAnchor;
        }
        if (stickering !== undefined) {
          config.experimentalStickering = stickering;
        }
        if (visualization !== undefined) config.visualization = visualization;
        if (backView !== undefined) config.backView = backView;
        if (speed !== undefined) config.tempoScale = speed;

        player = new TwistyPlayerCtor(config);
        playerRef.current = player;
        player.style.width = "100%";
        player.style.height = "100%";
        host.replaceChildren(player);

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const initialAutoplay = useSettingsStore.getState().autoplay && !prefersReducedMotion;
        player.experimentalModel.playingInfo.set({
          direction: 1,
          playing: initialAutoplay,
          loop: initialAutoplay,
        });

        detachPlayerListeners = attachPlayerListeners(player, {
          onCurrentMove: (moveText, moveIndex) => {
            setCurrentIndex(moveIndex);
            onCurrentMoveRef.current?.(moveText, moveIndex);
          },
          onPlayingChange: setIsPlaying,
          onTimeline: (timestampMs, durationMs) => {
            setTimestampMs(timestampMs);
            setDurationMs(durationMs);
          },
          onTotalMoves: setTotalMoves,
        });
        setPlayerReady(true);
      })
      .catch((error: unknown) => {
        console.error("[CubeViewer] failed to load cubing/twisty", error);
        if (!cancelled) {
          setLoadError(t(language, "viewer.loadFailed"));
        }
      });

    return () => {
      cancelled = true;
      detachPlayerListeners?.();
      playerRef.current = null;
      host.replaceChildren();
    };
  }, []);

  useEffect(
    function syncAlg() {
      const player = playerRef.current;
      if (player) {
        player.alg = alg;
      }
    },
    [alg],
  );

  useEffect(
    function syncSpeed() {
      const player = playerRef.current;
      if (player && speed !== undefined) {
        player.tempoScale = speed;
      }
    },
    [speed],
  );

  useEffect(
    function applySeekRequest() {
      const player = playerRef.current;
      if (!player || !internalSeek) {
        return;
      }
      let cancelled = false;
      void (async () => {
        const indexer = await player.experimentalModel.indexer.get();
        if (cancelled) {
          return;
        }
        const timestamp = indexer.indexToMoveStartTimestamp(
          internalSeek.index as ExperimentalLeafIndex,
        );
        player.experimentalModel.timestampRequest.set(timestamp);
        player.play();
      })();
      return () => {
        cancelled = true;
      };
    },
    [internalSeek],
  );

  useEffect(
    function listenForSpaceToggle() {
      if (!keyboardTogglePlay || !showControls || !playerReady) {
        return;
      }
      const handleKeyDown = (event: KeyboardEvent) => {
        if (
          event.code !== "Space" ||
          event.repeat ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        ) {
          return;
        }
        const target = event.target;
        // Leave Space to typing fields and focused controls, which activate natively.
        if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLSelectElement ||
          (target instanceof HTMLElement && target.isContentEditable) ||
          (target instanceof HTMLElement && target.closest('button, a[href], [role="slider"]'))
        ) {
          return;
        }
        event.preventDefault();
        playerRef.current?.togglePlay();
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    },
    [keyboardTogglePlay, showControls, playerReady],
  );

  const toggleFullscreen = () => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void host.requestFullscreen().catch(() => undefined);
    }
  };

  return (
    <>
      <div ref={hostRef} className={className} />
      {showControls ? (
        <CubeControls
          isReady={playerReady}
          isPlaying={isPlaying}
          currentIndex={currentIndex}
          totalMoves={totalMoves}
          timestampMs={timestampMs}
          durationMs={durationMs}
          onRestart={() => seekTo(0)}
          onPreviousMove={() => seekTo(Math.max(0, (currentIndex ?? 0) - 1))}
          onNextMove={() => seekTo(Math.min(totalMoves - 1, (currentIndex ?? 0) + 1))}
          onTogglePlay={() => playerRef.current?.togglePlay()}
          onScrub={setTimestampMs}
          onScrubCommit={(value) =>
            playerRef.current?.experimentalModel.timestampRequest.set(
              value as ExperimentalMillisecondTimestamp,
            )
          }
          onToggleFullscreen={toggleFullscreen}
        />
      ) : null}
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
    </>
  );
}

interface CubeControlsProps {
  isReady: boolean;
  isPlaying: boolean;
  currentIndex: number | null;
  totalMoves: number;
  timestampMs: number;
  durationMs: number;
  onRestart: () => void;
  onPreviousMove: () => void;
  onNextMove: () => void;
  onTogglePlay: () => void;
  onScrub: (timestampMs: number) => void;
  onScrubCommit: (timestampMs: number) => void;
  onToggleFullscreen: () => void;
}

function CubeControls({
  isReady,
  isPlaying,
  currentIndex,
  totalMoves,
  timestampMs,
  durationMs,
  onRestart,
  onPreviousMove,
  onNextMove,
  onTogglePlay,
  onScrub,
  onScrubCommit,
  onToggleFullscreen,
}: CubeControlsProps) {
  const language = useSettingsStore((s) => s.language);

  return (
    <div className="mt-2 flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(language, "viewer.restart")}
        disabled={!isReady}
        onClick={onRestart}
      >
        <ArrowCounterClockwiseIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(language, "viewer.previousMove")}
        disabled={!isReady || currentIndex === null || currentIndex <= 0}
        onClick={onPreviousMove}
      >
        <SkipBackIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={isPlaying ? t(language, "viewer.pause") : t(language, "viewer.play")}
        aria-keyshortcuts="Space"
        disabled={!isReady}
        onClick={onTogglePlay}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(language, "viewer.nextMove")}
        disabled={!isReady || currentIndex === null || currentIndex >= totalMoves - 1}
        onClick={onNextMove}
      >
        <SkipForwardIcon />
      </Button>
      <Slider
        className="mx-2 flex-1"
        min={0}
        max={durationMs || 1}
        step={1}
        value={[timestampMs]}
        disabled={!isReady}
        aria-label={t(language, "viewer.playbackPosition")}
        onValueChange={(value) => onScrub(Array.isArray(value) ? (value[0] ?? 0) : value)}
        onValueCommitted={(value) => onScrubCommit(Array.isArray(value) ? (value[0] ?? 0) : value)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(language, "viewer.toggleFullscreen")}
        onClick={onToggleFullscreen}
      >
        <CornersOutIcon />
      </Button>
    </div>
  );
}
