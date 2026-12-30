import { useCallback, useEffect, useRef, useState } from "react";

export type TimerPhase = "ready" | "arming" | "armed" | "running" | "result";

export type ArmSource = "keyboard" | "pointer";

const ARM_THRESHOLD_MS = 300;

export interface UseTimerMachineOptions {
  scramble: string | null;
  onSolveRecorded: (scramble: string, timeMs: number) => void;
  ensureScramble: () => void;
}

export interface UseTimerMachineResult {
  phase: TimerPhase;
  elapsedMs: number;
  beginArm: (source: ArmSource) => void;
  releaseArm: (source: ArmSource) => void;
  cancelPointerArm: () => void;
  startTimer: () => void;
  stopTimer: () => void;
  startFromEnter: () => void;
  reset: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

export function useTimerMachine({
  scramble,
  onSolveRecorded,
  ensureScramble,
}: UseTimerMachineOptions): UseTimerMachineResult {
  const [phase, setPhase] = useState<TimerPhase>("ready");
  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const armSourceRef = useRef<ArmSource | null>(null);
  const armFromRef = useRef<"ready" | "result">("ready");
  const armTimeoutRef = useRef<number | null>(null);

  const cancelArming = useCallback(() => {
    if (armTimeoutRef.current !== null) {
      window.clearTimeout(armTimeoutRef.current);
      armTimeoutRef.current = null;
    }
    armSourceRef.current = null;
  }, []);

  const stopTimer = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const finalMs = Math.round(performance.now() - startRef.current);
    setElapsedMs(finalMs);
    setPhase("result");
    if (scramble) {
      onSolveRecorded(scramble, finalMs);
    }
  }, [scramble, onSolveRecorded]);

  const startTimer = useCallback(() => {
    if (!scramble) {
      ensureScramble();
    }
    startRef.current = performance.now();
    setPhase("running");
    setElapsedMs(0);
    const step = () => {
      setElapsedMs(performance.now() - startRef.current);
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [scramble, ensureScramble]);

  const startFromEnter = useCallback(() => {
    armFromRef.current = phase === "result" ? "result" : "ready";
    if (phase === "running") {
      stopTimer();
    } else {
      startTimer();
    }
  }, [phase, startTimer, stopTimer]);

  const beginArm = useCallback(
    (source: ArmSource) => {
      if (armSourceRef.current !== null || !scramble || phase === "running") {
        return;
      }
      armSourceRef.current = source;
      armFromRef.current = phase === "result" ? "result" : "ready";
      setPhase("arming");
      armTimeoutRef.current = window.setTimeout(() => {
        setPhase("armed");
        armTimeoutRef.current = null;
      }, ARM_THRESHOLD_MS);
    },
    [phase, scramble],
  );

  const releaseArm = useCallback(
    (source: ArmSource) => {
      if (armSourceRef.current !== source) {
        return;
      }
      const wasArmed = phase === "armed";
      const from = armFromRef.current;
      cancelArming();
      if (wasArmed) {
        startTimer();
      } else {
        setPhase(from);
      }
    },
    [cancelArming, phase, startTimer],
  );

  const cancelPointerArm = useCallback(() => {
    if (armSourceRef.current !== "pointer") {
      return;
    }
    cancelArming();
    if (phase === "arming" || phase === "armed") {
      setPhase(armFromRef.current);
    }
  }, [cancelArming, phase]);

  const reset = useCallback(() => {
    cancelArming();
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setPhase("ready");
    setElapsedMs(0);
  }, [cancelArming]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || isTypingTarget(event.target)) {
        return;
      }
      if (event.target instanceof HTMLButtonElement) {
        return;
      }
      // Prevent scrolling on every keydown, including repeats while held.
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      if (phase === "running") {
        stopTimer();
      } else {
        beginArm("keyboard");
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code !== "Space" || isTypingTarget(event.target)) {
        return;
      }
      if (armSourceRef.current === "keyboard") {
        event.preventDefault();
        releaseArm("keyboard");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [beginArm, phase, releaseArm, stopTimer]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      if (armTimeoutRef.current !== null) {
        window.clearTimeout(armTimeoutRef.current);
      }
    };
  }, []);

  return {
    phase,
    elapsedMs,
    beginArm,
    releaseArm,
    cancelPointerArm,
    startTimer,
    stopTimer,
    startFromEnter,
    reset,
  };
}
