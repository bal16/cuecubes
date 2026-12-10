import { createFileRoute } from "@tanstack/react-router";
import { Play } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold">CueCubes</h1>
      <Button variant="outline" size="icon" aria-label="Play">
        <Play weight="fill" />
      </Button>
    </main>
  );
}
