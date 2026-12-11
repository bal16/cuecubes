import { useState } from "react";

import { CaretDownIcon, LinkIcon, ShareIcon, SpinnerIcon, TextAaIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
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
  const [isBusy, setIsBusy] = useState(false);

  const handleShare = async (aspect: ShareAspect, options: ShareCardOptions) => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    const toastId = toast.add({
      type: "loading",
      title: t(language, "timer.sharePreparing"),
      timeout: 0,
    });
    try {
      const outcome = await shareResult(entry, aspect, stats, language, options);
      if (outcome === "cancelled") {
        toast.close(toastId);
      } else if (outcome === "failed") {
        toast.update(toastId, {
          type: "error",
          title: t(language, "timer.shareFailed"),
          timeout: 4000,
        });
      } else {
        toast.update(toastId, {
          type: "success",
          title: t(
            language,
            outcome === "downloaded" ? "timer.shareDownloaded" : "timer.shareSuccess",
          ),
          timeout: 3000,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    try {
      const copied = await copyShareLink(entry);
      toast.add(
        copied
          ? { type: "success", title: t(language, "timer.linkCopied") }
          : { type: "error", title: t(language, "timer.shareFailed") },
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyText = async () => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    try {
      const copied = await copyShareText(entry, stats, language);
      toast.add(
        copied
          ? { type: "success", title: t(language, "timer.textCopied") }
          : { type: "error", title: t(language, "timer.shareFailed") },
      );
    } finally {
      setIsBusy(false);
    }
  };

  const menuItems = (
    <>
      {SHARE_VARIANTS.map((shareVariant) => (
        <DropdownMenuSub key={shareVariant.labelKey}>
          <DropdownMenuSubTrigger className="whitespace-nowrap">
            <ShareIcon />
            {t(language, shareVariant.labelKey)}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            {SHARE_ASPECT_ITEMS.map((item) => (
              <DropdownMenuItem
                key={item.aspect}
                className="whitespace-nowrap"
                onClick={() => void handleShare(item.aspect, shareVariant.options)}
              >
                {t(language, item.labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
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

  const shareLabel = formatMessage(t(language, "timer.shareResult"), {
    time: formatTime(entry.timeMs),
  });
  const busyIcon = isBusy ? <SpinnerIcon className="animate-spin" /> : <ShareIcon />;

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
              aria-label={shareLabel}
              disabled={isBusy}
            />
          }
        >
          {busyIcon}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {menuItems}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <span className="inline-flex">
        <Button
          type="button"
          className="min-h-11 rounded-r-none border-r-0"
          aria-label={shareLabel}
          disabled={isBusy}
          onClick={() => void handleShare("square", DEFAULT_SHARE_CARD_OPTIONS)}
        >
          {busyIcon}
          {t(language, "timer.shareLabel")}
        </Button>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="default"
              className="min-h-11 rounded-l-none px-2"
              aria-label={t(language, "timer.shareLabel")}
              disabled={isBusy}
            />
          }
        >
          <CaretDownIcon />
        </DropdownMenuTrigger>
      </span>
      <DropdownMenuContent align="end" className="w-56">
        {menuItems}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
