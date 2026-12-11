import { Button } from "@/components/ui/button";

export const PLAYBACK_SPEEDS = [0.5, 1, 2] as const;

export interface SpeedSelectorProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function SpeedSelector({ speed, onSpeedChange }: SpeedSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Playback speed">
      {PLAYBACK_SPEEDS.map((option) => (
        <Button
          key={option}
          type="button"
          variant={speed === option ? "default" : "outline"}
          size="sm"
          className="min-h-11"
          aria-pressed={speed === option}
          onClick={() => onSpeedChange(option)}
        >
          {`${option}x`}
        </Button>
      ))}
    </div>
  );
}
