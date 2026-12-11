import { useEffect, useRef } from "react";

import type {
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
  /** Any cubing.js puzzle ID (e.g. "3x3x3", "2x2x2"). Defaults to "3x3x3". */
  puzzle?: PuzzleID;
  alg: string;
  setupAlg?: string;
  setupAnchor?: "start" | "end";
  stickering?: CubeStickering;
  visualization?: CubeVisualization;
  backView?: CubeBackView;
  /** Playback speed multiplier (`tempoScale` in cubing.js). */
  speed?: number;
  /** Show the built-in playback control panel. Defaults to true. */
  showControls?: boolean;
  /** Called with the executing move (e.g. "R", "U'") or null when idle. */
  onCurrentMove?: (move: string | null) => void;
  className?: string;
}

/**
 * The only component allowed to import `cubing/*`.
 *
 * `cubing/twisty` is loaded lazily on the client so SSR routes and list
 * pages never pay for (or execute) the 3D player. All `experimental*`
 * cubing.js access is confined to this file.
 */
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
  className,
}: CubeViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayer | null>(null);
  const currentMoveRef = useRef<string | null>(null);
  const onCurrentMoveRef = useRef(onCurrentMove);

  useEffect(() => {
    onCurrentMoveRef.current = onCurrentMove;
  }, [onCurrentMove]);

  // Create the player once (client-only, lazy import). Alg/speed changes
  // after mount are applied by the effects below instead of recreating
  // the player.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    let cancelled = false;
    let player: TwistyPlayer | undefined;
    let listener: CurrentMoveInfoListener | undefined;

    void import("cubing/twisty").then(({ TwistyPlayer: TwistyPlayerCtor }) => {
      if (cancelled) {
        return;
      }
      const config: TwistyPlayerConfig = {
        puzzle,
        alg,
        controlPanel: showControls ? "bottom-row" : "none",
        background: "none",
        // Floating ghost facelets clutter the view (spike finding);
        // use backView instead when the back face matters.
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

      listener = (info) => {
        const current = info.currentMoves[0] ?? info.movesStarting[0] ?? info.movesFinishing[0];
        const moveText = current ? current.move.toString() : null;
        if (moveText !== currentMoveRef.current) {
          currentMoveRef.current = moveText;
          onCurrentMoveRef.current?.(moveText);
        }
      };
      player.experimentalModel.currentMoveInfo.addFreshListener(listener);
    });

    return () => {
      cancelled = true;
      if (player && listener) {
        player.experimentalModel.currentMoveInfo.removeFreshListener(listener);
      }
      playerRef.current = null;
      host.replaceChildren();
    };
    // Mount-only by design (see comment above).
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

  // Note: plain string join, not cn() — tailwind-merge would drop the
  // arbitrary-variant sizing classes as conflicts with the caller's
  // own w-/h- utilities.
  const hostClassName = "[&>twisty-player]:block [&>twisty-player]:h-full [&>twisty-player]:w-full";
  return (
    <div ref={hostRef} className={className ? `${hostClassName} ${className}` : hostClassName} />
  );
}
