import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProjectSlug } from "@/types";

export interface RecentVisit {
  path: string;
  label: string;
  project?: ProjectSlug;
  visitedAt: number;
}

interface ProgressState {
  viewedCharts: Record<ProjectSlug, string[]>;
  recent: RecentVisit[];
  markChartViewed: (project: ProjectSlug, chartId: string) => void;
  recordVisit: (visit: Omit<RecentVisit, "visitedAt">) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      viewedCharts: {
        sales: [],
        traffic: [],
        customer: [],
      },
      recent: [],
      markChartViewed: (project, chartId) =>
        set((s) => {
          const cur = s.viewedCharts[project] ?? [];
          if (cur.includes(chartId)) return s;
          return {
            viewedCharts: {
              ...s.viewedCharts,
              [project]: [...cur, chartId],
            },
          };
        }),
      recordVisit: (visit) =>
        set((s) => {
          const filtered = s.recent.filter((r) => r.path !== visit.path);
          return {
            recent: [{ ...visit, visitedAt: Date.now() }, ...filtered].slice(0, 6),
          };
        }),
    }),
    { name: "pulsebi-progress" },
  ),
);
