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

/** Random-state (or cubing's best available) scramble via a dynamically imported, worker-backed search. */
export async function generateRandomScramble(puzzleId: string): Promise<string> {
  const eventId = SCRAMBLE_EVENT_BY_PUZZLE[puzzleId] ?? "333";
  const { randomScrambleForEvent } = await import("cubing/scramble");
  const alg = await randomScrambleForEvent(eventId);
  return alg.toString();
}

export type CubeStickering = ExperimentalStickering;
export type CubeVisualization = VisualizationFormat | "auto";
export type CubeBackView = "none" | "side-by-side" | "top-right" | "auto";

type CurrentMoveInfoListener = Parameters<
  TwistyPlayer["experimentalModel"]["currentMoveInfo"]["addFreshListener"]
>[0];

type PlayingInfoListener = Parameters<
  TwistyPlayer["experimentalModel"]["playingInfo"]["addFreshListener"]
>[0];

type DetailedTimelineInfoListener = Parameters<
  TwistyPlayer["experimentalModel"]["detailedTimelineInfo"]["addFreshListener"]
>[0];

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

  useEffect(() => {
    if (seekRequest) {
      setInternalSeek(seekRequest);
    }
  }, [seekRequest]);

  const seekTo = (index: number) => {
    setInternalSeek({ index, nonce: Date.now() });
  };
  const playerRef = useRef<TwistyPlayer | null>(null);
  const currentMoveRef = useRef<string | null>(null);
  const onCurrentMoveRef = useRef(onCurrentMove);

  useEffect(() => {
    onCurrentMoveRef.current = onCurrentMove;
  }, [onCurrentMove]);

  const autoplay = useSettingsStore((s) => s.autoplay);
  useEffect(() => {
    const player = playerRef.current;
    if (player) {
      player.experimentalModel.playingInfo.set({
        direction: 1,
        playing: autoplay,
        loop: autoplay,
      });
    }
  }, [autoplay]);

  // Mount once; alg/speed updates run through the effects below.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    let cancelled = false;
    let player: TwistyPlayer | undefined;
    let listener: CurrentMoveInfoListener | undefined;
    let playingListener: PlayingInfoListener | undefined;
    let timelineListener: DetailedTimelineInfoListener | undefined;

    if (
      visualization !== "2D" &&
      visualization !== "experimental-2D-LL" &&
      visualization !== "experimental-2D-LL-face" &&
      !document.createElement("canvas").getContext("webgl2")
    ) {
      console.error("[CubeViewer] WebGL2 unavailable in this browser");
      setLoadError("3D cube requires WebGL2, which this browser could not provide.");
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

        const initialAutoplay = useSettingsStore.getState().autoplay;
        player.experimentalModel.playingInfo.set({
          direction: 1,
          playing: initialAutoplay,
          loop: initialAutoplay,
        });

        const indexerPromise = player.experimentalModel.indexer.get();
        listener = (info) => {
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
            if (key !== currentMoveRef.current) {
              currentMoveRef.current = key;
              setCurrentIndex(moveIndex);
              onCurrentMoveRef.current?.(moveText, moveIndex);
            }
          });
        };
        player.experimentalModel.currentMoveInfo.addFreshListener(listener);

        playingListener = (info) => setIsPlaying(info.playing);
        player.experimentalModel.playingInfo.addFreshListener(playingListener);

        timelineListener = (info) => {
          setTimestampMs(Number(info.timestamp));
          setDurationMs(Number(info.timeRange.end));
        };
        player.experimentalModel.detailedTimelineInfo.addFreshListener(timelineListener);

        void indexerPromise.then((indexer) => setTotalMoves(Number(indexer.numAnimatedLeaves())));
        setPlayerReady(true);
      })
      .catch((error: unknown) => {
        console.error("[CubeViewer] failed to load cubing/twisty", error);
        if (!cancelled) {
          setLoadError("3D cube failed to load in this browser.");
        }
      });

    return () => {
      cancelled = true;
      if (player && listener) {
        player.experimentalModel.currentMoveInfo.removeFreshListener(listener);
      }
      if (player && playingListener) {
        player.experimentalModel.playingInfo.removeFreshListener(playingListener);
      }
      if (player && timelineListener) {
        player.experimentalModel.detailedTimelineInfo.removeFreshListener(timelineListener);
      }
      playerRef.current = null;
      host.replaceChildren();
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (player) {
      player.alg = alg;
    }
  }, [alg]);

  useEffect(() => {
    const player = playerRef.current;
    if (player && speed !== undefined) {
      player.tempoScale = speed;
    }
  }, [speed]);

  useEffect(() => {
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
  }, [internalSeek]);

  useEffect(() => {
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
  }, [keyboardTogglePlay, showControls, playerReady]);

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
        <div className="mt-2 flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Restart"
            disabled={!playerReady}
            onClick={() => seekTo(0)}
          >
            <ArrowCounterClockwiseIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous move"
            disabled={!playerReady || currentIndex === null || currentIndex <= 0}
            onClick={() => seekTo(Math.max(0, (currentIndex ?? 0) - 1))}
          >
            <SkipBackIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isPlaying ? "Pause" : "Play"}
            aria-keyshortcuts="Space"
            disabled={!playerReady}
            onClick={() => playerRef.current?.togglePlay()}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next move"
            disabled={!playerReady || currentIndex === null || currentIndex >= totalMoves - 1}
            onClick={() => seekTo(Math.min(totalMoves - 1, (currentIndex ?? 0) + 1))}
          >
            <SkipForwardIcon />
          </Button>
          <Slider
            className="mx-2 flex-1"
            min={0}
            max={durationMs || 1}
            step={1}
            value={[timestampMs]}
            disabled={!playerReady}
            aria-label="Playback position"
            onValueChange={(value) =>
              setTimestampMs(Array.isArray(value) ? (value[0] ?? 0) : value)
            }
            onValueCommitted={(value) =>
              playerRef.current?.experimentalModel.timestampRequest.set(
                (Array.isArray(value)
                  ? (value[0] ?? 0)
                  : value) as ExperimentalMillisecondTimestamp,
              )
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle fullscreen"
            onClick={toggleFullscreen}
          >
            <CornersOutIcon />
          </Button>
        </div>
      ) : null}
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
    </>
  );
}
