import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

export type Theme = "dark" | "light";

interface SettingsState {
  autoplay: boolean;
  activePuzzle: ContentPuzzleId;
  theme: Theme;
  setAutoplay: (autoplay: boolean) => void;
  setActivePuzzle: (puzzle: ContentPuzzleId) => void;
  setTheme: (theme: Theme) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      autoplay: false,
      activePuzzle: "3x3x3",
      theme: "dark",
      setAutoplay: (autoplay) => set({ autoplay }),
      setActivePuzzle: (activePuzzle) => set({ activePuzzle }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "cuecubes:settings:v1",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      migrate: (persistedState) => {
        const previous = isRecord(persistedState) ? persistedState : {};
        return {
          autoplay: typeof previous.autoplay === "boolean" ? previous.autoplay : false,
          activePuzzle: isContentPuzzleId(previous.activePuzzle) ? previous.activePuzzle : "3x3x3",
          theme: previous.theme === "light" ? "light" : "dark",
        };
      },
    },
  ),
);
