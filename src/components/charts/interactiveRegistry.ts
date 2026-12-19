import type { ComponentType } from "react";
import type { ProjectSlug } from "@/types";
import {
  SalesCategoryPieChart,
  SalesDiscountPieChart,
  SalesSubCategoryPieChart,
} from "./SalesPieCharts";
import { SalesSunburstChart } from "./InteractiveSunburstChart";
import {
  SalesAvgRegionBarsChart,
  SalesCityTreemapChart,
  SalesMeanDiscountBarChart,
  SalesSegmentProfitBarsChart,
  SalesSegmentSalesBarsChart,
  SalesSegmentTreemapChart,
  SalesStatePerRegionBarsChart,
  SalesSubCatByRegionChart,
  SalesTotalMeanBarsChart,
} from "./SalesBarAndTreemapCharts";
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
  SalesAvgOverTimeLineChart,
  SalesDiscountSmallMultiplesChart,
  SalesMonthlyBySegmentChart,
  SalesMonthlyOverlayChart,
} from "./SalesTimeAndSmallMultiplesCharts";
import {
  TrafficCorrHeatmapCoolwarmChart,
  TrafficCorrHeatmapRocketChart,
  TrafficFeatureImportanceBarChart,
  TrafficLearningCurveChart,
  TrafficResidualBugScatterChart,
  TrafficSourceCountsBarChart,
} from "./TrafficInteractiveCharts";

export interface InteractiveChartEntry {
  kindLabel: string;
  Component: ComponentType<{ mode: "card" | "stage" }>;
}

/**
 * Complete registry of ALL 31 live interactive visualizations (20 Sales + 11 Traffic).
 * Every chart preserves the exact chart type of its original notebook PNG, while still
 * exposing a one-click `Interactive | Original PNG` toggle in Story Mode & Lightbox.
 */
const REGISTRY: Record<string, InteractiveChartEntry> = {
  /* ── Project 1: Sales Performance (20 / 20) ─────────────────────────── */
  "sales:01": { kindLabel: "Interactive Pie", Component: SalesCategoryPieChart },
  "sales:02": { kindLabel: "Interactive Sunburst", Component: SalesSunburstChart },
  "sales:03": { kindLabel: "Interactive Pie", Component: SalesSubCategoryPieChart },
  "sales:04": { kindLabel: "Grouped Bar", Component: SalesTotalMeanBarsChart },
  "sales:05": { kindLabel: "Interactive Bar", Component: SalesMeanDiscountBarChart },
  "sales:06": { kindLabel: "Grouped Bar", Component: SalesSubCatByRegionChart },
  "sales:07": { kindLabel: "Grouped Bar", Component: SalesAvgRegionBarsChart },
  "sales:08": { kindLabel: "2×2 Regional Bars", Component: SalesStatePerRegionBarsChart },
  "sales:09": { kindLabel: "Interactive Treemap", Component: SalesCityTreemapChart },
  "sales:10": { kindLabel: "Scatter Brush", Component: SalesStateScatterChart },
  "sales:11": { kindLabel: "Interactive Pie", Component: SalesDiscountPieChart },
  "sales:12": { kindLabel: "Distribution Plot", Component: SalesDiscountDistChart },
  "sales:13": { kindLabel: "Small Multiples", Component: SalesDiscountSmallMultiplesChart },
  "sales:14": { kindLabel: "Interactive Treemap", Component: SalesSegmentTreemapChart },
  "sales:15": { kindLabel: "Dual Bar", Component: SalesSegmentSalesBarsChart },
  "sales:16": { kindLabel: "Dual Bar", Component: SalesSegmentProfitBarsChart },
  "sales:17": { kindLabel: "Scatter Brush", Component: SalesSegmentScatterChart },
  "sales:18": { kindLabel: "Dual Line", Component: SalesAvgOverTimeLineChart },
  "sales:19": { kindLabel: "Multi-Year Line", Component: SalesMonthlyOverlayChart },
  "sales:20": { kindLabel: "3-Panel Line", Component: SalesMonthlyBySegmentChart },

  /* ── Project 2: Website Traffic (11 / 11) ───────────────────────────── */
  "traffic:01": { kindLabel: "Distribution Plot", Component: TrafficPageViewsDistChart },
  "traffic:02": { kindLabel: "Interactive Bar", Component: TrafficSourceCountsBarChart },
  "traffic:03": { kindLabel: "Distribution Plot", Component: TrafficDurationDistChart },
  "traffic:04": { kindLabel: "Scatter Brush", Component: TrafficDurationScatterChart },
  "traffic:05": { kindLabel: "Interactive Heatmap", Component: TrafficCorrHeatmapRocketChart },
  "traffic:06": { kindLabel: "Interactive Heatmap", Component: TrafficCorrHeatmapCoolwarmChart },
  "traffic:07": { kindLabel: "Horizontal Bar", Component: TrafficFeatureImportanceBarChart },
  "traffic:08": { kindLabel: "Scatter Brush", Component: TrafficResidualBugScatterChart },
  "traffic:09": { kindLabel: "Scatter Brush", Component: TrafficActualPredScatterChart },
  "traffic:10": { kindLabel: "Distribution Plot", Component: TrafficErrorDistChart },
  "traffic:11": { kindLabel: "Learning Curve", Component: TrafficLearningCurveChart },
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
