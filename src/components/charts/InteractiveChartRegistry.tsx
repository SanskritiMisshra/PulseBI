import type { ProjectSlug } from "@/types";
import { getInteractiveChart } from "./interactiveRegistry";

export function InteractiveChartRenderer({
  project,
  chartId,
  mode,
}: {
  project: ProjectSlug;
  chartId: string;
  mode: "card" | "stage";
}) {
  const entry = getInteractiveChart(project, chartId);
  if (!entry) return null;
  const { Component } = entry;
  return <Component mode={mode} />;
}
