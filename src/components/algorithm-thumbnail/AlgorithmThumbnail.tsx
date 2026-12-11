import { useEffect, useRef } from "react";

import type { Algorithm } from "@/features/algorithm-catalog/types/algorithm";
import type { KPuzzle } from "cubing/kpuzzle";
import type { PuzzleId } from "@/types/puzzle-id";

type StickeringMask = Awaited<
  ReturnType<(typeof import("cubing/puzzles"))["cube3x3x3"]["stickeringMask"]>
>;

interface PuzzleThumbnailAssets {
  kpuzzle: KPuzzle;
  llSVG: string;
  stickeringMask: (stickering: string) => Promise<StickeringMask>;
  TwistyAnimatedSVG: typeof import("cubing/twisty").ExperimentalSVGAnimator;
}

const assetsByPuzzle = new Map<PuzzleId, Promise<PuzzleThumbnailAssets>>();

function loadPuzzleAssets(puzzleId: PuzzleId) {
  let promise = assetsByPuzzle.get(puzzleId);
  promise ??= (async () => {
    const [{ cube2x2x2, cube3x3x3 }, { ExperimentalSVGAnimator }] = await Promise.all([
      import("cubing/puzzles"),
      import("cubing/twisty"),
    ]);
    const definition = puzzleId === "2x2x2" ? cube2x2x2 : cube3x3x3;
    if (!definition.llSVG || !definition.stickeringMask) {
      throw new Error(`Puzzle ${puzzleId} has no thumbnail assets`);
    }
    const stickeringMaskFn = definition.stickeringMask;
    const [kpuzzle, llSVG] = await Promise.all([definition.kpuzzle(), definition.llSVG()]);
    return {
      kpuzzle,
      llSVG,
      stickeringMask: (stickering) => stickeringMaskFn(stickering as never),
      TwistyAnimatedSVG: ExperimentalSVGAnimator,
    };
  })();
  assetsByPuzzle.set(puzzleId, promise);
  return promise;
}

function CubeThumbnail({ algorithm }: { algorithm: Algorithm }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    let cancelled = false;

    void (async () => {
      const { Alg } = await import("cubing/alg");
      const { kpuzzle, llSVG, stickeringMask, TwistyAnimatedSVG } = await loadPuzzleAssets(
        algorithm.puzzleId,
      );
      if (cancelled) {
        return;
      }
      const setupAlg = new Alg(algorithm.alg).invert().toString();
      const pattern = kpuzzle.defaultPattern().applyAlg(setupAlg);
      const mask = algorithm.stickering ? await stickeringMask(algorithm.stickering) : undefined;
      if (cancelled) {
        return;
      }
      const animator = new TwistyAnimatedSVG(kpuzzle, llSVG, mask);
      animator.drawPattern(pattern);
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
  }, [algorithm.alg, algorithm.puzzleId, algorithm.stickering]);

  return <div ref={hostRef} className="h-full w-full" aria-hidden="true" />;
}

const STRATEGIES: Record<
  PuzzleId,
  (({ algorithm }: { algorithm: Algorithm }) => React.ReactNode) | undefined
> = {
  "3x3x3": CubeThumbnail,
  "2x2x2": CubeThumbnail,
  "4x4x4": undefined,
  "5x5x5": undefined,
  "6x6x6": undefined,
  "7x7x7": undefined,
  megaminx: undefined,
  pyraminx: undefined,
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
