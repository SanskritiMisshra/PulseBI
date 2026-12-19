import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProjectSlug } from "@/types";

export interface FavouriteItem {
  project: ProjectSlug;
  chartId: string;
  addedAt: number;
}

interface FavouritesState {
  items: FavouriteItem[];
  toggle: (project: ProjectSlug, chartId: string) => boolean;
  isFavourite: (project: ProjectSlug, chartId: string) => boolean;
  reorder: (fromIndex: number, toIndex: number) => void;
  remove: (project: ProjectSlug, chartId: string) => void;
  clear: () => void;
}

export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (project, chartId) => {
        const exists = get().items.some(
          (x) => x.project === project && x.chartId === chartId,
        );
        if (exists) {
          set((s) => ({
            items: s.items.filter(
              (x) => !(x.project === project && x.chartId === chartId),
            ),
          }));
          return false;
        }
        set((s) => ({
          items: [...s.items, { project, chartId, addedAt: Date.now() }],
        }));
        return true;
      },
      isFavourite: (project, chartId) =>
        get().items.some((x) => x.project === project && x.chartId === chartId),
      reorder: (fromIndex, toIndex) =>
        set((s) => {
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= s.items.length ||
            toIndex >= s.items.length ||
            fromIndex === toIndex
          ) {
            return s;
          }
          const copy = [...s.items];
          const [moved] = copy.splice(fromIndex, 1);
          if (!moved) return s;
          copy.splice(toIndex, 0, moved);
          return { items: copy };
        }),
      remove: (project, chartId) =>
        set((s) => ({
          items: s.items.filter(
            (x) => !(x.project === project && x.chartId === chartId),
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "pulsebi-favourites" },
  ),
);
