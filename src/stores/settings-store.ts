import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

interface SettingsState {
  autoplay: boolean;
  activePuzzle: ContentPuzzleId;
  setAutoplay: (autoplay: boolean) => void;
  setActivePuzzle: (puzzle: ContentPuzzleId) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      autoplay: false,
      activePuzzle: "3x3x3",
      setAutoplay: (autoplay) => set({ autoplay }),
      setActivePuzzle: (activePuzzle) => set({ activePuzzle }),
    }),
    {
      name: "cuecubes:settings:v1",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      migrate: (persistedState) => {
        const previous = isRecord(persistedState) ? persistedState : {};
        return {
          autoplay: typeof previous.autoplay === "boolean" ? previous.autoplay : false,
          activePuzzle: isContentPuzzleId(previous.activePuzzle) ? previous.activePuzzle : "3x3x3",
        };
      },
    },
  ),
);
