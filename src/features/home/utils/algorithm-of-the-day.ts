export function pickAlgorithmOfDay<T>(items: readonly T[], date: Date): T {
  const key = date.toISOString().slice(0, 10);
  let hash = 0;
  for (const ch of key) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return items[hash % items.length];
}
