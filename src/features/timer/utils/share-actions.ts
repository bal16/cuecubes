import type { Language } from "@/i18n/messages";

import type { TimerEntry } from "../stores/timer-store";
import { formatTime } from "./format-time";
import { buildShareUrl } from "./share-payload";
import {
  DEFAULT_SHARE_CARD_OPTIONS,
  renderShareCard,
  type ShareAspect,
  type ShareCardOptions,
  type ShareCardStats,
} from "./share-card";

export type ShareOutcome =
  | "shared"
  | "downloaded"
  | "copied-link"
  | "copied-text"
  | "cancelled"
  | "failed";

export function canShareFiles(nav: Navigator, file: File): boolean {
  try {
    return typeof nav.canShare === "function" && nav.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export function buildShareText(
  entry: TimerEntry,
  stats: ShareCardStats,
  language: Language,
): string {
  const parts = [entry.puzzleId.toUpperCase(), formatTime(entry.timeMs)];
  if (stats.ao5Ms !== null) {
    parts.push(`Ao5 ${formatTime(stats.ao5Ms)}`);
  }
  if (stats.isBest) {
    parts.push("PB");
  }
  parts.push(
    new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(new Date(entry.createdAt)),
  );
  return parts.join(" · ");
}

function shareBaseUrl(): string {
  return `${window.location.origin}/timer`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function shareFilename(
  entry: TimerEntry,
  aspect: ShareAspect,
  options: ShareCardOptions,
): string {
  const suffix =
    options.background === "transparent"
      ? options.hatch
        ? "-transparent-hatch"
        : "-transparent"
      : options.hatch
        ? ""
        : "-plain";
  return `cuecubes-${entry.puzzleId}-${entry.timeMs}-${aspect}${suffix}.png`;
}

export async function shareResult(
  entry: TimerEntry,
  aspect: ShareAspect,
  stats: ShareCardStats,
  language: Language,
  options: ShareCardOptions = DEFAULT_SHARE_CARD_OPTIONS,
): Promise<ShareOutcome> {
  try {
    const blob = await renderShareCard(entry, aspect, stats, language, options);
    const filename = shareFilename(entry, aspect, options);
    const file = new File([blob], filename, { type: "image/png" });
    if (canShareFiles(navigator, file)) {
      try {
        await navigator.share({
          files: [file],
          text: buildShareText(entry, stats, language),
          url: buildShareUrl(entry, shareBaseUrl()),
          title: "CueCubes",
        });
        return "shared";
      } catch (error) {
        return error instanceof DOMException && error.name === "AbortError"
          ? "cancelled"
          : "failed";
      }
    }
    downloadBlob(blob, filename);
    return "downloaded";
  } catch {
    return "failed";
  }
}

export async function copyShareLink(entry: TimerEntry): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(buildShareUrl(entry, shareBaseUrl()));
    return true;
  } catch {
    return false;
  }
}

export async function copyShareText(
  entry: TimerEntry,
  stats: ShareCardStats,
  language: Language,
): Promise<boolean> {
  try {
    const text = `${buildShareText(entry, stats, language)} ${buildShareUrl(entry, shareBaseUrl())}`;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
