export function bestTime(times: number[]): number | null {
  return times.length > 0 ? Math.min(...times) : null;
}

export function averageOf(times: number[], count: number): number | null {
  if (times.length < count) {
    return null;
  }
  const slice = times.slice(0, count);
  const trimmed = [...slice].sort((a, b) => a - b).slice(1, -1);
  return trimmed.reduce((sum, time) => sum + time, 0) / trimmed.length;
}
