import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

let store: typeof import("./favorites-store");

beforeAll(async () => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  });
  store = await import("./favorites-store");
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("favorites store", () => {
  it("toggles favorites on and off", () => {
    const { useFavoritesStore } = store;
    useFavoritesStore.setState({ favoriteIds: [], masteredIds: [] });

    useFavoritesStore.getState().toggleFavorite("3x3x3-oll-27");
    expect(useFavoritesStore.getState().favoriteIds).toEqual(["3x3x3-oll-27"]);

    useFavoritesStore.getState().toggleFavorite("3x3x3-oll-27");
    expect(useFavoritesStore.getState().favoriteIds).toEqual([]);
  });

  it("toggles mastered independently of favorites", () => {
    const { useFavoritesStore } = store;
    useFavoritesStore.setState({ favoriteIds: [], masteredIds: [] });

    useFavoritesStore.getState().toggleMastered("3x3x3-pll-t");
    expect(useFavoritesStore.getState().masteredIds).toEqual(["3x3x3-pll-t"]);
    expect(useFavoritesStore.getState().favoriteIds).toEqual([]);
  });
});
