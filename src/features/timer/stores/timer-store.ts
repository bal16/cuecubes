import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

export interface TimerEntry {
  id: string;
  puzzleId: ContentPuzzleId;
  scramble: string;
  timeMs: number;
  createdAt: string;
}

interface TimerState {
  entries: TimerEntry[];
  addEntry: (entry: Omit<TimerEntry, "id" | "createdAt">) => void;
  deleteEntry: (id: string) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTimerEntry(value: unknown): value is TimerEntry {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === "string" &&
    isContentPuzzleId(value.puzzleId) &&
    typeof value.scramble === "string" &&
    typeof value.timeMs === "number" &&
    Number.isFinite(value.timeMs) &&
    value.timeMs > 0 &&
    typeof value.createdAt === "string"
  );
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entry) =>
        set((state) => ({
          entries: [
            ...state.entries,
            { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
          ],
        })),
      deleteEntry: (id) =>
        set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) })),
    }),
    {
      name: "cuecubes:timer:v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ entries: state.entries }),
      migrate: (persistedState) => {
        const previous = isRecord(persistedState) ? persistedState : {};
        return {
          entries: Array.isArray(previous.entries) ? previous.entries.filter(isTimerEntry) : [],
        };
      },
    },
  ),
);
