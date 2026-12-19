import type { ComponentType } from "react";
import type { ProjectSlug } from "@/types";
import {
  SalesCategoryPieChart,
  SalesDiscountPieChart,
  SalesSubCategoryPieChart,
} from "./SalesPieCharts";
import { SalesSunburstChart } from "./InteractiveSunburstChart";
import {
  SalesSegmentScatterChart,
  SalesStateScatterChart,
  TrafficActualPredScatterChart,
  TrafficDurationScatterChart,
} from "./InteractiveScatterCharts";
import {
  SalesDiscountDistChart,
  TrafficDurationDistChart,
  TrafficErrorDistChart,
  TrafficPageViewsDistChart,
} from "./InteractiveDistributionCharts";
import {
  SalesMonthlySeasonalityChart,
  SalesRegionDrawdownChart,
  SalesStatePerRegionDrawdownChart,
  SalesTimelineDrawdownChart,
} from "./InteractiveDrawdownCharts";

export interface InteractiveChartEntry {
  kindLabel: string;
  Component: ComponentType<{ mode: "card" | "stage" }>;
}

/**
 * Central registry of charts upgraded from static notebook PNGs to real, live interactive visualizations.
 * Key format: `${project}:${chartId}`
 *
 * Batch 1 (Pie / Donut charts):
 *  - sales:01 — Category distribution (order lines)
 *  - sales:03 — Order lines per sub-category (all 17)
 *  - sales:11 — Discount level mix (all 12 tiers)
 */
const REGISTRY: Record<string, InteractiveChartEntry> = {
  "sales:01": {
    kindLabel: "Interactive Pie",
    Component: SalesCategoryPieChart,
  },
  "sales:02": {
    kindLabel: "Interactive Sunburst",
    Component: SalesSunburstChart,
  },
  "sales:03": {
    kindLabel: "Interactive Pie",
    Component: SalesSubCategoryPieChart,
  },
  "sales:07": {
    kindLabel: "Drawdown Chart",
    Component: SalesRegionDrawdownChart,
  },
  "sales:08": {
    kindLabel: "Drawdown Chart",
    Component: SalesStatePerRegionDrawdownChart,
  },
  "sales:10": {
    kindLabel: "Scatter Brush",
    Component: SalesStateScatterChart,
  },
  "sales:11": {
    kindLabel: "Interactive Pie",
    Component: SalesDiscountPieChart,
  },
  "sales:12": {
    kindLabel: "Distribution Plot",
    Component: SalesDiscountDistChart,
  },
  "sales:17": {
    kindLabel: "Scatter Brush",
    Component: SalesSegmentScatterChart,
  },
  "sales:18": {
    kindLabel: "Drawdown Chart",
    Component: SalesTimelineDrawdownChart,
  },
  "sales:19": {
    kindLabel: "Drawdown Chart",
    Component: SalesMonthlySeasonalityChart,
  },
  "traffic:01": {
    kindLabel: "Distribution Plot",
    Component: TrafficPageViewsDistChart,
  },
  "traffic:03": {
    kindLabel: "Distribution Plot",
    Component: TrafficDurationDistChart,
  },
  "traffic:04": {
    kindLabel: "Scatter Brush",
    Component: TrafficDurationScatterChart,
  },
  "traffic:09": {
    kindLabel: "Scatter Brush",
    Component: TrafficActualPredScatterChart,
  },
  "traffic:10": {
    kindLabel: "Distribution Plot",
    Component: TrafficErrorDistChart,
  },
};

export function getInteractiveChart(
  project: ProjectSlug,
  chartId: string,
): InteractiveChartEntry | null {
  return REGISTRY[`${project}:${chartId}`] ?? null;
}

export function hasInteractiveChart(project: ProjectSlug, chartId: string): boolean {
  return Boolean(getInteractiveChart(project, chartId));
}
