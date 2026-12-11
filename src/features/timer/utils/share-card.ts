import type { Language } from "@/i18n/messages";

import type { TimerEntry } from "../stores/timer-store";
import { formatTime } from "./format-time";

export const SHARE_ASPECTS = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  landscape: { width: 1920, height: 1080 },
} as const;

export type ShareAspect = keyof typeof SHARE_ASPECTS;

export interface ShareCardStats {
  bestMs: number | null;
  ao5Ms: number | null;
  isBest: boolean;
}

export interface ShareCardOptions {
  background: "solid" | "transparent";
  hatch: boolean;
}

export const DEFAULT_SHARE_CARD_OPTIONS: ShareCardOptions = { background: "solid", hatch: true };

export function wrapScrambleLines(scramble: string, maxCharsPerLine: number): string[] {
  const tokens = scramble.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return [];
  }
  const limit = Math.max(1, Math.floor(maxCharsPerLine));
  const lines: string[] = [];
  let current = "";
  for (const token of tokens) {
    if (current === "") {
      current = token;
    } else if (current.length + 1 + token.length <= limit) {
      current += ` ${token}`;
    } else {
      lines.push(current);
      current = token;
    }
  }
  if (current !== "") {
    lines.push(current);
  }
  return lines;
}

interface ShareCardTokens {
  background: string;
  foreground: string;
  card: string;
  brandAccent: string;
  radiusPx: number;
  isDark: boolean;
}

const FALLBACK_TOKENS: ShareCardTokens = {
  background: "oklch(0.98 0.02 85)",
  foreground: "oklch(0.24 0.02 75)",
  card: "oklch(0.995 0.012 85)",
  brandAccent: "oklch(0.52 0.15 68)",
  radiusPx: 6,
  isDark: false,
};

function readTokens(): ShareCardTokens {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const read = (name: string, fallback: string) => {
    const value = styles.getPropertyValue(name).trim();
    return value === "" ? fallback : value;
  };
  const radiusRem = Number.parseFloat(read("--radius", "0.375rem"));
  return {
    background: read("--background", FALLBACK_TOKENS.background),
    foreground: read("--foreground", FALLBACK_TOKENS.foreground),
    card: read("--card", FALLBACK_TOKENS.card),
    brandAccent: read("--brand-accent", FALLBACK_TOKENS.brandAccent),
    radiusPx:
      Number.isFinite(radiusRem) && radiusRem > 0 ? radiusRem * 16 : FALLBACK_TOKENS.radiusPx,
    isDark: root.classList.contains("dark"),
  };
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: number,
  startSize: number,
  maxWidth: number,
) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 10 && ctx.measureText(text).width > maxWidth) {
    size *= 0.94;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

const DISPLAY_FONT = '"Space Grotesk Variable", ui-sans-serif, system-ui, sans-serif';
const BRAND_FONT = '"Bricolage Grotesque Variable", ui-sans-serif, system-ui, sans-serif';
const MONO_FONT = '"JetBrains Mono Variable", ui-monospace, monospace';

async function loadCardFonts() {
  await Promise.allSettled([
    document.fonts.load('700 32px "Bricolage Grotesque Variable"'),
    document.fonts.load('700 32px "Space Grotesk Variable"'),
    document.fonts.load('400 32px "JetBrains Mono Variable"'),
    document.fonts.load('700 32px "JetBrains Mono Variable"'),
  ]);
}

interface HatchPanelArgs {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  offset: number;
  foreground: string;
  alpha: number;
  unit: number;
}

// hatch-behind: 45° lines on a panel shifted right/down behind the card.
function drawHatchPanel(ctx: CanvasRenderingContext2D, args: HatchPanelArgs) {
  const { x, y, width, height, radius, offset, foreground, alpha, unit } = args;
  ctx.save();
  roundedRectPath(ctx, x, y, width + offset, height + offset, radius);
  ctx.clip();
  ctx.strokeStyle = foreground;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(2, 3 * unit);
  const hatchGap = 11 * unit;
  ctx.beginPath();
  for (let lineX = x - height; lineX < x + width + offset; lineX += hatchGap) {
    ctx.moveTo(lineX, y + height + offset);
    ctx.lineTo(lineX + height + offset, y);
  }
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

interface PuzzleChipArgs {
  text: string;
  rightX: number;
  y: number;
  radius: number;
  brandAccent: string;
  foreground: string;
  inkOnAccent: string;
  unit: number;
}

function drawPuzzleChip(ctx: CanvasRenderingContext2D, args: PuzzleChipArgs) {
  const { text, rightX, y, radius, brandAccent, foreground, inkOnAccent, unit } = args;
  ctx.font = `700 ${Math.round(26 * unit)}px ${MONO_FONT}`;
  const padX = 22 * unit;
  const chipH = 52 * unit;
  const chipW = ctx.measureText(text).width + padX * 2;
  const chipX = rightX - chipW;
  roundedRectPath(ctx, chipX, y, chipW, chipH, radius * 0.7);
  ctx.fillStyle = brandAccent;
  ctx.fill();
  ctx.lineWidth = Math.max(3, 6 * unit);
  ctx.strokeStyle = foreground;
  ctx.stroke();
  ctx.fillStyle = inkOnAccent;
  ctx.textAlign = "left";
  ctx.fillText(text, chipX + padX, y + chipH * 0.68);
}

interface ScrambleBlockArgs {
  x: number;
  labelY: number;
  width: number;
  scramble: string;
  maxLines: number;
  foreground: string;
  unit: number;
}

// Label + wrapped mono lines, shrunk to fit maxLines.
function drawScrambleBlock(ctx: CanvasRenderingContext2D, args: ScrambleBlockArgs) {
  const { x, labelY, width, scramble, maxLines, foreground, unit } = args;
  ctx.font = `700 ${Math.round(24 * unit)}px ${MONO_FONT}`;
  ctx.fillStyle = foreground;
  ctx.globalAlpha = 0.72;
  ctx.fillText("SCRAMBLE", x, labelY);
  ctx.globalAlpha = 1;

  let scrambleSize = 32 * unit;
  let lines: string[] = [];
  for (;;) {
    const maxChars = Math.max(6, Math.floor(width / (0.62 * scrambleSize)));
    lines = wrapScrambleLines(scramble, maxChars);
    if (lines.length <= maxLines || scrambleSize <= 14 * unit) {
      break;
    }
    scrambleSize *= 0.9;
  }
  ctx.font = `400 ${scrambleSize}px ${MONO_FONT}`;
  ctx.fillStyle = foreground;
  const lineHeight = scrambleSize * 1.45;
  lines.forEach((line, index) => {
    ctx.fillText(line, x, labelY + 52 * unit + lineHeight * (index + 1));
  });
}

export async function renderShareCard(
  entry: TimerEntry,
  aspect: ShareAspect,
  stats: ShareCardStats,
  language: Language,
  options: ShareCardOptions = DEFAULT_SHARE_CARD_OPTIONS,
): Promise<Blob> {
  await loadCardFonts();
  const tokens = readTokens();
  const { width: W, height: H } = SHARE_ASPECTS[aspect];
  const u = W / 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  const padding = Math.min(W, H) * 0.07;
  const borderWidth = Math.max(4, 9 * u);
  const radius = tokens.radiusPx * (W / 480);
  const inkOnAccent = tokens.isDark ? tokens.background : tokens.foreground;

  if (options.background === "solid") {
    ctx.fillStyle = tokens.background;
    ctx.fillRect(0, 0, W, H);
  }

  const cardX = padding;
  const cardY = padding;
  const cardW = W - padding * 2;
  const cardH = H - padding * 2;
  const hatchOffset = 14 * u;

  if (options.hatch) {
    drawHatchPanel(ctx, {
      x: cardX,
      y: cardY,
      width: cardW,
      height: cardH,
      radius,
      offset: hatchOffset,
      foreground: tokens.foreground,
      alpha: options.background === "transparent" ? 0.55 : 0.35,
      unit: u,
    });
  }

  // Card panel.
  roundedRectPath(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.fillStyle = tokens.card;
  ctx.fill();
  ctx.lineWidth = borderWidth;
  ctx.strokeStyle = tokens.foreground;
  ctx.stroke();

  const innerX = cardX + padding * 0.7;
  const innerW = cardW - padding * 1.4;
  const isLandscape = aspect === "landscape";
  const leftColumnW = isLandscape ? innerW * 0.52 : innerW;
  const rightX = innerX + leftColumnW + padding * 0.5;
  const rightW = innerW - leftColumnW - padding * 0.5;

  ctx.textBaseline = "alphabetic";

  // Wordmark.
  ctx.fillStyle = tokens.foreground;
  ctx.font = `700 ${Math.round(34 * u)}px ${BRAND_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("CueCubes", innerX, cardY + padding + 20 * u);

  drawPuzzleChip(ctx, {
    text: entry.puzzleId.toUpperCase(),
    rightX: cardX + cardW - padding * 0.7,
    y: cardY + padding - 14 * u,
    radius,
    brandAccent: tokens.brandAccent,
    foreground: tokens.foreground,
    inkOnAccent,
    unit: u,
  });
  ctx.textAlign = "left";

  // Time.
  const timeText = formatTime(entry.timeMs);
  const timeStartSize = (isLandscape ? 150 : 170) * u;
  const timeSize = fitFontSize(ctx, timeText, DISPLAY_FONT, 700, timeStartSize, leftColumnW);
  ctx.font = `700 ${timeSize}px ${DISPLAY_FONT}`;
  ctx.fillStyle = tokens.foreground;
  const timeY =
    aspect === "story" ? cardY + cardH * 0.4 : cardY + cardH * (isLandscape ? 0.58 : 0.5);
  ctx.fillText(timeText, innerX, timeY);

  // Stats line + PB badge.
  const statsParts: string[] = [];
  if (stats.bestMs !== null) {
    statsParts.push(`BEST ${formatTime(stats.bestMs)}`);
  }
  if (stats.ao5Ms !== null) {
    statsParts.push(`AO5 ${formatTime(stats.ao5Ms)}`);
  }
  let statsEndX = innerX;
  const statsY = timeY + 58 * u;
  if (statsParts.length > 0) {
    ctx.font = `700 ${Math.round(27 * u)}px ${MONO_FONT}`;
    ctx.globalAlpha = 0.72;
    const statsText = statsParts.join("  ·  ");
    ctx.fillText(statsText, innerX, statsY);
    statsEndX = innerX + ctx.measureText(statsText).width;
    ctx.globalAlpha = 1;
  }
  if (stats.isBest) {
    const badgeText = "PB";
    ctx.font = `700 ${Math.round(24 * u)}px ${MONO_FONT}`;
    const badgeW = ctx.measureText(badgeText).width + 32 * u;
    const badgeH = 44 * u;
    const badgeX = statsEndX + (statsParts.length > 0 ? 22 * u : 0);
    roundedRectPath(ctx, badgeX, statsY - badgeH * 0.82, badgeW, badgeH, radius * 0.6);
    ctx.fillStyle = tokens.foreground;
    ctx.fill();
    ctx.fillStyle = tokens.card;
    ctx.fillText(badgeText, badgeX + 16 * u, statsY - badgeH * 0.24);
  }

  let scrambleLabelY = isLandscape ? cardY + padding + 90 * u : statsY + 110 * u;
  if (aspect === "story") {
    scrambleLabelY = cardY + cardH * 0.62;
  }
  drawScrambleBlock(ctx, {
    x: isLandscape ? rightX : innerX,
    labelY: scrambleLabelY,
    width: isLandscape ? rightW : innerW,
    scramble: entry.scramble,
    maxLines: isLandscape ? 10 : 8,
    foreground: tokens.foreground,
    unit: u,
  });

  // Date.
  const dateText = new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(
    new Date(entry.createdAt),
  );
  ctx.font = `400 ${Math.round(25 * u)}px ${MONO_FONT}`;
  ctx.globalAlpha = 0.62;
  ctx.fillText(dateText, innerX, cardY + cardH - padding * 0.55);
  ctx.globalAlpha = 1;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Canvas export failed"));
      }
    }, "image/png");
  });
}
