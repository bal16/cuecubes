import { useEffect, useRef, useState } from "react";

import type { Algorithm } from "@/features/algorithm-catalog/types/algorithm";
import type { KPuzzle } from "cubing/kpuzzle";
import type { PuzzleId } from "@/types/puzzle-id";

type StickeringMask = Awaited<
  ReturnType<(typeof import("cubing/puzzles"))["cube3x3x3"]["stickeringMask"]>
>;

interface PuzzleThumbnailAssets {
  kpuzzle: KPuzzle;
  svg: string;
  stickeringMask?: (stickering: string) => Promise<StickeringMask>;
  TwistyAnimatedSVG: typeof import("cubing/twisty").ExperimentalSVGAnimator;
}

const assetsByPuzzle = new Map<PuzzleId, Promise<PuzzleThumbnailAssets>>();

function loadPuzzleAssets(puzzleId: PuzzleId) {
  let promise = assetsByPuzzle.get(puzzleId);
  promise ??= (async () => {
    const [{ cube2x2x2, cube3x3x3, puzzles }, { ExperimentalSVGAnimator }] = await Promise.all([
      import("cubing/puzzles"),
      import("cubing/twisty"),
    ]);
    const definition =
      puzzleId === "2x2x2" ? cube2x2x2 : puzzleId === "3x3x3" ? cube3x3x3 : puzzles[puzzleId];
    if (!definition) {
      throw new Error(`Puzzle ${puzzleId} has no thumbnail assets`);
    }
    const stickeringMaskFn = definition.stickeringMask;
    const [kpuzzle, llSVG] = await Promise.all([definition.kpuzzle(), definition.llSVG?.()]);
    const svg = llSVG && llSVG.length > 100 ? llSVG : await definition.svg();
    return {
      kpuzzle,
      svg,
      stickeringMask: stickeringMaskFn
        ? (stickering: string) => stickeringMaskFn(stickering as never)
        : undefined,
      TwistyAnimatedSVG: ExperimentalSVGAnimator,
    };
  })();
  assetsByPuzzle.set(puzzleId, promise);
  return promise;
}

function CubeThumbnail({ algorithm }: { algorithm: Algorithm }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  // Generate the SVG only when the card approaches the viewport (with margin
  // so it is ready by the time it scrolls in); above-the-fold cards trigger
  // immediately, and this also defers downloading the cubing puzzle chunks.
  useEffect(
    function observeViewportProximity() {
      if (isNearViewport) {
        return;
      }
      if (typeof IntersectionObserver === "undefined") {
        setIsNearViewport(true);
        return;
      }
      const host = hostRef.current;
      if (!host) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setIsNearViewport(true);
            observer.disconnect();
          }
        },
        { rootMargin: "300px" },
      );
      observer.observe(host);
      return () => observer.disconnect();
    },
    [isNearViewport],
  );

  useEffect(
    function renderThumbnailWhenNearViewport() {
      if (!isNearViewport) {
        return;
      }
      const host = hostRef.current;
      if (!host) {
        return;
      }
      let cancelled = false;

      void (async () => {
        const { Alg } = await import("cubing/alg");
        const { kpuzzle, svg, stickeringMask, TwistyAnimatedSVG } = await loadPuzzleAssets(
          algorithm.puzzleId,
        );
        if (cancelled) {
          return;
        }
        const setupAlg =
          algorithm.category === "PATTERNS"
            ? algorithm.alg
            : new Alg(algorithm.alg).invert().toString();
        let pattern;
        try {
          pattern = kpuzzle.defaultPattern().applyAlg(setupAlg);
        } catch {
          return;
        }
        let mask: StickeringMask | undefined;
        try {
          mask =
            algorithm.stickering && stickeringMask
              ? await stickeringMask(algorithm.stickering)
              : undefined;
        } catch {
          mask = undefined;
        }
        if (cancelled) {
          return;
        }
        let animator: InstanceType<typeof TwistyAnimatedSVG>;
        try {
          animator = new TwistyAnimatedSVG(kpuzzle, svg, mask);
          animator.drawPattern(pattern);
        } catch {
          animator = new TwistyAnimatedSVG(kpuzzle, svg, undefined);
          animator.drawPattern(pattern);
        }
        animator.wrapperElement.style.width = "100%";
        animator.wrapperElement.style.height = "100%";
        animator.svgElement.style.width = "100%";
        animator.svgElement.style.display = "block";
        host.replaceChildren(animator.wrapperElement);
      })();

      return () => {
        cancelled = true;
        host.replaceChildren();
      };
    },
    [algorithm.alg, algorithm.puzzleId, algorithm.stickering, isNearViewport],
  );

  return <div ref={hostRef} className="h-full w-full" aria-hidden="true" />;
}

const STRATEGIES: Record<
  PuzzleId,
  (({ algorithm }: { algorithm: Algorithm }) => React.ReactNode) | undefined
> = {
  "3x3x3": CubeThumbnail,
  "2x2x2": CubeThumbnail,
  "4x4x4": CubeThumbnail,
  "5x5x5": undefined,
  "6x6x6": undefined,
  "7x7x7": undefined,
  megaminx: CubeThumbnail,
  pyraminx: CubeThumbnail,
  skewb: undefined,
  clock: undefined,
  square1: undefined,
  fto: undefined,
};

export function AlgorithmThumbnail({ algorithm }: { algorithm: Algorithm }) {
  const Strategy = STRATEGIES[algorithm.puzzleId];
  if (!Strategy) {
    return (
      <div className="flex h-full w-full items-center justify-center font-mono text-2xl text-muted-foreground">
        {algorithm.name}
      </div>
    );
  }
  return <Strategy algorithm={algorithm} />;
}
