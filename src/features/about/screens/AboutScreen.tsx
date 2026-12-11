import { CubeIcon, HeartIcon, SquaresFourIcon, TextAaIcon, TimerIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { t, type MessageKey } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

const REPO_URL = "https://github.com/bal16/cuecubes";
const ISSUES_URL = "https://github.com/bal16/cuecubes/issues";

const HEADING_CLASS_NAME = "text-xs font-medium tracking-wider text-muted-foreground uppercase";

export function AboutScreen() {
  const language = useSettingsStore((s) => s.language);

  const features: { icon: typeof CubeIcon; labelKey: MessageKey }[] = [
    { icon: SquaresFourIcon, labelKey: "about.featureCatalogs" },
    { icon: CubeIcon, labelKey: "about.featureViewer" },
    { icon: TextAaIcon, labelKey: "about.featureNotation" },
    { icon: TimerIcon, labelKey: "about.featureTimer" },
    { icon: HeartIcon, labelKey: "about.featureFavorites" },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10">
      <div className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-3xl font-semibold">{t(language, "about.title")}</h1>
        <p className="leading-relaxed text-muted-foreground">
          {t(language, "about.heroDescription")}
        </p>
      </div>

      <section aria-label={t(language, "about.featuresHeading")} className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>{t(language, "about.featuresHeading")}</h2>
        <ul className="flex max-w-3xl flex-col gap-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <li key={feature.labelKey} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 shrink-0" />
                <span className="leading-relaxed">{t(language, feature.labelKey)}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={t(language, "about.learningHeading")} className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>{t(language, "about.learningHeading")}</h2>
        <p className="max-w-3xl leading-relaxed text-muted-foreground">
          {t(language, "about.learningDescription")}
        </p>
      </section>

      <section aria-label={t(language, "about.sourcesHeading")} className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>{t(language, "about.sourcesHeading")}</h2>
        <p className="max-w-3xl leading-relaxed text-muted-foreground">
          {t(language, "about.sourcesDescription")}
        </p>
        <p className="max-w-3xl leading-relaxed text-muted-foreground">
          {t(language, "about.licenseDescription")}
        </p>
      </section>

      <section aria-label={t(language, "about.contributeHeading")} className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>{t(language, "about.contributeHeading")}</h2>
        <p className="max-w-3xl leading-relaxed text-muted-foreground">
          {t(language, "about.contributeDescription")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={t(language, "about.contributeRepo")}
              />
            }
          >
            {t(language, "about.contributeRepo")}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            render={
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={t(language, "about.contributeIssues")}
              />
            }
          >
            {t(language, "about.contributeIssues")}
          </Button>
        </div>
      </section>

      <section aria-label={t(language, "about.privacyHeading")} className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>{t(language, "about.privacyHeading")}</h2>
        <p className="max-w-3xl leading-relaxed text-muted-foreground">
          {t(language, "about.privacyDescription")}
        </p>
      </section>
    </main>
  );
}
