import { useEffect, useRef, useState } from "react";

import { useSettingsStore } from "@/stores/settings-store";
import type {
  ExperimentalLeafIndex,
  ExperimentalStickering,
  PuzzleID,
  TwistyPlayer,
  VisualizationFormat,
} from "cubing/twisty";

/** Route-head module script; declarative SSR upgrade during load is required for Firefox rendering. */
export const CUBING_TWISTY_SCRIPT_URL = "https://cdn.cubing.net/v0/js/cubing/twisty";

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

// Declarative SSR element upgraded by the route-head module script: players
// created after page load do not render in Firefox (verified against Twizzle).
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
  const playerElementRef = useRef<TwistyPlayer | null>(null);
  const playerRef = useRef<TwistyPlayer | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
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

  useEffect(() => {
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

    let cancelled = false;
    let listener: CurrentMoveInfoListener | undefined;

    const upgraded = customElements.whenDefined("twisty-player");
    const timedOut = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("definition timeout")), 10_000),
    );
    void Promise.race([upgraded, timedOut])
      .then(() => {
        if (cancelled) {
          return;
        }
        const player = playerElementRef.current;
        if (!player) {
          return;
        }
        // (element is the SSR node; hydration must not replace it)
        playerRef.current = player;
        if (speed !== undefined) {
          player.tempoScale = speed;
        }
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
              onCurrentMoveRef.current?.(moveText, moveIndex);
            }
          });
        };
        player.experimentalModel.currentMoveInfo.addFreshListener(listener);
      })
      .catch((error: unknown) => {
        console.error("[CubeViewer] twisty-player failed to initialize", error);
        if (!cancelled) {
          setLoadError("3D cube failed to load in this browser.");
        }
      });

    return () => {
      cancelled = true;
      const player = playerRef.current;
      if (player && listener) {
        player.experimentalModel.currentMoveInfo.removeFreshListener(listener);
      }
      playerRef.current = null;
    };
  }, [visualization]);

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

  const elementProps: Record<string, string> = {
    alg,
    puzzle,
    background: "none",
    "hint-facelets": "none",
  };
  if (!showControls) elementProps["control-panel"] = "none";
  if (setupAlg !== undefined) elementProps["experimental-setup-alg"] = setupAlg;
  if (setupAnchor !== undefined) {
    elementProps["experimental-setup-anchor"] = setupAnchor;
  }
  if (stickering !== undefined) elementProps["experimental-stickering"] = stickering;
  if (visualization !== undefined) elementProps.visualization = visualization;
  if (backView !== undefined) elementProps["back-view"] = backView;

  // Frozen initial markup: hydration must keep the SSR node (replacement
  // after load does not render in Firefox). Later alg changes use setters.
  const initialMarkupRef = useRef<string | null>(null);
  if (initialMarkupRef.current === null) {
    const attrs = Object.entries(elementProps)
      .map(([k, v]) => `${k}="${v.replaceAll('"', "&quot;")}"`)
      .join(" ");
    // Never set display:block on twisty-player: it blanks Firefox rendering.
    initialMarkupRef.current = `<twisty-player ${attrs} style="width:100%;height:100%"></twisty-player>`;
  }

  return (
    <>
      <div
        ref={(node) => {
          playerElementRef.current = node?.querySelector(
            "twisty-player",
          ) as unknown as TwistyPlayer | null;
        }}
        className={className}
        dangerouslySetInnerHTML={{ __html: initialMarkupRef.current }}
      />
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
    </>
  );
}
