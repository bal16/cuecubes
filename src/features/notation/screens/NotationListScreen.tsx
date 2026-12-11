import { Link } from "@tanstack/react-router";

import { Card, CardContent } from "@/components/ui/card";
import { formatMessage, resolveLocalizedText, t } from "@/i18n/messages";
import { useSettingsStore } from "@/stores/settings-store";

import type { NotationMove } from "../types/notation-move";

export interface NotationListScreenProps {
  moves: NotationMove[];
}

export function NotationListScreen({ moves }: NotationListScreenProps) {
  const language = useSettingsStore((s) => s.language);
  const puzzleId = moves[0]?.puzzleId ?? "3x3x3";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold">{t(language, "notation.title")}</h1>
        <p className="text-muted-foreground">
          {formatMessage(t(language, "notation.subtitle"), { puzzle: puzzleId })}
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {moves.map((move) => (
          <li key={move.id} className="hatch-behind-hover relative h-full">
            <Link
              to="/notation/$move"
              params={{ move: move.token }}
              search={{ puzzle: move.puzzleId }}
              className="block h-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Card className="h-full transition-colors hover:bg-accent">
                <CardContent>
                  <span className="block font-mono text-3xl">{move.token}</span>
                  <span className="mt-2 block font-medium">{move.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {resolveLocalizedText(language, move.description)}
                  </span>
                </CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
