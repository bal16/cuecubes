import { useEffect, useRef, useState } from "react";

import { useSettingsStore } from "@/stores/settings-store";
import type {
  ExperimentalLeafIndex,
  ExperimentalStickering,
  PuzzleID,
  TwistyPlayer,
  TwistyPlayerConfig,
  VisualizationFormat,
} from "cubing/twisty";

export type CubeStickering = ExperimentalStickering;
export type CubeVisualization = VisualizationFormat | "auto";
export type CubeBackView = "none" | "side-by-side" | "top-right" | "auto";

type CurrentMoveInfoListener = Parameters<
  TwistyPlayer["experimentalModel"]["currentMoveInfo"]["addFreshListener"]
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
  onCurrentMove?: (move: string | null, index: number | null) => void;
  /** New object identity per request; playback resumes from the move. */
  seekRequest?: { index: number; nonce: number } | null;
  className?: string;
}

// Sole cubing/twisty importer; lazy client-only import keeps SSR/list pages 3D-free.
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
  onCurrentMove,
  seekRequest,
  className,
}: CubeViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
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

    if (!document.createElement("canvas").getContext("webgl2")) {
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
          controlPanel: showControls ? "bottom-row" : "none",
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
        host.replaceChildren(player);
        const autoplay = useSettingsStore.getState().autoplay;
        player.experimentalModel.playingInfo.set({
          direction: 1,
          playing: autoplay,
          loop: autoplay,
        });

        const indexerPromise = player.experimentalModel.indexer.get();
        listener = (info) => {
          const current = info.currentMoves[0] ?? info.movesStarting[0] ?? info.movesFinishing[0];
          const moveText = current ? current.move.toString() : null;
          // patternIndex lags the executing move; the indexer's timestamp
          // lookup gives the exact leaf index for this move's start.
          void indexerPromise.then((indexer) => {
            // Midpoint lookup: exact start timestamps resolve to previous move.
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
              onCurrentMoveRef.current?.(moveText, moveIndex);
            }
          });
        };
        player.experimentalModel.currentMoveInfo.addFreshListener(listener);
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
    if (!player || !seekRequest) {
      return;
    }
    let cancelled = false;
    void (async () => {
      const indexer = await player.experimentalModel.indexer.get();
      if (cancelled) {
        return;
      }
      const timestamp = indexer.indexToMoveStartTimestamp(
        seekRequest.index as ExperimentalLeafIndex,
      );
      player.experimentalModel.timestampRequest.set(timestamp);
      player.play();
    })();
    return () => {
      cancelled = true;
    };
  }, [seekRequest]);

  // Plain join, not cn(): tailwind-merge drops these as w-/h- conflicts.
  const hostClassName = "[&>twisty-player]:block [&>twisty-player]:h-full [&>twisty-player]:w-full";
  return (
    <>
      <div ref={hostRef} className={className ? `${hostClassName} ${className}` : hostClassName} />
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
    </>
  );
}
