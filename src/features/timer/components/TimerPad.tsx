import type { KeyboardEvent, PointerEvent } from "react";

import { cn } from "cn";

import type { TimerPhase } from "../hooks/use-timer-machine";
import { formatTime } from "../utils/format-time";

export interface TimerPadProps {
  phase: TimerPhase;
  elapsedMs: number;
  ariaLabel: string;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

export function TimerPad({
  phase,
  elapsedMs,
  ariaLabel,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
}: TimerPadProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={phase === "running"}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={onPointerCancel}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      className={cn(
        "hatch-behind w-full touch-none rounded-xl border-2 border-foreground/60 bg-card py-8 font-mono text-6xl font-bold tracking-tight text-foreground transition-colors outline-none select-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-7xl",
        phase === "arming" && "border-destructive text-destructive",
        phase === "armed" && "border-primary bg-primary text-primary-foreground hover:bg-primary",
      )}
    >
      {formatTime(elapsedMs)}
    </button>
  );
}
