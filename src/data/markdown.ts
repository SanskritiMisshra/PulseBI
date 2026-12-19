import type { ProjectSlug } from "@/types";
import salesMd from "@/content/01_Sales_Performance_Analysis.md?raw";
import trafficMd from "@/content/02_Website_Traffic_Analysis.md?raw";
import customerMd from "@/content/03_Customer_Behavior_Analysis.md?raw";

export const MARKDOWN_BY_PROJECT: Record<ProjectSlug, string> = {
  sales: salesMd,
  traffic: trafficMd,
  customer: customerMd,
};

export function getProjectMarkdown(slug: ProjectSlug): string {
  return MARKDOWN_BY_PROJECT[slug];
}
