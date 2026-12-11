import { Fragment, useEffect, useRef, useState } from "react";

import { CaretDownIcon, LinkIcon, ShareIcon, TextAaIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMessage, t, type MessageKey } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

import type { TimerEntry } from "../stores/timer-store";
import { formatTime } from "../utils/format-time";
import { copyShareLink, copyShareText, shareResult } from "../utils/share-actions";
import {
  DEFAULT_SHARE_CARD_OPTIONS,
  type ShareAspect,
  type ShareCardOptions,
  type ShareCardStats,
} from "../utils/share-card";

const SHARE_VARIANTS: { labelKey: MessageKey; options: ShareCardOptions }[] = [
  { labelKey: "timer.shareVariantSolidHatch", options: { background: "solid", hatch: true } },
  {
    labelKey: "timer.shareVariantTransparent",
    options: { background: "transparent", hatch: false },
  },
  {
    labelKey: "timer.shareVariantTransparentHatch",
    options: { background: "transparent", hatch: true },
  },
];

const SHARE_ASPECT_ITEMS: { aspect: ShareAspect; labelKey: MessageKey }[] = [
  { aspect: "square", labelKey: "timer.shareSquare" },
  { aspect: "story", labelKey: "timer.shareStory" },
  { aspect: "landscape", labelKey: "timer.shareLandscape" },
];

export interface ShareButtonProps {
  entry: TimerEntry;
  stats: ShareCardStats;
  variant?: "button" | "icon";
}

export function ShareButton({ entry, stats, variant = "button" }: ShareButtonProps) {
  const language = useSettingsStore((s) => s.language);
  const [feedbackKey, setFeedbackKey] = useState<MessageKey | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showFeedback = (key: MessageKey) => {
    setFeedbackKey(key);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => setFeedbackKey(null), 2000);
  };

  const handleShare = async (aspect: ShareAspect, options: ShareCardOptions) => {
    const outcome = await shareResult(entry, aspect, stats, language, options);
    if (outcome === "failed") {
      showFeedback("timer.shareFailed");
    }
  };

  const handleCopyLink = async () => {
    showFeedback((await copyShareLink(entry)) ? "timer.linkCopied" : "timer.shareFailed");
  };

  const handleCopyText = async () => {
    showFeedback(
      (await copyShareText(entry, stats, language)) ? "timer.textCopied" : "timer.shareFailed",
    );
  };

  const menuItems = (
    <>
      {SHARE_VARIANTS.map((variant, variantIndex) => (
        <Fragment key={variant.labelKey}>
          {SHARE_ASPECT_ITEMS.map((item) => (
            <DropdownMenuItem
              key={`${variant.labelKey}-${item.aspect}`}
              onClick={() => void handleShare(item.aspect, variant.options)}
            >
              <ShareIcon />
              {`${t(language, item.labelKey)} · ${t(language, variant.labelKey)}`}
            </DropdownMenuItem>
          ))}
          {variantIndex < SHARE_VARIANTS.length - 1 ? <DropdownMenuSeparator /> : null}
        </Fragment>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => void handleCopyLink()}>
        <LinkIcon />
        {t(language, "timer.copyLink")}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => void handleCopyText()}>
        <TextAaIcon />
        {t(language, "timer.copyText")}
      </DropdownMenuItem>
    </>
  );

  const feedbackText = feedbackKey ? t(language, feedbackKey) : null;
  const shareLabel = formatMessage(t(language, "timer.shareResult"), {
    time: formatTime(entry.timeMs),
  });

  if (variant === "icon") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="min-h-11 min-w-11"
              aria-label={feedbackText ?? shareLabel}
            />
          }
        >
          <ShareIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{menuItems}</DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <DropdownMenu>
        <span className="inline-flex">
          <Button
            type="button"
            className="min-h-11 rounded-r-none border-r-0"
            aria-label={shareLabel}
            onClick={() => void handleShare("square", DEFAULT_SHARE_CARD_OPTIONS)}
          >
            <ShareIcon />
            {feedbackText ?? t(language, "timer.shareLabel")}
          </Button>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="default"
                className="min-h-11 rounded-l-none px-2"
                aria-label={t(language, "timer.shareLabel")}
              />
            }
          >
            <CaretDownIcon />
          </DropdownMenuTrigger>
        </span>
        <DropdownMenuContent align="end">{menuItems}</DropdownMenuContent>
      </DropdownMenu>
      <span aria-live="polite" className="sr-only">
        {feedbackText ?? ""}
      </span>
    </span>
  );
}
