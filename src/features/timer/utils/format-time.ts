export function formatTime(timeMs: number): string {
  const clamped = Number.isFinite(timeMs) && timeMs > 0 ? timeMs : 0;
  const totalSeconds = clamped / 1000;
  if (totalSeconds < 60) {
    return totalSeconds.toFixed(3);
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds - minutes * 60).toFixed(3).padStart(6, "0");
  return `${minutes}:${seconds}`;
}
