import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

let store: typeof import("./settings-store");
const data = new Map<string, string>();

beforeAll(async () => {
  data.set("cuecubes:settings:v1", JSON.stringify({ state: { autoplay: true }, version: 1 }));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  });
  store = await import("./settings-store");
  await store.useSettingsStore.persist.rehydrate();
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("settings store", () => {
  it("migrates v1 state, keeping autoplay and defaulting the puzzle, theme, and language", () => {
    expect(store.useSettingsStore.getState().autoplay).toBe(true);
    expect(store.useSettingsStore.getState().activePuzzle).toBe("3x3x3");
    expect(store.useSettingsStore.getState().theme).toBe("dark");
    expect(store.useSettingsStore.getState().language).toBe("en");
  });

  it("persists the active puzzle, theme, and language at version 5", () => {
    store.useSettingsStore.getState().setActivePuzzle("2x2x2");
    store.useSettingsStore.getState().setTheme("light");
    store.useSettingsStore.getState().setLanguage("jv");
    const persisted = JSON.parse(data.get("cuecubes:settings:v1") ?? "{}") as {
      state: { activePuzzle: string; theme: string; language: string };
      version: number;
    };
    expect(persisted.version).toBe(5);
    expect(persisted.state.activePuzzle).toBe("2x2x2");
    expect(persisted.state.theme).toBe("light");
    expect(persisted.state.language).toBe("jv");
  });
});
