import { useEffect, useRef, useState } from "react";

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
import type { ShareAspect, ShareCardStats } from "../utils/share-card";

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

  const handleShare = async (aspect: ShareAspect) => {
    const outcome = await shareResult(entry, aspect, stats, language);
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
      <DropdownMenuItem onClick={() => void handleShare("square")}>
        <ShareIcon />
        {t(language, "timer.shareSquare")}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => void handleShare("story")}>
        <ShareIcon />
        {t(language, "timer.shareStory")}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => void handleShare("landscape")}>
        <ShareIcon />
        {t(language, "timer.shareLandscape")}
      </DropdownMenuItem>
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
            onClick={() => void handleShare("square")}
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
