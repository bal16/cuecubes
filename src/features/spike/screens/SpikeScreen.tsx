import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { CubeViewer } from "@/components/cube/CubeViewer";
import { cn } from "cn";

const OLL_ALG = "R U R' U R U2' R'";
const PLL_ALG = "R U' R U R U R U' R' U' R2";
const THUMBNAIL_ALGS = [
  "M2 E2 S2",
  "R U R' U R U2' R'",
  "R U' R U R U R U' R' U' R2",
  "F R U' R' U' R U R' F'",
  "R U2 R' U' R U' R L' U L U' L' U L",
  "M' U M' U M' U2 M U M' U M' U2 M",
  "R' U L' U2 R U' L U2 R' L",
  "B' U R' U' B U R U' R' U R",
  "L F' L' U' L U F U' L'",
  "R U R' F' R U R' U' R' F R2 U' R'",
];
const SPEEDS = [0.5, 1, 2];

function AlgTokens({ alg, activeMove }: { alg: string; activeMove: string | null }) {
  return (
    <p className="font-mono text-lg" aria-label={`Algorithm: ${alg}`}>
      {alg.split(" ").map((token, index) => (
        <span
          key={`${token}-${index}`}
          className={cn(
            "rounded px-1",
            token === activeMove && "bg-primary text-primary-foreground",
          )}
        >
          {token}{" "}
        </span>
      ))}
    </p>
  );
}

export function SpikeScreen() {
  const [activeMove, setActiveMove] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);

  const handleCurrentMove = useCallback((move: string | null) => {
    setActiveMove(move);
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-10">
      <h1 className="text-2xl font-semibold">Phase 0 spike — TwistyPlayer verification</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">OLL (stickering + setup-anchor)</h2>
        <AlgTokens alg={OLL_ALG} activeMove={activeMove} />
        <p className="text-sm text-muted-foreground">
          Active move: {activeMove ?? "—"} · Speed controls the player below via `tempoScale`.
        </p>
        <div className="flex gap-2">
          {SPEEDS.map((value) => (
            <Button
              key={value}
              variant={speed === value ? "default" : "outline"}
              size="sm"
              onClick={() => setSpeed(value)}
            >
              {value}x
            </Button>
          ))}
        </div>
        <CubeViewer
          alg={OLL_ALG}
          setupAnchor="end"
          stickering="OLL"
          speed={speed}
          onCurrentMove={handleCurrentMove}
          className="h-80 w-full max-w-xl"
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">PLL (stickering + setup-anchor)</h2>
        <p className="font-mono text-lg">{PLL_ALG}</p>
        <CubeViewer
          alg={PLL_ALG}
          setupAnchor="end"
          stickering="PLL"
          className="h-80 w-full max-w-xl"
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">2D-LL thumbnails (10 instances, no controls)</h2>
        <div className="flex flex-wrap gap-4">
          {THUMBNAIL_ALGS.map((alg) => (
            <CubeViewer
              key={alg}
              alg={alg}
              visualization="experimental-2D-LL"
              showControls={false}
              className="h-28 w-40 overflow-hidden"
            />
          ))}
        </div>
      </section>
    </main>
  );
}
