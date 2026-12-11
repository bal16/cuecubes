import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface FavoritesState {
  favoriteIds: string[];
  masteredIds: string[];
  toggleFavorite: (slug: string) => void;
  toggleMastered: (slug: string) => void;
}

function toggleSlug(ids: string[], slug: string): string[] {
  return ids.includes(slug) ? ids.filter((id) => id !== slug) : [...ids, slug];
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favoriteIds: [],
      masteredIds: [],
      toggleFavorite: (slug) => set((s) => ({ favoriteIds: toggleSlug(s.favoriteIds, slug) })),
      toggleMastered: (slug) => set((s) => ({ masteredIds: toggleSlug(s.masteredIds, slug) })),
    }),
    {
      name: "cuecubes:favorites:v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        favoriteIds: s.favoriteIds,
        masteredIds: s.masteredIds,
      }),
    },
  ),
);
