import { ArrowClockwiseIcon, HouseIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

export function NotFoundScreen() {
  const language = useSettingsStore((s) => s.language);

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-6xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="hatch-behind flex w-full max-w-md flex-col items-center gap-4 rounded-lg border-2 border-foreground/70 bg-card px-6 py-10">
        <p className="font-display text-7xl font-bold tracking-tight">404</p>
        <h1 className="text-2xl font-semibold">{t(language, "home.notFoundTitle")}</h1>
        <p className="max-w-sm leading-relaxed text-muted-foreground">
          {t(language, "home.notFoundDescription")}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button type="button" nativeButton={false} className="min-h-11" render={<Link to="/" />}>
            <HouseIcon />
            {t(language, "home.notFoundHome")}
          </Button>
          <Button
            type="button"
            nativeButton={false}
            variant="outline"
            className="min-h-11"
            render={<Link to="/timer" />}
          >
            <ArrowClockwiseIcon />
            {t(language, "home.notFoundTimer")}
          </Button>
        </div>
      </div>
    </main>
  );
}
